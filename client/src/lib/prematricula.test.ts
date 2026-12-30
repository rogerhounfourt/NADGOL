import { describe, expect, it } from 'vitest';
import { VAZIO, paraLinha, resumo, validar } from './prematricula';

const ok = {
  ...VAZIO, unidade: 'Coité', alunoNome: 'Ana Souza', nascimento: '2015-03-10', peso: '45 kg', altura: '1,60 m',
  posicao: 'Goleiro', objetivo: 'Praticar um esporte', responsavelNome: 'Maria Souza', responsavelCpf: '529.982.247-25',
  responsavelEmail: 'maria@example.com', responsavelWhatsapp: '(75) 99999-9999', cep: '48700-000',
  endereco: 'Rua A', cidade: 'Serrinha', numero: '10', bairro: 'Centro', plano: 'Start', termos: true,
};

describe('pré-matrícula', () => {
  it('aponta o que falta', () => {
    expect(validar(VAZIO)).toContain('Aceite dos termos de pagamento');
    expect(validar({ ...ok, responsavelCpf: '111.111.111-11' })).toEqual(['CPF válido do responsável']);
    expect(validar(ok)).toEqual([]);
  });
  it('monta a linha e o resumo', () => {
    const l = paraLinha(ok, 'escola', null);
    expect(l.ficha).toMatchObject({ peso_kg: 45, altura_cm: 160, responsavel_cpf: '52998224725' });
    expect(Object.fromEntries(resumo(l)).Nascimento).toMatch(/^10\/03\/2015/);
  });
});
