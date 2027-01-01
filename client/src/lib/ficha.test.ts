import { describe, expect, it } from 'vitest';
import { mediaNotas } from './ficha';

describe('mediaNotas', () => {
  it('média só das unidades lançadas', () => {
    expect(mediaNotas([])).toBeNull();
    expect(mediaNotas([null, null])).toBeNull();
    expect(mediaNotas([5, 7, null, null])).toBe(6);
    expect(mediaNotas([0])).toBe(0);
  });
});
