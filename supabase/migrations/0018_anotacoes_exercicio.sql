-- Anotação por exercício de cada atleta. Quem vê o atleta (equipe, ele e a família) lê e escreve.
create table if not exists public.nadgol_treino_notas (
  atleta_id uuid not null,
  escola_id uuid not null references public.nadgol_escolas(id) on delete cascade,
  exercicio text not null check (char_length(exercicio) between 1 and 100),
  nota text not null check (char_length(nota) <= 1000),
  atualizado_em timestamptz not null default now(),
  primary key (atleta_id, exercicio),
  foreign key (atleta_id, escola_id) references public.nadgol_atletas(id, escola_id) on delete cascade
);
alter table public.nadgol_treino_notas enable row level security;
drop policy if exists nadgol_treino_notas_all on public.nadgol_treino_notas;
create policy nadgol_treino_notas_all on public.nadgol_treino_notas for all to authenticated
  using (public.nadgol_pode_ver_atleta(atleta_id, escola_id)) with check (public.nadgol_pode_ver_atleta(atleta_id, escola_id));
revoke all on public.nadgol_treino_notas from anon;
grant select, insert, update, delete on public.nadgol_treino_notas to authenticated;
grant all on public.nadgol_treino_notas to service_role;
