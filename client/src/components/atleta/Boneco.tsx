// Boneco de ativação muscular (frente e costas). Desenha a metade esquerda e espelha.
import { FONTE, VERMELHO } from './ui';

const PELE = '#3a3a40';
const MUSC = '#55555c';

type Forma = [musculo: string, d: string];
const FRENTE: Forma[] = [
  ['Ombros', 'M37 45 C27 44 21 51 21 63 C28 62 34 57 39 50 Z'],
  ['Peito', 'M59 50 C50 46 39 49 35 59 C38 70 50 73 59 68 Z'],
  ['Bíceps', 'M22 66 C16 74 15 86 17 95 C24 95 29 87 30 76 C31 67 27 63 22 66 Z'],
  ['Abdômen', 'M59 72 C50 72 44 74 44 80 L46 110 C50 117 55 120 59 121 Z'],
  ['Quadríceps', 'M42 124 C33 134 32 158 39 178 C46 180 52 176 53 166 C55 150 54 134 50 128 Z'],
  ['Adutores', 'M52 127 C56 131 59 134 59 138 L57 162 C55 148 54 136 52 127 Z'],
  ['Panturrilhas', 'M38 192 C33 203 35 218 41 230 C45 220 47 204 45 193 Z'],
];
const COSTAS: Forma[] = [
  ['Ombros', 'M37 45 C27 44 21 51 21 63 C28 62 34 57 39 50 Z'],
  ['Costas', 'M59 40 C52 45 44 47 39 52 C34 62 38 74 46 88 C50 96 55 99 59 100 Z'],
  ['Tríceps', 'M22 66 C16 74 15 86 17 95 C24 95 29 87 30 76 C31 67 27 63 22 66 Z'],
  ['Lombar', 'M59 103 C54 102 49 99 47 94 L46 114 C50 119 55 119 59 118 Z'],
  ['Glúteos', 'M59 122 C50 117 42 119 39 130 C38 143 46 150 59 146 Z'],
  ['Posteriores', 'M40 149 C34 159 35 172 40 184 C49 185 55 176 56 163 L57 150 C51 153 45 152 40 149 Z'],
  ['Panturrilhas', 'M40 190 C32 198 33 213 40 224 C50 220 54 204 50 192 C47 187 43 187 40 190 Z'],
];

// Silhueta de meio corpo: cabeça à parte.
const CORPO = 'M60 34 L53 34 L52 41 C40 42 28 44 22 52 C15 66 13 82 12 96 L7 124 C5 132 13 134 16 127 L24 100 L33 72 L41 92 L42 112 C36 122 31 140 33 160 L37 184 C31 196 32 214 38 232 L38 246 L31 254 L47 254 L49 246 L50 232 C55 214 57 198 53 184 L58 156 L60 140 Z';

function Figura({ formas, ativo, rotulo, x }: { formas: Forma[]; ativo?: string; rotulo: string; x: number }) {
  const metade = (
    <>
      <path d={CORPO} fill={PELE} />
      {formas.map(([m, d]) => <path key={m} d={d} fill={m === ativo ? VERMELHO : MUSC} stroke="#141414" strokeWidth="1" />)}
    </>
  );
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="60" cy="19" rx="13" ry="16" fill={PELE} />
      {metade}
      <g transform="translate(120 0) scale(-1 1)">{metade}</g>
      <text x="60" y="270" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontFamily={FONTE}>{rotulo}</text>
    </g>
  );
}

export default function Boneco({ musculo }: { musculo?: string }) {
  return (
    <figure style={{ margin: 0, textAlign: 'center' }}>
      <svg viewBox="0 0 260 276" role="img" aria-label={musculo ? `Músculo trabalhado: ${musculo}` : 'Músculos do corpo'} style={{ width: '100%', maxWidth: '300px' }}>
        <Figura formas={COSTAS} ativo={musculo} rotulo="Costas" x={0} />
        <Figura formas={FRENTE} ativo={musculo} rotulo="Frente" x={140} />
      </svg>
      <figcaption style={{ fontFamily: FONTE, fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{musculo ? `Em vermelho: ${musculo}` : 'Escolha o músculo ao editar o treino.'}</figcaption>
    </figure>
  );
}
