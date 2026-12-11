// Autenticação única: conta Microsoft (a mesma do Teams). Todas as páginas exigem login.
//  - Dentro do Teams (iframe): SSO do Teams SDK.
//  - Em aba comum do navegador: MSAL, aproveitando a sessão já aberta no Teams web.
// Só conta como "conectado" depois que /api/auth-teams valida o token no servidor.
import { CONFIG } from './config.js';
import { abrirTeams } from './teams-tab.js';

const SDK_URL = 'https://res.cdn.office.net/teams-js/2.24.0/js/MicrosoftTeams.min.js';
const MSAL_URL = '/shared/vendor/msal-browser.min.js';
const SCOPES = ['openid', 'profile', 'email'];
const SSO_KEY = 'cophub_sso_tentado';     // trava contra loop de redirecionamento
const MOVIDO_KEY = 'cophub_movido_teams'; // leva para a aba do Teams só uma vez por sessão
const NO_TEAMS = window.self !== window.top;

const state = { status: 'carregando', user: null, motivo: '' }; // carregando | conectado | fora | erro
const listeners = new Set();
let sbCache = null;
let msalApp = null;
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

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    document.head.appendChild(s);
  });
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

async function trocarToken(msToken) {
  const r = await fetch(CONFIG.AUTH_ENDPOINT, { method: 'POST', headers: { Authorization: `Bearer ${msToken}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Login recusado pelo servidor (${j.detail || j.error || r.status}).`);
  sbCache = { token: j.token, expiresAt: j.expiresAt };
  return j;
}

async function tokenDoTeams() {
  await loadScript(SDK_URL);
  await withTimeout(window.microsoftTeams.app.initialize(), 6000);
  try { window.microsoftTeams.app.notifySuccess(); } catch (_) {}
  return window.microsoftTeams.authentication.getAuthToken();
}

async function prepararMsal() {
  if (msalApp) return msalApp;
  const r = await fetch(CONFIG.AUTH_ENDPOINT, { cache: 'no-store' });
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) {
    throw new Error(`Servidor de login indisponível (HTTP ${r.status}). Publique a pasta api/ na Vercel.`);
  }
  const cfg = await r.json();
  if (!cfg.clientId) throw new Error('Login não configurado: defina TEAMS_CLIENT_ID na Vercel.');
  await loadScript(MSAL_URL);
  msalApp = new window.msal.PublicClientApplication({
    auth: {
      clientId: cfg.clientId,
      authority: `https://login.microsoftonline.com/${cfg.tenantId}`,
      redirectUri: `${location.origin}/`
    },
    cache: { cacheLocation: 'sessionStorage' }
  });
  return msalApp;
}

/** Token da conta Microsoft numa aba comum. Retorna null se a página vai ser redirecionada. */
async function tokenDoNavegador() {
  const app = await prepararMsal();
  const resp = await app.handleRedirectPromise();
  const account = resp?.account || app.getAllAccounts()[0];
  if (account) {
    const expira = account.idTokenClaims?.exp || 0;
    const r = await app.acquireTokenSilent({ account, scopes: SCOPES, forceRefresh: expira < Date.now() / 1000 + 120 });
    return r.idToken;
  }
  if (Date.now() - Number(sessionStorage.getItem(SSO_KEY) || 0) < 15000) {
    throw Object.assign(new Error('Sem sessão Microsoft.'), { errorCode: 'login_required' });
  }
  sessionStorage.setItem(SSO_KEY, String(Date.now()));
  await app.loginRedirect({ scopes: SCOPES, prompt: 'none' }); // se já está logado no Teams, volta autenticado
  return null;
}

// Foto do perfil (Microsoft Graph). Sem permissão ou sem foto, fica a inicial.
async function buscarFoto() {
  if (!msalApp) return;
  try {
    const { accessToken } = await msalApp.acquireTokenSilent({ account: msalApp.getAllAccounts()[0], scopes: ['User.Read'] });
    const res = await fetch('https://graph.microsoft.com/v1.0/me/photos/96x96/$value', { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!res.ok) return;
    setState({ user: { ...state.user, foto: URL.createObjectURL(await res.blob()) } });
  } catch (_) {}
}

async function conectar() {
  // o Microsoft não aceita http://127.0.0.1 como redirecionamento
  if (location.hostname === '127.0.0.1') return location.replace(location.href.replace('127.0.0.1', 'localhost'));
  try {
    const msToken = NO_TEAMS ? await tokenDoTeams() : await tokenDoNavegador();
    if (!msToken) return;
    const { email, name } = await trocarToken(msToken);
    sessionStorage.removeItem(SSO_KEY);
    sessionStorage.removeItem(MOVIDO_KEY);
    setState({ status: 'conectado', user: { email, name, foto: state.user?.foto }, motivo: '' });
    if (!state.user.foto) buscarFoto();
  } catch (err) {
    const code = err?.errorCode || '';
    const precisaLogin = /login_required|interaction_required|consent_required/.test(code);
    sbCache = null;
    setState({ status: precisaLogin ? 'fora' : 'erro', user: null, motivo: precisaLogin ? '' : String(err?.message || err) });
    if (code === 'login_required' && !NO_TEAMS && !sessionStorage.getItem(MOVIDO_KEY)) {
      sessionStorage.setItem(MOVIDO_KEY, '1');
      abrirTeams({ fallback: false }); // automático só via Capi (sem ele o navegador bloqueia)
    }
  }
}

export async function entrar() {
  try {
    if (NO_TEAMS) return await conectar();
    const app = await prepararMsal();
    await app.loginRedirect({ scopes: SCOPES, extraScopesToConsent: ['User.Read'] });
  } catch (err) {
    setState({ status: 'erro', motivo: String(err?.message || err) });
  }
}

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
        <button type="button" class="header-auth-btn" data-acao="entrar">Entrar com a conta do Teams</button>
        <button type="button" class="header-ext-btn" data-acao="teams">Abrir no Teams</button>
      </div>`;
    gate.querySelector('[data-acao="entrar"]').onclick = entrar;
    gate.querySelector('[data-acao="teams"]').onclick = () => abrirTeams();
    document.body.appendChild(gate);
  }
  const carregando = state.status === 'carregando';
  gate.querySelector('h2').textContent = carregando ? 'Conectando…' : 'Entre com sua conta do Teams';
  gate.querySelector('p').textContent = carregando ? 'Verificando sua sessão.'
    : state.motivo || 'Faça o login no Teams e volte para esta aba: a conexão é automática.';
  gate.querySelector('.auth-gate-acoes').hidden = carregando;
  gate.querySelector('[data-acao="teams"]').hidden = NO_TEAMS;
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

// Voltou do login na aba do Teams? Tenta conectar de novo.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.status === 'fora') conectar();
});
setInterval(() => { if (state.status === 'conectado') getSupabaseToken(); }, 5 * 60 * 1000);

setState({});
export const ready = conectar().then(() => ({ ...state }));

window.cophubAuth = { ready, conectado, getAuthState, getSupabaseToken, getSession, onAuth, entrar };
window.dispatchEvent(new Event('cophub:auth-loaded'));
