import { getOpening } from "@/lib/openings";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Share, SaveJob } from "./share";
import { CompanyMark, RoleFacts } from "../bits";
import { JobContent } from "./content";
import { ArrowLeft, ArrowUpRight, FilePenLine, Flag } from "lucide-react";
type Props = { params: Promise<{ id: string }> };
async function lookup({ params }: Props) {
  const { id } = await params;
  const j = await getOpening(id.toLowerCase());
  if (!j) notFound();
  return j;
}
export async function generateMetadata(props: Props) {
  const j = await lookup(props);
  const title = j.title + " at " + j.company + (j.closed ? " (closed)" : "");
  const description = [j.location, j.type, j.compensation, "Posted " + j.posted]
    .filter(Boolean)
    .join(" · ");
  return { title, description, openGraph: { title, description } };
}
export default async function Job(props: Props) {
  const j = await lookup(props);
  const archive = !j.stamp || Date.now() - j.stamp > 172800000 || j.closed;
  const share = [
    j.company + " | " + j.title,
    j.location + " · " + j.type,
    j.compensation,
    "Posted " + j.posted,
    "Job ID " + j.id,
    j.closed ? "Applications closed" : "Details and application",
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <>
      <div className="backBar">
        <Link
          className="textLink"
          href={archive ? "/jobs?tab=archive" : "/jobs"}
        >
          <ArrowLeft size={17} />
          All jobs
        </Link>
        <SaveJob id={j.id} title={j.title} />
      </div>
      <div className="vacancy">
        <header className="roleTop">
          <div className="jobBy">
            <CompanyMark company={j.company} />
            <strong>{j.company}</strong>
          </div>
          <h1>{j.title}</h1>
          <RoleFacts job={j} />
          {j.compensation && <p className="payLine">{j.compensation}</p>}
        </header>
        <aside className="applyBox">
          {j.closed ? (
            <h2>Applications closed</h2>
          ) : (
            <>
              <a
                className="btn"
                href={j.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Apply at {j.company}
                <ArrowUpRight size={19} />
              </a>
              {process.env.NEXT_PUBLIC_ACCOUNTS_READY === "true" && (
                <Link
                  className="btn outline"
                  href={"/jobs/" + j.id + "/tailor"}
                >
                  <FilePenLine size={18} />
                  Tailor resume for this role
                </Link>
              )}
              <p className={archive ? "archiveNote" : undefined}>
                {archive
                  ? "This is an older listing. Confirm that the employer is still hiring."
                  : "Complete your application on the employer’s site."}
              </p>
            </>
          )}
          <div className="jobShare">
            <span>Share this job</span>
            <Share title={share} />
          </div>
          <dl>
            <div>
              <dt>Job ID</dt>
              <dd>{j.id}</dd>
            </div>
            <div>
              <dt>Last checked</dt>
              <dd>{j.checked}</dd>
            </div>
          </dl>
        </aside>
        <div className="jobBody">
          {j.eligibility && (
            <section>
              <h2>Who can apply</h2>
              <JobContent value={j.eligibility} requirements />
            </section>
          )}
          {j.details && (
            <section>
              <h2>What you’ll work on</h2>
              <JobContent value={j.details} />
            </section>
          )}
          <a
            className="reportJob"
            href={"mailto:hello@thefutureminds.ai?subject=Job%20" + j.id}
          >
            <Flag size={15} />
            Report a problem with this listing
          </a>
        </div>
      </div>
    </>
  );
}
