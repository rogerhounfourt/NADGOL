import { useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { reduzirImagem } from '@/lib/foto';
import { BUCKET_REMATRICULA, WHATSAPP_NADGOL, formatarCpf, formatarFone } from '@/lib/rematricula';
import { LOCAIS, OBJETIVOS, PLANOS, POSICOES, UFS, VAZIO, formatarCep, paraLinha, textoWhatsapp, validar, type Ficha, type Linha } from '@/lib/prematricula';

const campo = 'w-full rounded-[10px] border-[1.5px] border-[#ddd] bg-white p-3.5 text-base text-[#111] outline-none focus:border-[#a80000]';
const barlow = { fontFamily: 'Barlow Condensed, sans-serif' };
const cartao = 'flex cursor-pointer items-start gap-3 rounded-[10px] border-[1.5px] border-[#ddd] p-3.5 has-[:checked]:border-[#a80000] has-[:checked]:bg-[#fff1f1]';

const Titulo = ({ children }: { children: ReactNode }) => <h2 className="mb-4 mt-8 border-l-4 border-[#a80000] pl-2.5 text-sm font-bold uppercase tracking-[0.14em]">{children}</h2>;
const Campo = ({ rotulo, children }: { rotulo: string; children: ReactNode }) => <label className="mt-4 block text-sm font-bold"><span className="mb-1.5 block">{rotulo}</span>{children}</label>;

export default function PreMatriculaNadgol() {
  const [f, setF] = useState<Ficha>(VAZIO);
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [erros, setErros] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState<Linha | null>(null);

  const set = <K extends keyof Ficha>(k: K, v: Ficha[K]) => setF(a => ({ ...a, [k]: v }));
  const texto = (k: Exclude<keyof Ficha, 'termos'>, extra?: React.InputHTMLAttributes<HTMLInputElement>, mascara?: (t: string) => string) =>
    <input className={campo} value={f[k]} onChange={e => set(k, mascara ? mascara(e.target.value) : e.target.value)} maxLength={120} {...extra} />;

  const escolhas = (nome: 'posicao' | 'objetivo', opcoes: string[]) => (
    <div className="grid gap-2" role="radiogroup">
      {opcoes.map(o => <label key={o} className={cartao}><input type="radio" name={nome} checked={f[nome] === o} onChange={() => set(nome, o)} className="mt-1 accent-[#a80000]" /><span>{o}</span></label>)}
    </div>
  );

  async function escolherFoto(file?: File) {
    if (!file) return;
    try {
      const blob = await reduzirImagem(file);
      if (foto) URL.revokeObjectURL(foto.url);
      setFoto({ blob, url: URL.createObjectURL(blob) });
      setErros([]);
    } catch (err) {
      setErros([(err as Error).message]);
    }
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault();
    const e = validar(f);
    setErros(e);
    if (e.length) return;
    setEnviando(true);
    try {
      const { data: escolaId, error: e1 } = await supabase.rpc('nadgol_escola_rematricula');
      if (e1 || !escolaId) throw e1 ?? new Error('Escola não encontrada.');
      let caminho: string | null = null;
      if (foto) {
        caminho = `${escolaId}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage.from(BUCKET_REMATRICULA).upload(caminho, foto.blob, { contentType: 'image/jpeg' });
        if (error) throw error;
      }
      const linha = paraLinha(f, escolaId, caminho);
      const { error: e2 } = await supabase.from('nadgol_pre_matriculas').insert(linha);
      if (e2) throw e2;
      setEnviada(linha);
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error(err);
      setErros(['Não foi possível enviar. Confira a internet e tente de novo.']);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#111]" style={{ fontFamily: 'DM Sans, sans-serif', colorScheme: 'light' }}>
      <div className="mx-auto min-h-screen max-w-3xl bg-white">
        <header className="bg-black px-6 pt-7 text-white">
          <img src="/prematricula/logo.png" alt="Nadgol Academy" className="w-[min(340px,82%)]" />
          <p className="mb-2 mt-6 text-xs font-bold tracking-[0.22em] text-[#e11]">MATRÍCULAS ABERTAS</p>
          <h1 className="text-[clamp(34px,8vw,56px)] font-extrabold uppercase italic leading-[0.95]" style={barlow}>Pré-matrícula<br /><span className="text-[#c40000]">Nadgol Academy</span></h1>
          <p className="mb-5 mt-3.5 max-w-xl leading-relaxed text-[#ddd]">Escolha a unidade (Serrinha, Coité ou Barrocas) e preencha os dados abaixo. A equipe confirma a vaga pelo WhatsApp.</p>
          <img src="/prematricula/mapa.jpg" alt="Mapa das unidades: Coité, Barrocas e Serrinha" className="-mx-6 w-[calc(100%+3rem)] max-w-none border-t-4 border-[#a80000]" />
        </header>

        {enviada ? (
          <main className="px-6 py-12 text-center">
            <h2 className="text-4xl font-extrabold uppercase" style={barlow}>Pré-matrícula enviada</h2>
            <p className="mt-3">Recebemos os dados de <strong>{enviada.nome_atleta}</strong>. Para agilizar, envie também o resumo no WhatsApp{enviada.foto_path ? '.' : ' e anexe a foto 3x4 do atleta na mesma conversa.'}</p>
            <a href={`https://wa.me/${WHATSAPP_NADGOL}?text=${encodeURIComponent(textoWhatsapp(enviada))}`} target="_blank" rel="noreferrer" className="mt-7 block rounded-xl bg-[#1faa55] py-4 text-lg font-bold text-white">Enviar resumo no WhatsApp</a>
          </main>
        ) : (
          <main className="px-6 pb-9">
            <form onSubmit={enviar} noValidate>
              <Titulo>Unidade</Titulo>
              <div className="grid gap-2" role="radiogroup" aria-label="Unidade">
                {Object.entries(LOCAIS).map(([u, local]) => (
                  <label key={u} className={cartao}>
                    <input type="radio" name="unidade" checked={f.unidade === u} className="mt-1 accent-[#a80000]"
                      onChange={() => setF(a => ({ ...a, unidade: u, cidade: !a.cidade || a.cidade in LOCAIS ? u : a.cidade }))} />
                    <span><b>{u}</b> — {local}</span>
                  </label>
                ))}
              </div>

              <Titulo>Aluno</Titulo>
              <div className="rounded-xl border-[1.5px] border-dashed border-[#ccc] p-4 text-center">
                <p className="mb-3 text-sm font-bold">Foto 3x4 do atleta, do peito pra cima <span className="font-normal text-[#666]">(opcional)</span></p>
                <img src={foto?.url ?? '/prematricula/exemplo.jpg'} alt={foto ? 'Foto escolhida' : 'Exemplo de foto 3x4'} className="mx-auto aspect-[3/4] w-40 rounded-lg object-cover" />
                <label className="mt-3 inline-block cursor-pointer rounded-lg bg-black px-5 py-3 text-sm font-bold text-white focus-within:outline focus-within:outline-2 focus-within:outline-[#a80000]">
                  {foto ? 'Trocar foto' : 'Escolher foto 3x4'}
                  <input type="file" accept="image/*" className="sr-only" onChange={e => { escolherFoto(e.target.files?.[0]); e.target.value = ''; }} />
                </label>
              </div>
              <Campo rotulo="Nome completo do aluno *">{texto('alunoNome', { placeholder: 'Nome completo do aluno', autoComplete: 'off' })}</Campo>
              <Campo rotulo="Data de nascimento *">{texto('nascimento', { type: 'date' })}</Campo>
              <div className="grid gap-x-3.5 sm:grid-cols-2">
                <Campo rotulo="Peso (kg) *">{texto('peso', { inputMode: 'decimal', placeholder: 'Ex.: 45' })}</Campo>
                <Campo rotulo="Altura *">{texto('altura', { inputMode: 'decimal', placeholder: 'Ex.: 1,60' })}</Campo>
              </div>
              <Campo rotulo="WhatsApp do aluno">{texto('alunoWhatsapp', { type: 'tel', placeholder: '(75) 99999-9999' }, formatarFone)}</Campo>
              <p className="mb-1.5 mt-4 text-sm font-bold">Posição *</p>
              {escolhas('posicao', POSICOES)}
              <p className="mb-1.5 mt-4 text-sm font-bold">Objetivo do aluno *</p>
              {escolhas('objetivo', OBJETIVOS)}

              <Titulo>Responsável financeiro</Titulo>
              <Campo rotulo="Nome completo *">{texto('responsavelNome', { autoComplete: 'name' })}</Campo>
              <Campo rotulo="CPF *">{texto('responsavelCpf', { inputMode: 'numeric', placeholder: '000.000.000-00' }, formatarCpf)}</Campo>
              <Campo rotulo="E-mail *">{texto('responsavelEmail', { type: 'email', autoComplete: 'email', placeholder: 'email@exemplo.com' })}</Campo>
              <Campo rotulo="WhatsApp *">{texto('responsavelWhatsapp', { type: 'tel', autoComplete: 'tel', placeholder: '(75) 99999-9999' }, formatarFone)}</Campo>

              <Titulo>Endereço</Titulo>
              <Campo rotulo="CEP *">{texto('cep', { inputMode: 'numeric', autoComplete: 'postal-code', placeholder: '00000-000' }, formatarCep)}</Campo>
              <Campo rotulo="Endereço *">{texto('endereco', { autoComplete: 'address-line1', placeholder: 'Rua / avenida' })}</Campo>
              <div className="grid gap-x-3.5 sm:grid-cols-2">
                <Campo rotulo="Estado *"><select className={campo} value={f.estado} onChange={e => set('estado', e.target.value)}>{UFS.map(u => <option key={u}>{u}</option>)}</select></Campo>
                <Campo rotulo="Cidade *">{texto('cidade')}</Campo>
                <Campo rotulo="Número *">{texto('numero')}</Campo>
                <Campo rotulo="Bairro *">{texto('bairro')}</Campo>
              </div>

              <Titulo>Plano e matrícula</Titulo>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Plano">
                {([['Start', '75', '2 treinos por semana.'], ['Pro', '170', '4 treinos por semana. Evolução mais rápida.']] as const).map(([p, valor, desc]) => (
                  <label key={p} className={cartao}>
                    <input type="radio" name="plano" checked={f.plano === p} onChange={() => set('plano', p)} className="mt-1 accent-[#a80000]" />
                    <span><b>{p}</b><span className="block text-3xl font-extrabold text-[#a80000]" style={barlow}>R$ {valor}<small className="text-sm text-[#666]">/mês</small></span><span className="text-sm">{desc}</span></span>
                  </label>
                ))}
              </div>
              <label className={`${cartao} mt-3`}><input type="radio" name="plano" checked={f.plano === 'Ajuda'} onChange={() => set('plano', 'Ajuda')} className="mt-1 accent-[#a80000]" /><span>{PLANOS.Ajuda}</span></label>
              <div className="mt-3 rounded-[10px] bg-[#f5f5f5] p-4 text-sm leading-relaxed"><b>Matrícula: R$ 150</b><br />Garante a vaga e já vem com uniforme.</div>

              <Titulo>Termos de pagamento</Titulo>
              <div className="space-y-3 rounded-[10px] bg-[#f5f5f5] p-4 text-sm leading-relaxed">
                <p><b>Plano anual:</b> mensalidade de <b>R$ 75 por mês</b> no plano Start.</p>
                <p><b>Vencimento:</b> todo dia <b>5</b> de cada mês.</p>
                <p><b>Mensalidade integral:</b> o valor mensal é devido integralmente, mesmo que o aluno não frequente os treinos em determinado mês. A ausência não gera desconto, abatimento ou contestação do valor contratado, pois a vaga e a estrutura permanecem reservadas para o aluno.</p>
              </div>
              <label className={`${cartao} mt-4`}>
                <input type="checkbox" checked={f.termos} onChange={e => set('termos', e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#a80000]" />
                <span className="text-sm"><b>Li e aceito os termos de pagamento acima *</b><br />Estou ciente do vencimento todo dia 5, do plano anual de R$ 75/mês e de que a mensalidade é integral mesmo em mês sem frequência.</span>
              </label>
              <p className="mt-4 text-xs text-[#666]">Os dados e a foto são usados apenas pela Nadgol Academy para a matrícula (LGPD). Para corrigir ou apagar, fale com a escola.</p>

              {erros.length > 0 && <div role="alert" className="mt-4 rounded-[10px] border border-[#a80000] bg-[#fff1f1] p-4 text-sm"><b>Confira:</b>{erros.map(e => <div key={e}>{e}</div>)}</div>}
              <button type="submit" disabled={enviando} className="mt-4 w-full rounded-xl bg-[#a80000] py-4 text-lg font-bold text-white disabled:opacity-50">{enviando ? 'Enviando…' : 'Enviar pré-matrícula'}</button>
            </form>
          </main>
        )}
        <footer className="bg-black px-6 py-5 text-center text-xs text-[#aaa]">Nadgol Academy • Mapear • Lapidar • Projetar</footer>
      </div>
    </div>
  );
}
