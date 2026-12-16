"use client";
import Link from "next/link";
import { useState } from "react";
type Draft = {
  job_id: string;
  job_title: string;
  company: string;
  content: string;
};
export function Saved({ items }: { items: Draft[] }) {
  const [rows, setRows] = useState(items);
  const [remove, confirm] = useState("");
  const [error, report] = useState("");
  return (
    <section>
      <h2>Saved resumes</h2>
      {!rows.length && (
        <p>
          Save a draft from a{" "}
          <Link className="textLink" href="/jobs">
            job listing
          </Link>{" "}
          to find it here.
        </p>
      )}
      {rows.map((d) => (
        <details key={d.job_id}>
          <summary>
            {d.job_title} · {d.company}
          </summary>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {d.content}
          </p>
          <div className="actions">
            <Link className="textLink" href={"/jobs/" + d.job_id + "/tailor"}>
              Open editor
            </Link>
            <a
              className="textLink"
              download={"resume-" + d.job_id + ".txt"}
              href={
                "data:text/plain;charset=utf-8," + encodeURIComponent(d.content)
              }
            >
              Download
            </a>
            {remove === d.job_id ? (
              <>
                <button onClick={() => confirm("")}>Cancel</button>
                <button
                  onClick={async () => {
                    const res = await fetch("/api/drafts/" + d.job_id, {
                      method: "DELETE",
                    }).catch(() => null);
                    if (!res?.ok) {
                      report("Could not delete this draft. Try again.");
                      return;
                    }
                    setRows((current) =>
                      current.filter((r) => r.job_id !== d.job_id),
                    );
                    confirm("");
                    report("");
                  }}
                >
                  Confirm deletion
                </button>
              </>
            ) : (
              <button onClick={() => confirm(d.job_id)}>Delete</button>
            )}
          </div>
        </details>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
