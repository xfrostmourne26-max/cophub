// Botão do Capi no cabeçalho: instala pela Chrome Web Store e antecipa a atualização da versão instalada.
import { CONFIG } from './config.js';

const { ID, LOJA } = CONFIG.CAPI;
const raiz = document.documentElement;
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

// Fala direto com a extensão da loja (externally_connectable no manifest dela). null = não respondeu.
const enviar = (type, ms = 1500) => new Promise((resolve) => {
  const fim = (r) => { clearTimeout(timer); resolve(r || null); };
  const timer = setTimeout(fim, ms);
  try { chrome.runtime.sendMessage(ID, { type }, (r) => fim(chrome.runtime.lastError ? null : r)); }
  catch (_) { fim(); } // Capi não instalado ou navegador sem suporte
});

// Versão da extensão OFICIAL ('' se não houver).
async function versaoDaLoja() {
  const r = await enviar('PING_EXTENSION');
  if (r?.version) return r.version;
  // Instalada depois de a página abrir: só o hub-bridge.js (injetado pelo Capi) consegue avisar.
  return raiz.dataset.capiId === ID ? raiz.dataset.capiVersion : '';
}

export function mountCapiButton(btn) {
  if (!btn) return;
  let versao = '';
  let ocupado = false;
  let recarregar = false;

  const mostrar = (texto, dica = texto) => { btn.textContent = texto; btn.title = dica; };

  async function pintar() {
    if (ocupado || recarregar) return;
    versao = await versaoDaLoja();
    if (ocupado || recarregar) return;
    if (versao) mostrar(`Capi v${versao} ↻`, 'Procurar atualização');
    else if (raiz.dataset.capiVersion) mostrar('Instalar o Capi oficial', 'Você usa a instalação manual antiga: instale pela Chrome Web Store e remova a antiga em chrome://extensions');
    else mostrar('Instalar o Capi 🦫', 'Instalar pela Chrome Web Store');
  }

  async function atualizar() {
    ocupado = true;
    mostrar('Verificando…');
    const r = await enviar('UPDATE_NOW', 15000);
    const status = r?.storeStatus || r?.status;
    if (r?.updating) {
      mostrar('Atualizando o Capi…');
      for (let i = 0; i < 30; i++) {
        await pausa(2000);
        const nova = (await enviar('PING_EXTENSION'))?.version;
        if (nova && nova !== versao) {
          recarregar = true;
          mostrar(`Capi v${nova} ✓ Recarregar`, 'Clique para recarregar a página e reconectar o Capi');
          break;
        }
      }
      if (!recarregar) mostrar('Atualização em andamento', 'O Chrome está baixando; recarregue a página em alguns minutos');
    } else if (!r || status === 'error') mostrar('Não deu para verificar', 'Recarregue a página e tente de novo');
    else if (status === 'throttled') mostrar('Tente mais tarde', 'O Chrome limita a frequência dessa checagem');
    else mostrar(`Capi v${versao} ✓`, 'Já é a versão mais recente disponível na loja');
    if (!recarregar) await pausa(4000);
    ocupado = false;
    pintar();
  }

  btn.addEventListener('click', () => {
    if (ocupado) return;
    if (recarregar) location.reload();
    else if (versao) atualizar();
    else window.open(LOJA, '_blank', 'noopener');
  });

  new MutationObserver(pintar).observe(raiz, { attributes: true, attributeFilter: ['data-capi-version'] });
  window.addEventListener('focus', pintar); // volta da loja já com o Capi instalado
  pintar();
}
