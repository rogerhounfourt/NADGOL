import { useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { reduzirImagem } from '@/lib/foto';
import {
  BUCKET_REMATRICULA, DIAS, TIMES, UNIDADES, VAZIO, WHATSAPP_NADGOL, formatarCpf, formatarFone, idade,
  paraLinha, resumo, textoWhatsapp, validar, type Ficha, type Linha,
} from '@/lib/rematricula';

const TOTAL = 6;
const campo = 'w-full rounded-xl border border-[#2A2A2A] bg-[#111] px-4 py-3.5 text-base text-white placeholder:text-[#5c5c5c] outline-none focus:border-[#E02020]';
const titulo = { fontFamily: 'Barlow Condensed, sans-serif' };
const marcado = (on: boolean) => (on ? 'border-[#E02020] bg-[#2a0505]' : 'border-[#2A2A2A] bg-[#111]');
const botao = 'w-full rounded-xl bg-[#CC1A1A] py-4 text-2xl font-bold uppercase tracking-wider text-white disabled:opacity-40';

function Campo({ rotulo, dica, erro, grupo, children }: { rotulo: string; dica?: string; erro?: string; grupo?: boolean; children: ReactNode }) {
  // grupo de botões não pode ficar dentro de <label>: o toque no título acionaria o primeiro
  const Tag = grupo ? 'div' : 'label';
  return (
    <Tag className="block" {...(grupo ? { role: 'group', 'aria-label': rotulo } : {})}>
      <span className="mb-2 block text-sm font-semibold">{rotulo}</span>
      {children}
      {dica && <span className="mt-1.5 block text-sm text-[#999]">{dica}</span>}
      {erro && <span role="alert" className="mt-1.5 block text-sm font-medium text-[#ff6b61]">{erro}</span>}
    </Tag>
  );
}

function Opcao({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-xl border px-4 py-3.5 text-base font-semibold ${marcado(on)}`}>{children}</button>;
}

function SimNao({ valor, onChange }: { valor: boolean | null; onChange: (v: boolean) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Opcao on={valor === true} onClick={() => onChange(true)}>Sim</Opcao>
      <Opcao on={valor === false} onClick={() => onChange(false)}>Não</Opcao>
    </div>
  );
}

export default function Rematricula() {
  const [etapa, setEtapa] = useState(0);
  const [f, setF] = useState<Ficha>(VAZIO);
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [confirmado, setConfirmado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState<Linha | null>(null);

  const set = <K extends keyof Ficha>(k: K, v: Ficha[K]) => {
    setF(a => ({ ...a, [k]: v }));
    setErros(a => ({ ...a, [k]: '' }));
  };
  const irPara = (n: number) => { setErros({}); setEtapa(n); window.scrollTo({ top: 0 }); };

  function continuar() {
    const e = validar(etapa, f, Boolean(foto));
    if (Object.keys(e).length) setErros(e); else irPara(etapa + 1);
  }

  async function escolherFoto(file?: File) {
    if (!file) return;
    try {
      const blob = await reduzirImagem(file);
      if (foto) URL.revokeObjectURL(foto.url);
      setFoto({ blob, url: URL.createObjectURL(blob) });
      setErros(a => ({ ...a, foto: '' }));
    } catch (err) {
      setErros(a => ({ ...a, foto: (err as Error).message }));
    }
  }

  async function enviar() {
    if (!confirmado) { setErros({ confirmado: 'Confirme que os dados estão corretos.' }); return; }
    if (!foto) { irPara(1); return; }
    setEnviando(true); setErros({});
    try {
      const { data: escolaId, error: e1 } = await supabase.rpc('nadgol_escola_rematricula');
      if (e1 || !escolaId) throw e1 ?? new Error('Escola não encontrada.');
      const caminho = `${escolaId}/${crypto.randomUUID()}.jpg`;
      const { error: e2 } = await supabase.storage.from(BUCKET_REMATRICULA).upload(caminho, foto.blob, { contentType: 'image/jpeg' });
      if (e2) throw e2;
      const linha = paraLinha(f, escolaId, caminho);
      const { error: e3 } = await supabase.from('nadgol_rematriculas').insert(linha);
      if (e3) throw e3;
      setEnviada(linha); irPara(TOTAL + 1);
    } catch (err) {
      console.error(err);
      setErros({ envio: 'Não foi possível enviar. Confira a internet e tente de novo.' });
    } finally {
      setEnviando(false);
    }
  }

  function outra() {
    if (foto) URL.revokeObjectURL(foto.url);
    setF(VAZIO); setFoto(null); setConfirmado(false); setEnviada(null); irPara(0);
  }

  const anos = idade(f.alunoNascimento);

  return (
    <div className="min-h-screen bg-[#080808] text-white" style={{ fontFamily: 'DM Sans, sans-serif', colorScheme: 'dark' }}>
      <main className="mx-auto w-full max-w-xl px-5 pb-16 pt-6">
        <div className="flex items-center gap-3">
          <img src="/escudo-nadgol.svg" alt="" className="h-16 w-16" />
          <span className="text-2xl font-extrabold uppercase leading-none" style={titulo}>Nadgol<br /><span className="text-sm tracking-[0.35em]">Academy</span></span>
        </div>

        {etapa >= 1 && etapa <= TOTAL && (
          <div className="mt-8">
            <p className="flex justify-between text-sm text-[#999]"><span>Etapa {etapa} de {TOTAL}</span><span>Rematrícula · atualização de dados</span></p>
            <div className="mt-2 flex gap-1.5" aria-hidden>
              {Array.from({ length: TOTAL }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < etapa ? 'bg-[#E02020]' : 'bg-[#2c2c2c]'}`} />)}
            </div>
            <h1 className="mt-8 text-4xl font-bold uppercase" style={titulo}>
              {['O aluno', 'Unidade e plano', 'Responsável', 'Mais um pouco', 'Corpo e saúde', 'Confira'][etapa - 1]}
            </h1>
          </div>
        )}

        {etapa === 0 && (
          <section className="mt-7">
            <p className="text-xl font-bold uppercase tracking-[0.2em] text-[#E02020]" style={titulo}>Atualização de dados</p>
            <h1 className="mt-1 text-5xl font-extrabold uppercase leading-none" style={titulo}>Rematrícula</h1>
            <div className="mt-5 rounded-xl border border-[#CC1A1A] bg-[#1c0303] p-5">
              <p className="text-3xl font-bold uppercase leading-tight" style={titulo}>Pronto para a nova temporada</p>
              <p className="mt-2">A rematrícula atualiza o cadastro do aluno para 2027.</p>
            </div>
            <p className="my-5 leading-relaxed text-[#d4d4d4]">Leva menos de 2 minutos. Com os dados atualizados, o aluno já fica pronto para o nosso aplicativo, que estará disponível em breve.</p>
            <button type="button" onClick={() => irPara(1)} className={botao} style={titulo}>Começar</button>
            <p className="mt-4 text-center text-sm text-[#999]">{UNIDADES.join(' · ')}</p>
          </section>
        )}

        {etapa === 1 && (
          <section className="mt-6 space-y-6">
            <Campo rotulo="Nome completo do aluno" erro={erros.alunoNome}>
              <input className={campo} value={f.alunoNome} onChange={e => set('alunoNome', e.target.value)} placeholder="Nome e sobrenome" maxLength={120} autoComplete="off" />
            </Campo>
            <Campo rotulo="Data de nascimento" dica={anos === null ? undefined : `${anos} anos`} erro={erros.alunoNascimento}>
              <input type="date" className={campo} value={f.alunoNascimento} onChange={e => set('alunoNascimento', e.target.value)} />
            </Campo>
            <Campo rotulo="Foto do atleta" dica="Para o perfil dele no aplicativo. Pode ser uma foto da galeria." erro={erros.foto}>
              <span className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 focus-within:border-[#E02020] ${marcado(Boolean(foto))}`}>
                {foto ? <img src={foto.url} alt="Foto escolhida" className="h-20 w-20 rounded-full object-cover" />
                  : <span aria-hidden className="flex h-20 w-20 items-center justify-center rounded-full bg-[#1A1A1A] text-3xl">📷</span>}
                <span className="font-semibold">{foto ? 'Trocar foto' : 'Escolher foto'}</span>
                <input type="file" accept="image/*" className="sr-only" onChange={e => { escolherFoto(e.target.files?.[0]); e.target.value = ''; }} />
              </span>
            </Campo>
          </section>
        )}

        {etapa === 2 && (
          <section className="mt-6 space-y-7">
            <Campo grupo rotulo="Unidade" erro={erros.unidade}>
              <div className="grid gap-3">{UNIDADES.map(u => <Opcao key={u} on={f.unidade === u} onClick={() => set('unidade', u)}>{u}</Opcao>)}</div>
            </Campo>
            <Campo grupo rotulo="Plano" erro={erros.plano}>
              <div className="grid grid-cols-2 gap-3">
                <Opcao on={f.plano === 'Start'} onClick={() => set('plano', 'Start')}>Start<span className="block text-sm font-normal text-[#999]">2x por semana</span></Opcao>
                <Opcao on={f.plano === 'Pro'} onClick={() => set('plano', 'Pro')}>Pro<span className="block text-sm font-normal text-[#999]">4x por semana</span></Opcao>
              </div>
            </Campo>
            <Campo grupo rotulo="Time que torce (opcional)" dica="Toque num time ou escreva outro.">
              <div className="mb-3 flex flex-wrap gap-2">{TIMES.map(t => <Opcao key={t} on={f.timeTorce === t} onClick={() => set('timeTorce', f.timeTorce === t ? '' : t)}>{t}</Opcao>)}</div>
              <input aria-label="Outro time" className={campo} value={f.timeTorce} onChange={e => set('timeTorce', e.target.value)} placeholder="Outro time" maxLength={60} />
            </Campo>
          </section>
        )}

        {etapa === 3 && (
          <section className="mt-6 space-y-6">
            <Campo rotulo="Nome completo do responsável" erro={erros.responsavelNome}>
              <input className={campo} value={f.responsavelNome} onChange={e => set('responsavelNome', e.target.value)} placeholder="Nome e sobrenome" maxLength={120} autoComplete="name" />
            </Campo>
            <Campo rotulo="CPF do responsável" erro={erros.responsavelCpf}>
              <input className={campo} value={f.responsavelCpf} onChange={e => set('responsavelCpf', formatarCpf(e.target.value))} placeholder="000.000.000-00" inputMode="numeric" />
            </Campo>
            <Campo rotulo="WhatsApp do responsável" dica="É por aqui que a Nadgol fala com você." erro={erros.responsavelWhatsapp}>
              <input type="tel" className={campo} value={f.responsavelWhatsapp} onChange={e => set('responsavelWhatsapp', formatarFone(e.target.value))} placeholder="(75) 99999-9999" autoComplete="tel" />
            </Campo>
          </section>
        )}

        {etapa === 4 && (
          <section className="mt-6 space-y-7">
            <Campo rotulo="WhatsApp do aluno (opcional)" dica="Se o aluno tiver o próprio número." erro={erros.alunoWhatsapp}>
              <input type="tel" className={campo} value={f.alunoWhatsapp} onChange={e => set('alunoWhatsapp', formatarFone(e.target.value))} placeholder="(75) 99999-9999" />
            </Campo>
            <Campo grupo rotulo="Tem irmão na Nadgol?" erro={erros.temIrmao}><SimNao valor={f.temIrmao} onChange={v => set('temIrmao', v)} /></Campo>
            {f.temIrmao && (
              <Campo rotulo="Nome do irmão (opcional)">
                <input className={campo} value={f.irmaoNome} onChange={e => set('irmaoNome', e.target.value)} placeholder="Nome do irmão" maxLength={120} />
              </Campo>
            )}
            <Campo rotulo="Escola onde ele estuda (opcional)" dica="A escola das matérias — português, matemática... Não é a escolinha de futebol.">
              <input className={campo} value={f.escola} onChange={e => set('escola', e.target.value)} placeholder="Nome da escola onde estuda" maxLength={120} />
            </Campo>
            <Campo grupo rotulo="Turno que ele estuda na escola (opcional)" dica="O turno das aulas na escola, não o do treino.">
              <div className="grid grid-cols-2 gap-3">{['Manhã', 'Tarde', 'Noite', 'Integral'].map(t => <Opcao key={t} on={f.turno === t} onClick={() => set('turno', f.turno === t ? '' : t)}>{t}</Opcao>)}</div>
            </Campo>
            {f.turno === 'Integral' && (
              <Campo grupo rotulo="Quais dias ele faz integral na escola?" erro={erros.integralDias}>
                <div className="flex flex-wrap gap-2">
                  {DIAS.map(d => <Opcao key={d} on={f.integralDias.includes(d)} onClick={() => set('integralDias', f.integralDias.includes(d) ? f.integralDias.filter(x => x !== d) : DIAS.filter(x => x === d || f.integralDias.includes(x)))}>{d}</Opcao>)}
                </div>
              </Campo>
            )}
          </section>
        )}

        {etapa === 5 && (
          <section className="mt-6 space-y-7">
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Peso (kg)" erro={erros.peso}>
                <input className={campo} value={f.peso} onChange={e => set('peso', e.target.value.replace(/[^0-9.,]/g, ''))} placeholder="Ex.: 38,5" inputMode="decimal" />
              </Campo>
              <Campo rotulo="Altura" erro={erros.altura}>
                <input className={campo} value={f.altura} onChange={e => set('altura', e.target.value.replace(/[^0-9.,]/g, ''))} placeholder="Ex.: 1,45" inputMode="decimal" />
              </Campo>
            </div>
            <Campo grupo rotulo="Alguma alergia, medicação ou condição de saúde?" erro={erros.temSaude}><SimNao valor={f.temSaude} onChange={v => set('temSaude', v)} /></Campo>
            {f.temSaude && (
              <Campo rotulo="Descreva em poucas palavras" erro={erros.saude}>
                <textarea className={`${campo} min-h-24 resize-none`} value={f.saude} onChange={e => set('saude', e.target.value)} placeholder="Ex.: alergia a dipirona; usa bombinha" maxLength={500} />
              </Campo>
            )}
            <Campo grupo rotulo="Autoriza o uso de imagem do aluno?" dica="Fotos e vídeos dos treinos e jogos nas redes da Nadgol." erro={erros.autorizaImagem}><SimNao valor={f.autorizaImagem} onChange={v => set('autorizaImagem', v)} /></Campo>
          </section>
        )}

        {etapa === TOTAL && (
          <section className="mt-6 space-y-6">
            {foto && <img src={foto.url} alt="Foto do atleta" className="h-24 w-24 rounded-full border-2 border-[#E02020] object-cover" />}
            <dl className="divide-y divide-[#2A2A2A] rounded-xl border border-[#2A2A2A] bg-[#111] px-5">
              {resumo(paraLinha({ ...f, observacao: '' }, '', '')).map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="shrink-0 text-sm text-[#999]">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <Campo rotulo="Observação (opcional)">
              <textarea className={`${campo} min-h-20 resize-none`} value={f.observacao} onChange={e => set('observacao', e.target.value)} placeholder="Algo que a Nadgol precisa saber?" maxLength={500} />
            </Campo>
            <p className="text-sm text-[#999]">Os dados, a foto e as informações de saúde são usados apenas pela Nadgol Academy para o cadastro e o acompanhamento do aluno (LGPD). Para corrigir ou apagar, fale com a escola.</p>
            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#2A2A2A] bg-[#111] p-4">
                <input type="checkbox" checked={confirmado} onChange={e => { setConfirmado(e.target.checked); setErros({}); }} className="mt-0.5 h-6 w-6 shrink-0 accent-[#CC1A1A]" />
                <span>Confirmo que os dados estão corretos e autorizo a Nadgol Academy a atualizar o cadastro do aluno.</span>
              </label>
              {(erros.confirmado || erros.envio) && <p role="alert" className="mt-2 text-sm font-medium text-[#ff6b61]">{erros.confirmado || erros.envio}</p>}
            </div>
          </section>
        )}

        {etapa >= 1 && etapa <= TOTAL && (
          <div className="mt-10 flex gap-3">
            <button type="button" disabled={enviando} onClick={() => irPara(etapa - 1)} className="rounded-xl border border-[#2A2A2A] px-6 font-semibold">Voltar</button>
            <button type="button" disabled={enviando} onClick={etapa < TOTAL ? continuar : enviar} className={botao} style={titulo}>
              {etapa < TOTAL ? 'Continuar' : enviando ? 'Enviando…' : 'Confirmar rematrícula'}
            </button>
          </div>
        )}

        {enviada && etapa > TOTAL && (
          <section className="mt-12 text-center">
            <h1 className="text-5xl font-extrabold uppercase leading-none" style={titulo}>Rematrícula feita</h1>
            <p className="mx-auto mt-4 max-w-sm leading-relaxed text-[#d4d4d4]">Os dados de <strong className="text-white">{enviada.aluno_nome}</strong> foram enviados para a nova temporada.</p>
            <p className="mx-auto mt-3 max-w-sm leading-relaxed text-[#d4d4d4]">Em breve nosso aplicativo estará disponível, e o cadastro já está pronto para ele.</p>
            <a href={`https://wa.me/${WHATSAPP_NADGOL}?text=${encodeURIComponent(textoWhatsapp(enviada))}`} target="_blank" rel="noreferrer" className="mt-8 block rounded-xl bg-[#1faa55] py-4 text-lg font-semibold">Enviar resumo no WhatsApp</a>
            <button type="button" onClick={outra} className="mt-6 rounded-full border border-[#2A2A2A] px-6 py-3 font-semibold">Fazer outra rematrícula</button>
          </section>
        )}
      </main>
    </div>
  );
}
