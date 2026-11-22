import test from "node:test";
import assert from "node:assert/strict";
import {
  newRun,
  startRun,
  stepRun,
  changeArea,
  hideOrDodge,
  activateInnocence,
  isInDanger,
  eatFood,
  award,
  parseProgress,
  EMPTY_PROGRESS,
  EMPTY_INPUT,
  patrols,
  visibleTo,
  lineBlocked,
} from "../src/game/engine.ts";
import type { Run, Input } from "../src/game/engine.ts";
import { getLevel, LEVELS, CHEF_CREW, STUDENT_ROSTERS } from "../src/game/levels.ts";
import type { LevelId } from "../src/game/levels.ts";
const tick = (r: Run, input: Input, seconds: number) => {
  let s = r;
  for (let t = 0; t < seconds; t += 0.02)
    s = stepRun(s, input, Math.min(0.02, seconds - t));
  return s;
};
const watched = (level: LevelId = "dorm"): Run => ({
  ...changeArea(startRun(newRun(level)), "floor1"),
  elapsed: level === "dining" ? 17 : 1,
  player: level === "dining" ? {x:390,y:470} : {x:290,y:505},
});
test("new rounds use the specified duration and wait for Start", () => {
  for (const l of LEVELS) {
    const s = newRun(l.id);
    assert.equal(s.remaining, l.minutes * 60);
    assert.equal(stepRun(s, EMPTY_INPUT, 1).remaining, s.remaining);
  }
});
test("movement is bounded and diagonal speed is normalized", () => {
  const r = startRun(newRun("dorm"));
  const d = tick(r, { ...EMPTY_INPUT, x: 1, y: 1 }, 0.1);
  assert.ok(Math.hypot(d.player.x - r.player.x, d.player.y - r.player.y) < 15);
  const s = tick(r, { ...EMPTY_INPUT, x: -1, y: 1 }, 20);
  assert.equal(s.player.x, 95);
  assert.equal(s.player.y, 548);
});
test("furniture blocks movement", () => {
  const r = {
    ...startRun(newRun("dorm")),
    area: "floor1" as const,
    player: { x: 410, y: 390 },
  };
  const s = tick(r, { ...EMPTY_INPUT, x: 1 }, 0.4);
  assert.ok(s.player.x < 430);
});
test("collection requires proximity and holding", () => {
  let r = changeArea(startRun(newRun("dorm")), "floor1");
  const first = getLevel("dorm").items[0];
  r = { ...r, player: { x: first.x, y: first.y }, hidden: false };
  r = tick(r, { ...EMPTY_INPUT, collect: true }, 1);
  assert.ok(r.work[first.id] > 0.95);
  assert.equal(r.collected.length, 0);
  r = tick(r, EMPTY_INPUT, 0.5);
  assert.ok(r.work[first.id] > 0.95);
  r = tick(r, { ...EMPTY_INPUT, collect: true }, 1.1);
  assert.deepEqual(r.collected, [first.id]);
  r = tick(r, { ...EMPTY_INPUT, collect: true }, 0.5);
  assert.equal(r.collected.length, 1);
});
test("working drains energy; idle regenerates and caps it", () => {
  let r = changeArea(startRun(newRun("dorm")), "floor1");
  const first = getLevel("dorm").items[0];
  r = { ...r, player: { x: first.x, y: first.y } };
  r = tick(r, { ...EMPTY_INPUT, collect: true }, 1);
  assert.ok(Math.abs(r.energy - 95) < 0.1);
  r = tick(r, EMPTY_INPUT, 3);
  assert.equal(r.energy, 100);
});
test("zero energy cannot create free work", () => {
  let r = changeArea(startRun(newRun("dorm")), "floor1");
  const first = getLevel("dorm").items[0];
  r = { ...r, player: { x: first.x, y: first.y }, energy: 0 };
  r = stepRun(r, { ...EMPTY_INPUT, collect: true }, 0.02);
  assert.equal(r.collected.length, 0);
  assert.equal(r.work["dorm-0"], undefined);
});
test("outside has no guards", () => {
  assert.deepEqual(patrols(startRun(newRun("dining"))), []);
});
test("walls block line of sight", () => {
  assert.equal(
    lineBlocked({ x: 0, y: 0 }, { x: 100, y: 100 }, [
      { x: 40, y: 40, w: 20, h: 20 },
    ]),
    true,
  );
  assert.equal(
    lineBlocked({ x: 0, y: 0 }, { x: 100, y: 0 }, [
      { x: 40, y: 40, w: 20, h: 20 },
    ]),
    false,
  );
});
test("active innocence and hiding defeat detection, but a stale pose does not", () => {
  const r = {
    ...changeArea(startRun(newRun("dorm")), "floor1"),
    player: { x: 300, y: 490 },
  };
  const p = { id: 0, x: 200, y: 490, direction: 1 as const, color: "red" };
  assert.equal(visibleTo(r, p), true);
  assert.equal(visibleTo({ ...r, hidden: true }, p), false);
  assert.equal(visibleTo({ ...r, innocenceTime: 1 }, p), false);
  assert.equal(visibleTo({ ...r, innocent: true, innocenceTime: 0 }, p), true);
});
test("continuous exposure evicts; breaking sight clears it", () => {
  let r = {
    ...watched(),
    exposure: 2.99,
  };
  r = stepRun(r, EMPTY_INPUT, 0.02);
  assert.equal(r.status, "evicted");
  const s = stepRun(
    { ...r, status: "playing", exposure: 2.9, hidden: true },
    EMPTY_INPUT,
    0.02,
  );
  assert.equal(s.exposure, 0);
});
test("innocence activates once on press and movement ends only the pose", () => {
  let r = watched();
  r = stepRun(r, { ...EMPTY_INPUT, innocent: true }, 0.02);
  assert.equal(r.innocent, true);
  assert.equal(r.innocenceLeft, 1);
  r = stepRun(r, { ...EMPTY_INPUT, innocent: true, x: 1 }, 0.02);
  assert.equal(r.innocent, false);
  assert.equal(r.innocenceLeft, 1);
  assert.ok(r.innocenceTime > 0);
});
test("hide toggles at cover; dodging costs energy", () => {
  let r = { ...startRun(newRun("dorm")), player: { x: 120, y: 445 } };
  r = hideOrDodge(r);
  assert.equal(r.hidden, true);
  r = hideOrDodge(r);
  assert.equal(r.hidden, false);
  r = { ...r, player: { x: 500, y: 510 } };
  r = hideOrDodge(r);
  assert.equal(r.energy, 80);
  assert.ok(r.dash > 0);
});
test("area transitions retain timer, inventory and energy", () => {
  const r = {
    ...startRun(newRun("dorm")),
    remaining: 222,
    energy: 74,
    collected: ["dorm-0"],
  };
  const s = changeArea(r, "floor2");
  assert.equal(s.remaining, 222);
  assert.equal(s.energy, 74);
  assert.deepEqual(s.collected, ["dorm-0"]);
  assert.equal(s.area, "floor2");
});
test("food restores energy once without undoing an objective", () => {
  let r = {
    ...startRun(newRun("dining")),
    energy: 30,
    collected: ["dining-0", "dining-6"],
  };
  r = eatFood(r, "dining-0");
  assert.equal(r.energy, 60);
  assert.equal(r.collected.length, 2);
  r = eatFood(r, "dining-0");
  assert.equal(r.energy, 60);
  r = eatFood(r, "dining-6");
  assert.equal(r.energy, 60);
});
test("timeout beats same-frame completion and terminal state is immutable", () => {
  let r = {
    ...startRun(newRun("dorm")),
    remaining: 0.01,
    collected: getLevel("dorm").items.map((i) => i.id),
  };
  r = stepRun(r, EMPTY_INPUT, 0.02);
  assert.equal(r.status, "evicted");
  assert.equal(r.reason, "timeout");
  assert.equal(stepRun(r, { ...EMPTY_INPUT, collect: true, x: 1 }, 0.02), r);
});
test("all pickups finish the level and rewards do not duplicate", () => {
  let r = {
    ...startRun(newRun("dorm")),
    collected: getLevel("dorm").items.map((i) => i.id),
  };
  r = stepRun(r, EMPTY_INPUT, 0.02);
  assert.equal(r.status, "success");
  const p = award(award(EMPTY_PROGRESS, r), r);
  assert.deepEqual(p.completed, ["dorm"]);
  assert.ok(p.best.dorm! > 0);
});
test("records only improve and unsuccessful runs do not save rewards", () => {
  const r = {
    ...startRun(newRun("dorm")),
    status: "success" as const,
    remaining: 210,
  };
  const p = award(EMPTY_PROGRESS, r);
  assert.equal(award(p, { ...r, remaining: 100 }).best.dorm, 210);
  assert.deepEqual(award(p, { ...r, status: "evicted" }), p);
});
test("saved progress validates and round-trips", () => {
  assert.deepEqual(parseProgress(null), EMPTY_PROGRESS);
  const p = { version: 1, completed: ["dorm"], best: { dorm: 123 } };
  assert.deepEqual(parseProgress(JSON.stringify(p)), p);
  assert.throws(() => parseProgress("{broken"));
  assert.throws(() =>
    parseProgress(JSON.stringify({ ...p, completed: ["fake"] })),
  );
  assert.throws(() =>
    parseProgress(JSON.stringify({ ...p, best: { dorm: -1 } })),
  );
});

