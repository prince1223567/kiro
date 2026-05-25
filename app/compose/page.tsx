"use client";
import { useEffect, useState } from "react";

export default function ComposePage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [campaign, setCampaign] = useState<any>(null);

  async function loadStatus() {
    try {
      const r = await fetch("/api/send");
      const d = await r.json();
      setCampaign(d.campaign);
    } catch {}
  }

  async function loadCustomers() {
    try {
      const r = await fetch("/api/sheets");
      const d = await r.json();
      setCount(d.count ?? null);
    } catch {
      setCount(null);
    }
  }

  useEffect(() => {
    loadCustomers();
    loadStatus();
    const t = setInterval(loadStatus, 10_000);
    return () => clearInterval(t);
  }, []);

  async function handleSend() {
    if (!subject.trim() || !body.trim()) {
      alert("Subject and body required");
      return;
    }
    if (!confirm(`Queue broadcast to ${count ?? "all"} customers? Sending 1/min.`)) return;
    setSending(true);
    setResult(null);
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });
      const data = await res.json();
      setResult(data);
      if (data.ok) {
        setSubject("");
        setBody("");
        loadStatus();
      }
    } catch (e: any) {
      setResult({ ok: false, error: e.message });
    } finally {
      setSending(false);
    }
  }

  async function cancelCampaign() {
    if (!confirm("Cancel all pending emails?")) return;
    const r = await fetch("/api/send", { method: "DELETE" });
    const d = await r.json();
    if (d.ok) {
      alert(`Cancelled ${d.cancelled} pending emails.`);
      loadStatus();
    }
  }

  const isRunning = campaign?.status === "running" && campaign?.pending > 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Compose Broadcast</h1>
        <p className="text-sm text-gray-600">
          {count !== null ? <><strong>{count}</strong> emails in your sheet</> : "Loading..."}
        </p>
      </div>

      {isRunning && (
        <div className="card bg-amber-50 border-amber-300">
          <div className="text-sm font-semibold text-amber-800">⚡ Campaign Running</div>
          <div className="text-xs text-amber-700 mt-1 truncate">"{campaign.subject}"</div>
          <div className="text-xs text-amber-700 mt-1">
            Sent {campaign.sentCount}/{campaign.total} · {campaign.pending} pending
          </div>
          <button onClick={cancelCampaign} className="btn-secondary text-xs mt-2 w-full">
            ❌ Cancel Pending
          </button>
        </div>
      )}

      <div className="card space-y-3">
        <div>
          <label className="label">Subject</label>
          <input
            className="input"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Eg: Special Offer Just For You!"
            disabled={isRunning}
          />
        </div>

        <div>
          <label className="label">Body (HTML supported)</label>
          <textarea
            className="input min-h-[220px] font-mono text-xs"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={`<h2>Hello!</h2>\n<p>Your message here...</p>\n<p>Reply to this email if you have any question.</p>`}
            disabled={isRunning}
          />
        </div>

        <button
          onClick={handleSend}
          disabled={sending || isRunning}
          className="btn-primary w-full disabled:opacity-50"
        >
          {sending ? "Queuing..." : isRunning ? "Campaign in progress..." : "🚀 Queue Broadcast"}
        </button>
      </div>

      {result && (
        <div className={`card ${result.ok ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
          {result.ok ? (
            <div className="text-sm space-y-1">
              <div className="font-bold text-green-700">✅ Queued!</div>
              <div>Total queued: {result.enqueued}</div>
              <div>ETA: ~{result.etaMinutes} minutes ({Math.round(result.etaMinutes / 60 * 10) / 10} hours)</div>
              <div>Remaining today: {result.remainingToday}</div>
              <div className="text-xs text-gray-600 mt-2">
                Sending happens in the background. You can close this page; emails will keep going as long as the server is running.
              </div>
            </div>
          ) : (
            <div className="text-sm text-red-700">❌ {result.error}</div>
          )}
        </div>
      )}

      <div className="card text-xs text-gray-600 space-y-1">
        <div><strong>💡 How sending works:</strong></div>
        <div>• 1 email per minute (anti-spam pace)</div>
        <div>• 450 emails ≈ 7.5 hours</div>
        <div>• Background worker keeps sending — you don't need to keep the app open</div>
        <div>• Replies will land in your Gmail and show up in Inbox tab</div>
      </div>
    </div>
  );
}
