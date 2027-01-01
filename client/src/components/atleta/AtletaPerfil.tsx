// Ficha completa do atleta: cabeçalho com números e abas.
import { useState } from 'react';
import { Camera, ChevronLeft, Pencil, Trash2 } from 'lucide-react';
import AvatarAtleta from '@/components/AvatarAtleta';
import FormModal from '@/components/FormModal';
import { getAge, getCategory, type Athlete, type UserRole } from '@/lib/data';
import { useAthleteFees, useCreatePhysicalEval, useJourney, usePhysicalEvals, useSaveFicha } from '@/lib/queries';
import { MATERIAS, NOTA_MINIMA, QUALIDADES_FISICAS, mediaNotas, type Ficha } from '@/lib/ficha';
import { Bloco, FONTE, Numero, VERMELHO, botao, campo, duasColunas, rotulo } from './ui';
import { STATUS_ATLETA } from './status';

const data = (d?: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR') : '—');
const titulo: React.CSSProperties = { fontFamily: FONTE, fontWeight: 800, fontSize: '18px', color: '#fff', textTransform: 'uppercase' };
const apoio: React.CSSProperties = { fontFamily: FONTE, fontSize: '13px', color: 'rgba(255,255,255,0.5)' };

export default function AtletaPerfil({ atleta, ficha, fichaErro, role, jogos, onBack, onEdit, onDeactivate }: {
  atleta: Athlete; ficha?: Ficha; fichaErro: boolean; role: UserRole; jogos?: number;
  onBack: () => void; onEdit?: () => void; onDeactivate?: () => void;
}) {
  const equipe = role === 'admin' || role === 'coach';
  const abas = ['Ficha', 'Performance Física', 'Boletim', ...(role === 'admin' || role === 'parent' ? ['Financeiro'] : []), 'Jornada'];
  const [aba, setAba] = useState('Ficha');
  const st = STATUS_ATLETA[atleta.status];

  return (
    <div style={{ padding: '16px', maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div><button onClick={onBack} style={{ ...botao(false), display: 'inline-flex', alignItems: 'center', gap: '4px' }}><ChevronLeft size={16} /> Voltar</button></div>

      <div className="nadgol-card" style={{ padding: '18px', borderLeft: `4px solid ${VERMELHO}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <AvatarAtleta nome={atleta.name} foto={atleta.photo} tamanho={76} borda={`2px solid ${VERMELHO}`} />
            {onEdit && <button onClick={onEdit} aria-label="Trocar foto" style={{ position: 'absolute', right: -4, bottom: -4, width: 30, height: 30, borderRadius: '50%', border: 'none', background: VERMELHO, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Camera size={14} /></button>}
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ ...titulo, fontSize: '22px', lineHeight: 1.1, overflowWrap: 'anywhere' }}>{atleta.name}</h2>
            <p style={{ fontFamily: FONTE, fontSize: '13px', color: VERMELHO, marginTop: '4px' }}>{atleta.position} · {getCategory(atleta.birthYear)} · {getAge(atleta.birthDate)} anos</p>
            <span style={{ display: 'inline-block', marginTop: '6px', fontFamily: FONTE, fontSize: '11px', color: st.cor, background: st.fundo, padding: '3px 10px', borderRadius: '999px' }}>{st.nome}</span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '18px' }}>
          <Numero titulo="Peso (kg)" valor={atleta.weight || '—'} />
          <Numero titulo="Altura (cm)" valor={atleta.height || '—'} />
          <Numero titulo="Jogos" valor={jogos ?? '—'} />
          <Numero titulo="Presença" valor={`${atleta.attendance ?? 0}%`} />
        </div>
        {!!ficha?.momentos?.length && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '14px' }}>
            {ficha.momentos.map(m => <span key={m} style={{ ...botao(true), cursor: 'default', padding: '6px 12px', fontSize: '11px' }}>{m}</span>)}
          </div>
        )}
      </div>

      <div role="tablist" style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {abas.map(a => <button key={a} role="tab" aria-selected={aba === a} onClick={() => setAba(a)} style={botao(aba === a)}>{a}</button>)}
      </div>

      {fichaErro && (aba === 'Ficha' || aba === 'Boletim') && <p role="alert" style={apoio}>A ficha complementar ainda não está disponível no banco de dados.</p>}

      {aba === 'Ficha' && <AbaFicha atleta={atleta} ficha={ficha} onEdit={onEdit} onDeactivate={onDeactivate} />}
      {aba === 'Performance Física' && <AbaFisica atleta={atleta} equipe={equipe} />}
      {aba === 'Boletim' && <AbaBoletim atletaId={atleta.id} ficha={ficha} equipe={equipe} />}
      {aba === 'Financeiro' && <AbaFinanceiro atletaId={atleta.id} />}
      {aba === 'Jornada' && <AbaJornada atletaId={atleta.id} />}
    </div>
  );
}

function AbaFicha({ atleta, ficha, onEdit, onDeactivate }: { atleta: Athlete; ficha?: Ficha; onEdit?: () => void; onDeactivate?: () => void }) {
  const perfil = QUALIDADES_FISICAS.filter(q => ficha?.perfil?.[q] !== undefined);
  const saude: [string, string | undefined][] = [
    ['Pontos fortes', ficha?.qualidades], ['Dificuldades', ficha?.dificuldades], ['Histórico de lesões', ficha?.lesoes],
    ['Restrições e orientações', ficha?.restricoes], ['Necessidades específicas', ficha?.necessidades], ['Histórico de clubes', ficha?.historicoClubes],
    ['Observações', atleta.observations],
  ];
  return (<>
    {onEdit && <button onClick={onEdit} style={{ ...botao(true), alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '8px' }}><Pencil size={14} /> Editar cadastro</button>}
    <div style={duasColunas}>
      <Bloco titulo="Data de nasc." valor={data(atleta.birthDate)} />
      <Bloco titulo="Sexo" valor={ficha?.sexo} />
      <Bloco titulo="Modalidade" valor={ficha?.modalidade} />
      <Bloco titulo="Pé dominante" valor={atleta.dominantFoot} />
      <Bloco titulo="Unidade" valor={atleta.unit} />
      <Bloco titulo="Telefone" valor={atleta.phone} />
      <Bloco titulo="Responsável" valor={ficha?.responsavelNome} />
      <Bloco titulo="Clube que torce" valor={atleta.favoriteClub} />
      <Bloco titulo="Clube atual" valor={atleta.clubeAtualNome} />
      <Bloco titulo="Nível de experiência" valor={ficha?.nivel} />
      <Bloco titulo="Tempo de prática" valor={ficha?.tempoPratica} />
      <Bloco titulo="Frequência" valor={ficha?.frequencia} />
      <Bloco titulo="Disponibilidade" valor={ficha?.disponibilidade} />
      <Bloco titulo="Equipamentos" valor={ficha?.equipamentos} />
    </div>
    {atleta.dream && (
      <div style={{ background: 'rgba(201,52,52,0.08)', border: '1px solid rgba(201,52,52,0.25)', borderRadius: '14px', padding: '14px' }}>
        <p style={{ ...rotulo, color: VERMELHO, marginBottom: '4px' }}>Sonho do atleta</p>
        <p style={{ fontFamily: FONTE, fontSize: '14px', color: '#fff', fontStyle: 'italic' }}>"{atleta.dream}"</p>
      </div>
    )}
    {atleta.goal && <Bloco titulo="Objetivos" valor={atleta.goal} />}
    {saude.filter(([, x]) => x).map(([t, x]) => <Bloco key={t} titulo={t} valor={x} />)}
    {!!perfil.length && (
      <div className="nadgol-card" style={{ padding: '16px' }}>
        <h3 style={titulo}>Perfil atlético</h3>
        <p style={{ ...apoio, marginBottom: '12px' }}>Percepção do profissional, de 0 a 10.</p>
        {perfil.map(q => (
          <div key={q} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: FONTE, fontSize: '12px', color: '#fff', marginTop: '8px' }}>
            <span style={{ width: '92px' }}>{q}</span>
            <div style={{ flex: 1, height: '8px', background: '#222', borderRadius: '4px' }}><div style={{ width: `${ficha!.perfil![q] * 10}%`, height: '100%', background: VERMELHO, borderRadius: '4px' }} /></div>
            <strong style={{ width: '20px', textAlign: 'right' }}>{ficha!.perfil![q]}</strong>
          </div>
        ))}
      </div>
    )}
    {onDeactivate && <button onClick={onDeactivate} style={{ ...botao(false), alignSelf: 'flex-start', color: '#ff5555', display: 'inline-flex', alignItems: 'center', gap: '8px' }}><Trash2 size={14} /> Desativar aluno</button>}
  </>);
}

function AbaFisica({ atleta, equipe }: { atleta: Athlete; equipe: boolean }) {
  const { data: avals = [], isLoading, isError } = usePhysicalEvals(atleta.id);
  const criar = useCreatePhysicalEval();
  const [novo, setNovo] = useState(false);
  return (<>
    {equipe && <button onClick={() => setNovo(true)} style={{ ...botao(true), alignSelf: 'flex-start' }}>+ Registrar avaliação</button>}
    {isLoading && <p style={apoio}>Carregando...</p>}
    {isError && <p role="alert" style={apoio}>Não foi possível carregar as avaliações.</p>}
    {!isLoading && !isError && !avals.length && <p style={apoio}>Nenhuma avaliação física registrada.</p>}
    {[...avals].reverse().map(a => (
      <div key={a.id} className="nadgol-card" style={{ padding: '16px' }}>
        <p style={{ ...rotulo, color: VERMELHO }}>{data(a.data)}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(76px, 1fr))', gap: '8px' }}>
          <Numero titulo="Peso (kg)" valor={a.peso ?? '—'} />
          <Numero titulo="Altura (cm)" valor={a.altura ?? '—'} />
          <Numero titulo="VO2máx" valor={a.vo2 ?? '—'} />
          <Numero titulo="Velocidade" valor={a.velocidade ?? '—'} />
          <Numero titulo="Resistência" valor={a.resistencia ?? '—'} />
        </div>
      </div>
    ))}
    {novo && (
      <FormModal title="Avaliação física" saving={criar.isPending} onClose={() => setNovo(false)}
        initial={{ data: new Date().toLocaleDateString('en-CA') }}
        fields={[
          { name: 'data', label: 'Data', type: 'date', required: true },
          { name: 'peso', label: 'Peso (kg)', type: 'number', half: true },
          { name: 'altura', label: 'Altura (cm)', type: 'number', half: true },
          { name: 'vo2', label: 'VO2máx', type: 'number', half: true },
          { name: 'velocidade', label: 'Velocidade', type: 'number', half: true },
          { name: 'resistencia', label: 'Resistência', type: 'number', half: true },
        ]}
        onSubmit={v => criar.mutate({ atletaId: atleta.id, data: v.data, peso: v.peso, altura: v.altura, vo2: v.vo2, velocidade: v.velocidade, resistencia: v.resistencia }, { onSuccess: () => setNovo(false) })}
      />
    )}
  </>);
}

function AbaBoletim({ atletaId, ficha, equipe }: { atletaId: string; ficha?: Ficha; equipe: boolean }) {
  const salvar = useSaveFicha();
  const [notas, setNotas] = useState<Ficha['boletim']>();
  const atual = notas ?? ficha?.boletim ?? {};
  const edita = equipe && !!ficha; // sem ficha lida, não grava por cima
  const abaixo = MATERIAS.filter(m => { const x = mediaNotas(atual[m]); return x !== null && x < NOTA_MINIMA; });
  const mudar = (m: string, i: number, x: string) => {
    const linha = [0, 1, 2, 3].map(k => atual[m]?.[k] ?? null);
    linha[i] = x === '' ? null : Math.min(10, Math.max(0, Number(x)));
    setNotas({ ...atual, [m]: linha });
  };
  return (
    <div className="nadgol-card" style={{ padding: '16px' }}>
      <h3 style={titulo}>Boletim escolar</h3>
      <p style={{ ...apoio, marginBottom: '12px' }}>Regra Nadgol: média abaixo de 6,0 deixa o atleta fora de competição até melhorar.</p>
      {!!abaixo.length && <p role="alert" style={{ ...apoio, color: '#ff6b6b', marginBottom: '12px' }}>Abaixo de 6,0 em: {abaixo.join(', ')}.</p>}
      {MATERIAS.map(m => {
        const media = mediaNotas(atual[m]);
        return (
          <div key={m} style={{ padding: '10px 0', borderTop: '1px solid #222' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTE, fontSize: '13px', color: '#fff', marginBottom: '6px' }}>
              <span>{m}</span>
              <strong style={{ color: media !== null && media < NOTA_MINIMA ? '#ff6b6b' : '#fff' }}>Média {media ?? '—'}</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
              {[0, 1, 2, 3].map(i => (
                <input key={i} type="number" min={0} max={10} step={0.1} aria-label={`${m}, ${i + 1}ª unidade`} placeholder={`${i + 1}ª un.`} disabled={!edita}
                  value={atual[m]?.[i] ?? ''} onChange={e => mudar(m, i, e.target.value)} style={{ ...campo, padding: '10px 6px', textAlign: 'center' }} />
              ))}
            </div>
          </div>
        );
      })}
      {edita && <button disabled={!notas || salvar.isPending} onClick={() => salvar.mutate({ atletaId, dados: { ...ficha, boletim: atual } })} style={{ ...botao(true), marginTop: '12px', opacity: notas ? 1 : 0.5 }}>Salvar boletim</button>}
    </div>
  );
}

function AbaFinanceiro({ atletaId }: { atletaId: string }) {
  const { data: lista = [], isLoading, isError } = useAthleteFees(atletaId);
  const nomes = { paid: 'Paga', pending: 'Pendente', overdue: 'Atrasada' };
  if (isLoading) return <p style={apoio}>Carregando...</p>;
  if (isError) return <p role="alert" style={apoio}>Não foi possível carregar as mensalidades.</p>;
  if (!lista.length) return <p style={apoio}>Nenhuma mensalidade lançada.</p>;
  return (<>
    {lista.map(m => (
      <div key={m.id} className="nadgol-card" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', gap: '12px', fontFamily: FONTE, fontSize: '14px', color: '#fff' }}>
        <span>{m.month} {m.year}</span>
        <span><strong>{m.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>{' · '}<span style={{ color: m.status === 'overdue' ? '#ff6b6b' : 'rgba(255,255,255,0.6)' }}>{nomes[m.status]}</span></span>
      </div>
    ))}
  </>);
}

function AbaJornada({ atletaId }: { atletaId: string }) {
  const { data: eventos = [], isLoading, isError } = useJourney(atletaId);
  if (isError) return <p role="alert" style={apoio}>Não foi possível carregar a jornada.</p>;
  if (isLoading) return <p style={apoio}>Carregando...</p>;
  if (!eventos.length) return <p style={apoio}>Nenhum registro na jornada. Os marcos são lançados na tela Jornada.</p>;
  return (<>
    {[...eventos].reverse().map(e => (
      <div key={e.id} className="nadgol-card" style={{ padding: '14px 16px' }}>
        <p style={{ ...rotulo, color: VERMELHO, marginBottom: '4px' }}>{data(e.data)}</p>
        <p style={{ fontFamily: FONTE, fontWeight: 700, fontSize: '14px', color: '#fff' }}>{e.titulo}</p>
        {e.descricao && <p style={apoio}>{e.descricao}</p>}
      </div>
    ))}
  </>);
}
