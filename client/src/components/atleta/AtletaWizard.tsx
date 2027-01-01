// Cadastro e edição do atleta, uma etapa por tela.
// Aluno e responsável editam só dados pessoais e foto; equipe e administrador editam mais (o banco confere).
import { useState } from 'react';
import { X } from 'lucide-react';
import FotoUpload from '@/components/FotoUpload';
import { getAge, getCategory, type Athlete, type TrainingClass, type UserRole } from '@/lib/data';
import { useCreateAthlete, useUpdateAthlete, useUnits } from '@/lib/queries';
import { MODALIDADES, MOMENTOS, NIVEIS, POSICOES, QUALIDADES_FISICAS, type Ficha } from '@/lib/ficha';
import { Bloco, Campo, Chips, FONTE, VERMELHO, botao, campo, duasColunas, rotulo } from './ui';

const vazio = (s?: string) => (!s || s === '—' ? '' : s);
const STATUS: [string, string][] = [['ativo', 'Ativo'], ['inativo', 'Inativo'], ['trancado', 'Trancado'], ['em_clube', 'Em clube']];
const STATUS_DO_APP: Record<string, string> = { active: 'ativo', inactive: 'inativo', locked: 'trancado', at_club: 'em_clube' };
const num = (s: string) => (s ? Number(s.replace(',', '.')) : undefined);

