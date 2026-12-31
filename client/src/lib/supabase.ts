import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Sem as variáveis, o app abre em modo demonstração (dados de exemplo, sem login real). */
export const isSupabaseConfigured = Boolean(url && anonKey);

/** Quem chega pelo link de "Esqueci a senha" precisa criar a senha nova; lido antes de o cliente limpar o endereço. */
export const CHAVE_RECUPERACAO = "nadgol_recuperacao";
if (window.location.hash.includes("type=recovery")) sessionStorage.setItem(CHAVE_RECUPERACAO, "1");

/** Endereço público para links de e-mail e convite: dentro do app de celular o endereço da tela é https://localhost. */
export const URL_APP = window.location.protocol === "https:" && window.location.hostname === "localhost" ? "https://app.nadgolacademy.com.br" : window.location.origin;

export const supabase = createClient(url ?? "https://nao-configurado.invalid", anonKey ?? "nao-configurado", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "nadgol-auth" },
});
