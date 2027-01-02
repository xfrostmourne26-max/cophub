// DELETE /api/monitoria { id } -> exclui a monitoria, os anexos e os arquivos. Só gerente/suporte/desenvolvedor.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Método inválido' });
  const { SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: sec } = process.env;
  if (!base || !pub || !sec) return res.status(500).json({ error: 'Variáveis do Supabase ausentes na Vercel' });

  const p = await fetch(`${base}/rest/v1/rpc/garantir_perfil`, { method: 'POST', headers: { apikey: pub, Authorization: req.headers.authorization || '', 'Content-Type': 'application/json' }, body: '{}' });
  if (!p.ok || !['gerente', 'suporte', 'desenvolvedor'].includes(await p.json())) return res.status(403).json({ error: 'Seu cargo não pode excluir monitorias' });

  // { anexos: [ids] } -> apaga só os arquivos de monitorias finalizadas; a monitoria permanece.
  if (Array.isArray(req.body?.anexos)) {
    const h = { apikey: sec, Authorization: `Bearer ${sec}`, 'Content-Type': 'application/json' };
    const pedidos = req.body.anexos.map(String).filter(x => /^[\w-]+$/.test(x)).slice(0, 100);
    if (!pedidos.length) return res.status(400).json({ error: 'Nenhum anexo informado' });
    const ler = async q => { const r = await fetch(`${base}/rest/v1/${q}`, { headers: h }); if (!r.ok) throw new Error('consulta ' + r.status); return r.json(); };
    try {
      const lista = await ler(`MONITORIA_ANEXOS?id=in.(${pedidos})&path=not.is.null&select=id,path,monitoria_id`);
      if (!lista.length) return res.status(200).json({ apagados: 0 });
      const fim = new Set((await ler(`MONITORIAS?id=in.(${[...new Set(lista.map(a => a.monitoria_id))]})&estagio=eq.Finalizada&select=id`)).map(m => m.id));
      const alvo = lista.filter(a => fim.has(a.monitoria_id));
      if (!alvo.length) return res.status(200).json({ apagados: 0 });
      const s = await fetch(`${base}/storage/v1/object/monitorias`, { method: 'DELETE', headers: h, body: JSON.stringify({ prefixes: alvo.map(a => a.path) }) });
      if (!s.ok) throw new Error('armazenamento ' + s.status);
      const d = await fetch(`${base}/rest/v1/MONITORIA_ANEXOS?id=in.(${alvo.map(a => a.id)})`, { method: 'DELETE', headers: h });
      if (!d.ok) throw new Error('exclusão ' + d.status);
      return res.status(200).json({ apagados: alvo.length });
    } catch (e) { return res.status(502).json({ error: 'Falha na limpeza: ' + e.message }); }
  }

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
