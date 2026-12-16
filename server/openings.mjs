import { cleanOpening, employerText as clean, plainText } from "./job-text.mjs";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const boards =
  "notion ramp linear replit vanta openai anthropic figma supabase posthog elevenlabs vercel zapier deel rippling razorpay browserstack swiggy meesho groww phonepe cred perplexity cursor perplexityai sarvam hyperverge zeta clevertap coinbase mistral rubrik airwallex cloudflare canva cohere plaid databricks redwoodmaterials snowflake quora scale mercury duolingo roblox twitch gitlab sentry asana netlify langchain huggingface mongodb gohighlevel atlan whatnot stripe together modal cleverhire sharechat blinkit".split(
    " ",
  );
const dir = path.resolve("data"),
  file = path.join(dir, "openings.json");
const hours = 3600000;
const role =
  /\b(intern(ship)?|co[- ]?op|new grad(uate)?s?|graduate|apprentice(ship)?|fresher|trainee|early career|junior|entry[- ]level|engineer (i|1)|university grad)\b/i;
const tech =
  /software|developer|programmer|\bAI\b|machine learning|data (engineer|analy|scien)|cybersecurity|information security|full.?stack|front.?end|back.?end|devops|site reliability|cloud engineer|web design|product design|IT support/i;
const date = (s) =>
  new Date(s).toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
export async function archive() {
  try {
    const data = JSON.parse(await readFile(file, "utf8"));
    return { ...data, rows: data.rows.map(cleanOpening) };
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
    return { time: 0, rows: [], sources: 0 };
  }
}
export async function refresh() {
  const prior = await archive();
  const found = new Map(prior.rows.map((j) => [j.id, j]));
  const now = Date.now();
  let sources = 0;
  const queue = [...new Set(boards)];
  async function worker() {
    while (queue.length) {
      const board = queue.shift();
      try {
        const response = await fetch(
          "https://api.ashbyhq.com/posting-api/job-board/" +
            board +
            "?includeCompensation=true",
          { cache: "no-store", signal: AbortSignal.timeout(5500) },
        );
        if (!response.ok) continue;
        const { jobs } = await response.json();
        if (!Array.isArray(jobs)) continue;
        sources++;
        const urls = new Set(
          jobs.filter((j) => j.isListed !== false).map((j) => j.jobUrl),
        );
        for (const old of found.values())
          if (old.board === board) {
            old.closed = !urls.has(old.url);
            old.checked = date(now);
          }
        for (const j of jobs) {
          const stamp = Date.parse(j.publishedAt);
          if (
            !(stamp >= now - 48 * hours && stamp <= now) ||
            j.isListed === false ||
            !tech.test(j.title) ||
            !/^(?!.*\b(senior|staff|principal|director)\b)/i.test(j.title) ||
            (!role.test(j.title) && j.employmentType !== "Intern") ||
            !/^https:\/\//.test(j.jobUrl)
          )
            continue;
          const id = createHash("sha256")
            .update(j.jobUrl)
            .digest("hex")
            .slice(0, 12);
          const desc = plainText(j.descriptionPlain);
          const qualifications = desc
            .split("\n")
            .filter(
              (x) =>
                /degree|graduat|years of experience|enrolled|pursuing|bachelor|currently studying/i.test(
                  x,
                ) && x.length < 360,
            )
            .slice(0, 3)
            .join(" ");
          found.set(id, {
            id,
            board,
            company: board[0].toUpperCase() + board.slice(1),
            title: j.title,
            type: j.employmentType,
            location: [j.location, j.isRemote ? "Remote" : ""]
              .filter(Boolean)
              .join(" · "),
            posted: date(stamp),
            stamp,
            checked: date(now),
            closed: false,
            url: j.jobUrl,
            eligibility:
              qualifications ||
              "Check the employer’s listing for education, visa and location requirements.",
            details: desc,
            compensation: j.compensation?.compensationTierSummary || "",
          });
        }
      } catch {
        continue;
      }
    }
  }
  const employers =
    "BoschGroup Visa Experian ServiceNow WesternDigital Ubisoft Eurofins PublicisGroupe Endava Continental Capgemini SopraSteria Devoteam AccorHotel NIQ SGS Avaloq Wise Grab agoda".split(
      " ",
    );
  async function smart() {
    while (employers.length) {
      const board = employers.shift();
      try {
        const base =
          "https://api.smartrecruiters.com/v1/companies/" + board + "/postings";
        const listings = await Promise.all(
          ["?country=in&limit=100", "?limit=100"].map(async (q) => {
            try {
              const feed = await fetch(base + q, {
                cache: "no-store",
                signal: AbortSignal.timeout(4800),
              });
              if (feed.ok) return (await feed.json()).content || [];
            } catch {}
            return [];
          }),
        );
        const content = Array.from(
          new Map(listings.flat().map((j) => [j.id, j])).values(),
        );
        if (!content.length) continue;
        sources++;
        for (const item of content) {
          const stamp = Date.parse(item.releasedDate);
          if (
            !(stamp >= now - 48 * hours && stamp <= now) ||
            !tech.test(item.name) ||
            /senior|principal|manager|director|sales|staff|lead /i.test(
              item.name,
            ) ||
            (!role.test(item.name) &&
              !["entry_level", "internship", "student", "entryLevel"].includes(
                item.experienceLevel?.id,
              ))
          )
            continue;
          const id = "sr" + item.id;
          const r = await fetch(base + "/" + encodeURIComponent(item.id), {
            cache: "no-store",
            signal: AbortSignal.timeout(4800),
          });
          if (!r.ok) continue;
          const j = await r.json(),
            s = j.jobAd?.sections;
          if (
            !s ||
            !j.postingUrl?.startsWith("https://jobs.smartrecruiters.com/")
          )
            continue;
          found.set(id, {
            id,
            board,
            stamp,
            company: item.company.name,
            title: j.name,
            type: j.typeOfEmployment?.label || "See listing",
            location: [item.location.city, item.location.country?.toUpperCase()]
              .filter(Boolean)
              .join(", "),
            posted: date(stamp),
            checked: date(now),
            closed: false,
            url: j.postingUrl,
            eligibility:
              clean(s.qualifications?.text) ||
              "Check requirements on the employer site.",
            details: clean(s.jobDescription?.text),
            compensation: "",
          });
        }
      } catch {
        continue;
      }
    }
  }
  await Promise.all([
    ...Array.from({ length: 6 }, worker),
    ...Array.from({ length: 4 }, smart),
  ]);
  if (!sources) throw Error("No employer feeds available");
  const rows = Array.from(found.values())
    .filter((j) => tech.test(j.title))
    .map(cleanOpening)
    .sort((a, b) => b.stamp - a.stamp);
  const result = { rows, time: now, sources };
  await mkdir(dir, { recursive: true });
  const temp = file + "." + crypto.randomUUID();
  await writeFile(temp, JSON.stringify(result));
  await rename(temp, file);
  return result;
}
if (
  process.argv[1]?.endsWith("openings.mjs") &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const result = await refresh();
  console.log(
    result.sources,
    "employers reached",
    result.rows.length,
    "roles in archive",
  );
  console.log(
    result.rows
      .slice(0, 6)
      .map((r) => [r.title, r.company, r.location, r.posted]),
  );
}
