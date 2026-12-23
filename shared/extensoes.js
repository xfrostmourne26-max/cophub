// Aba "Extensões" do menu Funções: download de extensões do Chrome.
const REPO = 'https://github.com/xfrostmourne26-max/uber-planilha-delta';

export const abaExtensoes = {
  id: 'extensoes',
  rotulo: 'Extensões',
  montar(el) {
    const link = (titulo, ajuda, href) => {
      const a = Object.assign(document.createElement('a'), {
        className: 'fn-item', href, target: '_blank', rel: 'noopener', textContent: titulo
      });
      a.style.textDecoration = 'none';
      a.append(Object.assign(document.createElement('small'), { textContent: ajuda }));
      el.append(a);
    };
    link('Baixar Uber Planilha', 'Corridas do Uber Central em CSV (.zip)', `${REPO}/archive/refs/heads/main.zip`);
    link('Ver no GitHub', 'Código e instruções', REPO);
    const passos = document.createElement('ol');
    passos.style.cssText = 'font-size:12px;opacity:.8;margin:8px 0 0;padding:0 10px 0 28px';
    for (const t of [
      'Extraia o .zip.',
      'Abra chrome://extensions e ative o Modo do desenvolvedor.',
      'Clique em "Carregar sem compactação" e escolha a pasta.'
    ]) passos.append(Object.assign(document.createElement('li'), { textContent: t }));
    el.append(passos);
  }
};