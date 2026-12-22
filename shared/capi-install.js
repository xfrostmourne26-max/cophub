// Botão "Instalar / Atualizar o Capi" (extensão). Instalação manual pelo GitHub.
import { CONFIG } from './config.js';

const C = CONFIG.CAPI;
const novaQue = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }) > 0;

// O content script do Capi grava a versão instalada no <html> (funciona com instalação manual).
const instalada = () => document.documentElement.dataset.capiVersion || '';

function baixarZip(url) {
  const a = document.createElement('a');
  a.href = url;
  a.download = '';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function mountCapiButton(btn) {
  if (!btn) return;
  let ultima = '';

  const pintar = () => {
    const v = instalada();
    const velha = v && ultima && novaQue(ultima, v);
    btn.textContent = !v
      ? 'Baixar o Capi 🦫'
      : velha
        ? `Atualizar o Capi (v${ultima})`
        : `Capi v${v}${ultima ? ' ✓' : ''}`;
    btn.title = !v
      ? 'Baixar o .zip e instalar manualmente'
      : velha
        ? `Você tem a v${v} — clique para baixar a v${ultima}`
        : `Baixar novamente a versão mais recente${ultima ? ` (v${ultima})` : ''}`;
  };

  btn.addEventListener('click', () => baixarZip(C.ZIP));

  new MutationObserver(pintar).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-capi-version']
  });

  pintar();

  try {
    ultima = (await (await fetch(C.MANIFEST, { cache: 'no-store' })).json()).version;
    pintar();
  } catch (_) { /* sem GitHub: mostra só a versão instalada */ }
}