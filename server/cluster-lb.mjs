import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const PUBLIC_PORT = Number(process.env.PORT || 3001);
const WORKER_COUNT = Math.min(
  Number(process.env.TFM_WORKERS || Math.max(2, Math.min(4, os.cpus().length))),
  6
);
const BASE_WORKER_PORT = 13001;
const NEXT_BIN = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

/**
 * Edge LRU Response Cache + In-Flight Request Coalescing (Singleflight) inside Master LB
 * Absorbs thundering-herd 1,000+ simultaneous bursts onto 1 upstream render per unique GET URL.
 */
const EDGE_CACHE = new Map();
const IN_FLIGHT = new Map();
const EDGE_CACHE_MAX = 300;
let edgeHits = 0;
let edgeMisses = 0;
let coalescedHits = 0;
let totalProxied = 0;
const startTime = Date.now();

function getEdgeCache(key) {
  const entry = EDGE_CACHE.get(key);
  if (!entry) {
    edgeMisses++;
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    EDGE_CACHE.delete(key);
    edgeMisses++;
    return null;
  }
  EDGE_CACHE.delete(key);
  EDGE_CACHE.set(key, entry);
  edgeHits++;
  return entry;
}

function setEdgeCache(key, entry) {
  if (EDGE_CACHE.size >= EDGE_CACHE_MAX) {
    const oldestKey = EDGE_CACHE.keys().next().value;
    if (oldestKey !== undefined) EDGE_CACHE.delete(oldestKey);
  }
  EDGE_CACHE.set(key, entry);
}

/** @type {Array<{ id: number; port: number; proc: any; healthy: boolean; active: number; total: number; avgMs: number; agent: http.Agent }>} */
const workers = [];
let rrCursor = 0;
let shuttingDown = false;

