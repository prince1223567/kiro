import db, { logSend, todayCount } from "./db";
import { sendEmail } from "./gmail-send";

export interface QueueItem {
  id: number;
  campaign_id: number;
  email: string;
  subject: string;
  body: string;
  status: string;
  error?: string;
  queued_at: string;
  sent_at?: string;
}

export function createCampaign(subject: string, body: string, total: number): number {
  const info = db
    .prepare(
      "INSERT INTO campaigns (subject, body, total, status) VALUES (?,?,?, 'running')"
    )
    .run(subject, body, total);
  return Number(info.lastInsertRowid);
}

export function enqueueBatch(
  campaignId: number,
  emails: string[],
  subject: string,
  body: string
) {
  const stmt = db.prepare(
    "INSERT INTO queue (campaign_id, email, subject, body) VALUES (?,?,?,?)"
  );
  const tx = db.transaction((rows: string[]) => {
    for (const e of rows) stmt.run(campaignId, e, subject, body);
  });
  tx(emails);
}

export function getNextPending(): QueueItem | null {
  return (
    (db
      .prepare("SELECT * FROM queue WHERE status='pending' ORDER BY id ASC LIMIT 1")
      .get() as QueueItem | undefined) || null
  );
}

export function markQueueSent(id: number) {
  db.prepare(
    "UPDATE queue SET status='sent', sent_at=datetime('now') WHERE id=?"
  ).run(id);
}

export function markQueueFailed(id: number, error: string) {
  db.prepare(
    "UPDATE queue SET status='failed', error=?, sent_at=datetime('now') WHERE id=?"
  ).run(error, id);
}

export function queueStats() {
  const pending = (db.prepare("SELECT COUNT(*) AS c FROM queue WHERE status='pending'").get() as any).c;
  const sent = (db.prepare("SELECT COUNT(*) AS c FROM queue WHERE status='sent'").get() as any).c;
  const failed = (db.prepare("SELECT COUNT(*) AS c FROM queue WHERE status='failed'").get() as any).c;
  return { pending, sent, failed, total: pending + sent + failed };
}

export function activeCampaign() {
  const c = db
    .prepare("SELECT * FROM campaigns ORDER BY id DESC LIMIT 1")
    .get() as any;
  if (!c) return null;
  const stats = db
    .prepare(
      `SELECT
         SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status='sent' THEN 1 ELSE 0 END) AS sent,
         SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) AS failed
       FROM queue WHERE campaign_id=?`
    )
    .get(c.id) as any;
  return {
    ...c,
    pending: stats?.pending || 0,
    sentCount: stats?.sent || 0,
    failedCount: stats?.failed || 0,
  };
}

export function cancelPending() {
  const info = db
    .prepare("UPDATE queue SET status='cancelled' WHERE status='pending'")
    .run();
  db.prepare("UPDATE campaigns SET status='cancelled' WHERE status='running'").run();
  return info.changes;
}

/**
 * Process the next pending email from the queue.
 * Returns the result. Respects DAILY_LIMIT.
 */
export async function processNext(): Promise<
  | { ok: true; sent: false; reason: string }
  | { ok: true; sent: true; email: string; queueId: number }
  | { ok: false; error: string; email?: string; queueId?: number }
> {
  const dailyLimit = Number(process.env.DAILY_LIMIT || 450);
  if (todayCount() >= dailyLimit) {
    return { ok: true, sent: false, reason: "daily-limit-reached" };
  }
  const item = getNextPending();
  if (!item) return { ok: true, sent: false, reason: "no-pending" };

  try {
    await sendEmail({ to: item.email, subject: item.subject, html: item.body });
    markQueueSent(item.id);
    logSend(item.email, item.subject, "sent");

    // Update campaign success count
    db.prepare(
      "UPDATE campaigns SET success=success+1 WHERE id=?"
    ).run(item.campaign_id);

    // If no more pending in this campaign, mark it completed
    const remaining = (db
      .prepare("SELECT COUNT(*) AS c FROM queue WHERE campaign_id=? AND status='pending'")
      .get(item.campaign_id) as any).c;
    if (remaining === 0) {
      db.prepare("UPDATE campaigns SET status='completed' WHERE id=?").run(item.campaign_id);
    }
    return { ok: true, sent: true, email: item.email, queueId: item.id };
  } catch (err: any) {
    markQueueFailed(item.id, err.message || String(err));
    logSend(item.email, item.subject, "failed", err.message);
    db.prepare("UPDATE campaigns SET failed=failed+1 WHERE id=?").run(item.campaign_id);
    return { ok: false, error: err.message, email: item.email, queueId: item.id };
  }
}
