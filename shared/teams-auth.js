// Autenticação sem TI: o Capi lê, do próprio Teams Web já aberto, qual conta está logada
// (nome + e-mail) e manda para cá. O servidor (api/auth-teams.js) cria/consulta o cargo
// dessa pessoa no Supabase e devolve um JWT assinado — é só com ele que os dados são lidos.
//
// Isso NÃO é validado pela Microsoft: é um sistema de confiança interna (ver README).
import { CONFIG } from './config.js';
import { abrirTeams, consultarIdentidade } from './teams-tab.js';

const state = { status: 'carregando', user: null, motivo: '' }; // carregando | conectado | fora | erro
const listeners = new Set();
let sbCache = null;
let renovando = null;
let marcarConectado;
export const conectado = new Promise((r) => { marcarConectado = r; });

function setState(patch) {
  Object.assign(state, patch);
  document.documentElement.dataset.auth = state.status === 'conectado' ? 'ok' : state.status;
  if (state.status === 'conectado') marcarConectado({ ...state });
  renderGate();
  listeners.forEach((fn) => { try { fn({ ...state }); } catch (_) {} });
}

async function trocarPorToken({ email, name }) {
  const r = await fetch(CONFIG.AUTH_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = {
      dominio: `O e-mail ${email} não é de um domínio autorizado no CopHub (ALLOWED_EMAIL_DOMAINS na Vercel).`,
      'email-invalido': 'O Capi leu um e-mail inválido do Teams. Digite o e-mail certo em Configurações › Meu e-mail do Teams.'
    }[j.error];
    throw new Error(msg || j.detail || j.error || `Login recusado pelo servidor (HTTP ${r.status}).`);
  }
  sbCache = { token: j.token, expiresAt: j.expiresAt };
  return j;
}

async function conectar() {
  try {
    const quem = await consultarIdentidade();
    if (!quem.ok) {
      sbCache = null;
      setState({ status: 'fora', user: null, motivo: quem.error || '' });
      return;
    }
    const { email, name, papel } = await trocarPorToken(quem);
    setState({ status: 'conectado', user: { email, name, papel }, motivo: '' });
  } catch (err) {
    sbCache = null;
    setState({ status: 'erro', user: null, motivo: String(err?.message || err) });
  }
}

/** Botão "Tentar de novo": só repete a checagem — não existe mais tela de login da Microsoft. */
export async function entrar() { return conectar(); }

/* ---------- Tela de bloqueio (o CSS em header.css esconde o resto enquanto não houver login) ---------- */
function renderGate() {
  let gate = document.getElementById('auth-gate');
  if (state.status === 'conectado') { gate?.remove(); return; }
  if (!gate) {
    gate = document.createElement('section');
    gate.id = 'auth-gate';
    gate.setAttribute('aria-live', 'polite');
    gate.innerHTML = `
      <h2></h2>
      <p></p>
      <div class="auth-gate-acoes">
        <button type="button" class="header-ext-btn" data-acao="teams">Abrir o Teams</button>
        <button type="button" class="header-auth-btn" data-acao="entrar">Já abri — tentar de novo</button>
      </div>`;
    gate.querySelector('[data-acao="entrar"]').onclick = entrar;
    gate.querySelector('[data-acao="teams"]').onclick = () => abrirTeams();
    document.body.appendChild(gate);
  }
  const carregando = state.status === 'carregando';
  gate.querySelector('h2').textContent = carregando ? 'Verificando…' : 'Entre pelo Microsoft Teams';
  gate.querySelector('p').textContent = carregando
    ? 'Olhando se há uma conta do Teams aberta no seu navegador.'
    : state.motivo || 'Abra o Microsoft Teams numa aba (ou instale o Capi, que abre sozinho) e volte aqui.';
  gate.querySelector('.auth-gate-acoes').hidden = carregando;
}

export const getAuthState = () => ({ ...state });
export function onAuth(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** JWT do Supabase. Renova sozinho; retorna null (e bloqueia a página) se a sessão caiu. */
export async function getSupabaseToken() {
  await conectado;
  if (sbCache && sbCache.expiresAt - 60 > Date.now() / 1000) return sbCache.token;
  renovando ||= conectar().finally(() => { renovando = null; });
  await renovando;
  return state.status === 'conectado' ? sbCache?.token ?? null : null;
}

/** Dados da sessão (id/email/nome) lidos do JWT do Supabase. */
export async function getSession() {
  const token = await getSupabaseToken();
  if (!token) return null;
  try {
    const c = JSON.parse(decodeURIComponent(escape(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
    return { id: c.sub, email: c.email, name: c.user_metadata?.name || c.email };
  } catch (_) { return null; }
}

// Tenta de novo sozinho: a cada 10s enquanto não logado, e ao voltar para a aba.
setInterval(() => { if (!document.hidden && state.status !== 'conectado') conectar(); }, 10000);
setInterval(() => { if (state.status === 'conectado') getSupabaseToken(); }, 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.status !== 'conectado') conectar();
});

setState({});
export const ready = conectar().then(() => ({ ...state }));

window.cophubAuth = { ready, conectado, getAuthState, getSupabaseToken, getSession, onAuth, entrar };
window.dispatchEvent(new Event('cophub:auth-loaded'));
