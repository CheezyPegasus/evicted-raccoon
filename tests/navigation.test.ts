import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, obstacles } from "../src/game/levels.ts";
import { newRun, startRun, stepRun, changeArea, inside, EMPTY_INPUT } from "../src/game/engine.ts";
import { automaticExit, arrivalPoint, portals, EDGE } from "../src/game/navigation.ts";
import { SCENE_SECONDS, sceneProgress } from "../src/game/scenes.ts";

test("walking to the right edge reaches every room and reversing returns to the entrance without pressing Grab",()=>{
  for(const level of LEVELS){
    let run=startRun(newRun(level.id));
    for(const destination of level.areas.slice(1)){
      const input={...EMPTY_INPUT,x:1};
      run={...run,player:{x:run.area==="outside"?EDGE.entrance-.5:EDGE.right-.5,y:505}};
      run=stepRun(run,input,.02);
      const exit=automaticExit(run,input);
      assert.ok(exit);
      assert.equal(exit.target,destination);
      const tokens=run.innocenceLeft,remaining=run.remaining;
      run=changeArea(run,exit.target,arrivalPoint(run,exit.direction));
      assert.equal(run.innocenceLeft,tokens);
      assert.equal(run.remaining,remaining);
      assert.equal(automaticExit(run,input),undefined,"arrival cannot bounce or skip a room");
    }
    assert.equal(automaticExit({...run,player:{x:905,y:505}},{...EMPTY_INPUT,x:1}),undefined);
    for(const destination of [...level.areas].reverse().slice(1)){
      const input={...EMPTY_INPUT,x:-1};
      run={...run,player:{x:EDGE.left-.5,y:505}};
      const exit=automaticExit(run,input)!;
      assert.ok(exit);
      assert.equal(exit.target,destination);
      run=changeArea(run,exit.target,arrivalPoint(run,exit.direction));
      assert.equal(automaticExit(run,input),undefined);
    }
    assert.equal(run.area,"outside");
  }
});
test("standing still, hidden, ready or terminal states never change rooms automatically",()=>{
  const run={...startRun(newRun("library")),area:"floor1" as const,player:{x:890,y:505}};
  assert.equal(automaticExit(run,EMPTY_INPUT),undefined);
  assert.equal(automaticExit({...run,hidden:true},{...EMPTY_INPUT,x:1}),undefined);
  for(const status of ["ready","success","evicted"] as const)assert.equal(automaticExit({...run,status},{...EMPTY_INPUT,x:1}),undefined);
  assert.equal(automaticExit({...run,player:{x:500,y:505}},{...EMPTY_INPUT,x:1}),undefined);
  assert.equal(automaticExit({...run,player:{x:100,y:505}},{...EMPTY_INPUT,x:1})?.direction,undefined);
});
test("deadline expiry wins over a same-frame doorway crossing",()=>{
  const run={...startRun(newRun("library")),remaining:.001,player:{x:840,y:505}};
  const input={...EMPTY_INPUT,x:1};
  const next=stepRun(run,input,.02);
  assert.equal(next.reason,"timeout");
  assert.equal(automaticExit(next,input),undefined);
});
test("each scene transition finishes in 0.2 seconds and level links stop at their actual final room",()=>{
  assert.equal(SCENE_SECONDS,.2);
  assert.equal(sceneProgress(0,.2),1);
  assert.equal(sceneProgress(0,.1),.5);
  assert.equal(LEVELS[0].areas.length,4);
  assert.equal(LEVELS[1].areas.length,4);
  assert.equal(LEVELS[2].areas.length,7);
  assert.equal(portals("dorm","floor3").length,1);
  assert.equal(portals("dining","floor6").length,1);
  const run=startRun(newRun("library"));
  assert.equal(changeArea(run,"floor6"),run);
});

test("all rooms contain reachable, separated objectives and preserve the original item totals",()=>{
  for(const level of LEVELS){
    const ids=new Set<string>();
    for(const area of level.areas.slice(1)){
      const items=level.items.filter(i=>i.area===area);
      assert.ok(items.length>0,`${level.id}/${area} must have a reason to visit`);
      for(const item of items){
        ids.add(item.id);
        assert.ok(item.x>125&&item.x<875&&item.y>=380&&item.y<=560);
        for(const other of items)if(item.id!==other.id) assert.ok(Math.hypot(item.x-other.x,item.y-other.y)>100);
      }
    }
    assert.equal(ids.size,level.items.length);
  }
  assert.deepEqual(LEVELS.map(l=>l.items.length),[3,15,7]);
});

test("every objective can be approached through the actual furniture collision map",()=>{
  for(const level of LEVELS)for(const area of level.areas.slice(1)){
    const blocks=obstacles(level.id,area);
    const open=(x:number,y:number)=>x>=105&&x<=905&&y>=388&&y<=548&&!blocks.some(r=>inside({x,y},r,13));
    const seen=new Set<string>(),queue=[{x:165,y:508}];
    for(let i=0;i<queue.length;i++){
      const p=queue[i],key=`${p.x},${p.y}`;
      if(seen.has(key))continue;
      seen.add(key);
      for(const [dx,dy] of [[20,0],[-20,0],[0,20],[0,-20]]){
        const x=p.x+dx,y=p.y+dy;
        if(open(x,y)&&!seen.has(`${x},${y}`))queue.push({x,y});
      }
    }
    for(const item of level.items.filter(p=>p.area===area))assert.ok(queue.some(p=>Math.hypot(p.x-item.x,p.y-item.y)<65),`${item.id} is blocked by furniture`);
  }
});
