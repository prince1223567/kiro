import imaps from "imap-simple";
import { simpleParser } from "mailparser";
import { saveReply } from "./db";

export async function fetchReplies(sinceDays = 7) {
  const config = {
    imap: {
      user: process.env.GMAIL_USER!,
      password: process.env.GMAIL_APP_PASSWORD!,
      host: process.env.IMAP_HOST || "imap.gmail.com",
      port: Number(process.env.IMAP_PORT || 993),
      tls: true,
      authTimeout: 10000,
      tlsOptions: { rejectUnauthorized: false },
    },
  };

  const conn = await imaps.connect(config as any);
  await conn.openBox("INBOX");

  const since = new Date();
  since.setDate(since.getDate() - sinceDays);
  const searchCriteria = ["UNSEEN", ["SINCE", since.toUTCString()]];
  const fetchOptions = { bodies: [""], markSeen: false };

  const results = await conn.search(searchCriteria as any, fetchOptions);
  const replies: any[] = [];

  for (const item of results) {
    const all = item.parts.find((p: any) => p.which === "");
    if (!all) continue;
    const parsed = await simpleParser(all.body);
    const fromEmail = parsed.from?.value?.[0]?.address || "";
    const fromName = parsed.from?.value?.[0]?.name || "";
    const reply = {
      messageId: parsed.messageId || `${Date.now()}-${Math.random()}`,
      fromEmail,
      fromName,
      subject: parsed.subject || "(no subject)",
      body: parsed.text || parsed.html || "",
      receivedAt: (parsed.date || new Date()).toISOString(),
    };
    saveReply(reply);
    replies.push(reply);
  }

  conn.end();
  return replies;
}
