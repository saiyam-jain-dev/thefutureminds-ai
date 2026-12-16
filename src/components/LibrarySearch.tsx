"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, ArrowUpRight } from "lucide-react";

export type Entry = {
  title: string;
  group: string;
  url: string;
  keywords?: string;
};
export function LibrarySearch({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const [active, activate] = useState(0);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => {
    function focus(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        document.activeElement !== input.current
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", focus);
    return () => document.removeEventListener("keydown", focus);
  }, []);
  const term = query.trim().toLowerCase();
  const hits = term
    ? entries
        .filter((e) =>
          term
            .split(/\s+/)
            .every((word) =>
              [e.title, e.group, e.keywords]
                .join(" ")
                .toLowerCase()
                .includes(word),
            ),
        )
        .sort(
          (a, b) =>
            Number(b.title.toLowerCase().startsWith(term)) -
            Number(a.title.toLowerCase().startsWith(term)),
        )
    : [];
  const shown = open && !!term;
  return (
    <div
      className="catalogSearch"
      role="search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          input.current?.focus();
        }
      }}
    >
      <Search size={21} />
      <input
        type="search"
        ref={input}
        aria-label="Search the library"
        placeholder="Search notes, roadmaps, questions…"
        autoComplete="off"
        value={query}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          activate(0);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && shown && hits[active]) {
            event.preventDefault();
            router.push(hits[active].url);
          }
          if (
            (event.key === "ArrowDown" || event.key === "ArrowUp") &&
            hits.length
          ) {
            event.preventDefault();
            setOpen(true);
            const index =
              (active + (event.key === "ArrowDown" ? 1 : -1) + hits.length) %
              hits.length;
            activate(index);
            document
              .getElementById("hit-" + index)
              ?.scrollIntoView({ block: "nearest" });
          }
        }}
      />
      {query ? (
        <button
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            input.current?.focus();
          }}
        >
          <X size={19} />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
      {shown && (
        <div className="catalogHits">
          <div role="status">
            {hits.length
              ? hits.length + " result" + (hits.length === 1 ? "" : "s")
              : "No results. Try Python, aptitude or SQL."}
          </div>
          {hits.map((h, i) => (
            <Link
              key={h.url}
              href={h.url}
              id={"hit-" + i}
              className={active === i ? "selectedHit" : ""}
              onFocus={() => activate(i)}
            >
              <span>
                <b>{h.title}</b>
                <em>{h.group}</em>
              </span>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
