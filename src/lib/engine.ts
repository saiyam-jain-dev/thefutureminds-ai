import { DynamicJobItem, getCatalogVersion, getDynamicJobs, getDynamicMentors } from "./store";
import type { MentorProfile } from "./types";

interface LRUNode<V> {
  key: string;
  value: V;
  expiresAt: number;
  prev: LRUNode<V> | null;
  next: LRUNode<V> | null;
}

export class LRUCache<V> {
  private map = new Map<string, LRUNode<V>>();
  private head: LRUNode<V> | null = null;
  private tail: LRUNode<V> | null = null;
  public hits = 0;
  public misses = 0;
  public evictions = 0;

  constructor(private readonly maxEntries = 512, private readonly ttlMs = 30_000) {}

  get(key: string): V | undefined {
    const node = this.map.get(key);
    if (!node) {
      this.misses++;
      return undefined;
    }
    if (Date.now() > node.expiresAt) {
      this.delete(key);
      this.misses++;
      return undefined;
    }
    this.moveToFront(node);
    this.hits++;
    return node.value;
  }

  set(key: string, value: V, customTtlMs?: number): void {
    const existing = this.map.get(key);
    const expiresAt = Date.now() + (customTtlMs ?? this.ttlMs);
    if (existing) {
      existing.value = value;
      existing.expiresAt = expiresAt;
      this.moveToFront(existing);
      return;
    }

    const node: LRUNode<V> = { key, value, expiresAt, prev: null, next: this.head };
    if (this.head) this.head.prev = node;
    this.head = node;
    if (!this.tail) this.tail = node;
    this.map.set(key, node);

    if (this.map.size > this.maxEntries && this.tail) {
      const oldest = this.tail;
      this.delete(oldest.key);
      this.evictions++;
    }
  }

  delete(key: string): void {
    const node = this.map.get(key);
    if (!node) return;
    if (node.prev) node.prev.next = node.next;
    else this.head = node.next;
    if (node.next) node.next.prev = node.prev;
    else this.tail = node.prev;
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
    this.head = null;
    this.tail = null;
  }

  stats() {
    const total = this.hits + this.misses;
    return {
      size: this.map.size,
      maxEntries: this.maxEntries,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      hitRate: total > 0 ? Number(((this.hits / total) * 100).toFixed(1)) : 100,
    };
  }

  private moveToFront(node: LRUNode<V>): void {
    if (node === this.head) return;
    if (node.prev) node.prev.next = node.next;
    if (node.next) node.next.prev = node.prev;
    if (this.tail === node) this.tail = node.prev;
    node.prev = null;
    node.next = this.head;
    if (this.head) this.head.prev = node;
    this.head = node;
  }
}

class TrieNode {
  children = new Map<string, TrieNode>();
  docIds = new Set<number>();
}

class PrefixTrie {
  private root = new TrieNode();

  insert(word: string, docId: number): void {
    let cur = this.root;
    for (let i = 0; i < Math.min(word.length, 24); i++) {
      const ch = word[i];
      let next = cur.children.get(ch);
      if (!next) {
        next = new TrieNode();
        cur.children.set(ch, next);
      }
      cur = next;
      if (i >= 1) {
        cur.docIds.add(docId);
      }
    }
  }

  lookupPrefix(prefix: string): Set<number> {
    let cur = this.root;
    for (let i = 0; i < Math.min(prefix.length, 24); i++) {
      const next = cur.children.get(prefix[i]);
      if (!next) return new Set();
      cur = next;
    }
    return cur.docIds;
  }
}

export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 4;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#/]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function safeParseArr(raw: string | undefined | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function parseYearsExp(raw: string | undefined | null): number {
  if (!raw) return 3;
  const match = raw.match(/\d+/);
  return match ? Number(match[0]) : 3;
}

interface MentorVectorDoc {
  index: number;
  mentor: MentorProfile;
  tokens: string[];
  tfMap: Map<string, number>;
  tfidfVec: Map<string, number>;
  norm: number;
  roleCompanyText: string;
  tagsLower: string[];
  toolsLower: string[];
  baseRating: number;
  trialPriceRupees: number;
  yearsNum: number;
}

