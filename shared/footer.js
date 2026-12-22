// Rodapé compartilhado — par do header.js. Uso:
//   <div id="app-footer"></div>   (opcional; sem ele o rodapé vai para o fim do <body>)
//   import { mountCophubFooter } from "/shared/footer.js";
//   mountCophubFooter();                    // completo: créditos + links
//   mountCophubFooter({ discreet: true });  // quase imperceptível (página inicial)
import { CONFIG } from './config.js';
import { ROTAS } from './links.js';

export function mountCophubFooter({ discreet = false } = {}) {
  const host = document.getElementById('app-footer') || document.body.appendChild(document.createElement('div'));
  host.id = 'app-footer';
  host.style.display = 'contents';

  const footer = document.createElement('footer');
  footer.className = `cophub-footer${discreet ? ' is-discreet' : ''}`;

  if (discreet) {
    footer.textContent = `desenvolvido por ${CONFIG.CREDITOS}`;
  } else {
    const inner = document.createElement('div');
    inner.className = 'cophub-footer-inner';

    const credito = document.createElement('span');
    credito.className = 'cophub-footer-credito';
    credito.append('COPHUB · Desenvolvido e gerenciado por ');
    const nome = document.createElement('strong');
    nome.textContent = CONFIG.CREDITOS;
    credito.append(nome);

    const nav = document.createElement('nav');
    nav.className = 'cophub-footer-links';
    nav.setAttribute('aria-label', 'Atalhos do rodapé');
    const aqui = location.pathname.replace(/\/$/, '') || '/';
    ROTAS.forEach((r) => {
      const a = document.createElement('a');
      a.href = r.href;
      a.textContent = r.nome;
      if ((r.href.replace(/\/$/, '') || '/') === aqui) a.setAttribute('aria-current', 'page');
      nav.append(a);
    });

    const ano = document.createElement('span');
    ano.className = 'cophub-footer-ano';
    ano.textContent = `© ${new Date().getFullYear()}`;

    inner.append(credito, nav, ano);
    footer.append(inner);
  }

  host.replaceChildren(footer);
}
