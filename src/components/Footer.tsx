"use client";
import Link from "next/link";
import { Brand, links } from "./Navbar";
export function Footer() {
  return (
    <footer className="fmFoot">
      <div className="wrap">
        <Brand />
        <nav>
          {[
            ...links,
            ["Placement planner", "/placement-planner"],
            ["Privacy", "/privacy"],
          ].map(([name, path]) => (
            <Link key={name} href={path}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
