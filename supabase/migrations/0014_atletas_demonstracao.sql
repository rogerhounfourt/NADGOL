-- Atletas fictícios de demonstração, rotulados e separados dos reais.
-- Idempotente: não duplica se rodar de novo. Apagar depois: delete where nome like 'DEMONSTRAÇÃO%'.
insert into public.nadgol_atletas (escola_id, nome, data_nascimento, posicao, pe_dominante, observacoes, status)
select e.id, v.nome, v.nasc::date, v.pos, 'Direito', 'Atleta fictício de demonstração para testes.', 'ativo'
from public.nadgol_escolas e
cross join (values
  ('DEMONSTRAÇÃO · Atleta A — Profissional em férias', '1999-03-10', 'Meia'),
  ('DEMONSTRAÇÃO · Atleta B — Sub-15', '2011-06-15', 'Ponta'),
  ('DEMONSTRAÇÃO · Atleta C — Sub-13', '2013-02-20', 'Atacante'),
  ('DEMONSTRAÇÃO · Atleta D — Sub-11', '2015-09-05', 'Meia'),
  ('DEMONSTRAÇÃO · Atleta E — Sub-17', '2009-11-12', 'Ponta'),
  ('DEMONSTRAÇÃO · Atleta F — Sub-12', '2014-04-18', 'Atacante'),
  ('DEMONSTRAÇÃO · Atleta G — Sub-14', '2012-08-25', 'Meia')
) as v(nome, nasc, pos)
where not exists (
  select 1 from public.nadgol_atletas a where a.escola_id = e.id and a.nome = v.nome
);
