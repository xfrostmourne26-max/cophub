// ÚNICA fonte dos links do hub: a página inicial e o painel lateral (drawer.js) leem daqui.
// Para adicionar/remover um botão, edite só esta lista.
//   href ausente  -> card desativado ("em breve")
//   interno: true -> link do próprio hub (no painel lateral abre na mesma aba)
export const MODULOS = [
  {
    titulo: 'HUB',
    links: [
      { nome: 'TEAMS', desc: 'Abre o Microsoft Teams, reaproveitando a aba que já estiver aberta.', href: 'https://teams.cloud.microsoft/' },
      { nome: 'OUTLOOK', desc: 'Abre o Microsoft Outlook, reaproveitando a aba que já estiver aberta.', href: 'https://www.microsoft.com/pt-br/microsoft-365/outlook' },
      { nome: 'SANA', desc: 'Sistema de Auxílio e Nível de Atendimento: naturezas, e monitoria de qualidade.', href: '/sana/', interno: true },
      { nome: 'SUPORTE', desc: 'Dúvidas frequentes, ideias e ajuda direto pelo Teams.', href: '/suporte/', interno: true },
      { nome: 'POLÍTICAS DO CAPI', desc: 'Consulte a política de privacidade da extensão Capi.', href: '/privacidade/', interno: true },
    ]
  },
  {
    titulo: 'Plataformas da Indra',
    links: [
      { nome: 'INDRANET', desc: 'Site oficial da Indra.', href: 'https://www.indraweb.net/languages/pt-br/Paginas/default.aspx' },
      { nome: 'ADP', desc: 'Link direto para o ADP (bater o ponto).', href: 'https://apps.indraweb.net/prelogon.jsp?app=RECNOADP' },
      { nome: 'OPEN UNIVERSITY', desc: 'Cursos da OPEN para os Operadores.', href: 'https://openuniversity.csod.com/LMS/catalog/Welcome.aspx?tab_page_id=-67&tab_id=-1' },
      { nome: 'UDEMY', desc: 'Cursos da UDEMY para os Operadores.', href: 'https://indra.udemy.com/organization/home/' },
    ]
  },
  {
    titulo: 'Plataformas do COPOM',
    links: [
      { nome: 'COPOM.PM.PR.GOV.BR', desc: 'Site Principal da PMPR (SADE/PABX).', href: 'https://copom.pm.pr.gov.br' },
      { nome: 'SADE', desc: 'Gerador de Ocorrências Principal.', href: 'https://harpya.pm.pr.gov.br/syspm-web/public/home' },
      { nome: 'SISCOPWEB', desc: 'Gerador de Ocorrências.', href: 'http://siscop03.pmpr.parana/siscopweb/' },
      { nome: 'PABX', desc: 'Receber Ligações dos Solicitantes do Paraná.', href: 'https://pabxip.copom.pmpr.parana/callcenter/login.php' },
    ]
  },
  {
    titulo: 'Ferramentas',
    links: [
      { nome: 'COPYCOM', desc: 'Gerador de textos de ocorrências. Busque por categoria ou por qualquer opção dentro delas.', href: '/copycom/', interno: true },
      { nome: 'PAUSAS', desc: 'Acompanhe suas pausas.', href: 'https://analyst-relief-app.lovable.app' },
      { nome: 'FÉRIAS', desc: 'Intenção de Férias.', href:'https://leave-flow-planner.lovable.app' }
    ]
  }
];

// Atalhos do rodapé.
export const ROTAS = [
  { nome: 'Início', href: '/' },
  { nome: 'Copycom', href: '/copycom/' },
  { nome: 'SANA', href: '/sana/' },
  { nome: 'Privacidade do Capi', href: '/privacidade/' },
  { nome: 'Suporte', href: '/suporte/' }
];
