import { useState } from 'react';
import { getCategory, getAge } from '@/lib/data';
import { useApp } from '@/contexts/AppContext';
import { useAthletes, useClasses, useDeactivateAthlete, useAthleteMetrics, useFicha } from '@/lib/queries';
import AvatarAtleta from '@/components/AvatarAtleta';
import ReportButton from '@/components/ReportButton';
import { relatorioEscola } from '@/lib/relatorios';
import AtletaPerfil from '@/components/atleta/AtletaPerfil';
import AtletaWizard from '@/components/atleta/AtletaWizard';
import { STATUS_ATLETA } from '@/components/atleta/status';
import { VERMELHO, FONTE, botao, campo } from '@/components/atleta/ui';
import { Loading, Empty, ErrorState } from '@/components/PageState';
import { Search, Plus, ChevronRight } from 'lucide-react';

const ehDemo = (nome: string) => /DEMONSTRAÇÃO|Exemplo/i.test(nome);

export default function Athletes() {
  const [search, setSearch] = useState('');
  const [posicao, setPosicao] = useState('Todos');
  const [categoria, setCategoria] = useState('');
  const [status, setStatus] = useState('');
  const [mostrarDemo, setMostrarDemo] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formulario, setFormulario] = useState<'novo' | 'editar' | null>(null);
  const { currentUser, demo } = useApp();
  const { data: athletes = [], isLoading, isError, refetch } = useAthletes();
  const { data: classes = [] } = useClasses();
  const metricas = useAthleteMetrics();
  const desativar = useDeactivateAthlete();
  const role = currentUser?.role ?? 'athlete';
  const canEdit = role === 'admin' || role === 'coach';
  // Aluno e responsável só enxergam o(s) próprio(s) cadastro(s) (regra do banco), então podem editar o que aparece.
  const podeEditarCadastro = canEdit || role === 'parent' || role === 'athlete';
  const selected = athletes.find(a => a.id === selectedId) ?? null;
  const ficha = useFicha(selected?.id ?? '');
  const metrica = (id: string) => metricas.data?.find(m => m.id === id);

  const posicoes = ['Todos', ...Array.from(new Set(athletes.map(a => a.position).filter(p => p && p !== '—'))).sort()];
  const categorias = Array.from(new Set(athletes.map(a => getCategory(a.birthYear)))).sort();
  const filtered = athletes.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase())
    && (posicao === 'Todos' || a.position === posicao)
    && (!categoria || getCategory(a.birthYear) === categoria)
    && (!status || a.status === status)
    && (mostrarDemo || !ehDemo(a.name)));

  if (selected) {
    // Na edição, espera a ficha chegar para o formulário não abrir vazio.
    const abrirFormulario = formulario === 'editar' && (demo || !ficha.isLoading);
    return (<>
      <AtletaPerfil atleta={selected} ficha={ficha.data} fichaErro={ficha.isError} role={role} jogos={metrica(selected.id)?.jogos}
        onBack={() => setSelectedId(null)}
        onEdit={podeEditarCadastro ? () => setFormulario('editar') : undefined}
        onDeactivate={canEdit ? () => { if (window.confirm('Deseja desativar este aluno? O historico sera preservado.')) { desativar.mutate(selected.id); setSelectedId(null); } } : undefined} />
      {abrirFormulario && <AtletaWizard atleta={selected} ficha={ficha.data} classes={classes} role={role} onClose={() => setFormulario(null)} />}
    </>);
  }

  const seletor: React.CSSProperties = { ...campo, padding: '10px 12px', fontSize: '12px', flex: 1, minWidth: '140px', width: 'auto' };

  return (
    <div style={{ padding: '16px', maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ borderLeft: `4px solid ${VERMELHO}`, paddingLeft: '12px', marginBottom: '16px' }}>
        <h2 style={{ fontFamily: FONTE, fontWeight: 800, fontSize: '24px', color: '#fff', textTransform: 'uppercase', lineHeight: 1.1 }}>
          {canEdit ? 'Atletas cadastrados' : role === 'parent' ? 'Meus atletas' : 'Meu cadastro'}
        </h2>
        <p style={{ fontFamily: FONTE, fontSize: '11px', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1.5px', marginTop: '4px' }}>
          {filtered.length} atleta{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      {canEdit && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
          <button onClick={() => setFormulario('novo')} style={{ ...botao(true), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '15px', fontSize: '14px' }}>
            <Plus size={18} /> Novo Atleta
          </button>
          <ReportButton label="Relatório PDF" disabled={!metricas.data?.length} onClick={() => relatorioEscola({ escola: currentUser?.escolaNome ?? 'Nadgol Academy', atletas: metricas.data ?? [] })} />
        </div>
      )}

      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar atleta..." aria-label="Buscar atleta" style={{ ...campo, paddingLeft: '40px' }} />
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
        {posicoes.map(p => <button key={p} aria-pressed={posicao === p} onClick={() => setPosicao(p)} style={botao(posicao === p)}>{p}</button>)}
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <select aria-label="Categoria" value={categoria} onChange={e => setCategoria(e.target.value)} style={seletor}>
          <option value="">Categoria: todas</option>
          {categorias.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)} style={seletor}>
          <option value="">Status: todos</option>
          {Object.entries(STATUS_ATLETA).map(([id, s]) => <option key={id} value={id}>{s.nome}</option>)}
        </select>
      </div>

      {athletes.some(a => ehDemo(a.name)) && (
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', cursor: 'pointer', fontFamily: FONTE, fontSize: '13px', color: 'rgba(255,255,255,0.65)' }}>
          <input type="checkbox" checked={mostrarDemo} onChange={e => setMostrarDemo(e.target.checked)} style={{ width: 20, height: 20, flexShrink: 0, accentColor: VERMELHO }} />
          Mostrar atletas de demonstração (rotulados, separados dos reais)
        </label>
      )}

      {isLoading && <Loading label="Carregando atletas..." />}
      {isError && <ErrorState onRetry={() => void refetch()} />}
      {!isLoading && !isError && filtered.length === 0 && (
        <Empty title={athletes.length ? 'Nenhum atleta nesse filtro' : 'Nenhum atleta cadastrado'} hint={athletes.length ? 'Ajuste a busca ou os filtros.' : canEdit ? 'Use "Novo Atleta" para cadastrar o primeiro.' : undefined} />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {filtered.map(a => {
          const st = STATUS_ATLETA[a.status];
          const m = metrica(a.id);
          return (
            <button key={a.id} className="nadgol-card" onClick={() => setSelectedId(a.id)} style={{ padding: '16px', cursor: 'pointer', textAlign: 'left', width: '100%', minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <AvatarAtleta nome={a.name} foto={a.photo} tamanho={56} ativo={a.status === 'active'} borda={`2px solid ${VERMELHO}`} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontFamily: FONTE, fontWeight: 700, fontSize: '15px', color: '#fff', overflowWrap: 'anywhere' }}>{a.name}</span>
                  {ehDemo(a.name) && <span style={{ display: 'inline-block', background: VERMELHO, color: '#fff', fontFamily: FONTE, fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', letterSpacing: '1px', margin: '2px 0' }}>DEMONSTRAÇÃO</span>}
                  <span style={{ display: 'block', fontFamily: FONTE, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{a.position} · {getCategory(a.birthYear)} · {getAge(a.birthDate)} anos</span>
                </span>
                <ChevronRight size={18} color="rgba(255,255,255,0.25)" />
              </span>
              <span style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '12px' }}>
                {[['Presença', `${a.attendance ?? 0}%`], ['Jogos', m?.jogos ?? '—'], ['NadScore', m?.nadscore ?? '—']].map(([label, value]) => (
                  <span key={label} style={{ background: '#1A1A1A', borderRadius: '14px', padding: '10px 6px', textAlign: 'center' }}>
                    <span style={{ display: 'block', fontFamily: FONTE, fontWeight: 800, fontSize: '18px', color: VERMELHO }}>{value}</span>
                    <span style={{ display: 'block', fontFamily: FONTE, fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{label}</span>
                  </span>
                ))}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '12px' }}>
                <span style={{ fontFamily: FONTE, fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{a.status === 'at_club' && a.clubeAtualNome ? a.clubeAtualNome : a.unit}</span>
                <span style={{ fontFamily: FONTE, fontSize: '11px', color: st.cor, background: st.fundo, padding: '3px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {a.status === 'at_club' && a.clubeAtualEscudo && <img src={a.clubeAtualEscudo} alt="" style={{ width: 14, height: 14, objectFit: 'contain' }} />}
                  {st.nome}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {formulario === 'novo' && <AtletaWizard ficha={{}} classes={classes} role={role} onClose={() => setFormulario(null)} />}
    </div>
  );
}
