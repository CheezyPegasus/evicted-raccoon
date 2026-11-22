export type Mood =
  | "idle"
  | "walk"
  | "work"
  | "innocent"
  | "panic"
  | "hidden"
  | "dash"
  | "caught"
  | "success"
  | "sleep";

export const RACCOON_FRAMES = [
  "idle", "walk-a", "walk-b", "work-a", "work-b", "hidden",
  "innocent", "panic", "dash", "caught", "success", "sleep",
] as const;
export type RaccoonFrame = (typeof RACCOON_FRAMES)[number];

export function raccoonFrame({
  mood = "idle", time = 0, working = false, moving = false, croissant = false, distance = 0,
}: {
  mood?: Mood;
  time?: number;
  working?: boolean;
  moving?: boolean;
  croissant?: boolean;
  distance?: number;
}): RaccoonFrame {
  if (mood === "caught") return "caught";
  if (mood === "sleep" || croissant) return "sleep";
  if (["hidden", "innocent", "dash", "success"].includes(mood))
    return mood as "hidden" | "innocent" | "dash" | "success";
  if (mood === "work" || working)
    return Math.floor(time * 6) % 2 === 0 ? "work-a" : "work-b";
  if (moving)
    return Math.floor(distance / 22) % 2 === 0 ? "walk-a" : "walk-b";
  if (mood === "panic") return "panic";
  return "idle";
}
