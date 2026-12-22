// Configuração única do hub (lida por header.js, drawer.js, teams-tab.js e capi-install.js).
export const CONFIG = {
  // Extensão Capi: instalação manual pelo GitHub. A versão publicada é a do manifest.json da branch main.
  CAPI: {
    REPO: 'https://github.com/xfrostmourne26-max/capi-delta',
    ZIP: 'https://github.com/xfrostmourne26-max/capi-delta/archive/refs/heads/main.zip',
    MANIFEST: 'https://raw.githubusercontent.com/xfrostmourne26-max/capi-delta/main/manifest.json'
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
