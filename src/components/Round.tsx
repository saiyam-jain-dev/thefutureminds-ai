"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import notes from "@/data/notes.json";
import { aptitude, type Question } from "@/data/aptitude";
import { Filters } from "./Controls";
import { Intro } from "./School";
function mix<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
type Card = Question & { order: string[] };
export function Round({ math }: { math: boolean }) {
  const [topic, pick] = useState("All topics"),
    [level, set] = useState("All levels"),
    [timed, clock] = useState(false);
  const [list, fill] = useState<Card[]>([]),
    [answers, record] = useState<string[]>([]),
    [seconds, tick] = useState(0),
    [saved, store] = useState("");
  const key = math ? "fm-maths" : "fm-quiz";
  const source: Question[] = math ? aptitude(1) : notes;
  const topics = ["All topics", ...new Set(source.map((q) => q.topic))];
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("subject");
    if (q && topics.includes(q)) pick(q);
    try {
      store(localStorage.getItem(key) || "");
    } catch {}
  }, [key]);
  const finished =
    list.length > 0 &&
    (list.length === answers.length || (timed && seconds === 0));
  const wrong = list.filter((q, i) => answers[i] !== q.answers[0]);
  const score = list.length - wrong.length;
  useEffect(() => {
    if (!list.length || !timed) return;
    const end = Date.now() + list.length * 60000;
    const timer = setInterval(
      () => tick(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
      500,
    );
    return () => clearInterval(timer);
  }, [list, timed]);
  useEffect(() => {
    if (finished) {
      const result = "Last round: " + score + " / " + list.length;
      store(result);
      try {
        localStorage.setItem(key, result);
      } catch {}
    }
  }, [finished, score, key, list.length]);
  const match = (item: Question) =>
    (topic === "All topics" || topic === item.topic) &&
    (level === "All levels" || level === item.level);
  function start(cards: Question[]) {
    const items = mix(cards)
      .slice(0, 10)
      .map((q) => ({ ...q, order: mix(q.answers) }));
    tick(items.length * 60);
    fill(items);
    record([]);
  }
  const item = list[answers.length];
  return (
    <div className="school">
      <Intro
        tag={math ? "Placement assessments" : "Coding quiz"}
        title={math ? "Aptitude practice" : "Test your fundamentals"}
        text={
          math
            ? "Choose a topic or mix numerical and logical reasoning. New rounds vary the numbers."
            : "Predict outputs and reason about algorithms, databases, web development and AI."
        }
      />
      <div className="wrap narrow bodyPad">
        {!list.length ? (
          <section>
            <div className="row">
              <select
                aria-label="Topic"
                value={topic}
                onChange={(e) => {
                  pick(e.target.value);
                  set("All levels");
                }}
              >
                {topics.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <span>{saved}</span>
            </div>
            <Filters
              items={[
                "All levels",
                ...new Set(
                  source
                    .filter((i) => topic === "All topics" || i.topic === topic)
                    .map((i) => i.level),
                ),
              ]}
              value={level}
              set={set}
            />
            <label>
              <input
                type="checkbox"
                checked={timed}
                onChange={() => clock(!timed)}
              />
              Timed round · one minute per question
            </label>
            <div className="actions">
              <button
                className="btn"
                onClick={() =>
                  start(
                    (math
                      ? aptitude(Math.floor(Math.random() * 100))
                      : notes
                    ).filter(match),
                  )
                }
              >
                Start {Math.min(10, source.filter(match).length)} questions
              </button>
              <Link
                href={math ? "/interview-roadmap" : "/notes"}
                className="textLink"
              >
                {math ? "Interview roadmap" : "Read coding notes"} →
              </Link>
            </div>
          </section>
        ) : finished ? (
          <section>
            <h2>
              {score} / {list.length} correct
            </h2>
            <div className="actions">
              <button
                className="btn"
                onClick={() => {
                  fill([]);
                  record([]);
                }}
              >
                New round
              </button>
              {!!wrong.length && (
                <button className="btn outline" onClick={() => start(wrong)}>
                  Retry missed questions
                </button>
              )}
            </div>
            {list.map((q, i) => (
              <div className="reviewAnswer" key={q.question}>
                <small>
                  {q.topic} ·{" "}
                  {answers[i] === q.answers[0] ? "Correct" : "Review"}
                </small>
                <h3>{q.question}</h3>
                <p>Your answer: {answers[i] ?? "Skipped"}</p>
                <strong>Answer: {q.answers[0]}</strong>
                <p>{q.why}</p>
              </div>
            ))}
          </section>
        ) : (
          <section className="round">
            <div className="row">
              <small>
                {item.topic} · {answers.length + 1} / {list.length}
              </small>
              {timed && (
                <strong>
                  {Math.floor(seconds / 60)}:
                  {String(seconds % 60).padStart(2, "0")}
                </strong>
              )}
            </div>
            <h2>{item.question}</h2>
            {item.order.map((a, i) => (
              <button
                key={item.question + i}
                onClick={() => record([...answers, a])}
              >
                <b>{String.fromCharCode(65 + i)}</b>
                {a}
              </button>
            ))}
            <button className="textLink" onClick={() => fill([])}>
              End round
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
