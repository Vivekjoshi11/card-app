"use client";
import { useState } from "react";

export default function PDFToJPG() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [msg, setMsg] = useState("");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setMsg(""); setProgress("");
    e.target.value = "";
  };

  const convert = async () => {
    if (!file) return;
    setBusy(true); setMsg(""); setProgress("");
    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const total = pdf.numPages;

      for (let i = 1; i <= total; i++) {
        setProgress(`Converting page ${i} of ${total}…`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d")!;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = `page_${i}.jpg`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
      setProgress("");
      setMsg(`Done! ${total} JPG${total > 1 ? "s" : ""} downloaded.`);
    } catch (err) {
      console.error(err);
      setMsg("Failed to convert. Make sure the file is a valid PDF.");
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">Convert each PDF page to a JPG image.</p>
      <label className="block w-full cursor-pointer rounded-2xl border-2 border-dashed border-zinc-300 py-4 text-center text-sm text-zinc-500 hover:border-zinc-400 dark:border-zinc-700">
        {file ? file.name : "+ Upload PDF"}
        <input type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      </label>
      <button onClick={convert} disabled={busy || !file}
        className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900">
        {busy ? "Converting…" : "Convert & Download"}
      </button>
      {progress && <p className="text-xs text-zinc-500">{progress}</p>}
      {msg && <p className="text-xs text-zinc-500">{msg}</p>}
    </div>
  );
}
