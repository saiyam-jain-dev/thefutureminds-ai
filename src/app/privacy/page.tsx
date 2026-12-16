import Link from "next/link";
export default function Privacy() {
  return (
    <div className="school">
      <div className="wrap read bodyPad">
        <small>The Future Minds</small>
        <h1>Your study data</h1>
        {process.env.NEXT_PUBLIC_ACCOUNTS_READY === "true" && (
          <section>
            <h2>Account and resume</h2>
            <p>
              We store your name, phone, email and password hash for your
              account. Resume text is sent to the provider you select only when
              you confirm sharing and generate a draft. Remove personal details
              first. When you choose Save to account, we store the draft for
              that job until you delete it from My account.
            </p>
          </section>
        )}
        <section>
          <h2>What stays in your browser</h2>
          <p>
            We use this browser’s local storage for your planner choices,
            completed tasks, practice code, bookmarks and review history.
            Clearing site data removes them. They do not sync between devices.
          </p>
        </section>
        <section>
          <h2>Mentorship and jobs</h2>
          <p>
            When you open WhatsApp, the link includes your draft text. Review it
            before sending. Leave passwords and other private details out.
            Samyak receives the message if you send it. Applications go to the
            employer’s site and follow its policies.
          </p>
        </section>
        <Link className="textLink" href="/placement-planner">
          Back to planner →
        </Link>
      </div>
    </div>
  );
}
