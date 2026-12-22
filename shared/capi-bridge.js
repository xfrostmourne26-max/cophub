// Ponte página -> extensão Capi (via content script hub-bridge.js, que roda só nas páginas do hub).
// Funciona com qualquer ID de extensão (a instalação manual gera um ID diferente por pessoa).
//   pedirAoCapi('colar-sistema', { texto }) -> { ok, error?, ... }   |  null = Capi não respondeu (não instalado?)
let seq = 0;

// O hub-bridge.js grava a versão instalada no <html> logo no início da página.
export const capiInstalado = () => Boolean(document.documentElement.dataset.capiVersion);

export function pedirAoCapi(type, dados = {}, ms = 1500) {
  return new Promise((resolve) => {
    const id = `hub-${Date.now()}-${++seq}`;
    const fim = (r) => { clearTimeout(timer); window.removeEventListener('message', ouvir); resolve(r); };
    const ouvir = (e) => {
      const m = e.data;
      if (e.source === window && m && m.source === 'capi-bridge' && m.id === id) fim(m);
    };
    const timer = setTimeout(() => fim(null), ms);
    window.addEventListener('message', ouvir);
    window.postMessage({ source: 'cophub', id, type, ...dados }, location.origin);
  });
}
