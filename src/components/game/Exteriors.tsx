import React from "react";
import { G, Path, Rect, Text, Defs, Pattern, Circle } from "react-native-svg";
import type { LevelId } from "@/game/levels";
import { display, sans } from "./theme";
import PropArt from "./Props";

const ink="#3b4140";
function Glazing({x,y,w,h}:{x:number;y:number;w:number;h:number}) {
  return <G>
    <Rect x={x} y={y} width={w} height={h} fill="#3a525b" stroke={ink} strokeWidth={3}/>
    <Path d={`M${x+5} ${y+5} H${x+w-5} L${x+5} ${y+h-7}Z`} fill="#819b9e" opacity=".36"/>
    <Path d={`M${x+w/2} ${y} V${y+h} M${x} ${y+h*.58} H${x+w}`} stroke="#b0b9ad" strokeWidth={3}/>
  </G>;
}
function Entry({label}:{label:string}) {
  return <G>
    <Path d="M764 231 H967 V420 H764Z" fill="#303e40"/>
    <Path d="M764 231 L785 251 V408 L764 420Z M967 231 L944 251 V408 L967 420Z" fill="#6f766e"/>
    <Glazing x={789} y={259} w={148} h={151}/>
    <Path d="M858 327 V362 M869 327 V362" stroke="#ddc7a0" strokeWidth={4}/>
    <Path d="M752 419 H974 L987 434 H739Z M739 434 H987 L998 449 H726Z" fill="#a6a596" stroke={ink} strokeWidth={2}/>
    <Rect x={769} y={201} width={193} height={26} fill="#e1d3b5" stroke={ink} strokeWidth={2}/>
    <Text x={865} y={220} textAnchor="middle" fontFamily={sans} fontSize={17} fontWeight="700" fill="#3b4943">{label}</Text>
  </G>;
}
export function Exterior({level}:{level:LevelId}) {
  const library=level==="library", dorm=level==="dorm";
  return <G>
    <Defs>
      <Pattern id={`brick-${level}`} width={80} height={30} patternUnits="userSpaceOnUse">
        <Rect width={80} height={30} fill={dorm?"#946959":"#a77b60"}/>
        <Path d="M0 0 H80 M0 15 H80 M40 0 V15 M0 15 V30 M80 15 V30" stroke="#c29b7a" strokeWidth={1.4} opacity=".65"/>
      </Pattern>
    </Defs>
    <Rect width={1000} height={600} fill="#7c9496"/>
    <Path d="M0 75 H1000 V0 H0Z" fill="#a8b7aa"/>
    <Path d="M0 405 H1000 V600 H0Z" fill="#a0a08c"/>
    <Path d="M0 410 H1000 L1000 438 H0Z" fill="#686f62"/>
    {[461,516,582].map(y=><Path key={y} d={`M0 ${y} H1000`} stroke="#6e786c" strokeWidth={2}/>)}
    {[70,290,510,730,950].map(x=><Path key={x} d={`M${x} 439 L${x-55} 600`} stroke="#7a8171" strokeWidth={2}/>)}
    {library ? <G stroke={ink} strokeLinejoin="round">
      {/* Heavy concrete piers, recessed glazing and terraced entry: Wean's massing. */}
      <Path d="M20 61 L60 21 H1000 V401 H20Z" fill="#aaa999" strokeWidth={3}/>
      <Path d="M20 61 L60 21 H1000 L978 61Z" fill="#d0c7ae" strokeWidth={3}/>
      <Path d="M20 61 H978 V401 H20Z" fill="#a7a99c" strokeWidth={3}/>
      {[94,169,245].map(y=><G key={y}>
        <Rect x={42} y={y} width={697} height={49} fill="#354951"/>
        {Array.from({length:9},(_,i)=><Glazing key={i} x={51+i*76} y={y+6} w={61} h={37}/>)}
        <Path d={`M39 ${y+52} H742 V${y+60} H39Z`} fill="#777e76" strokeWidth={1}/>
      </G>)}
      {[26,180,334,488,642,742,976].map(x=><G key={x}>
        <Path d={`M${x} 64 h22 V402 h-22Z`} fill="#c4c0ac" strokeWidth={2}/>
        <Path d={`M${x+22} 65 l9 10 V395 l-9 7Z`} fill="#747e75" strokeWidth={1}/>
      </G>)}
      <Path d="M20 315 H742 V399 H20Z" fill="#b2b09e" strokeWidth={2}/>
      {[90,230,370,510,650].map(x=><Path key={x} d={`M${x} 326 v55 m-36 -12 h74`} stroke="#8c9386" strokeWidth={1.5}/>)}
      <Entry label="WEAN HALL"/>
      <Path d="M767 70 H959 V183 H767Z" fill="#8e978b" strokeWidth={2}/>
      <Text x={862} y={122} textAnchor="middle" fill="#ded7bd" fontFamily={display} fontSize={24} stroke="none">Sorrells</Text>
      <Text x={862} y={147} textAnchor="middle" fill="#d5d1bd" fontFamily={sans} fontSize={16} stroke="none">Engineering & Science</Text>
    </G> : <G stroke={ink} strokeWidth={3}>
      <Path d="M20 77 L58 39 H1000 V409 H20Z" fill={`url(#brick-${level})`}/>
      <Path d="M20 77 H1000 M20 304 H744" stroke="#d5bda0" strokeWidth={15}/>
      {(dorm?[70,243,416,589]:[62,288,514]).map(x=><G key={x}>
        <Path d={`M${x-9} 111 h133 v187 h-133Z`} fill="#d6c5a8"/>
        <Glazing x={x} y={120} w={115} h={166}/>
        <Path d={`M${x-13} 298 h141`} stroke="#c6b79b" strokeWidth={9}/>
      </G>)}
      {!dorm&&<Path d="M20 77 H739 L693 35 H61Z" fill="#b8b8a1"/>}
      <Path d="M18 404 H744" stroke="#746a56" strokeWidth={12}/>
      <Entry label={dorm?"WEST WING":"COHON CENTER"}/>
      <Text x={80} y={365} fill="#eadbb9" fontFamily={display} fontSize={28} stroke="none">{dorm?"A place to land.":"Schatz Dining Room"}</Text>
    </G>}
    <G stroke={ink} strokeWidth={3}>
      <Path d="M202 415 H403 L416 436 H189Z" fill="#695f50"/>
      <Path d="M216 435 v34 M390 435 v34" strokeWidth={7}/>
      {[220,270,320,370].map(x=><Path key={x} d={`M${x} 417 l-11 18`} stroke="#b1a181" strokeWidth={3}/>)}
      <Path d="M11 419 H140 V430 H11Z M31 431 v43 M120 431 v43" fill="#b0afa0"/>
    </G>
    <G transform="translate(530,463)"><PropArt name="newspaper" size={64}/></G>
    <G transform="translate(677,493)"><PropArt name="paper-ball" size={35}/></G>
    <Circle cx={930} cy={54} r={15} fill="#e5d1a4" opacity=".55"/>
    <Text x={42} y={568} fontFamily={sans} fontStyle="italic" fontSize={17} fill="#414f49">Campus after hours. A suspiciously quiet evening.</Text>
  </G>;
}
