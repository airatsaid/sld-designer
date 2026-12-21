export interface Point { x: number; y: number; }
export function routeOrthogonal(start: Point, end: Point, clearance = 24): Point[] {
  if (Math.abs(start.x-end.x)<0.01 || Math.abs(start.y-end.y)<0.01) return [start,end];
  const midX = Math.round((start.x+end.x)/2);
  const midY = Math.round((start.y+end.y)/2);
  const horizontalFirst = Math.abs(end.x-start.x) >= Math.abs(end.y-start.y);
  const candidates = horizontalFirst
    ? [[start,{x:midX,y:start.y},{x:midX,y:end.y},end],[start,{x:start.x+Math.sign(end.x-start.x)*clearance,y:start.y},{x:start.x+Math.sign(end.x-start.x)*clearance,y:end.y},end]]
    : [[start,{x:start.x,y:midY},{x:end.x,y:midY},end],[start,{x:start.x,y:start.y+Math.sign(end.y-start.y)*clearance},{x:end.x,y:start.y+Math.sign(end.y-start.y)*clearance},end]];
  return simplify(candidates[0]);
}
function simplify(points: Point[]): Point[] {
  return points.filter((p,i) => i===0 || i===points.length-1 || !((points[i-1].x===p.x && p.x===points[i+1].x)||(points[i-1].y===p.y && p.y===points[i+1].y)));
}
export function pointsToSvgPath(points: Point[]): string {
  return points.map((p,i)=>`${i===0?'M':'L'} ${p.x} ${p.y}`).join(' ');
}
