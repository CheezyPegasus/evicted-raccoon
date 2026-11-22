import { patrols } from "./crowd.ts";
import { EDIBLE, getLevel, obstacles, getAreaName } from "./levels.ts";
import type { AreaId, LevelId, Point, Rect, Pickup } from "./levels.ts";
export type RunStatus = "ready" | "preview" | "playing" | "success" | "evicted";
export const PREVIEW_SECONDS = 5;
export type Input = {
  x: number;
  y: number;
  collect: boolean;
  innocent: boolean;
};
export type StudentActivity = "walk" | "study" | "phone" | "read" | "chat" | "eat" | "serve" | "shelve" | "watch";
export type Patrol = Point & {
  direction: 1 | -1; id: number; color: string;
  activity?: StudentActivity; look?: number; alert?: boolean;
  role?: "student" | "librarian" | "chef";
  moving?: boolean;
  walkDistance?: number;
};
export type Run = {
  level: LevelId;
  area: AreaId;
  status: RunStatus;
  player: Point;
  facing: 1 | -1;
  elapsed: number;
  previewRemaining: number;
  previewElapsed: number;
  remaining: number;
  energy: number;
  exposure: number;
  hidden: boolean;
  innocent: boolean;
  innocenceLeft: number;
  innocenceTime: number;
  innocenceHeld: boolean;
  moving: boolean;
  walkDistance: number;
  working: boolean;
  work: Record<string, number>;
  collected: string[];
  eaten: string[];
  currentItem: string | null;
  dash: number;
  event: string;
  eventUntil: number;
  reason: "caught" | "timeout" | "no-innocence" | null;
};
export const EMPTY_INPUT: Input = {
  x: 0,
  y: 0,
  collect: false,
  innocent: false,
};
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
export function newRun(level: LevelId): Run {
  const l = getLevel(level);
  return {
    level,
    area: "outside",
    status: "ready",
    player: { x: 155, y: 505 },
    facing: 1,
    elapsed: 0,
    previewRemaining: 0,
    previewElapsed: 0,
    remaining: l.minutes * 60,
    energy: 100,
    exposure: 0,
    hidden: false,
    innocent: false,
    innocenceLeft: 2,
    innocenceTime: 0,
    innocenceHeld: false,
    moving: false,
    walkDistance: 0,
    working: false,
    work: {},
    collected: [],
    eaten: [],
    currentItem: null,
    dash: 0,
    event: "Every home starts with a little mischief.",
    eventUntil: 4,
    reason: null,
  };
}
export function startRun(run: Run): Run {
  return { ...run, status: "playing", previewRemaining: 0 };
}
export function beginPreview(run: Run): Run {
  if (run.status !== "ready") return run;
  return {
    ...newRun(run.level),
    area: getLevel(run.level).areas.find(area => area !== "outside") ?? "floor1",
    player: {x:165,y:505},
    status: "preview", previewRemaining: PREVIEW_SECONDS,
    event: "Look around. Nobody can catch you during the preview.", eventUntil: 0,
  };
}
export { patrols };
export function inside(p: Point, r: Rect, pad = 0) {
  return (
    p.x > r.x - pad &&
    p.x < r.x + r.w + pad &&
    p.y > r.y - pad &&
    p.y < r.y + r.h + pad
  );
}
export function lineBlocked(a: Point, b: Point, rects: Rect[]): boolean {
  const n = Math.ceil(dist(a, b) / 10);
  for (let i = 1; i < n; i++) {
    const p = {
      x: a.x + ((b.x - a.x) * i) / n,
      y: a.y + ((b.y - a.y) * i) / n,
    };
    if (rects.some((r) => inside(p, r))) return true;
  }
  return false;
}
export function visibleTo(run: Run, npc: Patrol): boolean {
  if (run.status === "preview" || run.hidden || run.innocenceTime > 0 || npc.alert === false) return false;
  const dx = run.player.x - npc.x,
    dy = run.player.y - npc.y;
  return (
    dx * npc.direction > 0 &&
    Math.abs(dx) < 245 &&
    Math.abs(dy) < 50 + Math.abs(dx) * 0.33 &&
    !lineBlocked(npc, run.player, obstacles(run.level, run.area))
  );
}
export function isInDanger(run: Run): boolean {
  return (
    run.status === "playing" &&
    run.area !== "outside" &&
    !run.hidden &&
    run.innocenceTime <= 0 &&
    (run.exposure > 0 || patrols(run).some((npc) => visibleTo(run, npc)))
  );
}
export function nearestItem(run: Run): Pickup | undefined {
  return getLevel(run.level)
    .items.filter(
      (i) =>
        i.area === run.area &&
        !run.collected.includes(i.id) &&
        dist(i, run.player) < 85,
    )
    .sort((a, b) => dist(a, run.player) - dist(b, run.player))[0];
}
export function activateInnocence(run: Run): Run {
  if (
    run.status !== "playing" ||
    run.innocenceTime > 0 ||
    run.remaining <= 0
  )
    return run;
  if (!isInDanger(run)) {
    return {
      ...run,
      innocenceHeld: true,
      event: "Nobody's watching. Save those eyes for an emergency.",
      eventUntil: run.elapsed + 2,
    };
  }
  if (run.innocenceLeft === 0) {
    return {
      ...run,
      status: "evicted",
      reason: "no-innocence",
      innocenceHeld: true,
      innocent: false,
      moving: false,
      working: false,
      event: "Third time? Nobody is buying those eyes anymore.",
      eventUntil: run.elapsed + 3,
    };
  }
  return {
    ...run,
    innocenceLeft: run.innocenceLeft - 1,
    innocenceTime: 3,
    innocenceHeld: true,
    innocent: true,
    hidden: false,
    exposure: 0,
    dash: 0,
    moving: false,
    working: false,
    currentItem: null,
    event:
      run.innocenceLeft === 2
        ? "An innocent little face. One pass left."
        : "They believed you. That was your last innocent pass.",
    eventUntil: run.elapsed + 3,
  };
}
export function stepRun(run: Run, input: Input, seconds: number, inTransit = false): Run {
  if (run.status === "preview") {
    const used = Math.min(run.previewRemaining, clamp(seconds, 0, 0.08));
    const remaining = Math.max(0, run.previewRemaining - used);
    const next: Run = {...run, previewRemaining: remaining, previewElapsed: run.previewElapsed + used};
    if (remaining > 1e-9) return next;
    return startRun({...next,previewElapsed:PREVIEW_SECONDS,event:"Go. Small paws, big plans.",eventUntil:2.5});
  }
  if (run.status !== "playing") return run;
  const dt = clamp(seconds, 0, 0.08);
  let s: Run = {
    ...run,
    player: { ...run.player },
    work: { ...run.work },
    collected: [...run.collected],
    elapsed: run.elapsed + dt,
    remaining: Math.max(0, run.remaining - dt),
    dash: Math.max(0, run.dash - dt),
    innocenceTime: Math.max(0, run.innocenceTime - dt),
    working: false,
    currentItem: null,
  };
  if (!inTransit && input.innocent && !run.innocenceHeld) s = activateInnocence(s);
  s.innocenceHeld = input.innocent;
  if (s.status !== "playing") return s;
  const len = inTransit ? 0 : Math.hypot(input.x, input.y);
  const dashOnly = !inTransit && s.dash > 0 && len === 0 && !input.innocent;
  s.innocent = s.innocenceTime > 0 && !s.hidden && len === 0 && !input.collect;
  s.moving = (len > 0 || dashOnly) && !s.hidden && !s.innocent;
  if (s.moving) {
    const dx = dashOnly ? s.facing : input.x / Math.max(1, len),
      dy = dashOnly ? 0 : input.y / Math.max(1, len);
    const speed = s.dash > 0 ? 450 : 145;
    const target = {
      x: clamp(s.player.x + dx * speed * dt, 95, 905),
      y: clamp(s.player.y + dy * speed * dt, 380, 548),
    };
    const blocks = obstacles(s.level, s.area);
    if (!blocks.some((r) => inside({ x: target.x, y: s.player.y }, r, 13)))
      s.player.x = target.x;
    if (!blocks.some((r) => inside({ x: s.player.x, y: target.y }, r, 13)))
      s.player.y = target.y;
    const travelled = dist(s.player, run.player);
    s.moving = travelled > 0.01;
    s.walkDistance = run.walkDistance + travelled;
    if (s.moving && dx !== 0) s.facing = dx > 0 ? 1 : -1;
  }
  if (!inTransit && !s.moving && !s.hidden && !s.innocent && input.collect && s.energy > 0) {
    const item = nearestItem(s);
    if (item) {
      const workTime = Math.min(dt, s.energy / 5);
      s.working = true;
      s.currentItem = item.id;
      s.energy -= workTime * 5;
      s.work[item.id] = Math.min(
        item.seconds,
        (s.work[item.id] ?? 0) + workTime,
      );
      if (s.work[item.id] >= item.seconds - 1e-6) {
        s.collected.push(item.id);
        s.event =
          item.kind === "croissant"
            ? "THE CROISSANT. Our finest hour."
            : `${item.kind === "cushion" ? "A softer life, one cushion at a time." : "Into the pouch. Nobody saw a thing."}`;
        s.eventUntil = s.elapsed + 2.5;
      }
    }
  }
  if (!s.working && !s.moving) s.energy = clamp(s.energy + 5 * dt, 0, 100);
  s.energy = clamp(s.energy, 0, 100);
  const seen = !inTransit && patrols(s).some((n) => visibleTo(s, n));
  s.exposure = seen ? s.exposure + dt : 0;
  if (s.remaining <= 0 || s.exposure >= 3) {
    s.status = "evicted";
    s.reason = s.remaining <= 0 ? "timeout" : "caught";
    s.working = false;
    s.moving = false;
    s.innocent = false;
  } else if (s.collected.length === getLevel(s.level).items.length) {
    s.status = "success";
    s.working = false;
    s.moving = false;
  }
  return s;
}
export const HIDE_SPOTS = [
  { x: 120, y: 445 },
  { x: 875, y: 450 },
];
export function hideOrDodge(s: Run): Run {
  if (s.status !== "playing") return s;
  if (s.hidden)
    return {
      ...s,
      hidden: false,
      event: "Back to extremely important business.",
      eventUntil: s.elapsed + 2,
    };
  if (HIDE_SPOTS.some((p) => dist(p, s.player) < 90))
    return {
      ...s,
      hidden: true,
      exposure: 0,
      working: false,
      innocent: false,
      moving: false,
      event: "Invisible. Probably.",
      eventUntil: s.elapsed + 2,
    };
  if (s.energy >= 20) return { ...s, energy: s.energy - 20, dash: 0.28 };
  return {
    ...s,
    event: "Need a breather before another dodge.",
    eventUntil: s.elapsed + 2,
  };
}
export function changeArea(s: Run, area: AreaId, arrival?: Point): Run {
  if (s.status !== "playing" || !getLevel(s.level).areas.includes(area)) return s;
  return {
    ...s,
    area,
    player: arrival ?? { x: 180, y: 505 },
    dash: 0,
    hidden: false,
    innocent: false,
    moving: false,
    working: false,
    currentItem: null,
    exposure: 0,
    event:
      area === "outside"
        ? "Fresh air. No witnesses."
        : getAreaName(s.level, area),
    eventUntil: s.elapsed + 2.5,
  };
}
export function eatFood(s: Run, id: string): Run {
  if (s.status !== "playing") return s;
  const item = getLevel(s.level).items.find((i) => i.id === id);
  if (
    !item ||
    !s.collected.includes(id) ||
    s.eaten.includes(id) ||
    !EDIBLE.includes(item.kind)
  )
    return s;
  return {
    ...s,
    energy: clamp(s.energy + 30, 0, 100),
    eaten: [...s.eaten, id],
  };
}
export type Progress = {
  version: 1;
  completed: LevelId[];
  best: Partial<Record<LevelId, number>>;
};
export const EMPTY_PROGRESS: Progress = { version: 1, completed: [], best: {} };
export function award(progress: Progress, run: Run): Progress {
  if (run.status !== "success") return progress;
  return {
    version: 1,
    completed: progress.completed.includes(run.level)
      ? [...progress.completed]
      : [...progress.completed, run.level],
    best: {
      ...progress.best,
      [run.level]: Math.max(
        progress.best[run.level] ?? 0,
        Math.floor(run.remaining),
      ),
    },
  };
}
export function parseProgress(raw: string | null): Progress {
  if (raw === null) return { ...EMPTY_PROGRESS, completed: [], best: {} };
  const p = JSON.parse(raw);
  if (
    p.version !== 1 ||
    !Array.isArray(p.completed) ||
    typeof p.best !== "object" ||
    p.best === null
  )
    throw Error("Unreadable save");
  const ids = ["dorm", "library", "dining"];
  if (
    p.completed.some(
      (id: unknown) => typeof id !== "string" || !ids.includes(id),
    )
  )
    throw Error("Unreadable save");
  const best: Progress["best"] = {};
  for (const id of ids as LevelId[])
    if (p.best[id] !== undefined) {
      if (
        typeof p.best[id] !== "number" ||
        !Number.isFinite(p.best[id]) ||
        p.best[id] < 0
      )
        throw Error("Unreadable record");
      best[id] = p.best[id];
    }
  return {
    version: 1,
    completed: [...new Set(p.completed)] as LevelId[],
    best,
  };
}
