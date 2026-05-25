"use client";
import { useEffect, useState } from "react";

export default function ComposePage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [count, setCount] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetch("/api/sheets")
      .then((r) => r.json())
      .then((d) => setCount(d.count ?? null))
      .catch(() => setCount(null));
  }, []);

  async function handleSend() {
    if (!subject.trim() || !body.trim()) {
      alert("Subject and body required");
      return;
    }
    if (!confirm(`Broadcast to ${count ?? "all"} customers?`)) return;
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
    } catch (e: any) {
      setResult({ ok: false, error: e.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Compose Broadcast</h1>
        <p className="text-sm text-gray-600">
          {count !== null ? (
            <>
              <strong>{count}</strong> customers in your sheet
            </>
          ) : (
            "Loading customer list..."
          )}
        </p>
      </div>

      <div className="card space-y-3">
        <div>
          <label className="label">Subject</label>
          <input
            className="input"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Eg: Special Offer Just For You!"
          />
        </div>

        <div>
          <label className="label">Body (HTML supported)</label>
          <textarea
            className="input min-h-[220px] font-mono text-xs"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="<h2>Hi!</h2><p>Your message here...</p>"
          />
        </div>

        <div className="flex gap-2">
          <button onClick={handleSend} disabled={sending} className="btn-primary flex-1 disabled:opacity-50">
            {sending ? "Sending... (don't close)" : "🚀 Send Broadcast"}
          </button>
        </div>
      </div>

      {result && (
        <div className={`card ${result.ok ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
          {result.ok ? (
            <div className="text-sm space-y-1">
              <div className="font-bold text-green-700">✅ Done!</div>
              <div>Attempted: {result.attempted}</div>
              <div>Success: {result.success}</div>
              <div>Failed: {result.failed}</div>
              <div>Remaining today: {result.remainingToday}</div>
              {result.failures?.length > 0 && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-red-600">Show failures</summary>
                  <ul className="mt-1 text-xs">
                    {result.failures.map((f: any, i: number) => (
                      <li key={i}>
                        {f.email}: {f.error}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          ) : (
            <div className="text-sm text-red-700">❌ {result.error}</div>
          )}
        </div>
      )}

      <div className="card text-xs text-gray-600">
        <strong>💡 Tip:</strong> Customers can reply normally - their replies will land in your Gmail inbox and show up in the Inbox tab here.
      </div>
    </div>
  );
}
