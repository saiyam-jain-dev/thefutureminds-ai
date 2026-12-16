"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import Link from "next/link";
export const links = [
  ["Resources", "/resources"],
  ["Roadmaps", "/roadmap"],
  ["Jobs", "/jobs"],
  ["Blogs", "/blog"],
  ["Community", "/community"],
  ["Mentorship", "/mentorship"],
  ["About Us", "/about-us"],
];
export function Brand() {
  return (
    <Link href="/" className="fmBrand">
      <span>
        <img src="/logo.jpg" alt="" width={62} height={62} />
      </span>
      The Future <b>Minds</b>
    </Link>
  );
}
const study = [
  ["Resources", "/resources"],
  ["Roadmaps", "/roadmap"],
  ["DSA sheet", "/dsa-sheet"],
  ["Aptitude", "/aptitude"],
  ["Coding notes", "/notes"],
  ["Coding quiz", "/quiz"],
  ["Interview roadmap", "/interview-roadmap"],
  ["Interview questions", "/interview-questions"],
];
export function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [account, user] = useState(false);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ACCOUNTS_READY !== "true") return;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => user(!!d.user))
      .catch(() => user(false));
  }, [path]);
  const [open, toggle] = useState(false);
  useEffect(() => {
    toggle(false);
  }, [path]);
  return (
    <>
      <header
        className="fmNav"
        onKeyDown={(e) => {
          if (e.key === "Escape") toggle(false);
        }}
      >
        <div
          className="wrap"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) toggle(false);
          }}
        >
          <Brand />
          <nav aria-label="Main" id="fmMenu" className={open ? "shown" : ""}>
            {links.map(([label, url]) => (
              <Link
                key={url}
                aria-current={path.startsWith(url) ? "page" : undefined}
                href={url}
              >
                {label}
              </Link>
            ))}
          </nav>
          {process.env.NEXT_PUBLIC_ACCOUNTS_READY === "true" ? (
            <Link
              className="btn accountLink"
              href={account ? "/account" : "/login"}
            >
              {account ? "Account" : "Sign in"}
            </Link>
          ) : (
            <Link
              className="btn accountLink"
              href={path.startsWith("/jobs") ? "/resources" : "/jobs"}
            >
              {path.startsWith("/jobs") ? "Library" : "Find jobs"}
            </Link>
          )}
          <button
            className="toggle"
            aria-controls="fmMenu"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {study.some(([, url]) => path.startsWith(url)) && (
        <nav className="study" aria-label="Study topics">
          <div className="wrap">
            <label>
              Study topics
              <select
                aria-label="Study topic"
                value={study.find(([, url]) => path.startsWith(url))?.[1]}
                onChange={(e) => router.push(e.target.value)}
              >
                {study.map(([name, url]) => (
                  <option key={url} value={url}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            {study.map(([name, url]) => (
              <Link
                key={url}
                href={url}
                aria-current={path.startsWith(url) ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
