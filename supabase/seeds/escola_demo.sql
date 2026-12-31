-- Escola fictícia "Nadgol Demo" para os revisores da Apple e do Google. Rodar de novo não duplica.
-- Os usuários daqui não têm senha (não entram). O login do revisor é criado por criar-revisor.sh.
do $$
declare v_escola uuid; v_adm uuid := gen_random_uuid(); v_pai uuid := gen_random_uuid(); v_t1 uuid; v_t2 uuid; a record;
begin
  if exists (select 1 from public.nadgol_escolas where slug = 'demo-lojas') then return; end if;
  insert into public.nadgol_escolas (nome, slug, plano, status) values ('Nadgol Demo', 'demo-lojas', 'elite', 'ativa') returning id into v_escola;

  insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
  select x.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', x.email, '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
  from (values (v_adm, 'demo.coordenacao@example.com'), (v_pai, 'demo.responsavel@example.com')) x(id, email);
  insert into public.nadgol_perfis (id, nome, email) values (v_adm, 'Coordenação Demo', 'demo.coordenacao@example.com'), (v_pai, 'Carlos Exemplo', 'demo.responsavel@example.com')
  on conflict (id) do update set nome = excluded.nome;
  insert into public.nadgol_membros (escola_id, usuario_id, papel) values (v_escola, v_adm, 'admin'), (v_escola, v_pai, 'responsavel');

  insert into public.nadgol_turmas (escola_id, nome, categoria, dia_semana, horario, treinador_nome) values (v_escola, 'Sub-11 Demo', 'Sub-11', 'Segunda e Quarta', '15:00', 'Treinador Exemplo') returning id into v_t1;
  insert into public.nadgol_turmas (escola_id, nome, categoria, dia_semana, horario, treinador_nome) values (v_escola, 'Sub-15 Demo', 'Sub-15', 'Terça e Quinta', '17:00', 'Treinador Exemplo') returning id into v_t2;

  for a in
    insert into public.nadgol_atletas (escola_id, nome, data_nascimento, posicao, pe_dominante, altura_cm, peso_kg, status, valor_mensalidade, dia_vencimento)
    select v_escola, n, d::date, p, 'Direito', h, k, 'ativo', 75, 5 from (values
      ('Aluno Exemplo Um', '2015-03-10', 'Goleiro', 140, 34), ('Aluno Exemplo Dois', '2016-07-22', 'Atacante', 133, 30),
      ('Aluno Exemplo Três', '2011-01-05', 'Meia', 165, 52), ('Aluno Exemplo Quatro', '2011-11-18', 'Zagueiro', 170, 58),
      ('Aluna Exemplo Cinco', '2015-09-30', 'Volante', 138, 33)) x(n, d, p, h, k)
    returning id, data_nascimento
  loop
    insert into public.nadgol_presencas (escola_id, turma_id, atleta_id, data, status)
    values (v_escola, case when a.data_nascimento > '2013-01-01' then v_t1 else v_t2 end, a.id, current_date - 7, 'presente');
    insert into public.nadgol_mensalidades (escola_id, atleta_id, competencia, valor, vencimento, status)
    values (v_escola, a.id, date_trunc('month', current_date)::date, 75, date_trunc('month', current_date)::date + 4, 'pendente');
  end loop;

  insert into public.nadgol_notificacoes (escola_id, titulo, mensagem, tipo, papeis) values (v_escola, 'Treino de sábado', 'Treino extra no sábado às 9h (dados de demonstração).', 'treino', array['admin','treinador','responsavel','atleta']);
  insert into public.nadgol_competicoes (escola_id, nome, data, local) values (v_escola, 'Copa Demonstração', current_date + 20, 'Campo Central');

  perform set_config('request.jwt.claims', json_build_object('sub', v_pai, 'role', 'authenticated')::text, true);
  insert into public.nadgol_mensagens (escola_id, sala, autor_id, mensagem) values (v_escola, 'geral', v_pai, 'Bom dia! O treino de sábado está confirmado?');
  perform set_config('request.jwt.claims', json_build_object('sub', v_adm, 'role', 'authenticated')::text, true);
  insert into public.nadgol_mensagens (escola_id, sala, autor_id, mensagem) values (v_escola, 'geral', v_adm, 'Confirmado, às 9h no campo principal.');
end $$;
