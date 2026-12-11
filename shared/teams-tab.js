// Abre o Teams SEM duplicar abas. Só uma extensão consegue focar uma aba que o site não abriu,
// por isso pede primeiro ao Capi. Sem o Capi, reaproveita ao menos a aba aberta por esta página.
import { sendToCapi } from './capi-install.js';
import { CONFIG } from './config.js';

let janela = null;

// Ponte com o content script do Capi: funciona com qualquer ID de extensão e em localhost.
function pelaPonte() {
  return new Promise((resolve) => {
    const fim = (ok) => { clearTimeout(timer); window.removeEventListener('message', ouvir); resolve(ok); };
    const ouvir = (e) => { if (e.source === window && e.data?.source === 'capi-teams') fim(Boolean(e.data.ok)); };
    const timer = setTimeout(() => fim(false), 1200);
    window.addEventListener('message', ouvir);
    window.postMessage({ source: 'cophub', type: 'open-teams' }, location.origin);
  });
}

export async function abrirTeams({ fallback = true } = {}) {
  if (await pelaPonte()) return true;
  const res = await sendToCapi({ type: 'OPEN_TEAMS' });
  if (res?.ok) return true;
  if (!fallback) return false;
  if (janela && !janela.closed) { janela.focus(); return true; }
  janela = window.open(CONFIG.TEAMS_URL, 'cophub-teams'); // sem "noopener": ele impediria o reuso pelo nome
  return Boolean(janela);
}
