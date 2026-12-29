// GET -> contas (só gestão). POST { nome? } -> grava o nome completo e o cargo da própria conta.
const GESTAO = ['supervisor', 'qualidade', 'suporte', 'coordenador', 'gerente', 'desenvolvedor'];
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: sec } = process.env;
  if (!base || !pub || !sec) return res.status(500).json({ error: 'Variáveis do Supabase ausentes na Vercel' });
  const eu = { apikey: pub, Authorization: req.headers.authorization || '', 'Content-Type': 'application/json' };
  const adm = { apikey: sec, Authorization: `Bearer ${sec}`, 'Content-Type': 'application/json' };

  const u = await fetch(`${base}/auth/v1/user`, { headers: eu });
  if (!u.ok) return res.status(401).json({ error: 'Entre na sua conta' });
  const conta = await u.json();
  const p = await fetch(`${base}/rest/v1/rpc/garantir_perfil`, { method: 'POST', headers: eu, body: '{}' });
  const cargo = (p.ok && await p.json()) || 'atendente';

  if (req.method === 'POST') {
    const nome = String(req.body?.nome || conta.user_metadata?.nome_completo || '').trim().slice(0, 80);
    const r = await fetch(`${base}/auth/v1/admin/users/${conta.id}`, { method: 'PUT', headers: adm, body: JSON.stringify({ user_metadata: { nome_completo: nome }, app_metadata: { cargo } }) });
    return r.ok ? res.status(200).json({ nome, cargo }) : res.status(502).json({ error: 'Não foi possível salvar o nome' });
  }
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método inválido' });
  if (!GESTAO.includes(cargo)) return res.status(403).json({ error: 'Sem permissão' });
  const pessoas = [];
  for (let pag = 1; pag <= 25; pag++) {
    const l = await fetch(`${base}/auth/v1/admin/users?page=${pag}&per_page=200`, { headers: adm });
    if (!l.ok) return res.status(502).json({ error: 'Não foi possível consultar as contas' });
    const { users = [] } = await l.json();
    if (!users.length) break;
    pessoas.push(...users.map(x => ({ email: x.email?.toLowerCase(), nome: x.user_metadata?.nome_completo || '', cargo: x.app_metadata?.cargo || '' })));
  }
  return res.status(200).json({ pessoas });
}
