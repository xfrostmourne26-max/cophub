# COPHUB — hub (COPYCOM + SANA)

Site estático + funções serverless na **Vercel**. CopHub e COPYCOM são **livres, sem login**. O
SANA também é livre para *ler*; só pede conta (e-mail/senha, do próprio Supabase) para quem vai
**criar, editar ou excluir** naturezas, tópicos, alinhamentos gerais ou fichas — exatamente como no
antigo "Wiki COPOM". A extensão Capi continua avisando sobre mensagens importantes do Teams, mas
isso não tem mais relação nenhuma com conseguir usar o site.

```
index.html, styles.css      página inicial do hub (cards gerados de shared/links.js; rodapé discreto)
shared/                     header.js/css (header + botão do menu), drawer.js (painel lateral esquerdo),
                            footer.js/css (rodapé), links.js (ÚNICA lista de links: home + painel + rodapé),
                            teams-tab.js (chat do Teams), capi-bridge.js (página -> extensão), config.js, capi-install.js
copycom/                    gerador de textos (categorias em ordem alfabética; "Colar direto no SADE")
sana/                       naturezas e monitoria (Supabase) — login próprio aqui
suporte/                    "Qual sua dúvida?" + dúvidas frequentes (edite suporte/duvidas.js) + ida ao Teams
api/capi-api.js             backend do chat do Capi (Gemini) — única cópia
teams/manifest.template.json  manifesto do app do Teams (opcional — abrir o CopHub como aba dentro do Teams; não tem relação com login)
vercel.json, package.json
```

## 1 e 2) Banco, login e arquivos

Veja `SUPABASE-NOVO.md`.

## 3) Capi (extensão)

A extensão é um repositório separado e só chama `https://cophub.vercel.app/api/capi-api`. Mudou o domínio? Ajuste `CAPI_HUB_URL` no `core.js` da extensão.
Para o botão "Instalar/Atualizar o Capi" do header, confira `shared/config.js`.

## Suporte, ideias e dúvidas

Menu (botão de quadradinhos no header) › **Pedir Suporte** / **Tenho uma IDEIA** abrem o **Teams** no chat com
`CONFIG.SUPORTE.EMAIL` (`shared/config.js`) com a mensagem já iniciada. Com o Capi instalado, ele reaproveita a aba do
Teams que o usuário já tem (e, se não houver, abre o Teams, que pede o login). **Tenho uma Dúvida** vai para `/suporte`:
a pessoa digita, vê as dúvidas frequentes filtradas e, se não achar, **Perguntar no Teams**. Para publicar uma dúvida
nova, acrescente um bloco em `suporte/duvidas.js`.

Rodapé: `mountCophubFooter()` (completo) ou `mountCophubFooter({ discreet: true })` (home).

## Contratos para integrações

**Capi → página** (ponte `window.postMessage`): `{source:'capi', id, type, ...}` → resposta
`{source:'copycom'|'SANA', id, ok, data|error}`:
`copycom.listar`, `copycom.estado`, `copycom.buscar`, `copycom.selecionar` (categoria, campo?, valor?),
`copycom.definir` (campos), `SANA.buscar`, `SANA.abrir-primeiro`, `SANA.estado`, 
(Alinhamentos gerais foram removidos.)

**Página → Capi** (`shared/capi-bridge.js`): `{source:'cophub', id, type, ...}` → `{source:'capi-bridge', id, ok, ...}`:
`ping`, `abrir-teams-chat` ({url}), `colar-sistema` ({texto}).

## Informações que o Capi sabe (`capi-conhecimento.json`)

Copie uma linha, edite, faça o commit: a Vercel publica e o Capi lê a versão nova em até 1 hora (sem atualizar na loja).

```json
{"titulo": "Nome", "numero": "0000", "palavras": ["termos", "que o operador digita"], "texto": "Explicação."}
```

`numero` é opcional. Separe os itens com vírgula (sem vírgula depois do último). O arquivo é **público**: não coloque dados pessoais ou sigilosos.
