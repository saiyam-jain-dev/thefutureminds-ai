"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DynamicBlogListItem {
  slug: string;
  headline: string;
  category: string;
  summary: string;
  image: string;
  readMinutes: number;
  datePublished: string;
}

const TOPICS = ["All", "Interview", "AI", "Resume", "Salary", "Data"];

export default function BlogPage() {
  const [posts, setPosts] = useState<DynamicBlogListItem[]>([]);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ search: query, topic });
        const res = await fetch(`/api/blog?${params.toString()}`, { signal: controller.signal });
        if (res.ok && active) {
          const data = await res.json();
          setPosts(data.posts || []);
        }
      } catch {
      } finally {
        if (active) setLoading(false);
      }
    }, 100);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, topic]);

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-8">
          <span className="tag-brand inline-block mb-3">
            Career Guides · {posts.length} Dynamic Articles
          </span>
          <h1 className="font-manrope text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-3">
            Career Insights for Growing Professionals
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            Practical playbooks stored &amp; published dynamically from the TheFutureMinds.ai editorial console.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles (e.g. FAANG, SQL, PM, Salary)..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm outline-none focus:border-indigo-600"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  topic === t
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Loading articles from database...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => {
              const date = new Date(post.datePublished).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });
              return (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="aspect-video bg-slate-100 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.headline}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-indigo-600 mb-2">
                        {post.category} · {date} · {post.readMinutes} min read
                      </p>
                      <h2 className="text-base font-bold text-slate-950 group-hover:text-indigo-600 transition-colors line-clamp-2">
                        {post.headline}
                      </h2>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-4">Read article →</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
