import type { EquipmentInstance } from '../electrical/equipment.types';
import type { Point } from './orthogonal-router';

export function rotatePoint(point: Point, center: Point, degrees: number): Point {
  const radians = degrees * Math.PI / 180;
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return { x: center.x + dx * Math.cos(radians) - dy * Math.sin(radians), y: center.y + dx * Math.sin(radians) + dy * Math.cos(radians) };
}

export function terminalWorldPosition(equipment: EquipmentInstance, terminal: Point, size: { width: number; height: number }): Point {
  const rotated = rotatePoint(terminal, { x: size.width / 2, y: size.height / 2 }, equipment.rotation);
  return { x: equipment.x + rotated.x, y: equipment.y + rotated.y };
}

export function rotateSvgTransform(equipment: EquipmentInstance, width: number, height: number): string {
  return `translate(${equipment.x},${equipment.y}) rotate(${equipment.rotation},${width / 2},${height / 2})`;
}
