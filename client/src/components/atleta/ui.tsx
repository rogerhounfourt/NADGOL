// Peças visuais da aba Atletas (cadastro e ficha).
import type { ReactNode } from 'react';

export const VERMELHO = '#C93434';
export const FONTE = 'system-ui, sans-serif';

export const campo: React.CSSProperties = {
  width: '100%', padding: '13px 14px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: '14px',
  color: '#fff', fontFamily: FONTE, fontSize: '14px', outline: 'none', colorScheme: 'dark',
};
export const rotulo: React.CSSProperties = {
  display: 'block', fontFamily: FONTE, fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.45)',
  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px',
};

export const botao = (ativo: boolean): React.CSSProperties => ({
  padding: '10px 16px', borderRadius: '999px', cursor: 'pointer', fontFamily: FONTE, fontSize: '12px', fontWeight: 600,
  background: ativo ? VERMELHO : '#111111', border: `1px solid ${ativo ? VERMELHO : '#2A2A2A'}`,
  color: ativo ? '#fff' : 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap',
});

export function Campo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <label style={{ display: 'block' }}><span style={rotulo}>{titulo}</span>{children}</label>;
}

export function Chips({ titulo, opcoes, valor, onChange }: { titulo?: string; opcoes: string[]; valor?: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={titulo}>
      {titulo && <span style={rotulo}>{titulo}</span>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {opcoes.map(o => <button type="button" key={o} aria-pressed={valor === o} onClick={() => onChange(valor === o ? '' : o)} style={botao(valor === o)}>{o}</button>)}
      </div>
    </div>
  );
}

export function Bloco({ titulo, valor }: { titulo: string; valor?: ReactNode }) {
  return (
    <div style={{ background: '#1A1A1A', border: '1px solid #222', borderRadius: '14px', padding: '12px 14px', minWidth: 0 }}>
      <p style={{ ...rotulo, marginBottom: '4px' }}>{titulo}</p>
      <p style={{ fontFamily: FONTE, fontWeight: 600, fontSize: '14px', color: '#fff', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{valor || '—'}</p>
    </div>
  );
}

export function Numero({ titulo, valor }: { titulo: string; valor: ReactNode }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ fontFamily: FONTE, fontWeight: 800, fontSize: '26px', lineHeight: 1.1, color: VERMELHO }}>{valor}</p>
      <p style={{ fontFamily: FONTE, fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{titulo}</p>
    </div>
  );
}

export const duasColunas: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' };

export const titulo: React.CSSProperties = { fontFamily: FONTE, fontWeight: 800, fontSize: '18px', color: '#fff', textTransform: 'uppercase' };
export const apoio: React.CSSProperties = { fontFamily: FONTE, fontSize: '13px', color: 'rgba(255,255,255,0.5)' };
