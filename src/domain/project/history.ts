export interface ProjectHistory<T> { past: T[]; present: T; future: T[]; }
export function createHistory<T>(present: T): ProjectHistory<T> { return { past: [], present, future: [] }; }
export function pushHistory<T>(history: ProjectHistory<T>, next: T, limit = 50): ProjectHistory<T> {
  if (next === history.present) return history;
  return { past: [...history.past, history.present].slice(-limit), present: next, future: [] };
}
export function undoHistory<T>(history: ProjectHistory<T>, limit = 50): ProjectHistory<T> {
  if (!history.past.length) return history;
  return { past: history.past.slice(0, -1), present: history.past[history.past.length - 1], future: [history.present, ...history.future].slice(0, limit) };
}
export function redoHistory<T>(history: ProjectHistory<T>, limit = 50): ProjectHistory<T> {
  if (!history.future.length) return history;
  return { past: [...history.past, history.present].slice(-limit), present: history.future[0], future: history.future.slice(1) };
}
