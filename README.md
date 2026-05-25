# 📧 MailBlaster

Mobile-friendly web app to broadcast emails to **450+ customers/day** via Gmail using a Google Sheet as the customer list, with built-in **reply handling**.

## ✨ Features

- 🚀 Broadcast same email to all customers (rate-limited, anti-spam)
- 📊 Google Sheet as the customer source (Email | Name | Extra)
- 📥 Sync customer replies into the app via IMAP
- 💬 Reply to customers directly from the inbox view
- 📱 Mobile-first responsive UI (works like an Android app on phone)
- 🛡️ Daily limit guard (default 450 - Gmail safe)
- 📈 Dashboard with stats (sent today, total, replies, unread)

## 🛠️ Tech Stack

- Next.js 14 (App Router) + React 18 + Tailwind CSS
- Nodemailer (Gmail SMTP) for sending
- imap-simple + mailparser for replies
- Google Sheets API (service account)
- SQLite (better-sqlite3) for sent log + replies

## 🚀 Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Gmail App Password

1. Enable 2-Step Verification: <https://myaccount.google.com/security>
2. Create App Password: <https://myaccount.google.com/apppasswords>
3. Copy the 16-character password.

### 3. Google Sheets Service Account

1. Go to <https://console.cloud.google.com/>
2. Create a project → Enable **Google Sheets API**
3. Create a **Service Account** → Create JSON key → download
4. Open your Google Sheet and **share it** with the service account email (`xxx@xxx.iam.gserviceaccount.com`) as **Viewer**
5. Get the Sheet ID from the URL: `docs.google.com/spreadsheets/d/<SHEET_ID>/edit`

### 4. Configure `.env.local`

Copy `.env.example` to `.env.local` and fill in:

```env
GMAIL_USER=you@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
GMAIL_FROM_NAME=Your Brand

GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
GOOGLE_SHEET_ID=1AbCdEf...
GOOGLE_SHEET_RANGE=Sheet1!A2:C

DAILY_LIMIT=450
SEND_DELAY_MS=2000
```

> ⚠️ Paste the entire service account JSON as a **single line**.

### 5. Sheet format

| A (Email)             | B (Name)   | C (Extra) |
|-----------------------|------------|-----------|
| customer1@example.com | John Doe   | VIP       |
| customer2@example.com | Jane Smith |           |

Row 1 = headers (skipped). Data starts row 2.

### 6. Run

```bash
npm run dev
```

Open <http://localhost:3000> on your phone (use your laptop's local IP) for mobile use.

## 📋 Usage

1. **Dashboard** — Today's quota, total sent, reply counts
2. **Compose** — Subject + HTML body → "🚀 Send Broadcast"
3. **Inbox** — Tap **🔄 Sync** to fetch new replies → tap any reply to respond

## ⚠️ Important Notes

- Gmail's safe limit is ~500 emails/day. Default cap is **450** to leave headroom.
- 2-second delay between emails to avoid spam flags.
- If a send is interrupted, only completed sends are counted; restart will skip them naturally if you adjust the sheet range.
- Customers' replies must come to the same Gmail account (default behavior).

## 🚢 Deploy

Works on any Node host (Render, Railway, VPS). Vercel is OK for sending but **IMAP fetch needs a long-running env** — better to use Render/Railway/your own VPS.

## 📝 License

MIT
