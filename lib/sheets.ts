import { google } from "googleapis";

export interface Customer {
  email: string;
  name: string;
  extra?: string;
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
  const range = process.env.GOOGLE_SHEET_RANGE || "Sheet1!A2:C";

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
  });

  const rows = res.data.values || [];
  // Expected columns: Email | Name | (optional extra)
  return rows
    .map((row) => ({
      email: (row[0] || "").trim(),
      name: (row[1] || "").trim(),
      extra: (row[2] || "").trim(),
    }))
    .filter((c) => /\S+@\S+\.\S+/.test(c.email));
}
