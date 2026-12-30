"use client";

import { useState } from "react";
import Link from "next/link";
import SingleCardEditor from "@/components/SingleCardEditor";
import BatchProcessor from "@/components/BatchProcessor";

const TOOLS = [
  { label: "Merge PDF", href: "/tools/merge", icon: "🔗" },
  { label: "Split PDF", href: "/tools/split", icon: "✂️" },
  { label: "Rotate PDF", href: "/tools/rotate", icon: "🔄" },
  { label: "Organize PDF", href: "/tools/organize", icon: "📋" },
  { label: "PDF to JPG", href: "/tools/pdf-to-jpg", icon: "🖼️" },
  { label: "JPG to PDF", href: "/tools/jpg-to-pdf", icon: "📄" },
  { label: "Compress PDF", href: "/tools/compress", icon: "🗜️" },
];

export default function Home() {
  const [mode, setMode] = useState<"single" | "batch">("single");

  return (
    <div className="flex min-h-screen bg-zinc-50 font-sans dark:bg-black">
      {/* Sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-zinc-200 bg-white px-3 py-6 dark:border-zinc-800 dark:bg-zinc-950 lg:block">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-widest text-zinc-400">PDF Tools</p>
        <nav className="space-y-1">
          {TOOLS.map((t) => (
            <Link key={t.href} href={t.href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50">
              <span>{t.icon}</span>{t.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-black/80">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Card Text Adder
            </h1>
            {/* Mobile tools dropdown */}
            <div className="flex items-center gap-2 lg:hidden">
              <select onChange={(e) => { if (e.target.value) window.location.href = e.target.value; e.target.value = ""; }}
                className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-600 dark:bg-zinc-800">
                <option value="">PDF Tools ▾</option>
                {TOOLS.map((t) => <option key={t.href} value={t.href}>{t.label}</option>)}
              </select>
            </div>
            <div className="flex rounded-full bg-zinc-100 p-1 dark:bg-zinc-900">
              <button onClick={() => setMode("single")}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${mode === "single" ? "bg-white text-zinc-900 shadow dark:bg-zinc-700 dark:text-zinc-50" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"}`}>
                Single
              </button>
              <button onClick={() => setMode("batch")}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${mode === "batch" ? "bg-white text-zinc-900 shadow dark:bg-zinc-700 dark:text-zinc-50" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"}`}>
                Batch (Excel)
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
          {mode === "single" ? <SingleCardEditor /> : <BatchProcessor />}
        </main>

        <footer className="border-t border-zinc-200 py-4 text-center text-xs text-zinc-500 dark:border-zinc-800">
          Click on the image to place text · Export as PNG or PDF
        </footer>
      </div>
    </div>
  );
}
