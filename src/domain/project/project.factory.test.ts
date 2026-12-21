import { describe, expect, it } from 'vitest';
import { createEmptyProject, validateProject } from './project.factory';

describe('project factory', () => {
  it('creates an empty project with metadata and separate models', () => {
    const project = createEmptyProject('Test', new Date('2026-01-01T00:00:00.000Z'));
    expect(project.properties.name).toBe('Test');
    expect(project.electricalModel.equipment).toEqual([]);
    expect(project.drawingModel.elements).toEqual([]);
    expect(project.metadata.formatVersion).toBe(1);
    expect(validateProject(project)).toBe(true);
  });
  it('rejects invalid project data', () => {
    expect(validateProject({ metadata: {} })).toBe(false);
  });
});
