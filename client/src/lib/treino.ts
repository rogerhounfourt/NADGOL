// Dias de treino: músculos do boneco, qual é o treino de hoje e o modelo inicial.
import type { Exercicio } from './queries';

export const MUSCULOS = ['Ombros', 'Peito', 'Bíceps', 'Tríceps', 'Abdômen', 'Costas', 'Lombar', 'Glúteos', 'Quadríceps', 'Posteriores', 'Adutores', 'Panturrilhas'];

/** O treino de hoje é o seguinte ao último finalizado, voltando ao primeiro no fim. */
export function proximoTreino<T extends { titulo: string }>(treinos: T[], ultimoFeito?: string): number {
  if (!treinos.length) return 0;
  return (treinos.findIndex(t => t.titulo === ultimoFeito) + 1) % treinos.length;
}

/** Agrupa exercícios seguidos do mesmo bloco, guardando a posição original de cada um. */
export function emBlocos(exercicios: Exercicio[]): { nome: string; itens: { ex: Exercicio; i: number }[] }[] {
  const blocos: { nome: string; itens: { ex: Exercicio; i: number }[] }[] = [];
  exercicios.forEach((ex, i) => {
    const nome = ex.bloco || 'Exercícios';
    if (blocos[blocos.length - 1]?.nome !== nome) blocos.push({ nome, itens: [] });
    blocos[blocos.length - 1].itens.push({ ex, i });
  });
  return blocos;
}

const e = (bloco: string, nome: string, musculo: string, series: string, descansoSeg: number, obs?: string): Exercicio => ({ bloco, nome, musculo, series, descansoSeg, obs });

// Ponto de partida para a equipe editar; não é prescrição individual.
export const MODELO: { titulo: string; foco: string; exercicios: Exercicio[] }[] = [
  { titulo: 'Dia 1 · Força', foco: 'Modelo: ajuste ao atleta', exercicios: [
    e('Fundamento', 'Agachamento livre', 'Quadríceps', '3x 8', 60, 'Técnica antes de carga'),
    e('Fundamento', 'Elevação pélvica', 'Glúteos', '3x 10', 60),
    e('Fundamento', 'Puxada alta ou barra assistida', 'Costas', '3x 8', 60),
    e('Complementar', 'Prancha', 'Abdômen', '3x 30 s', 45),
  ] },
  { titulo: 'Dia 2 · Velocidade e agilidade', foco: 'Modelo: ajuste ao atleta', exercicios: [
    e('Ativação', 'Skipping alto', 'Quadríceps', '3x 20 m', 45),
    e('Fundamento', 'Sprint de 20 m', 'Posteriores', '6x 20 m', 90),
    e('Fundamento', 'Mudança de direção 5-10-5', 'Adutores', '5x', 90),
    e('Complementar', 'Panturrilha em pé', 'Panturrilhas', '3x 12', 45),
  ] },
  { titulo: 'Dia 3 · Resistência', foco: 'Modelo: ajuste ao atleta', exercicios: [
    e('Fundamento', 'Corrida intervalada', 'Quadríceps', '8x 1 min forte / 1 min leve', 0),
    e('Fundamento', 'Afundo alternado', 'Glúteos', '3x 10', 60),
    e('Complementar', 'Flexão de braços', 'Peito', '3x 10', 45),
    e('Complementar', 'Super-homem', 'Lombar', '3x 12', 45),
  ] },
];

// Lista para trocar ou escolher exercícios; o nome preenche o músculo.
export const BIBLIOTECA: Record<string, string[]> = {
  'Ombros': ['Desenvolvimento com halteres', 'Elevação lateral'],
  'Peito': ['Flexão de braços', 'Supino com halteres'],
  'Bíceps': ['Rosca direta', 'Rosca alternada'],
  'Tríceps': ['Tríceps no banco', 'Tríceps na polia'],
  'Abdômen': ['Prancha', 'Prancha lateral', 'Dead bug', 'Abdominal curto'],
  'Costas': ['Puxada alta ou barra assistida', 'Remada curvada', 'Remada unilateral'],
  'Lombar': ['Super-homem', 'Perdigueiro'],
  'Glúteos': ['Elevação pélvica', 'Afundo alternado', 'Ponte unilateral'],
  'Quadríceps': ['Agachamento livre', 'Agachamento goblet', 'Agachamento búlgaro', 'Subida no banco', 'Skipping alto', 'Corrida intervalada'],
  'Posteriores': ['Flexão nórdica', 'Levantamento terra romeno', 'Sprint de 20 m'],
  'Adutores': ['Prancha Copenhague', 'Afundo lateral', 'Mudança de direção 5-10-5'],
  'Panturrilhas': ['Panturrilha em pé', 'Saltos no lugar'],
};
export const musculoDe = (nome: string) => Object.keys(BIBLIOTECA).find(m => BIBLIOTECA[m].includes(nome));

/** Miniatura de um link do YouTube (watch, youtu.be ou shorts); outros links não têm. */
export function miniaturaYouTube(url?: string): string | null {
  const id = url?.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/default.jpg` : null;
}
