# Montagem (só Supabase + Vercel)

## Banco
1. Supabase > New project (Free, São Paulo). Não apague o antigo até testar (se quiser os textos dos 11 posts antigos, exporte ARTIGOS antes).
2. Só se você já rodou o schema anterior neste projeto: rode `supabase/reset.sql` (apaga tudo).
3. SQL Editor > cole `supabase/schema.sql` > Run. Já cria tabelas, policies, os 2 buckets e as 769 naturezas com os vínculos (não precisa importar CSV).
4. Authentication > Sign In / Providers: Email ligado, **desligue "Allow new users to sign up"**.
5. Authentication > Users > Add user (Auto Confirm) para cada pessoa.
6. Cargos (e-mails em minúsculas); quem não estiver aqui entra como atendente:
```sql
insert into public."PERFIS_ACESSO"(email, nome, papel) values ('gerente@empresa.com','Nome','gerente')
on conflict (email) do update set papel = excluded.papel, nome = excluded.nome;
```

## Keys (Supabase > Settings > API Keys)
| Onde | Nome | Valor |
|---|---|---|
| sana/config.js | SB_URL | Project URL |
| sana/config.js | SB_KEY | publishable key |
| Vercel env | SUPABASE_URL | Project URL |
| Vercel env | SUPABASE_PUBLISHABLE_KEY | publishable key |
| Vercel env | SUPABASE_SECRET_KEY | **secret key** (nunca no código) |
| Vercel env | GEMINI_API_KEY | a mesma de hoje |

Opcionais que você já usa continuam (GEMINI_MODEL, CAPI_ALLOWED_ORIGINS, ALLOWED_EMAIL_DOMAINS).
Apague: R2_*, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_JWT_SECRET, TEAMS_*.
Depois: substitua o repositório pelos arquivos novos (apagando os removidos) e faça Redeploy.

## Anexos de monitoria
- Imagem ou áudio até 5 MB; vídeo somente por link https.
- O operador avaliado abre cada anexo uma vez; arquivo sem botão de baixar e URL de 60 s. A gestão pode "Liberar de novo".
- **Limite real:** nenhum site impede gravar a tela, usar celular ou as ferramentas do navegador. Em links externos, quem abre enxerga o endereço: use links restritos (ex.: SharePoint com login).

## Espaço (Free: 500 MB banco, 1 GB arquivos)
Imagens das naturezas viram WebP (~200 KB, cerca de 5 mil). Áudios pesam mais: apague os anexos de monitorias encerradas. Sem backup automático: exporte os dados todo mês.

## Teste
Gestor: publicar natureza com imagem e link; criar monitoria com áudio. Operador: ver o áudio e tentar abrir de novo. Capi: buscar uma natureza.

## Capi
Alinhamentos removidos do código. A versão segue 2.0.1; a Chrome Web Store só aceita reenvio com número maior. Até lá a versão publicada continua funcionando (só o botão antigo de alinhamentos responde erro).
