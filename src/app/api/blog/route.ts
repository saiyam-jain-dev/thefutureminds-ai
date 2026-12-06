import { NextRequest, NextResponse } from "next/server";
import { getDynamicBlogPosts } from "@/lib/store";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const query = (url.searchParams.get("search") || "").trim().toLowerCase();
  const topic = (url.searchParams.get("topic") || "All").trim();

  const posts = getDynamicBlogPosts().filter((post) => {
    const matchesQ =
      !query ||
      post.headline.toLowerCase().includes(query) ||
      post.summary.toLowerCase().includes(query);
    const matchesT =
      topic === "All" ||
      post.category.toLowerCase().includes(topic.toLowerCase()) ||
      post.headline.toLowerCase().includes(topic.toLowerCase());
    return matchesQ && matchesT;
  });

  return NextResponse.json({ posts, total: posts.length });
}
