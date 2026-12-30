"use client";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function CompressPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setMsg("");
    e.target.value = "";
  };

  const compress = async () => {
    if (!file) return;
    setBusy(true); setMsg("");
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { updateMetadata: false });
      // pdf-lib re-serialises the PDF which removes redundant objects
      const bytes = await doc.save({ useObjectStreams: true });
      const before = file.size;
      const after = bytes.byteLength;
      const saved = (((before - after) / before) * 100).toFixed(1);
      download(bytes, `compressed_${file.name}`);
      setMsg(`Done! ${fmt(before)} → ${fmt(after)} (${saved}% smaller).`);
    } catch { setMsg("Failed. Make sure the file is a valid PDF."); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">
        Reduces file size by re-serialising the PDF and removing redundant data.
        Works best on PDFs with lots of metadata or unused objects.
      </p>
      <label className="block w-full cursor-pointer rounded-2xl border-2 border-dashed border-zinc-300 py-4 text-center text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700">
        {file ? file.name : "+ Upload PDF"}
        <input type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      </label>
      {file && <p className="text-xs text-zinc-500">Size: {fmt(file.size)}</p>}
      <button onClick={compress} disabled={busy || !file}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900">
        {busy ? "Compressing…" : "Compress & Download"}
      </button>
      {msg && <p className="text-xs text-zinc-500">{msg}</p>}
    </div>
  );
}

function fmt(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function download(bytes: Uint8Array, name: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
