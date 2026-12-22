// Vercel Serverless Function — POST /api/auth-teams
//
// Autenticação SEM TI: o navegador manda {email, name} — a identidade que a extensão Capi leu
// do próprio Microsoft Teams Web já aberto (cache de login do Teams, não um token validado pela
// Microsoft). Esta função:
//   1) confere se o domínio do e-mail está na lista permitida;
//   2) cria (1ª vez, papel "atendente") ou consulta a pessoa em PERFIS_ACESSO no Supabase;
//   3) assina um JWT do Supabase — é esse JWT, não o passo acima, que as tabelas exigem para ler/escrever.
//
// *** IMPORTANTE DE SEGURANÇA ***
// Isto confia no que o navegador diz que é. Qualquer pessoa com o F12 aberto em cophub.vercel.app
// pode chamar este endpoint com QUALQUER {email, name} e receber um JWT válido para esse e-mail.
// Não há verificação Microsoft nenhuma aqui — não dá para ter, sem a aprovação do TI da empresa.
// A única barreira real é ALLOWED_EMAIL_DOMAINS. Use isto só num grupo pequeno e de confiança.
//
// Variáveis de ambiente (Vercel → Settings → Environment Variables):
//   SUPABASE_URL              Supabase → Project Settings → API → Project URL
//   SUPABASE_SERVICE_ROLE_KEY Supabase → Project Settings → API → service_role (secreta; NUNCA no navegador)
//   SUPABASE_JWT_SECRET       Supabase → Project Settings → API → JWT Settings → "Legacy JWT secret"
//   ALLOWED_EMAIL_DOMAINS     ex.: "minsait.com,pm.pr.gov.br" (recomendado sempre preencher)
import crypto from 'node:crypto';

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const JWT_SECRET = process.env.SUPABASE_JWT_SECRET || '';
const DOMAINS = (process.env.ALLOWED_EMAIL_DOMAINS || '')
  .split(',')
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean);
const SUPABASE_TOKEN_TTL = 60 * 60; // 1 h (o cliente renova sozinho)

const bufToB64u = (b) => Buffer.from(b).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

// uuid v5-like determinístico a partir do e-mail: mesmo "sub" sempre para a mesma pessoa.
function uuidDoEmail(email) {
  const h = crypto.createHash('sha256').update(email).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = h.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function signSupabaseJwt({ sub, email, name }) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    aud: 'authenticated',
    role: 'authenticated',
    iss: 'cophub-teams',
    sub,
    email,
    iat: now,
    exp: now + SUPABASE_TOKEN_TTL,
    app_metadata: { provider: 'teams-capi' },
    user_metadata: { name }
  };
  const data = `${bufToB64u(JSON.stringify(header))}.${bufToB64u(JSON.stringify(payload))}`;
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest();
  return { token: `${data}.${bufToB64u(sig)}`, expiresAt: payload.exp };
}

// INSERT ... ON CONFLICT (email) DO UPDATE SET nome=... — "papel" nunca vai no corpo,
// então uma pessoa já existente NUNCA tem o cargo mexido por aqui; só o dono muda isso no SQL.
async function upsertPerfil(email, name) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/PERFIS_ACESSO?on_conflict=email&select=email,nome,papel`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation'
    },
    body: JSON.stringify([{ email, nome: name }])
  });
  if (!r.ok) throw new Error(`Supabase recusou o upsert (HTTP ${r.status}): ${(await r.text()).slice(0, 200)}`);
  const linhas = await r.json();
  return linhas[0];
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const origin = req.headers.origin || '';
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) { // desenvolvimento local (Live Server)
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ ok: true, modo: 'identidade-via-capi' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!SUPABASE_URL || !SERVICE_KEY || !JWT_SECRET) {
    return res.status(500).json({ error: 'config', detail: 'Defina SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e SUPABASE_JWT_SECRET na Vercel.' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = {}; } }
  const email = String(body?.email || '').trim().toLowerCase();
  const name = String(body?.name || '').trim() || email.split('@')[0];

  if (!email.includes('@') || email.length > 200) return res.status(400).json({ error: 'email-invalido' });
  if (DOMAINS.length && !DOMAINS.includes(email.split('@')[1])) return res.status(403).json({ error: 'dominio' });

  try {
    const perfil = await upsertPerfil(email, name);
    const { token, expiresAt } = signSupabaseJwt({ sub: uuidDoEmail(email), email, name });
    return res.status(200).json({ token, expiresAt, email, name, papel: perfil?.papel || 'atendente' });
  } catch (err) {
    return res.status(502).json({ error: 'supabase', detail: String(err?.message || err) });
  }
}
