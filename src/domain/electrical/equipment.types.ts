export type EquipmentKind =
  | 'load-break-switch' | 'vacuum-breaker' | 'disconnector' | 'fuse' | 'voltage-transformer'
  | 'current-transformer' | 'surge-arrester' | 'power-transformer' | 'cable-terminal'
  | 'busbar' | 'circuit-breaker' | 'isolator' | 'switch' | 'meter' | 'ats';

export interface EquipmentDefinition {
  kind: EquipmentKind;
  name: string;
  voltage: '0.4' | '6-10' | 'any';
  category: string;
  width: number;
  height: number;
  terminals: Array<{ id: string; x: number; y: number; label?: string }>;
}
export interface EquipmentInstance {
  id: string;
  kind: EquipmentKind;
  designation: string;
  name: string;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  properties: Record<string, string | number | boolean>;
}
export interface ElectricalConnection {
  id: string;
  from: { equipmentId: string; terminalId: string };
  to: { equipmentId: string; terminalId: string };
}
