// Performance Física: avaliações por categoria, comparadas só com o próprio atleta.
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useCreatePhysicalEval, usePhysicalEvals, type AvalFisica } from '@/lib/queries';
import { CATEGORIAS_TESTE, COLUNAS_ANTIGAS, PERIODOS, TODOS_TESTES, imc, numero, type Teste } from '@/lib/testes';
import type { Athlete } from '@/lib/data';
import { Campo, FONTE, VERMELHO, apoio, botao, campo, duasColunas, titulo, rotulo } from './ui';

const valor = (a: AvalFisica, id: string): number | null =>
  (id in COLUNAS_ANTIGAS ? (a[id as 'peso'] ?? null) : a.extras?.[id] ?? null);

export default function AbaFisica({ atleta, equipe }: { atleta: Athlete; equipe: boolean }) {
  const { data: avals = [], isLoading, isError } = usePhysicalEvals(atleta.id);
  const [novo, setNovo] = useState(false);
  return (<>
    <p style={apoio}>Nenhum teste é obrigatório: preencha só o que foi avaliado. A comparação é do atleta com ele mesmo.</p>
    {equipe && <button onClick={() => setNovo(!novo)} style={{ ...botao(true), alignSelf: 'flex-start' }}>{novo ? 'Fechar' : '+ Nova avaliação'}</button>}
    {novo && <NovaAvaliacao atletaId={atleta.id} onDone={() => setNovo(false)} />}
    {isLoading && <p style={apoio}>Carregando...</p>}
    {isError && <p role="alert" style={apoio}>Não foi possível carregar as avaliações.</p>}
    {!isLoading && !isError && !avals.length && <p style={apoio}>Nenhuma avaliação física registrada.</p>}
    <Evolucao avals={avals} />
    {avals.map((a, i) => <Cartao key={a.id} aval={a} anteriores={avals.slice(0, i)} />).reverse()}
  </>);
}

