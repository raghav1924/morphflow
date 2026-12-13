"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookmarkPlus,
  Github,
  Layers,
  Mail,
  Moon,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  auditTransitionNames,
  generateTransitionCode,
  sampleTransitionCurves,
  type TransitionEasing,
  type TransitionPreset,
} from "@/lib/morphEngine";
import { BUILTIN_TRANSITIONS } from "@/lib/presets";
import { playRenderJoySound } from "@/lib/renderjoy/sound-engine";
import SpatialMorphCard from "@/components/renderjet/SpatialMorphCard";
import MorphTimelineChart from "@/components/MorphTimelineChart";
import MorphCodeExport from "@/components/MorphCodeExport";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8102";

function MorphFlowLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="5" width="8" height="14" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="3" width="8" height="18" rx="2.5" fill="#2563eb" fillOpacity="0.2" stroke="#2563eb" strokeWidth="2" />
      <path d="M9 12H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: "stage", label: "Morph Stage" },
  { id: "auditor", label: "Name Auditor" },
  { id: "chart", label: "Snapshot Chart" },
  { id: "export", label: "Export" },
];

const DEMO_TABS = ["Overview", "Analytics", "Settings"];

export default function MorphFlowPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeNav, setActiveNav] = useState("stage");

  const [presets, setPresets] = useState<TransitionPreset[]>(BUILTIN_TRANSITIONS);
  const [selectedId, setSelectedId] = useState<string>(BUILTIN_TRANSITIONS[0].id);
  const [preset, setPreset] = useState<TransitionPreset>(BUILTIN_TRANSITIONS[0]);

  const [expanded, setExpanded] = useState(false);
  const [demoTab, setDemoTab] = useState("Overview");
  const [slowMo, setSlowMo] = useState(false);
  const [includeReducedMotion, setIncludeReducedMotion] = useState(true);
  const [nameListInput, setNameListInput] = useState("morph-hero, morph-pill, nav-header");

  const [apiOnline, setApiOnline] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/transitions`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.transitions)) {
          setPresets(data.transitions);
          setApiOnline(true);
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const dynamicCss = useMemo(
    () =>
      generateTransitionCode({
        format: "css",
        preset,
        includeReducedMotion,
        slowMo,
      }),
    [preset, includeReducedMotion, slowMo]
  );

  const timelinePoints = useMemo(() => sampleTransitionCurves(preset, 24), [preset]);

  const nameAudit = useMemo(
    () => auditTransitionNames(nameListInput.split(",")),
    [nameListInput]
  );

  const runViewTransition = (updateFn: () => void) => {
    if (
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      typeof (document as Document & { startViewTransition?: (cb: () => void) => void })
        .startViewTransition === "function"
    ) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
        updateFn
      );
      return;
    }
    updateFn();
  };

  const selectPreset = (p: TransitionPreset) => {
    setSelectedId(p.id);
    setPreset({ ...p });
    playRenderJoySound("select", soundEnabled);
  };

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSaving(true);
    const payload = { ...preset, name: trimmed, category: "Custom" };

    try {
      if (apiOnline) {
        const res = await fetch(`${API_BASE}/api/transitions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = (await res.json()) as TransitionPreset;
          setPresets((prev) => [...prev, created]);
          setSelectedId(created.id);
          setNewName("");
          setSaving(false);
          playRenderJoySound("success", soundEnabled);
          return;
        }
      }
    } catch {
      // fallback
    }

    const localItem: TransitionPreset = {
      ...payload,
      id: `local-${Date.now()}`,
      builtin: false,
    };
    setPresets((prev) => [...prev, localItem]);
    setSelectedId(localItem.id);
    setNewName("");
    setSaving(false);
    playRenderJoySound("success", soundEnabled);
  };

  const handleDeletePreset = async (id: string) => {
    if (apiOnline && !id.startsWith("local-")) {
      try {
        await fetch(`${API_BASE}/api/transitions/${id}`, { method: "DELETE" });
      } catch {
        // ignore
      }
    }
    setPresets((prev) => prev.filter((p) => p.id !== id));
    if (selectedId === id) selectPreset(BUILTIN_TRANSITIONS[0]);
  };

  const effectiveMs = slowMo ? preset.durationMs * 4 : preset.durationMs;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 transition-colors dark:bg-[#09090B] dark:text-zinc-50">
      {/* Live injected ::view-transition CSS */}
      <style dangerouslySetInnerHTML={{ __html: dynamicCss }} />

      {/* Planes-inspired Centered Floating Pill Navbar */}
      <div className="sticky top-0 z-40 flex justify-center px-4 pt-4 pb-2">
        <header className="flex w-full max-w-4xl items-center justify-between gap-4 rounded-full border border-zinc-200/90 bg-white/90 px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white">
              <MorphFlowLogo className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">MorphFlow</span>
          </div>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  playRenderJoySound("click", soundEnabled);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeNav === item.id
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />
              {apiOnline ? "FastAPI" : "Local"}
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title="Toggle RenderJoy Web Audio feedback"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                runViewTransition(() => setDarkMode((v) => !v));
                playRenderJoySound(darkMode ? "toggleOff" : "toggleOn", soundEnabled);
              }}
              aria-label="Toggle theme"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              document.startViewTransition() · TypeScript · RenderJoy + RenderJet
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              View Transitions &amp; Shared-Element Studio
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Test live <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">::view-transition</code> morphs, audit duplicate <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">view-transition-name</code> collisions, and export Next.js &amp; CSS code.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlowMo((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                slowMo
                  ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {slowMo ? "Slow-Mo: 0.25x ON" : "Slow-Mo: 1x"}
            </button>
            <button
              type="button"
              onClick={() => {
                runViewTransition(() => setExpanded((v) => !v));
                playRenderJoySound("click", soundEnabled);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Trigger Morph
            </button>
          </div>
        </div>

        {/* shadcn/ui 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Transition Duration</span>
              <Activity className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {effectiveMs}ms
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Easing: {preset.easing}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Shared Name</span>
              <Layers className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 truncate font-mono text-2xl font-semibold tracking-tight">
              {preset.transitionName}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Snapshot state: {expanded ? "Detail" : "Grid"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Name Collision Audit</span>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              {nameAudit.valid ? "Unique" : `${nameAudit.duplicates.length} Dupes`}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {nameAudit.valid ? "Safe snapshot capture" : "Duplicate names abort morph"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Scale &amp; Slide</span>
              <Sliders className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {preset.slidePx}px
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Old {preset.oldScale}× → New {preset.newScale}×
            </p>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail (4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            {/* Presets */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-semibold">Transition Presets</h2>
                </div>
                <span className="font-mono text-xs text-zinc-400">{presets.length} presets</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {presets.map((p) => {
                  const active = p.id === selectedId;
                  return (
                    <div
                      key={p.id}
                      onClick={() => selectPreset(p)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && selectPreset(p)}
                      className={`group relative cursor-pointer rounded-lg border p-2.5 transition-all ${
                        active
                          ? "border-zinc-950 bg-zinc-950 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold">{p.name}</span>
                        {!p.builtin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePreset(p.id);
                            }}
                            className="opacity-70 hover:text-rose-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between font-mono text-[10px] ${
                          active ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        <span className="truncate">{p.category}</span>
                        <span>{p.durationMs}ms</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSavePreset} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Save custom transition..."
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </form>
            </div>

            {/* Transition Tuners */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                  <h2 className="text-sm font-semibold">Snapshot Parameters</h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const found = presets.find((p) => p.id === selectedId) || BUILTIN_TRANSITIONS[0];
                    selectPreset(found);
                  }}
                  className="rounded-md border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-500 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
                  title="Reset"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                    Easing Function
                  </label>
                  <select
                    value={preset.easing}
                    onChange={(e) =>
                      setPreset((p) => ({ ...p, easing: e.target.value as TransitionEasing }))
                    }
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <option value="expo-out">expo-out</option>
                    <option value="spring-snappy">spring-snappy</option>
                    <option value="ease-in-out">ease-in-out</option>
                    <option value="linear">linear</option>
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Duration</span>
                    <span className="font-mono font-semibold">{preset.durationMs}ms</span>
                  </div>
                  <input
                    type="range"
                    min={120}
                    max={900}
                    step={20}
                    value={preset.durationMs}
                    onChange={(e) =>
                      setPreset((p) => ({ ...p, durationMs: Number(e.target.value) }))
                    }
                    className="morph-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Slide Offset</span>
                    <span className="font-mono font-semibold">{preset.slidePx}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    step={2}
                    value={preset.slidePx}
                    onChange={(e) =>
                      setPreset((p) => ({ ...p, slidePx: Number(e.target.value) }))
                    }
                    className="morph-slider w-full"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                    Active view-transition-names (Collision Check)
                  </label>
                  <input
                    type="text"
                    value={nameListInput}
                    onChange={(e) => setNameListInput(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Workspace (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Live Morph Stage */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Live startViewTransition() Stage (RenderJet)</h2>
                <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
                  {DEMO_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        runViewTransition(() => setDemoTab(tab));
                        playRenderJoySound("click", soundEnabled);
                      }}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        demoTab === tab
                          ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-950 dark:text-white"
                          : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <SpatialMorphCard
                expanded={expanded}
                onToggle={() => {
                  runViewTransition(() => setExpanded((v) => !v));
                  playRenderJoySound("click", soundEnabled);
                }}
                transitionName={preset.transitionName}
                presetName={`${preset.name} · ${demoTab}`}
              />
            </div>

            {/* Area Chart */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Old vs New Snapshot Crossfade Chart</h2>
                <span className="font-mono text-[11px] text-zinc-400">0ms → {preset.durationMs}ms</span>
              </div>
              <MorphTimelineChart points={timelinePoints} durationMs={preset.durationMs} />
            </div>

            {/* Code Export */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Production Code Export</h2>
                <span className="font-mono text-xs text-zinc-400">
                  {preset.name} · {effectiveMs}ms
                </span>
              </div>
              <MorphCodeExport
                preset={preset}
                includeReducedMotion={includeReducedMotion}
                onToggleReducedMotion={() => setIncludeReducedMotion((v) => !v)}
                slowMo={slowMo}
                onCopySound={() => playRenderJoySound("success", soundEnabled)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Planes-style Halftone / Metallic Giant Wordmark Footer */}
      <footer className="mt-14 border-t border-zinc-200 bg-white pt-14 dark:border-zinc-800 dark:bg-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-6">
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <MorphFlowLogo className="h-5 w-5" />
                <span className="text-sm font-semibold tracking-tight">MorphFlow</span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Native <code className="font-mono text-zinc-700 dark:text-zinc-300">document.startViewTransition()</code> &amp; shared-element morphing studio for Next.js and React.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Transitions</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>Shared Hero Morph</li>
                <li>Tab Pill Glide</li>
                <li>Sheet Expand</li>
                <li>Slow-Mo 0.25x</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Ecosystem</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>RenderJet Card</li>
                <li>RenderJoy Audio</li>
                <li>shadcn/ui Chart</li>
                <li>Name Auditor</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Export</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>::view-transition</li>
                <li>React / Next.js</li>
                <li>Tailwind v4</li>
                <li>Reduced-Motion</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Project</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>FastAPI Backend</li>
                <li>TypeScript Strict</li>
                <li>MIT License</li>
                <li>Open Source</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span>© 2026 MorphFlow. Built by Jatin Sharma.</span>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/raghav1924/morphflow"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://jatinsh.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="Contact"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Sculptural Metallic Giant Wordmark (Planes style) */}
        <div className="relative w-full overflow-hidden pt-4">
          <svg viewBox="0 0 1200 170" className="block w-full select-none" aria-label="MORPHFLOW">
            <defs>
              <linearGradient id="morphMetallic" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="18%" stopColor="#a1a1aa" />
                <stop offset="32%" stopColor="#09090b" />
                <stop offset="50%" stopColor="#e4e4e7" />
                <stop offset="68%" stopColor="#18181b" />
                <stop offset="85%" stopColor="#a1a1aa" />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
              <linearGradient id="morphFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.88" />
                <stop offset="100%" stopColor="white" stopOpacity="0.06" />
              </linearGradient>
              <mask id="morphMask">
                <rect width="1200" height="170" fill="url(#morphFade)" />
              </mask>
            </defs>
            <g mask="url(#morphMask)">
              <text
                x="600"
                y="150"
                textAnchor="middle"
                fill="url(#morphMetallic)"
                fontSize="162"
                fontWeight="900"
                letterSpacing="-6"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
              >
                MORPHFLOW
              </text>
            </g>
          </svg>
        </div>
      </footer>
    </div>
  );
}
