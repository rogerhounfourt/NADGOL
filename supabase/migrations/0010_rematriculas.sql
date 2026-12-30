-- 0010: Rematrícula (formulário público) — dados de menores: o público só envia, só o admin lê.

create table if not exists public.nadgol_rematriculas (
  id uuid primary key default gen_random_uuid(),
  escola_id uuid not null references public.nadgol_escolas(id) on delete cascade,
  aluno_nome text not null check (char_length(aluno_nome) between 3 and 120),
  aluno_nascimento date not null,
  foto_path text not null,
  unidade text not null check (unidade in ('Serrinha','Coité','Barrocas')),
  plano text not null check (plano in ('Start','Pro')),
  time_torce text check (char_length(time_torce) <= 60),
  responsavel_nome text not null check (char_length(responsavel_nome) between 3 and 120),
  responsavel_cpf text not null check (responsavel_cpf ~ '^[0-9]{11}$'),
  responsavel_whatsapp text not null check (responsavel_whatsapp ~ '^[0-9]{10,11}$'),
  aluno_whatsapp text check (aluno_whatsapp ~ '^[0-9]{10,11}$'),
  tem_irmao boolean not null,
  irmao_nome text check (char_length(irmao_nome) <= 120),
  escola_estudo text check (char_length(escola_estudo) <= 120),
  turno text check (turno in ('Manhã','Tarde','Noite','Integral')),
  integral_dias text[] not null default '{}' check (integral_dias <@ array['Segunda','Terça','Quarta','Quinta','Sexta']),
  peso_kg numeric(5,1) not null check (peso_kg between 10 and 200),
  altura_cm smallint not null check (altura_cm between 70 and 230),
  saude text check (char_length(saude) <= 500),
  autoriza_imagem boolean not null,
  observacao text check (char_length(observacao) <= 500),
  criado_em timestamptz not null default now(),
  check (foto_path like escola_id::text || '/%')
);
create index if not exists idx_rematriculas_escola on public.nadgol_rematriculas(escola_id, criado_em desc);

alter table public.nadgol_rematriculas enable row level security;
revoke all on public.nadgol_rematriculas from anon, public;
grant insert on public.nadgol_rematriculas to anon;
grant select, insert, delete on public.nadgol_rematriculas to authenticated;
grant all on public.nadgol_rematriculas to service_role;

drop policy if exists rematriculas_ins on public.nadgol_rematriculas;
drop policy if exists rematriculas_sel on public.nadgol_rematriculas;
drop policy if exists rematriculas_del on public.nadgol_rematriculas;
create policy rematriculas_ins on public.nadgol_rematriculas for insert to anon, authenticated with check (true);
create policy rematriculas_sel on public.nadgol_rematriculas for select to authenticated using (public.nadgol_is_admin(escola_id));
create policy rematriculas_del on public.nadgol_rematriculas for delete to authenticated using (public.nadgol_is_admin(escola_id));

-- O público não lê nadgol_escolas; esta função entrega só o id da escola do formulário.
create or replace function public.nadgol_escola_rematricula()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.nadgol_escolas where slug = 'nadgol';
$$;
revoke all on function public.nadgol_escola_rematricula() from public;
grant execute on function public.nadgol_escola_rematricula() to anon, authenticated;

-- Fotos em bucket PRIVADO. Caminho: <escola_id>/<uuid>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nadgol-rematriculas', 'nadgol-rematriculas', false, 2097152, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists nadgol_remat_ins on storage.objects;
drop policy if exists nadgol_remat_sel on storage.objects;
drop policy if exists nadgol_remat_del on storage.objects;
create policy nadgol_remat_ins on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'nadgol-rematriculas' and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$');
-- "case" garante que o ::uuid só roda em arquivos deste bucket
create policy nadgol_remat_sel on storage.objects for select to authenticated
  using (case when bucket_id = 'nadgol-rematriculas' then public.nadgol_is_admin(split_part(name, '/', 1)::uuid) else false end);
create policy nadgol_remat_del on storage.objects for delete to authenticated
  using (case when bucket_id = 'nadgol-rematriculas' then public.nadgol_is_admin(split_part(name, '/', 1)::uuid) else false end);
