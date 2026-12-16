"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { paths } from "@/data/paths";
import { problems } from "@/data/problems";
import { useMarks } from "./Controls";

const stages = ["Third year", "Final year", "Graduated"];
const focus = ["Finding openings", "Getting shortlisted", "Passing interviews"];
const notes = [
  [
    "Where do I apply?",
    "Start with one job description. Check the degree, batch and location before you spend an evening adjusting your resume.",
  ],
  [
    "No replies yet?",
    "Compare your first project bullet with the role. Can a recruiter see which requirement you meet without opening your GitHub?",
  ],
  [
    "Stuck in interviews?",
    "Write down the last question that threw you. Practise the explanation from memory, then check what you missed.",
  ],
];
const search = [
  "Save three job titles used by employers for your role.",
  "Check five company career pages and bookmark two entry-level roles.",
  "Compare the eligibility rules for two openings. Record the deadlines.",
  "Ask an alumnus which team hires for this role and where openings appear.",
  "Search for graduate trainee and associate roles outside your usual city.",
  "Find two smaller employers using the skills from your project.",
  "Review applications still waiting for a reply and check their status.",
  "Compare two roles you skipped. Was the missing skill required or preferred?",
  "Send one specific question to a graduate working in your target role.",
  "Look up a second job title for the same responsibilities and save a search.",
  "Check employer portals for new listings and remove expired links.",
  "Count applications, replies and interviews. Choose one change for next week.",
];
const proof = [
  "Write one resume bullet about a feature you built yourself.",
  "Compare the top half of your resume with a real job description.",
  "Add a setup command and a working example to your project README.",
  "Replace an unsupported metric with a test someone can reproduce.",
  "Record a 60-second project demo and watch it without sound.",
  "Ask a peer what they think your strongest skill is after a 15-second scan.",
  "Check every project link in a signed-out browser.",
  "Add an edge case to your tests and explain why it matters.",
  "Write a short note about a design tradeoff in your project.",
  "Create a second resume version for a related role.",
  "Rehearse the follow-up to your strongest project bullet.",
  "Compare which resume led to conversations. Keep the clearer examples.",
];
function planFor(
  week: number,
  months: number,
  stage: number,
  role: number,
  goal: number,
) {
  const path = paths[role],
    unit = (week - 1) % 12,
    second = week > 12;
  const milestone = path.stages[Math.floor((week - 1) / 3)];
  const phase = (week - 1) % 3;
  const projectStep = [
    milestone[1],
    "Build a small example for " +
      milestone[0] +
      ". Add a sample input and expected result.",
    "Show your " + milestone[0] + " work to a peer and fix one confusing part.",
    "Add an edge case to your " + milestone[0] + " example.",
    "Explain a tradeoff in your " + milestone[0] + " project without notes.",
    "Record a short " + milestone[0] + " demo for your portfolio.",
  ][phase];
  const problem = problems[(week - 1 + goal * 3) % problems.length];
  const target = stage === 0 ? "internship" : "graduate role";
  const first = [
    "Check your college internship board and save two roles open to your year.",
    "Check your placement cell’s next drive and one off-campus graduate role.",
    "Find three graduate roles that accept your graduation year.",
  ];
  const outreach =
    goal === 0
      ? "Apply to one eligible " + target + "."
      : goal === 1
        ? "Send a tailored resume to two matching employers."
        : "Apply to two roles with a format you can practise.";
  const tasks = [
    [
      week === 1 ? first[stage] : search[unit],
      week === 1 ? "/blog/fresher-job-search" : "/jobs",
    ],
    [
      outreach +
        " " +
        (second
          ? "Compare replies with your first 12 weeks."
          : "Record the job ID and date."),
      "/jobs",
    ],
    [
      goal === 1
        ? proof[unit]
        : goal === 2
          ? "Practise a " +
            path.name +
            " interview. Explain one answer and ask a peer for a follow-up."
          : projectStep,
      goal === 1
        ? "/blog/project-resume"
        : goal === 2
          ? "/interview-questions"
          : "/roadmap/" + path.slug,
    ],
    [
      role === 4
        ? "Explain a SQL query or a database tradeoff without notes."
        : "Solve “" + problem.name + "” and explain the time cost.",
      role === 4
        ? "/interview-questions?topic=Databases"
        : "/dsa-sheet/" + problem.id,
    ],
  ];
  if (week % 2 === 0)
    tasks[1] = [
      "Update the status of each application. Follow up where the employer invites it.",
      "/jobs?tab=log",
    ];
  if (second) tasks[0] = [proof[unit], "/blog/project-resume"];
  if (goal === 1 && second) tasks[2] = [projectStep, "/roadmap/" + path.slug];
  return tasks;
}
const initial = { stage: 1, role: 1, goal: 0, months: 3, week: 1 };
export function Plan() {
  const [plan, update] = useState(initial);
  const { marks, toggle, error } = useMarks("fm-plan-done");
  const { stage, role, goal, months, week } = plan;
  const [ready, enable] = useState(false);
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem("fm-plan") || "null");
      if (
        p &&
        stages[p.stage] &&
        paths[p.role] &&
        focus[p.goal] &&
        [3, 6].includes(p.months) &&
        Number.isInteger(p.week) &&
        p.week >= 1 &&
        p.week <= 4 * p.months
      )
        update(p);
    } catch {
    } finally {
      enable(true);
    }
  }, []);
  function change(part: Partial<typeof initial>) {
    const value = { ...plan, week: 1, ...part };
    update(value);
    try {
      localStorage.setItem("fm-plan", JSON.stringify(value));
    } catch {}
  }
  const weeks = months * 4;
  const tasks = planFor(week, months, stage, role, goal);
  const taskId = (w: number, i: number) =>
    [stage, role, goal, months, w, i].join("-");
  const context =
    stages[stage] +
    " / " +
    paths[role].name +
    " / " +
    focus[goal] +
    " / Week " +
    week;
  return (
    <section className="desk plan">
      <div className="wrap">
        <div className="traceTop">
          <small>Placement planner</small>
          <div className="period">
            {[3, 6].map((m) => (
              <button
                key={m}
                disabled={!ready}
                aria-pressed={months === m}
                onClick={() => change({ months: m })}
              >
                {m} months
              </button>
            ))}
          </div>
        </div>
        <h1>
          Your first job search<span>,</span> <em>week by week.</em>
        </h1>
        <div className="choices">
          {(
            [
              ["stage", "Career stage", stages],
              [
                "role",
                "My path",
                paths.map((p) =>
                  p.name
                    .replace(" development", "")
                    .replace(" for placements", ""),
                ),
              ],
              ["goal", "I need help with", focus],
            ] as const
          ).map(([k, label, options]) => (
            <label key={k}>
              {label}
              <select
                disabled={!ready}
                value={plan[k]}
                onChange={(e) => change({ [k]: +e.target.value })}
              >
                {options.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="deskLayout">
          <div>
            <div className="row">
              <h2>
                Week {week} <span>of {weeks}</span>
              </h2>
              <div className="arrows">
                <button
                  disabled={week === 1}
                  onClick={() => change({ week: week - 1 })}
                  aria-label="Previous week"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  disabled={week === weeks}
                  onClick={() => change({ week: week + 1 })}
                  aria-label="Next week"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
            <div className="weeks">
              {Array.from({ length: weeks }, (_, i) => (
                <button
                  key={i}
                  aria-label={"Week " + (i + 1)}
                  aria-pressed={week === i + 1}
                  className={
                    tasks.every((_, k) => marks.includes(taskId(i + 1, k)))
                      ? "done"
                      : ""
                  }
                  onClick={() => change({ week: i + 1 })}
                />
              ))}
            </div>
            <div aria-live="polite">
              {tasks.map(([task, url], i) => (
                <div key={task} className="toDo">
                  <input
                    aria-label={"Complete: " + task}
                    type="checkbox"
                    checked={marks.includes(taskId(week, i))}
                    onChange={() => toggle(taskId(week, i))}
                  />
                  <Link href={url}>
                    {task}
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              ))}
            </div>
            <div className="saved">
              {tasks.filter((_, i) => marks.includes(taskId(week, i))).length}{" "}
              of 4 complete ·{" "}
              {error ? "Local storage unavailable" : "Saved on this device"} ·{" "}
              <Link href="/jobs?tab=log">Application log →</Link>
            </div>
          </div>
          <aside className="marginNote">
            <div className="mentorBy">
              <img src="/samyak.png" alt="" width="60" height="60" />
              <div>
                <strong>Samyak Jain</strong>
                <p>AI Engineer · 2+ years</p>
              </div>
            </div>
            <div className="inkNote" key={goal}>
              <h2>{notes[goal][0]}</h2>
              <p>{notes[goal][1]}</p>
            </div>
            <div className="sessionLink">
              <strong>1:1 placement guidance</strong>
              <p>30 minutes with Samyak · ₹99</p>
              <Link
                className="btn dark"
                href={"/mentorship?topic=" + encodeURIComponent(context)}
              >
                Review my plan <ArrowUpRight size={17} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
