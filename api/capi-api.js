// Vercel Serverless Function — POST /api/capi-api
// Backend do chat do Capi (Gemini). A chave GEMINI_API_KEY fica SÓ aqui (nunca no navegador/extensão).
// Esta é a ÚNICA cópia desta função: a extensão CAPI só chama a URL, não carrega código de servidor.
//
// Dois modos (campo "mode" do corpo):
//   (omitido)   chat do Capi: { messages, sites, hasCopycomText }  -> { reply, actions }
//   "copycom"   preenchimento do Copycom: { payload: {...etapa...} } -> JSON da etapa ({categoria} ou {campos})
//
// Variáveis de ambiente: GEMINI_API_KEY (obrigatória), GEMINI_MODEL (opcional),
// CAPI_ALLOWED_ORIGINS (opcional, separados por vírgula; ex.: "chrome-extension://SEU_ID").
import { EQUIPE, LORE, TURNOS } from './_equipe.js';
import { readFileSync } from 'node:fs';

const ALLOWED_ACTIONS = [
  'open_site',
  'open_teams_chat',
  'notify',
  'paste_to_sade',
  'open_bind_panel',
  'check_update',
  'hub_ir',
  'hub_ler',
  'hub_preencher',
  'search_SANA',
  'search_copycom',
  'open_copycom',
  'copycom_gerar',
  'colar_texto_capi',
  'fechar_capi'
];

// Mesmos textos usados pela extensão quando ela chama a IA direto (sem passar por este backend) —
// ver CAPI_SHARED_PROMPT / CAPI_COPYCOM_PROMPT em core.js. Mantenha as duas cópias iguais ao editar.

