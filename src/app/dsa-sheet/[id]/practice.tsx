"use client";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { problems } from "@/data/problems";
import { useMarks } from "@/components/Controls";
export default function Practice({
  p,
  expected,
}: {
  p: (typeof problems)[number];
  expected: string[];
}) {
  const [code, write] = useState(
    "function solve(x) {\n  // Return your answer here\n  \n}",
  );
  const [result, report] = useState(""),
    [busy, run] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);
  const done = useMarks("fm-solved");
  const [ready, enable] = useState(false);
  const key = "fm-code-" + p.id;
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) write(saved);
    } catch {
    } finally {
      enable(true);
    }
  }, [key]);
  const next = problems[problems.findIndex((t) => t.id === p.id) + 1];
  const save = useRef(() => {});
  save.current = () => {
    if (!done.marks.includes(p.id)) done.toggle(p.id);
  };
  useLayoutEffect(() => {
    if (!busy) return;
    const frame = iframe.current!;
    function message(e: MessageEvent) {
      if (!frame.contentWindow || e.source !== frame.contentWindow) return;
      run(false);
      const { values, error } = e.data ?? {};
      if (error || !Array.isArray(values)) {
        report(String(error || "Invalid output").slice(0, 220));
        return;
      }
      const failed = expected.findIndex((x, i) => x !== values[i]);
      if (failed === -1) {
        report("Passed all " + expected.length + " tests. Problem solved.");
        save.current();
      } else
        report(
          "Test " +
            (failed + 1) +
            " failed.\nInput: " +
            JSON.stringify(p.inputs[failed]) +
            "\nExpected: " +
            expected[failed] +
            "\nYour result: " +
            String(values[failed]).slice(0, 160),
        );
    }
    window.addEventListener("message", message);
    const timer = setTimeout(() => {
      run(false);
      report("Runner unavailable. Please retry.");
    }, 5000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", message);
    };
  }, [busy, expected, p]);
  return (
    <div className="school">
      <div className="wrap bodyPad">
        <Link className="textLink" href="/dsa-sheet">
          ← DSA sheet
        </Link>
        <div className="twoCol">
          <div>
            <small>
              {p.topic} · {p.level}
            </small>
            <h1>{p.name}</h1>
            <p>{p.statement}</p>
            <pre>
              Input: {JSON.stringify(p.inputs[0])}
              {"\n"}Output: {expected[0]}
            </pre>
            <details>
              <summary>Hint</summary>
              <p>{p.hint}</p>
            </details>
            {result && (
              <details>
                <summary>Compare a solution</summary>
                <pre>{p.solution}</pre>
                <p>{p.follow}</p>
              </details>
            )}
            <Link
              className="textLink chunk"
              href={"/mentorship?topic=" + encodeURIComponent("DSA: " + p.name)}
            >
              Ask Samyak about this problem →
            </Link>
          </div>
          <div className="editor">
            <div className="row">
              <strong>JavaScript</strong>
              <span>{expected.length} tests</span>
            </div>
            <textarea
              aria-label="JavaScript solution"
              spellCheck={false}
              disabled={!ready || busy}
              value={code}
              onChange={(e) => {
                const s = e.target.value;
                write(s);
                report("");
                try {
                  localStorage.setItem(key, s);
                } catch {}
              }}
            />
            <div className="row">
              <button
                className="btn"
                disabled={!ready || busy}
                onClick={() => {
                  report("");
                  run(true);
                }}
              >
                <Play size={16} />
                {busy ? "Running" : "Run tests"}
              </button>
              {next && (
                <Link href={"/dsa-sheet/" + next.id}>Next problem →</Link>
              )}
            </div>
            <output>{result}</output>
            {busy && (
              <iframe
                src="/practice.html"
                title="Test runner"
                sandbox="allow-scripts"
                hidden
                ref={iframe}
                onLoad={(e) =>
                  e.currentTarget.contentWindow?.postMessage(
                    { code, cases: p.inputs },
                    "*",
                  )
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
