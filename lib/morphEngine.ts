/**
 * MorphFlow CSS View Transitions Engine (TypeScript)
 * Generates ::view-transition-group/old/new CSS, audits view-transition-name uniqueness,
 * and samples old/new opacity & transform curves across durationMs.
 */

export type TransitionEasing = "expo-out" | "spring-snappy" | "ease-in-out" | "linear";

export interface TransitionPreset {
  id: string;
  name: string;
  category: string;
  transitionName: string;
  durationMs: number;
  easing: TransitionEasing;
  oldScale: number;
  newScale: number;
  slidePx: number;
  builtin?: boolean;
}

export interface TimelinePoint {
  tMs: number;
  oldOpacity: number;
  newOpacity: number;
}

const EASING_CSS: Record<TransitionEasing, string> = {
  "expo-out": "cubic-bezier(0.16, 1, 0.3, 1)",
  "spring-snappy": "cubic-bezier(0.22, 1.25, 0.36, 1)",
  "ease-in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
  linear: "linear",
};

function evalEasing(t: number, easing: TransitionEasing): number {
  const x = Math.max(0, Math.min(1, t));
  if (easing === "expo-out") return x === 1 ? 1 : 1 - Math.pow(2, -8 * x);
  if (easing === "spring-snappy") {
    const c = 1.2;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  }
  if (easing === "ease-in-out") return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  return x;
}

export function sampleTransitionCurves(
  preset: TransitionPreset,
  steps = 24
): TimelinePoint[] {
  const pts: TimelinePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    const tMs = Math.round(ratio * preset.durationMs);
    const e = evalEasing(ratio, preset.easing);
    const oldOpacity = Number(Math.max(0, 1 - e).toFixed(3));
    const newOpacity = Number(Math.min(1, Math.max(0, e)).toFixed(3));
    pts.push({ tMs, oldOpacity, newOpacity });
  }
  return pts;
}

export function auditTransitionNames(names: string[]): {
  valid: boolean;
  duplicates: string[];
  emptyCount: number;
} {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  let emptyCount = 0;

  for (const raw of names) {
    const trimmed = raw.trim();
    if (!trimmed) {
      emptyCount += 1;
      continue;
    }
    if (seen.has(trimmed) && !duplicates.includes(trimmed)) {
      duplicates.push(trimmed);
    }
    seen.add(trimmed);
  }

  return {
    valid: duplicates.length === 0 && emptyCount === 0,
    duplicates,
    emptyCount,
  };
}

export type ExportFormat = "css" | "react" | "tailwind";

export function generateTransitionCode({
  format,
  preset,
  includeReducedMotion = true,
  slowMo = false,
}: {
  format: ExportFormat;
  preset: TransitionPreset;
  includeReducedMotion?: boolean;
  slowMo?: boolean;
}): string {
  const effectiveMs = slowMo ? preset.durationMs * 4 : preset.durationMs;
  const easingCss = EASING_CSS[preset.easing];
  const name = preset.transitionName || "morph-card";

  if (format === "css") {
    const reduced = includeReducedMotion
      ? `\n\n@media (prefers-reduced-motion: reduce) {\n  ::view-transition-group(*),\n  ::view-transition-old(*),\n  ::view-transition-new(*) {\n    animation: none !important;\n  }\n}`
      : "";

    return `/* MorphFlow: ${preset.name} (${effectiveMs}ms) */\n.morph-target {\n  view-transition-name: ${name};\n}\n\n::view-transition-group(${name}) {\n  animation-duration: ${effectiveMs}ms;\n  animation-timing-function: ${easingCss};\n}\n\n::view-transition-old(${name}) {\n  animation: morph-out ${effectiveMs}ms ${easingCss} both;\n}\n\n::view-transition-new(${name}) {\n  animation: morph-in ${effectiveMs}ms ${easingCss} both;\n}\n\n@keyframes morph-out {\n  to { opacity: 0; transform: scale(${preset.oldScale}) translateY(-${preset.slidePx}px); }\n}\n\n@keyframes morph-in {\n  from { opacity: 0; transform: scale(${preset.newScale}) translateY(${preset.slidePx}px); }\n}${reduced}`;
  }

  if (format === "react") {
    return `// MorphFlow React / Next.js startViewTransition Helper\nexport function navigateWithMorph(updateDom: () => void) {\n  if (typeof document !== "undefined" && "startViewTransition" in document) {\n    (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(updateDom);\n    return;\n  }\n  updateDom();\n}\n\n// Usage on shared element:\n// <div style={{ viewTransitionName: "${name}" }}>...</div>`;
  }

  // Tailwind v4
  return `/* Tailwind v4 View Transition Token — ${preset.name} */\n@theme {\n  --ease-morph: ${easingCss};\n  --duration-morph: ${effectiveMs}ms;\n}\n\n@utility vt-${name} {\n  view-transition-name: ${name};\n}`;
}
