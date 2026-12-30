-- Anexos só entram na criação da monitoria e não mudam depois. Rodar uma vez no SQL Editor.
create or replace function public.travar_anexos() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- exclusão da monitoria inteira (api/monitoria) e manutenção pelo painel continuam liberadas
  if coalesce(auth.role(), 'service_role') = 'service_role' then
    return coalesce(new, old);
  end if;
  if tg_op = 'INSERT' then
    if exists (select 1 from public."MONITORIAS" m
               where m.id = new.monitoria_id and jsonb_array_length(to_jsonb(m.historico)) <= 1) then
      return new;
    end if;
  elsif tg_op = 'UPDATE'
    and (new.monitoria_id, new.nome, new.tipo, new.path, new.url)
        is not distinct from (old.monitoria_id, old.nome, old.tipo, old.path, old.url) then
    return new; -- só o controle de visualização muda
  end if;
  raise exception 'Os anexos não podem ser alterados depois de criada a monitoria';
end $$;

drop trigger if exists travar_anexos on public."MONITORIA_ANEXOS";
create trigger travar_anexos before insert or update or delete on public."MONITORIA_ANEXOS"
  for each row execute function public.travar_anexos();
