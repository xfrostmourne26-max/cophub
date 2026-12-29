-- Rode uma vez no SQL Editor do Supabase. Requer a função mon_gestao() que o SANA já usa.
create table if not exists public."MONITORIA_CHECKLISTS" (
  mes text not null check (mes ~ '^\d{4}-\d{2}$'),
  turno text not null default 'Todos',
  dados jsonb not null default '{}',
  monitor text,
  updated_at timestamptz not null default now(),
  primary key (mes, turno)
);
alter table public."MONITORIA_CHECKLISTS" enable row level security;
drop policy if exists checklist_gestao on public."MONITORIA_CHECKLISTS";
create policy checklist_gestao on public."MONITORIA_CHECKLISTS" for all to authenticated
  using (public.mon_gestao()) with check (public.mon_gestao());
grant select, insert, update on public."MONITORIA_CHECKLISTS" to authenticated;
