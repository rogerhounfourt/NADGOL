// Treino do dia (marcar exercícios e finalizar), montagem das fichas (equipe) e carga registrada.
import { useEffect, useState } from 'react';
import { Check, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { useRegistrarSessao, useSaveTreino, useSessoes, useTreinos, type Exercicio, type Treino } from '@/lib/queries';
import { Campo, FONTE, VERMELHO, apoio, botao, campo, duasColunas, titulo, rotulo } from './ui';

const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function AbaTreinoDoDia({ atletaId }: { atletaId: string }) {
  const { data: treinos = [], isLoading, isError } = useTreinos(atletaId);
  const [id, setId] = useState('');
  const treino = treinos.find(t => t.id === id) ?? treinos[0];
  if (isLoading) return <p style={apoio}>Carregando...</p>;
  if (isError) return <p role="alert" style={apoio}>Não foi possível carregar o treino.</p>;
  if (!treino) return <p style={apoio}>Nenhum treino montado ainda. A equipe monta na aba Treino.</p>;
  return (<>
    {treinos.length > 1 && <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{treinos.map(t => <button key={t.id} aria-pressed={t.id === treino.id} onClick={() => setId(t.id)} style={botao(t.id === treino.id)}>{t.titulo}</button>)}</div>}
    <Execucao key={treino.id} treino={treino} atletaId={atletaId} />
  </>);
}

function Execucao({ treino, atletaId }: { treino: Treino; atletaId: string }) {
  const registrar = useRegistrarSessao();
  const [feitos, setFeitos] = useState<number[]>([]);
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const [descanso, setDescanso] = useState<{ i: number; fim: number } | null>(null);
  const [esforco, setEsforco] = useState<number | null>(null);
  const [finalizando, setFinalizando] = useState(false);
  useEffect(() => {
    if (!inicio && !descanso) return;
    const t = setInterval(() => setAgora(Date.now()), 500);
    return () => clearInterval(t);
  }, [inicio, descanso]);

  const total = treino.exercicios.length;
  const segundos = inicio ? Math.max(0, Math.floor((agora - inicio) / 1000)) : 0;
  const marcar = (i: number) => { setInicio(x => x ?? Date.now()); setFeitos(f => (f.includes(i) ? f.filter(x => x !== i) : [...f, i])); };

  function salvar() {
    registrar.mutate({ atletaId, titulo: treino.titulo, feitos: feitos.length, total, duracaoMin: Math.min(600, Math.round(segundos / 60)), esforco },
      { onSuccess: () => { setFeitos([]); setInicio(null); setEsforco(null); setFinalizando(false); } });
  }

  return (<>
    <div style={{ background: '#fff', borderRadius: '18px', padding: '18px', color: '#0a0a0a', fontFamily: FONTE }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
        <p style={{ ...rotulo, color: '#666', margin: 0 }}>Treino de hoje</p>
        <button onClick={() => { setAgora(Date.now()); setInicio(x => (x ? null : Date.now())); }} aria-label={inicio ? 'Parar cronômetro' : 'Iniciar cronômetro'} style={{ ...botao(false), background: '#0a0a0a', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Play size={12} /> {relogio(segundos)}
        </button>
      </div>
      <p style={{ fontWeight: 900, fontSize: '30px', textTransform: 'uppercase', lineHeight: 1.1, marginTop: '8px' }}>{treino.titulo}</p>
      {treino.foco && <p style={{ fontSize: '13px', color: '#555', marginTop: '4px' }}>{treino.foco}</p>}
    </div>

    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTE, fontSize: '13px', fontWeight: 800, color: '#fff', textTransform: 'uppercase' }}>
        <span>Treino completo</span><span style={{ color: VERMELHO }}>{feitos.length} de {total} exercícios</span>
      </div>
      <div style={{ height: '6px', background: '#222', borderRadius: '3px', marginTop: '6px' }}><div style={{ width: `${total ? (feitos.length / total) * 100 : 0}%`, height: '100%', background: VERMELHO, borderRadius: '3px', transition: 'width 300ms ease-out' }} /></div>
    </div>

    {treino.exercicios.map((e, i) => {
      const ok = feitos.includes(i);
      const resta = descanso?.i === i ? Math.max(0, Math.ceil((descanso.fim - agora) / 1000)) : 0;
      return (<div key={i}>
        {e.bloco && e.bloco !== treino.exercicios[i - 1]?.bloco && <p style={{ ...titulo, fontSize: '15px', margin: '4px 0 8px' }}>{e.bloco}</p>}
        <div className="nadgol-card" style={{ padding: '14px', display: 'flex', gap: '12px', opacity: ok ? 0.65 : 1, transition: 'opacity 200ms' }}>
          <button aria-pressed={ok} aria-label={`Marcar ${e.nome} como feito`} onClick={() => marcar(i)} style={{ width: 32, height: 32, flexShrink: 0, borderRadius: '10px', cursor: 'pointer', border: `2px solid ${ok ? VERMELHO : '#444'}`, background: ok ? VERMELHO : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ok && <Check size={18} />}</button>
          <div style={{ minWidth: 0, fontFamily: FONTE }}>
            <p style={{ fontWeight: 700, fontSize: '14px', color: '#fff', textDecoration: ok ? 'line-through' : 'none' }}>{e.nome}</p>
            {e.series && <p style={{ fontWeight: 800, fontSize: '13px', color: VERMELHO }}>{e.series}</p>}
            {e.obs && <p style={{ ...apoio, fontSize: '12px' }}>{e.obs}</p>}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
              {!!e.descansoSeg && <button onClick={() => { setAgora(Date.now()); setDescanso({ i, fim: Date.now() + e.descansoSeg! * 1000 }); }} style={{ ...botao(resta > 0), padding: '6px 12px' }}>{resta > 0 ? `Descanso ${relogio(resta)}` : `▶ Descanso ${relogio(e.descansoSeg)}`}</button>}
              {e.video && /^https:\/\//.test(e.video) && <a href={e.video} target="_blank" rel="noreferrer" style={{ ...botao(false), padding: '6px 12px', textDecoration: 'none' }}>Vídeo ↗</a>}
            </div>
          </div>
        </div>
      </div>);
    })}

    {finalizando ? (
      <div className="nadgol-card nadgol-entra" style={{ padding: '16px' }}>
        <p style={{ ...titulo, fontSize: '15px' }}>Quanto o treino cansou?</p>
        <p style={{ ...apoio, marginBottom: '10px' }}>0 = nada, 10 = o máximo. Pode deixar sem marcar.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>{Array.from({ length: 11 }, (_, n) => <button key={n} aria-pressed={esforco === n} onClick={() => setEsforco(esforco === n ? null : n)} style={{ ...botao(esforco === n), width: 44, padding: '10px 0' }}>{n}</button>)}</div>
        <button disabled={registrar.isPending} onClick={salvar} style={{ ...botao(true), width: '100%', padding: '14px', marginTop: '14px' }}>{registrar.isPending ? 'Salvando...' : 'Salvar treino'}</button>
      </div>
    ) : (
      <button disabled={!feitos.length} onClick={() => setFinalizando(true)} style={{ ...botao(true), padding: '15px', fontSize: '14px', opacity: feitos.length ? 1 : 0.5 }}>Finalizar treino</button>
    )}
  </>);
}

export function AbaFichasDeTreino({ atletaId, equipe }: { atletaId: string; equipe: boolean }) {
  const { data: treinos = [], isLoading, isError } = useTreinos(atletaId);
  const [editando, setEditando] = useState<Treino | 'novo' | null>(null);
  if (editando) return <Editor atletaId={atletaId} treino={editando === 'novo' ? undefined : editando} onClose={() => setEditando(null)} />;
  return (<>
    {equipe && <button onClick={() => setEditando('novo')} style={{ ...botao(true), alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Plus size={14} /> Novo treino</button>}
    {isLoading && <p style={apoio}>Carregando...</p>}
    {isError && <p role="alert" style={apoio}>Não foi possível carregar os treinos.</p>}
    {!isLoading && !isError && !treinos.length && <p style={apoio}>Nenhum treino montado ainda.</p>}
    {treinos.map(t => (
      <div key={t.id} className="nadgol-card" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', fontFamily: FONTE }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontWeight: 800, fontSize: '15px', color: '#fff' }}>{t.titulo}</p>
          <p style={{ ...apoio, fontSize: '12px' }}>{[t.foco, `${t.exercicios.length} exercício${t.exercicios.length === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}</p>
        </div>
        {equipe && <button onClick={() => setEditando(t)} aria-label={`Editar ${t.titulo}`} style={{ ...botao(false), padding: '10px' }}><Pencil size={15} /></button>}
      </div>
    ))}
  </>);
}

function Editor({ atletaId, treino, onClose }: { atletaId: string; treino?: Treino; onClose: () => void }) {
  const salvar = useSaveTreino();
  const [nome, setNome] = useState(treino?.titulo ?? '');
  const [foco, setFoco] = useState(treino?.foco ?? '');
  const [itens, setItens] = useState<Exercicio[]>(treino?.exercicios.length ? treino.exercicios : [{ nome: '' }]);
  const muda = (i: number, x: Partial<Exercicio>) => setItens(l => l.map((e, k) => (k === i ? { ...e, ...x } : e)));
  const validos = itens.filter(e => e.nome.trim());
  const texto = (t: string, v: string | undefined, f: (x: string) => void, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <Campo titulo={t}><input {...extra} value={v ?? ''} onChange={e => f(e.target.value)} style={campo} /></Campo>
  );
  return (
    <form className="nadgol-entra" onSubmit={e => { e.preventDefault(); salvar.mutate({ atletaId, treino: { id: treino?.id, titulo: nome, foco, exercicios: validos } }, { onSuccess: onClose }); }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h3 style={titulo}>{treino ? 'Editar treino' : 'Novo treino'}</h3>
      {texto('Nome *', nome, setNome, { required: true, maxLength: 80, placeholder: 'Dia 1 · Força' })}
      {texto('Foco', foco, setFoco, { maxLength: 120, placeholder: 'Manutenção e preparação' })}
      {itens.map((ex, i) => (
        <div key={i} className="nadgol-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={rotulo}>Exercício {i + 1}</span>
            <button type="button" aria-label={`Remover exercício ${i + 1}`} onClick={() => setItens(l => l.filter((_, k) => k !== i))} style={{ ...botao(false), padding: '8px' }}><Trash2 size={14} /></button>
          </div>
          {texto('Nome do exercício', ex.nome, x => muda(i, { nome: x }), { maxLength: 100, placeholder: 'Agachamento livre' })}
          <div style={duasColunas}>
            {texto('Bloco', ex.bloco, x => muda(i, { bloco: x }), { maxLength: 60, placeholder: 'Fundamento' })}
            {texto('Séries x repetições', ex.series, x => muda(i, { series: x }), { maxLength: 40, placeholder: '3x 8' })}
            {texto('Descanso (segundos)', ex.descansoSeg ? String(ex.descansoSeg) : '', x => muda(i, { descansoSeg: Math.min(600, Number(x.replace(/\D/g, ''))) || undefined }), { inputMode: 'numeric', placeholder: '60' })}
          </div>
          {texto('Orientação', ex.obs, x => muda(i, { obs: x }), { maxLength: 200, placeholder: 'Carga moderada, técnica perfeita' })}
          {texto('Link do vídeo (https)', ex.video, x => muda(i, { video: x }), { maxLength: 300, type: 'url' })}
        </div>
      ))}
      <button type="button" disabled={itens.length >= 30} onClick={() => setItens(l => [...l, { nome: '', bloco: l[l.length - 1]?.bloco }])} style={botao(false)}>+ Exercício</button>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="button" onClick={onClose} style={{ ...botao(false), flex: 1, padding: '14px' }}>Cancelar</button>
        <button type="submit" disabled={salvar.isPending || !nome.trim() || !validos.length} style={{ ...botao(true), flex: 2, padding: '14px', opacity: nome.trim() && validos.length ? 1 : 0.5 }}>{salvar.isPending ? 'Salvando...' : 'Salvar treino'}</button>
      </div>
      {treino && <button type="button" onClick={() => { if (window.confirm('Apagar este treino? As sessões já feitas continuam registradas.')) salvar.mutate({ atletaId, treino, apagar: true }, { onSuccess: onClose }); }} style={{ ...botao(false), color: '#ff5555', alignSelf: 'flex-start' }}>Apagar treino</button>}
    </form>
  );
}

export function AbaCarga({ atletaId }: { atletaId: string }) {
  const { data: sessoes = [], isLoading, isError } = useSessoes(atletaId);
  if (isLoading) return <p style={apoio}>Carregando...</p>;
  if (isError) return <p role="alert" style={apoio}>Não foi possível carregar a carga.</p>;
  if (!sessoes.length) return <p style={apoio}>Nenhum treino finalizado ainda.</p>;
  return (<>
    <p style={apoio}>O que foi registrado ao finalizar cada treino.</p>
    {sessoes.map(s => (
      <div key={s.id} className="nadgol-card" style={{ padding: '14px 16px', fontFamily: FONTE }}>
        <p style={{ ...rotulo, color: VERMELHO, marginBottom: '4px' }}>{new Date(`${s.data}T12:00:00`).toLocaleDateString('pt-BR')}</p>
        <p style={{ fontWeight: 700, fontSize: '14px', color: '#fff' }}>{s.titulo}</p>
        <p style={apoio}>{s.feitos} de {s.total} exercícios · {s.duracaoMin} min · esforço {s.esforco ?? '—'}{s.esforco !== null && '/10'}</p>
      </div>
    ))}
  </>);
}
