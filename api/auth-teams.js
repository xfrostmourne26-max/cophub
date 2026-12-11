// Vercel Serverless Function — GET (config pública) e POST /api/auth-teams
// Troca o token SSO do Microsoft Teams (getAuthToken) por um JWT do Supabase.
// Assim TODO o projeto (Copycom, SANA, CAPI) usa uma única autenticação: a conta do Teams.
//
// Sem dependências externas (só node:crypto). Variáveis de ambiente (Vercel → Settings → Environment Variables):
//   TEAMS_CLIENT_ID       ID do aplicativo (client id) registrado no Microsoft Entra ID
//   TEAMS_TENANT_ID       ID do tenant (diretório) — só contas desse tenant entram
//   SUPABASE_JWT_SECRET   Supabase → Project Settings → API → JWT Settings → "Legacy JWT secret"
//   TEAMS_ALLOWED_TENANTS (opcional) outros tenants permitidos, separados por vírgula
//   TEAMS_AUTHORITY       (opcional) normalmente não precisa: com TEAMS_ALLOWED_TENANTS vira "organizations" sozinho
//   ALLOWED_EMAIL_DOMAINS (opcional) ex.: "pm.pr.gov.br,copom.pr.gov.br"
import crypto from 'node:crypto';

const TENANT = process.env.TEAMS_TENANT_ID || '7808e005-1489-4374-954b-d3b08f193920';
// Contas de quais diretórios podem entrar (tenant da empresa). Separe por vírgula.
const ALLOWED_TENANTS = [TENANT, ...(process.env.TEAMS_ALLOWED_TENANTS || '').split(',')].map((t) => t.trim().toLowerCase()).filter(Boolean);
// "organizations" = app multilocatário (aceita contas de outros diretórios, filtradas acima).
const AUTHORITY = process.env.TEAMS_AUTHORITY || (ALLOWED_TENANTS.length > 1 ? 'organizations' : TENANT);
const CLIENT = process.env.TEAMS_CLIENT_ID || '';
const JWT_SECRET = process.env.SUPABASE_JWT_SECRET || '';
const DOMAINS = (process.env.ALLOWED_EMAIL_DOMAINS || '')
  .split(',')
  .map((d) => d.trim().toLowerCase())
  .filter(Boolean);
const SUPABASE_TOKEN_TTL = 60 * 60; // 1 h (o cliente renova sozinho)

const b64uToBuf = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const bufToB64u = (b) => Buffer.from(b).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

let jwksCache = { keys: null, at: 0 };
async function getJwks(force = false) {
  if (!force && jwksCache.keys && Date.now() - jwksCache.at < 6 * 3600 * 1000) return jwksCache.keys;
  const r = await fetch(`https://login.microsoftonline.com/common/discovery/v2.0/keys`);
  if (!r.ok) throw new Error('jwks');
  jwksCache = { keys: (await r.json()).keys || [], at: Date.now() };
  return jwksCache.keys;
}

async function verifyTeamsToken(token) {
  const [h, p, s] = String(token || '').split('.');
  if (!h || !p || !s) throw new Error('formato');
  const header = JSON.parse(b64uToBuf(h).toString());
  const claims = JSON.parse(b64uToBuf(p).toString());
  if (header.alg !== 'RS256') throw new Error('alg');

  let keys = await getJwks();
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await getJwks(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new Error('kid');

  const ok = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${h}.${p}`),
    crypto.createPublicKey({ key: jwk, format: 'jwk' }),
    b64uToBuf(s)
  );
  if (!ok) throw new Error('assinatura');

  const now = Math.floor(Date.now() / 1000);
  if (!claims.exp || claims.exp < now - 30) throw new Error('expirado');
  if (claims.nbf && claims.nbf > now + 30) throw new Error('nbf');
  const tid = String(claims.tid || '').toLowerCase();
  if (!ALLOWED_TENANTS.includes(tid)) throw new Error(`tenant ${tid} não permitido`);
  const issOk = claims.iss === `https://login.microsoftonline.com/${claims.tid}/v2.0` || claims.iss === `https://sts.windows.net/${claims.tid}/`;
  if (!issOk) throw new Error('iss');
  const audOk = CLIENT && (claims.aud === CLIENT || String(claims.aud).endsWith(`/${CLIENT}`));
  if (!audOk) throw new Error('aud');
  return claims;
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
    app_metadata: { provider: 'teams' },
    user_metadata: { name }
  };
  const data = `${bufToB64u(JSON.stringify(header))}.${bufToB64u(JSON.stringify(payload))}`;
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(data).digest();
  return { token: `${data}.${bufToB64u(sig)}`, expiresAt: payload.exp };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const origin = req.headers.origin || '';
  if (/^http:\/\/localhost(:\d+)?$/.test(origin)) { // desenvolvimento local (Live Server)
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Authorization');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  // Dados públicos do app, para o login no navegador (nenhum segredo aqui).
  if (req.method === 'GET') return res.status(200).json({ clientId: CLIENT, tenantId: AUTHORITY });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!CLIENT || !JWT_SECRET) return res.status(500).json({ error: 'config', detail: 'Defina TEAMS_CLIENT_ID e SUPABASE_JWT_SECRET na Vercel.' });

  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try {
    const c = await verifyTeamsToken(bearer);
    const email = String(c.preferred_username || c.upn || c.email || '').toLowerCase();
    if (!email.includes('@')) return res.status(403).json({ error: 'sem-email' });
    if (DOMAINS.length && !DOMAINS.includes(email.split('@')[1])) return res.status(403).json({ error: 'dominio' });
    const name = c.name || email.split('@')[0];
    const { token, expiresAt } = signSupabaseJwt({ sub: c.oid || c.sub, email, name });
    return res.status(200).json({ token, expiresAt, email, name });
  } catch (err) {
    return res.status(401).json({ error: 'token', detail: String(err?.message || err) });
  }
}
