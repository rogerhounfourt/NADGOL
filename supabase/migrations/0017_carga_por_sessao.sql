-- Carga usada em cada exercício na sessão finalizada ({"Agachamento livre": 40}).
alter table public.nadgol_treino_sessoes
  add column if not exists cargas jsonb check (pg_column_size(cargas) < 4000);
