// DELETE /api/monitoria { id } -> exclui a monitoria, os anexos e os arquivos. Só gerente/suporte/desenvolvedor.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Método inválido' });
  const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: sec } = process.env;
  if (!base || !pub || !sec) return res.status(500).json({ error: 'Variáveis do Supabase ausentes na Vercel' });

  const p = await fetch(`${base}/rest/v1/rpc/garantir_perfil`, { method: 'POST', headers: { apikey: pub, Authorization: req.headers.authorization || '', 'Content-Type': 'application/json' }, body: '{}' });
  if (!p.ok || !['gerente', 'suporte', 'desenvolvedor'].includes(await p.json())) return res.status(403).json({ error: 'Seu cargo não pode excluir monitorias' });

  const id = encodeURIComponent(req.body?.id || '');
  if (!id) return res.status(400).json({ error: 'Monitoria não informada' });
  const adm = { apikey: sec, Authorization: `Bearer ${sec}`, 'Content-Type': 'application/json' };
  const anexos = `${base}/rest/v1/MONITORIA_ANEXOS?monitoria_id=eq.${id}`;
  const apagar = () => fetch(`${base}/rest/v1/MONITORIAS?id=eq.${id}`, { method: 'DELETE', headers: { ...adm, Prefer: 'return=representation' } });

  // devolve o motivo do Supabase (ex.: "permission denied for table ...")
  const motivo = async (r, texto) => { const e = await r.json().catch(() => ({})); console.error(texto, r.status, e); return res.status(502).json({ error: `${texto}: ${e.message || 'erro ' + r.status}` }); };

  const l = await fetch(`${anexos}&select=path`, { headers: adm });
  if (!l.ok) return motivo(l, 'Não foi possível consultar os anexos');
  const arquivos = (await l.json()).map(a => a.path).filter(Boolean);

  let r = await apagar();
  if (r.status === 409) { // banco sem exclusão em cascata: remove os anexos antes
    await fetch(anexos, { method: 'DELETE', headers: adm });
    r = await apagar();
  }
  if (!r.ok) return motivo(r, 'Falha ao excluir');
  if (!(await r.json()).length) return res.status(404).json({ error: 'Monitoria não encontrada' });

  await fetch(anexos, { method: 'DELETE', headers: adm });
  if (arquivos.length) await fetch(`${base}/storage/v1/object/monitorias`, { method: 'DELETE', headers: adm, body: JSON.stringify({ prefixes: arquivos }) });
  return res.status(200).json({ ok: true });
}
