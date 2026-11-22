import React from "react";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import type { ItemKind } from "@/game/levels";
import PropArt from "./Props";
export function ItemArt({kind,color="#e8b7bf"}:{kind:ItemKind;color?:string}) {
  const name=kind==="cushion"?(color==="#e9ce8c"?"cushion-gold":color==="#a0b8a2"?"cushion-sage":"cushion-rose"):kind;
  return <PropArt name={name}/>;
}
export function Icon({
  name,
  size = 22,
  color = "#e9e5d9",
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "pause" ? (
        <>
          <Path d="M8 5 v14 M16 5 v14" strokeWidth="3" />
        </>
      ) : name === "bag" ? (
        <>
          <Path d="M5 8 L3 21 H21 L19 8 Z M8 8 V6 a4 4 0 0 1 8 0 v2" />
        </>
      ) : name === "arrow" ? (
        <Path d="M4 12 H20 M14 6 l6 6 l-6 6" />
      ) : name === "home" ? (
        <>
          <Path d="M3 11 L12 3 L21 11 M6 10 V21 H18 V10 M10 21 V15 H14 V21" />
        </>
      ) : name === "lock" ? (
        <>
          <Rect x="5" y="10" width="14" height="11" rx="3" />
          <Path d="M8 10 V7 a4 4 0 0 1 8 0 v3" />
          <Circle cx="12" cy="15" r="1" />
        </>
      ) : name === "check" ? (
        <Path d="M5 12 l4 4 l10 -10" />
      ) : name === "eye" ? (
        <>
          <Path d="M2 12 Q12 -2 22 12 Q12 26 2 12" />
          <Circle cx="12" cy="12" r="3" />
        </>
      ) : name === "close" ? (
        <Path d="M6 6 l12 12 M18 6 L6 18" />
      ) : name === "sparkle" ? (
        <Path d="M12 2 L15 9 L22 12 L15 15 L12 22 L9 15 L2 12 L9 9 Z" />
      ) : name === "hide" ? (
        <>
          <Path d="M4 4 l16 16 M3 12 Q7 6 11 6 M21 12 Q17 18 13 18" />
          <Path d="M8 14 a5 5 0 0 1 6 -6" />
        </>
      ) : name === "energy" ? (
        <Path d="M13 2 L5 14 H11 L10 22 L19 9 H13 Z" />
      ) : name === "stairs" ? (
        <Path d="M3 21 v-5 h6 v-6 h6 v-6 h6" />
      ) : name === "hand" ? (
        <Path d="M8 12 V6 a1 1 0 0 1 2 0 v5 V3 a1 1 0 0 1 2 0 v8 V5 a1 1 0 0 1 2 0 v7 V8 a1 1 0 0 1 2 0 v9 q0 5 -5 5 h-1 q-3 0 -5 -4 l-3 -4 q-1 -3 2 -2 l4 3" />
      ) : (
        <Circle cx="12" cy="12" r="8" />
      )}
    </Svg>
  );
}
