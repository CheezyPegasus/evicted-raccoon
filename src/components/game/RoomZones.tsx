import React from "react";
import { G, Path, Rect, Text, Ellipse, Line } from "react-native-svg";
import type { AreaId, LevelId } from "@/game/levels";
import { RoomFloor, RoomClutter } from "./RoomDetails";
import PropArt from "./Props";
import { display, sans } from "./theme";

const ink="#554b4b";
function StudyDesk({x,y,width=165}:{x:number;y:number;width?:number}){
  return <G transform={`translate(${x},${y})`} stroke={ink} strokeWidth={3}>
    <Ellipse cy={68} rx={width*.5} ry={10} fill="#5d5444" opacity=".15" stroke="none"/>
    <Path d={`M${-width/2} 0 H${width/2} L${width/2+14} 23 H${-width/2-14}Z`} fill="#b29a74"/>
    <Path d={`M${-width/2-14} 23 H${width/2+14} V32 H${-width/2-14}Z`} fill="#8e785c"/>
    <Path d={`M${-width/2} 32 v42 M${width/2} 32 v42`} strokeWidth={7}/>
    <Path d={`M${-width/2} 0 V-28 H${width/2} V0`} fill="#c7b58e"/>
  </G>;
}
function Bookcase({x,width=160}:{x:number;width?:number}){
  return <G transform={`translate(${x},85)`} stroke={ink} strokeWidth={3}>
    <Rect width={width} height={260} fill="#877c63"/>
    {[60,120,180,240].map((y,i)=><G key={y}>
      <Path d={`M4 ${y} H${width-4}`} stroke="#5f5c4b" strokeWidth={6}/>
      {Array.from({length:Math.floor(width/16)-1},(_,j)=><Rect key={j} x={9+j*16} y={y-45-j%3*3} width={12} height={42+j%3*3} fill={["#879c97","#a3756c","#d0bb84","#9b8aa1"][(i+j)%4]} strokeWidth={1}/>)}
    </G>)}
  </G>;
}
export function RoomZone({level,area}:{level:LevelId;area:AreaId}){
  const library=level==="library",dorm=level==="dorm",bakery=area==="floor6";
  return <G>
    <Rect width={1000} height={600} fill={library?"#cbd0c7":"#e6e2d5"}/>
    <Rect y={357} width={1000} height={243} fill={dorm?"#c7a684":library?"#92928b":"#c7bca9"}/>
    <RoomFloor level={level}/>
    <Path d="M0 357 H1000" stroke="#756e62" strokeWidth={6}/>
    <Path d="M60 52 H940" stroke="#bbb6a6" strokeWidth={3}/>
    {library?<>
      {[95,310,525,740].map(x=><Bookcase key={x} x={x} width={160}/>)}
      <StudyDesk x={330} y={342} width={210}/>
      <StudyDesk x={710} y={342} width={210}/>
      <Text x={500} y={34} fontFamily={sans} fontSize={20} textAnchor="middle" fill="#677264">READING STACKS · QUIET PLEASE</Text>
    </>:dorm?<>
      <Bookcase x={100} width={140}/>
      <Rect x={342} y={85} width={360} height={205} fill="#8fa6a4" stroke={ink} strokeWidth={4}/>
      <Path d="M354 100 H690 L354 275Z" fill="#b9ceca"/>
      <Path d="M522 86 V292 M343 188 H702" stroke="#dedbca" strokeWidth={8}/>
      <StudyDesk x={395} y={327} width={205}/>
      <StudyDesk x={740} y={327} width={205}/>
      <Rect x={783} y={102} width={119} height={110} fill="#d6ceba" stroke="#887c60" strokeWidth={6}/>
      <Path d="M802 127 h82 M802 145 h63 M802 163 h74 M802 181 h40" stroke="#9f9b89" strokeWidth={3}/>
      <Text x={76} y={34} fontFamily={display} fontSize={25} fill="#596a5b">A little room to think.</Text>
    </>:bakery?<>
      <Path d="M160 85 H850 V205 H160Z" fill="#aa7b60" stroke={ink} strokeWidth={4}/>
      <Text x={505} y={136} fontFamily={display} fontSize={42} textAnchor="middle" fill="#f1dfb7">The bakery</Text>
      <Text x={505} y={170} fontFamily={sans} fontStyle="italic" fontSize={20} textAnchor="middle" fill="#e2cba4">One perfect croissant.</Text>
      <Path d="M190 310 H850 V361 H190Z" fill="#a77c5b" stroke={ink} strokeWidth={3}/>
      <Path d="M180 254 H861 V311 H180Z" fill="#c5dad2" fillOpacity=".6" stroke="#6f8179" strokeWidth={4}/>
      <Path d="M180 254 L215 224 H830 L861 254Z" fill="#e7e8d7" stroke="#6f8179" strokeWidth={3}/>
      {[265,440,625,780].map((x,i)=><G key={x} transform={`translate(${x},285)`}><PropArt name={i%2?"croissant":"fruit"} size={78}/></G>)}
      <Path d="M218 260 V306 M414 260 V306 M608 260 V306 M804 260 V306" stroke="#85988c" strokeWidth={3}/>
    </>:<>
      {[95,378,660].map(x=><G key={x}>
        <Rect x={x} y={85} width={220} height={245} fill="#aac0bf" stroke="#a0957f" strokeWidth={8}/>
        <Path d={`M${x+5} 92 H${x+210} L${x+5} 315Z`} fill="#cfdbd1"/>
        <Path d={`M${x+110} 85 V330 M${x} 203 H${x+220}`} stroke="#ede8d6" strokeWidth={7}/>
      </G>)}
      <StudyDesk x={290} y={335} width={215}/>
      <StudyDesk x={700} y={335} width={215}/>
      <Text x={500} y={35} fontFamily={sans} fontSize={20} textAnchor="middle" fill="#887862">SCHATZ · FAR DINING ROOM</Text>
    </>}
    {[285,705].map(x=><G key={x}>
      <Line x1={x} y1={0} x2={x} y2={56} stroke={ink} strokeWidth={2}/>
      <Ellipse cx={x} cy={64} rx={45} ry={12} fill="#eee9d2" stroke="#758074" strokeWidth={3}/>
    </G>)}
    <RoomClutter level={level} upstairs/>
    {(level==="dining"?[110]:[110,880]).map(x=><G key={x} transform={`translate(${x},415)`} stroke={ink} strokeWidth={3}>
      <Rect x={-32} y={-30} width={64} height={61} rx={7} fill="#9eaf97"/>
      <Path d="M-35 -17 H35" stroke="#c5c7b4" strokeWidth={6}/>
    </G>)}
  </G>;
}
