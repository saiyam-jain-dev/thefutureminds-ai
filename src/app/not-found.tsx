import Link from "next/link";
export default function Missing() {
  return (
    <div className="school">
      <div className="wrap bodyPad">
        <small>404</small>
        <h1>We couldn’t find that page.</h1>
        <p>
          If you followed a job link, check the job ID or browse recent posts.
        </p>
        <div className="actions">
          <Link className="btn" href="/jobs">
            Find jobs
          </Link>
          <Link className="textLink" href="/">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