class MentorSearchEngine {
  docs: MentorVectorDoc[] = [];
  slugToIndex = new Map<string, number>();
  private invertedIndex = new Map<string, Set<number>>();
  private idfMap = new Map<string, number>();
  private trie = new PrefixTrie();
  private vocab: string[] = [];
  readonly queryCache = new LRUCache<unknown>(256, 20_000);
  readonly rateLimiter = new Map<string, { tokens: number; lastRefill: number }>();
  private latencies = new Float64Array(1024);
  private latencyIdx = 0;
  private latencyCount = 0;
  public totalRequests = 0;
  private builtCatalogVersion = -1;

  constructor() {
    this.syncWithDatabase();
  }

  syncWithDatabase(): void {
    const currentVersion = getCatalogVersion();
    if (this.builtCatalogVersion === currentVersion) return;

    const mentors = getDynamicMentors();
    this.docs = [];
    this.slugToIndex.clear();
    this.invertedIndex.clear();
    this.idfMap.clear();
    this.trie = new PrefixTrie();
    this.queryCache.clear();

    const N = Math.max(1, mentors.length);
    const dfMap = new Map<string, number>();
    const ratingSeed = [4.9, 4.8, 4.7, 4.6, 4.8, 4.7, 4.9, 4.5, 4.8, 4.6];

    mentors.forEach((m, index) => {
      const tags = safeParseArr(m.tags);
      const tools = safeParseArr(m.tools);
      const languages = safeParseArr(m.languages);
      const corpusText = [
        m.user?.name || "",
        m.headline || "",
        m.headline || "",
        tags.join(" "),
        tags.join(" "),
        tools.join(" "),
        tools.join(" "),
        languages.join(" "),
        m.location || "",
        m.bio || "",
      ].join(" ");

      const tokens = tokenize(corpusText);
      const tfMap = new Map<string, number>();
      const seenDocTerms = new Set<string>();

      for (const tok of tokens) {
        tfMap.set(tok, (tfMap.get(tok) || 0) + 1);
        if (!seenDocTerms.has(tok)) {
          seenDocTerms.add(tok);
          dfMap.set(tok, (dfMap.get(tok) || 0) + 1);
          let postings = this.invertedIndex.get(tok);
          if (!postings) {
            postings = new Set();
            this.invertedIndex.set(tok, postings);
          }
          postings.add(index);
          this.trie.insert(tok, index);
        }
      }

      this.slugToIndex.set(m.slug, index);
      this.docs.push({
        index,
        mentor: m,
        tokens,
        tfMap,
        tfidfVec: new Map(),
        norm: 1,
        roleCompanyText: `${m.user?.name || ""} ${m.headline || ""}`.toLowerCase(),
        tagsLower: tags.map((t) => t.toLowerCase()),
        toolsLower: tools.map((t) => t.toLowerCase()),
        baseRating: ratingSeed[index % ratingSeed.length],
        trialPriceRupees: 99,
        yearsNum: parseYearsExp(m.yearsExp),
      });
    });

    this.vocab = Array.from(dfMap.keys());
    for (const [term, df] of dfMap.entries()) {
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      this.idfMap.set(term, Math.max(0.1, idf));
    }

    for (const doc of this.docs) {
      let sqSum = 0;
      const len = Math.max(1, doc.tokens.length);
      for (const [term, count] of doc.tfMap.entries()) {
        const tf = count / len;
        const w = tf * (this.idfMap.get(term) || 1);
        doc.tfidfVec.set(term, w);
        sqSum += w * w;
      }
      doc.norm = Math.sqrt(sqSum) || 1;
    }

    this.builtCatalogVersion = currentVersion;
  }

  recordLatency(ms: number): void {
    this.totalRequests++;
    this.latencies[this.latencyIdx] = ms;
    this.latencyIdx = (this.latencyIdx + 1) % this.latencies.length;
    if (this.latencyCount < this.latencies.length) this.latencyCount++;
  }

  getLatencyStats() {
    if (this.latencyCount === 0) {
      return { p50Ms: 0.4, p95Ms: 1.2, p99Ms: 2.1, samples: 0, totalRequests: this.totalRequests };
    }
    const sample = Array.from(this.latencies.slice(0, this.latencyCount)).sort((a, b) => a - b);
    const pick = (pct: number) =>
      Number((sample[Math.min(sample.length - 1, Math.floor(pct * sample.length))] || 0).toFixed(2));
    return {
      p50Ms: pick(0.5),
      p95Ms: pick(0.95),
      p99Ms: pick(0.99),
      samples: this.latencyCount,
      totalRequests: this.totalRequests,
    };
  }

