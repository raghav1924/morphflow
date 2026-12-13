"use client";

import { useMemo, useState } from "react";
import type { TimelinePoint } from "@/lib/morphEngine";

interface MorphTimelineChartProps {
  points: TimelinePoint[];
  durationMs: number;
}

export default function MorphTimelineChart({
  points,
  durationMs,
}: MorphTimelineChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    const width = 640;
    const height = 215;
    const padL = 36;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const toX = (tMs: number) => padL + (tMs / Math.max(1, durationMs)) * innerW;
    const toY = (val: number) => padT + (1 - val) * innerH;

    const newPoints = points
      .map((p) => `${toX(p.tMs).toFixed(1)},${toY(p.newOpacity).toFixed(1)}`)
      .join(" ");

    const oldPoints = points
      .map((p) => `${toX(p.tMs).toFixed(1)},${toY(p.oldOpacity).toFixed(1)}`)
      .join(" ");

    const baselineY = toY(0);
    const newArea =
      points.length > 0
        ? `M ${toX(0).toFixed(1)},${baselineY.toFixed(1)} L ${newPoints} L ${toX(
            durationMs
          ).toFixed(1)},${baselineY.toFixed(1)} Z`
        : "";

    const yTicks = [0, 0.5, 1.0].map((v) => ({ val: v.toFixed(1), y: toY(v) }));
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
      tMs: Math.round(r * durationMs),
      label: `${Math.round(r * durationMs)}ms`,
    }));

    return { width, height, padL, padT, innerW, innerH, newPoints, oldPoints, newArea, yTicks, xTicks, toX, toY };
  }, [points, durationMs]);

  const hovered = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            ::view-transition-new
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-500 dark:text-zinc-400">
            <span className="h-0.5 w-3 border-t border-dashed border-emerald-500" />
            ::view-transition-old
          </span>
        </div>

        {hovered ? (
          <div className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-900 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            <span>{hovered.tMs}ms</span>
            <span className="text-blue-600 dark:text-blue-400">new: {hovered.newOpacity}</span>
            <span className="text-emerald-600 dark:text-emerald-400">old: {hovered.oldOpacity}</span>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-zinc-400">Hover snapshot curves</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-48 w-full select-none"
        role="img"
        aria-label="View transition old and new snapshot opacity curves"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
          const ratio = Math.max(0, Math.min(1, (relX - chart.padL) / chart.innerW));
          setHoverIdx(Math.round(ratio * Math.max(0, points.length - 1)));
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="morphAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="95%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {chart.yTicks.map((t) => (
          <g key={t.val}>
            <line
              x1={chart.padL}
              y1={t.y}
              x2={chart.padL + chart.innerW}
              y2={t.y}
              stroke="currentColor"
              className="text-zinc-200 dark:text-zinc-800"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={chart.padL - 8}
              y={t.y + 3}
              textAnchor="end"
              fill="currentColor"
              className="text-zinc-400 dark:text-zinc-500"
              fontSize="10"
              fontFamily="monospace"
            >
              {t.val}
            </text>
          </g>
        ))}

        {chart.xTicks.map((t) => (
          <text
            key={t.label}
            x={chart.toX(t.tMs)}
            y={chart.height - 6}
            textAnchor="middle"
            fill="currentColor"
            className="text-zinc-400 dark:text-zinc-500"
            fontSize="10"
            fontFamily="monospace"
          >
            {t.label}
          </text>
        ))}

        <path d={chart.newArea} fill="url(#morphAreaGrad)" />
        <polyline
          fill="none"
          stroke="#10b981"
          strokeOpacity="0.75"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          points={chart.oldPoints}
        />
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.newPoints}
        />

        {hovered && (
          <g>
            <line
              x1={chart.toX(hovered.tMs)}
              y1={chart.padT}
              x2={chart.toX(hovered.tMs)}
              y2={chart.padT + chart.innerH}
              stroke="currentColor"
              className="text-zinc-300 dark:text-zinc-700"
              strokeWidth="1"
            />
            <circle
              cx={chart.toX(hovered.tMs)}
              cy={chart.toY(hovered.newOpacity)}
              r="4.5"
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