test("dodging respects furniture collision", () => {
  const r = {
    ...changeArea(startRun(newRun("dorm")), "floor1"),
    player: { x: 410, y: 390 },
    facing: 1 as const,
  };
  const s = tick(hideOrDodge(r), EMPTY_INPUT, 0.3);
  assert.ok(s.player.x < 430);
});
test("terminal runs cannot consume inventory", () => {
  const r = {
    ...startRun(newRun("dining")),
    status: "evicted" as const,
    energy: 20,
    collected: ["dining-0"],
  };
  assert.equal(eatFood(r, "dining-0"), r);
});


test("each terrain starts with two passes and area changes never refill them", () => {
  for (const level of LEVELS) {
    let r = watched(level.id);
    assert.equal(r.innocenceLeft, 2);
    assert.equal(isInDanger(r), true);
    r = activateInnocence(r);
    for (const area of ["floor1", "floor2", "outside", "floor1"] as const) {
      r = changeArea(r, area);
      assert.equal(r.innocenceLeft, 1);
    }
    assert.equal(newRun(level.id).innocenceLeft, 2);
  }
});

test("a pass interrupts work and clears a near-capture for three seconds", () => {
  const r = {
    ...watched(),
    exposure: 2.99,
    working: true,
    currentItem: "dorm-0",
  };
  const s = activateInnocence(r);
  assert.equal(s.exposure, 0);
  assert.equal(s.innocenceTime, 3);
  assert.equal(s.innocenceLeft, 1);
  assert.equal(s.innocent, true);
  assert.equal(s.working, false);
  assert.equal(s.currentItem, null);
  assert.equal(patrols(s).some((p) => visibleTo(s, p)), false);
  const moving = stepRun(s, { ...EMPTY_INPUT, x: 1 }, 0.02);
  assert.ok(moving.player.x > s.player.x);
  assert.ok(moving.innocenceTime < 3);
  assert.equal(moving.exposure, 0);
});

