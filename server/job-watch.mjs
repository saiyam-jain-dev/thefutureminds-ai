import { archive, refresh } from "./openings.mjs";
import { setTimeout as delay } from "node:timers/promises";
const interval = 6 * 60 * 60 * 1000;
// Keep the local feed current only while the preview process is alive.
const parent = Number(process.argv[2]);
while (true) {
  if (parent) {
    try {
      process.kill(parent, 0);
    } catch {
      break;
    }
  }
  try {
    const previous = await archive();
    if (Date.now() - previous.time >= interval) {
      const snapshot = await refresh();
      console.log(
        new Date().toISOString(),
        snapshot.sources,
        "sources",
        snapshot.rows.length,
        "jobs",
      );
    }
  } catch {
    console.warn("Feed unavailable. Will retry in 15 minutes.");
  }
  await delay(15 * 60 * 1000);
}
