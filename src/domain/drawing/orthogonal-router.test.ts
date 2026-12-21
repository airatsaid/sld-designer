import { describe, expect, it } from 'vitest';
import { routeOrthogonal, pointsToSvgPath } from './orthogonal-router';
describe('orthogonal router',()=>{
 it('creates only horizontal and vertical segments',()=>{
  const points=routeOrthogonal({x:10,y:20},{x:110,y:90});
  expect(points[0]).toEqual({x:10,y:20}); expect(points.at(-1)).toEqual({x:110,y:90});
  for(let i=1;i<points.length;i++) expect(points[i].x===points[i-1].x||points[i].y===points[i-1].y).toBe(true);
 });
 it('creates svg path data',()=>expect(pointsToSvgPath([{x:0,y:0},{x:0,y:20}])).toBe('M 0 0 L 0 20'));
});
