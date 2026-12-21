import { describe, expect, it } from 'vitest';
import { terminalWorldPosition } from './equipment-geometry';
import type { EquipmentInstance } from '../electrical/equipment.types';
const item: EquipmentInstance = { id: 'q1', kind: 'circuit-breaker', designation: '1QF1', name: 'Автомат', x: 100, y: 200, rotation: 90, properties: {} };
describe('terminalWorldPosition', () => {
  it('rotates a terminal around the symbol center', () => {
    expect(terminalWorldPosition(item, { x: 26, y: 0 }, { width: 52, height: 64 })).toEqual({ x: 158, y: 232 });
  });
  it('preserves the original point at zero rotation', () => {
    expect(terminalWorldPosition({ ...item, rotation: 0 }, { x: 26, y: 0 }, { width: 52, height: 64 })).toEqual({ x: 126, y: 200 });
  });
});
