import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export function Profile() {
  return (
    <a
      className="profile"
      href="https://www.linkedin.com/in/samyak-jain-097126202/"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img src="/samyak.png" alt="Samyak Jain" width="76" height="76" />
      <span>
        Samyak Jain on LinkedIn
        <br />
        <strong>11,600+ followers</strong>
      </span>
      <ArrowUpRight size={18} />
    </a>
  );
}
export function Intro({
  tag,
  title,
  text,
}: {
  tag: string;
  title: string;
  text: string;
}) {
  return (
    <div className="fmIntro">
      <div className="wrap">
        <small>{tag}</small>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </div>
  );
}
export function Help({ topic = "" }: { topic?: string }) {
  return (
    <aside className="fmHelp">
      <Link
        className="textLink"
        href={"/mentorship?topic=" + encodeURIComponent(topic)}
      >
        Ask Samyak about {topic || "your next step"} <ArrowUpRight size={16} />
      </Link>
    </aside>
  );
}
