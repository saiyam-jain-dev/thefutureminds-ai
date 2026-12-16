"use client";
import { useEffect, useState } from "react";
import { questions } from "@/data/questions";
import { Help, Intro } from "@/components/School";
import { SearchBar, Filters, useMarks } from "@/components/Controls";
export default function Interviews() {
  const [q, search] = useState(""),
    [topic, choose] = useState("All"),
    [todo, only] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get("topic");
    const term = params.get("q");
    if (term) search(term);
    if (t && questions.some((x) => x[0] === t)) choose(t);
  }, []);
  const { marks, toggle, error } = useMarks("fm-interviews");
  const items = questions.filter(
    ([tag, name]) =>
      (topic === "All" || tag === topic) &&
      name.toLowerCase().includes(q.toLowerCase().trim()) &&
      (!todo || !marks.includes(name)),
  );
  return (
    <div className="school">
      <Intro
        tag="Interview prep"
        title="Interview questions"
        text="Give your answer out loud before opening the explanation. Mark a question reviewed when you can give your own example."
      />
      <div className="wrap narrow bodyPad">
        <div className="row">
          <SearchBar q={q} set={search} placeholder="Find a question" />
          <label>
            <input
              type="checkbox"
              checked={todo}
              onChange={() => only(!todo)}
            />{" "}
            Hide reviewed
          </label>
        </div>
        <Filters
          items={["All", ...new Set(questions.map((x) => x[0]))]}
          value={topic}
          set={choose}
        />
        <p>
          {marks.length} of {questions.length} reviewed ·{" "}
          {error ? "Storage unavailable" : "Saved on this device"}
        </p>
        <div>
          {items.length === 0 && (
            <p>No matching questions. Try another topic or filter.</p>
          )}
          {items.map(([tag, name, answer]) => (
            <details key={name}>
              <summary>
                <small>{tag}</small>
                {name}
                {marks.includes(name) && " ✓"}
              </summary>
              <p>{answer}</p>
              <div className="row">
                <button className="textLink" onClick={() => toggle(name)}>
                  {marks.includes(name) ? "Undo review" : "Mark reviewed"}
                </button>
                <a
                  className="textLink"
                  href={"/mentorship?topic=" + encodeURIComponent(name)}
                >
                  Ask Samyak ↗
                </a>
              </div>
            </details>
          ))}
        </div>
        <Help topic="interview practice" />
      </div>
    </div>
  );
}
