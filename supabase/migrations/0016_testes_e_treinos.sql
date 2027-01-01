-- Testes físicos completos (colunas novas, sem mexer nas antigas), fichas de treino e sessões feitas.
alter table public.nadgol_avaliacoes_fisicas
  add column if not exists periodo text,
  add column if not exists responsavel text,
  add column if not exists observacoes text,
  add column if not exists extras jsonb check (pg_column_size(extras) < 8000);

create table if not exists public.nadgol_treinos (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.nadgol_escolas(id) on delete cascade,
  atleta_id uuid not null,
  titulo text not null check (char_length(titulo) between 1 and 80),
  foco text check (char_length(foco) <= 120),
  exercicios jsonb not null default '[]' check (jsonb_typeof(exercicios) = 'array' and pg_column_size(exercicios) < 20000),
  criado_em timestamptz not null default now(),
  foreign key (atleta_id, escola_id) references public.nadgol_atletas(id, escola_id) on delete cascade
);
create index if not exists nadgol_treinos_atleta_idx on public.nadgol_treinos (atleta_id, criado_em);

create table if not exists public.nadgol_treino_sessoes (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.nadgol_escolas(id) on delete cascade,
  atleta_id uuid not null,
  titulo text not null check (char_length(titulo) <= 80),
  data date not null default current_date,
  feitos smallint not null check (feitos >= 0),
  total smallint not null check (total >= feitos),
  duracao_min smallint not null check (duracao_min between 0 and 600),
  esforco smallint check (esforco between 0 and 10),
  registrado_por uuid default auth.uid() references public.nadgol_perfis(id) on delete set null,
  criado_em timestamptz not null default now(),
  foreign key (atleta_id, escola_id) references public.nadgol_atletas(id, escola_id) on delete cascade
);
create index if not exists nadgol_treino_sessoes_atleta_idx on public.nadgol_treino_sessoes (atleta_id, data desc);

alter table public.nadgol_treinos enable row level security;
alter table public.nadgol_treino_sessoes enable row level security;

-- Ficha de treino: quem pode ver o atleta lê; só a equipe escreve.
drop policy if exists nadgol_treinos_sel on public.nadgol_treinos;
create policy nadgol_treinos_sel on public.nadgol_treinos for select to authenticated using (public.nadgol_pode_ver_atleta(atleta_id, escola_id));
drop policy if exists nadgol_treinos_wr on public.nadgol_treinos;
create policy nadgol_treinos_wr on public.nadgol_treinos for all to authenticated using (public.nadgol_is_staff(escola_id)) with check (public.nadgol_is_staff(escola_id));

-- Sessão feita: o atleta/responsável também registra a do próprio atleta; apagar ou corrigir é da equipe.
drop policy if exists nadgol_sessoes_sel on public.nadgol_treino_sessoes;
create policy nadgol_sessoes_sel on public.nadgol_treino_sessoes for select to authenticated using (public.nadgol_pode_ver_atleta(atleta_id, escola_id));
drop policy if exists nadgol_sessoes_ins on public.nadgol_treino_sessoes;
create policy nadgol_sessoes_ins on public.nadgol_treino_sessoes for insert to authenticated with check (public.nadgol_pode_ver_atleta(atleta_id, escola_id) and registrado_por = auth.uid());
drop policy if exists nadgol_sessoes_wr on public.nadgol_treino_sessoes;
create policy nadgol_sessoes_wr on public.nadgol_treino_sessoes for all to authenticated using (public.nadgol_is_staff(escola_id)) with check (public.nadgol_is_staff(escola_id));

revoke all on public.nadgol_treinos, public.nadgol_treino_sessoes from anon;
grant select, insert, update, delete on public.nadgol_treinos, public.nadgol_treino_sessoes to authenticated;
grant all on public.nadgol_treinos, public.nadgol_treino_sessoes to service_role;
