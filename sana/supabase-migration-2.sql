-- ============================================================================
-- SANA — volta ao login próprio (e-mail/senha do Supabase, como no antigo Wiki
-- COPOM), SEM depender do Microsoft Teams. Rode no SQL Editor (mesmo projeto
-- yzqankpnwzjtojyvecku). É idempotente: pode rodar de novo sem problema.
--
-- O QUE MUDA:
--   • Quem NÃO está logado passa a poder LER naturezas, tópicos, artigos e
--     alinhamentos gerais (antes isso exigia estar "authenticated").
--   • Criar/editar/excluir continua exigindo login + cargo Supervisor+ (igual).
--   • FICHAS_PREENCHIDAS (monitorias) continua exigindo login sempre — é dado
--     sensível de atendimento, não é liberado para visitante.
--   • email_atual()/papel_atual()/garantir_perfil() não mudam: já liam o e-mail
--     de dentro do JWT, e o Supabase Auth (login por senha) também poe o e-mail
--     lá — funciona sem tocar nessas funções.
-- ============================================================================
begin;

-- 1) Reabilita o "Confirm email" automático NÃO é feito aqui — isso é um
--    interruptor em Authentication > Providers > Email no painel do Supabase,
--    não dá para mudar por SQL. Veja o aviso no fim deste arquivo.

-- 2) ARTIGOS / NATUREZAS / TOPICOS_COPOM / ALINHAMENTOS_GERAIS: libera a LEITURA
--    para visitantes (anon), mantendo escrita só para quem está logado e tem
--    cargo de gestão (Supervisor+).
do $$
declare t text;
begin
  foreach t in array array['ARTIGOS','NATUREZAS','TOPICOS_COPOM','ALINHAMENTOS_GERAIS'] loop
    execute format('drop policy if exists "ler" on public.%I', t);
    execute format('create policy "ler" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

-- 3) FICHAS_PREENCHIDAS fica como estava: só quem está logado lê/escreve
--    (a policy "ler" já é "to authenticated", nada a mudar aqui).

commit;

-- ============================================================================
-- IMPORTANTE — faça isto também, fora do SQL, no painel do Supabase:
--
-- 1) Authentication → Providers → Email → desative "Confirm email".
--    Sem isso, quem se cadastra fica esperando um e-mail de confirmação antes
--    de conseguir entrar (o app.js tenta logar na hora, mas vai falhar até você
--    desativar essa opção).
--
-- 2) Promova as pessoas (toda conta nova entra como 'atendente'):
--    update public."PERFIS_ACESSO" set papel = 'gerente'    where email = 'fulano@minsait.com';
--    update public."PERFIS_ACESSO" set papel = 'supervisor' where email in ('a@...','b@...');
--    Cargos válidos: atendente | supervisor | qualidade | suporte | coordenador | gerente
-- ============================================================================
