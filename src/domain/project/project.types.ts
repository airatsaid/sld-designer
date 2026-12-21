export interface ProjectMetadata { id: string; formatVersion: number; createdAt: string; updatedAt: string; }
export interface ProjectProperties { name?: string; objectName?: string; objectType?: 'TP'|'KTP'|'STP'|'RP'|'RU'; voltageClass?: '0.4'|'6'|'10'; notes?: string; }
export interface SldProject {
  metadata: ProjectMetadata;
  properties: ProjectProperties;
  electricalModel: { equipment: unknown[]; connections: unknown[]; sections: unknown[]; junctions?: Array<{ id: string; x: number; y: number; designation?: string }> };
  drawingModel: { elements: unknown[]; routes: unknown[]; tables: unknown[]; textElements: unknown[] };
}
export const CURRENT_PROJECT_FORMAT_VERSION = 1;