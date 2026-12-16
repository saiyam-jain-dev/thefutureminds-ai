"use client";
export default function Settings() {
  return (
    <div className="panel">
      <button
        className="btn"
        onClick={async () => {
          if ((await fetch("/api/auth/logout", { method: "POST" })).ok)
            location.assign("/");
        }}
      >
        Sign out
      </button>
    </div>
  );
}
