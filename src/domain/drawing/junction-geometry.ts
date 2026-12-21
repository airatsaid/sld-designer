import type { Point } from './orthogonal-router';
export function projectPointToSegment(point: Point, a: Point, b: Point): { point: Point; distance: number } {
  const dx=b.x-a.x, dy=b.y-a.y;
  const lengthSquared=dx*dx+dy*dy;
  const t=lengthSquared===0?0:Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/lengthSquared));
  const projected={x:a.x+t*dx,y:a.y+t*dy};
  return {point:projected,distance:Math.hypot(point.x-projected.x,point.y-projected.y)};
}
export function nearestPointOnRoute(point: Point, route: Point[]): { point: Point; distance: number; segmentIndex: number } | null {
  if(route.length<2)return null;
  let best:{point:Point;distance:number;segmentIndex:number}|null=null;
  for(let i=0;i<route.length-1;i++){
    const candidate=projectPointToSegment(point,route[i],route[i+1]);
    if(!best||candidate.distance<best.distance)best={...candidate,segmentIndex:i};
  }
  return best;
}
