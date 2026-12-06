"use client";

import { MessageSquare } from "lucide-react";
import { useState } from "react";

interface CommentItem {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export function BlogCommentsClient({
  slug,
  initialComments,
}: {
  slug: string;
  initialComments: CommentItem[];
}) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch(`/api/blog/${encodeURIComponent(slug)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorName, body }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Could not post comment");
      return;
    }
    setComments((prev) => [data.comment, ...prev]);
    setAuthorName("");
    setBody("");
  };

  return (
    <div className="mt-10 rounded-2xl border border-slate-200 p-6 bg-slate-50/70">
      <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5 text-indigo-600" />
        Discussion ({comments.length})
      </h2>

      <form onSubmit={submit} className="space-y-3 mb-6">
        {err && <p className="text-xs text-red-600">{err}</p>}
        <input
          type="text"
          required
          placeholder="Your Name"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
        />
        <textarea
          rows={2}
          required
          placeholder="Share a takeaway or ask a question about this guide..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
        />
        <button
          type="submit"
          className="rounded-xl bg-slate-950 hover:bg-indigo-600 text-white font-bold px-5 py-2 text-xs transition-colors"
        >
          Post Comment
        </button>
      </form>

      <div className="space-y-3">
        {comments.length === 0 ? (
          <p className="text-xs text-slate-500">No comments yet. Start the discussion above!</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="rounded-xl bg-white border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-slate-900">{c.authorName}</span>
                <span className="text-slate-400">
                  {new Date(c.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{c.body}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
