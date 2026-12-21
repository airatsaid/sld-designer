import { describe, expect, it } from 'vitest';
import { nearestPointOnRoute, projectPointToSegment } from './junction-geometry';
describe('junction geometry',()=>{
 it('projects onto a segment',()=>expect(projectPointToSegment({x:5,y:4},{x:0,y:0},{x:10,y:0})).toEqual({point:{x:5,y:0},distance:4}));
 it('finds nearest point on orthogonal route',()=>expect(nearestPointOnRoute({x:6,y:3},[{x:0,y:0},{x:10,y:0},{x:10,y:10}])).toEqual({point:{x:6,y:0},distance:3,segmentIndex:0}));
});
