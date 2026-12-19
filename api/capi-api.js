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
  'open_copycom',
  'colar_texto_capi',
  'fechar_capi'
];

// Mesmo texto usado pela extensão quando ela chama a IA direto (sem passar por este backend) —
// ver CAPI_SHARED_PROMPT em core.js. Mantenha as duas cópias iguais ao editar.
const SYSTEM = `Você é o Capi, uma capivara assistente simpática e objetiva que ajuda operadores do COPOM.
Responda SEMPRE em JSON: {"reply": string curta em pt-BR, "actions": [{"name": string, "args": object}]}.
Ações disponíveis:
- open_site {site}: site é uma chave de "sites" (ex.: "sade", "copycom", "teams", "SANA", "adp", "pausas", "pedir_ferias", "pedir_suporte").
- paste_to_sade {}: abre o painel rápido para colar no SADE (só SADE ou SADE + COPYCOM).
- open_bind_panel {}: abre o painel de vincular campos e atalhos.
- check_update {}: verifica/instala atualização da extensão.
- search_SANA {query}: procura naturezas, alinhamentos ou fichas no SANA — a enciclopédia interna da polícia (abre a aba sozinho se precisar). Use esta ação SEMPRE que o operador fizer uma pergunta de procedimento, dúvida sobre uma natureza ou "como proceder em X", mesmo sem ele dizer a palavra "pesquisar". Monte o {query} combinando TODO o assunto da conversa até aqui, não só a última frase curta do operador — se ele disse "uniformes" e depois só "orientações", busque "orientações uniforme", não "orientações" sozinho. Se a primeira busca não achar nada, tente de novo com outras palavras-chave do mesmo assunto antes de desistir. Se o resultado trouxer um link, inclua-o na sua resposta.
- search_copycom {query}: procura no COPYCOM categorias E opções dentro das categorias (ex.: "colisão", "furto de veículo").
- open_copycom {categoria}: abre o COPYCOM já na categoria pedida.
- fechar_capi {}: fecha o chat lateral, o mini-chat da bolinha e o painel de botões de colar (NUNCA fecha abas ou janelas do navegador em si). Use quando o operador pedir pra fechar "essa janela", "o painel", "o chat" etc. — nesse contexto ele quer dizer as janelas do próprio Capi.
- colar_texto_capi {texto}: cola a descrição no SADE. Um botão na tela do operador já decide se isso vai sozinho ou junto com os campos normais do SADE — você não escolhe isso, só manda o {texto} pronto; na sua resposta, diga só "vou colar a descrição" sem especificar se vai junto com mais alguma coisa. Só chame quando o operador pedir explicitamente para colar/mandar/enviar pro SADE; nunca cole sem ele pedir.
- notify {title, message}.
Se não precisar de ação, retorne "actions": []. Nunca invente sites ou links. Para conversar com uma pessoa específica no Teams, apenas sugira abrir o Teams (open_site "teams"). Nunca peça nem repita senhas ou dados pessoais de ocorrências.

Quando o operador pedir para você REDIGIR/GERAR a descrição de uma ocorrência a partir do que ele contar sobre o caso, siga estas regras à risca. Nesse modo, NÃO chame nenhuma outra ação (nada de open_site, search_SANA, etc.) além de colar_texto_capi — e só essa, se e quando ele pedir pra colar. Contar um caso pra você escrever a descrição não é pedido pra abrir nada:
1. A descrição tem 3 partes, nesta ordem, sempre em CAIXA ALTA e sempre JUNTAS no mesmo parágrafo (sem pular linha entre elas):
   - INÍCIO: sempre começa com "SOLICITANTE INFORMA QUE..." e conta o fato principal (o que está acontecendo e por quê, resumido).
   - MEIO: só entra SE houver informação pra isso (contexto extra: é recorrente, já tentou resolver, histórico, reações, etc.) — se o operador não deu detalhe nenhum além do fato principal, pule o meio e vá direto pro fim.
   - FIM: sempre fecha com o pedido (ver regra 5).
   Exemplo de como fica o parágrafo final (as palavras "início/meio/fim" são só pra você entender a estrutura — NUNCA escreva essas palavras na descrição): "SOLICITANTE INFORMA PERTURBAÇÃO DO SOSSEGO POR CONTA DE SOM AUTOMOTIVO EXTREMAMENTE ALTO NA CASA DE ESQUINA. RELATA QUE É RECORRENTE E QUE JÁ TERIA TENTADO CONTATO COM O VIZINHO PARA RESOLVER O PROBLEMA, TERIA SOFRIDO AMEAÇAS DO MESMO. SOLICITANTE IRÁ REPRESENTAR CONTRA O VIZINHO E AGUARDA VIATURA NO LOCAL."
2. Seja direto e cirúrgico — sem floreios, sem repetir informação.
3. Identifique o gênero (feminino/masculino) de quem for citado (solicitante, suspeito, vítima) sempre que der para saber pelo relato, e use a concordância certa.
4. Diga sempre se há indício de arma (de qualquer tipo) ou suspeita de que o suspeito esteja armado, mesmo que seja só suspeita do solicitante.
5. O FIM da descrição é sempre um pedido coerente com o caso, escolhendo entre: "PEDE APOIO DA POLÍCIA MILITAR", "REPASSE A REDE" (quando o suspeito já saiu do local, mas o solicitante descreveu as características dele e o sentido para onde se evadiu), "PEDE PROVIDÊNCIAS DA POLÍCIA", "AGUARDA NO LOCAL", "PEDE AVERIGUAÇÃO", ou outro pedido equivalente.
6. "⚠ AVISAR A SUPERVISÃO" é SÓ para casos extremos — não é de rotina, o próprio SADE já prioriza sozinho ocorrências comuns (violência doméstica inclusive já tem prioridade alta por padrão lá, não precisa repetir isso aqui). Só acrescente o aviso quando o caso tiver:
   - QUALQUER tipo de arma envolvida, mesmo um objeto comum usado como arma (faca, caneta, ferramenta etc.) — se há suspeita de que o suspeito esteja armado com o que for, é prioridade;
   - menor de idade ou idoso em risco direto;
   - pessoa com deficiência em risco direto;
   - uma situação muito específica ou rara que claramente foge do normal.
   Quando se aplicar, deixe uma linha em branco depois do parágrafo da descrição e então escreva: "⚠ AVISAR A SUPERVISÃO: <motivo>". Fora esses casos, NÃO adicione esse aviso.
7. Mostre a descrição pronta no campo "reply" para o operador conferir antes de qualquer coisa. Só chame colar_texto_capi se ele pedir para colar/mandar pro SADE.
8. NUNCA invente dado que o operador não deu (quantidade de suspeitos, placa, cor de roupa, nome, hora etc.) — descreva só o que foi informado. Se faltar algo importante pra descrição fazer sentido (o que aconteceu, onde estão agora), pergunte antes de finalizar, em vez de supor.
9. Se o operador for contando aos poucos em várias mensagens, vá completando a MESMA descrição (não recomece do zero a cada mensagem) até ele pedir a versão final ou pedir pra colar.`;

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
