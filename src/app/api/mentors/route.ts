import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";

export async function GET(req: NextRequest) {
  const start = performance.now();
  const engine = getMentorEngine();
  const url = new URL(req.url);

  const search = (url.searchParams.get("search") || "").trim();
  const tag = (url.searchParams.get("tag") || "").trim();
  const sort = (url.searchParams.get("sort") || "relevance").trim();
  const minExp = Math.max(0, Number(url.searchParams.get("minExp") || 0));
  const maxPrice = Math.max(99, Number(url.searchParams.get("maxPrice") || 100000));
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit") || 50)));

  const cacheKey = `mentors:${search.toLowerCase()}|${tag.toLowerCase()}|${sort}|${minExp}|${maxPrice}|${page}|${limit}`;
  const cached = engine.queryCache.get(cacheKey);
  if (cached) {
    engine.recordLatency(performance.now() - start);
    return NextResponse.json(cached, {
      headers: {
        "X-Cache": "HIT",
        "X-Engine": "BM25+Trie+Levenshtein",
        "Cache-Control": "public, max-age=15, stale-while-revalidate=30",
      },
    });
  }

  const res = engine.searchMentors({ search, tag, sort, minExp, maxPrice, page, limit });

  // Merge live DB ratings for any mentor with verified submitted reviews
  const slugs = res.profiles.map((p) => p.slug);
  if (slugs.length > 0) {
    const ratingAgg = withDbRetry((db) => {
      const placeholders = slugs.map(() => "?").join(",");
      return db
        .prepare(
          `SELECT mentor_slug, AVG(rating) as avg_rating, COUNT(*) as review_count
           FROM reviews
           WHERE mentor_slug IN (${placeholders})
           GROUP BY mentor_slug`
        )
        .all(...slugs) as { mentor_slug: string; avg_rating: number; review_count: number }[];
    });

    const map = new Map(ratingAgg.map((r) => [r.mentor_slug, r]));
    res.profiles = res.profiles.map((p) => {
      const live = map.get(p.slug);
      return live
        ? {
            ...p,
            rating: Number(Number(live.avg_rating).toFixed(1)),
            reviewCount: Number(live.review_count),
          }
        : p;
    });
  }

  engine.queryCache.set(cacheKey, res, 15_000);
  engine.recordLatency(performance.now() - start);

  return NextResponse.json(res, {
    headers: {
      "X-Cache": "MISS",
      "X-Engine": "BM25+Trie+Levenshtein",
      "Cache-Control": "public, max-age=15, stale-while-revalidate=30",
    },
  });
}
