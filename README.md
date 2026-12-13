# MorphFlow

> **CSS View Transitions API (`startViewTransition`) & Shared-Element Morphing Studio** — Test live `document.startViewTransition()` card-to-detail morphs, audit duplicate `view-transition-name` collisions, inspect `::view-transition-old` vs `::view-transition-new` crossfade curves, and export **Native CSS**, **React / Next.js**, and **Tailwind v4** snippets with `prefers-reduced-motion` guards.

Built with **TypeScript** (Next.js 15 + React 19 + Tailwind CSS), reusable **RenderJoy** (`sound-engine.ts`) and **RenderJet** (`SpatialMorphCard.tsx`) components, and a lightweight **FastAPI** (`Python`) backend.

---

## Screenshots

### Studio Overview
![MorphFlow Studio Overview](docs/screenshots/01-studio-overview.png)

### Full Workbench & Metallic Footer
![MorphFlow Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Key Features

- **Live `document.startViewTransition()` Stage (`components/renderjet/SpatialMorphCard.tsx`)**:
  - Morphs seamlessly between a compact grid card and expanded detail view using real browser `viewTransitionName` snapshots.
  - Includes a **Slow-Mo 0.25x** debug toggle and dynamic `<style>` injection.
- **Name Collision Auditor (`lib/morphEngine.ts`)**:
  - Detects duplicate or empty `view-transition-name` values that cause silent browser transition aborts.
- **`shadcn/ui` Snapshot Crossfade Chart (`components/MorphTimelineChart.tsx`)**:
  - Plots `::view-transition-old` exit vs `::view-transition-new` entrance curves across `0ms`–`durationMs` with hover inspection.
- **Reusable Personal Packages Integrated**:
  - **RenderJet** (`SpatialMorphCard.tsx`) and **RenderJoy** (`lib/renderjoy/sound-engine.ts`).
- **Multi-Format Code Exporter (`components/MorphCodeExport.tsx`)**:
  - One-click copy & download for **Native CSS `::view-transition`**, **React / Next.js `startViewTransition` helper**, and **Tailwind v4 `@utility`**.
- **Lightweight FastAPI Backend (`backend/main.py`)**:
  - Serves curated & custom transition presets (`GET /api/transitions`, `POST /api/transitions`, `DELETE /api/transitions/{id}`).

---

## Quick Start

### 1. Frontend (Next.js + TypeScript)
```bash
npm install
npm run dev
# Open http://localhost:8101
```

### 2. Backend (FastAPI + Python, optional)
```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8102
```

### 3. Run Tests & Typecheck
```bash
npm run typecheck
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## Author

Built by **Jatin Sharma** ([https://jatinsh.netlify.app/](https://jatinsh.netlify.app/)) • MIT License
