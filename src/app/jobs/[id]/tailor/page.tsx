import { redirect, notFound } from "next/navigation";
import { getRequestSessionUser } from "@/lib/auth";
import { getOpening } from "@/lib/openings";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ResumeForm from "./resume";
import { JobContent } from "../content";
import { CompanyMark } from "../../bits";
export const metadata = { title: "Tailor your resume" };
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getOpening(id);
  if (!job || job.closed) notFound();
  if (!(await getRequestSessionUser()))
    redirect(
      "/login?next=" + encodeURIComponent("/jobs/" + job.id + "/tailor"),
    );
  return (
    <>
      <div className="backBar">
        <Link className="textLink" href={"/jobs/" + id}>
          <ArrowLeft size={17} />
          Back to job
        </Link>
      </div>
      <div className="editorHead">
        <h1>Tailor your resume</h1>
        <p>
          Use your experience to show how you match this role. Review the draft
          before you apply.
        </p>
      </div>
      <div className="resumeLayout">
        <aside className="resumeContext">
          <div className="jobBy">
            <CompanyMark company={job.company} />
            <b>{job.company}</b>
          </div>
          <h2>{job.title}</h2>
          <p>{job.location}</p>
          <details>
            <summary>View requirements</summary>
            <JobContent requirements value={job.eligibility} />
          </details>
        </aside>
        <ResumeForm id={id} />
      </div>
    </>
  );
}
