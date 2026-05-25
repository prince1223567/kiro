import { google } from "googleapis";

export interface Customer {
  email: string;
}

export async function fetchCustomers(): Promise<Customer[]> {
  const credsRaw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!credsRaw) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON missing");
  const creds = JSON.parse(credsRaw);

  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  const sheets = google.sheets({ version: "v4", auth });

  const sheetId = process.env.GOOGLE_SHEET_ID!;
  const range = process.env.GOOGLE_SHEET_RANGE || "Sheet1!A2:A";

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
  });

  const rows = res.data.values || [];
  // Single column: email only
  const seen = new Set<string>();
  const out: Customer[] = [];
  for (const row of rows) {
    const email = (row[0] || "").trim().toLowerCase();
    if (!email || !/\S+@\S+\.\S+/.test(email)) continue;
    if (seen.has(email)) continue;
    seen.add(email);
    out.push({ email });
  }
  return out;
}
