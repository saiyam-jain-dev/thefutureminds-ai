"use client";

import { ChevronDown, Headphones, LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface SessionUser {
  id?: string;
  name: string;
  email: string;
  role?: string;
}

export function BrandLogo({
  footer = false,
  dark = false,
}: {
  footer?: boolean;
  dark?: boolean;
}) {
  return (
    <span className="relative inline-flex items-center gap-2.5 select-none tfm-brand-logo">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={footer ? "w-11 h-11 flex-none" : "w-9 h-9 flex-none"}
      >
        <defs>
          <linearGradient id="tfmLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#tfmLogoGrad)" />
        <path d="M17 20h30v5.5H34.8V45h-5.6V25.5H17V20Z" fill="#FFFFFF" />
        <circle cx="46" cy="40" r="4.5" fill="#67E8F9" />
      </svg>

      <span className="inline-flex flex-col items-start leading-none">
        <span
          className={`font-manrope font-extrabold tracking-tight ${
            footer ? "text-xl" : "text-[17px]"
          } ${dark ? "text-white" : "text-slate-950"}`}
        >
          TheFutureMinds
          <span className="text-gradient-brand">.ai</span>
        </span>
        <span
          className={`font-medium tracking-wide ${
            footer ? "text-[11px] mt-1" : "text-[9.5px] mt-0.5"
          } ${dark ? "text-slate-400" : "text-slate-500"}`}
        >
          1:1 AI &amp; Tech Career Mentorship
        </span>
      </span>
    </span>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);

  const syncSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          localStorage.setItem("tfm_demo_user", JSON.stringify(data.user));
          return;
        }
      }
    } catch {}
    try {
      const saved = localStorage.getItem("tfm_demo_user");
      if (saved) setUser(JSON.parse(saved) as SessionUser);
      else setUser(null);
    } catch {}
  }, []);

  useEffect(() => {
    syncSession();
    const onAuthChanged = () => syncSession();
    window.addEventListener("tfm-auth-change", onAuthChanged);
    return () => window.removeEventListener("tfm-auth-change", onAuthChanged);
  }, [syncSession]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password: password || undefined,
          provider: "email",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Sign in failed");
        return;
      }
      localStorage.setItem("tfm_demo_user", JSON.stringify(data.user));
      setUser(data.user);
      setSignInOpen(false);
      window.dispatchEvent(new Event("tfm-auth-change"));
    } catch {
      setAuthError("Network error while signing in");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Demo Learner",
          email: "learner@thefutureminds.ai",
          provider: "google",
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        localStorage.setItem("tfm_demo_user", JSON.stringify(data.user));
        setUser(data.user);
        setSignInOpen(false);
        window.dispatchEvent(new Event("tfm-auth-change"));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("tfm_demo_user");
    setUser(null);
    window.dispatchEvent(new Event("tfm-auth-change"));
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 transition-all duration-300 bg-white/85 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[64px] flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2 flex-none group">
            <BrandLogo />
          </Link>

          <nav className="hidden xl:flex items-center gap-1 flex-1 justify-center">
            <div className="relative group">
              <Link
                href="/mentors"
                aria-haspopup="true"
                className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap flex items-center gap-1 text-slate-600"
              >
                Mentors
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-150 group-hover:rotate-180" />
              </Link>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 absolute left-0 top-full z-50 pt-2 transition-all duration-150">
                <div className="w-56 rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.2)]">
                  <Link
                    href="/mentors"
                    className="block rounded-lg px-3 py-2 text-[0.8125rem] transition-colors hover:bg-indigo-50 hover:text-indigo-600 font-semibold border-b border-slate-100 rounded-b-none mb-1 pb-2.5 text-slate-800"
                  >
                    All Mentors &amp; AI Matchmaker
                  </Link>
                  <Link
                    href="/mentors/data-analyst"
                    className="block rounded-lg px-3 py-2 text-[0.8125rem] transition-colors hover:bg-indigo-50 hover:text-indigo-600 font-medium text-slate-700"
                  >
                    Data Analyst
                  </Link>
                  <Link
                    href="/mentors/ai-ml"
                    className="block rounded-lg px-3 py-2 text-[0.8125rem] transition-colors hover:bg-indigo-50 hover:text-indigo-600 font-medium text-slate-700"
                  >
                    AI Engineer
                  </Link>
                  <Link
                    href="/mentors/devops-sre-cloud"
                    className="block rounded-lg px-3 py-2 text-[0.8125rem] transition-colors hover:bg-indigo-50 hover:text-indigo-600 font-medium text-slate-700"
                  >
                    DevOps
                  </Link>
                  <Link
                    href="/mentors/software-engineering"
                    className="block rounded-lg px-3 py-2 text-[0.8125rem] transition-colors hover:bg-indigo-50 hover:text-indigo-600 font-medium text-slate-700"
                  >
                    Software Engineer
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/workshop"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              Workshop
            </Link>
            <Link
              href="/jobs"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              AI &amp; Data Jobs
            </Link>
            <Link
              href="/success-stories"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              Success Stories
            </Link>
            <Link
              href="/blog"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              Blog
            </Link>
            <Link
              href="/become-a-mentor"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              Become a Mentor
            </Link>
            <Link
              href="/mentor-portal"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              Mentor Studio
            </Link>
            <Link
              href="/admin"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 whitespace-nowrap text-slate-600"
            >
              Admin
            </Link>
            <Link
              href="/contact-us"
              className="text-[0.8125rem] font-medium hover:text-indigo-600 hover:bg-indigo-50/80 px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap text-slate-600"
            >
              <Headphones className="w-3.5 h-3.5" />
              Contact Us
            </Link>
          </nav>

          <div className="hidden xl:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-slate-700 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 px-3.5 py-1.5 rounded-xl transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-indigo-600" />
                  {user.name.split(" ")[0]}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setSignInOpen(true)}
                  className="text-[0.875rem] font-semibold text-slate-700 hover:text-indigo-600 transition-colors px-4 py-1.5 whitespace-nowrap"
                >
                  Sign in
                </button>
                <Link
                  href="/register"
                  className="text-[0.875rem] font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-5 py-2 rounded-xl shadow-sm shadow-indigo-500/25 hover:shadow-md transition-all duration-200 whitespace-nowrap flex-none"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          <button
            aria-label="Open navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            {mobileOpen ? (
              <X className="w-5 h-5 text-slate-900" />
            ) : (
              <Menu className="w-5 h-5 text-slate-900" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-100 bg-white px-5 py-4 space-y-2 shadow-lg">
            {[
              ["All Mentors", "/mentors"],
              ["Workshop", "/workshop"],
              ["AI & Data Jobs", "/jobs"],
              ["Success Stories", "/success-stories"],
              ["Blog", "/blog"],
              ["Become a Mentor", "/become-a-mentor"],
              ["Mentor Studio", "/mentor-portal"],
              ["Admin Console", "/admin"],
              ["Contact Us", "/contact-us"],
              ["Dashboard", "/dashboard"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
              >
                {label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white"
                  >
                    Dashboard ({user.name.split(" ")[0]})
                  </Link>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      handleSignOut();
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      setSignInOpen(true);
                    }}
                    className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-700"
                  >
                    Sign in
                  </button>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {signInOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setSignInOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-950">Sign in to TheFutureMinds.ai</h3>
                <p className="text-xs text-slate-500">Access your sessions, roadmaps &amp; receipts</p>
              </div>
            </div>

            {authError && (
              <div className="mt-3 rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
                {authError}
              </div>
            )}

            <button
              onClick={handleGoogleSignIn}
              disabled={authLoading}
              className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Continue with Google
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px bg-slate-200 flex-1" />
              or continue with email
              <div className="h-px bg-slate-200 flex-1" />
            </div>

            <form onSubmit={handleSignIn} className="space-y-3">
              <input
                type="text"
                placeholder="Your name (optional for existing users)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <input
                type="email"
                placeholder="you@thefutureminds.ai"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <input
                type="password"
                placeholder="Password (optional for quick onboarding)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 text-sm transition-colors"
              >
                {authLoading ? "Signing in..." : "Sign in"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
