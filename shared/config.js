// Configuração única do hub (lida por header.js, drawer.js, teams-tab.js e capi-install.js).
export const CONFIG = {
  // Extensão Capi, publicada na Chrome Web Store (o ID é fixo para todos os usuários).
  CAPI: {
    ID: 'bbhanmbjdldaeikkdgnbhfoflhfpamnb',
    LOJA: 'https://chromewebstore.google.com/detail/capi-delta/bbhanmbjdldaeikkdgnbhfoflhfpamnb'
  },

  // Quem atende "Pedir suporte", "Tenho uma ideia" e "Tenho uma dúvida" (chat no Microsoft Teams).
  SUPORTE: {
    NOME: 'Luis Murilo Castilho',
    EMAIL: 'lcastilhom@minsait.com',
    TEAMS_BASE: 'https://teams.cloud.microsoft'
  },

  // Login pelo Teams (função serverless do hub).
  AUTH_ENDPOINT: '/api/auth-teams',

  // Créditos do rodapé.
  CREDITOS: 'EQUIPE Δ DELTA'
};
