# COPHUB — hub (Copycom + SANA)

Site estático + funções serverless na **Vercel**. CopHub e Copycom são **livres, sem login**. O
SANA também é livre para *ler*; só pede conta (e-mail/senha, do próprio Supabase) para quem vai
**criar, editar ou excluir** naturezas, tópicos, alinhamentos gerais ou fichas — exatamente como no
antigo "Wiki COPOM". A extensão Capi continua avisando sobre mensagens importantes do Teams, mas
isso não tem mais relação nenhuma com conseguir usar o site.

```
index.html, styles.css      página inicial do hub
shared/                     header.js/css (header único), config.js, capi-install.js
copycom/                    gerador de textos (busca por categoria OU por qualquer opção dentro delas)
sana/                       naturezas, alinhamentos gerais e monitoria (Supabase) — login próprio aqui
api/capi-api.js             backend do chat do Capi (Gemini) — única cópia
teams/manifest.template.json  manifesto do app do Teams (opcional — abrir o CopHub como aba dentro do Teams; não tem relação com login)
vercel.json, package.json
```

## 1) Login do SANA — e-mail/senha pelo próprio Supabase

Voltou a ser como no Wiki COPOM antigo: `sb.auth.signInWithPassword` / `sb.auth.signUp`, com a
sessão guardada no navegador. Não depende de Teams, de extensão, nem de nada da Vercel — por isso
**não existem mais variáveis de ambiente para a autenticação**. O e-mail da sessão (`email_atual()`
no SQL) decide o cargo de cada um, igual antes.

**No SQL Editor do Supabase, cole e rode `sana/supabase-migration-2.sql`** (idempotente — pode rodar
de novo sem medo). Ele libera a **leitura** de naturezas/tópicos/artigos/alinhamentos para quem não
está logado; escrever continua exigindo login + cargo Supervisor ou superior.

**Depois, no painel do Supabase (fora do SQL):**
1. **Authentication → Providers → Email → desative "Confirm email".** Sem isso, quem se cadastra
   fica esperando um e-mail de confirmação antes de conseguir entrar.
2. Promova as pessoas (toda conta nova entra como `atendente`):
   ```sql
   update public."PERFIS_ACESSO" set papel = 'supervisor' where lower(email) = lower('pessoa@minsait.com');
   ```
   Cargos válidos: `atendente | supervisor | qualidade | suporte | coordenador | gerente`.

**Remova estas variáveis da Vercel — não são mais usadas por nada:**
`TEAMS_CLIENT_ID`, `TEAMS_TENANT_ID`, `TEAMS_ALLOWED_TENANTS`, `TEAMS_AUTHORITY`, `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`, `ALLOWED_EMAIL_DOMAINS`.
**Mantenha** só `GEMINI_API_KEY` (e `CAPI_ALLOWED_ORIGINS`/`GEMINI_MODEL`, se você já usava).
Pode apagar também o registro "CopHub" no Entra ID, se existir — não é mais chamado por nada.

**`teams/manifest.template.json`:** é só para abrir o CopHub como uma aba *dentro* do app do Teams
(conveniência de navegação). Não tem nenhuma relação com login — pode ignorar esse arquivo.

## 2) Banco do SANA (primeira vez)

Se este projeto do Supabase ainda não tinha passado pela migração anterior, rode primeiro
`sana/supabase-migration.sql` (cria os cargos novos e a PK por e-mail) e **depois**
`sana/supabase-migration-2.sql` (libera a leitura para visitantes). Se já rodou a primeira antes,
só falta a segunda.

## 3) Capi (extensão)

A extensão é um repositório separado e só chama `https://cophub.vercel.app/api/capi-api`. Mudou o domínio? Ajuste `CAPI_HUB_URL` no `core.js` da extensão.
Para o botão "Instalar/Atualizar o Capi" do header, confira `shared/config.js`.

## Contratos para integrações (ponte `window.postMessage`)

`{source:'capi', id, type, ...}` → resposta `{source:'copycom'|'SANA', id, ok, data|error}`:
`copycom.buscar`, `copycom.selecionar` (categoria, campo?, valor?), `SANA.buscar`, `SANA.abrir-primeiro`, `SANA.estado`.
