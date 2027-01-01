import { describe, expect, it } from 'vitest';
import { TODOS_TESTES, imc, numero } from './testes';

describe('testes físicos', () => {
  it('converte número digitado', () => {
    expect(numero('12,5')).toBe(12.5);
    expect(numero('0')).toBe(0);
    expect(numero('')).toBeNull();
    expect(numero('abc')).toBeNull();
  });
  it('calcula IMC', () => {
    expect(imc(70, 175)).toBe(22.9);
    expect(imc(null, 175)).toBeNull();
  });
  it('não repete id de teste', () => {
    expect(new Set(TODOS_TESTES.map(t => t.id)).size).toBe(TODOS_TESTES.length);
  });
});
