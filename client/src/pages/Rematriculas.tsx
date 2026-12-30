import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useApp } from '@/contexts/AppContext';
import { Loading, Empty, ErrorState } from '@/components/PageState';
import { useRematriculas, useDeleteRematricula, type Rematricula } from '@/lib/queries';
import { UNIDADES, digitos, formatarFone, resumo, textoWhatsapp } from '@/lib/rematricula';

const botao = 'rounded-md border border-[#2A2A2A] px-3 py-2 text-xs font-semibold text-white';

function Card({ r }: { r: Rematricula }) {
  const [aberto, setAberto] = useState(false);
  const apagar = useDeleteRematricula();

  return (
    <div className="nadgol-card mb-3 p-4">
      <button type="button" aria-expanded={aberto} onClick={() => setAberto(!aberto)} className="flex w-full items-center gap-3 text-left">
        {r.fotoUrl ? <img src={r.fotoUrl} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" /> : <span className="h-12 w-12 shrink-0 rounded-full bg-[#1A1A1A]" />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-white">{r.aluno_nome}</span>
          <span className="block text-xs text-[#888]">{r.unidade} · {r.plano} · {r.responsavel_nome} · {formatarFone(r.responsavel_whatsapp)}</span>
          <span className="block text-xs text-[#888]">Recebida em {new Date(r.criado_em).toLocaleString('pt-BR')}</span>
        </span>
      </button>
      {aberto && (
        <div className="mt-4 border-t border-[#1E1E1E] pt-4">
          {r.fotoUrl && <a href={r.fotoUrl} target="_blank" rel="noreferrer" className="text-xs text-[#ff8a80] underline">Abrir foto</a>}
          <dl className="mt-2 space-y-1.5 text-sm">
            {resumo(r).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><dt className="shrink-0 text-[#888]">{k}</dt><dd className="min-w-0 break-words text-right text-white">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://wa.me/55${digitos(r.responsavel_whatsapp)}`} target="_blank" rel="noreferrer" className="rounded-md bg-[#1faa55] px-3 py-2 text-xs font-semibold text-white">Chamar responsável</a>
            <button type="button" className={botao} onClick={() => navigator.clipboard.writeText(textoWhatsapp(r)).then(() => toast.success('Dados copiados.'), () => toast.error('Não foi possível copiar.'))}>Copiar dados</button>
            <AlertDialog>
              <AlertDialogTrigger disabled={apagar.isPending} className={`${botao} text-[#ff8a80]`}>{apagar.isPending ? 'Apagando…' : 'Apagar'}</AlertDialogTrigger>
              <AlertDialogContent className="max-w-sm border-[#2A2A2A] bg-[#111] text-white">
                <AlertDialogHeader className="items-center text-center sm:text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#CC1A1A]/15 text-[#ff6b61]"><Trash2 size={22} aria-hidden /></span>
                  <AlertDialogTitle>Apagar rematrícula?</AlertDialogTitle>
                  <AlertDialogDescription className="text-[#bbb]">A ficha e a foto de <strong className="text-white">{r.aluno_nome}</strong> serão apagadas. Não dá para desfazer.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="grid grid-cols-2 gap-2">
                  <AlertDialogCancel className="mt-0 border-[#2A2A2A] bg-transparent text-white hover:bg-[#1A1A1A] hover:text-white">Cancelar</AlertDialogCancel>
                  <AlertDialogAction className="bg-[#CC1A1A] text-white hover:bg-[#a81515]" onClick={() => apagar.mutate(r)}>Apagar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Rematriculas() {
  const { demo } = useApp();
  const [busca, setBusca] = useState('');
  const [unidade, setUnidade] = useState('Todas');
  const query = useRematriculas();
  const todas = query.data ?? [];
  const termo = busca.trim().toLowerCase();
  const fone = digitos(termo);
  const lista = todas.filter(r => (unidade === 'Todas' || r.unidade === unidade) && (!termo
    || r.aluno_nome.toLowerCase().includes(termo) || r.responsavel_nome.toLowerCase().includes(termo)
    || (fone !== '' && r.responsavel_whatsapp.includes(fone))));

  return (
    <div style={{ padding: '24px', maxWidth: '900px' }}>
      <h2 className="text-2xl font-extrabold uppercase text-white" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>Rematrículas</h2>
      <p className="mb-4 text-xs text-[#888]">{todas.length} recebida(s){UNIDADES.map(u => ` · ${u} ${todas.filter(r => r.unidade === u).length}`).join('')}</p>
      {demo && <p className="mb-4 text-xs text-[#EAB308]">Modo demonstração: conecte o banco para ver as rematrículas reais.</p>}
      <input aria-label="Buscar aluno, responsável ou WhatsApp" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar aluno, responsável ou WhatsApp" className="mb-3 w-full rounded-md border border-[#2A2A2A] bg-[#1A1A1A] px-3 py-2 text-sm text-white" />
      <div className="mb-4 flex flex-wrap gap-2">
        {['Todas', ...UNIDADES].map(u => <button key={u} type="button" aria-pressed={unidade === u} onClick={() => setUnidade(u)} className={`${botao} ${unidade === u ? 'bg-[#CC1A1A]' : ''}`}>{u}</button>)}
      </div>
      {query.isLoading ? <Loading /> : query.isError ? <ErrorState onRetry={() => query.refetch()} />
        : lista.length === 0 ? <Empty title={todas.length ? 'Nada encontrado com esse filtro' : 'Nenhuma rematrícula recebida'} />
          : lista.map(r => <Card key={r.id} r={r} />)}
    </div>
  );
}
