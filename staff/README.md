# Cadastro da equipe (para o Capi saber "quem é fulano")

**O cadastro real NÃO fica neste repositório nem em nenhuma pasta do site** — tudo na raiz do CopHub é publicado
na internet pela Vercel. Ele vive só na variável de ambiente `STAFF_JSON` (lida por `api/capi-api.js`, no servidor).

1. Copie `staff.example.json` para `staff.json` (já está no `.gitignore`) e preencha.
2. `node staff/gerar-env.mjs staff/staff.json` → copia a linha impressa.
3. Vercel → Settings → Environment Variables → `STAFF_JSON` = a linha → Redeploy.
4. Preencha também `ALLOWED_EMAIL_DOMAINS` (ex.: `empresa.com`): sem conta desse domínio o Capi não usa o cadastro.

## Campos (todos opcionais, menos `nome`)

`nome`, `apelido`, `email` (é a chave para reconhecer o usuário pela conta do Teams), `cargo`, `setor`, `turno`,
`admissao` (`AAAA-MM` → o Capi calcula o tempo de empresa), `nascimento` (`AAAA-MM-DD` dá idade e aniversário;
`MM-DD` só aniversário), `sobre`, `curiosidades` (texto ou lista: time, hobbies, pets...).

## O que NÃO entra (de propósito)

Faltas, advertências, punições, saúde, interesse amoroso/vida pessoal sensível, boatos e fofocas. São dados de RH
sobre pessoas reais; num assistente que qualquer colega consulta, isso vira exposição e risco jurídico (LGPD).
O servidor ignora qualquer campo fora da lista acima e o Capi é instruído a recusar esses assuntos.
Para RH de verdade, use o canal da chefia/RH, não o Capi.

## Limite de segurança

A identidade vem do Teams Web aberto no navegador e **não é validada pela Microsoft** (ver `api/auth-teams.js`):
alguém técnico poderia se passar por outro e-mail. Por isso o cadastro é só de dados básicos e inofensivos.
Se quiser proteger de verdade, peça ao TI um app registrado no Entra ID para validar o token.
