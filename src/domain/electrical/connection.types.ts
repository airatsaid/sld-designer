export interface TerminalRef { equipmentId: string; terminalId: string; }
export interface JunctionRef { junctionId: string; }
export type ConnectionEndpoint = TerminalRef | JunctionRef;
export interface ElectricalConnection { id: string; from: ConnectionEndpoint; to: ConnectionEndpoint; }
export interface Junction { id: string; x: number; y: number; designation?: string; }
export interface RoutedConnection { connectionId: string; points: Array<{ x: number; y: number }>; }
export function isTerminalRef(value: ConnectionEndpoint): value is TerminalRef { return 'equipmentId' in value && 'terminalId' in value; }
