import test from "node:test";
import assert from "node:assert/strict";
import { sceneProgress, stageFrame, wallOpacity, SCENE_SECONDS } from "../src/game/scenes.ts";
import { newRun } from "../src/game/engine.ts";
const viewport={width:903,height:302};
test("doorway fade clamps before and after the transition",()=>{
  assert.equal(sceneProgress(10,9),0);
  assert.ok(Math.abs(sceneProgress(10,10+SCENE_SECONDS/2)-.5)<1e-12);
  assert.equal(sceneProgress(10,12),1);
});
test("a doorway camera starts at the old room and lands exactly at the new room",()=>{
  const change={previous:newRun("library"),startedAt:10};
  assert.deepEqual(stageFrame(viewport,"floor1",change,10),stageFrame(viewport,"outside"));
  assert.deepEqual(stageFrame(viewport,"floor1",change,12),stageFrame(viewport,"floor1"));
  const frames=Array.from({length:50},(_,i)=>stageFrame(viewport,"floor1",change,10+i*SCENE_SECONDS/49));
  for(let i=1;i<frames.length;i++) assert.ok(frames[i].x>=frames[i-1].x);
});
test("connected interior rooms move horizontally, without a vertical camera jolt",()=>{
  const previous={...newRun("library"),area:"floor1" as const};
  const a=stageFrame(viewport,"floor2",{previous,startedAt:10},10);
  const b=stageFrame(viewport,"floor2",{previous,startedAt:10},12);
  assert.equal(a.y,b.y);
  assert.equal(b.x-a.x,1120);
  assert.equal(SCENE_SECONDS,.2);
});
test("a side wall reveals a nearby raccoon and stays opaque at the opposite wall",()=>{
  assert.equal(wallOpacity(40,"left"),.16);
  assert.equal(wallOpacity(40,"right"),1);
  assert.equal(wallOpacity(960,"right"),.16);
  assert.equal(wallOpacity(960,"left"),1);
  for(let x=60;x<200;x++) assert.ok(wallOpacity(x,"left")>=wallOpacity(x-1,"left"));
});
