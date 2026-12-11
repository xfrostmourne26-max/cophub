-- ============================================================================
-- SANA — migração: autenticação pelo Microsoft Teams + novos cargos
-- Rode TUDO de uma vez no SQL Editor do Supabase (projeto yzqankpnwzjtojyvecku).
-- É idempotente: pode rodar de novo sem problema.
--
-- Corrige o erro:  42P16: column "id" is in a primary key
--   Causa: a versão anterior fazia "alter column id drop not null" numa coluna que era a
--   PRIMARY KEY. Aqui a chave primária é trocada para o e-mail ANTES de afrouxar o "id".
--
-- Cargos (do menor para o maior): atendente < supervisor < qualidade < suporte < coordenador < gerente
-- De SUPERVISOR em diante: criar / editar / excluir posts, tópicos, naturezas e fichas.
-- ============================================================================
begin;

-- 0) Sobras do login antigo (Supabase Auth / OAuth) ---------------------------
drop trigger  if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- Tabelas públicas não podem mais exigir que o usuário exista em auth.users
-- (o login agora vem do Teams; o Supabase Auth não cria mais usuários).
do $$
declare r record;
begin
  for r in
    select c.conrelid::regclass as tabela, c.conname
    from pg_constraint c
    where c.contype = 'f'
      and c.confrelid = 'auth.users'::regclass
      and c.connamespace = 'public'::regnamespace
  loop
    execute format('alter table %s drop constraint %I', r.tabela, r.conname);
    raise notice 'FK removida: % . %', r.tabela, r.conname;
  end loop;
end $$;

-- 1) PERFIS_ACESSO: identificado pelo e-mail (chave primária) ------------------
alter table public."PERFIS_ACESSO" add column if not exists nome text;

update public."PERFIS_ACESSO" set email = lower(trim(email)) where email is not null;
delete from public."PERFIS_ACESSO" where email is null or email = '';          -- sem e-mail não há como casar com o Teams
delete from public."PERFIS_ACESSO" a using public."PERFIS_ACESSO" b             -- e-mails repetidos: fica 1
  where a.email = b.email and a.ctid > b.ctid;

do $$
declare pk text;
begin
  select conname into pk from pg_constraint
   where conrelid = 'public."PERFIS_ACESSO"'::regclass and contype = 'p';
  if pk is not null then
    execute format('alter table public."PERFIS_ACESSO" drop constraint %I', pk);   -- tira a PK do "id"
  end if;
end $$;

alter table public."PERFIS_ACESSO" drop constraint if exists "PERFIS_ACESSO_email_key";
alter table public."PERFIS_ACESSO" alter column id drop not null;                   -- agora permitido
alter table public."PERFIS_ACESSO" alter column email set not null;
alter table public."PERFIS_ACESSO" add constraint "PERFIS_ACESSO_pkey" primary key (email);

-- 2) Cargos novos ---------------------------------------------------------------
do $$
declare r record;
begin
  -- remove CHECKs antigos que limitavam os valores de "papel"
  for r in
    select conname from pg_constraint
    where conrelid = 'public."PERFIS_ACESSO"'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%papel%'
  loop
    execute format('alter table public."PERFIS_ACESSO" drop constraint %I', r.conname);
  end loop;
end $$;

alter table public."PERFIS_ACESSO" alter column papel drop default;
alter table public."PERFIS_ACESSO" alter column papel type text using papel::text;   -- caso fosse enum

update public."PERFIS_ACESSO" set papel = case
  when lower(trim(papel)) in ('atendente','supervisor','qualidade','suporte','coordenador','gerente') then lower(trim(papel))
  when lower(trim(papel)) = 'editor' then 'supervisor'      -- editor antigo  -> supervisor
  when lower(trim(papel)) = 'admin'  then 'suporte'         -- admin antigo   -> suporte
  else 'atendente'                                          -- user/operador  -> atendente
end;

alter table public."PERFIS_ACESSO" alter column papel set default 'atendente';
alter table public."PERFIS_ACESSO" alter column papel set not null;
alter table public."PERFIS_ACESSO"
  add constraint "PERFIS_ACESSO_papel_check"
  check (papel in ('atendente','supervisor','qualidade','suporte','coordenador','gerente'));

