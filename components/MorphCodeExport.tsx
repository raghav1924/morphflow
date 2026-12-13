"use client";

import { useState } from "react";
import { Check, Copy, Download, ShieldCheck } from "lucide-react";
import {
  generateTransitionCode,
  type ExportFormat,
  type TransitionPreset,
} from "@/lib/morphEngine";

interface MorphCodeExportProps {
  preset: TransitionPreset;
  includeReducedMotion: boolean;
  onToggleReducedMotion: () => void;
  slowMo: boolean;
  onCopySound?: () => void;
}

const FORMATS: { id: ExportFormat; label: string }[] = [
  { id: "css", label: "Native CSS ::view-transition" },
  { id: "react", label: "React / Next.js" },
  { id: "tailwind", label: "Tailwind v4" },
];

export default function MorphCodeExport({
  preset,
  includeReducedMotion,
  onToggleReducedMotion,
  slowMo,
  onCopySound,
}: MorphCodeExportProps) {
  const [format, setFormat] = useState<ExportFormat>("css");
  const [copied, setCopied] = useState(false);

  const code = generateTransitionCode({
    format,
    preset,
    includeReducedMotion,
    slowMo,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopySound?.();
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const ext = format === "react" ? "ts" : "css";
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `morphflow-${preset.name.toLowerCase().replace(/\s+/g, "-")}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                format === f.id
                  ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-950 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              includeReducedMotion
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Reduced-Motion
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            title="Download snippet"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <pre className="max-h-60 overflow-auto p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
