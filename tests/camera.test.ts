import { stageFrame } from "../src/game/scenes.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL_VIEWPORT, stableViewport } from "../src/game/camera.ts";
test("subpixel layout noise cannot shake an idle scene",()=>{
  const first=stableViewport(INITIAL_VIEWPORT,903,302);
  let viewport=first;
  for(let i=0;i<1000;i++) viewport=stableViewport(viewport,903+Math.sin(i)*.48,302+Math.cos(i)*.48);
  assert.equal(viewport,first);
  assert.deepEqual(stageFrame(viewport,"outside"),stageFrame(first,"outside"));
});
test("zero and invalid layout events preserve the last camera",()=>{
  for(const [w,h] of [[0,0],[903,0],[-1,302],[NaN,300],[Infinity,300]]) assert.equal(stableViewport(INITIAL_VIEWPORT,w,h),INITIAL_VIEWPORT);
});
test("resizing keeps the complete active room and floor inside the frame",()=>{
  for(const [width,height] of [[903,302],[400,800],[1200,800],[2400,400]]){
    const frame=stageFrame(stableViewport(INITIAL_VIEWPORT,width,height),"floor1");
    assert.ok(frame.x<=0 && frame.x+frame.width>=1000);
    assert.ok(frame.y<=-20 && frame.y+frame.height>=610);
  }
});
test("an idle Wean exterior has the same camera across a thousand game ticks",()=>{
  const frame=stageFrame(INITIAL_VIEWPORT,"outside");
  for(let i=0;i<1000;i++) assert.deepEqual(stageFrame(INITIAL_VIEWPORT,"outside",null,i/30),frame);
});
