import { STUDENT_ROSTERS, roomIndex } from "./levels.ts";
import { walkingPath, onPath, patrolMotion, travelDuration, travelDistance } from "./motion.ts";
import type { WalkingPath } from "./motion.ts";
import type { LevelId, AreaId, Point } from "./levels.ts";
import type { Run, Patrol, StudentActivity } from "./engine.ts";

const DORM_SEATS = [{x:270,y:425},{x:530,y:430},{x:790,y:435}];
const LIBRARY_SEATS = [{x:205,y:430},{x:420,y:445},{x:650,y:425},{x:850,y:450}];
const DINING_SEATS = [{x:200,y:430},{x:410,y:515},{x:640,y:435},{x:845,y:520}];
const pathCache = new Map<string,WalkingPath>();
function path(key:string,points:Point[]){
  if(!pathCache.has(key))pathCache.set(key,walkingPath(points));
  return pathCache.get(key)!;
}
export function roomCast(level:LevelId,area:AreaId){
  if(area==="outside")return {students:[] as number[],staff:[] as number[]};
  const index=roomIndex(area);
  if(level==="dorm")return {students:[0,1,2,3],staff:[]};
  if(level==="library")return {students:Array.from({length:4},(_,i)=>(i+index*2)%5),staff:[index%2]};
  return {students:Array.from({length:4},(_,i)=>(i+index*3)%7),staff:[index]};
}

function diner(run:Run,index:number,base:Patrol):Patrol{
  const seat=DINING_SEATS[index];
  const route=path(`diner-${index}`,[seat,{x:seat.x,y:562},{x:885,y:562},{x:885,y:410}]);
  const duration=travelDuration(route.total,48);
  // One departure slot per diner; even the longest return finishes before the next slot.
  const t=(run.elapsed+192-(12+index*48))%192;
  const trip=duration*2+4;
  if(t>=trip)return {...base,...seat,direction:index%2? -1:1,activity:"eat",moving:false,walkDistance:0,alert:(run.elapsed+base.id*3)%22>=19};
  const serving=t>=duration&&t<duration+4;
  const back=t>=duration+4;
  const d=serving?route.total:travelDistance(back?t-duration-4:t,route.total,48);
  const position=onPath(route,back?route.total-d:d,back);
  return {...base,...position,activity:serving?"serve":"walk",moving:!serving&&d>0&&d<route.total,
    walkDistance:back?route.total+d:d,alert:false};
}

export function patrols(run:Run):Patrol[]{
  // Preview time lets people demonstrate routes without spending the round clock.
  // Keep that offset afterwards so nobody snaps back when the countdown ends.
  run = {...run,elapsed:run.elapsed+run.previewElapsed};
  const cast=roomCast(run.level,run.area);
  const roster=STUDENT_ROSTERS[run.level];
  const students=cast.students.map((identity,index):Patrol=>{
    const look=roster[identity];
    const base:Patrol={id:identity,look,x:0,y:0,direction:1,color:"#97826a",role:"student"};
    if(run.level==="dining")return diner(run,index,base);
    if(run.level==="dorm"&&index===0){
      const route=path("dorm-corridor",[{x:135,y:552},{x:865,y:552}]);
      const motion=patrolMotion(route,run.elapsed,5,34);
      return {...base,...motion,activity:motion.moving?"walk":"phone",alert:motion.moving};
    }
    const seat=run.level==="dorm"?DORM_SEATS[index-1]:LIBRARY_SEATS[index];
    const activity:StudentActivity=run.level==="library"?(index%2?"read":"study"):index===1?"study":index===2?"chat":"read";
    return {...base,...seat,direction:index%2?1:-1,activity,moving:false,walkDistance:0,alert:(run.elapsed+index*4)%22>=18};
  });
  const staff=cast.staff.map((identity):Patrol=>{
    const librarian=run.level==="library";
    const base:Patrol={id:(librarian?5:7)+identity,look:identity,x:0,y:0,direction:1,color:"#f3ead7",role:librarian?"librarian":"chef"};
    if(librarian){
      const route=path("library-corridor",[{x:135,y:555},{x:865,y:555}]);
      const motion=patrolMotion(route,run.elapsed,5,34);
      return {...base,...motion,activity:motion.moving?"walk":identity===0?"shelve":"watch",alert:motion.moving||identity===1};
    }
    const looking=(run.elapsed+identity*3)%20>=16;
    return {...base,x:520,y:440,direction:identity%2?1:-1,activity:looking?"watch":"serve",moving:false,walkDistance:0,alert:looking};
  });
  return [...students,...staff];
}

// A sprite only steps when the route reports displacement. Seated/work poses are still.
export function personVisual(p:Patrol){
  const role=p.role??"student",activity=p.activity??"watch";
  const moving=p.moving===true;
  const dining=role==="student"&&!moving&&(activity==="eat"||activity==="serve");
  const key=`${dining?"dining":role}-${p.look??0}`;
  const frame=dining?(activity==="eat"?0:1):moving?Math.floor((p.walkDistance??0)/21)%2
    :activity==="study"||activity==="shelve"||role==="chef"&&activity==="serve"?2:3;
  const bounce=moving?Math.abs(Math.sin((p.walkDistance??0)*Math.PI/21))*.8:0;
  return {key,frame,bounce};
}
