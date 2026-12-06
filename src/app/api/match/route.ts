import { NextRequest, NextResponse } from "next/server";
import { getMentorEngine } from "@/lib/engine";

export async function POST(req: NextRequest) {
  const start = performance.now();
  const engine = getMentorEngine();
  try {
    const body = await req.json();
    const targetRole = String(body.targetRole || "AI Engineer").trim();
    const skills = String(body.skills || "Python LLM RAG System Design").trim();
    const experienceLevel =
      body.experienceLevel === "senior" || body.experienceLevel === "mid"
        ? body.experienceLevel
        : "fresher";
    const maxBudget = Math.max(99, Number(body.maxBudget || 5000));
    const language = String(body.language || "Any").trim();

    const result = engine.matchMentors({
      targetRole,
      skills,
      experienceLevel,
      maxBudget,
      language,
    });

    engine.recordLatency(performance.now() - start);
    return NextResponse.json({ ok: true, algorithm: "TF-IDF Cosine + Multi-Objective Utility", ...result });
  } catch {
    return NextResponse.json({ error: "Invalid match request" }, { status: 400 });
  }
}
