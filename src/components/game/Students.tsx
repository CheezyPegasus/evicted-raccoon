import { sans } from "./theme";
import React from "react";
import { G, Image as SvgImage, Ellipse, Circle, Text } from "react-native-svg";
import { personVisual } from "@/game/crowd";
import type { Patrol } from "@/game/engine";
const frames: Record<string, number[]> = {
  "student-0": [require("../../../assets/game/students/0-walk-a.png"), require("../../../assets/game/students/0-walk-b.png"), require("../../../assets/game/students/0-study.png"), require("../../../assets/game/students/0-social.png")],
  "student-1": [require("../../../assets/game/students/1-walk-a.png"), require("../../../assets/game/students/1-walk-b.png"), require("../../../assets/game/students/1-study.png"), require("../../../assets/game/students/1-social.png")],
  "student-3": [require("../../../assets/game/students/3-walk-a.png"), require("../../../assets/game/students/3-walk-b.png"), require("../../../assets/game/students/3-study.png"), require("../../../assets/game/students/3-social.png")],
  "student-4": [require("../../../assets/game/students/4-walk-a.png"), require("../../../assets/game/students/4-walk-b.png"), require("../../../assets/game/students/4-study.png"), require("../../../assets/game/students/4-social.png")],
  "student-5": [require("../../../assets/game/students/5-walk-a.png"), require("../../../assets/game/students/5-walk-b.png"), require("../../../assets/game/students/5-study.png"), require("../../../assets/game/students/5-social.png")],
  "student-6": [require("../../../assets/game/students/6-walk-a.png"), require("../../../assets/game/students/6-walk-b.png"), require("../../../assets/game/students/6-study.png"), require("../../../assets/game/students/6-social.png")],
  "student-7": [require("../../../assets/game/students/7-walk-a.png"), require("../../../assets/game/students/7-walk-b.png"), require("../../../assets/game/students/7-study.png"), require("../../../assets/game/students/7-social.png")],
  "student-8": [require("../../../assets/game/students/8-walk-a.png"), require("../../../assets/game/students/8-walk-b.png"), require("../../../assets/game/students/8-study.png"), require("../../../assets/game/students/8-social.png")],
  "dining-6": [require("../../../assets/game/dining/6-eat.png"), require("../../../assets/game/dining/6-serve.png")],
  "dining-1": [require("../../../assets/game/dining/1-eat.png"), require("../../../assets/game/dining/1-serve.png")],
  "dining-3": [require("../../../assets/game/dining/3-eat.png"), require("../../../assets/game/dining/3-serve.png")],
  "dining-4": [require("../../../assets/game/dining/4-eat.png"), require("../../../assets/game/dining/4-serve.png")],
  "dining-7": [require("../../../assets/game/dining/7-eat.png"), require("../../../assets/game/dining/7-serve.png")],
  "dining-0": [require("../../../assets/game/dining/0-eat.png"), require("../../../assets/game/dining/0-serve.png")],
  "dining-5": [require("../../../assets/game/dining/5-eat.png"), require("../../../assets/game/dining/5-serve.png")],
  "librarian-0": [require("../../../assets/game/staff/librarian-0-walk-a.png"), require("../../../assets/game/staff/librarian-0-walk-b.png"), require("../../../assets/game/staff/librarian-0-work.png"), require("../../../assets/game/staff/librarian-0-watch.png")],
  "librarian-1": [require("../../../assets/game/staff/librarian-1-walk-a.png"), require("../../../assets/game/staff/librarian-1-walk-b.png"), require("../../../assets/game/staff/librarian-1-work.png"), require("../../../assets/game/staff/librarian-1-watch.png")],
  "chef-0": [require("../../../assets/game/staff/chef-0-walk-a.png"), require("../../../assets/game/staff/chef-0-walk-b.png"), require("../../../assets/game/staff/chef-0-work.png"), require("../../../assets/game/staff/chef-0-watch.png")],
  "chef-1": [require("../../../assets/game/staff/chef-1-walk-a.png"), require("../../../assets/game/staff/chef-1-walk-b.png"), require("../../../assets/game/staff/chef-1-work.png"), require("../../../assets/game/staff/chef-1-watch.png")],
  "chef-2": [require("../../../assets/game/staff/chef-2-walk-a.png"), require("../../../assets/game/staff/chef-2-walk-b.png"), require("../../../assets/game/staff/chef-2-work.png"), require("../../../assets/game/staff/chef-2-watch.png")],
  "chef-3": [require("../../../assets/game/staff/chef-3-walk-a.png"), require("../../../assets/game/staff/chef-3-walk-b.png"), require("../../../assets/game/staff/chef-3-work.png"), require("../../../assets/game/staff/chef-3-watch.png")],
  "chef-4": [require("../../../assets/game/staff/chef-4-walk-a.png"), require("../../../assets/game/staff/chef-4-walk-b.png"), require("../../../assets/game/staff/chef-4-work.png"), require("../../../assets/game/staff/chef-4-watch.png")],
  "chef-5": [require("../../../assets/game/staff/chef-5-walk-a.png"), require("../../../assets/game/staff/chef-5-walk-b.png"), require("../../../assets/game/staff/chef-5-work.png"), require("../../../assets/game/staff/chef-5-watch.png")],
};
export default function Student({p,alarm,fade=false}:{p:Patrol;alarm:boolean;fade?:boolean}) {
  const activity=p.activity??"watch",role=p.role??"student";
  const {key,frame,bounce}=personVisual(p);
  const images=frames[key]??frames["student-0"];
  const scale=role==="chef" ? 0.88 : 0.96;
  const badge=role==="chef"?`C${(p.look??0)+1}`:role==="librarian"?`L${(p.look??0)+1}`:p.id+1;
  return <G opacity={fade ? 0.58 : 1} transform={`translate(${p.x},${p.y})`} accessible accessibilityLabel={`${role} ${badge}, ${activity}`}>
    <Ellipse cy={4} rx={activity==="eat"||activity==="study"?38:26} ry={8} fill="#4f4238" opacity={.18}/>
    <G transform={`translate(0,${-bounce}) scale(${p.direction},1) translate(${-125*scale},${-254.375*scale}) scale(${scale})`}>
      {images.map((source,i)=><SvgImage key={i} href={source} x={0} y={20} width={250} height={250} opacity={i===frame?1:0} preserveAspectRatio="xMidYMid meet"/>)}
    </G>
    <G transform={`translate(0,${role==="chef"?-174:-189})`}>
      <Circle r={11} fill={alarm?"#b86c55":role==="student"?"#f3ead7":"#dfc797"} stroke={alarm?"#f4cfb3":"#8a8170"} strokeWidth={1.4}/>
      <Text y={4} textAnchor="middle" fontFamily={sans} fontSize={10} fontWeight="700" fill={alarm?"#fff7e6":"#584c3e"}>{alarm?"!":badge}</Text>
    </G>
  </G>;
}
