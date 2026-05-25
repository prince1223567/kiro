"use client";
import { useEffect, useState } from "react";

interface Reply {
  id: number;
  from_email: string;
  from_name: string;
  subject: string;
  body: string;
  received_at: string;
  is_read: number;
  replied: number;
}

export default function InboxPage() {
  const [items, setItems] = useState<Reply[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [active, setActive] = useState<Reply | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  async function load() {
    const res = await fetch("/api/inbox");
    const d = await res.json();
    if (d.ok) setItems(d.items);
  }

  async function sync() {
    setSyncing(true);
    try {
      const res = await fetch("/api/inbox", { method: "POST" });
      const d = await res.json();
      if (d.ok) setItems(d.items);
      else alert(d.error);
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function sendReply() {
    if (!active || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: active.id,
          to: active.from_email,
          subject: active.subject,
          body: replyBody,
        }),
      });
      const d = await res.json();
      if (d.ok) {
        alert("Reply sent!");
        setReplyBody("");
        setActive(null);
        load();
      } else alert(d.error);
    } finally {
      setSendingReply(false);
    }
  }

  if (active) {
    return (
      <div className="space-y-3">
        <button onClick={() => setActive(null)} className="text-sm text-brand">
          ← Back to inbox
        </button>
        <div className="card">
          <div className="text-xs text-gray-500">From</div>
          <div className="font-medium">
            {active.from_name} &lt;{active.from_email}&gt;
          </div>
          <div className="text-xs text-gray-500 mt-2">Subject</div>
          <div className="font-medium">{active.subject}</div>
          <div className="text-xs text-gray-500 mt-2">Received</div>
          <div className="text-sm">{new Date(active.received_at).toLocaleString()}</div>
          <hr className="my-3" />
          <div className="text-sm whitespace-pre-wrap break-words">{active.body}</div>
        </div>
        <div className="card space-y-2">
          <label className="label">Your Reply</label>
          <textarea
            className="input min-h-[150px]"
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Type your reply..."
          />
          <button onClick={sendReply} disabled={sendingReply} className="btn-primary w-full">
            {sendingReply ? "Sending..." : "📤 Send Reply"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Inbox</h1>
        <button onClick={sync} disabled={syncing} className="btn-secondary">
          {syncing ? "Syncing..." : "🔄 Sync"}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="card text-center text-gray-500 py-10">
          No replies yet. Press <strong>Sync</strong> to fetch new mail.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((r) => (
            <li
              key={r.id}
              onClick={() => setActive(r)}
              className={`card cursor-pointer hover:shadow-md ${r.is_read ? "" : "border-l-4 border-l-brand"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium truncate">{r.from_name || r.from_email}</div>
                <div className="text-xs text-gray-500 shrink-0">
                  {new Date(r.received_at).toLocaleDateString()}
                </div>
              </div>
              <div className="text-sm font-semibold truncate">{r.subject}</div>
              <div className="text-xs text-gray-600 line-clamp-2">{r.body.slice(0, 140)}</div>
              {r.replied ? (
                <div className="text-xs text-green-600 mt-1">✓ Replied</div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
