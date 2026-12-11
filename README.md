# COPHUB — hub (Copycom + SANA)

Site estático + funções serverless na **Vercel**. Um só login para tudo: **conta do Microsoft Teams (SSO)**.

```
index.html, styles.css      página inicial do hub
shared/                     header.js/css (header único), config.js, teams-auth.js, capi-install.js
copycom/                    gerador de textos (busca por categoria OU por qualquer opção dentro delas)
SANA/                       naturezas, alinhamentos gerais e monitoria (Supabase)
api/auth-teams.js           troca o token do Teams por um JWT do Supabase
api/capi-api.js             backend do chat do Capi (Gemini) — única cópia
teams/manifest.template.json  manifesto do app do Teams (abas Hub, Copycom, SANA)
vercel.json, package.json
```

## 1) Login pelo Teams (uma vez)

1. **Microsoft Entra ID → Registros de aplicativo → Novo**: single-tenant. Anote o *Application (client) ID* e o *Directory (tenant) ID*.
2. **Expor uma API**: URI do ID do aplicativo = `api://copomplus.vercel.app/<client-id>`; crie o escopo `access_as_user`
   (quem pode consentir: Administradores e usuários); em *Aplicativos cliente autorizados* adicione, com esse escopo:
   `1fec8e78-bce4-4aaf-ab1b-5451cc387264` (app desktop/mobile do Teams) e `5e3ce6c0-2b1f-4285-8d4b-75ee78787346` (Teams web).
3. **Autenticação → Web**: nada de redirect é necessário para SSO silencioso. Em *Manifest*: `accessTokenAcceptedVersion` = `2`.
4. **Vercel → Settings → Environment Variables**:
   `TEAMS_CLIENT_ID`, `TEAMS_TENANT_ID`, `SUPABASE_JWT_SECRET` (Supabase → Project Settings → API → JWT Settings → *Legacy JWT secret*),
   `GEMINI_API_KEY`, e opcionais `ALLOWED_EMAIL_DOMAINS`, `GEMINI_MODEL`, `CAPI_ALLOWED_ORIGINS`.
5. Edite `teams/manifest.template.json` (troque `SEU_APP_ID` pelo client id, adicione `color.png` 192×192 e `outline.png` 32×32),
   zipe os 3 arquivos e envie em *Teams → Aplicativos → Gerenciar → Enviar um app*. Depois copie o link da aba para
   `shared/config.js` (`TEAMS_TAB_URL`).
6. Fora do Teams o site abre como **visitante** (somente leitura).

> Observação: o Supabase precisa aceitar JWTs assinados com o *legacy JWT secret*. Se o seu projeto já descartou esse segredo,
> é preciso reativar/rotacionar para uma chave HS256 compartilhada ou usar o login "Third-party auth" do Supabase.

## 2) Banco do SANA

Cole `SANA/supabase-migration.sql` inteiro no SQL Editor e rode (idempotente). Ele corrige o erro
`42P16: column "id" is in a primary key` (a PK passa a ser o e-mail), cria os cargos
**atendente < supervisor < qualidade < suporte < coordenador < gerente** (migrando `user→atendente`, `editor→supervisor`,
`admin→suporte`) e liga o RLS. Posts, tópicos, naturezas e fichas: criar/editar/excluir só **Supervisor ou superior**;
qualquer logado comenta/dá ciência. Promova pessoas pelo Table Editor ou com `update "PERFIS_ACESSO" set papel='gerente' where email='...'`.

## 3) Capi (extensão)

O repositório `capi` é separado e só chama `https://copomplus.vercel.app/api/capi-api`. Mudou o domínio? Ajuste `CAPI_HUB_URL` no `core.js` da extensão.
Para o botão "Instalar/Atualizar o Capi" do header, confira `shared/config.js`.

## Contratos para integrações (ponte `window.postMessage`)

`{source:'capi', id, type, ...}` → resposta `{source:'copycom'|'SANA', id, ok, data|error}`:
`copycom.buscar`, `copycom.selecionar` (categoria, campo?, valor?), `SANA.buscar`, `SANA.abrir-primeiro`, `SANA.estado`.
