import test from "node:test";
import assert from "node:assert/strict";
import {
  beginPreview, newRun, startRun, stepRun, EMPTY_INPUT, PREVIEW_SECONDS,
  activateInnocence, hideOrDodge, changeArea, eatFood, isInDanger, patrols, visibleTo,
} from "../src/game/engine.ts";
import type { Run } from "../src/game/engine.ts";
import { LEVELS } from "../src/game/levels.ts";
import { automaticExit } from "../src/game/navigation.ts";
const advance = (run:Run,seconds:number) => {
  let next=run;
  for(let t=0;t<seconds-1e-9;t+=.02)next=stepRun(next,EMPTY_INPUT,Math.min(.02,seconds-t));
  return next;
};

test("Start previews the first interior of every arena immediately, with no entrance walk",()=>{
  for(const level of LEVELS){
    const run=beginPreview(newRun(level.id));
    assert.equal(run.status,"preview");
    assert.equal(run.area,"floor1");
    assert.deepEqual(run.player,{x:165,y:505});
    assert.equal(run.previewRemaining,5);
    assert.equal(run.remaining,level.minutes*60);
    assert.equal(run.elapsed,0);
    assert.equal(beginPreview(run),run,"double Start cannot restart the preview");
  }
});
test("the five-second preview cannot spend time, energy, work, movement or innocence",()=>{
  const run=beginPreview(newRun("library"));
  let next=run;
  for(let i=0;i<249;i++)next=stepRun(next,{x:1,y:1,collect:true,innocent:true},.02);
  assert.equal(next.status,"preview");
  assert.ok(next.previewRemaining>0&&next.previewRemaining<.021);
  assert.equal(next.remaining,480);
  assert.equal(next.elapsed,0);
  assert.equal(next.energy,100);
  assert.equal(next.innocenceLeft,2);
  assert.equal(next.innocenceTime,0);
  assert.equal(next.exposure,0);
  assert.deepEqual(next.player,run.player);
  assert.deepEqual(next.work,{});
  assert.deepEqual(next.collected,[]);
  assert.equal(next.moving,false);
  assert.equal(next.working,false);
});
test("NPCs can demonstrate their route during preview but cannot detect or interfere",()=>{
  const run=advance(beginPreview(newRun("library")),1);
  const synthetic={id:99,x:100,y:505,direction:1 as const,color:"red",alert:true};
  assert.equal(visibleTo(run,synthetic),false);
  assert.equal(visibleTo(startRun(run),synthetic),true);
  assert.equal(isInDanger(run),false);
  assert.equal(activateInnocence(run),run);
  assert.equal(hideOrDodge(run),run);
  assert.equal(changeArea(run,"floor2"),run);
  assert.equal(eatFood(run,"library-0"),run);
  assert.equal(automaticExit({...run,player:{x:900,y:505}},{...EMPTY_INPUT,x:1}),undefined);
  assert.notEqual(patrols(run)[4].x,patrols(beginPreview(newRun("library")))[4].x);
});
test("at five seconds play starts in place, with the full timer and continuous NPC positions",()=>{
  const initial=beginPreview(newRun("dorm"));
  const before=advance(initial,4.98);
  assert.equal(before.status,"preview");
  const go=stepRun(before,{...EMPTY_INPUT,x:1,collect:true,innocent:true},.02);
  assert.equal(go.status,"playing");
  assert.equal(go.previewRemaining,0);
  assert.equal(go.previewElapsed,PREVIEW_SECONDS);
  assert.equal(go.elapsed,0);
  assert.equal(go.remaining,300);
  assert.deepEqual(go.player,initial.player);
  assert.equal(go.innocenceLeft,2);
  const oldPeople=patrols({...before,previewElapsed:5}),newPeople=patrols(go);
  assert.deepEqual(newPeople,oldPeople);
  const next=stepRun(go,EMPTY_INPUT,.02);
  assert.ok(Math.abs(next.remaining-299.98)<1e-8);
  assert.ok(next.elapsed>0);
});
test("retry receives a fresh indoor preview and preview cannot restart terminal or active rounds",()=>{
  for(const level of LEVELS){
    const prior={...startRun(newRun(level.id)),status:"evicted" as const,innocenceLeft:0,remaining:0};
    assert.equal(beginPreview(prior),prior);
    const retry=beginPreview(newRun(prior.level));
    assert.equal(retry.area,"floor1");
    assert.equal(retry.status,"preview");
    assert.equal(retry.previewRemaining,5);
    assert.equal(retry.innocenceLeft,2);
    assert.equal(retry.remaining,level.minutes*60);
    const playing=advance(retry,5);
    assert.equal(beginPreview(playing),playing);
    assert.equal(beginPreview({...prior,status:"success"}).status,"success");
  }
});
