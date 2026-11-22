import React from "react";
import Svg, { G, Image as SvgImage, Path } from "react-native-svg";
import { raccoonFrame, RACCOON_FRAMES } from "@/game/raccoonFrames";
import type { Mood, RaccoonFrame } from "@/game/raccoonFrames";
export type { Mood } from "@/game/raccoonFrames";

type Props = {
  size?: number;
  mood?: Mood;
  time?: number;
  facing?: 1 | -1;
  croissant?: boolean;
  standalone?: boolean;
  working?: boolean;
  moving?: boolean;
  distance?: number;
};

// Static requires let Metro bundle every approved frame for offline use.
const SPRITES: Record<RaccoonFrame, number> = {
  idle: require("../../../assets/game/raccoon/idle.png"),
  "walk-a": require("../../../assets/game/raccoon/walk-a.png"),
  "walk-b": require("../../../assets/game/raccoon/walk-b.png"),
  "work-a": require("../../../assets/game/raccoon/work-a.png"),
  "work-b": require("../../../assets/game/raccoon/work-b.png"),
  hidden: require("../../../assets/game/raccoon/hidden.png"),
  innocent: require("../../../assets/game/raccoon/innocent.png"),
  panic: require("../../../assets/game/raccoon/panic.png"),
  dash: require("../../../assets/game/raccoon/dash.png"),
  caught: require("../../../assets/game/raccoon/caught.png"),
  success: require("../../../assets/game/raccoon/success.png"),
  sleep: require("../../../assets/game/raccoon/sleep.png"),
};

// Every padded 512px frame has its foot baseline at y=480.
export const RACCOON_ANCHOR = { x: 125, y: 20 + (480 / 512) * 250 };
export const RACCOON_WORLD_SCALE = 0.78;

export function RaccoonDrawing({
  mood = "idle", time = 0, facing = 1, croissant = false,
  working = false, moving = false, distance = 0,
}: Props) {
  const frame = raccoonFrame({ mood, time, working, moving, croissant, distance });
  const walking = frame.startsWith("walk") || (mood === "panic" && moving);
  const bounce = walking ? Math.abs(Math.sin(distance * Math.PI / 22)) * .9
    : mood === "success" ? Math.max(0, Math.sin(time * 7)) * 4
    : 0;
  const tilt = mood === "caught" ? Math.sin(time * 5) * 1.2 : 0;
  const breathe = mood === "sleep" ? 1 + Math.sin(time * 1.8) * 0.008 : 1;
  return (
    <G
      opacity={mood === "hidden" ? 0.86 : 1}
      transform={`translate(125,${RACCOON_ANCHOR.y - bounce}) scale(${facing},${breathe}) rotate(${tilt}) translate(-125,${-RACCOON_ANCHOR.y})`}
    >
      {/* Keep image nodes mounted: switching frames only changes opacity. */}
      {RACCOON_FRAMES.map((name) => (
        <SvgImage
          key={name}
          href={SPRITES[name]}
          x={0}
          y={20}
          width={250}
          height={250}
          preserveAspectRatio="xMidYMid meet"
          opacity={name === frame ? 1 : 0}
        />
      ))}
      {mood === "panic" && working && [0, 1].map((i) => (
        <Path
          key={i}
          d="M0 0 Q-7 10 -4 15 Q0 20 5 14 Q8 10 0 0"
          fill="#8ac5dc"
          stroke="#557383"
          strokeWidth="1.5"
          transform={`translate(${203 + i * 12},${95 + ((time * 35 + i * 17) % 30)}) rotate(18)`}
        />
      ))}
    </G>
  );
}
export default function Raccoon({ size = 180, ...props }: Props) {
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 250 275">
      <RaccoonDrawing {...props} />
    </Svg>
  );
}
