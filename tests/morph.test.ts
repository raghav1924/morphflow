import test from "node:test";
import assert from "node:assert/strict";
import {
  auditTransitionNames,
  generateTransitionCode,
  sampleTransitionCurves,
} from "../lib/morphEngine";
import { BUILTIN_TRANSITIONS } from "../lib/presets";

test("auditTransitionNames flags duplicate view-transition-names", () => {
  const clean = auditTransitionNames(["morph-hero", "morph-pill"]);
  assert.equal(clean.valid, true);
  assert.equal(clean.duplicates.length, 0);

  const duped = auditTransitionNames(["morph-hero", "morph-hero"]);
  assert.equal(duped.valid, false);
  assert.deepEqual(duped.duplicates, ["morph-hero"]);
});

test("sampleTransitionCurves starts at oldOpacity=1 and ends at newOpacity=1", () => {
  const pts = sampleTransitionCurves(BUILTIN_TRANSITIONS[0], 20);
  assert.equal(pts.length, 21);
  assert.equal(pts[0].oldOpacity, 1);
  assert.equal(pts[20].newOpacity, 1);
});

test("generateTransitionCode emits ::view-transition-group and reduced-motion", () => {
  const css = generateTransitionCode({
    format: "css",
    preset: BUILTIN_TRANSITIONS[0],
    includeReducedMotion: true,
    slowMo: false,
  });
  assert.ok(css.includes("::view-transition-group(morph-hero)"));
  assert.ok(css.includes("prefers-reduced-motion: reduce"));

  const react = generateTransitionCode({
    format: "react",
    preset: BUILTIN_TRANSITIONS[0],
  });
  assert.ok(react.includes("startViewTransition"));
});
