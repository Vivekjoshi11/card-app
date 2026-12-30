"use client";
import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function JPGToPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const addFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...picked]);
    e.target.value = "";
  };

  const moveUp = (i: number) => setFiles((p) => { const a = [...p]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a; });
  const moveDown = (i: number) => setFiles((p) => { const a = [...p]; [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a; });
  const remove = (i: number) => setFiles((p) => p.filter((_, idx) => idx !== i));

  const convert = async () => {
    if (!files.length) { setMsg("Add at least one image."); return; }
    setBusy(true); setMsg("");
    try {
      const pdf = await PDFDocument.create();
      for (const file of files) {
        const buf = await file.arrayBuffer();
        const isPng = file.type === "image/png";
        const img = isPng ? await pdf.embedPng(buf) : await pdf.embedJpg(buf);
        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const bytes = await pdf.save();
      download(bytes, "images.pdf");
      setMsg("Done! images.pdf downloaded.");
    } catch { setMsg("Failed. Make sure all files are valid images."); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">Convert JPG/PNG images into a single PDF. Each image becomes one page.</p>
      <label className="block w-full cursor-pointer rounded-2xl border-2 border-dashed border-zinc-300 py-4 text-center text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700">
        + Add images (JPG / PNG)
        <input type="file" accept="image/jpeg,image/png" multiple className="hidden" onChange={addFiles} />
      </label>
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li key={i} className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700">
              <span className="flex-1 truncate">{f.name}</span>
              <button disabled={i === 0} onClick={() => moveUp(i)} className="text-zinc-400 hover:text-zinc-700 disabled:opacity-30">↑</button>
              <button disabled={i === files.length - 1} onClick={() => moveDown(i)} className="text-zinc-400 hover:text-zinc-700 disabled:opacity-30">↓</button>
              <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600">✕</button>
            </li>
          ))}
        </ul>
      )}
      <button onClick={convert} disabled={busy || !files.length}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900">
        {busy ? "Converting…" : "Convert & Download PDF"}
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
