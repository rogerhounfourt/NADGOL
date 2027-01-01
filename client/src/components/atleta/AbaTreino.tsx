// Treino do dia (marcar exercícios e finalizar), montagem das fichas (equipe) e carga registrada.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronRight, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import Boneco from './Boneco';
import { BIBLIOTECA, MODELO, MUSCULOS, emBlocos, miniaturaYouTube, musculoDe, proximoTreino } from '@/lib/treino';
import { numero } from '@/lib/testes';
import { useNota, useRegistrarSessao, useSaveNota, useSaveTreino, useSessoes, useTreinos, type Exercicio, type Treino } from '@/lib/queries';
import { Campo, FONTE, VERMELHO, apoio, botao, campo, duasColunas, titulo, rotulo } from './ui';

const rolar = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'center' });
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function AbaTreinoDoDia({ atletaId, equipe, categoria }: { atletaId: string; equipe: boolean; categoria: string }) {
  const { data: treinos = [], isLoading, isError } = useTreinos(atletaId);
  const { data: sessoes = [] } = useSessoes(atletaId);
  const salvar = useSaveTreino();
  const [id, setId] = useState('');
  const [editando, setEditando] = useState(false);
  const treino = treinos.find(t => t.id === id) ?? treinos[proximoTreino(treinos, sessoes[0]?.titulo)];

  async function montarModelo() {
    // um por vez, para os dias ficarem na ordem de criação
    for (const t of MODELO) await salvar.mutateAsync({ atletaId, treino: t }).catch(() => {});
  }

  if (isLoading) return <p style={apoio}>Carregando...</p>;
  if (isError) return <p role="alert" style={apoio}>Não foi possível carregar o treino.</p>;
  if (!treino) return (<>
    <p style={apoio}>Este atleta ainda não tem treino montado.</p>
    {equipe && <button disabled={salvar.isPending} onClick={montarModelo} style={{ ...botao(true), padding: '14px' }}>{salvar.isPending ? 'Montando...' : 'Montar Dia 1, 2 e 3 com o modelo'}</button>}
    {equipe && <p style={apoio}>Depois é só editar cada dia na aba Treino.</p>}
  </>);
  if (editando) return <Editor atletaId={atletaId} treino={treino} onClose={() => setEditando(false)} />;
  return (<>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
      <div style={{ borderLeft: `3px solid ${VERMELHO}`, paddingLeft: '10px' }}>
        <h3 style={titulo}>Ficha de treino</h3>
        {treino.foco && <p style={{ ...apoio, fontSize: '12px' }}>{treino.foco}</p>}
      </div>
      {equipe && <button onClick={() => setEditando(true)} style={{ ...botao(false), display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}><Pencil size={12} /> Editar</button>}
    </div>
    {treinos.length > 1 && <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>{treinos.map(t => <button key={t.id} aria-pressed={t.id === treino.id} onClick={() => setId(t.id)} style={{ ...botao(t.id === treino.id), flexShrink: 0 }}>{t.titulo}</button>)}</div>}
    <Execucao key={treino.id} treino={treino} atletaId={atletaId} equipe={equipe} categoria={categoria} />
  </>);
}

function Execucao({ treino, atletaId, equipe, categoria }: { treino: Treino; atletaId: string; equipe: boolean; categoria: string }) {
  const registrar = useRegistrarSessao();
  const [feitos, setFeitos] = useState<number[]>([]);
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const [descanso, setDescanso] = useState<{ i: number; fim: number } | null>(null);
  const [esforco, setEsforco] = useState<number | null>(null);
  const [finalizando, setFinalizando] = useState(false);
  const [fechados, setFechados] = useState<string[]>([]);
  const [aberto, setAberto] = useState<number | null>(null);
  useEffect(() => {
    if (!inicio && !descanso) return;
    const t = setInterval(() => setAgora(Date.now()), 500);
    return () => clearInterval(t);
  }, [inicio, descanso]);

  const total = treino.exercicios.length;
  const segundos = inicio ? Math.max(0, Math.floor((agora - inicio) / 1000)) : 0;
  const marcar = (i: number) => { setInicio(x => x ?? Date.now()); setFeitos(f => (f.includes(i) ? f.filter(x => x !== i) : [...f, i])); };

  function salvar() {
    registrar.mutate({ atletaId, titulo: treino.titulo, feitos: feitos.length, total, duracaoMin: Math.min(600, Math.round(segundos / 60)), esforco,
      cargas: Object.fromEntries(treino.exercicios.filter((e, i) => e.cargaKg && feitos.includes(i)).map(e => [e.nome, e.cargaKg!])) },
      { onSuccess: () => { setFeitos([]); setInicio(null); setEsforco(null); setFinalizando(false); } });
  }

  return (<>
    <div style={{ background: '#fff', borderRadius: '18px', padding: '18px', color: '#0a0a0a', fontFamily: FONTE }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
        <p style={{ ...rotulo, color: '#666', margin: 0 }}>Treino de hoje · {categoria}</p>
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

    {emBlocos(treino.exercicios).map((bloco, n) => {
      const fechado = fechados.includes(bloco.nome);
      return (<div key={`${bloco.nome}-${n}`} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button aria-expanded={!fechado} onClick={() => setFechados(f => (fechado ? f.filter(x => x !== bloco.nome) : [...f, bloco.nome]))} style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', background: '#fff', border: 'none', borderRadius: '18px', padding: '14px', cursor: 'pointer', color: '#0a0a0a', fontFamily: FONTE }}>
          <span style={{ width: 38, height: 38, borderRadius: '50%', background: VERMELHO, color: '#fff', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n + 1}</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontWeight: 900, fontSize: '16px', textTransform: 'uppercase' }}>{bloco.nome}</span>
            <span style={{ display: 'block', fontSize: '11px', color: '#666', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{bloco.itens.map(x => x.ex.nome).join(' · ')}</span>
          </span>
          <span style={{ background: '#fbe4e4', color: VERMELHO, borderRadius: '10px', padding: '6px 10px', fontWeight: 800, fontSize: '11px', whiteSpace: 'nowrap' }}>{bloco.itens.length} EX.</span>
          <ChevronDown size={16} style={{ transform: fechado ? 'rotate(-90deg)' : 'none', transition: 'transform 200ms', flexShrink: 0 }} />
        </button>
        {!fechado && bloco.itens.map(({ ex: e, i }) => {
          const ok = feitos.includes(i);
          const resta = descanso?.i === i ? Math.max(0, Math.ceil((descanso.fim - agora) / 1000)) : 0;
          return (
            <div key={i} className="nadgol-card nadgol-entra" style={{ padding: '14px', display: 'flex', gap: '12px', opacity: ok ? 0.65 : 1, transition: 'opacity 200ms' }}>
              <button aria-pressed={ok} aria-label={`Marcar ${e.nome} como feito`} onClick={() => marcar(i)} style={{ width: 32, height: 32, flexShrink: 0, borderRadius: '10px', cursor: 'pointer', border: `2px solid ${ok ? VERMELHO : '#444'}`, background: ok ? VERMELHO : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ok && <Check size={18} />}</button>
              <div style={{ minWidth: 0, flex: 1, fontFamily: FONTE }}>
                <button onClick={() => setAberto(i)} aria-label={`Ver ${e.nome}`} style={{ display: 'flex', width: '100%', gap: '8px', alignItems: 'center', textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: FONTE }}>
                  <Miniatura ex={e} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 700, fontSize: '14px', color: '#fff', textDecoration: ok ? 'line-through' : 'none' }}>{e.nome}</span>
                    <span style={{ display: 'block', fontWeight: 800, fontSize: '13px', color: VERMELHO }}>{[e.series, e.cargaKg && `${e.cargaKg} kg`].filter(Boolean).join(' · ')}</span>
                  </span>
                  <ChevronRight size={16} color="#888" />
                </button>
                {e.obs && <p style={{ ...apoio, fontSize: '12px' }}>{e.obs}</p>}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                  {!!e.descansoSeg && <button onClick={() => { setAgora(Date.now()); setDescanso({ i, fim: Date.now() + e.descansoSeg! * 1000 }); }} style={{ ...botao(resta > 0), padding: '6px 12px' }}>{resta > 0 ? `Descanso ${relogio(resta)}` : `▶ Descanso ${relogio(e.descansoSeg)}`}</button>}
                  {e.video && /^https:\/\//.test(e.video) && <a href={e.video} target="_blank" rel="noreferrer" style={{ ...botao(false), padding: '6px 12px', textDecoration: 'none' }}>Vídeo ↗</a>}
                </div>
              </div>
            </div>
          );
        })}
      </div>);
    })}

    {aberto !== null && treino.exercicios[aberto] && <Detalhe treino={treino} indice={aberto} atletaId={atletaId} equipe={equipe} onClose={() => setAberto(null)} />}

    {finalizando ? (
      <div ref={rolar} className="nadgol-card nadgol-entra" style={{ padding: '16px' }}>
        <p style={{ ...titulo, fontSize: '15px' }}>Quanto o treino cansou?</p>
        <p style={{ ...apoio, marginBottom: '10px' }}>0 = nada, 10 = o máximo. Pode deixar sem marcar.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>{Array.from({ length: 11 }, (_, n) => <button key={n} aria-pressed={esforco === n} onClick={() => setEsforco(esforco === n ? null : n)} style={{ ...botao(esforco === n), width: 44, padding: '10px 0' }}>{n}</button>)}</div>
        <button disabled={registrar.isPending} onClick={salvar} style={{ ...botao(true), width: '100%', padding: '14px', marginTop: '14px' }}>{registrar.isPending ? 'Salvando...' : 'Salvar treino'}</button>
      </div>
    ) : (
      <>
        <div style={{ height: '56px' }} />
        {/* no body: a animação de entrada e a rolagem do layout impedem fixar o botão aqui dentro */}
        {createPortal(
          <button disabled={!feitos.length} onClick={() => setFinalizando(true)} style={{ ...botao(true), position: 'fixed', left: '50%', translate: '-50% 0', width: 'min(calc(100% - 32px), 728px)', bottom: 'calc(100px + env(safe-area-inset-bottom))', zIndex: 39, padding: '15px', fontSize: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.6)', background: feitos.length ? VERMELHO : '#5a2424' }}>Finalizar treino</button>,
          document.body,
        )}
      </>
    )}
  </>);
}

function Detalhe({ treino, indice, atletaId, equipe, onClose }: { treino: Treino; indice: number; atletaId: string; equipe: boolean; onClose: () => void }) {
  const ex = treino.exercicios[indice];
  const salvar = useSaveTreino();
  const { data: sessoes = [] } = useSessoes(atletaId);
  const [series, setSeries] = useState(ex.series ?? '');
  const [carga, setCarga] = useState(ex.cargaKg ? String(ex.cargaKg) : '');
  const [descanso, setDescanso] = useState(ex.descansoSeg ? String(ex.descansoSeg) : '');
  const historico = sessoes.filter(s => s.cargas?.[ex.nome] != null);

  function gravar(e: React.FormEvent) {
    e.preventDefault();
    const kg = numero(carga);
    const exercicios = treino.exercicios.map((x, i) => (i === indice
      ? { ...x, series: series.trim() || undefined, cargaKg: kg && kg > 0 && kg <= 500 ? kg : undefined, descansoSeg: Math.min(600, Number(descanso.replace(/\D/g, ''))) || undefined }
      : x));
    salvar.mutate({ atletaId, treino: { ...treino, exercicios } }, { onSuccess: onClose });
  }

  function trocar(nome: string) {
    // carga, orientação e vídeo eram do exercício antigo
    const exercicios = treino.exercicios.map((x, i) => (i === indice ? { bloco: x.bloco, series: x.series, descansoSeg: x.descansoSeg, nome, musculo: musculoDe(nome) } : x));
    salvar.mutate({ atletaId, treino: { ...treino, exercicios } }, { onSuccess: onClose });
  }

  return (
    <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent onOpenAutoFocus={e => e.preventDefault()} style={{ background: '#111', border: '1px solid #262626', borderRadius: '18px', maxHeight: '85vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <DialogTitle style={titulo}>{ex.nome}</DialogTitle>
          <DialogDescription style={{ ...apoio, color: VERMELHO, fontWeight: 700 }}>{ex.musculo ?? ex.bloco ?? 'Exercício'}</DialogDescription>
        </div>
        <form onSubmit={gravar} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Campo titulo="Séries x repetições"><input readOnly={!equipe} value={series} maxLength={40} onChange={e => setSeries(e.target.value)} style={campo} /></Campo>
            <Campo titulo="Carga (kg)"><input readOnly={!equipe} inputMode="decimal" value={carga} placeholder="—" onChange={e => setCarga(e.target.value)} style={campo} /></Campo>
          </div>
          <Campo titulo="Descanso entre séries (s)"><input readOnly={!equipe} inputMode="numeric" value={descanso} placeholder="60" onChange={e => setDescanso(e.target.value)} style={campo} /></Campo>
          {equipe && <button type="submit" disabled={salvar.isPending} style={{ ...botao(true), padding: '13px' }}>{salvar.isPending ? 'Salvando...' : 'Salvar na ficha'}</button>}
        </form>
        {ex.obs && <p style={apoio}>{ex.obs}</p>}
        <Boneco musculo={ex.musculo} />
        <Anotacao atletaId={atletaId} exercicio={ex.nome} />
        <div>
          <p style={rotulo}>Evolução de carga</p>
          {historico.length
            ? historico.slice(0, 10).map(s => <p key={s.id} style={apoio}>{new Date(`${s.data}T12:00:00`).toLocaleDateString('pt-BR')} · {s.cargas![ex.nome].toLocaleString('pt-BR')} kg</p>)
            : <p style={apoio}>Aparece aqui depois de finalizar treinos com carga preenchida.</p>}
        </div>
        {equipe && (
          <Campo titulo="Trocar exercício">
            <select value="" disabled={salvar.isPending} onChange={e => trocar(e.target.value)} style={campo}>
              <option value="">Escolher outro...</option>
              {Object.entries(BIBLIOTECA).sort(([a]) => (a === ex.musculo ? -1 : 0)).map(([m, nomes]) => (
                <optgroup key={m} label={m}>{nomes.filter(n => n !== ex.nome).map(n => <option key={n}>{n}</option>)}</optgroup>
              ))}
            </select>
          </Campo>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Miniatura({ ex }: { ex: Exercicio }) {
  const img = miniaturaYouTube(ex.video);
  const caixa: React.CSSProperties = { width: 44, height: 44, borderRadius: '10px', flexShrink: 0, objectFit: 'cover', background: '#222' };
  if (img) return <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" style={caixa} />;
  return <span aria-hidden style={{ ...caixa, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontWeight: 800, fontSize: '13px' }}>{ex.nome.slice(0, 2).toUpperCase()}</span>;
}

function Anotacao({ atletaId, exercicio }: { atletaId: string; exercicio: string }) {
  const { data, isLoading, isError } = useNota(atletaId, exercicio);
  const salvar = useSaveNota();
  const [texto, setTexto] = useState<string | null>(null);
  const valor = texto ?? data ?? '';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Campo titulo="Minhas anotações">
        <textarea rows={2} maxLength={1000} disabled={isLoading || isError} value={valor} placeholder={isError ? 'Não foi possível carregar.' : 'Como foi, dor, ajuste...'} onChange={e => setTexto(e.target.value)} style={{ ...campo, resize: 'vertical' }} />
      </Campo>
      {texto !== null && texto !== data && <button type="button" disabled={salvar.isPending} onClick={() => salvar.mutate({ atletaId, exercicio, nota: valor })} style={{ ...botao(false), alignSelf: 'flex-start' }}>Salvar anotação</button>}
    </div>
  );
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
      <datalist id="exercicios">{Object.values(BIBLIOTECA).flat().map(n => <option key={n} value={n} />)}</datalist>
      {itens.map((ex, i) => (
        <div key={i} className="nadgol-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={rotulo}>Exercício {i + 1}</span>
            <button type="button" aria-label={`Remover exercício ${i + 1}`} onClick={() => setItens(l => l.filter((_, k) => k !== i))} style={{ ...botao(false), padding: '8px' }}><Trash2 size={14} /></button>
          </div>
          {texto('Nome do exercício', ex.nome, x => muda(i, { nome: x, musculo: musculoDe(x) ?? ex.musculo }), { maxLength: 100, placeholder: 'Agachamento livre', list: 'exercicios' })}
          <Campo titulo="Músculo principal (pinta o boneco)"><select value={ex.musculo ?? ''} onChange={e => muda(i, { musculo: e.target.value || undefined })} style={campo}><option value="">—</option>{MUSCULOS.map(m => <option key={m}>{m}</option>)}</select></Campo>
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
