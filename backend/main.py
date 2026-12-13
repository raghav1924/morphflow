from __future__ import annotations

import json
from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

APP_DIR = Path(__file__).resolve().parent
CUSTOM_FILE = APP_DIR / "custom_transitions.json"

app = FastAPI(
    title="MorphFlow View Transitions API",
    version="1.0.0",
    description="Lightweight FastAPI preset storage for MorphFlow View Transitions Studio.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUILTIN_TRANSITIONS = [
    {
        "id": "hero-morph",
        "name": "Shared Hero Morph",
        "category": "Card → Detail",
        "transitionName": "morph-hero",
        "durationMs": 420,
        "easing": "expo-out",
        "oldScale": 0.96,
        "newScale": 1.02,
        "slidePx": 12,
        "builtin": True,
    },
    {
        "id": "tab-glide",
        "name": "Tab Pill Glide",
        "category": "Navigation",
        "transitionName": "morph-pill",
        "durationMs": 280,
        "easing": "spring-snappy",
        "oldScale": 0.98,
        "newScale": 1.0,
        "slidePx": 0,
        "builtin": True,
    },
    {
        "id": "modal-expand",
        "name": "Sheet Expand",
        "category": "Overlay",
        "transitionName": "morph-sheet",
        "durationMs": 360,
        "easing": "ease-in-out",
        "oldScale": 0.92,
        "newScale": 0.95,
        "slidePx": 24,
        "builtin": True,
    },
    {
        "id": "crisp-fade",
        "name": "Crisp Crossfade",
        "category": "Route Switch",
        "transitionName": "root",
        "durationMs": 240,
        "easing": "linear",
        "oldScale": 1.0,
        "newScale": 1.0,
        "slidePx": 6,
        "builtin": True,
    },
]


class TransitionCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=48)
    category: str = Field("Custom", min_length=2, max_length=32)
    transitionName: str = Field("morph-hero", min_length=2, max_length=40)
    durationMs: int = Field(420, ge=80, le=2000)
    easing: str = "expo-out"
    oldScale: float = 0.96
    newScale: float = 1.02
    slidePx: int = 12


def _load_custom() -> List[dict]:
    if not CUSTOM_FILE.exists():
        return []
    try:
        return json.loads(CUSTOM_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_custom(items: List[dict]) -> None:
    CUSTOM_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "morphflow-api", "version": "1.0.0"}


@app.get("/api/transitions")
def list_transitions():
    return {"transitions": BUILTIN_TRANSITIONS + _load_custom()}


@app.post("/api/transitions", status_code=201)
def create_transition(payload: TransitionCreateRequest):
    custom = _load_custom()
    item = {
        "id": f"custom-{uuid4().hex[:8]}",
        **payload.model_dump(),
        "builtin": False,
    }
    custom.append(item)
    _save_custom(custom)
    return item


@app.delete("/api/transitions/{transition_id}")
def delete_transition(transition_id: str):
    custom = _load_custom()
    remaining = [t for t in custom if t.get("id") != transition_id]
    if len(remaining) == len(custom):
        raise HTTPException(status_code=404, detail="Custom transition not found")
    _save_custom(remaining)
    return {"deleted": transition_id}
