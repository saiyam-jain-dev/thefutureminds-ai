"use client";
import { useState } from "react";
import { Bookmark, Check, Link2, MessageCircle } from "lucide-react";
import { useMarks } from "@/components/Controls";
export function SaveJob({ id, title }: { id: string; title: string }) {
  const saved = useMarks("fm-jobs");
  const active = saved.marks.includes(id);
  return (
    <button
      className="jobIconBtn"
      aria-pressed={active}
      aria-label={"Save " + title}
      onClick={() => saved.toggle(id)}
    >
      <Bookmark size={19} fill={active ? "currentColor" : "none"} />
      {active ? "Saved" : "Save"}
    </button>
  );
}
export function Share({ title }: { title: string }) {
  const [copied, set] = useState("");
  const url = () => location.origin + location.pathname;
  return (
    <div className="sendJob">
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url());
            set("Link copied");
          } catch {
            set(url());
          }
        }}
      >
        {copied ? <Check /> : <Link2 />}
        <span role="status">{copied || "Copy link"}</span>
      </button>
      <button
        onClick={() =>
          window.open(
            "https://wa.me/?text=" + encodeURIComponent(title + "\n" + url()),
            "_blank",
            "noopener,noreferrer",
          )
        }
      >
        <MessageCircle />
        WhatsApp
      </button>
    </div>
  );
}