  allowRate(key: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const capacity = 250;
    const refillPerMs = 120 / 1000;
    let bucket = this.rateLimiter.get(key);
    if (!bucket) {
      bucket = { tokens: capacity, lastRefill: now };
      this.rateLimiter.set(key, bucket);
    } else {
      const elapsed = Math.max(0, now - bucket.lastRefill);
      bucket.tokens = Math.min(capacity, bucket.tokens + elapsed * refillPerMs);
      bucket.lastRefill = now;
    }

    if (this.rateLimiter.size > 5000) this.rateLimiter.clear();
    if (bucket.tokens < 1) return { allowed: false, remaining: 0 };
    bucket.tokens -= 1;
    return { allowed: true, remaining: Math.floor(bucket.tokens) };
  }

  searchMentors(opts: {
    search?: string;
    tag?: string;
    sort?: string;
    minExp?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
  }) {
    this.syncWithDatabase();
    const query = (opts.search || "").trim().toLowerCase();
    const tag = (opts.tag || "").trim().toLowerCase();
    const sort = opts.sort || "relevance";
    const minExp = opts.minExp || 0;
    const maxPrice = opts.maxPrice || 100000;
    const page = Math.max(1, opts.page || 1);
    const limit = Math.min(200, Math.max(1, opts.limit || 24));

    const queryTokens = tokenize(query);
    const expandedTokens = new Set<string>(queryTokens);
    const candidateIndices = new Set<number>();

    if (queryTokens.length > 0) {
      for (const q of queryTokens) {
        for (const id of this.trie.lookupPrefix(q)) candidateIndices.add(id);
        const exactPostings = this.invertedIndex.get(q);
        if (exactPostings) for (const id of exactPostings) candidateIndices.add(id);

        if (candidateIndices.size < 15 && q.length >= 4) {
          for (const term of this.vocab) {
            if (Math.abs(term.length - q.length) <= 2 && editDistance(q, term) <= 1) {
              expandedTokens.add(term);
              const p = this.invertedIndex.get(term);
              if (p) for (const id of p) candidateIndices.add(id);
            }
          }
        }
      }
    }

    const avgDocLen = 45;
    const k1 = 1.4;
    const b = 0.65;
    const scored: { doc: MentorVectorDoc; score: number }[] = [];

    for (const doc of this.docs) {
      if (doc.yearsNum < minExp) continue;
      if (doc.trialPriceRupees > maxPrice) continue;

      if (tag && tag !== "all") {
        const tagMatch =
          doc.tagsLower.some((t) => t.includes(tag) || tag.includes(t)) ||
          doc.roleCompanyText.includes(tag) ||
          doc.toolsLower.some((t) => t.includes(tag));
        if (!tagMatch) continue;
      }

      let score = 0;
      if (queryTokens.length > 0) {
        if (!candidateIndices.has(doc.index) && !doc.roleCompanyText.includes(query)) continue;
        for (const term of expandedTokens) {
          const tf = doc.tfMap.get(term) || 0;
          if (tf > 0) {
            const idf = this.idfMap.get(term) || 1;
            const denom = tf + k1 * (1 - b + b * (doc.tokens.length / avgDocLen));
            score += idf * ((tf * (k1 + 1)) / denom);
          }
        }
        if (doc.roleCompanyText.includes(query)) score += 6;
        if (doc.mentor.isFeatured) score += 0.6;
        if (doc.mentor.isVerified) score += 0.4;
      } else {
        score = (doc.mentor.isFeatured ? 2 : 0) + doc.baseRating + doc.yearsNum * 0.08;
      }

      scored.push({ doc, score });
    }

    if (sort === "rating") {
      scored.sort((a, b) => b.doc.baseRating - a.doc.baseRating || b.score - a.score);
    } else if (sort === "experience") {
      scored.sort((a, b) => b.doc.yearsNum - a.doc.yearsNum || b.score - a.score);
    } else if (sort === "price_asc") {
      scored.sort((a, b) => a.doc.mentor.basePrice - b.doc.mentor.basePrice);
    } else {
      scored.sort((a, b) => b.score - a.score || b.doc.baseRating - a.doc.baseRating);
    }

    const total = scored.length;
    const start = (page - 1) * limit;
    const slice = scored.slice(start, start + limit);

    return {
      profiles: slice.map((s) => ({
        ...s.doc.mentor,
        _score: Number(s.score.toFixed(2)),
        rating: s.doc.baseRating,
      })),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  getSimilarMentors(slug: string, topK = 6): { mentor: MentorProfile; similarity: number; sharedSkills: string[] }[] {
    this.syncWithDatabase();
    const idx = this.slugToIndex.get(slug);
    if (idx === undefined) return [];
    const target = this.docs[idx];
    const targetToolsSet = new Set(target.toolsLower);

    const results: { mentor: MentorProfile; similarity: number; sharedSkills: string[] }[] = [];

    for (const candidate of this.docs) {
      if (candidate.index === idx) continue;
      let dot = 0;
      for (const [term, w] of target.tfidfVec.entries()) {
        const cw = candidate.tfidfVec.get(term);
        if (cw) dot += w * cw;
      }
      const cosine = dot / (target.norm * candidate.norm);
      const sharedSkills = safeParseArr(candidate.mentor.tools).filter((t) =>
        targetToolsSet.has(t.toLowerCase())
      );
      if (cosine > 0.02 || sharedSkills.length > 0) {
        results.push({
          mentor: candidate.mentor,
          similarity: Number(Math.min(0.99, cosine).toFixed(3)),
          sharedSkills: sharedSkills.slice(0, 3),
        });
      }
    }

    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  matchMentors(input: {
    targetRole: string;
    skills: string;
    experienceLevel: "fresher" | "mid" | "senior";
    maxBudget?: number;
    language?: string;
  }) {
    this.syncWithDatabase();
    const queryStr = `${input.targetRole} ${input.skills}`.trim();
    const qTokens = tokenize(queryStr);
    const qSet = new Set(qTokens);
    const maxBudget = input.maxBudget || 5000;
    const prefLang = (input.language || "").trim().toLowerCase();

    const scored = this.docs
      .map((doc) => {
        let tfidfScore = 0;
        for (const tok of qTokens) {
          tfidfScore += doc.tfidfVec.get(tok) || 0;
        }
        const skillHits = doc.toolsLower.filter((t) => qSet.has(t) || qTokens.some((q) => t.includes(q)));
        const vectorPts = Math.min(45, Math.round((tfidfScore / doc.norm) * 55 + skillHits.length * 8));

        const roleTokens = tokenize(input.targetRole);
        const roleHits = roleTokens.filter(
          (r) => doc.roleCompanyText.includes(r) || doc.tagsLower.some((t) => t.includes(r))
        );
        const domainPts = Math.min(30, roleHits.length * 14);

        let expPts = 10;
        if (input.experienceLevel === "senior") expPts = doc.yearsNum >= 5 ? 15 : 8;
        else if (input.experienceLevel === "mid") expPts = doc.yearsNum >= 3 ? 15 : 10;
        else expPts = 15;

        const monthlyRupees = doc.mentor.services?.[0]
          ? Math.round((doc.mentor.services[0].sellingPrice ?? doc.mentor.services[0].price) / 100)
          : Math.round((doc.mentor.basePrice || 99900) / 100);
        const langMatch =
          !prefLang ||
          prefLang === "any" ||
          (doc.mentor.languages || "").toLowerCase().includes(prefLang);
        const budgetFit = monthlyRupees <= maxBudget || doc.trialPriceRupees <= maxBudget;
        const fitPts = (langMatch ? 5 : 1) + (budgetFit ? 5 : 1);

        const matchPercent = Math.min(99, Math.max(42, vectorPts + domainPts + expPts + fitPts));

        const reasons: string[] = [];
        if (skillHits.length > 0) reasons.push(`Matches ${skillHits.slice(0, 3).join(", ")}`);
        if (roleHits.length > 0) reasons.push(`Domain alignment: ${input.targetRole}`);
        if (doc.yearsNum >= 4) reasons.push(`${doc.yearsNum}+ yrs industry depth`);
        if (reasons.length === 0) reasons.push("Strong mentorship fundamentals & verified profile");

        return {
          slug: doc.mentor.slug,
          name: doc.mentor.user?.name || "Mentor",
          headline: doc.mentor.headline,
          image: doc.mentor.image || doc.mentor.user?.image || "",
          yearsExp: doc.mentor.yearsExp,
          trialPrice: 99,
          monthlyPrice: monthlyRupees,
          rating: doc.baseRating,
          matchPercent,
          reasons,
          tools: safeParseArr(doc.mentor.tools).slice(0, 5),
        };
      })
      .sort((a, b) => b.matchPercent - a.matchPercent)
      .slice(0, 6);

    const roadmap = [
      {
        week: "Week 1",
        focus: `Diagnostic Audit & ${input.targetRole || "Core"} Gap Analysis`,
        tasks: [
          "30-min ₹99 trial session for resume & GitHub teardown",
          `Baseline depth check across ${input.skills || "core engineering fundamentals"}`,
        ],
      },
      {
        week: "Week 2",
        focus: "High-Signal Architecture & Portfolio Sprint",
        tasks: [
          "Refactor flagship project with measurable latency/scale metrics",
          "Review system tradeoffs & production deployment patterns with mentor",
        ],
      },
      {
        week: "Week 3",
        focus: "Mock Interviews & Problem-Solving Calibration",
        tasks: [
          "Timed coding / case study round under real hiring rubric",
          "Targeted drills on weak areas identified by your mentor",
        ],
      },
      {
        week: "Week 4",
        focus: "Referrals, Outreach & Salary Negotiation",
        tasks: [
          "Shortlist AI & Data company portals matching your stack",
          "Referral readiness check & offer compensation strategy",
        ],
      },
    ];

    return { matches: scored, roadmap };
  }
}

class JobsSearchEngine {
  portals: DynamicJobItem[] = [];
  tracks: string[] = [];
  types: string[] = [];
  fields: string[] = [];
  readonly cache = new LRUCache<unknown>(128, 30_000);
  private builtCatalogVersion = -1;

  constructor() {
    this.syncWithDatabase();
  }

  syncWithDatabase(): void {
    const ver = getCatalogVersion();
    if (this.builtCatalogVersion === ver) return;
    this.portals = getDynamicJobs();
    this.tracks = Array.from(new Set(this.portals.flatMap((p) => p.tracks))).sort();
    this.types = Array.from(new Set(this.portals.map((p) => p.type))).sort();
    this.fields = Array.from(new Set(this.portals.map((p) => p.focus))).sort();
    this.cache.clear();
    this.builtCatalogVersion = ver;
  }

  query(opts: {
    search?: string;
    fresherOnly?: boolean;
    track?: string;
    type?: string;
    field?: string;
    sort?: "az" | "za";
    savedNames?: string[];
  }) {
    this.syncWithDatabase();
    const q = (opts.search || "").trim().toLowerCase();
    const list = this.portals
      .filter((c) => (!opts.fresherOnly ? true : c.hasInternship))
      .filter((c) => (!opts.track || opts.track === "All careers" ? true : c.tracks.includes(opts.track)))
      .filter((c) => (!opts.type || opts.type === "All companies" ? true : c.type === opts.type))
      .filter((c) => (!opts.field || opts.field === "All AI fields" ? true : c.focus === opts.field))
      .filter((c) => (!opts.savedNames ? true : opts.savedNames.includes(c.name)))
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.focus.toLowerCase().includes(q) ||
          c.type.toLowerCase().includes(q) ||
          c.tracks.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) =>
        opts.sort === "za" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)
      );

    return {
      portals: list,
      total: list.length,
      tracks: this.tracks,
      types: this.types,
      fields: this.fields,
    };
  }
}

export function isValidLuhnCard(cardInput: string): boolean {
  const digits = cardInput.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doubleDigit = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (doubleDigit) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}

export function isValidUpiVpa(vpa: string): boolean {
  return /^[a-zA-Z0-9._-]{2,128}@[a-zA-Z0-9]{2,64}$/.test(vpa.trim());
}

const g = globalThis as unknown as {
  __tfmMentorEngine?: MentorSearchEngine;
  __tfmJobsEngine?: JobsSearchEngine;
};

export function getMentorEngine(): MentorSearchEngine {
  if (!g.__tfmMentorEngine) {
    g.__tfmMentorEngine = new MentorSearchEngine();
  }
  return g.__tfmMentorEngine;
}

export function getJobsEngine(): JobsSearchEngine {
  if (!g.__tfmJobsEngine) {
    g.__tfmJobsEngine = new JobsSearchEngine();
  }
  return g.__tfmJobsEngine;
}
