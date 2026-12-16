"use client";
import { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
const lessons = [
  {
    title: "Binary search",
    prompt: "Find 34 in this sorted array. How many checks will it take?",
    id: "locate",
    nums: [3, 6, 9, 14, 18, 22, 28, 34, 41],
    steps: [
      {
        a: 0,
        b: 8,
        mid: 4,
        note: "18 is less than 34. Search to the right.",
        why: "The array is sorted. If the middle value is too small, everything on its left is too small as well.",
        label: "Start in the middle",
        code: "mid = ⌊(0 + 8) / 2⌋ = 4",
      },
      {
        a: 5,
        b: 8,
        mid: 6,
        note: "28 is still too small. Move low to 7.",
        why: "Use mid + 1, because we already checked index 6. Keeping it can trap a search in a loop when only two values remain.",
        label: "Discard the left half",
        code: "mid = ⌊(5 + 8) / 2⌋ = 6",
      },
      {
        a: 7,
        b: 8,
        mid: 7,
        note: "Found 34 at index 7 in three checks.",
        why: "Nine values took three checks here. Now try finding 35. When low passes high, the range is empty and the answer is −1.",
        label: "Found it!",
        code: "return 7",
      },
    ],
  },
  {
    title: "Two pointers",
    prompt: "Find two numbers in this sorted array that add up to 26.",
    id: "pair",
    nums: [2, 4, 7, 9, 13, 16, 18, 22, 29],
    steps: [
      {
        a: 0,
        b: 8,
        mid: 8,
        note: "31 is too large. Move right inward.",
        why: "The smallest number plus 29 is already too large. A bigger first number cannot fix it, so we can rule out 29.",
        label: "Start at both ends",
        code: "2 + 29 = 31",
      },
      {
        a: 0,
        b: 7,
        mid: 0,
        note: "24 is too small. Move left inward.",
        why: "22 is the largest number left. Even with it, 2 falls short. Skip 2 and try its neighbour.",
        label: "Raise the sum",
        code: "2 + 22 = 24",
      },
      {
        a: 1,
        b: 7,
        mid: 7,
        note: "The numbers at indices 1 and 7 add up to 26.",
        why: "Moving one pointer at a time only works here because the array is sorted. Try the unsorted version in the DSA sheet.",
        label: "The pair matches",
        code: "4 + 22 = 26",
      },
    ],
  },
  {
    title: "Sliding window",
    prompt: "Find the largest sum of three consecutive numbers.",
    id: "prefix",
    nums: [2, 5, 1, 6, 8, 3, 4],
    steps: [
      {
        a: 0,
        b: 2,
        mid: 2,
        note: "The first window sums to 8.",
        why: "Keep both the current sum and the largest sum. They start out equal, but that changes when a smaller window appears.",
        label: "Add the first three",
        code: "2 + 5 + 1 = 8",
      },
      {
        a: 1,
        b: 3,
        mid: 3,
        note: "Remove 2 and add 6. Best so far is 12.",
        why: "Only the edges change. Keep 5 and 1 in the total and update the two values that crossed the boundary.",
        label: "Slide one place",
        code: "8 − 2 + 6 = 12",
      },
      {
        a: 2,
        b: 4,
        mid: 4,
        note: "Remove 5 and add 8. Best so far is 15.",
        why: "Each slide takes one subtraction and one addition, even if the window contains a thousand elements.",
        label: "Keep the overlap",
        code: "12 − 5 + 8 = 15",
      },
      {
        a: 3,
        b: 5,
        mid: 5,
        note: "Remove 1 and add 3. Best so far is 17.",
        why: "The best sum belongs to indices 3 through 5. If you need the actual window too, record its start each time you beat the best.",
        label: "A new best",
        code: "15 − 1 + 3 = 17",
      },
      {
        a: 4,
        b: 6,
        mid: 6,
        note: "The last sum is 15. The largest was 17.",
        why: "We looked at five windows in one pass. The final sum dropped, which is why we saved the maximum separately.",
        label: "Keep the best",
        code: "17 − 6 + 4 = 15",
      },
    ],
  },
];
export function Trace() {
  const [index, select] = useState(0),
    [step, go] = useState(0);
  const lesson = lessons[index],
    s = lesson.steps[step],
    last = step === lesson.steps.length - 1;
  return (
    <section className="desk">
      <div className="wrap">
        <div className="traceTop">
          <small>Interactive walkthrough</small>
          <label>
            Change lesson{" "}
            <select
              aria-label="Change lesson"
              value={index}
              onChange={(e) => {
                select(+e.target.value);
                go(0);
              }}
            >
              {lessons.map((l, i) => (
                <option key={l.id} value={i}>
                  {l.title}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        <div className="deskLayout">
          <div className="traceMain">
            <h1>
              {lesson.title}
              <span>.</span>
            </h1>
            <p>{lesson.prompt}</p>
            <div
              className="traceGraph"
              aria-label="Array with zero-based indices"
            >
              <div className="cells">
                {lesson.nums.map((n, i) => (
                  <div
                    key={i}
                    className={
                      i === s.mid || (index === 1 && (i === s.a || i === s.b))
                        ? "hit"
                        : i < s.a || i > s.b
                          ? "out"
                          : ""
                    }
                  >
                    <i>{i}</i>
                    <b>{n}</b>
                    {index !== 2 && (
                      <em>
                        {index === 0 && s.a === s.mid && i === s.mid
                          ? "mid"
                          : [
                              i === s.a ? (index === 1 ? "left" : "low") : "",
                              index === 0 && i === s.mid ? "mid" : "",
                              i === s.b ? (index === 1 ? "right" : "high") : "",
                            ]
                              .filter(Boolean)
                              .join("/")}
                      </em>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="explain" aria-live="polite">
              <code>{s.code}</code>
              <span>{s.note}</span>
            </div>
            <div className="steps">
              <button
                className="prev"
                disabled={!step}
                aria-label="Previous step"
                onClick={() => go(step - 1)}
              >
                <ArrowLeft size={18} />
              </button>
              <button className="btn" onClick={() => go(last ? 0 : step + 1)}>
                {last ? (
                  <>
                    Restart <RotateCcw size={16} />
                  </>
                ) : (
                  <>
                    Next step <ArrowRight size={17} />
                  </>
                )}
              </button>
              <span>
                Step {step + 1} of {lesson.steps.length}
              </span>
              <Link className="textLink" href={"/dsa-sheet/" + lesson.id}>
                {index === 0 ? "Solve it" : "Related problem"}{" "}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <aside className="marginNote">
            <div className="mentorBy">
              <img src="/samyak.png" alt="" width="54" height="54" />
              <div>
                <strong>Samyak Jain</strong>
                <p>AI Engineer · 2+ years</p>
              </div>
            </div>
            <div className="inkNote" key={index + "-" + step}>
              <h2>{s.label}</h2>
              <p>{s.why}</p>
            </div>
            <div className="sessionLink">
              <strong>1:1 mentorship</strong>
              <p>30 minutes with Samyak · ₹99</p>
              <Link
                className="btn dark"
                href={
                  "/mentorship?topic=" +
                  encodeURIComponent(
                    lesson.title + " / Step " + (step + 1) + ": " + s.label,
                  )
                }
              >
                Discuss this step <ArrowUpRight size={17} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
