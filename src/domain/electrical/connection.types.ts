export interface TerminalRef { equipmentId: string; terminalId: string; }
export interface ElectricalConnection { id: string; from: TerminalRef; to: TerminalRef; }
export interface RoutedConnection { connectionId: string; points: Array<{x:number;y:number}>; }