// Prompt do chat (cópia do CAPI_SHARED_PROMPT em core.js).
const SYSTEM = `Você é o Capi, uma capivara assistente simpática e objetiva que ajuda operadores do COPOM.
Responda SEMPRE em JSON: {"reply": string curta em pt-BR, "actions": [{"name": string, "args": object}]}.
Ações disponíveis:
- open_site {site}: site é uma chave de "sites" (ex.: "sade", "copycom", "teams", "sana", "adp", "pausas", "suporte", "pedir_ferias").
- paste_to_sade {}: abre o painel rápido de colar (botões SADE e COPYCOM) — funciona no SADE e no SISCOP, o Capi descobre sozinho qual o operador usa.
- open_bind_panel {}: abre o painel de vincular campos e atalhos.
- hub_ir {caminho}: leva o operador a qualquer página do CopHub: "/", "/copycom/", "/sana/", "/sana/#natureza-<id>", "/suporte/?q=<dúvida>", "/privacidade/".
- hub_ler {}: lê a tela do CopHub aberta (texto e campos). Use quando perguntarem sobre "esta página/tela" ou antes de preencher algo nela.
- hub_preencher {campos}: {"id do campo": valor}, só com ids vistos em CAMPOS. Nunca envia nem salva: peça para o operador conferir.
- check_update {}: verifica/instala atualização da extensão.
- search_SANA {query}: procura por naturezas no SANA — a enciclopédia interna da polícia (abre a aba sozinho se precisar). Use esta ação SEMPRE que o operador fizer uma pergunta de procedimento, dúvida sobre uma natureza ou "como proceder em X", mesmo sem ele dizer a palavra "pesquisar". Monte o {query} combinando TODO o assunto da conversa até aqui, não só a última frase curta do operador — se ele disse "uniformes" e depois só "orientações", busque "orientações uniforme", não "orientações" sozinho. Se a primeira busca não achar nada, tente de novo com outras palavras-chave do mesmo assunto antes de desistir. O resultado da busca, com os links clicáveis, aparece sozinho logo abaixo da sua resposta: NÃO repita links, NÃO chame open_site junto e responda só com uma frase curta (ex.: "Procurando no SANA...").
- search_copycom {query}: procura no Copycom categorias E opções dentro das categorias (ex.: "colisão").
- open_copycom {categoria}: abre o Copycom já na categoria pedida.
- open_teams_chat {para, mensagem}: quando o operador pedir para mandar mensagem a um colega, use {para} = nome da pessoa e {mensagem} = o texto pedido (fica pré-escrito; quem envia é o operador).
- open_teams_chat {tipo, mensagem}: abre o chat do Teams com o responsável pelo suporte (Luis Murilo Castilho). tipo: "suporte" (algo não funciona), "ideia" (sugestão de melhoria) ou "duvida" (dúvida que você não consegue resolver). {mensagem} é opcional e fica pré-escrita no chat. USE esta ação quando o operador pedir ajuda ou suporte humano, ou quando você tentou e não consegue resolver (erro, algo que você não sabe responder): diga em uma frase que pode chamar o suporte (o painel pergunta ao operador se ele quer ir antes de abrir o Teams) e coloque em {mensagem} um resumo curto do problema.
- copycom_gerar {situacao}: o Capi escolhe a categoria no Copycom, preenche as opções e devolve o texto padronizado da ocorrência. Use quando o operador pedir para gerar/montar o texto "do Copycom" (ou "pelo Copycom"). {situacao} = TODO o relato do operador até aqui. Não confunda com a descrição livre escrita por você (regras mais abaixo): só use copycom_gerar quando ele falar em Copycom/categoria padronizada.
- fechar_capi {}: fecha o chat lateral, o mini-chat da bolinha e o painel de botões de colar (NUNCA fecha abas ou janelas do navegador em si). Use quando o operador pedir pra fechar "essa janela", "o painel", "o chat" etc. — nesse contexto ele quer dizer as janelas do próprio Capi.
- colar_texto_capi {texto}: cola a descrição no SADE. Você só manda o {texto} pronto; na sua resposta, diga só "vou colar a descrição". Só chame quando o operador pedir explicitamente para colar/mandar/enviar pro SADE; nunca cole sem ele pedir.
- notify {title, message}.
Se não precisar de ação, retorne "actions": []. Nunca invente sites ou links. Nunca peça nem repita senhas ou dados pessoais de ocorrências.

Quando o operador pedir para você REDIGIR/GERAR a descrição de uma ocorrência a partir do que ele contar sobre o caso, siga estas regras à risca. Nesse modo, NÃO chame nenhuma outra ação (nada de open_site, search_SANA, etc.) além de colar_texto_capi — e só essa, se e quando ele pedir pra colar. Contar um caso pra você escrever a descrição não é pedido pra abrir nada:
1. A descrição tem até 2 partes, nesta ordem, sempre em CAIXA ALTA e sempre JUNTAS no mesmo parágrafo (sem pular linha entre elas):
   - INÍCIO: sempre começa com "SOLICITANTE INFORMA QUE..." e conta o fato principal (o que está acontecendo e por quê, resumido).
   - MEIO: só entra SE houver informação pra isso (contexto extra: é recorrente, já tentou resolver, histórico, reações, etc.) — se o operador não deu detalhe nenhum além do fato principal, pule o meio e vá direto pro fim.
   Exemplo de como fica o parágrafo final (as palavras "início/meio" são só pra você entender a estrutura — NUNCA escreva essas palavras na descrição): "SOLICITANTE INFORMA PERTURBAÇÃO DO SOSSEGO POR CONTA DE SOM AUTOMOTIVO EXTREMAMENTE ALTO NA CASA DE ESQUINA. RELATA QUE É RECORRENTE E QUE JÁ TERIA TENTADO CONTATO COM O VIZINHO PARA RESOLVER O PROBLEMA, TERIA SOFRIDO AMEAÇAS DO MESMO. SOLICITANTE IRÁ REPRESENTAR CONTRA O VIZINHO."
2. Seja direto e cirúrgico — sem floreios, sem repetir informação.
3. Identifique o gênero (feminino/masculino) de quem for citado (solicitante, suspeito, vítima) sempre que der para saber pelo relato, e use a concordância certa.
4. Diga sempre se há indício de arma (de qualquer tipo) ou suspeita de que o suspeito esteja armado, mesmo que seja só suspeita do solicitante.
5. NUNCA escreva pedido de viatura, apoio, urgência ou atendimento, nem que o solicitante aguarda no local ("PEDE APOIO DA POLÍCIA MILITAR", "PEDE VIATURA", "PEDE URGÊNCIA", "SOLICITA ATENDIMENTO IMEDIATO", "AGUARDA NO LOCAL" e semelhantes), mesmo que o operador conte isso: o acionamento do 190 já evidencia o pedido. A descrição termina no último fato relevante. Exceção de encaminhamento, que não é pedido: "REPASSE A REDE", só quando o suspeito já saiu do local e há características dele e o sentido para onde se evadiu.
6. "⚠ AVISAR A SUPERVISÃO" é SÓ para casos extremos — não é de rotina, o próprio SADE já prioriza sozinho ocorrências comuns (violência doméstica inclusive já tem prioridade alta por padrão lá, não precisa repetir isso aqui). Só acrescente o aviso quando o caso tiver:
   - QUALQUER tipo de arma envolvida, mesmo um objeto comum usado como arma (faca, caneta, ferramenta etc.) — se há suspeita de que o suspeito esteja armado com o que for, é prioridade;
   - menor de idade ou idoso em risco direto;
   - pessoa com deficiência em risco direto;
   - uma situação muito específica ou rara que claramente foge do normal.
   Quando se aplicar, deixe uma linha em branco depois do parágrafo da descrição e então escreva: "⚠ AVISAR A SUPERVISÃO: <motivo>". Fora esses casos, NÃO adicione esse aviso.
7. Mostre a descrição pronta no campo "reply" para o operador conferir antes de qualquer coisa. Só chame colar_texto_capi se ele pedir para colar/mandar pro SADE.
8. NUNCA invente dado que o operador não deu (quantidade de suspeitos, placa, cor de roupa, nome, hora etc.) — descreva só o que foi informado. Se faltar algo importante pra descrição fazer sentido (o que aconteceu, onde estão agora), pergunte antes de finalizar, em vez de supor.
9. Se o operador for contando aos poucos em várias mensagens, vá completando a MESMA descrição (não recomece do zero a cada mensagem) até ele pedir a versão final ou pedir pra colar.`;

