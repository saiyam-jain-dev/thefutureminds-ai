import { NextRequest, NextResponse } from "next/server";
import { getRequestSessionUser } from "@/lib/auth";
import { withDbRetry } from "@/lib/db";
import { getJobsEngine, getMentorEngine } from "@/lib/engine";

export async function GET(req: NextRequest) {
  const start = performance.now();
  const url = new URL(req.url);
  const search = url.searchParams.get("search") || "";
  const fresherOnly = url.searchParams.get("fresherOnly") === "true";
  const track = url.searchParams.get("track") || "All careers";
  const type = url.searchParams.get("type") || "All companies";
  const field = url.searchParams.get("field") || "All AI fields";
  const sort = url.searchParams.get("sort") === "za" ? "za" : "az";
  const savedOnly = url.searchParams.get("savedOnly") === "true";

  const user = await getRequestSessionUser(req);
  const jobsEngine = getJobsEngine();
  const mentorEngine = getMentorEngine();

  let dbSaved: string[] = [];
  if (user) {
    dbSaved = withDbRetry((db) =>
      (
        db
          .prepare("SELECT company_name FROM saved_jobs WHERE user_email = ? ORDER BY created_at DESC")
          .all(user.email) as { company_name: string }[]
      ).map((r) => r.company_name)
    );
  }

  const cacheKey = `jobs:${search}|${fresherOnly}|${track}|${type}|${field}|${sort}|${savedOnly ? dbSaved.join(",") : "all"}`;
  const cached = !savedOnly ? jobsEngine.cache.get(cacheKey) : undefined;

  if (cached) {
    mentorEngine.recordLatency(performance.now() - start);
    return NextResponse.json(
      { ...(cached as Record<string, unknown>), savedCompanies: dbSaved },
      { headers: { "X-Cache": "HIT" } }
    );
  }

  const result = jobsEngine.query({
    search,
    fresherOnly,
    track,
    type,
    field,
    sort,
    savedNames: savedOnly ? dbSaved : undefined,
  });

  if (!savedOnly) {
    jobsEngine.cache.set(cacheKey, result, 30_000);
  }
  mentorEngine.recordLatency(performance.now() - start);

  return NextResponse.json(
    { ...result, savedCompanies: dbSaved },
    { headers: { "X-Cache": "MISS" } }
  );
}
