import type { Point } from "./levels";

const length = (a: Point,b: Point) => Math.hypot(b.x-a.x,b.y-a.y);
const lerp = (a:Point,b:Point,t:number):Point => ({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export type WalkingPath = { points: Point[]; lengths: number[]; total: number };

// Round corridor corners, then use arc length so a short leg never causes a sprint.
export function walkingPath(waypoints: Point[]): WalkingPath {
  const points = [waypoints[0]];
  for(let i=1;i<waypoints.length-1;i++){
    const previous=waypoints[i-1], corner=waypoints[i], next=waypoints[i+1];
    const r=Math.min(26,length(previous,corner)/3,length(corner,next)/3);
    const a=lerp(corner,previous,r/length(previous,corner));
    const b=lerp(corner,next,r/length(corner,next));
    points.push(a);
    for(let step=1;step<=8;step++){
      const t=step/8;
      points.push(lerp(lerp(a,corner,t),lerp(corner,b,t),t));
    }
  }
  points.push(waypoints[waypoints.length-1]);
  const lengths=[0];
  for(let i=1;i<points.length;i++) lengths.push(lengths[i-1]+length(points[i-1],points[i]));
  return {points,lengths,total:lengths[lengths.length-1]};
}
export function onPath(path:WalkingPath,distance:number,back=false){
  const d=Math.max(0,Math.min(path.total,distance));
  let i=1;
  while(i<path.lengths.length-1&&path.lengths[i]<d)i++;
  const a=path.points[i-1],b=path.points[i];
  const position=lerp(a,b,(d-path.lengths[i-1])/(path.lengths[i]-path.lengths[i-1]||1));
  return {...position,direction:(Math.abs(b.x-a.x)>.01?(b.x-a.x)*(back?-1:1)>0:!back)?1 as const:-1 as const};
}
export function travelDuration(distance:number,speed=46){return distance/speed+.7;}
export function travelDistance(time:number,distance:number,speed=46){
  const duration=travelDuration(distance,speed),ramp=.7;
  const t=Math.max(0,Math.min(time,duration));
  if(t<ramp)return speed*t*t/(2*ramp);
  if(t>duration-ramp)return distance-speed*(duration-t)**2/(2*ramp);
  return speed*(t-ramp/2);
}
export function patrolMotion(path:WalkingPath,elapsed:number,pause=4,speed=36){
  const duration=travelDuration(path.total,speed),cycle=2*(duration+pause);
  const lap=Math.floor(elapsed/cycle),t=elapsed%cycle;
  const back=t>=duration+pause;
  const legTime=back?t-duration-pause:t;
  const d=travelDistance(legTime,path.total,speed);
  const moving=legTime>0&&legTime<duration;
  return {...onPath(path,back?path.total-d:d,back),moving,
    walkDistance:lap*path.total*2+(back?path.total:0)+d};
}
