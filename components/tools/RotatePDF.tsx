"use client";
import { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";

export default function RotatePDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [target, setTarget] = useState<"all" | "range">("all");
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

  const rotate = async () => {
    if (!file) return;
    setBusy(true); setMsg("");
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      let indices: number[] = [];
      if (target === "all") {
        indices = doc.getPageIndices();
      } else {
        ranges.split(",").map((s) => s.trim()).forEach((part) => {
          if (part.includes("-")) {
            const [a, b] = part.split("-").map(Number);
            for (let p = a; p <= b; p++) indices.push(p - 1);
          } else { indices.push(Number(part) - 1); }
        });
        indices = indices.filter((n) => n >= 0 && n < doc.getPageCount());
      }
      indices.forEach((i) => {
        const page = doc.getPage(i);
        page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      });
      const bytes = await doc.save();
      download(bytes, `rotated_${file.name}`);
      setMsg("Done!");
    } catch { setMsg("Failed. Make sure the file is a valid PDF."); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">Rotate pages in a PDF.</p>
      <label className="block w-full cursor-pointer rounded-2xl border-2 border-dashed border-zinc-300 py-4 text-center text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700">
        {file ? file.name : "+ Upload PDF"}
        <input type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      </label>
      {pageCount > 0 && <p className="text-xs text-zinc-500">Pages: {pageCount}</p>}
      <div className="flex flex-wrap gap-3">
        {([90, 180, 270] as const).map((r) => (
          <label key={r} className="flex items-center gap-1.5 text-sm">
            <input type="radio" checked={rotation === r} onChange={() => setRotation(r)} /> {r}°
          </label>
        ))}
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-1.5 text-sm">
          <input type="radio" checked={target === "all"} onChange={() => setTarget("all")} /> All pages
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <input type="radio" checked={target === "range"} onChange={() => setTarget("range")} /> Page range
        </label>
      </div>
      {target === "range" && (
        <input value={ranges} onChange={(e) => setRanges(e.target.value)}
          placeholder="e.g. 1-3, 5"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800" />
      )}
      <button onClick={rotate} disabled={busy || !file}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900">
        {busy ? "Rotating…" : "Rotate & Download"}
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
