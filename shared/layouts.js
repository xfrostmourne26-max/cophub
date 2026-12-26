// Botões "Salvar layout" e "Carregar layout" (precisam do Capi 2.0.0+).
import { pedirAoCapi, capiInstalado } from './capi-bridge.js';
import { abrirChatSuporte } from './teams-tab.js';

const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.trim().toLowerCase())))]
  .map((b) => b.toString(16).padStart(2, '0')).join('');

const CSS_PAINEL = `.lay-painel{width:min(440px,92vw);border:1px solid #8886;border-radius:12px}
.lay-painel button{font:inherit;font-size:13px;padding:7px 12px;border-radius:8px;border:1px solid #8886;background:Canvas;color:CanvasText;cursor:pointer}
.lay-painel label{display:block;margin:10px 0}.lay-painel input,.lay-painel textarea{display:block;width:100%;box-sizing:border-box;padding:7px}
.lay-painel menu{display:flex;justify-content:flex-end;gap:8px;padding:0}
[data-theme="dark"] .lay-painel{color-scheme:dark}`;

// Nome do cadastro (api/_equipe.js) a partir do e-mail do Teams.
async function nomeDaEquipe(email) {
  try {
    const r = await fetch('/api/equipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    return (await r.json()).nome || '';
  } catch (_) { return ''; }
}

function painel(html) {
  const d = document.createElement('dialog');
  d.className = 'lay-painel';
  d.innerHTML = `<form method="dialog">${html}</form>`;
  document.body.append(d);
  d.showModal();
  return new Promise((res) => d.addEventListener('close', () => {
    const dados = Object.fromEntries(new FormData(d.firstElementChild));
    d.remove();
    res(d.returnValue === 'ok' ? dados : null);
  }));
}
const avisar = (t) => painel(`<p>${t}</p><menu><button value="ok">Entendi</button></menu>`);
const semCapi = () => avisar('Instale ou atualize o Capi (2.0.0 ou mais novo) e recarregue a página.');

async function salvar() {
  if (!capiInstalado()) return semCapi();
  const quem = await painel(`<h2>Salvar layout</h2>
    <label>Seu nome<input name="nome" required></label>
    <label>Seu e-mail<input name="email" type="email" required></label>
    <p>Deixe as janelas e abas como quer que voltem. Posso salvar o layout atual agora?</p>
    <menu><button value="nao" formnovalidate>Ainda não</button><button value="ok">Salvar layout atual</button></menu>`);
  if (!quem) return;
  const r = await pedirAoCapi('layout-capturar', {}, 8000);
  if (!r?.ok) return semCapi();
  const layout = {
    nome: quem.nome.trim(), emailHash: await hash(quem.email), salvoEm: new Date().toISOString(),
    tema: localStorage.getItem('copom_theme') || 'light', prefs: r.prefs, janelas: r.janelas
  };
  const codigo = `${JSON.stringify(layout, null, 2)},\n`;
  const abas = r.janelas.reduce((n, j) => n + j.abas.length, 0);
  const ok = await painel(`<h2>Enviar ao responsável</h2>
    <p>${r.janelas.length} janela(s) e ${abas} aba(s). O código será copiado e baixado em .txt. No chat do Teams, cole (Ctrl+V) ou anexe o arquivo e envie.</p>
    <p>Confira os endereços: o arquivo fica publicado no site.</p>
    <textarea readonly rows="8">${codigo.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea>
    <menu><button value="nao">Cancelar</button><button value="ok">Copiar e abrir o Teams</button></menu>`);
  if (!ok) return;
  await navigator.clipboard.writeText(codigo).catch(() => {});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([codigo], { type: 'text/plain' }));
  a.download = `layout-${layout.nome.replace(/\W+/g, '-').toLowerCase()}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  const t = await abrirChatSuporte('suporte', `Segue meu layout para cadastrar (${layout.nome}). Código colado/anexado abaixo.`);
  if (!t.ok) avisar('O navegador bloqueou o Teams. O código já foi copiado: abra o chat e cole.');
}

async function carregar() {
  if (!capiInstalado()) return semCapi();
  const { LAYOUTS } = await import('../layouts/layouts.js');
  const achar = async (quem) => {
    const h = await hash(quem);
    const n = quem.trim().toLowerCase();
    return LAYOUTS.filter((l) => l.emailHash === h || l.nome.toLowerCase() === n).pop();
  };
  const eu = await pedirAoCapi('identidade', {}, 4000);
  let layout = eu?.ok ? await achar(eu.email) : null;
  if (!layout && eu?.ok) {
    const nome = await nomeDaEquipe(eu.email);
    if (nome) layout = await achar(nome);
  }
  if (!layout) {
    const f = await painel(`<h2>Carregar layout</h2><label>Nome ou e-mail cadastrado<input name="quem" required></label>
      <menu><button value="nao" formnovalidate>Cancelar</button><button value="ok">Carregar layout</button></menu>`);
    if (!f) return;
    layout = await achar(f.quem);
    if (!layout) return avisar('Nenhum layout cadastrado com esse nome ou e-mail.');
  }
  localStorage.setItem('copom_theme', layout.tema);
  document.documentElement.setAttribute('data-theme', layout.tema);
  const r = await pedirAoCapi('layout-restaurar', { layout: { janelas: layout.janelas, prefs: layout.prefs } }, 30000);
  if (!r?.ok) avisar('Não consegui restaurar o layout. Recarregue a página e tente de novo.');
}

export const abaLayouts = {
  id: 'layouts',
  rotulo: 'Layouts',
  montar(el, fechar) {
    for (const [titulo, ajuda, fn] of [
      ['Salvar layout', 'Janelas, abas, tema e preferências', salvar],
      ['Carregar layout', 'Volte de onde parou', carregar]
    ]) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fn-item'; b.textContent = titulo;
      b.append(Object.assign(document.createElement('small'), { textContent: ajuda }));
      b.onclick = () => { fechar(); fn(); };
      el.append(b);
    }
    if (!document.getElementById('lay-css')) {
      document.head.append(Object.assign(document.createElement('style'), { id: 'lay-css', textContent: CSS_PAINEL }));
    }
  }
};
