// Busca rápida do COPHUB (Ctrl+K): páginas/sistemas (links.js) e dúvidas frequentes.
import { MODULOS } from './links.js';

const norm = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let dlg, campo, lista, itens = [], ativo = 0;

function carregarDuvidas() {
  if (window.COPHUB_DUVIDAS) return Promise.resolve();
  return new Promise((ok) => {
    const s = document.createElement('script');
    s.src = '/suporte/duvidas.js';
    s.onload = s.onerror = ok;
    document.head.append(s);
  });
}

function todos() {
  const links = MODULOS.flatMap((m) => m.links).filter((l) => l.href)
    .map((l) => ({ nome: l.nome, info: l.desc, href: l.href, interno: l.interno }));
  const duvidas = (window.COPHUB_DUVIDAS || []).map((d) => ({
    nome: d.pergunta, info: 'Dúvida frequente', extra: (d.palavrasChave || []).join(' '),
    href: '/suporte/?q=' + encodeURIComponent(d.pergunta), interno: true,
  }));
  return [...links, ...duvidas];
}

function abrir(item) {
  if (!item) return;
  dlg.close();
  if (item.interno) location.assign(item.href);
  else window.open(item.href, '_blank', 'noopener');
}

function marcar(i) {
  ativo = Math.max(0, Math.min(i, itens.length - 1));
  [...lista.children].forEach((li, n) => li.setAttribute('aria-selected', n === ativo));
  lista.children[ativo]?.scrollIntoView({ block: 'nearest' });
}

function desenhar() {
  const termos = norm(campo.value).split(/\s+/).filter(Boolean);
  itens = todos().filter((x) => {
    const alvo = norm(`${x.nome} ${x.info} ${x.extra || ''}`);
    return termos.every((t) => alvo.includes(t));
  }).slice(0, 12);
  lista.replaceChildren(...itens.map((x, n) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    const b = document.createElement('b');
    b.textContent = x.nome;
    const s = document.createElement('small');
    s.textContent = x.info || '';
    li.append(b, s);
    li.onclick = () => abrir(x);
    li.onmousemove = () => marcar(n);
    return li;
  }));
  marcar(0);
}

function criar() {
  const css = document.createElement('style');
  css.textContent = `
    .busca{width:min(560px,92vw);margin-top:12vh;padding:0;border:1px solid var(--cor-borda,#ccc);border-radius:12px;background:var(--bg-card,#fff);color:var(--texto-principal,#111)}
    .busca::backdrop{background:rgb(0 0 0/.5)}
    .busca input{box-sizing:border-box;width:100%;padding:14px 16px;border:0;border-bottom:1px solid var(--cor-borda,#ccc);background:transparent;color:inherit;font:inherit}
    .busca ul{margin:0;padding:6px;list-style:none;max-height:50vh;overflow:auto}
    .busca li{display:grid;padding:8px 10px;border-radius:8px;cursor:pointer}
    .busca li[aria-selected=true]{background:var(--bg-input-hover,#e8eef6)}
    .busca small{color:var(--texto-secundario,#666)}`;
  document.head.append(css);
  dlg = document.createElement('dialog');
  dlg.className = 'busca';
  dlg.setAttribute('aria-label', 'Busca rápida');
  campo = document.createElement('input');
  campo.placeholder = 'Buscar sistema, página ou dúvida…';
  campo.setAttribute('aria-label', campo.placeholder);
  lista = document.createElement('ul');
  lista.setAttribute('role', 'listbox');
  dlg.append(campo, lista);
  document.body.append(dlg);
  campo.oninput = desenhar;
  campo.onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marcar(ativo + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter') { e.preventDefault(); abrir(itens[ativo]); }
  };
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
}

export async function abrirBusca() {
  await carregarDuvidas();
  if (!dlg) criar();
  if (dlg.open) return dlg.close();
  campo.value = '';
  desenhar();
  dlg.showModal();
  campo.focus();
}
