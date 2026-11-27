import test from "node:test";
import assert from "node:assert/strict";
import { createStickController, RESTING_STICK, controlLayout } from "../src/game/touchControls.ts";
import type { StickTouch, StickOutput } from "../src/game/touchControls.ts";
const touch=(identifier=1,pageX=148,pageY=348,locationX=48,locationY=48):StickTouch=>({identifier,pageX,pageY,locationX,locationY});
const setup=()=>{
  const output:StickOutput[]=[];
  return {pad:createStickController(96,state=>output.push(state)),output,last:()=>output.at(-1)!};
};
test("moving child-local coordinates cannot make a fixed finger jump or reverse",()=>{
  const {pad,last}=setup();
  pad.begin(touch());
  pad.move([touch(1,180,348,80,48)]);
  const held=last();
  for(const localX of [0,5,19,48,96,200]){
    pad.move([touch(1,180,348,localX,7)]);
    assert.deepEqual(last(),held);
  }
  assert.equal(held.x,1);
  assert.equal(held.y,0);
});
test("a second finger pressing an action cannot move or take ownership of the joystick",()=>{
  const {pad,last,output}=setup();
  pad.begin(touch());
  const held=touch(1,180,348),action=touch(2,850,340);
  pad.move([held]);
  const original=last();
  assert.equal(pad.begin(action),false);
  pad.move([action,held]);
  assert.deepEqual(last(),original);
  const count=output.length;
  pad.move([action]);
  assert.equal(output.length,count);
  pad.end([action],[held]);
  assert.deepEqual(last(),original);
});
test("lifting the movement finger stops immediately even while an action finger remains down",()=>{
  const {pad,last}=setup();
  const owner=touch(1,180,348),action=touch(2,850,340);
  pad.begin(touch());
  pad.move([owner,action]);
  assert.equal(last().x,1);
  pad.end([owner],[action]);
  assert.deepEqual(last(),RESTING_STICK);
  pad.move([action]);
  assert.deepEqual(last(),RESTING_STICK);
});
test("the owned drag keeps its direction outside the hit area and stays within unit speed",()=>{
  const {pad,last}=setup();
  pad.begin(touch());
  for(const [x,y] of [[800,100],[1000,900],[-300,350],[148,-200]]){
    pad.move([touch(1,x,y)]);
    assert.ok(Math.abs(Math.hypot(last().x,last().y)-1)<1e-9);
    assert.ok(Math.hypot(last().knobX,last().knobY)<=19.200001);
    assert.equal(Math.sign(last().x),Math.sign(x-148));
    assert.equal(Math.sign(last().y),Math.sign(y-348));
  }
});
test("small centre wobble has no movement and a new drag uses its own anchor",()=>{
  const {pad,last}=setup();
  pad.begin(touch());
  for(const dx of [-5,-2,0,2,5]){pad.move([touch(1,148+dx,348)]);assert.deepEqual(last(),RESTING_STICK);}
  pad.release(1);
  pad.begin(touch(3,448,248));
  pad.move([touch(3,448,216)]);
  assert.equal(last().x,0);
  assert.equal(last().y,-1);
});
test("cancellation resets once and stale move/up events cannot resurrect movement",()=>{
  const {pad,last,output}=setup();
  pad.begin(touch());
  pad.move([touch(1,180,348)]);
  pad.cancel();
  const count=output.length;
  pad.cancel();pad.move([touch(1,200,348)]);pad.release(1);
  assert.equal(output.length,count);
  assert.deepEqual(last(),RESTING_STICK);
});
test("a web pointer-up for an unrelated finger cannot release the movement pointer",()=>{
  const {pad,last}=setup();
  pad.begin(touch());pad.move([touch(1,180,348)]);
  pad.release(2);
  assert.equal(last().x,1);
  pad.release(1);
  assert.deepEqual(last(),RESTING_STICK);
});
test("control frames clear side cutouts and leave room above the home indicator",()=>{
  for(const compact of [true,false])for(const insets of [
    {left:0,right:0,top:0,bottom:0},
    {left:62,right:0,top:0,bottom:21},
    {left:0,right:62,top:0,bottom:21},
  ]){
    const frame=controlLayout(insets,compact);
    assert.ok(frame.sidePadding>=28);
    assert.ok(frame.bottomPadding>=insets.bottom+12);
    assert.ok(frame.height-frame.bottomPadding-12>=frame.stickSize);
    assert.ok(insets.left+frame.sidePadding>=insets.left+28);
  }
});
