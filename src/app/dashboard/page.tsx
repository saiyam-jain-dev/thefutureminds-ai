"use client";

import {
  Activity,
  Bookmark,
  Briefcase,
  Calendar,
  Check,
  CreditCard,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface Booking {
  id: string;
  mentorSlug: string;
  mentorName: string;
  serviceTitle: string;
  slotDay: string;
  slotTime: string;
  meetLink: string;
  amount: number;
  gateway: string;
  method: string;
  paymentDetail: string;
  orderId: string;
  paymentId: string;
  status: string;
  signatureVerified: boolean;
}

interface OrderLog {
  orderId: string;
  gateway: string;
  amountRupees: number;
  status: string;
  method?: string;
  paymentId?: string;
  signatureVerified?: boolean;
  webhookEvents: { event: string; receivedAt: string }[];
}

interface Enrollment {
  id: string;
  name: string;
  email: string;
  role: string;
  roomCode?: string;
}

interface Ticket {
  id: string;
  topic: string;
  message: string;
  status?: string;
}

interface MentorApp {
  id: string;
  name: string;
  company: string;
  status: string;
}

interface HealthSnapshot {
  pid: number;
  uptimeSec: number;
  memoryMb: number;
  db: string;
  cache: { hitRate: number; hits: number; misses: number; size: number };
  latency: { p50Ms: number; p95Ms: number; p99Ms: number; totalRequests: number };
}

interface LbStatus {
  strategy: string;
  totalProxied: number;
  edgeCache: { entries: number; hitRate: number };
  workers: {
    id: number;
    pid: number;
    port: number;
    healthy: boolean;
    activeConnections: number;
    totalHandled: number;
    avgLatencyMs: number;
  }[];
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["9:00 AM", "11:00 AM", "6:00 PM", "8:00 PM", "9:30 PM"];

export default function DashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<OrderLog[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [applications, setApplications] = useState<MentorApp[]>([]);
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [health, setHealth] = useState<HealthSnapshot | null>(null);
  const [lbStats, setLbStats] = useState<LbStatus | null>(null);

  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [newDay, setNewDay] = useState("Sun");
  const [newTime, setNewTime] = useState("8:00 PM");
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [bkRes, ordRes, wsRes, supRes, appRes, jobRes, hRes, lbRes] = await Promise.all([
        fetch("/api/trial-booking/verify"),
        fetch("/api/payments/create-order"),
        fetch("/api/workshop/enroll"),
        fetch("/api/support"),
        fetch("/api/mentors/apply"),
        fetch("/api/jobs/save"),
        fetch("/api/health"),
        fetch("/api/lb-status").catch(() => null),
      ]);
      if (bkRes.ok) setBookings((await bkRes.json()).bookings || []);
      if (ordRes.ok) setOrders((await ordRes.json()).orders || []);
      if (wsRes.ok) setEnrollments((await wsRes.json()).enrollments || []);
      if (supRes.ok) setTickets((await supRes.json()).tickets || []);
      if (appRes.ok) setApplications((await appRes.json()).applications || []);
      if (jobRes.ok) setSavedJobs((await jobRes.json()).saved || []);
      if (hRes.ok) setHealth(await hRes.json());
      if (lbRes && lbRes.ok) setLbStats(await lbRes.json());
    } catch {}
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleReschedule = async (id: string) => {
    setActionBanner(null);
    const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotDay: newDay, slotTime: newTime }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionBanner(data.error || "Could not reschedule");
      return;
    }
    setReschedulingId(null);
    setActionBanner(`Booking rescheduled to ${newDay} at ${newTime}.`);
    loadAll();
  };

  const handleCancelRefund = async (id: string) => {
    setActionBanner(null);
    const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setActionBanner(data.error || "Could not cancel booking");
      return;
    }
    setActionBanner(`Booking ${id} cancelled and payment refunded cleanly.`);
    loadAll();
  };

  const toggleTicketResolved = async (t: Ticket) => {
    const nextStatus = t.status === "RESOLVED" ? "OPEN" : "RESOLVED";
    await fetch("/api/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, status: nextStatus }),
    });
    loadAll();
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="tag-brand inline-block mb-2">TheFutureMinds.ai Command Center</span>
            <h1 className="font-manrope text-3xl font-black text-slate-950">
              Dashboard, Bookings &amp; Cluster Telemetry
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <Link
              href="/mentors"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 text-sm transition-colors"
            >
              Book Another Session
            </Link>
          </div>
        </div>

        {actionBanner && (
          <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs font-semibold text-indigo-800">
            {actionBanner}
          </div>
        )}

        {/* Cluster & Engine Health Card */}
        {(health || lbStats) && (
          <section className="rounded-2xl bg-[#090D16] text-white border border-slate-800 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                Live Cluster Load Balancer &amp; SQLite Engine
              </h2>
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                {lbStats ? `${lbStats.workers.filter((w) => w.healthy).length}/${lbStats.workers.length} Workers Active` : `PID ${health?.pid} · ${health?.db}`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">LRU / Edge Hit Rate</p>
                <p className="text-lg font-black text-cyan-400">
                  {lbStats?.edgeCache.hitRate ?? health?.cache.hitRate ?? 0}%
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">API p50 / p95</p>
                <p className="text-lg font-black text-white">
                  {health?.latency.p50Ms ?? 0}ms / {health?.latency.p95Ms ?? 0}ms
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">Cluster Proxied Reqs</p>
                <p className="text-lg font-black text-indigo-300">
                  {lbStats?.totalProxied ?? health?.latency.totalRequests ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <p className="text-[11px] text-slate-400">Database Mode</p>
                <p className="text-lg font-black text-emerald-400">SQLite WAL</p>
              </div>
            </div>

            {lbStats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {lbStats.workers.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 text-xs flex items-center justify-between"
                  >
                    <span className="font-mono text-slate-200">
                      w{w.id} :{w.port}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {w.totalHandled} req · {w.avgLatencyMs}ms
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-indigo-600" />
            Bookings &amp; Slot Management ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500">
              No sessions booked yet. Pick any mentor and pay via UPI, Card, or NetBanking!
            </p>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-slate-950 text-sm">
                          {b.serviceTitle} with {b.mentorName}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            b.status === "CONFIRMED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {b.slotDay} at {b.slotTime} · Paid ₹{b.amount}/- via{" "}
                        {b.gateway.toUpperCase()} ({b.method} · {b.paymentDetail})
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        Order: {b.orderId} · Payment: {b.paymentId}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-indigo-600">
                      <Video className="w-4 h-4" />
                      {b.meetLink}
                    </div>
                  </div>

                  {b.status === "CONFIRMED" && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => {
                          setReschedulingId(reschedulingId === b.id ? null : b.id);
                          setNewDay(b.slotDay);
                          setNewTime(b.slotTime);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-500 hover:text-indigo-600"
                      >
                        Reschedule Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelRefund(b.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        Cancel &amp; Refund
                      </button>
                    </div>
                  )}

                  {reschedulingId === b.id && (
                    <div className="flex flex-wrap items-center gap-2 bg-white border border-indigo-200 rounded-xl p-3">
                      <select
                        value={newDay}
                        onChange={(e) => setNewDay(e.target.value)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {DAYS.map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                      <select
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {SLOTS.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleReschedule(b.id)}
                        className="rounded-lg bg-indigo-600 text-white px-3 py-1.5 text-xs font-bold"
                      >
                        Confirm New Slot
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            Gateway Order &amp; Webhook Audit Trail ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">No gateway orders recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.orderId} className="rounded-xl border border-slate-200 p-4 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {o.orderId} ({o.gateway.toUpperCase()})
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        o.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : o.status === "REFUNDED"
                            ? "bg-indigo-50 text-indigo-700"
                            : o.status === "FAILED"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {o.status} · ₹{o.amountRupees}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                    {o.webhookEvents.map((ev, idx) => (
                      <span key={idx} className="bg-slate-100 rounded px-2 py-0.5 font-mono">
                        {ev.event}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-950 flex items-center gap-2 mb-4">
              <Bookmark className="w-4 h-4 text-indigo-600" />
              Saved Job Portals ({savedJobs.length})
            </h2>
            {savedJobs.length === 0 ? (
              <p className="text-xs text-slate-500">
                Bookmark companies on{" "}
                <Link href="/jobs" className="text-indigo-600 underline font-semibold">
                  AI &amp; Data Jobs
                </Link>
                .
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {savedJobs.map((name) => (
                  <span
                    key={name}
                    className="rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-1 text-xs font-semibold"
                  >
                    {name}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-950 flex items-center gap-2 mb-4">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              Mentor Applications ({applications.length})
            </h2>
            {applications.length === 0 ? (
              <p className="text-xs text-slate-500">No mentor applications submitted yet.</p>
            ) : (
              <div className="space-y-2">
                {applications.map((a) => (
                  <div key={a.id} className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs flex items-center justify-between">
                    <span>
                      <strong>{a.name}</strong> · {a.company}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-indigo-600">{a.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Workshop Registrations ({enrollments.length})
          </h2>
          {enrollments.length === 0 ? (
            <p className="text-sm text-slate-500">Not enrolled in any workshops yet.</p>
          ) : (
            <div className="space-y-2">
              {enrollments.map((e) => (
                <div key={e.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs flex justify-between">
                  <span>
                    <span className="font-bold">{e.name}</span> ({e.email}) · {e.role}
                  </span>
                  {e.roomCode && <span className="font-mono text-indigo-600">{e.roomCode}</span>}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            Questions &amp; Support Tickets ({tickets.length})
          </h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-slate-500">No questions sent yet.</p>
          ) : (
            <div className="space-y-2">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">
                      {t.topic}{" "}
                      <span className="ml-2 font-mono text-[10px] text-slate-400">{t.id}</span>
                    </p>
                    <p className="text-slate-600 mt-0.5">{t.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleTicketResolved(t)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold flex-none ${
                      t.status === "RESOLVED"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-white text-slate-700 border border-slate-200 hover:border-indigo-500"
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {t.status === "RESOLVED" ? "Resolved" : "Mark Resolved"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
