// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Public Prompt Repository',
  description: 'Community-driven prompts — submit and browse, no accounts required.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Nota: puedes cambiar "business" por otro tema de daisyUI si quieres
    <html lang="en" data-theme="business" className="h-full">
      <body className={`${inter.className} min-h-full`}>
        {/* NAVBAR */}
        <header className="sticky top-0 z-20 border-b border-base-300/80 bg-base-100/70 backdrop-blur">
          <div className="navbar mx-auto max-w-6xl px-4">
            {/* Left: brand */}
            <div className="flex-1">
              <Link href="/" className="btn btn-ghost px-1 normal-case text-base font-semibold">
                Public Prompt Repo
              </Link>
            </div>

            {/* Right: actions */}
            <div className="flex-none gap-2">
              <Link href="/" className="btn btn-ghost btn-sm">Home</Link>
              <Link href="/submit" className="btn btn-primary btn-sm">
                Submit a Prompt
              </Link>
            </div>
          </div>
        </header>

        {/* MAIN */}
        <main className="mx-auto max-w-6xl px-4 py-6">
          {children}
        </main>

        {/* FOOTER (simple) */}
        <footer className="mx-auto max-w-6xl px-4 pb-10 pt-6 text-xs opacity-70">
          Built with Next.js + Prisma + SQLite (MVP)
        </footer>
      </body>
    </html>
  );
}
