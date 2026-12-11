import { getAuthState, onAuth } from "./teams-auth.js";
import { abrirTeams } from "./teams-tab.js";
import { mountCapiButton } from "./capi-install.js";

const NAV = [
  { href: "/copycom/", label: "Copycom" },
  { href: "/sana/", label: "SANA" }
];

export function mountCophubHeader(options = {}) {
  // center / tools / start: elementos da própria página que passam a morar no header único.
  const {
    subtitle = "Sistema de Auxílio a Ocorrências COPOM",
    start, center, tools, sticky = false
  } = options;

  const container = document.getElementById("app-header");
  if (!container) return;

  // Todos os links usam "/" inicial para funcionar de /, /copycom/ e /sana/
  container.innerHTML = `
    <header class="header-section${sticky ? " is-sticky" : ""}">
      <div class="header-slot header-slot-start"></div>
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

      <div class="header-slot header-slot-center"></div>

      <div class="header-section-btn">
        <div class="header-slot header-slot-tools"></div>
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

        <div id="conta" class="header-conta"></div>
      </div>
    </header>
  `;

  [["start", start], ["center", center], ["tools", tools]].forEach(([nome, el]) => {
    const slot = container.querySelector(`.header-slot-${nome}`);
    if (el) slot.appendChild(el); else slot.remove(); // mover preserva os eventos já ligados
  });
  const header = container.firstElementChild;
  new ResizeObserver(() => document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`)).observe(header);
  if (sticky) container.style.display = "contents";

  initSharedTheme();
  syncConta();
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

// Conectado: mostra a conta no lugar do botão "Abrir no Teams".
function syncConta() {
  const conta = document.getElementById("conta");
  if (!conta) return;

  const render = ({ status, user }) => {
    if (status === "conectado") {
      const foto = () => {
        const a = conta.querySelector(".header-avatar");
        if (!user.foto || !a) return;
        const img = new Image();
        img.src = user.foto;
        img.alt = "";
        a.replaceChildren(img);
      };
      if (conta.dataset.email === user.email) return foto(); // não apaga o cargo já preenchido
      conta.dataset.email = user.email;
      conta.title = user.email;
      conta.innerHTML = `<span class="header-avatar" aria-hidden="true"></span><span class="header-conta-txt"><b></b><small id="conta-cargo"></small></span>`;
      conta.querySelector(".header-avatar").textContent = (user.name || user.email).charAt(0).toUpperCase();
      conta.querySelector("b").textContent = user.name || user.email;
      conta.querySelector("small").textContent = user.email;
      foto();
    } else {
      delete conta.dataset.email;
      conta.title = "";
      conta.innerHTML = `<button type="button" class="header-auth-btn">Abrir no Teams</button>`;
      conta.firstElementChild.onclick = () => abrirTeams();
    }
  };

  render(getAuthState());
  onAuth(render);
}
