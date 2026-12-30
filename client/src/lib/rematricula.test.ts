import { describe, expect, it } from 'vitest';
import { cpfValido, idade, lerAltura, lerPeso, paraLinha, validar, VAZIO } from './rematricula';

describe('rematrícula', () => {
  it('valida CPF', () => {
    expect(cpfValido('529.982.247-25')).toBe(true);
    expect(cpfValido('529.982.247-26')).toBe(false);
    expect(cpfValido('111.111.111-11')).toBe(false);
  });
  it('lê idade, peso e altura', () => {
    expect(idade('2015-12-31', new Date(2026, 11, 30))).toBe(10);
    expect(idade('2030-01-01', new Date(2026, 11, 30))).toBeNull();
    expect(lerAltura('1,45')).toBe(145);
    expect(lerPeso('38,5')).toBe(38.5);
    expect(lerPeso('')).toBeNull();
  });
  it('exige foto e respostas obrigatórias', () => {
    for (const etapa of [1, 2, 3, 4, 5]) expect(Object.keys(validar(etapa, VAZIO, false)).length).toBeGreaterThan(0);
  });
  it('não grava dados de perguntas escondidas', () => {
    const r = paraLinha({ ...VAZIO, temIrmao: false, irmaoNome: 'X', temSaude: false, saude: 'Y', turno: 'Tarde', integralDias: ['Segunda'] }, 'e', 'e/f.jpg');
    expect([r.irmao_nome, r.saude, r.integral_dias]).toEqual([null, null, []]);
  });
});
