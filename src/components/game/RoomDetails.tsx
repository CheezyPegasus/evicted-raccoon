import React from "react";
import { G, Path, Rect, Ellipse, Defs, LinearGradient, Stop } from "react-native-svg";
import type { LevelId } from "@/game/levels";
import PropArt from "./Props";
import type { PropName } from "./Props";

export function RoomFloor({level}:{level:LevelId}){
  return <G>
    <Defs><LinearGradient id={`floor-depth-${level}`} x1="0" y1="355" x2="0" y2="600" gradientUnits="userSpaceOnUse"><Stop offset="0" stopColor="#4b3c30" stopOpacity=".26"/><Stop offset=".5" stopColor="#6d5a48" stopOpacity=".06"/><Stop offset="1" stopColor="#fff4ce" stopOpacity=".04"/></LinearGradient></Defs>
    {level==="dining"&&<Rect y="357" width="1000" height="243" fill="#c7bca9"/>}
    {level!=="dorm"&&[-150,70,290,510,730,950,1170].map(x=><Path key={x} d={`M${500+(x-500)*.65} 357 L${x} 600`} stroke="#8a8173" strokeWidth="1.4" opacity=".35"/>)}
    {level==="dining"&&[375,410,455,510,575].map(y=><Path key={y} d={`M0 ${y} H1000`} stroke="#eee4d0" strokeWidth="3" opacity=".6"/>)}
    <Rect y="357" width="1000" height="243" fill={`url(#floor-depth-${level})`}/>
    <Path d="M0 350 H1000 V361 H0Z" fill="#695b4a" opacity=".2"/>
    <Path d="M0 350 H1000" stroke="#f6eedf" strokeWidth="3" opacity=".6"/>
    {level==="dorm"&&<G>
      <Path d="M165 425 L655 425 L776 564 L88 564Z" fill="#866d72" opacity=".56" stroke="#d1b69b" strokeWidth="5"/>
      <Path d="M175 435 L648 435 L752 552 H111Z" fill="none" stroke="#d4b8a2" strokeWidth="2" opacity=".7"/>
      {Array.from({length:15},(_,i)=><Path key={i} d={`M${178+i*32} 443 l-10 99`} stroke="#c8a48d" strokeWidth="1" opacity=".2"/>)}
      {[448,472,499,530].map(y=><Path key={y} d={`M135 ${y} H723`} stroke="#c6a68f" strokeWidth="1" opacity=".24"/>)}
    </G>}
    <Path d="M0 80 L26 95 V354 L0 390Z M1000 80 L974 95 V354 L1000 390Z" fill="#665d50" opacity=".08"/>
  </G>;
}
function Detail({name,x,y,size=55,angle=0}:{name:PropName;x:number;y:number;size?:number;angle?:number}){
  return <G transform={`translate(${x},${y}) rotate(${angle})`}>
    <Ellipse cy={size*.28} rx={size*.37} ry={size*.09} fill="#574732" opacity=".2"/>
    <PropArt name={name} size={size}/>
  </G>;
}
export function RoomClutter({level,upstairs}:{level:LevelId;upstairs:boolean}){
  return <G>
    {level==="dorm"?<>
      <Detail name="newspaper" x={498} y={359} size={56} angle={-8}/>
      <Detail name="books" x={158} y={350} size={44}/>
      <G transform="translate(792,174)">
        <Rect width="111" height="77" rx="3" fill="#a58660" stroke="#655240" strokeWidth="3"/>
        <Rect x="5" y="5" width="101" height="67" fill="#bd9f75"/>
        {[0,1,2,3].map(i=><G key={i} transform={`translate(${10+(i%2)*48},${9+Math.floor(i/2)*31}) rotate(${i%2?4:-4})`}><Rect width="39" height="26" fill={["#ece3cc","#b7c3b1","#c9afb8","#d6be83"][i]}/><Path d="M6 8 h26 M6 13 h20 M6 18 h24" stroke="#7c7565" strokeWidth="1.5" opacity=".6"/></G>)}
      </G>
    </>:level==="library"?<>
      <Detail name="books" x={495} y={349} size={62}/>
      <Detail name="paper" x={700} y={333} size={43}/>
      <Detail name="newspaper" x={102} y={345} size={48} angle={5}/>
      <Path d="M578 355 Q600 380 620 354" fill="none" stroke="#665f53" strokeWidth="3"/>
      <Rect x="605" y="349" width="25" height="8" rx="2" fill="#655f54"/>
    </>:<>
      <Detail name="newspaper" x={95} y={347} size={45}/>
      <Detail name="cardboard" x={938} y={347} size={55}/>
      <G stroke="#655447" strokeWidth={2.5}><Rect x={834} y={362} width={91} height={68} fill="#aa8d6b"/><Rect x={824} y={350} width={112} height={15} rx={3} fill="#d9d4bf"/><Path d="M847 377 h64 M847 403 h64" stroke="#826b53"/><Ellipse cx={870} cy={345} rx={25} ry={7} fill="#eeead9"/><Ellipse cx={870} cy={341} rx={24} ry={6} fill="#eee9d7"/></G>
      <Path d="M0 330 H1000" stroke="#f1ead9" strokeWidth="4" opacity=".5"/>
    </>}
    <Detail name="discarded-box" x={upstairs?70:920} y={491} size={78} angle={upstairs?8:-7}/>
    <Detail name="paper-ball" x={140} y={478} size={27}/>
    <Detail name="newspaper" x={upstairs?745:840} y={549} size={52} angle={-12}/>
    <Detail name="litter" x={570} y={566} size={38} angle={14}/>
    <Detail name="paper-ball" x={930} y={570} size={21}/>
  </G>;
}
