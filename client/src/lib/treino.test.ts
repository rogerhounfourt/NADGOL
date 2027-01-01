import { describe, expect, it } from 'vitest';
import { BIBLIOTECA, MODELO, MUSCULOS, emBlocos, miniaturaYouTube, musculoDe, proximoTreino } from './treino';

describe('dias de treino', () => {
  const dias = [{ titulo: 'Dia 1' }, { titulo: 'Dia 2' }];
  it('escolhe o dia seguinte ao último feito', () => {
    expect(proximoTreino(dias)).toBe(0);
    expect(proximoTreino(dias, 'Dia 1')).toBe(1);
    expect(proximoTreino(dias, 'Dia 2')).toBe(0);
    expect(proximoTreino(dias, 'apagado')).toBe(0);
    expect(proximoTreino([], 'Dia 1')).toBe(0);
  });
  it('agrupa por bloco sem perder a posição', () => {
    const b = emBlocos(MODELO[0].exercicios);
    expect(b.map(x => x.nome)).toEqual(['Fundamento', 'Complementar']);
    expect(b[1].itens[0].i).toBe(3);
  });
  it('só usa músculos que o boneco conhece', () => {
    MODELO.flatMap(d => d.exercicios).forEach(x => expect(MUSCULOS).toContain(x.musculo));
  });
});

describe('biblioteca e miniaturas', () => {
  it('acha o músculo pelo nome', () => {
    expect(musculoDe('Prancha')).toBe('Abdômen');
    expect(musculoDe('outro')).toBeUndefined();
    Object.keys(BIBLIOTECA).forEach(m => expect(MUSCULOS).toContain(m));
  });
  it('só gera miniatura para link do YouTube', () => {
    const img = 'https://i.ytimg.com/vi/abcdefghijk/default.jpg';
    expect(miniaturaYouTube('https://www.youtube.com/watch?v=abcdefghijk')).toBe(img);
    expect(miniaturaYouTube('https://youtu.be/abcdefghijk')).toBe(img);
    expect(miniaturaYouTube('https://youtube.com/shorts/abcdefghijk')).toBe(img);
    expect(miniaturaYouTube('https://evil.com/youtu.be/abcdefghijk')).toBeNull();
    expect(miniaturaYouTube()).toBeNull();
  });
});