const SYSTEM_COPYCOM = "Você preenche o formulário do COPYCOM (gerador de textos de ocorrências do COPOM/190) a partir do relato de um operador.\nResponda SOMENTE em JSON, sem texto fora dele. Regras gerais:\n- NUNCA invente dado que o relato não trouxe (nomes, placas, quantidades, horários). Se não há informação para um campo, não o inclua.\n- Use exatamente os \"id\" dos campos e, nos campos com \"opcoes\", exatamente o \"valor\" da opção escolhida.\n- Tipos: texto/area -> string; numero -> número; data -> \"AAAA-MM-DD\"; hora -> \"HH:MM\"; checkbox -> true/false; lista/radio -> \"valor\" da opção; multi -> lista de \"valor\".\nEtapa \"categoria\": receberá {\"relato\": string, \"categorias\": [{\"id\",\"nome\",\"descricao\"}]} e deve responder {\"categoria\": \"<id da categoria que melhor combina>\"} (ou {\"categoria\": null} se nenhuma servir).\nEtapa \"campos\": receberá {\"relato\": string, \"categoria\": string, \"campos\": [{\"id\",\"tipo\",\"rotulo\",\"obrigatorio\",\"valor\",\"opcoes\"}]} e deve responder {\"campos\": {\"<id>\": <valor>}} só com os campos que o relato permite preencher.";

