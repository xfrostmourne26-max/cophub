// POST /api/anexo { id } -> { tipo, url }. O operador abre cada anexo UMA vez; o arquivo vai por URL de 60 s.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método inválido' });
  const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: sec } = process.env;
  if (!base || !pub || !sec) return res.status(500).json({ error: 'Variáveis do Supabase ausentes na Vercel' });
  const post = (path, headers, body) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

  // O banco decide (com o login do próprio usuário) se ele pode ver, e registra a visualização.
  const r = await post('/rest/v1/rpc/abrir_anexo', { apikey: pub, Authorization: req.headers.authorization || '' }, { p_anexo: req.body?.id });
  const a = await r.json();
  if (!r.ok) return res.status(403).json({ error: a.message || 'Sem permissão' });
  if (a.tipo === 'link') return res.status(200).json({ tipo: a.tipo, url: a.url });

  const s = await post(`/storage/v1/object/sign/monitorias/${a.path}`, { apikey: sec, Authorization: `Bearer ${sec}` }, { expiresIn: 60 });
  if (!s.ok) return res.status(502).json({ error: 'Falha ao gerar o acesso ao arquivo' });
  const { signedURL } = await s.json();
  return res.status(200).json({ tipo: a.tipo, url: `${base}/storage/v1${signedURL}` });
}