test("holding or tapping an active pass cannot extend or spend another pass", () => {
  let r = activateInnocence(watched());
  r = tick(r, { ...EMPTY_INPUT, innocent: true }, 1);
  const before = r;
  assert.equal(activateInnocence(r), before);
  r = tick(r, { ...EMPTY_INPUT, innocent: true }, 3);
  assert.equal(r.innocenceLeft, 1);
  assert.equal(r.innocenceTime, 0);
  assert.equal(r.innocent, false);
  r = { ...r, ...watched(), innocenceLeft: r.innocenceLeft };
  r = stepRun(r, EMPTY_INPUT, 0.02);
  r = stepRun(r, { ...EMPTY_INPUT, innocent: true }, 0.02);
  assert.equal(r.innocenceLeft, 0);
  assert.equal(r.innocenceTime, 3);
});

test("guards can detect the player again as soon as the escape window ends", () => {
  const r = {
    ...activateInnocence(watched()),
    innocenceTime: 0.01,
  };
  const s = stepRun(r, { ...EMPTY_INPUT, innocent: true }, 0.02);
  assert.equal(s.innocenceTime, 0);
  assert.equal(s.innocent, false);
  assert.equal(s.innocenceLeft, 1);
  assert.ok(s.exposure > 0);
});

test("the third bluff while spotted evicts immediately and cannot restart", () => {
  let r = watched();
  r = tick(activateInnocence(r), EMPTY_INPUT, 3.1);
  r = { ...watched(), innocenceLeft: r.innocenceLeft };
  r = tick(activateInnocence(r), EMPTY_INPUT, 3.1);
  assert.equal(r.innocenceLeft, 0);
  r = {
    ...r, ...watched(), innocenceLeft:r.innocenceLeft,
  };
  assert.equal(patrols(r).some((p) => visibleTo(r, p)), true);
  const s = activateInnocence(r);
  assert.equal(s.status, "evicted");
  assert.equal(s.reason, "no-innocence");
  assert.equal(s.innocenceLeft, 0);
  assert.equal(activateInnocence(s), s);
  assert.equal(stepRun(s, EMPTY_INPUT, 0.02), s);
});

