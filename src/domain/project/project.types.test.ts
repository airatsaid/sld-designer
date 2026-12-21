import { describe, expect, it } from 'vitest';
import { CURRENT_PROJECT_FORMAT_VERSION } from './project.types';
describe('project format', () => { it('starts at format version 1', () => { expect(CURRENT_PROJECT_FORMAT_VERSION).toBe(1); }); });