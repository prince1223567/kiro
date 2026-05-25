import nodemailer, { Transporter } from "nodemailer";

let transporter: Transporter | null = null;

export function getTransporter(): Transporter {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.GMAIL_USER!,
      pass: process.env.GMAIL_APP_PASSWORD!,
    },
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
  });
  return transporter;
}

export interface SendOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export async function sendEmail(opts: SendOptions) {
  const t = getTransporter();
  const fromName = process.env.GMAIL_FROM_NAME || "MailBlaster";
  const info = await t.sendMail({
    from: `"${fromName}" <${process.env.GMAIL_USER}>`,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text || stripHtml(opts.html),
    replyTo: opts.replyTo || process.env.GMAIL_USER,
  });
  return info;
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>.*?<\/style>/gis, "")
    .replace(/<script[^>]*>.*?<\/script>/gis, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