-- 3) Funções auxiliares ---------------------------------------------------------
-- O JWT é emitido por /api/auth-teams (api do hub) e traz o e-mail da conta do Teams.
create or replace function public.email_atual()
returns text language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

create or replace function public.papel_atual()
returns text language sql stable security definer set search_path = public as $$
  select papel from public."PERFIS_ACESSO" where email = public.email_atual()
$$;

create or replace function public.eh_gestao()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.papel_atual() in ('supervisor','qualidade','suporte','coordenador','gerente'), false)
$$;

-- Primeiro acesso: cria o perfil como 'atendente' e devolve o cargo. O navegador NUNCA escolhe o cargo.
create or replace function public.garantir_perfil(p_nome text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_email text := public.email_atual();
  v_papel text;
begin
  if v_email = '' then
    raise exception 'não autenticado' using errcode = '28000';
  end if;
  insert into public."PERFIS_ACESSO" (email, nome, papel)
  values (v_email, nullif(trim(p_nome), ''), 'atendente')
  on conflict (email) do update
    set nome = coalesce(public."PERFIS_ACESSO".nome, excluded.nome)
  returning papel into v_papel;
  return v_papel;
end $$;

revoke all on function public.garantir_perfil(text) from public, anon;
grant execute on function public.garantir_perfil(text) to authenticated;
grant execute on function public.email_atual(), public.papel_atual(), public.eh_gestao() to anon, authenticated;

-- 4) RLS --------------------------------------------------------------------------
-- PERFIS_ACESSO: cada pessoa lê só o PRÓPRIO perfil. Sem policy de escrita = ninguém altera cargo
-- pelo navegador (só você, no Table Editor, ou funções SECURITY DEFINER acima).
alter table public."PERFIS_ACESSO" enable row level security;
do $$ declare pol record; begin
  for pol in select policyname from pg_policies where schemaname='public' and tablename='PERFIS_ACESSO' loop
    execute format('drop policy %I on public."PERFIS_ACESSO"', pol.policyname);
  end loop;
end $$;
create policy "perfil: le o proprio" on public."PERFIS_ACESSO"
  for select to authenticated using (email = public.email_atual());

-- ARTIGOS / NATUREZAS / TOPICOS_COPOM: só quem está logado lê; só Supervisor+ escreve.
-- (As policies antigas dessas tabelas são substituídas — elas usavam os cargos velhos.)
do $$
declare t text; pol record;
begin
  foreach t in array array['ARTIGOS','NATUREZAS','TOPICOS_COPOM'] loop
    execute format('alter table public.%I enable row level security', t);
    for pol in select policyname from pg_policies where schemaname='public' and tablename=t loop
      execute format('drop policy %I on public.%I', pol.policyname, t);
    end loop;
    execute format('create policy "ler" on public.%I for select to authenticated using (true)', t);
    execute format('create policy "gestao insere" on public.%I for insert to authenticated with check (public.eh_gestao())', t);
    execute format('create policy "gestao atualiza" on public.%I for update to authenticated using (public.eh_gestao()) with check (public.eh_gestao())', t);
    execute format('create policy "gestao exclui" on public.%I for delete to authenticated using (public.eh_gestao())', t);
  end loop;
end $$;

-- ALINHAMENTOS_GERAIS (posts): só quem está logado lê; Supervisor+ cria/edita/exclui.
-- Comentários/ciência de qualquer logado passam pela função comentar_alinhamento() (abaixo).
do $$
declare pol record; tipo text;
begin
  alter table public."ALINHAMENTOS_GERAIS" enable row level security;
  for pol in select policyname from pg_policies where schemaname='public' and tablename='ALINHAMENTOS_GERAIS' loop
    execute format('drop policy %I on public."ALINHAMENTOS_GERAIS"', pol.policyname);
  end loop;
  select data_type into tipo from information_schema.columns
   where table_schema='public' and table_name='ALINHAMENTOS_GERAIS' and column_name='comentarios';
  if tipo = 'json' then
    alter table public."ALINHAMENTOS_GERAIS" alter column comentarios type jsonb using comentarios::jsonb;
  end if;
