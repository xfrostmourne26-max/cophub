// POST /api/equipe { email } -> dados básicos só da própria pessoa (a lista nunca sai do servidor).
import { EQUIPE } from './_equipe.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const email = String(req.body?.email || '').trim().toLowerCase();
  const p = email && EQUIPE.find((x) => String(x.email || '').trim().toLowerCase() === email);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json(p ? { ok: true, nome: p.nome, apelido: p.apelido || '', equipes: p.equipes || [] } : { ok: false });
}
