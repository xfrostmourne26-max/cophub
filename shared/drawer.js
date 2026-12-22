// Painel lateral ESQUERDO do hub: navegação + botões de ajuda. Carregado sob demanda pelo header.js
// (só baixa este arquivo quando alguém abre o menu).
import { MODULOS } from './links.js';
import { abrirChatSuporte } from './teams-tab.js';

let drawer = null;
let backdrop = null;
let toastTimer = 0;
let focoAnterior = null;

const el = (tag, cls, texto) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto !== undefined) e.textContent = texto;
  return e;
};

function avisar(msg) {
  let t = document.querySelector('.cd-toast');
  if (!t) { t = el('div', 'cd-toast'); t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 3200);
}

async function pedirAjuda(tipo, rotulo) {
  fechar();
  avisar(`Abrindo o Teams… (${rotulo})`);
  const r = await abrirChatSuporte(tipo);
  if (!r.ok) avisar('O navegador bloqueou a janela. Libere pop-ups para este site e tente de novo.');
}

function linkDe(l) {
  if (!l.href) {
    const off = el('span', 'cd-link is-off');
    off.append(el('b', '', l.nome), el('small', '', l.desc || 'Em breve...'));
    return off;
  }
  const a = el('a', 'cd-link');
  a.href = l.href;
  if (!l.interno) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  else if (location.pathname.replace(/\/$/, '') === l.href.replace(/\/$/, '')) a.setAttribute('aria-current', 'page');
  a.append(el('b', '', l.nome), el('small', '', l.desc || ''));
  a.addEventListener('click', fechar);
  return a;
}

function montar() {
  backdrop = el('div', 'cophub-drawer-backdrop');
  backdrop.addEventListener('click', fechar);

  drawer = el('aside', 'cophub-drawer');
  drawer.id = 'cophub-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-label', 'Menu do COPHUB');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.inert = true;

  const head = el('div', 'cd-head');
  head.append(el('strong', '', 'COPHUB'));
  const x = el('button', 'cd-close', '×');
  x.type = 'button';
  x.setAttribute('aria-label', 'Fechar menu');
  x.addEventListener('click', fechar);
  head.append(x);

  const corpo = el('div', 'cd-body');
  MODULOS.forEach((m) => {
    const sec = el('section', 'cd-sec');
    sec.append(el('h2', '', m.titulo));
    const nav = el('nav', 'cd-links');
    nav.setAttribute('aria-label', m.titulo);
    m.links.forEach((l) => nav.append(linkDe(l)));
    sec.append(nav);
    corpo.append(sec);
  });

  const ajuda = el('section', 'cd-sec cd-ajuda');
  ajuda.append(el('h2', '', 'Precisa de ajuda?'));
  const botoes = el('div', 'cd-botoes');
  [
    ['🛟', 'Pedir Suporte', () => pedirAjuda('suporte', 'suporte')],
    ['💡', 'Tenho uma IDEIA', () => pedirAjuda('ideia', 'ideia')],
    ['❓', 'Tenho uma Dúvida', () => {
      fechar();
      if (location.pathname.replace(/\/$/, '') === '/suporte') document.getElementById('duvida')?.focus();
      else location.href = '/suporte/';
    }]
  ].forEach(([icone, nome, fn]) => {
    const b = el('button', 'cd-ajuda-btn');
    b.type = 'button';
    b.append(el('span', 'cd-ico', icone), el('span', '', nome));
    b.addEventListener('click', fn);
    botoes.append(b);
  });
  ajuda.append(botoes, el('p', 'cd-nota', 'Suporte e ideias abrem o seu Teams direto no chat com o responsável.'));
  corpo.append(ajuda);

  drawer.append(head, corpo);
  document.body.append(backdrop, drawer);
}

export function abrir() {
  if (!drawer) montar();
  focoAnterior = document.activeElement;
  drawer.inert = false;
  drawer.setAttribute('aria-hidden', 'false');
  // dois quadros: garante que a transição de entrada rode
  requestAnimationFrame(() => requestAnimationFrame(() => {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.querySelector('.cd-close')?.focus();
  }));
  document.documentElement.classList.add('cd-travado');
  document.getElementById('btnMenu')?.setAttribute('aria-expanded', 'true');
}

export function fechar() {
  if (!drawer || !drawer.classList.contains('is-open')) return;
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.inert = true;
  document.documentElement.classList.remove('cd-travado');
  const btn = document.getElementById('btnMenu');
  btn?.setAttribute('aria-expanded', 'false');
  if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus(); else btn?.focus();
}

export const alternar = () => (drawer?.classList.contains('is-open') ? fechar() : abrir());

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
