import { cloneProject, createEmptyProject, validateProject } from './project.factory';
import { projectRepository } from '../../infrastructure/storage/database';
import type { SldProject } from './project.types';

export const projectService = {
  create(name?: string): SldProject {
    return createEmptyProject(name);
  },
  async save(project: SldProject): Promise<SldProject> {
    const updated: SldProject = {
      ...cloneProject(project),
      metadata: { ...project.metadata, updatedAt: new Date().toISOString() },
    };
    await projectRepository.save(updated);
    return updated;
  },
  async open(id: string): Promise<SldProject | undefined> {
    const project = await projectRepository.get(id);
    return project && validateProject(project) ? project : undefined;
  },
  list(): Promise<SldProject[]> {
    return projectRepository.list();
  },
  async importFile(file: File): Promise<SldProject> {
    const parsed: unknown = JSON.parse(await file.text());
    if (!validateProject(parsed)) throw new Error('Файл не является корректным проектом SLD Designer.');
    if (parsed.metadata.formatVersion !== 1) throw new Error('Версия формата проекта не поддерживается.');
    return parsed;
  },
  exportFile(project: SldProject): void {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(project.properties.name || 'project').replace(/[\\/:*?"<>|]+/g, '_')}.sld`;
    link.click();
    URL.revokeObjectURL(url);
  },
};