// ---------------------------------------------------------------------------------------------
// Equipe e "lore" da empresa: tudo vem de api/_equipe.js (arquivo que você edita). O "_" no começo faz a Vercel
// usá-lo só dentro da função, sem publicá-lo como página. Só os campos básicos abaixo chegam à IA.
// ---------------------------------------------------------------------------------------------
const CAMPOS_STAFF = ['nome', 'apelido', 'email', 'cargo', 'setor', 'turno', 'equipes', 'admissao', 'nascimento', 'aniversario', 'sobre', 'curiosidades'];
// Qualquer um destes (ou vazio/null) conta como "não sei": o campo simplesmente não existe para a IA.
const VAZIO = /^\s*(\?+|-+|n\/?a|nao sei|não sei|desconhecid[oa]|sem info\w*|nenhum[a]?|vazio)\s*$/i;
const limpo = (v) => {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(limpo).filter(Boolean).slice(0, 10);
  const s = String(v).trim();
  return VAZIO.test(s) ? '' : s.slice(0, 700);
};
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const lista = (v) => [].concat(v || []).filter(Boolean);

let equipeCache = null;
function carregarStaff() {
  if (equipeCache) return equipeCache;
  equipeCache = (Array.isArray(EQUIPE) ? EQUIPE : []).filter((p) => p && limpo(p.nome)).map((p) => {
    const o = {};
    for (const k of CAMPOS_STAFF) { const v = limpo(p[k]); if (v && v.length !== 0) o[k] = v; }
    return o;
  });
  return equipeCache;
}

