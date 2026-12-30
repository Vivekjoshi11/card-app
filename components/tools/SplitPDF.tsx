"use client";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function SplitPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setMsg("");
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setPageCount(doc.getPageCount());
    e.target.value = "";
  };

  const split = async () => {
    if (!file) return;
    setBusy(true); setMsg("");
    try {
      const buf = await file.arrayBuffer();
      const src = await PDFDocument.load(buf);
      // parse ranges like "1-3, 4, 5-6"
      const parts = ranges.split(",").map((s) => s.trim()).filter(Boolean);
      if (!parts.length) { setMsg("Enter page ranges like: 1-3, 4, 5-6"); setBusy(false); return; }
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        let indices: number[] = [];
        if (part.includes("-")) {
          const [a, b] = part.split("-").map(Number);
          for (let p = a; p <= b; p++) indices.push(p - 1);
        } else {
          indices = [Number(part) - 1];
        }
        indices = indices.filter((n) => n >= 0 && n < src.getPageCount());
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src, indices);
        pages.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        download(bytes, `split_part${i + 1}.pdf`);
      }
      setMsg(`Done! ${parts.length} file${parts.length > 1 ? "s" : ""} downloaded.`);
    } catch { setMsg("Failed. Make sure the file is a valid PDF."); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">Upload a PDF and define page ranges to extract.</p>
      <label className="block w-full cursor-pointer rounded-2xl border-2 border-dashed border-zinc-300 py-4 text-center text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700">
        {file ? file.name : "+ Upload PDF"}
        <input type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      </label>
      {pageCount > 0 && (
        <p className="text-xs text-zinc-500">Pages: {pageCount}</p>
      )}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Page ranges (e.g. 1-3, 4, 5-6)
        </label>
        <input value={ranges} onChange={(e) => setRanges(e.target.value)}
          placeholder="1-3, 4, 5-6"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800" />
      </div>
      <button onClick={split} disabled={busy || !file || !ranges.trim()}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900">
        {busy ? "Splitting…" : "Split & Download"}
      </button>
      {msg && <p className="text-xs text-zinc-500">{msg}</p>}
    </div>
  );
}

function download(bytes: Uint8Array, name: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
