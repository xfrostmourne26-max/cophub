// POST /api/conta { id } -> cria a conta de um pedido de acesso. Só gestão. A secret key fica no servidor.
import { randomBytes } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método inválido' });
  const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: sec } = process.env;
  if (!base || !pub || !sec) return res.status(500).json({ error: 'Variáveis do Supabase ausentes na Vercel' });
  const eu = { apikey: pub, Authorization: req.headers.authorization || '', 'Content-Type': 'application/json' };

  const g = await fetch(`${base}/rest/v1/rpc/mon_gestao`, { method: 'POST', headers: eu, body: '{}' });
  if (!g.ok || (await g.json()) !== true) return res.status(403).json({ error: 'Sem permissão' });

  const rota = `${base}/rest/v1/SOLICITACOES_ACESSO?id=eq.${encodeURIComponent(req.body?.id || '')}`;
  const r = await fetch(`${rota}&status=eq.pendente&select=email`, { headers: eu });
  const [pedido] = r.ok ? await r.json() : [];
  if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado ou já atendido' });

  const senha = randomBytes(9).toString('base64url');
  const c = await fetch(`${base}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: sec, Authorization: `Bearer ${sec}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: pedido.email, password: senha, email_confirm: true })
  });
  if (!c.ok) {
    const e = await c.json().catch(() => ({}));
    return res.status(400).json({ error: e.msg || e.message || 'Não foi possível criar a conta' });
  }
  await fetch(rota, { method: 'PATCH', headers: eu, body: JSON.stringify({ status: 'aprovado' }) });
  return res.status(200).json({ email: pedido.email, senha });
}
