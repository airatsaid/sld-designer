import { describe, expect, it } from 'vitest';
import { createHistory, pushHistory, undoHistory, redoHistory } from './history';
describe('project history', () => {
  it('undoes and redoes changes', () => { let h = createHistory(1); h = pushHistory(h, 2); h = pushHistory(h, 3); h = undoHistory(h); expect(h.present).toBe(2); h = redoHistory(h); expect(h.present).toBe(3); });
  it('clears redo branch after a new change', () => { const h = pushHistory(undoHistory(pushHistory(createHistory(1), 2)), 4); expect(h.present).toBe(4); expect(h.future).toHaveLength(0); });
  it('keeps only the latest 50 undo states', () => { let h = createHistory(0); for (let i=1;i<=60;i++) h=pushHistory(h,i); expect(h.past).toHaveLength(50); expect(h.past[0]).toBe(10); });
});
