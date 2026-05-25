"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  total: number;
  today: number;
  replies: number;
  unread: number;
  pending: number;
  dailyLimit: number;
  intervalMs: number;
  campaign: any;
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    const r = await fetch("/api/stats");
    const d = await r.json();
    setStats(d);
    setLoading(false);
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 10_000); // refresh every 10s
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-600">Bulk email + reply manager</p>
      </div>

      {loading ? (
        <div className="text-gray-500 text-sm">Loading...</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Today Sent" value={stats.today} sub={`/ ${stats.dailyLimit} limit`} color="bg-indigo-50 text-indigo-700" />
            <StatCard label="Pending" value={stats.pending} sub="in queue" color="bg-blue-50 text-blue-700" />
            <StatCard label="Total Sent" value={stats.total} color="bg-emerald-50 text-emerald-700" />
            <StatCard label="Unread Replies" value={stats.unread} sub={`${stats.replies} total`} color="bg-rose-50 text-rose-700" />
          </div>

          {stats.campaign && (
            <div className="card">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-semibold text-sm">Latest Campaign</h2>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  stats.campaign.status === "running" ? "bg-amber-100 text-amber-800" :
                  stats.campaign.status === "completed" ? "bg-green-100 text-green-800" :
                  stats.campaign.status === "cancelled" ? "bg-gray-200 text-gray-700" :
                  "bg-gray-100 text-gray-700"
                }`}>{stats.campaign.status}</span>
              </div>
              <div className="text-sm font-medium truncate">{stats.campaign.subject}</div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden mt-2">
                <div
                  className="bg-brand h-3 transition-all"
                  style={{
                    width: `${
                      stats.campaign.total
                        ? Math.min(100, (stats.campaign.sentCount / stats.campaign.total) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
              <div className="text-xs text-gray-600 mt-2 grid grid-cols-3 gap-2">
                <span>✅ Sent: {stats.campaign.sentCount}</span>
                <span>⏳ Pending: {stats.campaign.pending}</span>
                <span>❌ Failed: {stats.campaign.failedCount}</span>
              </div>
              {stats.campaign.status === "running" && (
                <div className="text-xs text-amber-700 mt-2">
                  ⚡ Sending 1 email per {Math.round(stats.intervalMs / 1000)}s. ETA ~{Math.ceil((stats.campaign.pending * stats.intervalMs) / 60_000)} min.
                </div>
              )}
            </div>
          )}

          <div className="card">
            <h2 className="font-semibold mb-2 text-sm">Daily Quota</h2>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-emerald-500 h-3 transition-all"
                style={{ width: `${Math.min(100, (stats.today / stats.dailyLimit) * 100)}%` }}
              />
            </div>
            <div className="text-xs text-gray-600 mt-2">
              {stats.dailyLimit - stats.today} emails remaining today
            </div>
          </div>
        </>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <Link href="/compose" className="btn-primary">
          ✉️ New Broadcast
        </Link>
        <Link href="/inbox" className="btn-secondary">
          📥 Check Replies
        </Link>
      </div>

      <div className="card text-sm text-gray-600 space-y-1">
        <div><strong>How it works:</strong></div>
        <div>1. Add emails (column A only) in your Google Sheet</div>
        <div>2. Compose → emails are queued, sent <strong>1 per minute</strong></div>
        <div>3. Replies appear in Inbox tab → reply directly</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: number; sub?: string; color: string }) {
  return (
    <div className={`card ${color}`}>
      <div className="text-xs font-medium opacity-80">{label}</div>
      <div className="text-3xl font-bold mt-1">{value}</div>
      {sub && <div className="text-xs opacity-70">{sub}</div>}
    </div>
  );
}
