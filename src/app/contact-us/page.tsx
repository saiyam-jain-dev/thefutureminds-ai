"use client";

import { CheckCircle2, Globe, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, topic: "Contact Us", message }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Could not send message");
      return;
    }
    setTicketId(data.ticket?.id || "LOGGED");
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div>
          <span className="tag-brand inline-block mb-3">Support</span>
          <h1 className="font-manrope text-3xl sm:text-4xl font-black text-slate-950 mb-4">
            Contact the TheFutureMinds.ai team
          </h1>
          <p className="text-sm text-slate-600 mb-8">
            Questions about 1:1 bookings, mentor onboarding, or workshops? Reach out directly.
          </p>

          <div className="space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-indigo-600 mt-1" />
              <span>hello@thefutureminds.ai</span>
            </div>
            <div className="flex items-start gap-3">
              <Globe className="w-4 h-4 text-indigo-600 mt-1" />
              <span>TheFutureMinds.ai · Remote-First Worldwide</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h2 className="text-lg font-bold text-slate-950 mb-4">Send us a message</h2>
          {err && (
            <div className="mb-3 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {err}
            </div>
          )}
          {ticketId ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-bold text-sm text-emerald-900">Message Sent</p>
              <p className="text-xs font-mono text-emerald-800">Ticket: {ticketId}</p>
              <p className="text-xs text-emerald-700">
                Track ticket status in{" "}
                <Link href="/dashboard" className="underline font-bold">
                  Dashboard
                </Link>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <input
                type="email"
                required
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <textarea
                rows={4}
                required
                placeholder="How can we help?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 text-sm transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
