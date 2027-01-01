// Boneco de ativação muscular: desenho do projeto, com o músculo pintado por cima.
import { FONTE, VERMELHO } from './ui';
import desenho from './boneco.webp';

// Coordenadas da arte original. Cada forma cobre um lado; o outro é espelhado pelo centro da figura.
const COSTAS = 357, FRENTE = 922;
export const FORMAS: Record<string, [centro: number, d: string]> = {
  'Ombros': [FRENTE, 'M850 562 C810 564 780 592 776 640 C794 642 818 624 836 600 Z'],
  'Peito': [FRENTE, 'M917 580 C885 570 852 576 836 600 C836 628 860 644 890 642 L917 634 Z'],
  'Bíceps': [FRENTE, 'M812 632 C784 648 766 690 763 728 C778 740 800 722 813 696 C826 668 826 642 812 632 Z'],
  'Abdômen': [FRENTE, 'M920 660 C895 656 866 664 860 678 L866 750 C878 775 895 792 920 798 Z'],
  'Quadríceps': [FRENTE, 'M808 1022 C808 1058 820 1092 828 1108 C842 1114 852 1102 860 1090 C880 1082 892 1054 896 1022 Z'],
  'Adutores': [FRENTE, 'M874 1022 L900 1022 C897 1048 890 1068 880 1082 C874 1064 872 1042 874 1022 Z'],
  'Costas': [COSTAS, 'M355 528 C335 548 300 560 272 578 C262 622 276 664 306 692 C320 722 338 742 355 748 Z'],
  'Tríceps': [COSTAS, 'M246 624 C216 642 192 690 191 736 C210 742 232 716 248 690 C260 662 262 638 246 624 Z'],
  'Lombar': [COSTAS, 'M355 694 C340 694 322 686 310 692 L300 782 C318 790 340 788 355 786 Z'],
  'Glúteos': [COSTAS, 'M355 838 C322 826 280 838 268 876 C268 916 304 934 355 918 Z'],
  'Posteriores': [COSTAS, 'M240 1038 C242 1072 250 1104 262 1122 C282 1112 292 1092 298 1080 C318 1076 332 1060 336 1038 Z'],
  'Panturrilhas': [COSTAS, 'M252 1100 C226 1122 214 1180 226 1232 C244 1246 260 1226 268 1206 C284 1232 304 1220 308 1188 C310 1144 296 1108 276 1100 Z'],
};

export default function Boneco({ musculo }: { musculo?: string }) {
  const forma = musculo ? FORMAS[musculo] : undefined;
  // Os glúteos ficam sob o calção preto, onde a pintura "multiply" não aparece.
  const sobreRoupa = musculo === 'Glúteos';
  return (
    <figure style={{ margin: 0, textAlign: 'center', background: '#000', borderRadius: '14px', padding: '10px' }}>
      <svg viewBox="110 280 1050 1310" role="img" aria-label={musculo ? `Músculo trabalhado: ${musculo}` : 'Músculos do corpo'} style={{ width: '100%', maxWidth: '320px', isolation: 'isolate' }}>
        <image href={desenho} x="110" y="280" width="1050" height="1250" />
        {forma && (
          <g fill={VERMELHO} opacity={sobreRoupa ? 0.6 : 0.9} style={{ mixBlendMode: sobreRoupa ? 'normal' : 'multiply' }}>
            <path d={forma[1]} />
            <path d={forma[1]} transform={`translate(${forma[0] * 2} 0) scale(-1 1)`} />
          </g>
        )}
        <g fill="rgba(255,255,255,0.5)" fontSize="38" fontFamily={FONTE} textAnchor="middle">
          <text x={COSTAS} y="1575">Costas</text>
          <text x={FRENTE} y="1575">Frente</text>
        </g>
      </svg>
      <figcaption style={{ fontFamily: FONTE, fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{musculo ? `Em vermelho: ${musculo}` : 'Escolha o músculo ao editar o treino.'}</figcaption>
    </figure>
  );
}
