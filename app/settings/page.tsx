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

  useEffect(() => {
    testSheet();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="card space-y-2">
        <h2 className="font-semibold">Google Sheet Connection</h2>
        {testing ? (
          <div className="text-sm text-gray-500">Testing...</div>
        ) : count !== null ? (
          <div className="text-sm text-green-700">
            ✅ Connected. <strong>{count}</strong> customers found.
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
          All credentials are configured via <code className="bg-gray-100 px-1 rounded">.env.local</code> on the server.
        </p>
        <ul className="list-disc list-inside text-xs text-gray-600 space-y-1">
          <li>
            <strong>GMAIL_USER</strong> + <strong>GMAIL_APP_PASSWORD</strong> — for sending & reading
          </li>
          <li>
            <strong>GOOGLE_SERVICE_ACCOUNT_JSON</strong> — service account JSON (single line)
          </li>
          <li>
            <strong>GOOGLE_SHEET_ID</strong> — share sheet with the service account email (Viewer)
          </li>
          <li>
            <strong>DAILY_LIMIT</strong> — default 450 (Gmail safe limit)
          </li>
        </ul>
        <p className="text-xs text-gray-500 mt-2">See <code>README.md</code> for full setup steps.</p>
      </div>

      <div className="card text-sm">
        <h2 className="font-semibold mb-1">Sheet Format</h2>
        <p className="text-gray-600 text-xs mb-2">First row = headers (skipped). Data starts row 2:</p>
        <table className="w-full text-xs border">
          <thead className="bg-gray-50">
            <tr>
              <th className="border px-2 py-1 text-left">A: Email</th>
              <th className="border px-2 py-1 text-left">B: Name</th>
              <th className="border px-2 py-1 text-left">C: Extra (optional)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border px-2 py-1">customer1@email.com</td>
              <td className="border px-2 py-1">John Doe</td>
              <td className="border px-2 py-1">VIP</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
