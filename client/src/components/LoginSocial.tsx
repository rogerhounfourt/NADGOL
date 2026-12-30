import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const PROVEDORES = [['google', 'Continuar com Google'], ['apple', 'Continuar com Apple']] as const;

/** Botões de Google/Apple. Só aparecem para o que estiver ligado no servidor. */
export default function LoginSocial({ onErro }: { onErro: (msg: string) => void }) {
  const [ligados, setLigados] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // shortcut: dentro do app nativo o redirecionamento não funciona; liberar quando entrar o plugin nativo
    if ('Capacitor' in window) return;
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } })
      .then(r => (r.ok ? r.json() : null))
      .then(s => setLigados(s?.external ?? {}))
      .catch(() => {});
  }, []);

  async function entrar(provider: 'google' | 'apple') {
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
    if (error) onErro('Não foi possível abrir o login. Tente de novo.');
  }

  return (
    <div className="mt-3 grid gap-2">
      {PROVEDORES.filter(([p]) => ligados[p]).map(([p, rotulo]) => (
        <button key={p} type="button" onClick={() => void entrar(p)} className="w-full rounded-lg bg-white py-3 text-sm font-semibold text-black">{rotulo}</button>
      ))}
    </div>
  );
}
