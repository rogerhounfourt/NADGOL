-- 0012: pré-matrícula com o formulário novo da Nadgol. Rodar como dono da tabela (supabase_admin).
alter table public.nadgol_pre_matriculas
  alter column sexo drop not null,
  add column if not exists foto_path text,
  add column if not exists ficha jsonb check (pg_column_size(ficha) < 4000);

-- o público só cria pedido pendente, e a foto tem de ser da mesma escola
drop policy if exists "pre_matriculas_insert_public" on public.nadgol_pre_matriculas;
create policy "pre_matriculas_insert_public" on public.nadgol_pre_matriculas for insert
  with check (status = 'pendente' and aprovada_por is null and aprovada_em is null
    and (foto_path is null or foto_path like escola_id::text || '/%'));

create or replace function public.nadgol_avisar_cadastro()
returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(new); v_tipo text; v_aluno text;
begin
  v_tipo := case tg_table_name when 'nadgol_rematriculas' then 'Rematrícula' else 'Pré-matrícula' end;
  v_aluno := coalesce(r->>'aluno_nome', r->>'nome_atleta');
  perform public.nadgol_enviar_aviso(
    'Nova ' || lower(v_tipo) || ': ' || v_aluno,
    concat_ws(E'\n',
      v_tipo || ' recebida no site.', '',
      'Aluno: ' || v_aluno,
      'Unidade: ' || coalesce(r->>'unidade', r->'ficha'->>'unidade'),
      'Plano: ' || coalesce(r->>'plano', r->'ficha'->>'plano'),
      'Responsável: ' || coalesce(r->>'responsavel_nome', r->>'nome_responsavel'),
      'WhatsApp: ' || coalesce(r->>'responsavel_whatsapp', r->>'telefone_responsavel'),
      '', 'Ficha completa no painel: https://app.nadgolacademy.com.br'));
  return new;
exception when others then
  -- o aviso nunca pode impedir o cadastro
  raise warning 'aviso de cadastro falhou: %', sqlerrm;
  return new;
end $$;
