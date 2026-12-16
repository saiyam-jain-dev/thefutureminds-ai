import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { posts } from "@/data/articles";

export function Articles({
  items = posts,
  home = true,
}: {
  items?: typeof posts;
  home?: boolean;
}) {
  return (
    <section>
      {home && (
        <div className="row">
          <h2>From the blog</h2>
          <Link className="textLink" href="/blog">
            All articles <ArrowRight size={16} />
          </Link>
        </div>
      )}
      {items.map((p, i) => (
        <Link href={"/blog/" + p.slug} className="articleRow" key={p.slug}>
          <div>
            <small>{p.topic}</small>
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
          </div>
          <ArrowUpRight />
        </Link>
      ))}
    </section>
  );
}
