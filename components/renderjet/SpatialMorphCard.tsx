"use client";

import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Sparkles } from "lucide-react";

interface SpatialMorphCardProps {
  expanded: boolean;
  onToggle: () => void;
  transitionName: string;
  presetName: string;
}

/**
 * Adapted from RenderJet (renderjet-ui) spatial card physics.
 * Participates in live document.startViewTransition() via viewTransitionName.
 */
export default function SpatialMorphCard({
  expanded,
  onToggle,
  transitionName,
  presetName,
}: SpatialMorphCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  if (expanded) {
    return (
      <div
        style={{ viewTransitionName: transitionName }}
        className="rounded-xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            <Sparkles className="h-3 w-3" />
            Expanded Detail View · {presetName}
          </span>
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Morph Back to Grid
          </button>
        </div>

        <h3 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Shared-Element Route Detail
        </h3>
        <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          The browser captured the compact grid card snapshot, executed the DOM state swap, and smoothly interpolated bounding boxes using{" "}
          <code className="font-mono text-blue-600 dark:text-blue-400">
            view-transition-name: {transitionName}
          </code>
          .
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-[10px] text-zinc-500">Snapshot Layer</div>
            <div className="mt-0.5 font-mono text-xs font-semibold">::view-transition-group</div>
          </div>
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-[10px] text-zinc-500">GPU Composited</div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-emerald-600">Zero Layout Shift</div>
          </div>
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-[10px] text-zinc-500">Name Uniqueness</div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-blue-600">1 Active Match</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [perspective:900px]">
      <div
        onClick={onToggle}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: -py * 8, ry: px * 8 });
        }}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          viewTransitionName: transitionName,
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition:
            tilt.rx === 0 && tilt.ry === 0
              ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 60ms linear",
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && onToggle()}
        className="group cursor-pointer rounded-xl border border-zinc-200 bg-white p-5 shadow-sm hover:border-blue-500 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            {transitionName}
          </span>
          <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600" />
        </div>
        <h4 className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">
          Click to Morph Card → Detail
        </h4>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Triggers native <code className="font-mono">document.startViewTransition()</code>.
        </p>
      </div>

      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
        <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          Sibling Node
        </span>
        <h4 className="mt-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Static Context Card
        </h4>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Fades smoothly out during expansion while the shared element morphs cleanly across layers.
        </p>
      </div>
    </div>
  );
}
