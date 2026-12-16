"use client";
import notes from "@/data/notes.json";
import { useEffect, useState } from "react";
import { SearchBar, Filters, useMarks } from "@/components/Controls";
import { Intro } from "@/components/School";
import Link from "next/link";
export default function Notes() {
  const [level, set] = useState("All levels"),
    [topic, pick] = useState("All topics"),
    [q, search] = useState("");
  const { marks, toggle, error } = useMarks("fm-notes");
  useEffect(() => {
    const title = new URLSearchParams(location.search).get("q");
    if (title) search(title);
  }, []);
  const items = notes.filter(
    (n) =>
      (topic === "All topics" || topic === n.topic) &&
      (level === "All levels" || level === n.level) &&
      [n.title, n.topic, n.why, n.example]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="school">
      <Intro
        tag="Coding notes"
        title="From syntax to system design"
        text="Read the example first. Predict what happens, then open the explanation and test yourself in the quiz."
      />
      <div className="wrap narrow bodyPad">
        <div className="row">
          <SearchBar q={q} set={search} placeholder="Find a concept" />
          <select
            aria-label="Subject"
            value={topic}
            onChange={(e) => pick(e.target.value)}
          >
            {["All topics", ...new Set(notes.map((n) => n.topic))].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <Filters
          items={["All levels", "Basics", "Intermediate", "Advanced"]}
          set={set}
          value={level}
        />
        <div className="row">
          <p>
            {marks.length} / {notes.length} studied ·{" "}
            {error ? "Storage unavailable" : "On this device"}
          </p>
          <Link
            className="btn"
            href={"/quiz?subject=" + encodeURIComponent(topic)}
          >
            Take a quiz →
          </Link>
        </div>
        <div>
          {!items.length && (
            <p>No matches. Clear a filter or change the search.</p>
          )}
          {items.map((n) => (
            <details key={n.title}>
              <summary>
                <small>
                  {n.level} · {n.topic}
                </small>
                {n.title}
                {marks.includes(n.title) ? " ✓" : ""}
                <pre>{n.example}</pre>
              </summary>
              <p>
                <strong>{n.question}</strong>
              </p>
              <p>
                {n.answers[0]}. {n.why}
              </p>
              <button className="textLink" onClick={() => toggle(n.title)}>
                {marks.includes(n.title) ? "Review again" : "Mark studied"}
              </button>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
