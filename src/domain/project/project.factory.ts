import { CURRENT_PROJECT_FORMAT_VERSION, type SldProject } from './project.types';

export function createEmptyProject(name = 'Новый проект', now = new Date()): SldProject {
  const timestamp = now.toISOString();
  return {
    metadata: {
      id: globalThis.crypto?.randomUUID?.() ?? `project-${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`,
      formatVersion: CURRENT_PROJECT_FORMAT_VERSION,
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    properties: { name, objectType: 'KTP', voltageClass: '10' },
    electricalModel: { equipment: [], connections: [], sections: [] },
    drawingModel: { elements: [], routes: [], tables: [], textElements: [] },
  };
}

export function cloneProject(project: SldProject): SldProject {
  return structuredClone(project);
}

export function validateProject(value: unknown): value is SldProject {
  if (!value || typeof value !== 'object') return false;
  const project = value as Partial<SldProject>;
  return Boolean(
    project.metadata && typeof project.metadata.id === 'string' &&
    typeof project.metadata.formatVersion === 'number' &&
    project.properties && project.electricalModel &&
    Array.isArray(project.electricalModel.equipment) &&
    Array.isArray(project.electricalModel.connections) &&
    Array.isArray(project.electricalModel.sections) &&
    project.drawingModel && Array.isArray(project.drawingModel.elements) &&
    Array.isArray(project.drawingModel.routes) && Array.isArray(project.drawingModel.tables) &&
    Array.isArray(project.drawingModel.textElements)
  );
}
