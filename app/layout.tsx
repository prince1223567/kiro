import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata = {
  title: "MailBlaster",
  description: "Bulk email broadcaster with reply handling",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="bg-brand text-white px-4 py-3 shadow sticky top-0 z-10">
            <div className="max-w-3xl mx-auto flex items-center justify-between">
              <Link href="/" className="font-bold text-lg flex items-center gap-2">
                <span>📧</span> MailBlaster
              </Link>
              <Link href="/settings" className="text-sm opacity-90 hover:opacity-100">
                ⚙️
              </Link>
            </div>
          </header>

          <main className="flex-1 max-w-3xl w-full mx-auto p-4 pb-24">{children}</main>

          <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 shadow-lg">
            <div className="max-w-3xl mx-auto grid grid-cols-3 text-center text-xs">
              <Link href="/" className="py-3 hover:bg-gray-50">
                <div>🏠</div>
                <div>Home</div>
              </Link>
              <Link href="/compose" className="py-3 hover:bg-gray-50">
                <div>✉️</div>
                <div>Compose</div>
              </Link>
              <Link href="/inbox" className="py-3 hover:bg-gray-50">
                <div>📥</div>
                <div>Inbox</div>
              </Link>
            </div>
          </nav>
        </div>
      </body>
    </html>
  );
}
