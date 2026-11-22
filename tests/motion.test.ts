import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS } from "../src/game/levels.ts";
import { newRun, startRun, changeArea, stepRun, EMPTY_INPUT } from "../src/game/engine.ts";
import { patrols, personVisual } from "../src/game/crowd.ts";
import { walkingPath, patrolMotion } from "../src/game/motion.ts";

test("pushing against furniture or a scene boundary cannot run the raccoon's walk animation",()=>{
  for(const [player,input] of [
    [{x:500,y:414},{...EMPTY_INPUT,y:-1}],
    [{x:905,y:505},{...EMPTY_INPUT,x:1}],
    [{x:95,y:505},{...EMPTY_INPUT,x:-1}],
  ] as const){
    let run={...changeArea(startRun(newRun("dorm")),"floor1"),player:{...player}};
    for(let i=0;i<50;i++)run=stepRun(run,input,.02);
    assert.deepEqual(run.player,player);
    assert.equal(run.moving,false);
    assert.equal(run.walkDistance,0);
  }
});
test("real displacement advances the stride counter, while still input holds it",()=>{
  const run=startRun(newRun("dorm"));
  const next=stepRun(run,{...EMPTY_INPUT,x:1},.04);
  assert.equal(next.moving,true);
  assert.ok(Math.abs(next.walkDistance-Math.hypot(next.player.x-run.player.x,next.player.y-run.player.y))<1e-9);
  const stopped=stepRun(next,EMPTY_INPUT,.04);
  assert.equal(stopped.moving,false);
  assert.equal(stopped.walkDistance,next.walkDistance);
});
test("NPC routes remain continuous and bounded in speed throughout a full dining cycle",()=>{
  for(const level of LEVELS)for(const area of level.areas.slice(1)){
    const run={...startRun(newRun(level.id)),area};
    let previous=patrols(run);
    for(let time=.1;time<=200;time+=.1){
      const people=patrols({...run,elapsed:time});
      for(let i=0;i<people.length;i++){
        const moved=Math.hypot(people[i].x-previous[i].x,people[i].y-previous[i].y);
        assert.ok(moved<=4.81,`${level.id}/${area} person ${people[i].id} teleported ${moved}`);
        if(!people[i].moving&&moved<1e-9)assert.equal(personVisual(people[i]).bounce,0);
      }
      previous=people;
    }
  }
});
test("only one diner leaves their seat at a time, and the room population stays within the density target",()=>{
  for(const area of LEVELS[2].areas.slice(1))for(let elapsed=0;elapsed<384;elapsed+=.25){
    const people=patrols({...startRun(newRun("dining")),area,elapsed});
    assert.equal(people.length,5);
    assert.ok(people.filter(p=>p.role==="student"&&p.activity!=="eat").length<=1);
    for(const p of people)assert.ok(people.filter(q=>Math.hypot(p.x-q.x,p.y-q.y)<100).length<=2);
  }
});
test("stationary staff and diners have no time-driven walk frame or bob",()=>{
  const run={...startRun(newRun("dining")),area:"floor1" as const};
  for(const elapsed of [0,.2,.4,1,2,3]){
    const people=patrols({...run,elapsed});
    assert.ok(people.every(p=>!p.moving));
    for(const p of people){
      assert.equal(personVisual(p).bounce,0);
      assert.deepEqual(personVisual(p),personVisual(patrols({...run,elapsed:0}).find(q=>q.id===p.id)!));
    }
  }
});
test("a patrol rests in place at both ends, preserving stride distance for the entire pause",()=>{
  const path=walkingPath([{x:100,y:530},{x:300,y:530}]);
  const samples=Array.from({length:120},(_,i)=>patrolMotion(path,i*.1,5,34));
  const rest=samples.filter(p=>!p.moving&&p.x===300);
  assert.ok(rest.length>=49);
  assert.ok(rest.every(p=>p.walkDistance===rest[0].walkDistance));
});
