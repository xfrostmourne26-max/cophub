-- SANA: controle de versão para sincronização incremental. Pode rodar mais de uma vez.
begin;
create table if not exists public."SYNC_VERSAO" (
  tabela text primary key,
  versao bigint not null default 1
);
alter table public."SYNC_VERSAO" enable row level security;
drop policy if exists sync_leitura on public."SYNC_VERSAO";
create policy sync_leitura on public."SYNC_VERSAO" for select to anon, authenticated using (true);
grant select on public."SYNC_VERSAO" to anon, authenticated;

create or replace function public.sana_toca_linha() returns trigger language plpgsql as $$
begin new.updated_at := clock_timestamp(); return new; end $$;

create or replace function public.sana_nova_versao() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public."SYNC_VERSAO" set versao = versao + 1 where tabela = tg_table_name;
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['NATUREZAS','ARTIGOS','TOPICOS_COPOM','ALINHAMENTOS_GERAIS','FICHAS_PREENCHIDAS'] loop
    execute format('alter table public.%I add column if not exists updated_at timestamptz not null default now()', t);
    execute format('drop trigger if exists sana_linha on public.%I', t);
    execute format('create trigger sana_linha before insert or update on public.%I for each row execute function public.sana_toca_linha()', t);
    execute format('drop trigger if exists sana_versao on public.%I', t);
    execute format('create trigger sana_versao after insert or update or delete on public.%I for each statement execute function public.sana_nova_versao()', t);
    insert into public."SYNC_VERSAO"(tabela) values (t) on conflict do nothing;
  end loop;
end $$;
commit;

-- Diagnóstico: tamanho do texto e quantas linhas têm imagem em base64
select 'ARTIGOS' tabela, pg_size_pretty(sum(octet_length(conteudo))::bigint) tamanho, count(*) filter (where conteudo like '%data:image%') com_base64 from public."ARTIGOS"
union all select 'TOPICOS_COPOM', pg_size_pretty(sum(octet_length(conteudo))::bigint), count(*) filter (where conteudo like '%data:image%') from public."TOPICOS_COPOM"
union all select 'ALINHAMENTOS_GERAIS', pg_size_pretty(sum(octet_length(conteudo_html))::bigint), count(*) filter (where conteudo_html like '%data:image%') from public."ALINHAMENTOS_GERAIS";
