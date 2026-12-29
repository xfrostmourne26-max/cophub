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

  const admin = { apikey: sec, Authorization: `Bearer ${sec}`, 'Content-Type': 'application/json' };

  // Redefinição de senha: { redefinir: email }. Só chefia/suporte, pois quem redefine passa a conhecer a senha.
  if (req.body?.redefinir) {
    const p = await fetch(`${base}/rest/v1/rpc/garantir_perfil`, { method: 'POST', headers: eu, body: '{}' });
    if (!p.ok || !['gerente', 'suporte', 'desenvolvedor'].includes(await p.json())) return res.status(403).json({ error: 'Seu cargo não pode redefinir senhas' });
    const email = String(req.body.redefinir).trim().toLowerCase();
    let alvo;
    for (let pag = 1; pag <= 25 && !alvo; pag++) {
      const l = await fetch(`${base}/auth/v1/admin/users?page=${pag}&per_page=200`, { headers: admin });
      if (!l.ok) return res.status(502).json({ error: 'Não foi possível consultar as contas' });
      const { users = [] } = await l.json();
      alvo = users.find(u => u.email?.toLowerCase() === email);
      if (!users.length) break;
    }
    if (!alvo) return res.status(404).json({ error: 'Não existe conta com este e-mail' });
    const senha = randomBytes(9).toString('base64url');
    const a = await fetch(`${base}/auth/v1/admin/users/${alvo.id}`, { method: 'PUT', headers: admin, body: JSON.stringify({ password: senha, email_confirm: true }) });
    if (!a.ok) return res.status(400).json({ error: 'Não foi possível redefinir a senha' });
    return res.status(200).json({ email, senha });
  }

  const rota = `${base}/rest/v1/SOLICITACOES_ACESSO?id=eq.${encodeURIComponent(req.body?.id || '')}`;
  const r = await fetch(`${rota}&status=eq.pendente&select=email,nome`, { headers: eu });
  const [pedido] = r.ok ? await r.json() : [];
  if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado ou já atendido' });

  const senha = randomBytes(9).toString('base64url');
  const c = await fetch(`${base}/auth/v1/admin/users`, {
    method: 'POST',
    headers: { apikey: sec, Authorization: `Bearer ${sec}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: pedido.email, password: senha, email_confirm: true, user_metadata: { nome_completo: pedido.nome } })
  });
  if (!c.ok) {
    const e = await c.json().catch(() => ({}));
    return res.status(400).json({ error: e.msg || e.message || 'Não foi possível criar a conta' });
  }
  await fetch(rota, { method: 'PATCH', headers: eu, body: JSON.stringify({ status: 'aprovado' }) });
  return res.status(200).json({ email: pedido.email, senha });
}
