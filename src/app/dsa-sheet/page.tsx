"use client";
import { useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronRight } from "lucide-react";
import { problems } from "@/data/problems";
import { Intro, Help } from "@/components/School";
import { SearchBar, Filters, useMarks } from "@/components/Controls";
export default function Sheet() {
  const [q, search] = useState(""),
    [status, pick] = useState("All"),
    [topic, set] = useState("All topics");
  const done = useMarks("fm-solved"),
    saved = useMarks("fm-revise");
  const list = problems.filter(
    (p) =>
      (topic === "All topics" || p.topic === topic) &&
      [p.name, p.level, p.topic]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (status === "All" ||
        (status === "Revision"
          ? saved.marks.includes(p.id)
          : done.marks.includes(p.id) === (status === "Solved"))),
  );
  return (
    <div className="school">
      <Intro
        tag="DSA sheet"
        title="Coding practice"
        text="Choose a problem and test your JavaScript solution here. Bookmark tricky ones for a second attempt."
      />
      <div className="wrap narrow bodyPad">
        <div className="row">
          <Link className="textLink" href="/dsa-sheet/walkthrough">
            Step through binary search, two pointers and sliding windows →
          </Link>
          <Link className="textLink" href="/dsa-sheet/advanced">
            400 CSES problems →
          </Link>
        </div>
        <div className="row">
          <strong>
            {done.marks.length} / {problems.length} solved
          </strong>
          <p>
            {done.error || saved.error
              ? "Storage unavailable"
              : "Progress saved on this device"}
          </p>
        </div>
        <progress value={done.marks.length} max={problems.length} />
        <div className="row">
          <SearchBar
            q={q}
            set={search}
            placeholder="Search by problem or difficulty"
          />
          <select
            aria-label="Topic"
            value={topic}
            onChange={(e) => set(e.target.value)}
          >
            {["All topics", ...new Set(problems.map((p) => p.topic))].map(
              (t) => (
                <option key={t}>{t}</option>
              ),
            )}
          </select>
        </div>
        <Filters
          items={["All", "Unsolved", "Solved", "Revision"]}
          value={status}
          set={pick}
        />
        <div>
          {!list.length && (
            <p>No problems here yet. Try All or change the topic.</p>
          )}
          {list.map((p) => (
            <div className="problem" key={p.id}>
              <button
                aria-label={"Bookmark " + p.name}
                aria-pressed={saved.marks.includes(p.id)}
                onClick={() => saved.toggle(p.id)}
              >
                <Bookmark
                  size={18}
                  fill={saved.marks.includes(p.id) ? "currentColor" : "none"}
                />
              </button>
              <Link href={"/dsa-sheet/" + p.id}>
                <strong>
                  {done.marks.includes(p.id) ? "✓ " : ""}
                  {p.name}
                </strong>
                <span>{p.topic}</span>
                <b className={p.level}>{p.level}</b>
                <ChevronRight size={17} />
              </Link>
            </div>
          ))}
        </div>
        <Help topic="DSA practice" />
      </div>
    </div>
  );
}
