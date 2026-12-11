// Autenticação única: conta do Microsoft Teams (SSO). Usada por Copycom, SANA e Hub.
//   import { ready, getAuthState, getSupabaseToken, onAuth } from '/shared/teams-auth.js';
// Fora do Teams o usuário fica "visitante" (somente leitura onde o RLS permitir).
import { CONFIG } from './config.js';

const SDK_URL = 'https://res.cdn.office.net/teams-js/2.24.0/js/MicrosoftTeams.min.js';
const USER_KEY = 'copom_user';

const state = { status: 'carregando', user: null }; // status: carregando | conectado | fora | erro
const listeners = new Set();
let sbCache = null; // { token, expiresAt }

function emit() {
  listeners.forEach((fn) => { try { fn({ ...state }); } catch (_) {} });
  window.dispatchEvent(new CustomEvent('copom:auth', { detail: { ...state } }));
}

function loadSdk() {
  if (window.microsoftTeams) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = SDK_URL;
    s.crossOrigin = 'anonymous';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

async function init() {
  try {
    if (!(await loadSdk())) throw new Error('sdk');
    await withTimeout(window.microsoftTeams.app.initialize(), 4000);
    const ctx = await window.microsoftTeams.app.getContext();
    const upn = ctx?.user?.userPrincipalName || ctx?.user?.loginHint || '';
    state.user = { name: ctx?.user?.displayName || upn.split('@')[0] || 'Operador', email: upn.toLowerCase() };
    state.status = 'conectado';
    sessionStorage.setItem(USER_KEY, JSON.stringify({ name: state.user.name, upn }));
    try { window.microsoftTeams.app.notifySuccess(); } catch (_) {}
  } catch (_) {
    state.status = 'fora';
    state.user = null;
    sessionStorage.removeItem(USER_KEY);
  }
  emit();
  return { ...state };
}

export const ready = init();
export const getAuthState = () => ({ ...state });
export function onAuth(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** Token SSO bruto do Teams (para APIs próprias). */
export async function getTeamsToken() {
  await ready;
  if (state.status !== 'conectado') return null;
  try { return await window.microsoftTeams.authentication.getAuthToken(); } catch (_) { return null; }
}

/** JWT do Supabase (assinado por /api/auth-teams). Renova sozinho 1 min antes de expirar. Retorna null fora do Teams. */
export async function getSupabaseToken() {
  await ready;
  if (state.status !== 'conectado') return null;
  const now = Math.floor(Date.now() / 1000);
  if (sbCache && sbCache.expiresAt - 60 > now) return sbCache.token;
  const teamsToken = await getTeamsToken();
  if (!teamsToken) return null;
  try {
    const r = await fetch(CONFIG.AUTH_ENDPOINT, { method: 'POST', headers: { Authorization: `Bearer ${teamsToken}` } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    sbCache = { token: j.token, expiresAt: j.expiresAt };
    state.user = { ...state.user, email: j.email || state.user.email, name: j.name || state.user.name };
    return sbCache.token;
  } catch (err) {
    console.warn('[auth] falha ao obter token do Supabase:', err.message);
    return null;
  }
}

/** Dados da sessão (id/email/nome) lidos do JWT do Supabase. Null fora do Teams. */
export async function getSession() {
  const token = await getSupabaseToken();
  if (!token) return null;
  try {
    const c = JSON.parse(decodeURIComponent(escape(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
    return { id: c.sub, email: c.email, name: c.user_metadata?.name || c.email };
  } catch (_) { return null; }
}

window.copomAuth = { ready, getAuthState, getSupabaseToken, getTeamsToken, getSession, onAuth };
window.dispatchEvent(new Event('copom:auth-loaded'));
