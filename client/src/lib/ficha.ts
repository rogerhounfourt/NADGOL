// Ficha complementar do atleta (tabela nadgol_atleta_ficha) e listas do cadastro.
export interface Ficha {
  sexo?: string; modalidade?: string; responsavelNome?: string;
  tempoPratica?: string; frequencia?: string; disponibilidade?: string; equipamentos?: string;
  nivel?: string; historicoClubes?: string;
  momentos?: string[];
  /** percepção do profissional, 0 a 10 */
  perfil?: Record<string, number>;
  qualidades?: string; dificuldades?: string; lesoes?: string; restricoes?: string; necessidades?: string;
  /** matéria -> notas das 4 unidades */
  boletim?: Record<string, (number | null)[]>;
}

export const POSICOES = ['Goleiro', 'Zagueiro', 'Lateral', 'Volante', 'Meio-Campo', 'Meia', 'Atacante', 'Ponta', 'Centroavante'];
export const MODALIDADES = ['Futebol', 'Futsal', 'Futebol society', 'Outro'];
export const NIVEIS = ['Iniciação', 'Formação', 'Intermediário', 'Avançado', 'Profissional'];
export const MOMENTOS = [
  'Iniciação esportiva', 'Formação esportiva', 'Desenvolvimento físico', 'Desenvolvimento de performance',
  'Pré-temporada', 'Temporada competitiva', 'Pós-temporada', 'Férias de clube', 'Manutenção física', 'Hipertrofia',
  'Desenvolvimento de força', 'Desenvolvimento de velocidade', 'Retorno gradual ao esporte', 'Recondicionamento físico',
  'Preparação para avaliação em clube', 'Preparação específica para competição',
];
export const QUALIDADES_FISICAS = ['Força', 'Velocidade', 'Aceleração', 'Potência', 'Resistência', 'Agilidade', 'Mobilidade', 'Coordenação', 'Equilíbrio', 'Estabilidade'];
export const MATERIAS = ['Português', 'Matemática', 'Ciências', 'História', 'Geografia', 'Inglês'];
export const NOTA_MINIMA = 6;

/** Média simples das unidades já lançadas; null se nenhuma. */
export function mediaNotas(notas: (number | null)[] = []): number | null {
  const v = notas.filter((n): n is number => typeof n === 'number' && !Number.isNaN(n));
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null;
}
