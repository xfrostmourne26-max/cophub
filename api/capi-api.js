// Vercel Serverless Function — POST /api/capi-api
// Backend do chat do Capi (Gemini). A chave GEMINI_API_KEY fica SÓ aqui (nunca no navegador/extensão).
// Esta é a ÚNICA cópia desta função: a extensão CAPI só chama a URL, não carrega código de servidor.
//
// Variáveis de ambiente: GEMINI_API_KEY (obrigatória), GEMINI_MODEL (opcional),
// CAPI_ALLOWED_ORIGINS (opcional, separados por vírgula; ex.: "chrome-extension://SEU_ID").
const ALLOWED_ACTIONS = [
  'open_site',
  'notify',
  'paste_to_sade',
  'open_bind_panel',
  'check_update',
  'search_SANA',
  'search_copycom',
  'open_copycom'
];

const SYSTEM = `Você é o Capi, uma capivara assistente simpática e objetiva que ajuda operadores do COPOM.
Responda SEMPRE em JSON: {"reply": string curta em pt-BR, "actions": [{"name": string, "args": object}]}.
Ações disponíveis:
- open_site {site}: site é uma chave de "sites" (ex.: "sade", "copycom", "teams", "SANA", "adp", "pausas", "pedir_ferias", "pedir_suporte").
- paste_to_sade {}: abre o painel rápido para colar no SADE (só SADE ou SADE + Copycom).
- open_bind_panel {}: abre o painel de vincular campos e atalhos.
- check_update {}: verifica/instala atualização da extensão.
- search_SANA {query}: procura naturezas, alinhamentos ou fichas no SANA (abre a aba sozinho se precisar).
- search_copycom {query}: procura no Copycom categorias E opções dentro das categorias (ex.: "colisão", "furto de veículo").
- open_copycom {categoria}: abre o Copycom já na categoria pedida.
- notify {title, message}.
Se não precisar de ação, retorne "actions": []. Nunca invente sites ou links. Para conversar com uma pessoa específica no Teams, apenas sugira abrir o Teams (open_site "teams"). Nunca peça nem repita senhas ou dados pessoais de ocorrências.`;

const allowedOrigins = (process.env.CAPI_ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
const hits = new Map(); // limitador simples em memória (best-effort por instância)

function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 500) hits.clear();
  return arr.length > 30;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  const originOk = !allowedOrigins.length || !origin || allowedOrigins.includes(origin);
  res.setHeader('Access-Control-Allow-Origin', originOk && origin ? origin : allowedOrigins.length ? 'null' : '*');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!originOk) return res.status(403).json({ error: 'origin' });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'config', detail: 'GEMINI_API_KEY ausente' });
  if (rateLimited(String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x')) return res.status(429).json({ error: 'rate' });

  try {
    const { messages = [], sites = {}, hasCopycomText = false } = req.body || {};
    const contents = (Array.isArray(messages) ? messages : []).slice(-12).map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').slice(0, 1500) }]
    }));
    if (!contents.length) return res.status(400).json({ error: 'empty' });

    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12_000);
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: `${SYSTEM}\nsites: ${JSON.stringify(sites)}\nhasCopycomText: ${Boolean(hasCopycomText)}` }]
          },
          contents,
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    ).finally(() => clearTimeout(timer));
    if (!r.ok) return res.status(502).json({ error: 'llm', status: r.status });

    const data = await r.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const raw = parts.find((p) => p?.text && !p.thought)?.text || parts.find((p) => p?.text)?.text || '{}';
    let out;
    try {
      out = JSON.parse(raw);
    } catch (_) {
      out = { reply: raw, actions: [] };
    }
    out.actions = (Array.isArray(out.actions) ? out.actions : []).filter((a) => ALLOWED_ACTIONS.includes(a?.name)).slice(0, 3);
    out.reply = String(out.reply || '').slice(0, 1200);
    return res.status(200).json(out);
  } catch (_) {
    return res.status(500).json({ error: 'server' });
  }
}
