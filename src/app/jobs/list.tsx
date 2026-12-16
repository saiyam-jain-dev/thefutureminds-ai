"use client";
import Tracker from "./tracker";
import { useState } from "react";
import Link from "next/link";
import { CompanyMark, RoleFacts } from "./bits";
import {
  ArrowUpRight,
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Search,
  Building2,
  CalendarDays,
  ClipboardList,
  X,
} from "lucide-react";
import type { Opening } from "@/lib/openings";
import data from "@/data/companies.json";
import { useMarks } from "@/components/Controls";
export default function Listing({
  initial,
  jobs,
}: {
  initial: string;
  jobs: (Omit<Opening, "details"> & { fresh: boolean })[];
}) {
  const [q, search] = useState(""),
    [tab, set] = useState(initial);
  const [india, limit] = useState(false);
  const inIndia = (location: string) =>
    /India|, IN$|Bengaluru|Chennai|Hyderabad|Mumbai|Gurugram|Pune/i.test(
      location,
    );
  const saved = useMarks("fm-jobs");
  const term = q.trim().toLowerCase().replace(/^#/, "");
  const found = jobs.filter(
    (j) =>
      (!india || inIndia(j.location) || term === j.id) &&
      [
        j.id,
        j.title,
        j.company,
        j.location,
        j.type,
        j.eligibility,
        inIndia(j.location) ? "India" : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(term) &&
      (tab === "Saved"
        ? saved.marks.includes(j.id)
        : tab === "Last 48 hours"
          ? j.fresh
          : !j.fresh),
  );
  const companies = data.portals.filter((p) =>
    p.name.toLowerCase().includes(term),
  );
  const directory = tab === "Companies";
  const tabs = [
    ["Last 48 hours", CalendarDays],
    ["Archive", BriefcaseBusiness],
    ["Saved", Bookmark],
    ["Companies", Building2],
    ["My applications", ClipboardList],
  ] as const;
  const [page, show] = useState(1);
  const reset = () => {
    show(1);
    search("");
    limit(false);
  };
  const archive = tab === "Archive";
  const perPage = 18;
  return (
    <>
      <div className="jobsHeading">
        <div>
          <h1>Early career jobs</h1>
          <p>Internships and entry-level roles from employer career sites.</p>
        </div>
        {tab !== "My applications" && (
          <div className="jobSearch">
            <Search size={20} />
            <input
              aria-label="Search jobs"
              type="search"
              placeholder={
                directory ? "Search companies" : "Job ID, company, city or role"
              }
              value={q}
              onChange={(e) => {
                search(e.target.value);
                show(1);
              }}
            />
            {q && (
              <button
                aria-label="Clear job search"
                onClick={() => {
                  search("");
                  show(1);
                }}
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="jobTabs">
        {tabs.map(([label, Icon]) => (
          <button
            key={label}
            aria-pressed={tab === label}
            onClick={() => {
              set(label);
              reset();
            }}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>
      {tab === "My applications" ? (
        <div className="jobTracker">
          <Tracker />
        </div>
      ) : directory ? (
        <>
          <p className="boardCount">{companies.length} company career sites</p>
          <div className="companyDirectory">
            {companies.map((c) => (
              <a
                key={c.name}
                href={c.careersUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <CompanyMark company={c.name} />
                <b>{c.name}</b>
                <ArrowUpRight size={17} />
              </a>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="jobCount">
            <div>
              <strong aria-live="polite">
                {found.length} {found.length === 1 ? "role" : "roles"}
              </strong>
              <span>
                {archive
                  ? "Older listings. Check availability with the employer."
                  : tab === "Saved"
                    ? "Saved on this device"
                    : "Newest first"}
              </span>
            </div>
            <label>
              <input
                type="checkbox"
                checked={india}
                onChange={() => {
                  limit(!india);
                  show(1);
                }}
              />
              India only
            </label>
          </div>
          {saved.error && (
            <p role="alert">Bookmarks unavailable on this device.</p>
          )}
          {jobs.some((j) => j.id === term) &&
            !found.some((j) => j.id === term) && (
              <Link className="textLink" href={"/jobs/" + term}>
                View job #{term} <ArrowRight size={16} />
              </Link>
            )}
          <div className="jobCards">
            {found.slice(0, page * perPage).map((j) => {
              const marked = saved.marks.includes(j.id);
              return (
                <article key={j.id} className="jobCard">
                  <div className="jobBy">
                    <CompanyMark company={j.company} />
                    <b>{j.company}</b>
                    <button
                      className="jobIconBtn"
                      aria-label={"Save " + j.title}
                      aria-pressed={marked}
                      onClick={() => saved.toggle(j.id)}
                    >
                      <Bookmark
                        fill={marked ? "currentColor" : "none"}
                        size={21}
                      />
                    </button>
                  </div>
                  <h2>
                    <Link prefetch={false} href={"/jobs/" + j.id}>
                      {j.title}
                    </Link>
                  </h2>
                  <RoleFacts job={j} />
                  <div className="cardBase">
                    <span>#{j.id}</span>
                    <b>
                      {j.closed ? "Closed" : "View job"}{" "}
                      <ArrowRight size={16} />
                    </b>
                  </div>
                </article>
              );
            })}
          </div>
          {found.length > page * perPage && (
            <button
              className="btn outline moreJobs"
              onClick={() => show(page + 1)}
            >
              Show more jobs
            </button>
          )}
          {!found.length && (
            <div className="emptyJobs">
              <h2>
                {tab === "Saved" && !term && !india
                  ? "No jobs saved yet"
                  : "No matching roles"}
              </h2>
              <p>
                {tab === "Saved"
                  ? "Use the bookmark on a listing to keep it here."
                  : "Try a different job ID, company or location."}
              </p>
              {india || q ? (
                <button className="textLink" onClick={reset}>
                  Clear filters
                </button>
              ) : (
                <button className="textLink" onClick={() => set("Companies")}>
                  Browse company sites <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
          {(india || (!found.length && tab === "Last 48 hours")) && (
            <div className="additionalJobs">
              <strong>More openings in India</strong>
              {[
                [
                  "Naukri",
                  "https://www.naukri.com/fresher-software-engineer-jobs",
                ],
                [
                  "Indeed",
                  "https://in.indeed.com/jobs?q=software+engineer+fresher&fromage=1",
                ],
                [
                  "Google Jobs",
                  "https://www.google.com/search?q=software+engineer+fresher+jobs+India&udm=8",
                ],
              ].map(([name, href]) => (
                <a
                  key={name}
                  href={href}
                  className="textLink"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {name} <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
