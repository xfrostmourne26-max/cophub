// Abre o Teams SEM duplicar abas. Só uma extensão consegue focar uma aba que o site não abriu,
// por isso pede primeiro ao Capi. Sem o Capi, reaproveita ao menos a aba aberta por esta página.
import { sendToCapi } from './capi-install.js';
import { CONFIG } from './config.js';

let janela = null;

// Ponte com o content script do Capi: funciona com qualquer ID de extensão e em localhost
// (a instalação manual gera um ID diferente a cada pessoa — por isso não se usa sendMessage(ID,...)).
function pelaPonte(tipo, respostaDe, ms = 1200) {
  return new Promise((resolve) => {
    const fim = (dados) => { clearTimeout(timer); window.removeEventListener('message', ouvir); resolve(dados); };
    const ouvir = (e) => { if (e.source === window && e.data?.source === respostaDe) fim(e.data); };
    const timer = setTimeout(() => fim(null), ms);
    window.addEventListener('message', ouvir);
    window.postMessage({ source: 'cophub', type: tipo }, location.origin);
  });
}

// Pergunta ao Capi qual conta do Teams ele enxergou (lida do próprio Teams Web, sem TI).
// null = Capi não respondeu ou não achou ninguém logado no Teams ainda.
export async function perguntarIdentidadeAoCapi() {
  const r = await pelaPonte('whoami', 'capi-whoami', 1500);
  return r?.ok ? { email: r.email, name: r.name } : null;
}

export async function abrirTeams({ fallback = true } = {}) {
  if ((await pelaPonte('open-teams', 'capi-teams'))?.ok) return true;
  const res = await sendToCapi({ type: 'OPEN_TEAMS' });
  if (res?.ok) return true;
  if (!fallback) return false;
  if (janela && !janela.closed) { janela.focus(); return true; }
  janela = window.open(CONFIG.TEAMS_URL, 'cophub-teams'); // sem "noopener": ele impediria o reuso pelo nome
  return Boolean(janela);
}
