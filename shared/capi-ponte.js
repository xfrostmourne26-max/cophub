// Ponte genérica Capi -> qualquer página do CopHub (carregada pelo header.js).
//   hub.ler                               -> { titulo, url, texto, campos }
//   hub.preencher { campos: {id: valor} } -> preenche, mas NUNCA envia/salva: o operador confere.
// Marque com data-capi-privado o que o Capi não pode ler nem preencher.
const PRIVADO = '[data-capi-privado], dialog, .modal, header, footer, nav, aside, script, style, noscript';
const visivel = (e) => e.getClientRects().length > 0 && !e.closest(PRIVADO);
const editaveis = () => [...document.querySelectorAll('input, select, textarea')].filter((e) =>
  e.id && !e.disabled && !e.readOnly && !['password', 'file', 'hidden', 'submit', 'button'].includes(e.type) && visivel(e));
const marcavel = (e) => e.type === 'checkbox' || e.type === 'radio';

function ler() {
  const raiz = document.querySelector('main') || document.body;
  const copia = raiz.cloneNode(true);
  copia.querySelectorAll(`${PRIVADO}, .hidden, [hidden]`).forEach((e) => e.remove());
  // blocos viram linhas (a cópia fora da tela não tem innerText confiável)
  copia.querySelectorAll('p, li, h1, h2, h3, h4, tr, div, section, br').forEach((e) => e.append('\n'));
  return {
    titulo: document.title,
    url: location.href,
    texto: copia.textContent.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, 4000),
    campos: editaveis().slice(0, 40).map((e) => ({
      id: e.id,
      rotulo: (e.labels?.[0]?.textContent || e.placeholder || e.getAttribute('aria-label') || e.id).trim().slice(0, 60),
      tipo: e.type,
      valor: marcavel(e) ? e.checked : String(e.value).slice(0, 100)
    }))
  };
}

function preencher(valores) {
  const campos = new Map(editaveis().map((e) => [e.id, e]));
  const feitos = [];
  for (const [id, valor] of Object.entries(valores || {})) {
    const e = campos.get(id);
    if (!e) continue;
    if (marcavel(e)) e.checked = valor === true || valor === 'true';
    else if (e.tagName === 'SELECT' && ![...e.options].some((o) => o.value === String(valor))) continue;
    else e.value = String(valor);
    for (const tipo of ['input', 'change']) e.dispatchEvent(new Event(tipo, { bubbles: true }));
    feitos.push(id);
  }
  return { feitos };
}

const OPERACOES = { 'hub.ler': () => ler(), 'hub.preencher': (m) => preencher(m.campos) };

window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.source !== window || m?.source !== 'capi' || !Object.hasOwn(OPERACOES, m.type)) return;
  let resposta;
  try { resposta = { ok: true, data: OPERACOES[m.type](m) }; } catch (err) { resposta = { ok: false, error: String(err.message || err) }; }
  window.postMessage({ source: 'hub', id: m.id, ...resposta }, location.origin);
});
