import React from "react";
import { G, Path, Rect, Text } from "react-native-svg";
import type { LevelId } from "@/game/levels";
import { wallOpacity } from "@/game/scenes";
import { sans, display } from "./theme";

const outline = "#3b3938";
export function RoomShell({ level, playerX = 500, active = false }: {
  level: LevelId; playerX?: number; active?: boolean;
}) {
  const wall = level === "library" ? "#9d9f95" : level === "dining" ? "#b78c71" : "#bdb29e";
  return <G pointerEvents="none" stroke={outline} strokeWidth={3} strokeLinejoin="round">
    <Path d="M-12 -20 L1012 -20 L1000 0 L0 0Z" fill="#d6c9ae" />
    <Path d="M0 0 L58 38 L58 354 L0 585Z" fill={wall} opacity={active ? wallOpacity(playerX,"left") : 1}/>
    <Path d="M1000 0 L942 38 L942 354 L1000 585Z" fill={wall} opacity={active ? wallOpacity(playerX,"right") : 1}/>
    <Path d="M0 0 L58 38 H942 L1000 0" fill="none" stroke="#f0e6ce" strokeWidth={6}/>
    <Path d="M58 38 V354 M942 38 V354" stroke="#675f51" opacity=".3"/>
    <Path d="M58 38 H942 V55 H75 V355 L58 370Z" fill="#2e3332" stroke="none" opacity=".12"/>
    <Path d="M58 354 H942 L977 389 H23Z" fill="#403d37" stroke="none" opacity=".08"/>
    <Path d="M0 585 H1000 L1012 610 H-12Z" fill="#756652" />
    <Path d="M0 585 H1000" stroke="#e1cda4" strokeWidth={6}/>
    <Path d="M-12 610 H1012" stroke="#242c2b" strokeWidth={7}/>
  </G>;
}

export function Circulation({hasNext}:{hasNext:boolean}) {
  return <G pointerEvents="none" stroke={outline} strokeWidth={2.5} strokeLinejoin="round">
    <Path d="M10 208 L60 241 V373 L10 521Z" fill="#535b54"/>
    <Path d="M18 232 L49 253 V373 L18 469Z" fill="#9ba998"/>
    <Path d="M23 249 L43 264 V361 L23 412Z" fill="#c6d1ba" opacity=".7"/>
    <Path d="M45 349 l-8 10" stroke="#dfc898" strokeWidth={4}/>
    <Path d="M10 521 L60 373 L77 381 L27 526Z" fill="#b4af93"/>
    {hasNext&&<G transform="translate(1000,0) scale(-1,1)">
      <Path d="M10 208 L60 241 V373 L10 521Z" fill="#48544c"/>
      <Path d="M18 232 L49 253 V373 L18 469Z" fill="#8d9e8d"/>
      <Path d="M23 249 L43 264 V361 L23 412Z" fill="#c6d1ba" opacity=".5"/>
      <Path d="M10 521 L60 373 L77 381 L27 526Z" fill="#b4af93"/>
    </G>}
  </G>;
}

export function Foreground({ playerX, playerY }: {playerX:number;playerY:number}) {
  const fade = playerY > 515 ? 0.18 : 0.85;
  return <G pointerEvents="none" stroke={outline} strokeWidth={3}>
    <Path d="M-12 -20 H0 V585 L-12 610Z" fill="#8a7c65" opacity={wallOpacity(playerX,"left")}/>
    <Path d="M1000 0 H1012 V610 L1000 585Z" fill="#8a7c65" opacity={wallOpacity(playerX,"right")}/>
    <Path d="M-12 582 H1012 V594 H-12Z" fill="#b5a080" opacity={fade}/>
  </G>;
}

export function RoomPlaque({ title, subtitle }: {title:string;subtitle:string}) {
  return <G pointerEvents="none" transform="translate(24,-57)">
    <Text fontFamily={display} fontSize={24} fill="#e1d1af">{title}</Text>
    <Text x={0} y={23} fontFamily={sans} fontSize={15} fill="#aeb6aa">{subtitle}</Text>
    <Path d="M0 33 H360 m-360 -3 v6 m360 -6 v6" stroke="#9b8a69" strokeWidth={1.4}/>
  </G>;
}

export function StageBackdrop() {
  return <G pointerEvents="none">
    <Rect x={-10000} y={-10000} width={20000} height={20000} fill="#233039"/>
    <Path d="M-1180 625 H1050 M-1180 634 H1050 M-30 -35 V615 M1030 -700 V615" stroke="#51605c" strokeWidth={2} opacity=".22"/>
  </G>;
}