end $$;
create policy "ler" on public."ALINHAMENTOS_GERAIS" for select to authenticated using (true);
create policy "gestao insere" on public."ALINHAMENTOS_GERAIS" for insert to authenticated with check (public.eh_gestao());
create policy "gestao atualiza" on public."ALINHAMENTOS_GERAIS" for update to authenticated using (public.eh_gestao()) with check (public.eh_gestao());
create policy "gestao exclui" on public."ALINHAMENTOS_GERAIS" for delete to authenticated using (public.eh_gestao());

create or replace function public.comentar_alinhamento(p_id text, p_texto text)
returns void language plpgsql security definer set search_path = public as $$
declare v_email text := public.email_atual();
begin
  if v_email = '' then raise exception 'não autenticado' using errcode = '28000'; end if;
  if length(trim(coalesce(p_texto, ''))) = 0 then return; end if;
  update public."ALINHAMENTOS_GERAIS"
     set comentarios = coalesce(comentarios, '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
           'id',    'rep_' || (extract(epoch from clock_timestamp()) * 1000)::bigint,
           'autor', v_email,
           'texto', left(p_texto, 2000),
           'data',  to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')))
   where id::text = p_id;
end $$;
revoke all on function public.comentar_alinhamento(text, text) from public, anon;
grant execute on function public.comentar_alinhamento(text, text) to authenticated;

-- FICHAS_PREENCHIDAS (monitorias — dado sensível):
--   ler: o próprio atendente avaliado ou Supervisor+ | criar/excluir: Supervisor+
--   atualizar: Supervisor+; o atendente só registra ciência/contestação (trigger abaixo garante isso)
alter table public."FICHAS_PREENCHIDAS" enable row level security;
do $$ declare pol record; begin
  for pol in select policyname from pg_policies where schemaname='public' and tablename='FICHAS_PREENCHIDAS' loop
    execute format('drop policy %I on public."FICHAS_PREENCHIDAS"', pol.policyname);
  end loop;
end $$;
create policy "ler" on public."FICHAS_PREENCHIDAS" for select to authenticated
  using (lower(usuario_email) = public.email_atual() or public.eh_gestao());
create policy "gestao insere" on public."FICHAS_PREENCHIDAS" for insert to authenticated with check (public.eh_gestao());
create policy "gestao exclui" on public."FICHAS_PREENCHIDAS" for delete to authenticated using (public.eh_gestao());
create policy "gestao ou dono atualiza" on public."FICHAS_PREENCHIDAS" for update to authenticated
  using (public.eh_gestao() or lower(usuario_email) = public.email_atual())
  with check (public.eh_gestao() or lower(usuario_email) = public.email_atual());

create or replace function public.fichas_restringe_dono()
returns trigger language plpgsql as $$
declare
  livres text[] := array['usuario_id','status','respostas','updated_at'];
  extras text[] := array['_vistoUsuario','_contestacao'];
begin
  if public.eh_gestao() then return new; end if;
  if (to_jsonb(new) - livres) is distinct from (to_jsonb(old) - livres) then
    raise exception 'Atendente só pode registrar ciência ou contestação.';
  end if;
  if new.status not in ('finalizada','contestada') then
    raise exception 'Status inválido para o atendente.';
  end if;
  if ((to_jsonb(new) -> 'respostas') - extras) is distinct from ((to_jsonb(old) -> 'respostas') - extras) then
    raise exception 'Atendente não pode alterar as respostas da monitoria.';
  end if;
  return new;
end $$;
drop trigger if exists fichas_restringe_dono on public."FICHAS_PREENCHIDAS";
create trigger fichas_restringe_dono before update on public."FICHAS_PREENCHIDAS"
  for each row execute function public.fichas_restringe_dono();

-- Mídias do editor (bucket "midias"): qualquer um vê (URL pública); só Supervisor+ envia.
drop policy if exists "SANA midias envio" on storage.objects;
create policy "SANA midias envio" on storage.objects for insert to authenticated
  with check (bucket_id = 'midias' and public.eh_gestao());

commit;

-- ============================================================================
-- DEPOIS DE RODAR: promova as pessoas (o primeiro acesso de todo mundo é 'atendente'):
--   update public."PERFIS_ACESSO" set papel = 'gerente'     where email = 'fulano@seu-orgao.gov.br';
--   update public."PERFIS_ACESSO" set papel = 'supervisor'  where email in ('a@...','b@...');
-- Cargos válidos: atendente | supervisor | qualidade | suporte | coordenador | gerente
-- ============================================================================
