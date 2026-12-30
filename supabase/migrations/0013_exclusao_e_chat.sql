-- 0013: excluir a própria conta; denunciar e bloquear no chat. Rodar como supabase_admin.

-- O login é compartilhado com outros sistemas do mesmo servidor: os dados do NADGOL saem sempre;
-- o login só sai quando nenhum outro sistema tem registro dessa pessoa.
-- shortcut: só enxerga vínculos com chave estrangeira; rever se outro sistema guardar o id sem ela.
create or replace function public.nadgol_excluir_minha_conta()
returns boolean language plpgsql security definer set search_path = public as $$
declare v uuid := auth.uid(); r record; v_usa boolean;
begin
  if v is null then raise exception 'Não autenticado'; end if;
  if exists (
    select 1 from public.nadgol_membros m where m.usuario_id = v and m.papel = 'admin' and m.ativo
      and not exists (select 1 from public.nadgol_membros o where o.escola_id = m.escola_id and o.usuario_id <> v and o.papel = 'admin' and o.ativo)
  ) then
    raise exception 'ULTIMO_ADMIN';
  end if;

  update public.nadgol_convites set criado_por = null where criado_por = v;
  update public.nadgol_convites set usado_por = null where usado_por = v;
  update public.nadgol_presencas set registrado_por = null where registrado_por = v;
  update public.nadgol_notificacoes set criado_por = null where criado_por = v;
  update public.nadgol_avaliacoes_fisicas set registrado_por = null where registrado_por = v;
  update public.nadgol_avaliacoes set avaliador_id = null where avaliador_id = v;
  update public.nadgol_quadros_taticos set criado_por = null where criado_por = v;
  update public.nadgol_pre_matriculas set aprovada_por = null where aprovada_por = v;
  delete from public.nadgol_perfis where id = v;

  for r in
    select c.conrelid::regclass as tabela, a.attname as coluna
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where c.contype = 'f' and n.nspname = 'public' and t.relname not like 'nadgol%' and t.relname <> 'trans_profiles'
      and c.confrelid in ('auth.users'::regclass, to_regclass('public.trans_profiles'))
  loop
    execute format('select exists (select 1 from %s where %I = $1)', r.tabela, r.coluna) into v_usa using v;
    if v_usa then return false; end if;
  end loop;

  delete from auth.users where id = v;
  return true;
end $$;
revoke all on function public.nadgol_excluir_minha_conta() from public, anon;
grant execute on function public.nadgol_excluir_minha_conta() to authenticated;

create table if not exists public.nadgol_denuncias (
  mensagem_id uuid not null references public.nadgol_mensagens(id) on delete cascade,
  denunciante_id uuid not null default auth.uid() references public.nadgol_perfis(id) on delete cascade,
  escola_id uuid not null references public.nadgol_escolas(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (mensagem_id, denunciante_id)
);
alter table public.nadgol_denuncias enable row level security;
drop policy if exists denuncias_ins on public.nadgol_denuncias;
create policy denuncias_ins on public.nadgol_denuncias for insert to authenticated
  with check (denunciante_id = auth.uid() and public.nadgol_is_membro(escola_id)
    and exists (select 1 from public.nadgol_mensagens m where m.id = mensagem_id and m.escola_id = nadgol_denuncias.escola_id));
drop policy if exists denuncias_sel on public.nadgol_denuncias;
create policy denuncias_sel on public.nadgol_denuncias for select to authenticated
  using (denunciante_id = auth.uid() or public.nadgol_is_admin(escola_id));
grant select, insert on public.nadgol_denuncias to authenticated;

create table if not exists public.nadgol_bloqueios (
  usuario_id uuid not null default auth.uid() references public.nadgol_perfis(id) on delete cascade,
  bloqueado_id uuid not null references public.nadgol_perfis(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (usuario_id, bloqueado_id)
);
alter table public.nadgol_bloqueios enable row level security;
drop policy if exists bloqueios_dono on public.nadgol_bloqueios;
create policy bloqueios_dono on public.nadgol_bloqueios for all to authenticated
  using (usuario_id = auth.uid()) with check (usuario_id = auth.uid() and bloqueado_id <> auth.uid());
grant select, insert, delete on public.nadgol_bloqueios to authenticated;

create or replace function public.nadgol_avisar_denuncia()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.nadgol_enviar_aviso('Mensagem denunciada no chat',
    'Uma mensagem do chat foi denunciada. Revise em até 24 horas: https://app.nadgolacademy.com.br');
  return new;
exception when others then
  raise warning 'aviso de denúncia falhou: %', sqlerrm;
  return new;
end $$;
revoke all on function public.nadgol_avisar_denuncia() from public, anon, authenticated;
create or replace trigger nadgol_denuncias_aviso after insert on public.nadgol_denuncias
  for each row execute function public.nadgol_avisar_denuncia();
