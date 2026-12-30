import Link from "next/link";

const TOOLS = [
  { label: "Merge PDF", href: "/tools/merge", icon: "🔗" },
  { label: "Split PDF", href: "/tools/split", icon: "✂️" },
  { label: "Rotate PDF", href: "/tools/rotate", icon: "🔄" },
  { label: "Organize PDF", href: "/tools/organize", icon: "📋" },
  { label: "PDF to JPG", href: "/tools/pdf-to-jpg", icon: "🖼️" },
  { label: "JPG to PDF", href: "/tools/jpg-to-pdf", icon: "📄" },
  { label: "Compress PDF", href: "/tools/compress", icon: "🗜️" },
];

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-50 font-sans dark:bg-black">
      {/* Sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-zinc-200 bg-white px-3 py-6 dark:border-zinc-800 dark:bg-zinc-950 lg:block">
        <Link href="/" className="mb-4 flex items-center gap-1 px-2 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200">
          ← Home
        </Link>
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
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-black/80">
          <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-3">
            <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">← Back</Link>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">PDF Tools</h1>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
