import Link from "next/link";
import { FOOTER_COLUMNS } from "@/data/site";
import { BrandLogo } from "./Navbar";

export function Footer() {
  return (
    <footer className="bg-[#090D16] text-slate-300 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-12 pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Link href="/" className="flex items-center gap-2 mb-3">
            <BrandLogo footer dark />
          </Link>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
            Personalised 1:1 mentorship from engineers, AI builders, and product leaders across top global teams.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="https://youtube.com/@thefutureminds"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
            className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-indigo-500/60 transition-all"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M23 7s-.3-1.9-1.1-2.7c-1.1-1.1-2.2-1.1-2.8-1.2C16.8 3 12 3 12 3s-4.8 0-7.1.1c-.6.1-1.7.1-2.8 1.2C1.3 5.1 1 7 1 7S.7 9.1.7 11.2v2c0 2.1.3 4.2.3 4.2s.3 1.9 1.1 2.7c1.1 1.1 2.4 1 3 1.1C7.2 21.1 12 21 12 21s4.8 0 7.1-.8c.6-.1 1.7-.1 2.8-1.2.8-.8 1.1-2.7 1.1-2.7s.3-2.1.3-4.2v-2C23.3 9.1 23 7 23 7zm-13.5 8.5v-7l6.5 3.5-6.5 3.5z" />
            </svg>
          </a>
          <a
            href="https://linkedin.com/company/thefutureminds-ai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-indigo-500/60 transition-all"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
            </svg>
          </a>
          <a
            href="https://instagram.com/thefutureminds.ai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-indigo-500/60 transition-all"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            </svg>
          </a>
          <a
            href="https://x.com/thefutureminds_"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X / Twitter"
            className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-900/60 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-indigo-500/60 transition-all"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.259 5.631 5.905-5.631zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="h-px bg-slate-800/80" />
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-10">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="text-sm font-bold text-white mb-4">{col.heading}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 hover:text-cyan-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="h-px bg-slate-800/80" />
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-7 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-5">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-xs font-bold text-white">TheFutureMinds.ai</p>
          <p className="text-xs text-slate-400">
            Remote-First Career &amp; AI Mentorship Network · https://thefutureminds.ai
          </p>
          <p className="text-xs text-slate-500 pt-0.5">
            Copyright © 2026 TheFutureMinds.ai. All rights reserved.
          </p>
        </div>

        <div className="flex flex-col items-center sm:items-end gap-2 w-full sm:w-auto">
          <a
            href="mailto:hello@thefutureminds.ai"
            className="text-xs font-medium text-indigo-400 hover:text-cyan-400 transition-colors"
          >
            hello@thefutureminds.ai
          </a>
          <div className="flex flex-wrap justify-center sm:justify-end gap-x-4 gap-y-1.5">
            <Link
              href="/privacy"
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/refund-policy"
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Refund Policy
            </Link>
            <Link
              href="/term-conditions"
              className="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
