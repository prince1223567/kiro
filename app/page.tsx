"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  total: number;
  today: number;
  replies: number;
  unread: number;
  dailyLimit: number;
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => setStats(d))
      .finally(() => setLoading(false));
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
            <StatCard label="Total Sent" value={stats.total} color="bg-emerald-50 text-emerald-700" />
            <StatCard label="Replies" value={stats.replies} color="bg-amber-50 text-amber-700" />
            <StatCard label="Unread" value={stats.unread} color="bg-rose-50 text-rose-700" />
          </div>

          <div className="card">
            <h2 className="font-semibold mb-2">Daily Quota</h2>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-brand h-3 transition-all"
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
        <div>
          <strong>How it works:</strong>
        </div>
        <div>1. Add customers in Google Sheet (Email | Name)</div>
        <div>2. Compose broadcast → sends to all (max {stats?.dailyLimit || 450}/day)</div>
        <div>3. Replies appear in Inbox → reply directly</div>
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