function spawnWorker(index) {
  const port = BASE_WORKER_PORT + index;
  const proc = spawn(
    process.execPath,
    ["--max-old-space-size=384", NEXT_BIN, "start", "-p", String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        PORT: String(port),
        TFM_WORKER_ID: String(index + 1),
      },
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  const existing = workers[index];
  const worker = existing || {
    id: index + 1,
    port,
    proc,
    healthy: false,
    active: 0,
    total: 0,
    avgMs: 2.0,
    agent: new http.Agent({
      keepAlive: true,
      maxSockets: 2048,
      maxFreeSockets: 256,
      keepAliveMsecs: 30000,
    }),
  };

  worker.proc = proc;
  workers[index] = worker;

  proc.stdout.on("data", (chunk) => {
    const text = chunk.toString();
    if (text.includes("Ready") || text.includes("Local:")) {
      worker.healthy = true;
    }
  });

  proc.stderr.on("data", (chunk) => {
    const msg = chunk.toString().trim();
    if (msg && !msg.includes("ExperimentalWarning")) {
      console.error(`[worker-${worker.id}] ${msg}`);
    }
  });

  proc.on("exit", (code) => {
    worker.healthy = false;
    worker.active = 0;
    if (!shuttingDown) {
      console.error(`[lb] worker-${worker.id} exited (${code}), respawning...`);
      setTimeout(() => spawnWorker(index), 500);
    }
  });
}

function selectLeastConnectedWorker() {
  const ready = workers.filter((w) => w.healthy);
  const pool = ready.length > 0 ? ready : workers;
  if (pool.length === 0) return null;

  let best = pool[rrCursor % pool.length];
  let bestScore = best.active * 12 + best.avgMs * 0.4;

  for (let i = 0; i < pool.length; i++) {
    const w = pool[(rrCursor + i) % pool.length];
    const score = w.active * 12 + w.avgMs * 0.4;
    if (score < bestScore) {
      best = w;
      bestScore = score;
    }
  }
  rrCursor = (rrCursor + 1) % Math.max(1, pool.length);
  return best;
}

function getCacheTtlForUrl(method, url) {
  if (method !== "GET") return 0;
  if (url.startsWith("/_next/static/") || url.startsWith("/fonts/") || url === "/icon.svg") {
    return 60_000;
  }
  if (
    url === "/" ||
    url === "/mentors" ||
    url === "/jobs" ||
    url === "/blog" ||
    url.startsWith("/mentor/")
  ) {
    return 1500;
  }
  if (
    url.startsWith("/api/mentors") ||
    url.startsWith("/api/stats") ||
    url.startsWith("/api/jobs")
  ) {
    return 1500;
  }
  return 0;
}

function sendCached(res, entry, tag) {
  if (!res.headersSent) {
    res.writeHead(entry.statusCode, {
      ...entry.headers,
      "X-TFM-LB": tag,
      "X-LB-Cache": "HIT",
    });
    res.end(entry.body);
  }
}

function proxyRequest(req, res) {
  const url = req.url || "/";
  const method = req.method || "GET";

  if (method === "GET" && url === "/api/lb-status") {
    const body = JSON.stringify({
      ok: true,
      strategy: "least-connections+singleflight+ewma",
      listenPort: PUBLIC_PORT,
      uptimeSec: Math.round((Date.now() - startTime) / 1000),
      totalProxied,
      coalescedHits,
      edgeCache: {
        entries: EDGE_CACHE.size,
        hits: edgeHits,
        misses: edgeMisses,
        hitRate:
          edgeHits + coalescedHits + edgeMisses > 0
            ? Number(
                (((edgeHits + coalescedHits) / (edgeHits + coalescedHits + edgeMisses)) * 100).toFixed(1)
              )
            : 0,
      },
      workers: workers.map((w) => ({
        id: w.id,
        pid: w.proc?.pid || null,
        port: w.port,
        healthy: w.healthy,
        activeConnections: w.active,
        totalHandled: w.total,
        avgLatencyMs: Number(w.avgMs.toFixed(2)),
      })),
    });
    res.writeHead(200, {
      "Content-Type": "application/json",
      "X-TFM-LB": "master-direct",
      "Content-Length": Buffer.byteLength(body),
    });
    res.end(body);
    return;
  }

  const cacheTtl = getCacheTtlForUrl(method, url);
  const cacheKey = `${method}:${url}`;

  if (cacheTtl > 0) {
    const cached = getEdgeCache(cacheKey);
    if (cached) {
      sendCached(res, cached, "edge-cache");
      return;
    }

    // Singleflight: if another request for this exact GET is already in-flight, wait for it
    const pendingWaiters = IN_FLIGHT.get(cacheKey);
    if (pendingWaiters) {
      coalescedHits++;
      pendingWaiters.push(res);
      return;
    }
    IN_FLIGHT.set(cacheKey, []);
  }

  const worker = selectLeastConnectedWorker();
  if (!worker) {
    if (cacheTtl > 0) {
      const waiters = IN_FLIGHT.get(cacheKey) || [];
      IN_FLIGHT.delete(cacheKey);
      for (const wRes of waiters) {
        if (!wRes.headersSent) {
          wRes.writeHead(503, { "Content-Type": "application/json" });
          wRes.end(JSON.stringify({ error: "No healthy upstream workers available" }));
        }
      }
    }
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "No healthy upstream workers available" }));
    return;
  }

  totalProxied++;
  worker.active++;
  worker.total++;
  const reqStart = performance.now();

  const headers = { ...req.headers };
  delete headers.host;
  headers["x-forwarded-host"] = req.headers.host || `localhost:${PUBLIC_PORT}`;
  headers["x-forwarded-for"] = req.socket?.remoteAddress || "127.0.0.1";

  const flushWaitersWithEntry = (entry) => {
    const waiters = IN_FLIGHT.get(cacheKey) || [];
    IN_FLIGHT.delete(cacheKey);
    for (const wRes of waiters) {
      sendCached(wRes, entry, "singleflight");
    }
  };

  const failWaiters = (statusCode, msg) => {
    if (cacheTtl > 0) {
      const waiters = IN_FLIGHT.get(cacheKey) || [];
      IN_FLIGHT.delete(cacheKey);
      for (const wRes of waiters) {
        if (!wRes.headersSent) {
          wRes.writeHead(statusCode, { "Content-Type": "application/json" });
          wRes.end(msg);
        }
      }
    }
  };

  const upstreamReq = http.request(
    {
      hostname: "127.0.0.1",
      port: worker.port,
      path: url,
      method,
      headers,
      agent: worker.agent,
      timeout: 30_000,
    },
    (upstreamRes) => {
      const outHeaders = {
        ...upstreamRes.headers,
        "X-TFM-LB": "least-conn",
        "X-Upstream-Worker": `w${worker.id}:${worker.port}`,
        "X-LB-Cache": "BYPASS",
      };

      if (cacheTtl > 0) {
        const chunks = [];
        upstreamRes.on("data", (c) => chunks.push(c));
        upstreamRes.on("end", () => {
          const buf = Buffer.concat(chunks);
          const dur = performance.now() - reqStart;
          worker.active = Math.max(0, worker.active - 1);
          worker.avgMs = worker.avgMs * 0.85 + dur * 0.15;

          const statusCode = upstreamRes.statusCode || 200;
          const safeHeaders = { ...outHeaders };
          delete safeHeaders["transfer-encoding"];
          safeHeaders["content-length"] = String(buf.length);

          const entry = {
            statusCode,
            headers: safeHeaders,
            body: buf,
            expiresAt: Date.now() + (statusCode === 200 ? cacheTtl : 500),
          };

          if (statusCode === 200 && buf.length < 2 * 1024 * 1024) {
            setEdgeCache(cacheKey, entry);
          }

          if (!res.headersSent) {
            res.writeHead(statusCode, safeHeaders);
            res.end(buf);
          }
          flushWaitersWithEntry(entry);
        });
      } else {
        if (!res.headersSent) {
          res.writeHead(upstreamRes.statusCode || 200, outHeaders);
        }
        upstreamRes.pipe(res);
        upstreamRes.on("end", () => {
          const dur = performance.now() - reqStart;
          worker.active = Math.max(0, worker.active - 1);
          worker.avgMs = worker.avgMs * 0.85 + dur * 0.15;
        });
      }
    }
  );

  upstreamReq.on("error", () => {
    worker.active = Math.max(0, worker.active - 1);
    worker.healthy = false;
    const errPayload = JSON.stringify({ error: "Upstream gateway error" });
    failWaiters(502, errPayload);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(errPayload);
    }
  });

  req.pipe(upstreamReq);
}

