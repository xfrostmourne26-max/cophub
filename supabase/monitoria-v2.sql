-- Rode DEPOIS do schema.sql (SQL Editor > Run). Não apaga dados; pode rodar de novo.
alter table public."MONITORIAS"
  add column if not exists criado_em timestamptz,
  add column if not exists enviado_por text,
  add column if not exists enviado_em timestamptz,
  add column if not exists revisado_por text,
  add column if not exists revisado_em timestamptz,
  add column if not exists devolucoes int not null default 0,
  add column if not exists finalizado_em timestamptz;

-- Resume o histórico em colunas (a lista não precisa baixar o histórico: menos egress).
create or replace function public.mon_resumo() returns trigger language plpgsql as $$
declare e jsonb; o text; subiu text;
begin
  new.criado_em := null; new.enviado_por := null; new.enviado_em := null;
  new.revisado_por := null; new.revisado_em := null; new.devolucoes := 0; new.finalizado_em := null;
  for e in select value from jsonb_array_elements(new.historico) with ordinality order by ordinality loop
    o := e->>'oque';
    new.criado_em := coalesce(new.criado_em, (e->>'em')::timestamptz);
    if o ~ '^(Passou|Enviou|Contestou|Devolveu|Escalou)' then
      new.enviado_por := e->>'por'; new.enviado_em := (e->>'em')::timestamptz;
    end if;
    if subiu <> e->>'por' and o <> 'Salvou' and new.revisado_por is null then
      new.revisado_por := e->>'por'; new.revisado_em := (e->>'em')::timestamptz;
    end if;
    if o = 'Enviou o resultado' then subiu := e->>'por'; new.revisado_por := null; new.revisado_em := null; end if;
    if o ~ '^(Contestou|Devolveu)' then new.devolucoes := new.devolucoes + 1; end if;
    if o in ('Operador aprovou','Operador desaprovou','Finalizou') then new.finalizado_em := (e->>'em')::timestamptz; end if;
  end loop;
  return new;
end $$;

drop trigger if exists mon_resumo on public."MONITORIAS";
create trigger mon_resumo before insert or update on public."MONITORIAS"
  for each row execute function public.mon_resumo();

update public."MONITORIAS" set historico = historico; -- preenche as antigas