test("an empty bluff in safety grants no protection and does not spend below zero", () => {
  const r = { ...startRun(newRun("dorm")), innocenceLeft: 0 };
  const s = activateInnocence(r);
  assert.equal(s.status, "playing");
  assert.equal(s.innocenceLeft, 0);
  assert.equal(s.innocenceTime, 0);
  assert.equal(s.innocent, false);
  assert.equal(s.reason, null);
});

test("innocence cannot beat a deadline or activate before Start", () => {
  const ready = newRun("dorm");
  assert.equal(activateInnocence(ready), ready);
  const r = { ...startRun(newRun("dorm")), remaining: 0.01 };
  const s = stepRun(r, { ...EMPTY_INPUT, innocent: true }, 0.02);
  assert.equal(s.status, "evicted");
  assert.equal(s.reason, "timeout");
  assert.equal(s.innocenceLeft, 2);
});


test("safe outdoor presses never consume a token or grant immunity", () => {
  for (const level of LEVELS) {
    const r = startRun(newRun(level.id));
    assert.equal(isInDanger(r), false);
    const s = activateInnocence(r);
    assert.equal(s.innocenceLeft, 2);
    assert.equal(s.innocenceTime, 0);
    assert.equal(s.innocent, false);
    assert.equal(s.status, "playing");
    assert.equal(s.exposure, 0);
  }
});

test("being indoors near a guard does not spend a pass outside their view", () => {
  const r = { ...watched(), player: { x: 100, y: 490 }, moving: true };
  assert.equal(isInDanger(r), false);
  const s = activateInnocence(r);
  assert.equal(s.innocenceLeft, 2);
  assert.equal(s.innocenceTime, 0);
  assert.equal(s.moving, true);
});

test("cover and broken line of sight preserve the token budget", () => {
  const hidden = { ...watched(), hidden: true };
  assert.equal(isInDanger(hidden), false);
  assert.equal(activateInnocence(hidden).innocenceLeft, 2);
  assert.equal(activateInnocence(hidden).hidden, true);
  const occluded = { ...watched(), player: { x: 640, y: 390 }, elapsed: 7 };
  assert.equal(isInDanger(occluded), false);
  assert.equal(activateInnocence(occluded).innocenceLeft, 2);
});

test("a guard noticing you immediately allows the first emergency pass", () => {
  const r = watched();
  assert.equal(r.exposure, 0);
  assert.equal(isInDanger(r), true);
  const s = activateInnocence(r);
  assert.equal(s.innocenceLeft, 1);
  assert.equal(s.innocenceTime, 3);
});

test("safe press preserves ongoing collection and partial work", () => {
  const r = {
    ...watched(),
    player: { x: 790, y: 515 },
    working: true,
    currentItem: "dorm-0",
    work: { "dorm-0": 0.8 },
  };
  assert.equal(isInDanger(r), false);
  const s = activateInnocence(r);
  assert.equal(s.working, true);
  assert.equal(s.currentItem, r.currentItem);
  assert.deepEqual(s.work, r.work);
  assert.equal(s.innocenceLeft, 2);
});

test("holding a safe press cannot automatically spend a token on later danger", () => {
  const input = { ...EMPTY_INPUT, innocent: true };
  let r = stepRun(startRun(newRun("dorm")), input, 0.02);
  assert.equal(r.innocenceLeft, 2);
  r = { ...r, ...watched(), innocenceHeld: true };
  assert.equal(isInDanger(r), true);
  r = stepRun(r, input, 0.02);
  assert.equal(r.innocenceLeft, 2);
  assert.equal(r.innocenceTime, 0);
  r = stepRun(r, EMPTY_INPUT, 0.02);
  r = stepRun(r, input, 0.02);
  assert.equal(r.innocenceLeft, 1);
  assert.equal(r.innocenceTime, 3);
});


test("the full cast is distributed across rooms, with four or five NPCs on screen", () => {
  for(const level of LEVELS){
    const identities=new Map<number, ReturnType<typeof patrols>[number]>();
    for(const area of level.areas.filter(a=>a!=="outside")){
      const people=patrols(changeArea(startRun(newRun(level.id)),area));
      assert.equal(people.length,level.id==="dorm"?4:5);
      assert.equal(new Set(people.map(p=>p.id)).size,people.length);
      people.forEach(p=>identities.set(p.id,p));
    }
    assert.equal([...identities.values()].filter(p=>p.role==="student").length,level.npcCount);
    assert.equal([...identities.values()].filter(p=>p.role!=="student").length,level.staffCount);
  }
});