async function waitForWorkersReady() {
  const deadline = Date.now() + 25_000;
  while (Date.now() < deadline) {
    await Promise.all(
      workers.map(
        (w) =>
          new Promise((resolve) => {
            const r = http.get(
              { hostname: "127.0.0.1", port: w.port, path: "/api/stats", timeout: 1500 },
              (resp) => {
                resp.resume();
                if (resp.statusCode && resp.statusCode < 500) {
                  w.healthy = true;
                }
                resolve();
              }
            );
            r.on("error", () => resolve());
          })
      )
    );
    if (workers.every((w) => w.healthy)) break;
    await new Promise((r) => setTimeout(r, 350));
  }
}

function startHealthLoop() {
  setInterval(() => {
    for (const w of workers) {
      const r = http.get(
        { hostname: "127.0.0.1", port: w.port, path: "/api/stats", timeout: 2000 },
        (resp) => {
          resp.resume();
          w.healthy = Boolean(resp.statusCode && resp.statusCode < 500);
        }
      );
      r.on("error", () => {
        w.healthy = false;
      });
    }
  }, 5000).unref();
}

async function main() {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  const preDb = new DatabaseSync(path.join(dataDir, "thefutureminds.db"));
  preDb.exec("PRAGMA busy_timeout = 8000; PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;");
  preDb.close();

  console.log(`[lb] Booting TheFutureMinds.ai Cluster Load Balancer (${WORKER_COUNT} workers -> :${PUBLIC_PORT})`);
  for (let i = 0; i < WORKER_COUNT; i++) {
    spawnWorker(i);
    await new Promise((r) => setTimeout(r, 150));
  }

  await waitForWorkersReady();
  startHealthLoop();

  const server = http.createServer(proxyRequest);
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  server.maxRequestsPerSocket = 0;

  server.listen(PUBLIC_PORT, "0.0.0.0", 4096, () => {
    console.log(
      `[lb] Ready on http://localhost:${PUBLIC_PORT} | Workers healthy: ${
        workers.filter((w) => w.healthy).length
      }/${workers.length} | Singleflight + Least-Connections`
    );
  });

  const cleanup = () => {
    shuttingDown = true;
    server.close();
    for (const w of workers) {
      try {
        w.proc?.kill();
      } catch {}
    }
    process.exit(0);
  };

  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);
}

main();
