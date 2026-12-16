import { MapPin, BriefcaseBusiness, CalendarDays } from "lucide-react";
import type { Opening } from "@/lib/openings";
export function CompanyMark({ company }: { company: string }) {
  const initials = company
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const tint =
    Array.from(company).reduce((total, c) => total + c.charCodeAt(0), 0) % 6;
  return (
    <span aria-hidden="true" className={"companyMark tint" + tint}>
      {initials}
    </span>
  );
}
export function RoleFacts({
  job,
}: {
  job: Pick<Opening, "type" | "posted" | "location">;
}) {
  return (
    <div className="roleFacts">
      {job.location && (
        <span>
          <MapPin />
          {job.location}
        </span>
      )}
      {job.type && (
        <span>
          <BriefcaseBusiness />
          {job.type.replace(/([a-z])([A-Z])/g, "$1 $2")}
        </span>
      )}
      <span>
        <CalendarDays />
        Posted {job.posted}
      </span>
    </div>
  );
}
