// Página de suporte: busca nas dúvidas frequentes e, se não resolver, leva a dúvida para o Teams.
import { abrirChatSuporte } from '/shared/teams-tab.js';

const $ = (id) => document.getElementById(id);
const norm = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Palavras comuns que não ajudam a achar a dúvida ("não consigo entrar no..." etc.).
const IGNORAR = new Set('meu minha nao consigo do da de no na em um uma com para como que os as ao eu esta to ta'.split(' '));
const LISTA = (Array.isArray(window.COPHUB_DUVIDAS) ? window.COPHUB_DUVIDAS : [])
  .filter((d) => d && d.pergunta && d.resposta)
  .map((d) => ({ ...d, _n: norm([d.pergunta, d.resposta, ...(d.palavrasChave || [])].join(' ')), _p: norm(d.pergunta) }));

let toastTimer = 0;
function aviso(msg, ms = 3400) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

function el(tag, cls, texto) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function cartaoDe(d) {
  const det = el('details', 'faq-item');
  det.append(el('summary', '', d.pergunta));
  const corpo = el('div', 'faq-resp');
  String(d.resposta).split('\n').filter(Boolean).forEach((p) => corpo.append(el('p', '', p)));
  // imagens: [{ src, legenda }]  |  links: [{ texto, href }]
  for (const img of d.imagens || []) {
    const fig = el('figure', 'faq-fig');
    const a = el('a'); a.href = img.src; a.target = '_blank'; a.rel = 'noopener';
    const i = el('img'); i.src = img.src; i.alt = img.legenda || d.pergunta; i.loading = 'lazy';
    a.append(i); fig.append(a);
    if (img.legenda) fig.append(el('figcaption', '', img.legenda));
    corpo.append(fig);
  }
  for (const l of d.links || []) {
    const a = el('a', 'faq-link', l.texto || l.href);
    a.href = l.href; a.target = '_blank'; a.rel = 'noopener';
    corpo.append(a);
  }
  if (d.link?.href) {
    const a = el('a', 'faq-link', d.link.texto || 'Abrir');
    a.href = d.link.href;
    corpo.append(a);
  }
  // Service Point / RHConnecta: só aparecem aqui, depois da orientação.
  for (const chave of d.plataformas || []) {
    const p = window.COPHUB_PLATAFORMAS?.[chave];
    if (!p) continue;
    const a = el('a', 'faq-plataforma');
    a.href = p.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.append(el('b', '', `Abrir o ${p.nome} ↗`), el('span', '', p.desc));
    corpo.append(a);
  }
  det.append(corpo);
  return det;
}

function pontuar(d, termos, frase) {
  // Termos curtos (va, vt, vr) só valem como palavra inteira, senão batem no meio de outras.
  const tem = (t) => (t.length > 2 ? d._n.includes(t) : new RegExp(`\\b${t}\\b`).test(d._n));
  if (!termos.every(tem)) return 0;
  return (d._p.includes(frase) ? 10 : 0) + termos.filter((t) => d._p.includes(t)).length * 3 + 1;
}

function desenhar() {
  const q = $('duvida').value;
  const termos = norm(q).split(/\s+/).filter((t) => t.length > 1 && !IGNORAR.has(t));
  const box = $('lista-faq');
  box.replaceChildren();

  let itens = LISTA;
  if (termos.length) {
    const frase = norm(q);
    itens = LISTA.map((d) => ({ d, s: pontuar(d, termos, frase) })).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.d);
    $('resumo').textContent = itens.length
      ? `${itens.length} resposta${itens.length === 1 ? '' : 's'} nas dúvidas frequentes.`
      : 'Nenhuma dúvida frequente bate com isso. Clique em "Perguntar no Teams" para enviar a sua.';
  } else {
    $('resumo').textContent = '';
  }

  if (!itens.length) box.append(el('p', 'vazio', termos.length ? 'Sem resultados.' : 'Ainda não há dúvidas cadastradas.'));
  let grupo = '';
  itens.forEach((d, i) => {
    // Títulos de grupo só na lista completa; na busca a ordem é por relevância.
    if (!termos.length && d.categoria && d.categoria !== grupo) {
      grupo = d.categoria;
      box.append(el('h3', 'faq-grupo', grupo));
    }
    const c = cartaoDe(d);
    if (termos.length && i === 0) c.open = true;   // abre a melhor resposta
    box.append(c);
  });
}

async function irParaTeams(tipo, texto = '') {
  aviso('Abrindo o Teams…');
  const r = await abrirChatSuporte(tipo, texto);
  if (!r.ok) aviso('O navegador bloqueou a janela. Libere pop-ups para este site e tente de novo.', 5000);
}

$('duvida').addEventListener('input', desenhar);
$('form-duvida').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = $('duvida').value.trim();
  if (!texto) { aviso('Escreva a sua dúvida primeiro.'); $('duvida').focus(); return; }
  irParaTeams('duvida', texto);
});
$('btn-suporte').addEventListener('click', () => irParaTeams('suporte'));
$('btn-ideia').addEventListener('click', () => irParaTeams('ideia'));

// Vindo da busca rápida (Ctrl+K): /suporte/?q=...
$('duvida').value = new URLSearchParams(location.search).get('q') || '';
desenhar();
