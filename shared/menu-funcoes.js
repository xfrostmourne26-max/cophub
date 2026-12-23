// Menu "Funções" do cabeçalho (COPHUB + Capi).
// Para adicionar uma funcionalidade: crie um objeto { id, rotulo, montar(painel, fechar) } e inclua em ABAS.
import { abaLayouts } from './layouts.js';
import { abaExtensoes } from './extensoes.js';

const ABAS = [abaLayouts, abaExtensoes];

const CSS = `.fn-menu{position:fixed;z-index:1000;width:min(300px,calc(100vw - 16px));padding:10px;border-radius:12px;border:1px solid #8885;background:Canvas;color:CanvasText;box-shadow:0 10px 30px #0004}
.fn-menu[hidden]{display:none}.fn-abas{display:flex;gap:4px;border-bottom:1px solid #8884;margin-bottom:8px}
.fn-abas button{font:inherit;font-size:13px;background:none;border:0;border-bottom:2px solid transparent;color:inherit;padding:6px 10px;cursor:pointer}
.fn-abas button[aria-selected="true"]{border-bottom-color:currentColor;font-weight:700}
.fn-item{display:block;width:100%;text-align:left;font:inherit;font-size:14px;background:none;border:0;border-radius:8px;color:inherit;padding:9px 10px;cursor:pointer}
.fn-item small{display:block;opacity:.7}.fn-item:hover,.fn-item:focus-visible{background:#8882}
[data-theme="dark"] .fn-menu{color-scheme:dark}`;

export function montarMenuFuncoes(antesDe) {
  if (!antesDe || document.getElementById('btnFuncoes')) return;
  const novo = (tag, props) => Object.assign(document.createElement(tag), props);
  const btn = novo('button', { id: 'btnFuncoes', type: 'button', className: 'header-ext-btn', textContent: '▾' });
  const menu = novo('div', { className: 'fn-menu', hidden: true });
  const barra = novo('div', { className: 'fn-abas', role: 'tablist' });
  const corpo = novo('div', { role: 'tabpanel' });
  btn.setAttribute('aria-expanded', 'false');

  const fechar = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const abrirAba = (aba) => {
    for (const b of barra.children) b.setAttribute('aria-selected', String(b.dataset.id === aba.id));
    corpo.replaceChildren();
    aba.montar(corpo, fechar);
  };
  for (const aba of ABAS) {
    const b = novo('button', { type: 'button', role: 'tab', textContent: aba.rotulo, onclick: () => abrirAba(aba) });
    b.dataset.id = aba.id;
    barra.append(b);
  }
  menu.append(barra, corpo);
  btn.onclick = () => {
    if (!menu.hidden) return fechar();
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect();
    menu.style.top = `${r.bottom + 6}px`;
    menu.style.right = `${Math.max(8, document.documentElement.clientWidth - r.right)}px`;
    abrirAba(ABAS[0]);
  };
  document.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target) && e.target !== btn) fechar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });

  document.head.append(novo('style', { textContent: CSS }));
  antesDe.before(btn);
  document.body.append(menu);
}
