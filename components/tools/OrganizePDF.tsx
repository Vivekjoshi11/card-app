"use client";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function OrganizePDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setMsg("");
    const buf = await f.arrayBuffer();
    const doc = await PDFDocument.load(buf);
    setPages(doc.getPageIndices());
    e.target.value = "";
  };

  const moveUp = (i: number) => setPages((p) => { const a = [...p]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a; });
  const moveDown = (i: number) => setPages((p) => { const a = [...p]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a; });
  const removePage = (i: number) => setPages((p) => p.filter((_, idx) => idx !== i));

  const save = async () => {
    if (!file || !pages.length) return;
    setBusy(true); setMsg("");
    try {
      const buf = await file.arrayBuffer();
      const src = await PDFDocument.load(buf);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, pages);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      download(bytes, `organized_${file.name}`);
      setMsg("Done!");
    } catch { setMsg("Failed. Make sure the file is a valid PDF."); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">Reorder or remove pages, then download the result.</p>
      <label className="block w-full cursor-pointer rounded-2xl border-2 border-dashed border-zinc-300 py-4 text-center text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700">
        {file ? file.name : "+ Upload PDF"}
        <input type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      </label>
      {pages.length > 0 && (
        <ul className="space-y-2">
          {pages.map((origIdx, i) => (
            <li key={i} className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700">
              <span className="flex-1">Page {origIdx + 1}</span>
              <button disabled={i === 0} onClick={() => moveUp(i)} className="text-zinc-400 hover:text-zinc-700 disabled:opacity-30">↑</button>
              <button disabled={i === pages.length - 1} onClick={() => moveDown(i)} className="text-zinc-400 hover:text-zinc-700 disabled:opacity-30">↓</button>
              <button onClick={() => removePage(i)} className="text-red-400 hover:text-red-600">✕</button>
            </li>
          ))}
        </ul>
      )}
      <button onClick={save} disabled={busy || !file || !pages.length}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900">
        {busy ? "Saving…" : "Save & Download"}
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