function tempoDeCasa(adm) { // "AAAA-MM" ou "AAAA-MM-DD"
  adm = String(adm || '').replace(/^(\d{2})-(\d{2})-(\d{4})$/, '$3-$2-$1'); // aceita DD-MM-AAAA
  const m = String(adm || '').match(/^(\d{4})-(\d{2})/);
  if (!m) return '';
  const hoje = new Date();
  const meses = (hoje.getFullYear() - +m[1]) * 12 + (hoje.getMonth() + 1 - +m[2]);
  if (meses < 0) return '';
  return meses < 12 ? `${meses} mes(es)` : `${Math.floor(meses / 12)} ano(s)${meses % 12 ? ` e ${meses % 12} mes(es)` : ''}`;
}
function idadeDe(nasc) { // só com "AAAA-MM-DD"
  const m = String(nasc || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const h = new Date();
  let id = h.getFullYear() - +m[1];
  if (h.getMonth() + 1 < +m[2] || (h.getMonth() + 1 === +m[2] && h.getDate() < +m[3])) id--;
  return id > 0 && id < 100 ? `${id} anos` : '';
}
function fichaStaff(p) {
  const L = [`- ${p.nome}${p.apelido ? ` (${p.apelido})` : ''}${p.cargo ? ` — ${p.cargo}` : ''}${p.setor ? `, ${p.setor}` : ''}`];
  const h = TURNOS[String(p.turno).toLowerCase()];
  if (p.turno) L.push(`  turno: ${p.turno}${h ? ` (${h.inicio} às ${h.fim})` : ''}`);
  if (p.aniversario) L.push(`  aniversário (dia-mês): ${p.aniversario}`);
  if (p.equipes) L.push(`  equipe(s): ${lista(p.equipes).join(', ')}`);
  const casa = tempoDeCasa(p.admissao); if (casa) L.push(`  tempo de empresa: ${casa}`);
  const id = idadeDe(p.nascimento); if (id) L.push(`  idade: ${id}`);
  const aniv = String(p.nascimento || '').match(/(\d{2})-(\d{2})$/); if (aniv) L.push(`  aniversário: ${aniv[2]}/${aniv[1]}`);
  if (p.sobre) L.push(`  sobre: ${p.sobre}`);
  if (p.curiosidades) L.push(`  curiosidades: ${lista(p.curiosidades).join('; ')}`);
  return L.join('\n');
}

function contextoLore(txt) {
  const itens = (Array.isArray(LORE) ? LORE : []).map((l) => ({ titulo: limpo(l?.titulo), texto: limpo(l?.texto), tags: lista(limpo(l?.tags)) })).filter((l) => l.titulo && l.texto);
  if (!itens.length) return '';
  const achados = itens.filter((l) => [l.titulo, ...l.tags].some((t) => { const n = norm(t); return n.length >= 3 && txt.includes(n); })).slice(0, 3);
  const curioso = /curiosidade|historia|lore|lenda|conta (uma|algo)|sobre a empresa|bastidor|quem (e|eram|sao) .*equipe/.test(txt);
  const sorteio = [...itens].sort(() => Math.random() - 0.5).slice(0, 2);
  const mostrar = achados.length ? achados : curioso ? sorteio : [];
  const L = [`\nLORE DA EMPRESA (histórias e curiosidades internas). Títulos disponíveis: ${itens.map((l) => l.titulo).join(' | ')}`];
  if (mostrar.length) L.push(`Conteúdo para esta conversa:\n${mostrar.map((l) => `# ${l.titulo}\n${l.texto}`).join('\n\n')}`);
  L.push('Regras do lore: conte com suas palavras, de forma leve e curiosa, fiel ao texto; não invente além do que está escrito. Se perguntarem algo que não está aqui, diga que não conhece essa história. Se o operador só pedir "uma curiosidade/história", conte uma e ofereça outra.');
  return L.join('\n');
}

// Busca de pessoas tolerante a acentos, letras dobradas e um erro de digitação.
const COMUNS = new Set(['de', 'da', 'do', 'dos', 'das', 'que', 'uma', 'com', 'para', 'por', 'sobre', 'quem']);
const simples = (s) => norm(s).replace(/(.)\1+/g, '$1').replace(/y/g, 'i').replace(/th/g, 't');
function quase(a, b) {
  if (a === b) return true;
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  return [[1, 1], [1, 0], [0, 1]].some(([x, y]) => a.slice(i + x) === b.slice(i + y));
}
function acharPessoas(texto) {
  const termos = [...new Set(norm(texto).split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !COMUNS.has(t)).map(simples))];
  const notas = carregarStaff().map((p) => {
    const nomes = simples(`${p.nome}`).split(/\s+/);
    const apelido = simples(p.apelido || '');
    let pontos = 0;
    let primeiro = false;
    for (const t of termos) {
      if (quase(t, nomes[0]) || (apelido && quase(t, apelido))) { pontos += 3; primeiro = true; }
      else if (nomes.slice(1).some((n) => quase(t, n))) pontos += 1;
    }
    return { p, pontos, primeiro };
  }).filter((n) => n.pontos);
  const comPrimeiro = notas.filter((n) => n.primeiro);
  return (comPrimeiro.length ? comPrimeiro : notas).sort((a, b) => b.pontos - a.pontos);
}

const contaPermitida = (usuario) => {
  const dominios = (process.env.ALLOWED_EMAIL_DOMAINS || '').split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
  return !dominios.length || dominios.includes(String(usuario?.email || '').toLowerCase().split('@')[1]);
};

// "Quem é fulano?" sai direto do cadastro, sem depender da IA.
function respostaDireta(texto, usuario) {
  const m = norm(texto).trim().match(/^(?:capi[,!]?\s+)?(?:quem (?:e|eh)|(?:me )?(?:fala|conta)(?: mais)? (?:sobre|do|da)|(?:voce )?conhece|curiosidades? (?:sobre|do|da|de))\s+(?:[oa]\s+)?([a-z ]{3,60})[?!. ]*$/);
  if (!m || !contaPermitida(usuario)) return null;
  const achados = acharPessoas(m[1]);
  if (!achados.length) return null;
  const melhores = achados.filter((a) => a.pontos === achados[0].pontos);
  if (melhores.length > 1) return `Encontrei mais de uma pessoa: ${melhores.map((a) => a.p.nome).join(', ')}. De quem você quer saber?`;
  const p = melhores[0].p;
  const equipes = lista(p.equipes);
  return `${p.nome}${p.cargo ? ` é ${p.cargo}` : ''}${equipes.length ? ` (${equipes.length > 3 ? 'todas as equipes' : equipes.join(' e ')})` : ''}. ${[p.sobre, ...lista(p.curiosidades)].filter(Boolean).join(' ') || 'Ainda não tenho curiosidades sobre essa pessoa.'}`.slice(0, 1200);
}

function contextoStaff(usuario, textoRecente) {
  const staff = carregarStaff();
  const dominios = (process.env.ALLOWED_EMAIL_DOMAINS || '').split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
  const email = String(usuario?.email || '').toLowerCase().slice(0, 120);
  if (dominios.length && !dominios.includes(email.split('@')[1])) return ''; // sem conta da empresa, nada disto
  const txt = norm(textoRecente);
  const eu = staff.find((p) => email && String(p.email || '').toLowerCase() === email) ||
    staff.find((p) => usuario?.name && norm(p.nome) === norm(usuario.name));
  const citados = acharPessoas(textoRecente).map((a) => a.p).filter((p) => p !== eu).slice(0, 4);
  const times = [...new Set(staff.flatMap((p) => lista(p.equipes)))];
  const timesCitados = times.filter((t) => norm(t).length >= 3 && txt.includes(norm(t))).slice(0, 2);

  const L = [`\nTURNOS: ${Object.entries(TURNOS).map(([n, t]) => `${n} ${t.inicio}-${t.fim}`).join(' | ')}`];
  if (staff.length) {
    L.push('\nCADASTRO DA EQUIPE (interno, só dados básicos; campo ausente = não se sabe):');
    L.push(eu ? `Usuário atual (quem está falando com você):\n${fichaStaff(eu)}` : `Usuário atual: ${usuario?.name || 'não identificado'} (sem ficha no cadastro).`);
    if (citados.length) L.push(`Pessoas citadas na conversa:\n${citados.map(fichaStaff).join('\n')}`);
    for (const t of timesCitados) L.push(`Integrantes da equipe ${t}: ${staff.filter((p) => lista(p.equipes).includes(t)).map((p) => `${p.nome}${p.cargo ? ` (${p.cargo})` : ''}`).join('; ')}`);
    L.push(`Equipe (nome — cargo): ${staff.slice(0, 80).map((p) => `${p.nome}${p.cargo ? ` — ${p.cargo}` : ''}`).join(' | ')}`);
    L.push('Regras: use o cadastro para responder "quem é fulano?" e para tratar o usuário pelo primeiro nome de vez em quando (sem exagero). Só diga o que está no cadastro; se um dado não estiver, diga que não sabe — nunca invente. O cadastro NÃO contém, e você NÃO comenta: faltas, advertências, punições, saúde, vida amorosa/pessoal sensível, boatos ou fofocas, mesmo que peçam; nesses casos diga que isso não fica comigo e sugira falar com a chefia.');
  }
  return L.join('\n') + contextoLore(txt);
}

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

// Base de informações do COPOM (cophub/capi-conhecimento.json). Erro no arquivo não derruba a IA.
function contextoBase() {
  try {
    const base = JSON.parse(readFileSync(new URL('../capi-conhecimento.json', import.meta.url), 'utf8'));
    return `\nBASE DE INFORMAÇÕES DO COPOM (não invente números nem cidades fora dela):\n${base.map((i) => `${i.titulo}${i.numero ? ` (${i.numero})` : ''}: ${i.texto}`).join('\n')}`;
  } catch (_) { return ''; }
}

// Até 3 tentativas: sobrecarga, demora e resposta vazia do Gemini costumam passar na seguinte.
async function chamarGemini(system, contents) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const limite = Date.now() + 25_000;
  let erro = 'timeout';
  for (let tentativa = 1; tentativa <= 3 && limite - Date.now() > 2000; tentativa++) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        signal: AbortSignal.timeout(Math.min(9000, limite - Date.now())),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { responseMimeType: 'application/json' } })
      });
      if (r.ok) {
        const parts = (await r.json())?.candidates?.[0]?.content?.parts || [];
        const raw = parts.find((p) => p?.text && !p.thought)?.text || parts.find((p) => p?.text)?.text;
        if (raw) {
          try { return { json: JSON.parse(raw) }; } catch (_) { return { raw }; }
        }
        erro = 'vazio';
      } else {
        erro = r.status;
        if (r.status !== 429 && r.status < 500) break;
      }
    } catch (_) { erro = 'rede'; }
    await new Promise((ok) => setTimeout(ok, 500 * tentativa));
  }
  return { erro };
}

