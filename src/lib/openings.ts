import { cache } from "react";
import { archive, refresh } from "../../server/openings.mjs";
import { cleanOpening } from "../../server/job-text.mjs";
import { jobs } from "@/data/jobs";
import seed from "@/data/public-openings.json";
export type Opening = (typeof jobs)[number] & {
  stamp?: number;
  compensation?: string;
};
let running: Promise<unknown> | undefined;

// Production reads the public job feed. It never needs to write to the function filesystem.
async function published(): Promise<Opening[]> {
  try {
    const response = await fetch(
      "https://raw.githubusercontent.com/saiyam-jain-dev/thefutureminds-ai/job-feed/public-openings.json",
      { next: { revalidate: 600 }, signal: AbortSignal.timeout(4000) },
    );
    if (response.ok) {
      const payload = await response.json();
      if (Array.isArray(payload.rows) && payload.rows.length)
        return payload.rows;
    }
  } catch {
    console.warn("Using the bundled employer listings");
  }
  return seed;
}
async function local(): Promise<Opening[]> {
  const saved = await archive();
  if (Date.now() - saved.time > 6 * 3600000 && !running) {
    running = refresh()
      .catch(() => console.warn("Employer feeds unavailable"))
      .finally(() => {
        running = undefined;
      });
  }
  if (!saved.time && running) {
    await running;
    return (await archive()).rows;
  }
  return saved.rows;
}

export const openings = cache(async (): Promise<Opening[]> => {
  const current = process.env.VERCEL ? await published() : await local();
  const found = new Map<string, Opening>();
  for (const j of [...current, ...seed, ...jobs]) {
    if (
      !found.has(j.id) &&
      /^[a-z0-9-]+$/.test(j.id) &&
      /^https:\/\//i.test(j.url)
    )
      found.set(j.id, cleanOpening(j));
  }
  return [...found.values()].sort((a, b) => (b.stamp || 0) - (a.stamp || 0));
});
export async function getOpening(id: string) {
  return (await openings()).find((j) => j.id === id);
}
