// Botão "Instalar / Atualizar o Capi" (extensão). Fala com a extensão via externally_connectable.
import { CONFIG } from './config.js';

const C = CONFIG.CAPI;

function send(msg) {
  return new Promise((resolve) => {
    try {
      if (!window.chrome?.runtime?.sendMessage) return resolve(null);
      chrome.runtime.sendMessage(C.EXTENSION_ID, msg, (res) => { void chrome.runtime.lastError; resolve(res || null); });
    } catch (_) { resolve(null); }
  });
}

const storeUrl = () => (/Edg\//.test(navigator.userAgent) ? C.EDGE_STORE : C.CHROME_STORE);

export async function mountCapiButton(btn) {
  if (!btn) return;
  const ping = await send({ type: 'PING_EXTENSION' });
  btn.textContent = ping?.installed ? `Capi v${ping.version}` : 'Instalar o Capi 🦫';
  btn.title = ping?.installed ? 'Verificar atualização do Capi' : 'Instalar a extensão Capi';
  btn.addEventListener('click', async () => {
    const p = await send({ type: 'PING_EXTENSION' });
    if (!p?.installed) return window.open(storeUrl(), '_blank', 'noopener');
    btn.textContent = 'Verificando…';
    const r = await send({ type: 'UPDATE_NOW' });
    if (r?.updating) btn.textContent = 'Atualizando… 🦫';
    else if (r?.updateAvailable) { btn.textContent = 'Nova versão — baixar'; window.open(r.releaseUrl || C.GITHUB_FALLBACK, '_blank', 'noopener'); }
    else btn.textContent = `Capi v${p.version} ✓`;
  });
}
