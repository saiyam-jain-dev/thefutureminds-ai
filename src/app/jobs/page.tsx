import { openings } from "@/lib/openings";
import { redirect } from "next/navigation";
import Listing from "./list";

export const metadata = { title: "Jobs for students and graduates" };
export default async function Jobs({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const q = await searchParams;
  const id = q.jobid || q.jobId || q.id;
  if (typeof id === "string" && /^[a-z0-9-]+$/i.test(id))
    redirect("/jobs/" + id.toLowerCase());
  return (
    <Listing
      jobs={(await openings()).map(({ details, ...j }) => ({
        ...j,
        fresh:
          !!j.stamp &&
          !j.closed &&
          j.stamp >= Date.now() - 48 * 3600000 &&
          j.stamp <= Date.now(),
      }))}
      initial={
        q.tab === "log"
          ? "My applications"
          : q.tab === "archive"
            ? "Archive"
            : "Last 48 hours"
      }
    />
  );
}
