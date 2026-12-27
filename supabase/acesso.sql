-- Rode DEPOIS do schema.sql (SQL Editor > Run). Pode rodar de novo.
create table if not exists public."SOLICITACOES_ACESSO" (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 3 and 80),
  email text not null check (email = lower(email) and char_length(email) <= 120 and email like '%_@_%._%'),
  matricula text check (char_length(matricula) <= 30),
  status text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  criado_em timestamptz not null default now());
create unique index if not exists pedido_pendente on public."SOLICITACOES_ACESSO"(email) where status = 'pendente';

alter table public."SOLICITACOES_ACESSO" enable row level security;
revoke all on public."SOLICITACOES_ACESSO" from anon, authenticated;
grant insert (nome, email, matricula) on public."SOLICITACOES_ACESSO" to anon, authenticated;
grant select, update (status) on public."SOLICITACOES_ACESSO" to authenticated;

drop policy if exists pedir on public."SOLICITACOES_ACESSO";
create policy pedir on public."SOLICITACOES_ACESSO" for insert to anon, authenticated with check (status = 'pendente');
drop policy if exists ver on public."SOLICITACOES_ACESSO";
create policy ver on public."SOLICITACOES_ACESSO" for select to authenticated using (public.mon_gestao());
drop policy if exists decidir on public."SOLICITACOES_ACESSO";
create policy decidir on public."SOLICITACOES_ACESSO" for update to authenticated using (public.mon_gestao()) with check (public.mon_gestao());

-- Trava contra enxurrada de pedidos falsos.
create or replace function public.pedido_limite() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from "SOLICITACOES_ACESSO" where status = 'pendente') >= 100 then
    raise exception 'Muitos pedidos pendentes. Fale com a gestão.';
  end if;
  return new;
end $$;
drop trigger if exists pedido_limite on public."SOLICITACOES_ACESSO";
create trigger pedido_limite before insert on public."SOLICITACOES_ACESSO" for each row execute function public.pedido_limite();
