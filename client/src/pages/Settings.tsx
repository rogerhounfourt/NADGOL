import { useApp } from '@/contexts/AppContext';
import ExcluirConta from '@/components/ExcluirConta';

const PAPEL = { admin: 'Administrador', coach: 'Treinador', parent: 'Responsável', athlete: 'Atleta' } as const;
const titulo = { fontFamily: 'Barlow Condensed, sans-serif' };

export default function Settings() {
  const { currentUser, signOut } = useApp();
  const linhas = [
    ['Nome', currentUser?.name],
    ['E-mail', currentUser?.email],
    ['Função', currentUser && PAPEL[currentUser.role]],
    ['Escola', currentUser?.escolaNome],
  ];

  return (
    <div className="p-6" style={{ maxWidth: 720, fontFamily: 'DM Sans, sans-serif' }}>
      <h2 className="mb-6 text-2xl font-extrabold uppercase text-white" style={titulo}>Configurações</h2>

      <div className="nadgol-card mb-4 p-5">
        <h3 className="mb-2 text-base font-bold uppercase text-white" style={titulo}>Perfil</h3>
        {linhas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-[#1E1E1E] py-2.5 text-sm">
            <span className="text-white/50">{k}</span><span className="min-w-0 break-words text-right text-white">{v || '—'}</span>
          </div>
        ))}
        <button type="button" onClick={() => void signOut()} className="mt-4 rounded-md border border-[#2A2A2A] px-4 py-2.5 text-sm font-semibold text-white">Sair</button>
      </div>

      <div className="nadgol-card mb-4 p-5 text-sm">
        <h3 className="mb-3 text-base font-bold uppercase text-white" style={titulo}>Privacidade</h3>
        <p className="mb-4 flex gap-4">
          <a href="/privacidade.html" target="_blank" rel="noreferrer" className="text-white underline">Política de privacidade</a>
          <a href="/termos.html" target="_blank" rel="noreferrer" className="text-white underline">Termos de uso</a>
        </p>
        <ExcluirConta />
      </div>
    </div>
  );
}
