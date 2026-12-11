// Botão "Instalar / Atualizar o Capi" (extensão). Fala com a extensão via externally_connectable.
import { CONFIG } from './config.js';

const C = CONFIG.CAPI;

export function sendToCapi(msg) {
  return new Promise((resolve) => {
    try {
      if (!window.chrome?.runtime?.sendMessage) return resolve(null);
      chrome.runtime.sendMessage(C.EXTENSION_ID, msg, (res) => { void chrome.runtime.lastError; resolve(res || null); });
    } catch (_) { resolve(null); }
  });
}

const novaQue = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }) > 0;

// O content script do Capi grava a versão instalada no <html> (funciona com instalação manual).
const instalada = () => document.documentElement.dataset.capiVersion || '';

export async function mountCapiButton(btn) {
  if (!btn) return;
  let ultima = '';
  const pintar = () => {
    const v = instalada();
    const velha = v && ultima && novaQue(ultima, v);
    btn.textContent = !v ? 'Baixar o Capi 🦫' : velha ? `Atualizar o Capi (v${ultima})` : `Capi v${v}${ultima ? ' ✓' : ''}`;
    btn.title = !v ? 'Baixar o .zip e instalar manualmente' : velha ? `Você tem a v${v}` : 'Abrir o repositório do Capi';
  };
  btn.addEventListener('click', () => {
    const v = instalada();
    window.open(!v || (ultima && novaQue(ultima, v)) ? C.ZIP : C.REPO, '_blank', 'noopener');
  });
  new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-capi-version'] });
  pintar();
  try {
    ultima = (await (await fetch(C.MANIFEST, { cache: 'no-store' })).json()).version;
    pintar();
  } catch (_) { /* sem GitHub: mostra só a versão instalada */ }
}
