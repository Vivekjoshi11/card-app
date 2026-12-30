"use client";

import { useRef, useState } from "react";
import CardEditor, { CardEditorHandle, TextElement } from "@/components/CardEditor";

interface CardSlot {
  id: number;
  image: string | null;
  element: TextElement | null;
  fileName: string;
  ref: React.RefObject<CardEditorHandle | null>;
}

let slotCounter = 0;
const makeSlot = (): CardSlot => ({
  id: ++slotCounter,
  image: null,
  element: null,
  fileName: "card",
  ref: { current: null },
});

export default function SingleCardEditor() {
  const [slots, setSlots] = useState<CardSlot[]>([makeSlot()]);
  const elementRefs = useRef<Map<number, TextElement | null>>(new Map());
  const [fileName, setFileName] = useState("card");

  const updateSlot = (id: number, patch: Partial<Omit<CardSlot, "id" | "ref">>) => {
    setSlots((prev) =>
      prev.map((s) => {
        if ("element" in patch && patch.element !== null) {
          if (s.id !== id) {
            elementRefs.current.set(s.id, null);
            return { ...s, element: null };
          }
        }
        if (s.id !== id) return s;
        if ("element" in patch) elementRefs.current.set(id, patch.element ?? null);
        return { ...s, ...patch };
      })
    );
  };

  const addSlot = () => setSlots((prev) => [...prev, makeSlot()]);
  const removeSlot = (id: number) => {
    elementRefs.current.delete(id);
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  const activeSlots = slots.filter((s) => s.image);

  const handleExportPng = async () => {
    for (let i = 0; i < activeSlots.length; i++) {
      const slot = activeSlots[i];
      const suffix = activeSlots.length > 1 ? `_${i + 1}` : "";
      await slot.ref.current?.saveCard(`${fileName.trim() || "card"}${suffix}.png`);
    }
  };

  const handleShare = async () => {
    if (!activeSlots.length) return;
    const slot = activeSlots.find((s) => s.element || elementRefs.current.get(s.id)) ?? activeSlots[0];
    const dataUrl = slot.ref.current?.exportCard();
    if (!dataUrl) return;
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `${fileName.trim() || "card"}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: fileName.trim() || "card" });
    } else {
      // fallback — just download
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = file.name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  const handleExportPdf = async () => {
    if (!activeSlots.length) return;
    const { jsPDF } = await import("jspdf");
    let pdf: InstanceType<typeof jsPDF> | null = null;

    for (const slot of activeSlots) {
      const dataUrl = slot.ref.current?.exportCard();
      if (!dataUrl) continue;
      const img = new Image();
      await new Promise<void>((res) => { img.onload = () => res(); img.src = dataUrl; });
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!pdf) {
        pdf = new jsPDF({ orientation: w >= h ? "landscape" : "portrait", unit: "px", format: [w, h] });
      } else {
        pdf.addPage([w, h], w >= h ? "landscape" : "portrait");
      }
      pdf.addImage(dataUrl, "PNG", 0, 0, w, h);
    }

    if (pdf) pdf.save(`${fileName.trim() || "card"}.pdf`);
  };

  return (
    <div className="space-y-4">
      {slots.map((slot, idx) => (
        <div key={slot.id} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-700">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {slots.length > 1 ? `Page ${idx + 1}` : "Card image"}
            </h3>
            {slots.length > 1 && (
              <button onClick={() => removeSlot(slot.id)} className="text-xs text-red-500 hover:text-red-700">
                Remove
              </button>
            )}
          </div>
          <CardEditor
            ref={slot.ref}
            image={slot.image}
            element={slot.element}
            onImageChange={(v) => updateSlot(slot.id, { image: v })}
            onElementChange={(v) => updateSlot(slot.id, { element: v })}
            fileName={slot.fileName}
            onFileNameChange={(v) => updateSlot(slot.id, { fileName: v })}
          />
        </div>
      ))}

      <button
        onClick={addSlot}
        className="w-full rounded-2xl border-2 border-dashed border-zinc-300 py-3 text-sm text-zinc-500 hover:border-zinc-400 hover:text-zinc-700 dark:border-zinc-700 dark:hover:border-zinc-500"
      >
        + Add another page / image
      </button>

      {/* Export controls — only show when multiple slots */}
      {slots.length > 1 && activeSlots.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-700">
          <input
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="File name (without extension)"
            className="flex-1 min-w-[180px] rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-800"
          />
          <button
            onClick={handleExportPng}
            className="rounded-lg border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
          >
            Export PNGs
          </button>
          <button
            onClick={handleExportPdf}
            className="rounded-lg bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900"
          >
            Export PDF
          </button>
          <button
            onClick={handleShare}
            className="rounded-lg border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
          >
            Share
          </button>
        </div>
      )}
    </div>
  );
}