test("library keeps all five new students and both librarian identities across its rooms", () => {
  const people=getLevel("library").areas.flatMap(area=>patrols({...startRun(newRun("library")),area}));
  assert.equal(new Set(people.filter(p=>p.role==="student").map(p=>p.look)).size,5);
  assert.ok(people.filter(p=>p.role==="student").every(p=>p.look!>=4));
  assert.deepEqual([...new Set(people.filter(p=>p.role==="librarian").map(p=>p.look))].sort(),[0,1]);
  assert.ok(people.some(p=>p.activity==="study"));
  assert.ok(people.some(p=>p.activity==="read"));
});

test("dining reuses four reordered seated students per room without rendering the whole cast", () => {
  const students=patrols(changeArea(startRun(newRun("dining")),"floor1")).filter(p=>p.role==="student");
  assert.deepEqual(students.map(p=>p.look),STUDENT_ROSTERS.dining.slice(0,4));
  assert.ok(students.every(p=>p.activity==="eat"&&!p.moving));
  assert.ok(students.every(p=>p.look!==2));
});

test("a diner walks to the buffet, serves while still, returns, and sits at the original seat", () => {
  const r=changeArea(startRun(newRun("dining")),"floor1");
  const at=(elapsed:number)=>patrols({...r,elapsed})[0];
  const seated=at(0);
  const trip=Array.from({length:1000},(_,i)=>at(i*.05));
  const serving=trip.find(p=>p.activity==="serve")!;
  assert.ok(serving);
  assert.equal(serving.moving,false);
  assert.equal(serving.x,885);
  assert.ok(trip.some(p=>p.activity==="walk"&&p.moving&&p.x>seated.x));
  assert.ok(trip.some(p=>p.activity==="walk"&&p.direction===-1));
  const back=at(60);
  assert.equal(back.activity,"eat");
  assert.deepEqual({x:back.x,y:back.y},{x:seated.x,y:seated.y});
});

test("dorm walkers rest at corridor ends without a cycling walk pose", () => {
  const r=changeArea(startRun(newRun("dorm")),"floor1");
  const samples=Array.from({length:300},(_,i)=>patrols({...r,elapsed:i*.1})[0]);
  const resting=samples.filter(p=>p.activity==="phone");
  assert.ok(resting.length>30);
  assert.ok(resting.every(p=>!p.moving&&p.alert===false));
  assert.equal(resting[resting.length-1].x,resting[resting.length-2].x);
  assert.ok(samples.some(p=>p.moving));
});

test("distracted people cannot spot the raccoon but attentive staff can", () => {
  const r=watched();
  const person={id:99,x:200,y:435,direction:1 as const,color:"red"};
  assert.equal(visibleTo(r,{...person,alert:false}),false);
  assert.equal(visibleTo(r,{...person,alert:true,role:"librarian"}),true);
});

test("Schatz has six chef identities with two men and four women", () => {
  assert.equal(CHEF_CREW.length,6);
  assert.equal(CHEF_CREW.filter(p=>p.gender==="male").length,2);
  assert.equal(CHEF_CREW.filter(p=>p.gender==="female").length,4);
  const chefs=getLevel("dining").areas.flatMap(area=>patrols({...startRun(newRun("dining")),area})).filter(p=>p.role==="chef");
  assert.deepEqual([...new Set(chefs.map(p=>p.look))],CHEF_CREW.map(p=>p.look));
});

test("room travel cannot drift, consume a bluff or accumulate suspicion while controls are unavailable", () => {
  const start={...watched(),dash:.25,exposure:2.9};
  assert.equal(isInDanger(start),true);
  const next=stepRun(start,{x:1,y:1,collect:true,innocent:true},.08,true);
  assert.deepEqual(next.player,start.player);
  assert.equal(next.exposure,0);
  assert.equal(next.innocenceLeft,2);
  assert.equal(next.working,false);
  assert.equal(next.moving,false);
  assert.equal(next.status,"playing");
  assert.ok(Math.abs(start.remaining-next.remaining-.08)<1e-9);
  assert.equal(stepRun({...start,remaining:.01},EMPTY_INPUT,.08,true).reason,"timeout");
  assert.ok(stepRun({...next,dash:0,innocenceHeld:false},EMPTY_INPUT,.08).exposure>0);
});
