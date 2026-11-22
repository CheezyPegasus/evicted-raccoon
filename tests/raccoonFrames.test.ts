import test from "node:test";
import assert from "node:assert/strict";
import { raccoonFrame, RACCOON_FRAMES } from "../src/game/raccoonFrames.ts";
import type { Mood } from "../src/game/raccoonFrames.ts";

test("every gameplay mood maps to an approved sprite", () => {
  const expected = {
    idle: "idle", walk: "walk-a", work: "work-a", hidden: "hidden",
    innocent: "innocent", panic: "panic", dash: "dash", caught: "caught",
    success: "success", sleep: "sleep",
  } as const;
  for (const [mood, frame] of Object.entries(expected)) {
    assert.equal(raccoonFrame({ mood: mood as Mood, time: 0, moving:mood === "walk" }), frame);
    assert.ok(RACCOON_FRAMES.includes(frame));
  }
});

test("walk cycles follow distance, and a stale walk mood never animates a stationary raccoon", () => {
  assert.equal(raccoonFrame({ moving: true, distance: 0 }), "walk-a");
  assert.equal(raccoonFrame({ moving: true, distance: 22 }), "walk-b");
  assert.equal(raccoonFrame({ moving: true, distance: 44 }), "walk-a");
  for(let time=0;time<30;time+=.1) assert.equal(raccoonFrame({mood:"walk",moving:false,time}),"idle");
});

test("collecting remains animated under danger instead of becoming a frozen panic", () => {
  assert.equal(raccoonFrame({ mood: "panic", working: true, time: 0 }), "work-a");
  assert.equal(raccoonFrame({ mood: "panic", working: true, time: 1/6 }), "work-b");
  assert.equal(raccoonFrame({ mood: "panic", working: false }), "panic");
});

test("capture, cover, innocence, dodge, sleep and celebration override stale movement", () => {
  for (const mood of ["caught", "hidden", "innocent", "dash", "sleep", "success"] as const)
    assert.equal(raccoonFrame({ mood, working: true, moving: true, time: 0.2 }), mood);
});

test("the croissant outcome uses the sleeping hug and cannot override capture", () => {
  assert.equal(raccoonFrame({ croissant: true }), "sleep");
  assert.equal(raccoonFrame({ mood: "caught", croissant: true }), "caught");
});
