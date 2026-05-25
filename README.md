# 📧 MailBlaster

Mobile-friendly web app to broadcast emails via Gmail using a Google Sheet as the email list, with built-in **reply handling**. Sends **1 email per minute** in the background (queue-based) so you can hit ~450 sends/day safely without tripping spam filters.

## ✨ Features

- 🚀 Queue-based broadcast: enqueue once, app sends 1/min in the background
- 📊 Google Sheet as the email source (single column — just emails)
- 📥 Sync customer replies into the app via IMAP
- 💬 Reply to customers directly from the inbox view
- 📱 Mobile-first responsive UI (works like an Android app on phone)
- 🛡️ Daily limit guard (default 450 — Gmail safe)
- 📈 Live dashboard: pending, sent, failed, ETA
- ❌ Cancel a running campaign anytime

## 🛠️ Tech Stack

- Next.js 14 (App Router) + React 18 + Tailwind CSS
- Nodemailer (Gmail SMTP) for sending
- imap-simple + mailparser for replies
- Google Sheets API (service account)
- SQLite (better-sqlite3) for queue + sent log + replies
- In-process worker (`setInterval`) processes queue 1/min

## 🚀 Setup

### 1. Install

```bash
npm install
```

### 2. Gmail App Password

1. Enable 2-Step Verification: <https://myaccount.google.com/security>
2. Create App Password: <https://myaccount.google.com/apppasswords>
3. Copy the 16-char password.

### 3. Google Sheets Service Account

1. Go to <https://console.cloud.google.com/>
2. Create a project → Enable **Google Sheets API**
3. Create a **Service Account** → Create JSON key → download
4. Open your Google Sheet and **share** it with the service account email (`xxx@xxx.iam.gserviceaccount.com`) as **Viewer**
5. Get the Sheet ID from the URL: `docs.google.com/spreadsheets/d/<SHEET_ID>/edit`

### 4. Configure `.env.local`

Copy `.env.example` to `.env.local` and fill:

```env
GMAIL_USER=you@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
GMAIL_FROM_NAME=Your Brand

GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
GOOGLE_SHEET_ID=1AbCdEf...
GOOGLE_SHEET_RANGE=Sheet1!A2:A

DAILY_LIMIT=450
SEND_INTERVAL_MS=60000
```

> ⚠️ Paste the entire service account JSON as a **single line**.

### 5. Sheet format

Just emails in column A. Row 1 is treated as a header (skipped). Data starts row 2.

| A: Email                |
|-------------------------|
| customer1@example.com   |
| customer2@example.com   |
| ...                     |

### 6. Run

```bash
npm run dev
```

Open <http://localhost:3000> on your phone (use your laptop's local IP) for mobile use.

## 📋 Usage

1. **Dashboard** — Today's quota, current campaign progress bar, ETA
2. **Compose** — Subject + HTML body → "🚀 Queue Broadcast" (returns instantly)
3. **Background worker** — Picks 1 pending email every minute and sends it
4. **Inbox** — Tap **🔄 Sync** to fetch new replies → tap any reply to respond

## ⚙️ How the queue works

- When you click "Queue Broadcast", **all emails are enqueued** in SQLite immediately
- A background worker (`setInterval` every 60s) wakes up, picks the oldest pending email, sends it, marks it sent
- Daily limit is checked before each send (worker pauses when limit hit)
- You can close the app — sending continues as long as the Node server is running
- To cancel, hit "❌ Cancel Pending" on the Compose page

### Optional: External cron for extra reliability

If your host can sleep or restart, hook an external cron service (e.g. <https://cron-job.org>) to ping the cron endpoint every minute:

```
GET https://your-domain.com/api/cron
```

This will send 1 pending email per call, independent of the in-process worker.

## ⚠️ Important Notes

- Gmail's safe limit is ~500 emails/day. Default cap is **450**.
- 1-minute spacing between emails to look human and avoid spam flags.
- 450 emails ≈ 7.5 hours of total send time.
- Replies must come to the same Gmail account (default behavior).
- For best reliability, deploy on Render/Railway/VPS (always-on Node process). Vercel works for sending but the in-process worker won't survive cold starts — use the external cron in that case.

## 📝 License

MIT
