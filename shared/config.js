// Configuração única do hub (lida por header.js, teams-auth.js e capi-install.js).
export const CONFIG = {
  // Teams web: usado quando é preciso abrir uma aba para o login.
  TEAMS_URL: 'https://teams.cloud.microsoft/',
  // Endpoint que troca o token da Microsoft por um JWT do Supabase (api/auth-teams.js).
  // No Live Server (localhost) não existem as funções /api: usa as da Vercel.
  AUTH_ENDPOINT: ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'https://cophub.vercel.app/api/auth-teams'
    : '/api/auth-teams',
  // Extensão Capi: instalação manual pelo GitHub. A versão publicada é a do manifest.json da branch main.
  CAPI: {
    EXTENSION_ID: 'kjedfeekicilimiennackbacephaibbh',
    REPO: 'https://github.com/xfrostmourne26-max/capi-delta',
    ZIP: 'https://github.com/xfrostmourne26-max/capi-delta/archive/refs/heads/main.zip',
    MANIFEST: 'https://raw.githubusercontent.com/xfrostmourne26-max/capi-delta/main/manifest.json'
  }

};
