// Abre o chat do Teams com o suporte SEM duplicar abas.
// Com o Capi: ele reaproveita a aba do Teams que o usuário já tem (ou leva o usuário ao Teams, que pede o login se
// preciso). Sem o Capi: reaproveita ao menos a janela aberta por esta página (mesmo nome de janela).
import { CONFIG } from './config.js';
import { capiInstalado, pedirAoCapi } from './capi-bridge.js';

const TIPOS = {
  suporte: 'Olá, Luis! Preciso de suporte no CopHub/Capi: ',
  ideia: 'Olá, Luis! Tenho uma ideia para o CopHub/Capi: ',
  duvida: 'Olá, Luis! Tenho uma dúvida: '
};

let janela = null;

/** Link de conversa direta do Teams (https://learn.microsoft.com/microsoftteams/platform/concepts/build-and-test/deep-link-teams). */
export function urlChatTeams(mensagem = '') {
  const { EMAIL, TEAMS_BASE } = CONFIG.SUPORTE;
  return `${TEAMS_BASE}/l/chat/0/0?users=${EMAIL}${mensagem ? `&message=${encodeURIComponent(mensagem)}` : ''}`;
}

function abrirJanela(url) {
  // Sem "noopener": ele impediria o reuso da mesma janela pelo nome.
  janela = window.open(url, 'cophub-teams');
  if (janela) janela.focus?.();
  return Boolean(janela);
}

/**
 * @param {'suporte'|'ideia'|'duvida'} tipo
 * @param {string} texto  complemento da mensagem (ex.: a dúvida digitada). Fica pré-preenchido no Teams.
 */
export async function abrirChatSuporte(tipo = 'suporte', texto = '') {
  const url = urlChatTeams((TIPOS[tipo] || TIPOS.suporte) + String(texto || '').trim());
  // O Capi já avisou que está instalado: usa a ponte. Senão abre direto e na hora (o navegador só deixa
  // abrir janela enquanto o clique do usuário ainda é "recente" — por isso não esperamos resposta à toa).
  if (capiInstalado()) {
    const r = await pedirAoCapi('abrir-teams-chat', { url }, 5000);
    if (r?.ok) return { ok: true, via: 'capi' };
  }
  return { ok: abrirJanela(url), via: 'janela' };
}

/** Conta do Teams que o Capi leu do Teams Web: { ok, email, name } ou { ok:false, error } (Capi ausente / Teams fechado). */
export async function consultarIdentidade() {
  if (!capiInstalado()) return { ok: false, error: 'O Capi não está instalado (ou foi atualizado): instale/atualize a extensão e recarregue esta página (F5).' };
  const r = await pedirAoCapi('identidade', {}, 6000);
  if (!r) return { ok: false, error: 'O Capi não respondeu. Recarregue esta página (F5) e confira se a extensão está ativa.' };
  if (r.ok && r.email) return { ok: true, email: r.email, name: r.name || r.email };
  return { ok: false, error: r.error || 'O Capi não achou sua conta do Teams.' };
}

/** Compatível com o código antigo: { email, name } ou null. */
export async function perguntarIdentidadeAoCapi() {
  const r = await consultarIdentidade();
  return r.ok ? { email: r.email, name: r.name } : null;
}

/** Leva o usuário ao Teams (aba já aberta; senão o Capi abre). Sem o Capi, abre numa janela própria. */
export async function abrirTeams() {
  if (capiInstalado()) {
    const r = await pedirAoCapi('abrir-teams', {}, 5000);
    if (r?.ok) return r;
  }
  return { ok: abrirJanela(`${CONFIG.SUPORTE.TEAMS_BASE}/`), via: 'janela' };
}
