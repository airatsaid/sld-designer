export interface DrawingElement {
  id: string;
  equipmentId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}
export interface DrawingRoute {
  id: string;
  points: Array<{ x: number; y: number }>;
  connectionId?: string;
}
