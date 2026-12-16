import { posts as guides } from "@/data/articles";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCommentsClient } from "@/components/BlogCommentsClient";
import { withDbRetry } from "@/lib/db";
import { getDynamicBlogPosts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (guide)
    return (
      <div className="school">
        <article className="read wrap bodyPad">
          <Link className="textLink" href="/blog">
            ← All articles
          </Link>
          <h1>{guide.name}</h1>
          <p>{guide.summary}</p>
          {guide.sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              {text.startsWith("function ") ? <pre>{text}</pre> : <p>{text}</p>}
            </section>
          ))}
          <Link className="btn" href={guide.next}>
            Try it yourself →
          </Link>
        </article>
      </div>
    );
  const posts = getDynamicBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const comments = withDbRetry((db) =>
    db
      .prepare(
        "SELECT id, author_name as authorName, body, created_at as createdAt FROM blog_comments WHERE post_slug = ? ORDER BY created_at DESC",
      )
      .all(slug)
      .map((r) => ({
        id: String(r.id),
        authorName: String(r.authorName),
        body: String(r.body),
        createdAt: String(r.createdAt),
      })),
  );

  const date = new Date(post.datePublished).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="pt-24 pb-20 bg-white min-h-screen">
      <article className="max-w-3xl mx-auto px-5 sm:px-8">
        <Link
          href="/blog"
          className="text-xs font-semibold text-indigo-600 hover:underline"
        >
          ← All articles
        </Link>
        <p className="text-xs text-slate-400 mt-4 mb-2">
          {post.category} · {date} · {post.authorName} · {post.readMinutes} min
          read
        </p>
        <h1 className="font-manrope text-3xl sm:text-4xl font-black text-slate-950 leading-tight mb-6">
          {post.headline}
        </h1>
        {post.image && (
          <img
            src={post.image}
            alt={post.headline}
            className="w-full aspect-video object-cover rounded-2xl border border-slate-200 mb-8"
          />
        )}
        <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {post.contentMarkdown}
        </div>

        <div className="mt-10 rounded-2xl bg-indigo-50 border border-indigo-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-950 text-base">
              Want personalised guidance?
            </h2>
            <p className="text-xs text-slate-600">
              Book a ₹99 1:1 trial on TheFutureMinds.ai.
            </p>
          </div>
          <Link
            href="/mentors"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 text-sm flex-none"
          >
            Browse Mentors
          </Link>
        </div>

        <BlogCommentsClient slug={slug} initialComments={comments} />
      </article>
    </div>
  );
}
