import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SldProject } from '../../domain/project/project.types';

interface SldDatabase extends DBSchema {
  projects: { key: string; value: SldProject; indexes: { 'updatedAt': string } };
  settings: { key: string; value: unknown };
}

let databasePromise: Promise<IDBPDatabase<SldDatabase>> | undefined;

function database() {
  databasePromise ??= openDB<SldDatabase>('sld-designer', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('projects')) {
        const store = db.createObjectStore('projects', { keyPath: 'metadata.id' });
        store.createIndex('updatedAt', 'metadata.updatedAt');
      }
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
    },
  });
  return databasePromise;
}

export const projectRepository = {
  async save(project: SldProject): Promise<void> {
    const db = await database();
    await db.put('projects', project);
  },
  async get(id: string): Promise<SldProject | undefined> {
    return (await database()).get('projects', id);
  },
  async list(): Promise<SldProject[]> {
    const db = await database();
    return (await db.getAll('projects')).sort((a, b) =>
      b.metadata.updatedAt.localeCompare(a.metadata.updatedAt));
  },
  async remove(id: string): Promise<void> {
    await (await database()).delete('projects', id);
  },
};