function Evolucao({ avals }: { avals: AvalFisica[] }) {
  const comHistorico = TODOS_TESTES.filter(t => avals.filter(a => valor(a, t.id) !== null).length >= 2);
  const [id, setId] = useState('');
  const teste = comHistorico.find(t => t.id === id) ?? comHistorico[0];
  if (!teste) return null;
  const pontos = avals.flatMap(a => { const v = valor(a, teste.id); return v === null ? [] : [{ dia: new Date(`${a.data}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }), v }]; });
  return (
    <div className="nadgol-card" style={{ padding: '16px' }}>
      <h3 style={{ ...titulo, fontSize: '15px', marginBottom: '10px' }}>Evolução</h3>
      <select aria-label="Teste do gráfico" value={teste.id} onChange={e => setId(e.target.value)} style={campo}>
        {comHistorico.map(t => <option key={t.id} value={t.id}>{t.nome}{t.un && ` (${t.un})`}</option>)}
      </select>
      <div style={{ height: 180, marginTop: '12px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={pontos} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <XAxis dataKey="dia" tick={{ fill: '#888', fontSize: 10 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#888', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 10 }} formatter={v => [`${v} ${teste.un ?? ''}`, teste.nome]} />
            <Line type="monotone" dataKey="v" stroke={VERMELHO} strokeWidth={2.5} dot={{ r: 4, fill: VERMELHO }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Cartao({ aval, anteriores }: { aval: AvalFisica; anteriores: AvalFisica[] }) {
  const indice = imc(aval.peso, aval.altura);
  const feitos = TODOS_TESTES.filter(t => valor(aval, t.id) !== null);
  const antes = (t: Teste) => [...anteriores].reverse().map(a => valor(a, t.id)).find(x => x !== null);
  return (
    <div className="nadgol-card" style={{ padding: '16px' }}>
      <p style={{ ...rotulo, color: VERMELHO }}>{new Date(`${aval.data}T12:00:00`).toLocaleDateString('pt-BR')}{aval.periodo && ` · ${aval.periodo}`}{aval.responsavel && ` · ${aval.responsavel}`}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
        {indice !== null && <Medida nome="IMC" v={indice} un="kg/m²" />}
        {feitos.map(t => {
          const v = valor(aval, t.id)!;
          const ant = antes(t);
          return <Medida key={t.id} nome={t.nome} v={v} un={t.un} dif={ant == null ? undefined : Math.round((v - ant) * 100) / 100} />;
        })}
      </div>
      {aval.observacoes && <p style={{ ...apoio, marginTop: '10px', whiteSpace: 'pre-wrap' }}>{aval.observacoes}</p>}
    </div>
  );
}

// A diferença aparece sem cor de "melhorou/piorou": em tempo, menos é melhor; em salto, mais.
function Medida({ nome, v, un, dif }: { nome: string; v: number; un?: string; dif?: number }) {
  return (
    <div style={{ background: '#1A1A1A', borderRadius: '14px', padding: '10px 12px', fontFamily: FONTE }}>
      <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{nome}</p>
      <p style={{ fontSize: '20px', fontWeight: 800, color: VERMELHO }}>{v.toLocaleString('pt-BR')} <small style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{un}</small></p>
      {!!dif && <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>{dif > 0 ? '▲ +' : '▼ '}{dif.toLocaleString('pt-BR')} desde a anterior</p>}
    </div>
  );
}

function NovaAvaliacao({ atletaId, onDone }: { atletaId: string; onDone: () => void }) {
  const criar = useCreatePhysicalEval();
  const [v, setV] = useState<Record<string, string>>({ data: new Date().toLocaleDateString('en-CA'), periodo: PERIODOS[0] });
  const [aberta, setAberta] = useState(CATEGORIAS_TESTE[0].nome);
  const set = (k: string, x: string) => setV(p => ({ ...p, [k]: x }));
  const preenchidos = TODOS_TESTES.filter(t => numero(v[t.id]) !== null);
  const indice = imc(numero(v.peso), numero(v.altura));

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    const extras = Object.fromEntries(preenchidos.filter(t => !(t.id in COLUNAS_ANTIGAS)).map(t => [t.id, numero(v[t.id])!]));
    criar.mutate({
      atletaId, data: v.data, peso: v.peso, altura: v.altura, vo2: v.vo2, velocidade: v.velocidade, resistencia: v.resistencia,
      periodo: v.periodo, responsavel: v.responsavel, observacoes: v.observacoes, extras,
    }, { onSuccess: onDone });
  }

  return (
    <form onSubmit={salvar} className="nadgol-card nadgol-entra" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h3 style={titulo}>Nova avaliação</h3>
      <div style={duasColunas}>
        <Campo titulo="Data"><input type="date" required value={v.data} onChange={e => set('data', e.target.value)} style={campo} /></Campo>
        <Campo titulo="Período"><select value={v.periodo} onChange={e => set('periodo', e.target.value)} style={campo}>{PERIODOS.map(p => <option key={p}>{p}</option>)}</select></Campo>
        <Campo titulo="Responsável"><input value={v.responsavel ?? ''} maxLength={80} placeholder="Quem avaliou" onChange={e => set('responsavel', e.target.value)} style={campo} /></Campo>
      </div>
      {CATEGORIAS_TESTE.map(c => {
        const on = aberta === c.nome;
        return (
          <div key={c.nome} style={{ border: '1px solid #262626', borderRadius: '14px', overflow: 'hidden' }}>
            <button type="button" aria-expanded={on} onClick={() => setAberta(on ? '' : c.nome)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#fff', fontFamily: FONTE, fontWeight: 700, fontSize: '14px' }}>
              {c.nome}
              <ChevronDown size={16} style={{ transform: on ? 'none' : 'rotate(-90deg)', transition: 'transform 200ms' }} />
            </button>
            {on && (
              <div className="nadgol-entra" style={{ ...duasColunas, gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', padding: '0 14px 14px', alignItems: 'end' }}>
                {c.testes.map(t => (
                  <Campo key={t.id} titulo={t.un ? `${t.nome} (${t.un})` : t.nome}>
                    <input inputMode="decimal" value={v[t.id] ?? ''} placeholder="—" onChange={e => set(t.id, e.target.value)} style={campo} />
                  </Campo>
                ))}
                {c.nome === CATEGORIAS_TESTE[0].nome && <Campo titulo="IMC (calculado)"><input readOnly value={indice ?? ''} placeholder="—" style={{ ...campo, opacity: 0.6 }} /></Campo>}
              </div>
            )}
          </div>
        );
      })}
      <Campo titulo="Lesões, dores, limitações e observações"><textarea rows={3} maxLength={1000} value={v.observacoes ?? ''} onChange={e => set('observacoes', e.target.value)} style={{ ...campo, resize: 'vertical' }} /></Campo>
      <button type="submit" disabled={criar.isPending || !preenchidos.length} style={{ ...botao(true), padding: '14px', opacity: preenchidos.length ? 1 : 0.5 }}>{criar.isPending ? 'Salvando...' : 'Salvar avaliação'}</button>
    </form>
  );
}
