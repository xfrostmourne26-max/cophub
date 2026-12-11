import { CONFIG } from "./config.js";
import { ready, getAuthState, onAuth } from "./teams-auth.js";
import { mountCapiButton } from "./capi-install.js";

const NAV = [
  { href: "/copycom/", label: "Copycom" },
  { href: "/SANA/", label: "SANA" }
];

export function mountCopomHeader(options = {}) {
  const {
    subtitle = "Sistema de Auxílio a Ocorrências COPOM"
  } = options;

  const container = document.getElementById("app-header");
  if (!container) return;

  // Todos os links usam "/" inicial para funcionar de /, /copycom/ e /SANA/
  container.innerHTML = `
    <header class="header-section">
      <div class="header-logo">
        <div style="display: flex; align-items: center; gap: 15px;">
          <a href="/" style="text-decoration: none; color: inherit;">
            <h1>COPHUB</h1>
          </a>
          <div class="logo-fundo">
            <img src="/graphics/logo-header.png" alt="Logo da Empresa" class="logo-cliente-header">
          </div>
        </div>
        <p class="subtitulo">${subtitle}</p>
      </div>

      
      <nav class="header-nav" aria-label="Sistemas">
        ${NAV.map((n) => `<a class="header-nav-link${location.pathname.startsWith(n.href) ? " is-active" : ""}" href="${n.href}">${n.label}</a>`).join("")}
      </nav>

      <div class="header-section-btn">
        <button id="btnCapi" type="button" class="header-ext-btn" aria-label="Extensão Capi">Capi 🦫</button>

        <button id="btnTema" class="theme-toggle" type="button" title="Modo Noturno" aria-label="Alternar tema claro ou escuro" aria-pressed="false">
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

        <button id="btnAuth" type="button" class="header-auth-btn" aria-label="Autenticação Teams">
          Conectando...
        </button>
      </div>
    </header>
  `;

  initSharedTheme();
  syncTeamsAuthButton();
  mountCapiButton(document.getElementById("btnCapi"));
}

function initSharedTheme() {
  const btnTema = document.getElementById("btnTema");
  const savedTheme = localStorage.getItem("copom_theme") || "light";

  document.documentElement.setAttribute("data-theme", savedTheme);
  if (btnTema) btnTema.setAttribute("aria-pressed", String(savedTheme === "dark"));

  btnTema?.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("copom_theme", next);
    btnTema.setAttribute("aria-pressed", String(next === "dark"));
  });
}

function syncTeamsAuthButton() {
  const btnAuth = document.getElementById("btnAuth");
  if (!btnAuth) return;

  const render = ({ status, user }) => {
    if (status === "conectado") {
      btnAuth.textContent = user?.name || user?.email || "Teams conectado";
      btnAuth.title = `Conectado via Teams${user?.email ? ` (${user.email})` : ""}`;
      btnAuth.onclick = null;
    } else if (status === "fora") {
      btnAuth.textContent = "Abrir no Teams";
      btnAuth.title = "Este sistema usa o login do Microsoft Teams";
      btnAuth.onclick = () => window.open(CONFIG.TEAMS_TAB_URL, "_blank", "noopener,noreferrer");
    } else {
      btnAuth.textContent = "Conectando...";
    }
  };

  render(getAuthState());
  onAuth(render);
  ready.then(render);
}