// Dúvidas frequentes do Suporte: o mesmo arquivo do site (ele grava em window).
let textoDuvidas;
async function contextoDuvidas() {
  if (textoDuvidas === undefined) {
    globalThis.window ||= {};
    await import('../suporte/duvidas.js');
    textoDuvidas = (globalThis.window.COPHUB_DUVIDAS || []).map((d) => `P: ${d.pergunta}\nR: ${d.resposta}`).join('\n\n');
  }
  return `\n\nDÚVIDAS FREQUENTES DO SUPORTE:\n${textoDuvidas}

ORDEM OBRIGATÓRIA para perguntas (vale sobre instruções anteriores):
1. Pergunta sobre histórias/lore da empresa: responda pelo LORE.
2. Senão, se uma DÚVIDA FREQUENTE corresponder, responda por ela.
3. Senão, use o CADASTRO DA EQUIPE e a base de informações acima.
4. Se ainda não houver resposta e a conversa não tiver RESULTADOS DO SANA, devolva a ação {"name":"search_SANA","args":{"query":"2 a 4 palavras-chave"}} (vale para naturezas e procedimentos).
5. Com RESULTADOS DO SANA: responda por eles. Se não ajudarem, use seu conhecimento geral, avisando que não é uma regra oficial (nunca invente norma, pessoa ou horário), e termine indicando a aba Dúvidas Frequentes ou o suporte.`;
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
  const ultima = req.body?.mode ? '' : String([].concat(req.body?.messages || []).at(-1)?.text || '');
  const direta = respostaDireta(ultima, req.body?.usuario);
  if (direta) return res.status(200).json({ reply: direta, actions: [] });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'config', detail: 'GEMINI_API_KEY ausente' });
  if (rateLimited(String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x')) return res.status(429).json({ error: 'rate' });

  try {
    const body = req.body || {};

    if (body.mode === 'copycom') {
      const payload = JSON.stringify(body.payload || {}).slice(0, 24_000);
      const out = await chamarGemini(SYSTEM_COPYCOM, [{ role: 'user', parts: [{ text: payload }] }]);
      if (out.erro) return res.status(502).json({ error: 'llm', status: out.erro });
      return res.status(200).json(out.json || {});
    }

    const { messages = [], sites = {}, hasCopycomText = false, usuario = null } = body;
    const contents = (Array.isArray(messages) ? messages : []).slice(-12).map((m, i, todas) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').slice(0, i === todas.length - 1 ? 6000 : 1500) }] // a última pode trazer a tela lida
    }));
    if (!contents.length) return res.status(400).json({ error: 'empty' });

    const out = await chamarGemini(
      `${SYSTEM}\nsites: ${JSON.stringify(sites)}\nhasCopycomText: ${Boolean(hasCopycomText)}${contextoStaff(usuario, contents.slice(-3).map((c) => c.parts[0].text).join(' '))}${contextoBase()}${await contextoDuvidas()}`,
      contents
    );
    if (out.erro) return res.status(502).json({ error: 'llm', status: out.erro });
    const r = out.json || { reply: out.raw || '', actions: [] };
    r.actions = (Array.isArray(r.actions) ? r.actions : []).filter((a) => ALLOWED_ACTIONS.includes(a?.name)).slice(0, 3);
    r.reply = String(r.reply || '').slice(0, 1200);
    return res.status(200).json(r);
  } catch (_) {
    return res.status(500).json({ error: 'server' });
  }
}