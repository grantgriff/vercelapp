"use client";

import Link from "next/link";
import { Layers } from "lucide-react";

export function Navigation() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight">
              AI Stack Intel
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-[var(--muted-foreground)] hidden sm:inline">
              Vercel Corp Dev
            </span>
          </Link>

          {/* Right side info */}
          <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
            <span className="hidden sm:inline">
              AI-powered market intelligence for Vercel&apos;s AI Cloud
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
