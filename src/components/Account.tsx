"use client";
import { useState } from "react";
import Link from "next/link";
export function Account({
  register,
  returnTo,
}: {
  register: boolean;
  returnTo: string;
}) {
  const [busy, set] = useState(false),
    [error, report] = useState("");
  const target = /^\/jobs\/[a-z0-9-]+(\/tailor)?$/.test(returnTo)
    ? returnTo
    : "/";
  return (
    <div className="school">
      <div className="wrap bodyPad read">
        <small>Student account</small>
        <h1>{register ? "Create an account" : "Sign in"}</h1>
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.currentTarget));
            set(true);
            report("");
            try {
              const res = await fetch(
                "/api/auth/" + (register ? "register" : "login"),
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...data,
                  }),
                },
              );
              if (!res.ok)
                throw Error((await res.json()).error || "Please try again.");
              window.location.assign(target);
            } catch (e) {
              report(e instanceof Error ? e.message : "Connection error");
              set(false);
            }
          }}
        >
          {register && (
            <>
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Phone number
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+91"
                  maxLength={22}
                />
              </label>
            </>
          )}
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete={register ? "new-password" : "current-password"}
              minLength={register ? 8 : 1}
              maxLength={256}
              placeholder={register ? "8 or more characters" : ""}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="btn" disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
          </button>
          <Link
            className="textLink"
            href={
              (register ? "/login" : "/register") +
              "?next=" +
              encodeURIComponent(target)
            }
          >
            {register
              ? "Already registered? Sign in"
              : "New here? Create an account"}
          </Link>
        </form>
      </div>
    </div>
  );
}
