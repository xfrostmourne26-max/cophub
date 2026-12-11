# COPHUB — hub (Copycom + SANA)

Site estático + funções serverless na **Vercel**. Login **sem TI**: a extensão Capi lê, do próprio
Microsoft Teams Web já aberto no navegador, qual conta está logada (nome + e-mail) e manda para o
CopHub. Não passa pelo Microsoft Entra ID — por isso não existe tela de "precisa de aprovação do
administrador".

```
index.html, styles.css      página inicial do hub
shared/                     header.js/css (header único), config.js, teams-auth.js, teams-tab.js, capi-install.js
copycom/                    gerador de textos (busca por categoria OU por qualquer opção dentro delas)
sana/                       naturezas, alinhamentos gerais e monitoria (Supabase)
api/auth-teams.js           recebe {email, name} do Capi, grava/consulta o cargo no Supabase e assina um JWT
api/capi-api.js             backend do chat do Capi (Gemini) — única cópia
teams/manifest.template.json  manifesto do app do Teams (opcional — não tem relação com o login; veja o aviso no fim deste arquivo)
vercel.json, package.json
```

## 1) Autenticação sem TI — como funciona e como configurar

A extensão Capi, quando você abre uma aba do Teams, lê o cache de login que o **próprio Teams Web**
já grava no navegador (a mesma técnica que o Teams usa para se manter logado — não é nenhum token
emitido para o CopHub). Ela guarda esse nome + e-mail e responde quando o CopHub pergunta "quem é
você". O CopHub manda isso para `api/auth-teams.js`, que:

1. confere se o domínio do e-mail está em `ALLOWED_EMAIL_DOMAINS`;
2. cria a pessoa em `PERFIS_ACESSO` (cargo `atendente` por padrão) se for a primeira vez, ou só
   consulta o cargo se ela já existir;
3. assina um JWT do Supabase com esse e-mail — é esse JWT, lido pelas políticas de RLS, que decide
   o que a pessoa pode ler ou escrever.

**⚠️ Isto não é validado pela Microsoft.** Qualquer pessoa com o F12 aberto no CopHub pode chamar o
passo 3 com qualquer e-mail e receber um JWT válido para ele — a única barreira real é o domínio
permitido. Funciona bem para um grupo pequeno e de confiança (o que você descreveu: "eu conheço
todos que vão usar"), mas não é segurança no sentido formal. Se um dia a Minsait aprovar o app no
Entra ID, dá para voltar a validar de verdade — foi por isso que esse caminho existiu antes.

**Configuração (Vercel → Settings → Environment Variables):**

| Variável | De onde vem | Obrigatória |
|---|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API → *Project URL* | sim |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → *service_role* (secreta!) | sim |
| `SUPABASE_JWT_SECRET` | Supabase → Project Settings → API → JWT Settings → *Legacy JWT secret* | sim |
| `ALLOWED_EMAIL_DOMAINS` | ex.: `minsait.com,pm.pr.gov.br` | fortemente recomendada |
| `GEMINI_API_KEY` | chave do Capi (chat IA) | sim, para o chat |

`SUPABASE_SERVICE_ROLE_KEY` só é usada dentro da função serverless (nunca chega ao navegador),
mas ignora toda política de RLS — trate-a como uma senha de administrador do banco.

**Remova estas (ficaram do caminho antigo via Entra ID, não são mais lidas por nada):**
`TEAMS_CLIENT_ID`, `TEAMS_TENANT_ID`, `TEAMS_ALLOWED_TENANTS`, `TEAMS_AUTHORITY`.
Pode apagar também o registro "CopHub" no Entra ID, se quiser — não é mais chamado.

**Dando/trocando cargos:** só você, direto no SQL Editor do Supabase:
```sql
update public."PERFIS_ACESSO" set papel = 'supervisor' where lower(email) = lower('pessoa@minsait.com');
```

**`teams/manifest.template.json`:** é para abrir o CopHub como uma aba *dentro* do app do Teams
(conveniência de navegação). Não tem nenhuma relação com login — pode ignorar esse arquivo por
enquanto.

## 2) Banco do SANA

Cole `sana/supabase-migration.sql` inteiro no SQL Editor e rode (idempotente). Ele corrige o erro
`42P16: column "id" is in a primary key` (a PK passa a ser o e-mail), cria os cargos
**atendente < supervisor < qualidade < suporte < coordenador < gerente** (migrando `user→atendente`, `editor→supervisor`,
`admin→suporte`) e liga o RLS. Posts, tópicos, naturezas e fichas: criar/editar/excluir só **Supervisor ou superior**;
qualquer logado comenta/dá ciência. Promova pessoas pelo Table Editor ou com `update "PERFIS_ACESSO" set papel='gerente' where email='...'`.

## 3) Capi (extensão)

A extensão é um repositório separado e só chama `https://cophub.vercel.app/api/capi-api`. Mudou o domínio? Ajuste `CAPI_HUB_URL` no `core.js` da extensão.
Para o botão "Instalar/Atualizar o Capi" do header, confira `shared/config.js`.

## Contratos para integrações (ponte `window.postMessage`)

`{source:'capi', id, type, ...}` → resposta `{source:'copycom'|'SANA', id, ok, data|error}`:
`copycom.buscar`, `copycom.selecionar` (categoria, campo?, valor?), `SANA.buscar`, `SANA.abrir-primeiro`, `SANA.estado`.
