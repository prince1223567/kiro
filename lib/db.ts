import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, "mailblaster.db"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS sent_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    subject TEXT,
    status TEXT,
    error TEXT,
    sent_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS replies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message_id TEXT UNIQUE,
    from_email TEXT,
    from_name TEXT,
    subject TEXT,
    body TEXT,
    received_at TEXT,
    is_read INTEGER DEFAULT 0,
    replied INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject TEXT,
    body TEXT,
    total INTEGER,
    success INTEGER DEFAULT 0,
    failed INTEGER DEFAULT 0,
    status TEXT DEFAULT 'queued',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    error TEXT,
    queued_at TEXT DEFAULT (datetime('now')),
    sent_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_queue_status ON queue(status);
  CREATE INDEX IF NOT EXISTS idx_queue_campaign ON queue(campaign_id);
`);

export default db;

export function todayCount(): number {
  const row = db
    .prepare(
      "SELECT COUNT(*) AS c FROM sent_log WHERE date(sent_at)=date('now') AND status='sent'"
    )
    .get() as { c: number };
  return row.c;
}

export function logSend(email: string, subject: string, status: string, error?: string) {
  db.prepare(
    "INSERT INTO sent_log (email, subject, status, error) VALUES (?,?,?,?)"
  ).run(email, subject, status, error || null);
}

export function saveReply(r: {
  messageId: string;
  fromEmail: string;
  fromName: string;
  subject: string;
  body: string;
  receivedAt: string;
}) {
  db.prepare(
    `INSERT OR IGNORE INTO replies (message_id, from_email, from_name, subject, body, received_at)
     VALUES (?,?,?,?,?,?)`
  ).run(r.messageId, r.fromEmail, r.fromName, r.subject, r.body, r.receivedAt);
}

export function listReplies(limit = 100) {
  return db
    .prepare("SELECT * FROM replies ORDER BY received_at DESC LIMIT ?")
    .all(limit);
}

export function markReplied(id: number) {
  db.prepare("UPDATE replies SET replied=1, is_read=1 WHERE id=?").run(id);
}

export function getStats() {
  const total = (db.prepare("SELECT COUNT(*) AS c FROM sent_log WHERE status='sent'").get() as any).c;
  const today = todayCount();
  const replies = (db.prepare("SELECT COUNT(*) AS c FROM replies").get() as any).c;
  const unread = (db.prepare("SELECT COUNT(*) AS c FROM replies WHERE is_read=0").get() as any).c;
  const pending = (db.prepare("SELECT COUNT(*) AS c FROM queue WHERE status='pending'").get() as any).c;
  return { total, today, replies, unread, pending };
}
