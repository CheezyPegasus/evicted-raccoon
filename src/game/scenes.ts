import type { AreaId, Point } from "./levels";
import type { Run } from "./engine";
import type { Viewport } from "./camera";

export const SCENE_SECONDS = 0.2;
export const ROOM_ORIGINS: Record<AreaId, Point> = {
  outside: {x:-1120,y:0}, floor1:{x:0,y:0}, floor2:{x:1120,y:0},
  floor3:{x:2240,y:0},floor4:{x:3360,y:0},floor5:{x:4480,y:0},floor6:{x:5600,y:0},
};
export type SceneChange = { previous: Run; startedAt: number };
export const sceneProgress = (startedAt: number, now: number) =>
  Math.max(0, Math.min(1, (now - startedAt) / SCENE_SECONDS));
export const easeScene = (t: number) => t * t * (3 - 2 * t);

// The camera is a function of the viewport and room, never of footsteps or time.
export function stageFrame(viewport: Viewport, area: AreaId, change?: SceneChange | null, now = 0) {
  const destination = ROOM_ORIGINS[area];
  const from = change ? ROOM_ORIGINS[change.previous.area] : destination;
  const t = change ? easeScene(sceneProgress(change.startedAt, now)) : 1;
  const width = Math.max(1120, Math.min(2200, 700 * viewport.width / viewport.height));
  const height = Math.max(700, width * viewport.height / viewport.width);
  return {
    x: from.x + (destination.x - from.x) * t + 500 - width / 2,
    y: from.y + (destination.y - from.y) * t + 270 - height / 2,
    width, height,
  };
}

// Occluders reveal the character by distance. No oscillating opacity at rest.
export function wallOpacity(playerX: number, side: "left" | "right") {
  const distance = side === "left" ? playerX : 1000 - playerX;
  const t = Math.max(0, Math.min(1, (distance - 55) / 145));
  return 0.16 + 0.84 * easeScene(t);
}
