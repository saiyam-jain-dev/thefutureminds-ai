"use client";
import { useState, useRef } from "react";
import { Copy, Download, FilePenLine, ArrowRight } from "lucide-react";
export default function ResumeForm({
  id,
  initial,
}: {
  id: string;
  initial: string;
}) {
  const [busy, wait] = useState(false),
    [draft, edit] = useState(initial),
    [saved, record] = useState(initial),
    [saving, send] = useState(false),
    [error, report] = useState(""),
    [provider, set] = useState("Groq"),
    [text, change] = useState(""),
    [ready, preview] = useState(!!initial),
    [copied, notify] = useState("");
  const draftField = useRef<HTMLTextAreaElement>(null);
  return (
    <div className="resumePaper">
      <form
        hidden={ready}
        onSubmit={async (e) => {
          e.preventDefault();
          if (text.trim().length < 80) {
            report("Include at least 80 characters of resume text.");
            return;
          }
          const f = new FormData(e.currentTarget);
          wait(true);
          report("");
          notify("");
          try {
            const res = await fetch("/api/tailor", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id,
                resume: text,
                provider,
                consent: f.has("consent"),
              }),
            });
            const data = await res.json();
            if (!res.ok || !data.draft)
              throw Error(data.error || "Could not generate a draft.");
            edit(data.draft);
            preview(true);
            requestAnimationFrame(() => draftField.current?.focus());
          } catch (e) {
            report(
              e instanceof Error ? e.message : "Could not generate a draft.",
            );
          } finally {
            wait(false);
          }
        }}
      >
        <label htmlFor="resume">Your resume</label>
        <p>
          Paste your skills, education, projects and experience. Leave out your
          address, phone and email.
        </p>
        <textarea
          required
          readOnly={busy}
          id="resume"
          rows={11}
          placeholder="Paste your resume text here…"
          minLength={80}
          maxLength={12000}
          value={text}
          onChange={(e) => change(e.target.value)}
        />
        <div className="letterCount">
          {text.length.toLocaleString("en-IN")} / 12,000 characters
        </div>
        <label className="provider">
          AI provider
          <select
            value={provider}
            disabled={busy}
            onChange={(e) => set(e.target.value)}
          >
            <option>Groq</option>
            <option>OpenRouter</option>
          </select>
        </label>
        <label className="agree" key={provider}>
          <input type="checkbox" name="consent" required disabled={busy} />
          <span>
            Send this text and the job description to {provider} to generate my
            draft. Only drafts you choose to save are stored in your account.
          </span>
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="editorActions">
          <button type="submit" disabled={busy} className="btn">
            {busy
              ? "Writing draft…"
              : draft
                ? "Replace draft"
                : "Generate draft"}
            <ArrowRight size={17} />
          </button>
          {draft && (
            <button
              type="button"
              disabled={busy}
              className="textLink"
              onClick={() => preview(true)}
            >
              Return to draft
            </button>
          )}
        </div>
      </form>
      {ready && (
        <section>
          <label htmlFor="draft">Review your draft</label>
          <p>
            Check every claim, date and skill. Edit the text below before
            downloading it.
          </p>
          <textarea
            ref={draftField}
            id="draft"
            rows={16}
            value={draft}
            maxLength={20000}
            onChange={(e) => {
              edit(e.target.value);
              notify("");
            }}
          />
          {error && <p role="alert">{error}</p>}
          <div className="editorActions">
            <button
              disabled={saving || !draft.trim() || saved === draft}
              className="btn"
              onClick={async () => {
                send(true);
                report("");
                const r = await fetch("/api/drafts/" + id, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ draft }),
                }).catch(() => null);
                send(false);
                if (r?.ok) record(draft);
                else
                  report(
                    "Could not save the draft. Download it before leaving this page.",
                  );
              }}
            >
              {saving
                ? "Saving…"
                : saved === draft
                  ? "Saved to account"
                  : saved
                    ? "Update saved draft"
                    : "Save to account"}
            </button>
            <a
              className="btn outline"
              href={
                "data:text/plain;charset=utf-8," + encodeURIComponent(draft)
              }
              download={"resume-" + id + ".txt"}
            >
              <Download size={18} />
              Download text
            </a>
            <button
              type="button"
              className="btn outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(draft);
                  notify("Copied");
                } catch {
                  draftField.current?.select();
                  notify("Text selected. Use Copy.");
                }
              }}
            >
              <Copy size={16} />
              {copied || "Copy"}
            </button>
            <button className="textLink" onClick={() => preview(false)}>
              <FilePenLine size={17} />
              New input
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
