"use client";
import { useState } from "react";
import { posts } from "@/data/articles";
import { Articles } from "@/components/Articles";
import { Intro } from "@/components/School";
import { SearchBar } from "@/components/Controls";

export default function Blog() {
  const [q, search] = useState("");
  const items = posts.filter((p) =>
    [p.name, p.topic, p.summary]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="school">
      <Intro
        tag="Blogs"
        title="Engineering notes"
        text="Read a worked example, then try a problem on your own."
      />
      <div className="wrap bodyPad">
        <SearchBar q={q} set={search} placeholder="Search articles" />
        {items.length ? (
          <Articles items={items} home={false} />
        ) : (
          <p>No matching articles. Try DSA or AI.</p>
        )}
      </div>
    </div>
  );
}
