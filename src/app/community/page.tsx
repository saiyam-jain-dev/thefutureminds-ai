import { Intro } from "@/components/School";
import Link from "next/link";
import { Instagram, MessageCircle } from "lucide-react";
export default function Community() {
  return (
    <div className="school">
      <Intro
        tag="Community"
        title="Placement updates"
        text="Job alerts will include the company, role, graduation criteria and a link to the full posting. Verify each deadline on the employer’s site."
      />
      <div className="wrap narrow bodyPad">
        {[
          {
            title: "WhatsApp",
            icon: MessageCircle,
            url: process.env.WHATSAPP_COMMUNITY_URL,
            desc: "Job IDs and application links in one channel.",
          },
          {
            title: "Instagram",
            icon: Instagram,
            url: process.env.INSTAGRAM_COMMUNITY_URL,
            desc: "Interview exercises and placement reminders.",
          },
        ].map(({ title, url, desc, icon: Icon }) => (
          <div key={title} className="articleRow row">
            <Icon />
            <div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
            {url ? (
              <a className="btn" href={url}>
                Join {title} ↗
              </a>
            ) : (
              <button disabled className="btn outline">
                Coming soon
              </button>
            )}
          </div>
        ))}
        <Link className="textLink" href="/jobs">
          Browse jobs now →
        </Link>
      </div>
    </div>
  );
}
