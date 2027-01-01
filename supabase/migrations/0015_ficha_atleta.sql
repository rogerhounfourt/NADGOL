-- Ficha complementar do atleta (cadastro em etapas, momento esportivo, perfil físico, saúde, boletim).
-- Tabela separada: não mexe em nadgol_atletas, na view de resumo nem na função de edição.
-- Leitura: quem pode ver o atleta. Escrita: só a equipe (mesma regra das avaliações).
create table if not exists public.nadgol_atleta_ficha (
  atleta_id uuid primary key,
  escola_id uuid not null references public.nadgol_escolas(id) on delete cascade,
  dados jsonb not null default '{}' check (pg_column_size(dados) < 20000),
  atualizado_em timestamptz not null default now(),
  foreign key (atleta_id, escola_id) references public.nadgol_atletas(id, escola_id) on delete cascade
);

alter table public.nadgol_atleta_ficha enable row level security;

drop policy if exists nadgol_atleta_ficha_sel on public.nadgol_atleta_ficha;
create policy nadgol_atleta_ficha_sel on public.nadgol_atleta_ficha for select to authenticated
  using (public.nadgol_pode_ver_atleta(atleta_id, escola_id));
drop policy if exists nadgol_atleta_ficha_wr on public.nadgol_atleta_ficha;
create policy nadgol_atleta_ficha_wr on public.nadgol_atleta_ficha for all to authenticated
  using (public.nadgol_is_staff(escola_id)) with check (public.nadgol_is_staff(escola_id));

drop trigger if exists nadgol_atleta_ficha_upd on public.nadgol_atleta_ficha;
create trigger nadgol_atleta_ficha_upd before update on public.nadgol_atleta_ficha
  for each row execute function public.nadgol_set_atualizado_em();

revoke all on public.nadgol_atleta_ficha from anon;
grant select, insert, update, delete on public.nadgol_atleta_ficha to authenticated;
grant all on public.nadgol_atleta_ficha to service_role;
