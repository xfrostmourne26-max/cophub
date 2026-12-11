// Configuração única do hub (lida por header.js, teams-auth.js e capi-install.js).
export const CONFIG = {
  // Deep link da aba do Teams (Teams → seu app → "Copiar link"). Troque SEU_APP_ID / SEU_ENTITY_ID.
  TEAMS_TAB_URL: 'https://teams.microsoft.com/l/entity/SEU_APP_ID/SEU_ENTITY_ID',
  // Endpoint que troca o token do Teams por um JWT do Supabase (api/auth-teams.js).
  AUTH_ENDPOINT: '/api/auth-teams',
  // Extensão Capi (ID fixo da loja) — usado pelo botão "Instalar/Atualizar o Capi".
  CAPI: {
    EXTENSION_ID: 'kjedfeekicilimiennackbacephaibbh',
    CHROME_STORE: 'https://chromewebstore.google.com/detail/capidelta/kjedfeekicilimiennackbacephaibbh',
    EDGE_STORE: 'https://microsoftedge.microsoft.com/addons/detail/capidelta/kjedfeekicilimiennackbacephaibbh',
    GITHUB_FALLBACK: 'https://github.com/xfrostmourne26-max/capi-delta/releases/latest'
  }
};
