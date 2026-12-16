"use client";
import { useState } from "react";
import Link from "next/link";
import catalog from "@/data/cses.json";
import { Intro } from "@/components/School";
import { SearchBar, useMarks, Filters } from "@/components/Controls";
import { Bookmark } from "lucide-react";
const topics = Object.keys(catalog);
const rows = Object.entries(catalog).flatMap(([topic, items]) =>
  items.map(([id, name]) => ({ topic, id, name })),
);
export default function Extended() {
  const [topic, set] = useState("All topics"),
    [q, search] = useState(""),
    [show, filter] = useState("All"),
    [page, move] = useState(0);
  const done = useMarks("cses-done"),
    save = useMarks("cses-saved");
  const results = rows.filter(
    (p) =>
      (topic === "All topics" || topic === p.topic) &&
      [p.id, p.name, p.topic]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()) &&
      (show === "All" ||
        (show === "Revision"
          ? save.marks.includes(p.id)
          : done.marks.includes(p.id) === (show === "Solved"))),
  );
  const last = Math.max(0, Math.ceil(results.length / 20) - 1),
    current = Math.min(page, last);
  return (
    <div className="school">
      <Intro
        tag="DSA sheet"
        title="Extended practice"
        text="Work from introductory exercises to advanced graph algorithms. Problem statements and judging open on CSES. Check off solved problems here."
      />
      <div className="wrap narrow bodyPad">
        <div className="row">
          <Link className="textLink" href="/dsa-sheet">
            ← JavaScript practice
          </Link>
          <a href="https://cses.fi/problemset/" className="textLink">
            CSES Problem Set ↗
          </a>
        </div>
        <p>
          {done.marks.length} / {rows.length} solved ·{" "}
          {done.error || save.error
            ? "Storage unavailable"
            : "Saved on this device"}
        </p>
        <div className="row">
          <SearchBar
            placeholder="Problem, ID or topic"
            q={q}
            set={(v) => {
              search(v);
              move(0);
            }}
          />
          <select
            aria-label="Topic"
            value={topic}
            onChange={(e) => {
              set(e.target.value);
              move(0);
            }}
          >
            {["All topics", ...topics].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <Filters
          items={["All", "Unsolved", "Solved", "Revision"]}
          value={show}
          set={(v) => {
            filter(v);
            move(0);
          }}
        />
        <p>{results.length} problems</p>
        <div>
          {results.slice(current * 20, current * 20 + 20).map((p) => (
            <div className="problem" key={p.id}>
              <input
                type="checkbox"
                checked={done.marks.includes(p.id)}
                aria-label={"Solved " + p.name}
                onChange={() => done.toggle(p.id)}
              />
              <a
                href={"https://cses.fi/problemset/task/" + p.id + "/"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>{p.name} ↗</strong>
                <span>{p.topic}</span>
              </a>
              <button
                aria-pressed={save.marks.includes(p.id)}
                aria-label={"Save " + p.name}
                onClick={() => save.toggle(p.id)}
              >
                <Bookmark
                  size={18}
                  fill={save.marks.includes(p.id) ? "currentColor" : "none"}
                />
              </button>
            </div>
          ))}
        </div>
        {last > 0 && (
          <div className="row">
            <button
              className="btn outline"
              disabled={!current}
              onClick={() => {
                move(current - 1);
                window.scrollTo(0, 220);
              }}
            >
              Previous
            </button>
            {current + 1} / {last + 1}
            <button
              className="btn"
              disabled={current === last}
              onClick={() => {
                move(current + 1);
                window.scrollTo(0, 220);
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
