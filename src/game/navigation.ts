import { getLevel } from "./levels.ts";
import type { AreaId, LevelId, Point } from "./levels.ts";
import type { Input, Run } from "./engine.ts";

export type Portal = Point & {target:AreaId;label:string;id:string;direction:1|-1};
export const EDGE = {left:125,right:875,entrance:835};
export function portals(level:LevelId,area:AreaId):Portal[]{
  const areas=getLevel(level).areas,index=areas.indexOf(area);
  if(index<0)return [];
  const links:Portal[]=[];
  if(index>0)links.push({id:"previous",x:110,y:505,target:areas[index-1],label:index===1?"OUTSIDE":"PREVIOUS",direction:-1});
  if(index<areas.length-1)links.push({id:"next",x:area==="outside"?850:890,y:505,target:areas[index+1],label:area==="outside"?"ENTER":"NEXT ROOM",direction:1});
  return links;
}
export function automaticExit(run:Run,input:Input):Portal|undefined{
  if(run.status!=="playing"||run.hidden)return;
  return portals(run.level,run.area).find(p=>p.direction===1
    ?input.x>0&&run.player.x>=(run.area==="outside"?EDGE.entrance:EDGE.right)
    :input.x<0&&run.player.x<=EDGE.left);
}
export function arrivalPoint(run:Run,direction:1|-1):Point{
  return {x:direction===1?165:825,y:Math.max(420,Math.min(540,run.player.y))};
}
