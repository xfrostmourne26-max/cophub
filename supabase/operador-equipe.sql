-- Equipe de cada operador. Rodar uma vez no SQL Editor. Depois, altere pelo Table Editor > OPERADOR_EQUIPE.
create table if not exists public."OPERADOR_EQUIPE" (
  email text primary key check (email = lower(email)),
  equipe text not null check (equipe in ('Alpha', 'Bravo', 'Charlie', 'Delta'))
);
alter table public."OPERADOR_EQUIPE" enable row level security;

-- gestão lê e altera tudo; cada pessoa só vê a própria equipe e informa uma única vez
drop policy if exists equipe_gestao on public."OPERADOR_EQUIPE";
create policy equipe_gestao on public."OPERADOR_EQUIPE" for all to authenticated
  using (public.mon_gestao()) with check (public.mon_gestao());
drop policy if exists equipe_ver on public."OPERADOR_EQUIPE";
create policy equipe_ver on public."OPERADOR_EQUIPE" for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));
drop policy if exists equipe_informar on public."OPERADOR_EQUIPE";
create policy equipe_informar on public."OPERADOR_EQUIPE" for insert to authenticated
  with check (email = lower(auth.jwt() ->> 'email'));
grant select, insert, update on public."OPERADOR_EQUIPE" to authenticated;

-- preenche com quem já está em api/_equipe.js (não sobrescreve o que já existir)
insert into public."OPERADOR_EQUIPE" (email, equipe) values
  ('lcastilhom@minsait.com', 'Delta'),
  ('vgamad@minsait.com', 'Delta'),
  ('msilvari@minsait.com', 'Delta'),
  ('ccalabrese@minsait.com', 'Delta'),
  ('tnazario@minsait.com', 'Delta'),
  ('isantosdos@minsait.com', 'Delta'),
  ('acarolina@minsait.com', 'Delta'),
  ('isdaniel@minsait.com', 'Delta'),
  ('passerman@minsait.com', 'Delta'),
  ('srocha@minsait.com', 'Delta'),
  ('joliveiram@minsait.com', 'Delta'),
  ('cburbela@minsait.com', 'Delta'),
  ('tsouzaa@minsait.com', 'Delta')
on conflict (email) do nothing;
