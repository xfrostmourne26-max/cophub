// POST /api/equipe { email } -> dados e falas só da própria pessoa (a lista nunca sai do servidor).
// A Capi apenas exibe o que vem daqui: para mudar falas, frequência ou pessoas, edite só o _equipe.js.
import { EQUIPE, TURNOS, FALAS } from './_equipe.js';

const lista = (v) => [].concat(v || []).flatMap((x) => String(x).split(';')).map((x) => x.trim()).filter(Boolean);

const sortear = (v) => [].concat(v)[Math.floor(Math.random() * [].concat(v).length)];

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  res.setHeader('Cache-Control', 'no-store');
  const email = String(req.body?.email || '').trim().toLowerCase();
  const p = email && EQUIPE.find((x) => String(x.email || '').trim().toLowerCase() === email);
  if (!p) return res.status(200).json({ ok: false });

  // Contatos para a Capi mandar mensagem: só para quem está no cadastro, e sem ex-integrantes.
  if (req.body?.lista) return res.status(200).json({ ok: true, pessoas: EQUIPE.filter((x) => lista(x.equipes).length).map((x) => ({
    nome: x.nome, apelido: x.apelido || '', email: x.email || '', cargo: x.cargo || '', turno: x.turno || '',
    aniversario: x.aniversario || '', curiosidades: lista(x.curiosidades),
  })) });

  const primeiro = p.apelido || String(p.nome).split(' ')[0];
  const fmt = (t) => t.replaceAll('{nome}', primeiro);
  const itens = lista(p['interacao-capi']);
  const hoje = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' })
    .format(new Date()).replace('/', '-');

  return res.status(200).json({
    ok: true, nome: p.nome, apelido: p.apelido || '', equipes: p.equipes || [],
    social: {
      primeiroNome: primeiro,
      turno: TURNOS[String(p.turno || '').toLowerCase()] || null,
      intervaloMin: FALAS.intervaloMin,
      aniversario: String(p.aniversario || '').startsWith(hoje) ? fmt(FALAS.aniversario) : '',
      saudacoes: FALAS.saudacoes.map(fmt),
      interacoes: itens.filter((t) => !/^pausa:/i.test(t)).map(fmt),
      pausa: itens.filter((t) => /^pausa:/i.test(t)).map((t) => fmt(t.replace(/^pausa:\s*/i, ''))),
      comentarios: lista(p.curiosidades).map((c) => fmt(sortear(FALAS.curiosidade)).replace('{texto}', c)),
    },
  });
}
