import { montarMenuFuncoes } from './menu-funcoes.js';
import { mountCapiButton } from "./capi-install.js";
import { abrirTeams } from "./teams-tab.js";
import "./capi-ponte.js";

// Cards e menu lateral apontam para o Teams: usa a aba já aberta em vez de criar outra.
document.addEventListener("click", (e) => {
  if (!e.target.closest?.('a[href="https://teams.cloud.microsoft/"]')) return;
  e.preventDefault();
  abrirTeams();
});

export function mountCophubHeader(options = {}) {
  // start / center / tools: elementos da própria página que passam a morar no header único.
  const { start, center, tools, sticky = false } = options;

  const container = document.getElementById("app-header");
  if (!container) return;

  container.innerHTML = `
    <header class="header-section${sticky ? " is-sticky" : ""}">
      <div class="header-left">
        <button id="btnMenu" type="button" class="header-menu-btn" aria-label="Abrir o menu do COPHUB" title="Menu do COPHUB" aria-haspopup="dialog" aria-controls="cophub-drawer" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3.5" y="3.5" width="7" height="7" rx="1.6"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"></rect>
            <rect x="3.5" y="13.5" width="7" height="7" rx="1.6"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"></rect>
          </svg>
        </button>
        <div class="header-slot header-slot-start"></div>
        <a href="/" class="header-brand" aria-label="COPHUB — Página inicial">
          <span class="header-brand-title">COPHUB</span>
          <span class="header-brand-divider" aria-hidden="true"></span>
          <span class="logo-fundo">
            <img src="/graphics/logo-header.png" alt="Logo da Empresa" class="logo-cliente-header">
          </span>
        </a>
      </div>

      <div class="header-slot header-slot-center"></div>

      <div class="header-section-btn">
        <div class="header-slot header-slot-tools"></div>
        <button id="btnCapi" type="button" class="header-ext-btn" aria-label="Extensão Capi">Capi 🦫</button>

        <button id="btnTema" class="theme-toggle" type="button" title="Alternar tema" aria-label="Alternar tema claro ou escuro" aria-pressed="false">
          <span class="theme-toggle-track">
            <span class="theme-toggle-icon theme-toggle-icon--sun" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="4"></circle>
                <line x1="12" y1="2" x2="12" y2="4.5"></line>
                <line x1="12" y1="19.5" x2="12" y2="22"></line>
                <line x1="4.2" y1="4.2" x2="5.9" y2="5.9"></line>
                <line x1="18.1" y1="18.1" x2="19.8" y2="19.8"></line>
                <line x1="2" y1="12" x2="4.5" y2="12"></line>
                <line x1="19.5" y1="12" x2="22" y2="12"></line>
                <line x1="4.2" y1="19.8" x2="5.9" y2="18.1"></line>
                <line x1="18.1" y1="5.9" x2="19.8" y2="4.2"></line>
              </svg>
            </span>
            <span class="theme-toggle-icon theme-toggle-icon--moon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.8 14.5A8.5 8.5 0 1 1 9.5 3.2a7 7 0 0 0 11.3 11.3z"></path>
              </svg>
            </span>
            <span class="theme-toggle-thumb"></span>
          </span>
        </button>
      </div>
    </header>
  `;

  [["start", start], ["center", center], ["tools", tools]].forEach(([nome, el]) => {
    const slot = container.querySelector(`.header-slot-${nome}`);
    if (el) slot.appendChild(el);
    else slot.remove();
  });

  const header = container.firstElementChild;
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
  }).observe(header);

  if (sticky) container.style.display = "contents";

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  initSharedTheme();
  mountCapiButton(document.getElementById("btnCapi"));
  montarMenuFuncoes(document.getElementById("btnCapi"));
  initMenu();
  initBusca();
}

// Busca rápida (Ctrl+K): o código só é baixado no primeiro uso.
let buscaLigada = false;
function initBusca() {
  if (buscaLigada) return;
  buscaLigada = true;
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      import('./busca.js').then((m) => m.abrirBusca());
    }
  });
}

// O painel lateral só é baixado quando alguém abre o menu (ou passa o mouse por cima, para já ir esquentando).
function initMenu() {
  const btn = document.getElementById("btnMenu");
  if (!btn) return;
  let pronto = null;
  const carregar = () => (pronto ||= import("./drawer.js"));
  btn.addEventListener("pointerenter", carregar, { once: true });
  btn.addEventListener("focus", carregar, { once: true });
  btn.addEventListener("click", async () => (await carregar()).alternar());
}

function initSharedTheme() {
  const btnTema = document.getElementById("btnTema");

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    if (btnTema) {
      btnTema.setAttribute("aria-pressed", String(isDark));
      btnTema.title = isDark ? "Mudar para modo claro" : "Mudar para modo escuro";
    }
  };

  applyTheme(localStorage.getItem("copom_theme") || "light");

  btnTema?.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    localStorage.setItem("copom_theme", next);
    applyTheme(next);
  });

  // Sincroniza o tema automaticamente entre abas do COPHUB
  window.addEventListener("storage", (e) => {
    if (e.key === "copom_theme" && e.newValue) {
      applyTheme(e.newValue);
    }
  });
}