/** `ficha` só vem quando a ficha complementar foi lida (ou é um cadastro novo): sem ela, essas etapas não aparecem. */
export default function AtletaWizard({ atleta, ficha, classes, role, onClose }: {
  atleta?: Athlete; ficha?: Ficha; classes: TrainingClass[]; role: UserRole; onClose: () => void;
}) {
  const criar = useCreateAthlete();
  const editar = useUpdateAthlete();
  const { data: unidades = [] } = useUnits();
  const equipe = role === 'admin' || role === 'coach';
  const admin = role === 'admin';
  const comFicha = equipe && !!ficha;

  const [foto, setFoto] = useState<Blob | null | undefined>(undefined);
  const [f, setF] = useState<Ficha>(ficha ?? {});
  const [v, setV] = useState({
    nome: atleta?.name ?? '', dataNascimento: atleta?.birthDate ?? '', posicao: vazio(atleta?.position), peDominante: atleta?.dominantFoot ?? '',
    turmaId: atleta?.classId ?? '', unidadeId: atleta?.unitId ?? '', altura: atleta?.height ? String(atleta.height) : '', peso: atleta?.weight ? String(atleta.weight) : '',
    telefone: vazio(atleta?.phone), clube: vazio(atleta?.favoriteClub), status: atleta ? STATUS_DO_APP[atleta.status] ?? 'inativo' : 'ativo',
    mensalidade: atleta?.monthlyFee != null ? String(atleta.monthlyFee) : '', vencimento: atleta?.dueDay != null ? String(atleta.dueDay) : '',
    sonho: vazio(atleta?.dream), objetivo: vazio(atleta?.goal), observacoes: vazio(atleta?.observations),
  });
  const set = (k: keyof typeof v) => (x: string) => setV(p => ({ ...p, [k]: x }));
  const setFi = <K extends keyof Ficha>(k: K) => (x: Ficha[K]) => setF(p => ({ ...p, [k]: x }));

  const menor = !v.dataNascimento || getAge(v.dataNascimento) < 18;
  const etapas = [
    'Foto e nome', 'Dados pessoais',
    ...(comFicha && menor ? ['Responsável'] : []),
    'Esporte',
    ...(comFicha ? ['Momento esportivo', 'Perfil físico'] : []),
    'Objetivos e saúde', 'Revisão',
  ];
  const [i, setI] = useState(0);
  const etapa = etapas[Math.min(i, etapas.length - 1)];
  const ultima = etapa === 'Revisão';
  const pode = etapa === 'Foto e nome' ? v.nome.trim().length >= 2 : etapa === 'Dados pessoais' ? !!v.dataNascimento : true;
  const salvando = criar.isPending || editar.isPending;

  function salvar() {
    // Quem digita 1,70 (metros) no campo de centímetros: converte para 170.
    const a = num(v.altura);
    const altura = a !== undefined && a > 0 && a < 3 ? Math.round(a * 100) : a;
    const dia = v.vencimento ? Math.min(28, Math.max(1, Math.round(Number(v.vencimento)))) : undefined;
    const comum = {
      nome: v.nome, dataNascimento: v.dataNascimento, posicao: v.posicao, peDominante: v.peDominante,
      telefone: v.telefone, clubeFavorito: v.clube, sonho: v.sonho, objetivo: v.objetivo, observacoes: v.observacoes,
    };
    if (!atleta) {
      criar.mutate({
        ...comum, turmaId: v.turmaId, unidadeId: v.unidadeId || undefined, alturaCm: altura, pesoKg: num(v.peso),
        valorMensalidade: num(v.mensalidade), diaVencimento: dia, foto: foto instanceof Blob ? foto : undefined,
        ficha: comFicha ? f : undefined,
      }, { onSuccess: onClose });
      return;
    }
    editar.mutate({
      ...comum, id: atleta.id, alturaCm: altura ?? null, pesoKg: num(v.peso) ?? null,
      ...(equipe ? { status: v.status as 'ativo' | 'inativo' | 'trancado' | 'em_clube', unidadeId: v.unidadeId, turmaId: v.turmaId, turmaAnteriorId: atleta.classId } : {}),
      ...(admin ? { valorMensalidade: num(v.mensalidade) ?? null, diaVencimento: dia ?? null } : {}),
      foto, fotoAtual: atleta.photo, ficha: comFicha ? f : undefined,
    }, { onSuccess: onClose });
  }

  const texto = (titulo: string, valor: string | undefined, onChange: (x: string) => void, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <Campo titulo={titulo}><input {...extra} value={valor ?? ''} onChange={e => onChange(e.target.value)} style={campo} /></Campo>
  );
  const area = (titulo: string, valor: string | undefined, onChange: (x: string) => void) => (
    <Campo titulo={titulo}><textarea rows={3} maxLength={1000} value={valor ?? ''} onChange={e => onChange(e.target.value)} style={{ ...campo, resize: 'vertical' }} /></Campo>
  );
  const lista = (titulo: string, valor: string, onChange: (x: string) => void, opcoes: [string, string][]) => (
    <Campo titulo={titulo}>
      <select value={valor} onChange={e => onChange(e.target.value)} style={campo}>
        <option value="">Selecione</option>
        {opcoes.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
      </select>
    </Campo>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label={atleta ? 'Editar cadastro' : 'Novo atleta'} style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#0a0a0a', overflowY: 'auto', padding: 'env(safe-area-inset-top) 0 env(safe-area-inset-bottom)' }}>
      <form
        onSubmit={e => { e.preventDefault(); if (!pode || salvando) return; if (ultima) salvar(); else setI(i + 1); }}
        style={{ maxWidth: '560px', margin: '0 auto', padding: '20px 16px 32px' }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ borderLeft: `4px solid ${VERMELHO}`, paddingLeft: '12px' }}>
            <h2 style={{ fontFamily: FONTE, fontWeight: 800, fontSize: '26px', color: '#fff', textTransform: 'uppercase', lineHeight: 1.1 }}>{atleta ? 'Editar atleta' : 'Novo atleta'}</h2>
            <p style={{ ...rotulo, margin: '4px 0 0' }}>Etapa {i + 1} de {etapas.length} · {etapa}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" style={{ ...botao(false), padding: '10px' }}><X size={18} /></button>
        </div>
        <div style={{ height: '4px', background: '#222', borderRadius: '2px', margin: '14px 0 24px' }}>
          <div style={{ height: '100%', width: `${((i + 1) / etapas.length) * 100}%`, background: VERMELHO, borderRadius: '2px', transition: 'width 200ms' }} />
        </div>

        <div key={etapa} className="nadgol-entra" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {etapa === 'Foto e nome' && (<>
            <FotoUpload nome={v.nome} atual={atleta?.photo} value={foto} onChange={setFoto} />
            {texto('Nome completo *', v.nome, set('nome'), { maxLength: 120, placeholder: 'Nome do atleta' })}
            {equipe && atleta && <Chips titulo="Situação" opcoes={STATUS.map(s => s[1])} valor={STATUS.find(s => s[0] === v.status)?.[1]} onChange={n => set('status')(STATUS.find(s => s[1] === n)?.[0] ?? v.status)} />}
          </>)}

          {etapa === 'Dados pessoais' && (<>
            {texto('Data de nascimento *', v.dataNascimento, set('dataNascimento'), { type: 'date', max: new Date().toLocaleDateString('en-CA') })}
            {comFicha && <Chips titulo="Sexo (quando relevante à avaliação)" opcoes={['Masculino', 'Feminino']} valor={f.sexo} onChange={setFi('sexo')} />}
            <div style={duasColunas}>
              {texto('Altura (cm)', v.altura, set('altura'), { inputMode: 'decimal', placeholder: 'Ex.: 174' })}
              {texto('Peso (kg)', v.peso, set('peso'), { inputMode: 'decimal', placeholder: 'Ex.: 64' })}
            </div>
            {equipe && lista('Unidade', v.unidadeId, set('unidadeId'), unidades.map(u => [u.id, u.nome]))}
            {texto(menor ? 'Telefone do responsável' : 'Telefone', v.telefone, set('telefone'), { type: 'tel', placeholder: '(00) 00000-0000' })}
          </>)}

          {etapa === 'Responsável' && (<>
            <p style={{ fontFamily: FONTE, fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>Atleta menor de idade: informe quem é o responsável e o contato.</p>
            {texto('Nome do responsável', f.responsavelNome, setFi('responsavelNome'), { maxLength: 120 })}
            {texto('Contato do responsável', v.telefone, set('telefone'), { type: 'tel', placeholder: 'WhatsApp / telefone' })}
          </>)}

          {etapa === 'Esporte' && (<>
            {comFicha && <Chips titulo="Modalidade" opcoes={MODALIDADES} valor={f.modalidade} onChange={setFi('modalidade')} />}
            <Chips titulo="Posição" opcoes={POSICOES} valor={v.posicao} onChange={set('posicao')} />
            <Chips titulo="Pé dominante" opcoes={['Direito', 'Esquerdo', 'Ambos']} valor={v.peDominante} onChange={set('peDominante')} />
            {texto('Clube que torce', v.clube, set('clube'), { maxLength: 80 })}
            {equipe && lista('Turma', v.turmaId, set('turmaId'), classes.map(c => [c.id, c.name]))}
            {comFicha && (<>
              <div style={duasColunas}>
                {texto('Tempo de prática', f.tempoPratica, setFi('tempoPratica'), { maxLength: 80, placeholder: 'Ex.: 3 anos' })}
                {texto('Frequência de treino', f.frequencia, setFi('frequencia'), { maxLength: 80, placeholder: 'Ex.: 3x/semana + jogo' })}
              </div>
              {texto('Disponibilidade semanal', f.disponibilidade, setFi('disponibilidade'), { maxLength: 200, placeholder: 'Dias e horários possíveis' })}
              {texto('Equipamentos disponíveis', f.equipamentos, setFi('equipamentos'), { maxLength: 200, placeholder: 'Academia, campo, elásticos…' })}
              <Chips titulo="Nível de experiência" opcoes={NIVEIS} valor={f.nivel} onChange={setFi('nivel')} />
              {area('Histórico de clubes', f.historicoClubes, setFi('historicoClubes'))}
            </>)}
            {admin && (
              <div style={duasColunas}>
                {texto('Mensalidade (R$)', v.mensalidade, set('mensalidade'), { inputMode: 'decimal' })}
                {texto('Vencimento (dia 1-28)', v.vencimento, set('vencimento'), { inputMode: 'numeric' })}
              </div>
            )}
          </>)}

          {etapa === 'Momento esportivo' && (<>
            <p style={{ fontFamily: FONTE, fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>Selecione um ou mais momentos.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
              {MOMENTOS.map(m => {
                const on = f.momentos?.includes(m) ?? false;
                return <button type="button" key={m} aria-pressed={on} onClick={() => setFi('momentos')(on ? f.momentos!.filter(x => x !== m) : [...(f.momentos ?? []), m])} style={{ ...botao(on), borderRadius: '14px', textAlign: 'left', whiteSpace: 'normal' }}>{m}</button>;
              })}
            </div>
          </>)}

          {etapa === 'Perfil físico' && (<>
            <p style={{ fontFamily: FONTE, fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>Percepção do profissional, de 0 a 10. O que não for avaliado fica em branco.</p>
            {QUALIDADES_FISICAS.map(q => (
              <label key={q} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#111', border: '1px solid #222', borderRadius: '14px', padding: '12px 14px', fontFamily: FONTE, fontSize: '13px', color: '#fff' }}>
                <span style={{ width: '92px', flexShrink: 0 }}>{q}</span>
                <input type="range" min={0} max={10} value={f.perfil?.[q] ?? 0} onChange={e => setFi('perfil')({ ...f.perfil, [q]: Number(e.target.value) })} style={{ flex: 1, minWidth: 0, accentColor: VERMELHO }} />
                <strong style={{ width: '22px', textAlign: 'right', color: VERMELHO }}>{f.perfil?.[q] ?? '—'}</strong>
              </label>
            ))}
          </>)}

          {etapa === 'Objetivos e saúde' && (<>
            {area('Sonho do atleta', v.sonho, set('sonho'))}
            {area('Objetivos (principal e secundários)', v.objetivo, set('objetivo'))}
            {comFicha && (<>
              {area('Principais qualidades / pontos fortes', f.qualidades, setFi('qualidades'))}
              {area('Principais dificuldades / limitações', f.dificuldades, setFi('dificuldades'))}
              {area('Histórico de lesões (anteriores e atuais)', f.lesoes, setFi('lesoes'))}
              {area('Restrições e orientações profissionais (médico, fisio…)', f.restricoes, setFi('restricoes'))}
              {area('Necessidades especiais / específicas', f.necessidades, setFi('necessidades'))}
            </>)}
            {area('Observações', v.observacoes, set('observacoes'))}
          </>)}

          {ultima && (<>
            <p style={{ fontFamily: FONTE, fontWeight: 800, fontSize: '22px', color: '#fff', textTransform: 'uppercase' }}>{v.nome}</p>
            <div style={duasColunas}>
              <Bloco titulo="Idade" valor={v.dataNascimento && `${getAge(v.dataNascimento)} anos · ${getCategory(Number(v.dataNascimento.slice(0, 4)))}`} />
              <Bloco titulo="Posição" valor={v.posicao} />
              <Bloco titulo="Altura" valor={v.altura && `${v.altura} cm`} />
              <Bloco titulo="Peso" valor={v.peso && `${v.peso} kg`} />
              <Bloco titulo="Turma" valor={classes.find(c => c.id === v.turmaId)?.name} />
              <Bloco titulo="Telefone" valor={v.telefone} />
              {comFicha && <Bloco titulo="Momentos" valor={f.momentos?.join(', ')} />}
              <Bloco titulo="Sonho" valor={v.sonho} />
            </div>
          </>)}
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button type="button" onClick={() => (i === 0 ? onClose() : setI(i - 1))} style={{ ...botao(false), flex: 1, padding: '14px' }}>{i === 0 ? 'Cancelar' : 'Voltar'}</button>
          <button type="submit" disabled={!pode || salvando} style={{ ...botao(true), flex: 2, padding: '14px', opacity: pode && !salvando ? 1 : 0.5 }}>
            {salvando ? 'Salvando...' : ultima ? (atleta ? 'Salvar alterações' : 'Cadastrar atleta') : 'Continuar'}
          </button>
        </div>
      </form>
    </div>
  );
}
