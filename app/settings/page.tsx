"use client";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  async function testSheet() {
    setTesting(true);
    setError(null);
    try {
      const res = await fetch("/api/sheets");
      const d = await res.json();
      if (d.ok) setCount(d.count);
      else setError(d.error);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setTesting(false);
    }
  }

  useEffect(() => { testSheet(); }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="card space-y-2">
        <h2 className="font-semibold">Google Sheet Connection</h2>
        {testing ? (
          <div className="text-sm text-gray-500">Testing...</div>
        ) : count !== null ? (
          <div className="text-sm text-green-700">
            ✅ Connected. <strong>{count}</strong> emails found.
          </div>
        ) : (
          <div className="text-sm text-red-700">❌ {error}</div>
        )}
        <button onClick={testSheet} className="btn-secondary text-xs">
          🔄 Re-test
        </button>
      </div>

      <div className="card text-sm space-y-2">
        <h2 className="font-semibold">Configuration</h2>
        <p className="text-gray-600">
          All credentials live in <code className="bg-gray-100 px-1 rounded">.env.local</code>.
        </p>
        <ul className="list-disc list-inside text-xs text-gray-600 space-y-1">
          <li><strong>GMAIL_USER</strong> + <strong>GMAIL_APP_PASSWORD</strong> — sending & reading</li>
          <li><strong>GOOGLE_SERVICE_ACCOUNT_JSON</strong> — service account JSON (single line)</li>
          <li><strong>GOOGLE_SHEET_ID</strong> — share sheet with the service account email (Viewer)</li>
          <li><strong>GOOGLE_SHEET_RANGE</strong> — default <code>Sheet1!A2:A</code> (emails from A2 down)</li>
          <li><strong>DAILY_LIMIT</strong> — default 450 (Gmail safe)</li>
          <li><strong>SEND_INTERVAL_MS</strong> — default 60000 (1 min between sends)</li>
        </ul>
      </div>

      <div className="card text-sm">
        <h2 className="font-semibold mb-1">Sheet Format</h2>
        <p className="text-gray-600 text-xs mb-2">
          Just emails in column A. Row 1 is treated as a header (skipped). Data starts row 2.
        </p>
        <table className="w-full text-xs border">
          <thead className="bg-gray-50">
            <tr><th className="border px-2 py-1 text-left">A: Email</th></tr>
          </thead>
          <tbody>
            <tr><td className="border px-2 py-1 text-gray-500">Email <em>(header row)</em></td></tr>
            <tr><td className="border px-2 py-1">customer1@example.com</td></tr>
            <tr><td className="border px-2 py-1">customer2@example.com</td></tr>
          </tbody>
        </table>
      </div>

      <div className="card text-sm">
        <h2 className="font-semibold mb-1">Background Worker</h2>
        <p className="text-gray-600 text-xs">
          The app runs an in-process worker that sends 1 queued email per minute as long as the Node server is up. For extra reliability, hook an external cron service (e.g. <a className="text-brand underline" href="https://cron-job.org" target="_blank">cron-job.org</a>) to <code className="bg-gray-100 px-1 rounded">/api/cron</code> every minute.
        </p>
      </div>
    </div>
  );
}
