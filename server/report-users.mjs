import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const db = new DatabaseSync("data/thefutureminds.db", { readOnly: true });
const rows = db
  .prepare(
    "SELECT name,email,phone,created_at FROM users ORDER BY created_at DESC",
  )
  .all();
db.close();
function quote(value) {
  const cell = String(value ?? "")
    .replace(/[\r\n]/g, " ")
    .replaceAll('"', '""');
  const prefix = /^\s*[=+@-]/.test(cell) ? "'" : "";
  return '"' + prefix + cell + '"';
}
mkdirSync("reports", { recursive: true, mode: 0o700 });
const output = join("reports", "registrations.csv");
const csv = [
  "Name,Email,Phone,Registered (UTC)",
  ...rows.map((row) =>
    [row.name, row.email, row.phone, row.created_at].map(quote).join(","),
  ),
].join("\r\n");
writeFileSync(output, "\uFEFF" + csv + "\r\n", { mode: 0o600 });
console.log(rows.length, "accounts exported to", output);
