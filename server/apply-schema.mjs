import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
if (!process.env.NEON_BRANCH || process.argv[2] !== process.env.NEON_BRANCH)
  throw Error(
    "Specify the linked Neon branch name to apply the account schema.",
  );
const statements = (
  await readFile(new URL("./account-schema.sql", import.meta.url), "utf8")
)
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);
try {
  const sql = neon(process.env.DATABASE_URL);
  await sql.transaction(statements.map((s) => sql.query(s)));
  console.log("Schema ready on", process.env.NEON_BRANCH);
} catch (e) {
  console.error("Account migration failed", e.code || e.name);
  process.exitCode = 1;
}
