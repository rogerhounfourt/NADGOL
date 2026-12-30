-- 0011: avisa por e-mail (Resend) cada rematrícula e pré-matrícula nova.
-- Segredos no Vault: nadgol_resend_key (obrigatório) e nadgol_resend_from (opcional). Sem a chave, não faz nada.
-- Por serem dados de menores, o e-mail não leva CPF, saúde nem foto.

create or replace function public.nadgol_enviar_aviso(p_assunto text, p_texto text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_chave text; v_de text;
begin
  select decrypted_secret into v_chave from vault.decrypted_secrets where name = 'nadgol_resend_key';
  if v_chave is null then return null; end if;
  select decrypted_secret into v_de from vault.decrypted_secrets where name = 'nadgol_resend_from';
  return net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_chave, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', coalesce(v_de, 'Nadgol Academy <avisos@nadgolacademy.com.br>'),
      'to', jsonb_build_array('kleyvison.rocha2@gmail.com', 'rhwebdeveloper@gmail.com'),
      'subject', p_assunto, 'text', p_texto)
  );
end $$;
revoke all on function public.nadgol_enviar_aviso(text, text) from public, anon, authenticated;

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
      'Unidade: ' || (r->>'unidade'),
      'Plano: ' || (r->>'plano'),
      'Responsável: ' || coalesce(r->>'responsavel_nome', r->>'nome_responsavel'),
      'WhatsApp: ' || coalesce(r->>'responsavel_whatsapp', r->>'telefone_responsavel'),
      '', 'Ficha completa no painel: https://app.nadgolacademy.com.br'));
  return new;
exception when others then
  -- o aviso nunca pode impedir o cadastro
  raise warning 'aviso de cadastro falhou: %', sqlerrm;
  return new;
end $$;
revoke all on function public.nadgol_avisar_cadastro() from public, anon, authenticated;

drop trigger if exists nadgol_rematriculas_aviso on public.nadgol_rematriculas;
create trigger nadgol_rematriculas_aviso after insert on public.nadgol_rematriculas
  for each row execute function public.nadgol_avisar_cadastro();
drop trigger if exists nadgol_pre_matriculas_aviso on public.nadgol_pre_matriculas;
create trigger nadgol_pre_matriculas_aviso after insert on public.nadgol_pre_matriculas
  for each row execute function public.nadgol_avisar_cadastro();
