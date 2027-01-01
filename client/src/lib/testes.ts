// Testes físicos: as 9 categorias e onde cada campo é gravado.
// Os cinco campos antigos continuam nas colunas próprias (alimentam relatórios); o resto vai em `extras`.
export interface Teste { id: string; nome: string; un?: string }
const t = (id: string, nome: string, un?: string): Teste => ({ id, nome, un });

export const CATEGORIAS_TESTE: { nome: string; testes: Teste[] }[] = [
  { nome: 'Composição corporal', testes: [t('peso', 'Peso', 'kg'), t('altura', 'Altura', 'cm'), t('gordura', '% de gordura', '%'), t('massaMuscular', 'Massa muscular', 'kg'), t('abdomen', 'Circunferência abdominal', 'cm'), t('envergadura', 'Envergadura', 'cm')] },
  { nome: 'Velocidade', testes: [t('sprint5', 'Sprint 5 m', 's'), t('sprint10', 'Sprint 10 m', 's'), t('sprint20', 'Sprint 20 m', 's'), t('sprint30', 'Sprint 30 m', 's'), t('velocidade', 'Velocidade máxima', 'km/h')] },
  { nome: 'Força e potência', testes: [t('cmj', 'Salto vertical (CMJ)', 'cm'), t('saltoHorizontal', 'Salto horizontal', 'cm'), t('forcaInferior', 'Força membros inferiores', 'kg'), t('forcaSuperior', 'Força membros superiores', 'kg'), t('prancha', 'Força de core (prancha)', 's'), t('assimetria', 'Assimetria entre pernas', '%'), t('forcaTeste', 'Força (teste definido)', 'kg')] },
  { nome: 'Resistência', testes: [t('vo2', 'VO2 máximo', 'ml/kg/min'), t('yoyo', 'Yo-Yo (distância)', 'm'), t('vam', 'VAM', 'km/h'), t('fcRepouso', 'FC de repouso', 'bpm'), t('fcMaxima', 'FC máxima', 'bpm'), t('recuperacaoCardiaca', 'Recuperação cardíaca (queda em 1 min)', 'bpm'), t('resistencia', 'Resistência (teste definido)', 'm')] },
  { nome: 'Agilidade', testes: [t('illinois', 'Illinois', 's'), t('testeT', 'Teste T', 's'), t('t505', '505', 's'), t('mudancaDirecao', 'Mudança de direção', 's'), t('t5105', 'Agilidade (5-10-5)', 's')] },
  { nome: 'Mobilidade e flexibilidade', testes: [t('tornozelo', 'Mobilidade de tornozelo (joelho-parede)', 'cm'), t('quadril', 'Mobilidade de quadril', '°'), t('posteriores', 'Posteriores de coxa', 'cm'), t('adutores', 'Adutores', 'cm'), t('sitReach', 'Sit and reach', 'cm'), t('mobilidade', 'Mobilidade (escore)', '/10')] },
  { nome: 'Avaliação funcional', testes: [t('unipodal', 'Equilíbrio unipodal', 's'), t('yBalance', 'Y-Balance (alcance)', 'cm'), t('joelho', 'Estabilidade de joelho', '/10'), t('estabTornozelo', 'Estabilidade de tornozelo', '/10'), t('controle', 'Controle corporal', '/10'), t('qualidadeMov', 'Qualidade de movimento', '/10'), t('tecnicoTatico', 'Indicador técnico/tático', '/10')] },
  { nome: 'Performance anaeróbica', testes: [t('rsaMelhor', 'RSA — melhor tempo', 's'), t('rsaMedio', 'RSA — tempo médio', 's'), t('perdaVelocidade', 'Perda de velocidade', '%'), t('recuperacao', 'Capacidade de recuperação', '/10')] },
  { nome: 'GPS (opcional)', testes: [t('distTotal', 'Distância total', 'm'), t('distAlta', 'Distância em alta velocidade', 'm'), t('distSprint', 'Distância em sprint', 'm'), t('aceleracoes', 'Acelerações', 'un'), t('desaceleracoes', 'Desacelerações', 'un'), t('velGps', 'Velocidade máxima (GPS)', 'km/h')] },
];
export const PERIODOS = ['Pré-temporada', 'Temporada', 'Pós-temporada', 'Reavaliação'];
export const TODOS_TESTES = CATEGORIAS_TESTE.flatMap(c => c.testes);
export const COLUNAS_ANTIGAS: Record<string, string> = { peso: 'peso_kg', altura: 'altura_cm', vo2: 'vo2', velocidade: 'velocidade', resistencia: 'resistencia' };

/** Texto digitado ("12,5") para número; vazio ou inválido vira null. */
export function numero(x?: string): number | null {
  const n = Number((x ?? '').trim().replace(',', '.'));
  return x?.trim() && Number.isFinite(n) ? n : null;
}

/** IMC em kg/m², uma casa; null sem peso ou altura. */
export function imc(pesoKg: number | null, alturaCm: number | null): number | null {
  return pesoKg && alturaCm ? Math.round((pesoKg / (alturaCm / 100) ** 2) * 10) / 10 : null;
}
