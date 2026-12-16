import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  MessagesSquare,
  Calculator,
  Braces,
  Waypoints,
  Layers,
  SquarePlay,
  ListChecks,
  BriefcaseBusiness,
  CalendarCheck,
  ClipboardList,
  NotebookText,
  UsersRound,
  LibraryBig,
} from "lucide-react";
import { LibrarySearch, type Entry } from "./LibrarySearch";
import { paths } from "@/data/paths";
import notes from "@/data/notes.json";
import { questions } from "@/data/questions";
import { problems } from "@/data/problems";
import { posts } from "@/data/articles";
import { aptitude } from "@/data/aptitude";

const essentials = [
  [
    "Coding notes",
    "/notes",
    BookOpenText,
    "blue",
    notes.length + " concepts with examples",
  ],
  [
    "Interview questions",
    "/interview-questions",
    MessagesSquare,
    "purple",
    questions.length + " answered questions",
  ],
  [
    "Aptitude",
    "/aptitude",
    Calculator,
    "orange",
    aptitude(1).length + " types of problems",
  ],
  ["Coding quiz", "/quiz", ListChecks, "green", "Timed practice rounds"],
  [
    "Interview roadmap",
    "/interview-roadmap",
    Waypoints,
    "rose",
    "From screening to HR",
  ],
  [
    "DSA sheet",
    "/dsa-sheet",
    Braces,
    "blue",
    problems.length + " in-browser problems",
  ],
  [
    "Visual walkthroughs",
    "/dsa-sheet/walkthrough",
    SquarePlay,
    "purple",
    "Trace algorithms step by step",
  ],
  ["Job portal", "/jobs", BriefcaseBusiness, "green", "Find entry-level roles"],
] as const;
const extras = [
  [
    "Developer roadmaps",
    "/roadmap",
    LibraryBig,
    "orange",
    paths.length + " paths with projects",
  ],
  [
    "Extended practice",
    "/dsa-sheet/advanced",
    Layers,
    "rose",
    "400 problems on CSES",
  ],
  [
    "Articles",
    "/blog",
    NotebookText,
    "green",
    "Projects and job search advice",
  ],
  [
    "Placement planner",
    "/placement-planner",
    CalendarCheck,
    "blue",
    "Set your own study schedule",
  ],
  [
    "Application log",
    "/jobs?tab=log",
    ClipboardList,
    "purple",
    "Track your applications",
  ],
  [
    "Community",
    "/community",
    UsersRound,
    "orange",
    "WhatsApp and Instagram updates",
  ],
] as const;

const entries: Entry[] = [
  ...[...essentials, ...extras].map(([title, url, , , keywords]) => ({
    title,
    url,
    group: "Resources",
    keywords,
  })),
  ...paths.map((p) => ({
    title: p.name,
    url: "/roadmap/" + p.slug,
    group: "Roadmap",
    keywords: p.stages.map((s) => s[0]).join(" "),
  })),
  ...posts.map((p) => ({
    title: p.name,
    url: "/blog/" + p.slug,
    group: p.topic + " article",
    keywords: p.summary,
  })),
  ...notes.map((n) => ({
    title: n.title,
    group: n.topic + " notes",
    url: "/notes?q=" + encodeURIComponent(n.title),
  })),
  ...questions.map(([tag, title]) => ({
    title,
    group: tag + " interview question",
    url: "/interview-questions?q=" + encodeURIComponent(title),
  })),
  ...problems.map((p) => ({
    title: p.name,
    group: p.topic + " practice",
    url: "/dsa-sheet/" + p.id,
  })),
];

export function LibraryHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="libraryBanner">
      <div className="wrap">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
          <LibrarySearch entries={entries} />
        </div>
        <img src="/library-flight.svg" width="570" height="270" alt="" />
      </div>
    </div>
  );
}

export function Directory({ full = false }: { full?: boolean }) {
  return (
    <div className="directory">
      {(full ? [...essentials, ...extras] : essentials).map(
        ([name, url, Icon, color, hint]) => (
          <Link key={url} aria-label={name} href={url}>
            <span className={"glyph " + color}>
              <Icon size={25} strokeWidth={1.8} />
            </span>
            <span>
              <b>{name}</b>
              <em>{hint}</em>
            </span>
          </Link>
        ),
      )}
    </div>
  );
}
export function Heading({
  title,
  url,
  label,
}: {
  title: string;
  url: string;
  label: string;
}) {
  return (
    <div className="shelfTitle">
      <h2>
        <Link href={url}>{title}</Link>
      </h2>
      <Link href={url}>
        {label} <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export function Reading() {
  return (
    <section className="libraryReading">
      <Heading title="From the blog" url="/blog" label="All articles" />
      <div>
        {posts.slice(0, 3).map((p) => (
          <Link key={p.slug} href={"/blog/" + p.slug}>
            <span>
              {p.topic} <ArrowUpRight size={17} />
            </span>
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
