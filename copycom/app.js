/* ==========================================================================
   COPYCOM — motor do gerador. Normalmente você NÃO precisa editar este arquivo:
   categorias, campos e textos ficam em categorias.js.
   Sem banco de dados e sem salvar nada: atualizar a página volta ao início.
   ========================================================================== */
(() => {
'use strict';

const $ = id => document.getElementById(id);
const norm = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const TIPOS = ['texto', 'area', 'numero', 'lista', 'radio', 'checkbox', 'multi', 'data', 'hora'];
const COM_OPCOES = ['lista', 'radio', 'multi'];

let CATS = [];            /* categorias válidas */
let ERROS = [];           /* problemas encontrados em categorias.js */
let catAtual = null;      /* categoria aberta */
let controles = [];       /* um por campo da categoria aberta */
let ordenados = [];       /* controles na ordem de geração */
let sugestoes = [], ativo = -1;

function el(tag, cls, texto) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/* ===================== 1. CARREGAR E VALIDAR categorias.js ===================== */
/* "natureza" / "naturezas": texto, { nome, codigo } ou lista deles  ->  [{ nome, codigo }] */
function natNorm(x) {
  if (!x || typeof x !== 'object') return [];
  const bruto = [].concat(x.naturezas ?? [], x.natureza ?? []);
  return bruto.filter(Boolean)
    .map(n => (typeof n === 'object') ? { nome: String(n.nome ?? ''), codigo: n.codigo ? String(n.codigo) : '' } : { nome: String(n), codigo: '' })
    .filter(n => n.nome);
}

function opcaoNorm(o) {
  if (typeof o === 'object' && o) {
    return {
      valor: String(o.valor ?? o.rotulo ?? ''), rotulo: String(o.rotulo ?? o.valor ?? ''), texto: o.texto,
      palavrasChave: Array.isArray(o.palavrasChave) ? o.palavrasChave : [],
      aviso: o.aviso ? String(o.aviso) : '',               /* mostra o aviso e CONTINUA gerando o texto */
      orientacao: o.orientacao ? String(o.orientacao) : '', /* mostra o aviso e NÃO gera ocorrência */
      bloqueia: o.bloqueia === true,
      naturezas: natNorm(o),
      pontoAntes: typeof o.pontoAntes === 'boolean' ? o.pontoAntes : undefined
    };
  }
  return { valor: String(o), rotulo: String(o), texto: undefined, palavrasChave: [], aviso: '', orientacao: '', bloqueia: false, naturezas: [], pontoAntes: undefined };
}

/* Índice de tudo o que existe DENTRO de uma categoria: opções (lista/radio/multi) e rótulos/dicas dos campos. */
function indexarItens(c) {
  const itens = [];
  c.campos.forEach(f => {
    const base = { campoId: f.id, campoRotulo: f.rotulo || f.id, grupo: f.grupo || '' };
    if (COM_OPCOES.includes(f.tipo)) {
      f.opcoes.forEach(o => {
        const op = opcaoNorm(o);
        itens.push({ ...base, valor: op.valor, rotulo: op.rotulo, campo: false, _n: norm([op.rotulo, op.valor, op.texto, op.palavrasChave.join(' '), op.naturezas.map(n => n.nome).join(' ')].join(' ')), _nr: norm(op.rotulo) });
      });
    } else {
      itens.push({ ...base, valor: null, rotulo: f.rotulo || f.id, campo: true, _n: norm([f.rotulo, f.ajuda, f.placeholder, f.grupo].join(' ')), _nr: norm(f.rotulo) });
    }
  });
  return itens;
}

function carregarCategorias() {
  const brutas = Array.isArray(window.COPYCOM_CATEGORIAS) ? window.COPYCOM_CATEGORIAS : [];
  const ids = new Set();
  brutas.forEach((c, i) => {
    const probs = [];
    if (!c || typeof c !== 'object') { ERROS.push(`Categoria #${i + 1}: formato inválido.`); return; }
    if (!c.id) probs.push('falta "id"'); else if (ids.has(c.id)) probs.push('"id" repetido');
    if (!c.nome) probs.push('falta "nome"');
    if (!Array.isArray(c.campos)) probs.push('"campos" deve ser uma lista (pode ser [] quando a categoria só tem "orientacao")');
    else if (!c.campos.length && !c.orientacao) probs.push('"campos" vazio e sem "orientacao"');
    else {
      const fids = new Set();
      c.campos.forEach((f, j) => {
        const r = `campo ${j + 1}${f && f.id ? ` (${f.id})` : ''}`;
        if (!f || !f.id) probs.push(`${r}: falta "id"`);
        else if (fids.has(f.id)) probs.push(`${r}: "id" repetido`);
        else fids.add(f.id);
        if (!f || !TIPOS.includes(f.tipo)) probs.push(`${r}: tipo "${f && f.tipo}" inválido`);
        else if (COM_OPCOES.includes(f.tipo) && !(Array.isArray(f.opcoes) && f.opcoes.length)) probs.push(`${r}: faltam "opcoes"`);
        else if (COM_OPCOES.includes(f.tipo)) {
          const vs = f.opcoes.map(o => opcaoNorm(o).valor);
          const dup = vs.find((v, k) => vs.indexOf(v) !== k);
          if (dup) probs.push(`${r}: opção repetida "${dup}"`);
        }
        if (f && f.mostrarSe && !c.campos.some(x => x.id === f.mostrarSe.campo)) probs.push(`${r}: mostrarSe aponta para campo inexistente`);
      });
    }
    if (probs.length) { ERROS.push(`Categoria "${c.nome || c.id || '#' + (i + 1)}": ${probs.join('; ')}.`); return; }
    ids.add(c.id);
    CATS.push({
      ...c,
      naturezas: natNorm(c),
      campos: c.campos.map(f => ({ ...f, naturezas: natNorm(f), opcoes: COM_OPCOES.includes(f.tipo) ? f.opcoes.map(opcaoNorm) : undefined })),
      _nome: norm(c.nome),
      _chaves: (c.palavrasChave || []).map(norm),
      _busca: norm([c.nome, c.descricao, ...(c.palavrasChave || [])].join(' ')),
      _itens: indexarItens(c)
    });
  });
  ERROS.forEach(e => console.warn('[copycom]', e));
}

/* ===================== 1b. GRADE DE CATEGORIAS (tela inicial) ===================== */
/* Ícone: use  icone: 'fa-hand-fist'  na categoria; sem isso, procura uma palavra no "id". */
const ICONES = [['acidente', 'fa-car-burst'], ['sossego', 'fa-volume-high'], ['lesao', 'fa-hand-fist'], ['ameaca', 'fa-triangle-exclamation'],
  ['vias-de-fato', 'fa-hand'], ['desaparec', 'fa-person-circle-question'], ['apoio', 'fa-handshake-angle'], ['animal-solto', 'fa-horse'],
  ['maus-tratos', 'fa-paw'], ['furto', 'fa-mask'], ['obsceno', 'fa-eye-slash'], ['abandono', 'fa-baby'], ['disparo', 'fa-gun'],
  ['suspeit', 'fa-user-secret'], ['droga', 'fa-pills']];

function iconeDe(c) {
  if (c.icone && /^fa-[a-z0-9-]+$/.test(c.icone)) return c.icone;
  const hit = ICONES.find(([k]) => c.id.includes(k));
  return hit ? hit[1] : (c.campos.length ? 'fa-file-pen' : 'fa-circle-info');
}

const matiz = i => (i * 47) % 360;   /* cada categoria ganha uma cor própria, só para facilitar a leitura */

function renderGradeCategorias() {
  const box = $('grade-categorias'); box.replaceChildren();
  CATS.forEach((c, i) => {
    const b = el('button', 'cat-card'); b.type = 'button'; b.dataset.id = c.id;
    b.style.setProperty('--h', matiz(i)); b.style.setProperty('--i', i);
    const ic = el('span', 'cat-icone'); ic.append(el('i', 'fa-solid ' + iconeDe(c)));
    const tx = el('span', 'cat-texto'); tx.append(el('b', '', c.nome));
    if (c.descricao) tx.append(el('small', '', c.descricao));
    b.append(ic, tx, el('span', 'cat-meta', c.campos.length ? `${c.campos.length} campos` : 'Só orientação'));
    b.addEventListener('click', () => abrirCategoria(c));
    box.append(b);
  });
  $('secao-categorias').classList.toggle('hidden', !CATS.length);
}

/* Enquanto digita, as categorias que não casam ficam apagadas na grade. */
function filtrarGrade(ids) {
  document.querySelectorAll('.cat-card').forEach(b => b.classList.toggle('apagado', !!ids && !ids.has(b.dataset.id)));
}

/* ===================== 2. BUSCA / SUGESTÕES ===================== */
/* Procura por nome, palavras-chave, descrição E por qualquer opção/campo dentro de cada categoria.
   Devolve TODAS as categorias que casam, cada uma com os trechos encontrados (hits). */
function buscar(q) {
  const t = norm(q); if (!t) return [];
  const termos = t.split(/\s+/).filter(Boolean);
  const out = [];
  CATS.forEach(c => {
    let s = 0, via = 'categoria';
    if (c._nome.startsWith(t)) s = 100;
    else if (c._nome.split(/\s+/).some(w => w.startsWith(t))) s = 80;
    else if (c._chaves.some(k => k.startsWith(t))) s = 70;
    else if (termos.every(x => c._busca.includes(x))) s = 50;

    const hits = c._itens.filter(it => termos.every(x => it._n.includes(x)));
    /* opções primeiro, campos depois; as que COMEÇAM com o termo sobem */
    hits.sort((a, b) => (a.campo - b.campo) || ((b._nr.startsWith(t)) - (a._nr.startsWith(t))));
    if (hits.length) {
      const melhor = hits[0].campo ? 25 : (hits[0]._nr.startsWith(t) ? 45 : 40);
      if (!s) { s = melhor; via = 'opcao'; }
      else s += 1;   /* categoria que casa por nome E por conteúdo fica um pouco acima */
    }
    if (s) out.push({ c, s, via, hits: hits.map(({ campoId, campoRotulo, valor, rotulo, campo }) => ({ campoId, campoRotulo, valor, rotulo, campo })) });
  });
  return out.sort((a, b) => b.s - a.s || a.c.nome.localeCompare(b.c.nome, 'pt-BR')).slice(0, 60);
}

/* Só pré-marca uma opção quando a busca aponta para UMA opção só (senão fica ambíguo). */
function hitUnico(r) {
  const ops = r.hits.filter(h => !h.campo);
  return ops.length === 1 ? ops[0] : null;
}

function destacar(texto, termos) {
  const frag = document.createDocumentFragment();
  const alvo = norm(texto);
  const marcas = new Array(texto.length).fill(false);
  /* norm() pode mudar o tamanho (NFD); só destaca quando os tamanhos batem */
  if (alvo.length === texto.length) {
    termos.forEach(x => { let k = alvo.indexOf(x); while (k >= 0) { for (let m = k; m < k + x.length; m++) marcas[m] = true; k = alvo.indexOf(x, k + x.length); } });
  }
  let i = 0;
  while (i < texto.length) {
    let j = i; while (j < texto.length && marcas[j] === marcas[i]) j++;
    const trecho = texto.slice(i, j);
    if (marcas[i]) { const m = el('mark'); m.textContent = trecho; frag.append(m); } else frag.append(document.createTextNode(trecho));
    i = j;
  }
  return frag;
}

function fecharSugestoes() {
  $('sugestoes').classList.add('hidden');
  $('busca-categoria').setAttribute('aria-expanded', 'false');
  $('busca-categoria').removeAttribute('aria-activedescendant');
  sugestoes = []; ativo = -1;
}

function marcarAtivo(i) {
  ativo = i;
  [...$('sugestoes').children].forEach((li, k) => {
    li.setAttribute('aria-selected', k === i ? 'true' : 'false');
    if (k === i) { $('busca-categoria').setAttribute('aria-activedescendant', li.id); if (li.scrollIntoView) li.scrollIntoView({ block: 'nearest' }); }
  });
}

/* Lista inicial (sem digitar nada) — as primeiras categorias, no mesmo formato de "buscar()". */
function listaPadrao() {
  return CATS.slice(0, 8).map(c => ({ c, s: 0, via: 'categoria', hits: [] }));
}

function mostrarSugestoes() {
  const q = $('busca-categoria').value;
  const ul = $('sugestoes');
  const termos = norm(q).split(/\s+/).filter(Boolean);
  sugestoes = termos.length ? buscar(q) : listaPadrao();
  filtrarGrade(termos.length ? new Set(sugestoes.map(r => r.c.id)) : null);
  ul.replaceChildren();
  if (!sugestoes.length) {
    ul.append(el('li', 'vazio', CATS.length ? 'Nada encontrado em nenhuma categoria nem nas opções delas.' : 'Ainda não há categorias cadastradas.'));
    $('resumo-busca').textContent = '';
  } else {
    $('resumo-busca').textContent = termos.length
      ? `${sugestoes.length} categoria${sugestoes.length === 1 ? '' : 's'} encontrada${sugestoes.length === 1 ? '' : 's'}.`
      : '';
    sugestoes.forEach((r, i) => {
      const li = el('li'); li.id = `sug-${i}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
      const nome = el('b'); nome.append(destacar(r.c.nome, termos)); li.append(nome);
      if (r.c.descricao) li.append(el('span', '', r.c.descricao));
      const mostrar = r.hits.slice(0, 4);
      mostrar.forEach(h => {
        const linha = el('span', 'hit');
        linha.append(el('i', '', `${h.campoRotulo} › `));
        linha.append(destacar(h.rotulo, termos));
        if (!h.campo) {
          linha.title = 'Abrir já com esta opção marcada';
          linha.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); abrirCategoria(r.c, h); });
        }
        li.append(linha);
      });
      if (r.hits.length > mostrar.length) li.append(el('span', 'hit mais', `+ ${r.hits.length - mostrar.length} opção(ões) com esse termo`));
      li.addEventListener('mousedown', e => { e.preventDefault(); abrirCategoria(r.c, hitUnico(r)); });
      ul.append(li);
    });
  }
  ul.classList.remove('hidden');
  $('busca-categoria').setAttribute('aria-expanded', 'true');
  marcarAtivo(sugestoes.length ? 0 : -1);
}

$('busca-categoria').addEventListener('input', mostrarSugestoes);
$('busca-categoria').addEventListener('focus', mostrarSugestoes);
$('busca-categoria').addEventListener('blur', fecharSugestoes);
$('busca-categoria').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && sugestoes.length) { e.preventDefault(); marcarAtivo((ativo + 1) % sugestoes.length); }
  else if (e.key === 'ArrowUp' && sugestoes.length) { e.preventDefault(); marcarAtivo((ativo - 1 + sugestoes.length) % sugestoes.length); }
  else if (e.key === 'Enter') { e.preventDefault(); const r = sugestoes[ativo]; if (r) abrirCategoria(r.c, hitUnico(r)); }
  else if (e.key === 'Escape') fecharSugestoes();
});

/* ===================== 3. FORMULÁRIO ===================== */
function temValor(v) {
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'boolean') return v;
  return String(v ?? '').trim() !== '';
}

function criarControle(f) {
  const wrap = el('div', 'campo');
  wrap.dataset.capiCampo = f.id;
  const inputId = `f-${f.id}`;
  const c = { f, wrap, visivel: true };

  const rotulo = (tag, forId) => {
    const l = el(tag);
    if (forId) l.htmlFor = forId;
    l.append(document.createTextNode(f.rotulo || f.id));
    if (f.obrigatorio) { const r = el('span', 'req', '*'); r.setAttribute('aria-hidden', 'true'); l.append(r); }
    return l;
  };
  const ajuda = () => { if (f.ajuda) wrap.append(el('div', 'ajuda', f.ajuda)); };

  if (['texto', 'area', 'numero', 'data', 'hora'].includes(f.tipo)) {
    const inp = el(f.tipo === 'area' ? 'textarea' : 'input'); inp.id = inputId;
    if (f.tipo !== 'area') inp.type = ({ texto: 'text', numero: 'number', data: 'date', hora: 'time' })[f.tipo];
    if (f.tipo === 'numero') { inp.inputMode = 'numeric'; if (f.min !== undefined) inp.min = f.min; if (f.max !== undefined) inp.max = f.max; inp.step = f.passo || 1; }
    if (f.placeholder) inp.placeholder = f.placeholder;
    inp.autocomplete = 'off';
    inp.addEventListener('input', atualizar);
    wrap.append(rotulo('label', inputId)); ajuda(); wrap.append(inp);
    c.get = () => inp.value;
    c.set = v => { inp.value = v ?? ''; return true; };
    c.focar = () => inp.focus();
  }

  else if (f.tipo === 'lista') {
    const sel = el('select'); sel.id = inputId;
    sel.append(new Option('Selecione...', ''));
    f.opcoes.forEach(o => sel.append(new Option(o.rotulo, o.valor)));
    sel.addEventListener('change', atualizar);
    wrap.append(rotulo('label', inputId)); ajuda(); wrap.append(sel);
    c.get = () => sel.value;
    c.set = v => { const o = f.opcoes.find(x => x.valor === String(v) || norm(x.rotulo) === norm(v)); sel.value = o ? o.valor : (v === '' || v == null ? '' : sel.value); return !!o || v === '' || v == null; };
    c.focar = () => sel.focus();
  }

  else if (f.tipo === 'radio') {
    const fs = el('fieldset'); const lg = rotulo('legend'); fs.append(lg);
    if (f.ajuda) fs.append(el('div', 'ajuda', f.ajuda));
    const radios = f.opcoes.map((o, i) => {
      const lab = el('label', 'opcao'); const r = el('input'); r.type = 'radio'; r.name = inputId; r.value = o.valor; r.id = `${inputId}-${i}`;
      r.addEventListener('change', atualizar); lab.append(r, document.createTextNode(o.rotulo)); fs.append(lab); return r;
    });
    const lim = el('button', 'btn-link', 'limpar escolha'); lim.type = 'button';
    lim.addEventListener('click', () => { radios.forEach(r => r.checked = false); atualizar(); });
    fs.append(lim); wrap.append(fs);
    c.get = () => (radios.find(r => r.checked) || {}).value || '';
    c.set = v => { let ok = v === '' || v == null; radios.forEach((r, i) => { const o = f.opcoes[i]; r.checked = (o.valor === String(v) || norm(o.rotulo) === norm(v)); if (r.checked) ok = true; }); return ok; };
    c.focar = () => radios[0].focus();
  }

  else if (f.tipo === 'checkbox') {
    const lab = el('label', 'opcao'); const cb = el('input'); cb.type = 'checkbox'; cb.id = inputId;
    cb.addEventListener('change', atualizar);
    lab.append(cb, document.createTextNode(f.rotulo || f.id));
    if (f.obrigatorio) lab.append(el('span', 'req', '*'));
    wrap.append(lab); ajuda();
    c.get = () => cb.checked;
    c.set = v => { cb.checked = (v === true || ['sim', 'true', '1', 'x'].includes(norm(v))); return true; };
    c.focar = () => cb.focus();
  }

  else if (f.tipo === 'multi') {
    const fs = el('fieldset', 'grade'); fs.append(rotulo('legend'));
    if (f.ajuda) fs.append(el('div', 'ajuda', f.ajuda));
    const cbs = f.opcoes.map((o, i) => {
      const lab = el('label', 'opcao'); const cb = el('input'); cb.type = 'checkbox'; cb.value = o.valor; cb.id = `${inputId}-${i}`;
      cb.addEventListener('change', atualizar); lab.append(cb, document.createTextNode(o.rotulo)); fs.append(lab); return cb;
    });
    wrap.append(fs);
    c.get = () => cbs.filter(x => x.checked).map(x => x.value);
    c.set = v => {
      const lista = Array.isArray(v) ? v : String(v ?? '').split(/[,;]+/);
      const alvos = lista.map(x => norm(x)).filter(Boolean);
      cbs.forEach((cb, i) => { cb.checked = alvos.includes(norm(f.opcoes[i].valor)) || alvos.includes(norm(f.opcoes[i].rotulo)); });
      return true;
    };
    c.focar = () => cbs[0].focus();
  }

  c.reset = () => {
    if (f.padrao !== undefined) c.set(f.padrao);
    else c.set(f.tipo === 'checkbox' ? false : (f.tipo === 'multi' ? [] : ''));
  };
  c.reset();
  return c;
}

function montarFormulario(cat) {
  const box = $('campos'); box.replaceChildren();
  controles = cat.campos.map(criarControle);
  let grupoAnt;
  controles.forEach(c => {
    const g = c.f.grupo || '';
    if (g && g !== grupoAnt) { const h = el('h3', 'grupo', g); c.titulo = h; box.append(h); }
    grupoAnt = g;
    box.append(c.wrap);
  });
  /* ordem do texto: lista "ordem" primeiro; o resto por prioridade (ou posição) */
  const pos = new Map(controles.map((c, i) => [c.f.id, i]));
  const lista = Array.isArray(cat.ordem) ? cat.ordem : [];
  ordenados = [...controles].sort((a, b) => {
    const ia = lista.indexOf(a.f.id), ib = lista.indexOf(b.f.id);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return (a.f.prioridade ?? pos.get(a.f.id) * 10) - (b.f.prioridade ?? pos.get(b.f.id) * 10) || pos.get(a.f.id) - pos.get(b.f.id);
  });
}

/* ===================== 4. REGRAS (mostrarSe) ===================== */
function condicaoOk(r, alvo) {
  const v = alvo.get();
  const casa = lista => [].concat(lista).map(String).some(x => Array.isArray(v) ? v.includes(x) : String(v) === x);
  if ('igual' in r && !casa(r.igual)) return false;
  if ('diferente' in r && casa(r.diferente)) return false;
  if ('preenchido' in r && temValor(v) !== !!r.preenchido) return false;
  if ('maiorQue' in r && !(temValor(v) && Number(v) > Number(r.maiorQue))) return false;
  if ('menorQue' in r && !(temValor(v) && Number(v) < Number(r.menorQue))) return false;
  return true;
}

function calcularVisibilidade() {
  const porId = new Map(controles.map(c => [c.f.id, c]));
  const memo = new Map();
  const vis = (c, pilha = []) => {
    if (memo.has(c)) return memo.get(c);
    const r = c.f.mostrarSe;
    let ok = true;
    if (r && !pilha.includes(c)) {
      const pai = porId.get(r.campo);
      ok = !!pai && vis(pai, [...pilha, c]) && condicaoOk(r, pai);
    }
    memo.set(c, ok); return ok;
  };
  controles.forEach(c => { c.visivel = vis(c); c.wrap.classList.toggle('hidden', !c.visivel); });
  /* esconde título de grupo sem nenhum campo visível */
  controles.forEach((c, i) => {
    if (!c.titulo) return;
    let k = i, algum = false;
    while (k < controles.length && (k === i || !controles[k].titulo)) { if (controles[k].visivel) algum = true; k++; }
    c.titulo.classList.toggle('hidden', !algum);
  });
}

/* ===================== 5. GERAÇÃO DO TEXTO ===================== */
function juntar(itens) {
  if (itens.length <= 1) return itens[0] || '';
  return itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1];
}

function valorExibicao(c) {
  const f = c.f, v = c.get();
  if (f.tipo === 'lista' || f.tipo === 'radio') { const o = f.opcoes.find(x => x.valor === v); return o ? o.rotulo : ''; }
  if (f.tipo === 'multi') return juntar(f.opcoes.filter(o => v.includes(o.valor)).map(o => o.rotulo));
  if (f.tipo === 'checkbox') return v ? 'Sim' : '';
  if (f.tipo === 'data') { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; }
  return String(v ?? '').trim();
}

function numeroDe(c) {
  const v = c.get();
  if (Array.isArray(v)) return v.length;
  const n = Number(v);
  return v !== '' && !isNaN(n) ? n : NaN;
}

function aplicarModelo(tpl, ctx, local) {
  return String(tpl).replace(/\{([\w.-]+)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, chave, sing, plur) => {
    const alvo = chave === 'valor' ? local : ctx[chave];
    if (!alvo) return '';
    if (sing !== undefined) return alvo.num === 1 ? sing : plur;
    return alvo.txt;
  });
}

function higiene(t) {
  return t.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+([,.;:!?])/g, '$1').replace(/[ \t]+\n/g, '\n').trim();
}

function pecaDoCampo(c, ctx) {
  const f = c.f, v = c.get();
  const local = { txt: valorExibicao(c), num: numeroDe(c) };
  let tpl;
  switch (f.tipo) {
    case 'checkbox': tpl = v ? f.texto : f.textoNao; if (tpl === undefined) return ''; break;
    case 'numero':
      if (!temValor(v)) return '';
      tpl = (Number(v) === 0 && f.textoZero !== undefined) ? f.textoZero : (f.texto ?? '{valor}'); break;
    case 'lista': case 'radio': {
      const o = f.opcoes.find(x => x.valor === v); if (!o) return '';
      /* Se o campo tem "texto" com {valor}, o texto da opção entra no lugar de {valor}.
         Sem isso, o texto da opção vale sozinho (comportamento antigo). */
      if (o.texto !== undefined && f.texto !== undefined && /\{valor[|}]/.test(f.texto)) {
        local.txt = higiene(aplicarModelo(o.texto, ctx, local)); tpl = f.texto;
      } else tpl = o.texto ?? f.texto ?? '{valor}';
      break;
    }
    case 'multi': {
      const sel = f.opcoes.filter(o => v.includes(o.valor)); if (!sel.length) return '';
      local.txt = juntar(sel.map(o => higiene(aplicarModelo(o.texto ?? o.rotulo, ctx, local))));
      tpl = f.texto ?? '{valor}'; break;
    }
    default:
      if (!temValor(v)) return '';
      tpl = f.texto ?? '{valor}';
  }
  return higiene(aplicarModelo(tpl, ctx, local));
}

/* O trecho deste campo começa depois de um "."? Vale "pontoAntes" da opção escolhida (lista/radio/multi)
   e, se a opção não definir, o "pontoAntes" do campo. */
function pontoDoCampo(c) {
  const f = c.f, v = c.get();
  if (COM_OPCOES.includes(f.tipo)) {
    const marcadas = f.opcoes.filter(o => Array.isArray(v) ? v.includes(o.valor) : o.valor === v);
    const def = marcadas.find(o => typeof o.pontoAntes === 'boolean');
    if (def) return def.pontoAntes;
  }
  return f.pontoAntes === true;
}

/* Acabamento do texto gerado: CAIXA ALTA, nenhum "." no meio e UM único "." no final.
   Ponto entre números vira vírgula (2.5 -> 2,5) e separador de milhar some (1.000 -> 1000). */
const PONTO = '\uE000';   /* marca interna de \"ponto de separação\" (pontoAntes) — vira \".\" no fim do acabamento */

function finalizar(t) {
  if (!t) return '';
  t = t
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d)\.(\d)/g, '$1,$2')
    .replace(/\./g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+([,;:!?])/g, '$1')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]+\uE000/g, PONTO)
    .replace(/[,;:\-\u2013\u2014]+\uE000/g, PONTO)
    .replace(/\uE000{2,}/g, PONTO)
    .trim()
    .replace(/^\uE000+/, '')
    .replace(/[\s,;:\-\u2013\u2014\uE000]+$/, '');
  return t ? t.toLocaleUpperCase('pt-BR').replace(/\uE000/g, '.') + '.' : '';
}

function gerarTexto() {
  const ctx = {};
  controles.forEach(c => { if (c.visivel) ctx[c.f.id] = { txt: valorExibicao(c), num: numeroDe(c) }; });
  const pecas = ordenados.filter(c => c.visivel).map(c => ({ txt: pecaDoCampo(c, ctx), ponto: pontoDoCampo(c) })).filter(p => p.txt);
  if (!pecas.length) return '';
  const sep = catAtual.separador ?? ' ';
  const partes = [];
  if (catAtual.prefixo) partes.push({ txt: higiene(aplicarModelo(catAtual.prefixo, ctx, { txt: '', num: NaN })), ponto: false });
  partes.push(...pecas);
  if (catAtual.sufixo) partes.push({ txt: higiene(aplicarModelo(catAtual.sufixo, ctx, { txt: '', num: NaN })), ponto: false });
  /* "pontoAntes": o trecho vem separado do anterior por "." (ex.: "... FÉ. PEDE ANONIMATO.") */
  const texto = partes.filter(p => p.txt).reduce((acc, p, i) => i === 0 ? p.txt : acc + (p.ponto ? PONTO : '') + sep + p.txt, '');
  return finalizar(texto);
}

function pendentes() {
  return controles.filter(c => c.visivel && c.f.obrigatorio && !temValor(c.get())).map(c => c.f.rotulo || c.f.id);
}

/* Opções marcadas (visíveis) que têm "aviso" ou "orientacao" no categorias.js */
function opcoesComAviso() {
  const out = [];
  controles.forEach(c => {
    if (!c.visivel || !c.f.opcoes) return;
    const v = c.get();
    const marcadas = Array.isArray(v) ? v : [v];
    c.f.opcoes.forEach(o => {
      const msg = o.orientacao || o.aviso;
      if (!msg || !marcadas.includes(o.valor)) return;
      out.push({ rotulo: o.rotulo, msg, bloqueia: !!o.orientacao || o.bloqueia });
    });
  });
  return out;
}

function mostrarAvisosOpcoes(alertas) {
  const box = $('aviso-opcoes');
  box.replaceChildren();
  alertas.forEach(a => {
    const card = el('div', 'card aviso-card alerta');
    const corpo = el('div');
    corpo.append(el('b', '', a.rotulo), el('div', '', a.msg));
    card.append(corpo);
    box.append(card);
  });
}

/* Naturezas vinculadas: da categoria, dos campos preenchidos e das opções marcadas (sem repetir). */
function coletarNaturezas() {
  const mapa = new Map();
  const add = (n, origem) => {
    const k = norm(n.nome);
    const e = mapa.get(k) || { nome: n.nome, codigo: n.codigo, origens: [] };
    if (origem && !e.origens.includes(origem)) e.origens.push(origem);
    mapa.set(k, e);
  };
  catAtual.naturezas.forEach(n => add(n, ''));
  controles.forEach(c => {
    if (!c.visivel) return;
    const f = c.f, v = c.get();
    if (temValor(v)) f.naturezas.forEach(n => add(n, ''));
    if (COM_OPCOES.includes(f.tipo)) {
      f.opcoes.forEach(o => { if (Array.isArray(v) ? v.includes(o.valor) : v === o.valor) o.naturezas.forEach(n => add(n, o.rotulo)); });
    }
  });
  return [...mapa.values()];
}

async function copiarTexto(t, msg) {
  try { await navigator.clipboard.writeText(t); }
  catch (_) {
    const s = el('textarea'); s.value = t; s.style.cssText = 'position:fixed;opacity:0'; document.body.append(s); s.select();
    try { if (!document.execCommand('copy')) throw 0; } catch (__) { s.remove(); aviso('Não foi possível copiar.'); return; }
    s.remove();
  }
  aviso(msg);
}

function mostrarNaturezas(lista) {
  const ul = $('naturezas-lista'); ul.replaceChildren();
  $('naturezas').classList.toggle('hidden', !lista.length);
  lista.forEach(n => {
    const li = el('li');
    const b = el('button', 'nat'); b.type = 'button'; b.title = 'Clique para copiar a natureza';
    b.append(el('span', 'nat-nome', n.nome));
    if (n.codigo) b.append(el('span', 'nat-cod', n.codigo));
    b.addEventListener('click', () => copiarTexto(n.codigo ? `${n.codigo} - ${n.nome}` : n.nome, 'Natureza copiada!'));
    li.append(b);
    if (n.origens.length) li.append(el('span', 'nat-via', 'via ' + n.origens.join(', ')));
    ul.append(li);
  });
}

const PLACEHOLDER_SAIDA = $('saida').placeholder;

function atualizar() {
  if (!catAtual) return;
  calcularVisibilidade();
  const alertas = opcoesComAviso();
  const bloqueado = alertas.some(a => a.bloqueia);
  mostrarAvisosOpcoes(alertas);
  const texto = bloqueado ? '' : gerarTexto();
  const saida = $('saida');
  if (saida.value !== texto) saida.value = texto;
  saida.readOnly = bloqueado;
  saida.placeholder = bloqueado ? 'NÃO GERAMOS OCORRÊNCIA PARA ESTA OPÇÃO — SIGA A ORIENTAÇÃO ACIMA.' : PLACEHOLDER_SAIDA;
  const pend = bloqueado ? [] : pendentes();
  const st = $('status');
  st.className = 'status' + (bloqueado || pend.length ? ' pend' : (texto ? ' ok' : ''));
  st.textContent = bloqueado ? 'Sem ocorrência: siga a orientação acima.' : (pend.length ? `Faltam: ${pend.join(', ')}` : (texto ? `Texto pronto · ${texto.length} caracteres` : ''));
  mostrarNaturezas(bloqueado || !texto ? [] : coletarNaturezas());
  controles.forEach(c => {   /* feedback visual por campo: verde = preenchido, âmbar = obrigatório faltando */
    const cheio = temValor(c.get());
    c.wrap.classList.toggle('preenchido', cheio);
    c.wrap.classList.toggle('pendente', !!c.f.obrigatorio && !cheio);
  });
  const obrig = controles.filter(c => c.visivel && c.f.obrigatorio);
  const feitos = obrig.filter(c => temValor(c.get())).length;
  const pct = bloqueado ? 0 : (obrig.length ? Math.round(feitos / obrig.length * 100) : (texto ? 100 : 0));
  $('progresso-barra').style.width = pct + '%';
  $('progresso').classList.toggle('completo', !bloqueado && !!texto && pct === 100);
  $('progresso-txt').textContent = bloqueado ? '' : (obrig.length ? `${feitos}/${obrig.length} obrigatórios` : '');
  $('btn-copiar').disabled = !texto;
  document.dispatchEvent(new CustomEvent('copycom:change', { detail: { categoria: catAtual.id, texto } }));
}

/* ===================== 6. TELAS E AÇÕES ===================== */
function abrirCategoria(c, hit) {
  fecharSugestoes();
  catAtual = c;
  const pagina = document.querySelector('main');
  pagina.dataset.tela = 'gerador';
  pagina.style.setProperty('--h', matiz(CATS.indexOf(c)));
  $('cat-nome').textContent = c.nome;
  $('cat-desc').textContent = c.descricao || '';
  $('cat-desc').classList.toggle('hidden', !c.descricao);

  /* Categoria "só orientação" (ex.: Acidente de Trânsito → transferir para o ramal):
     mostra um card de aviso e, se não tiver nenhum campo, nem abre Opções/Texto gerado. */
  $('aviso-opcoes').replaceChildren();
  mostrarNaturezas([]);
  $('saida').readOnly = false;
  $('aviso-orientacao').classList.toggle('hidden', !c.orientacao);
  if (c.orientacao) $('aviso-orientacao').textContent = c.orientacao;
  const semCampos = !c.campos.length;
  $('card-campos').classList.toggle('hidden', semCampos);
  $('card-saida').classList.toggle('hidden', semCampos);

  montarFormulario(c);
  if (hit && hit.campoId && hit.valor != null) {
    const ctrl = controles.find(x => x.f.id === hit.campoId);
    if (ctrl) ctrl.set(ctrl.f.tipo === 'multi' ? [hit.valor] : hit.valor);
  }
  $('tela-inicio').classList.add('hidden');
  $('tela-gerador').classList.remove('hidden');
  if (semCampos) { $('saida').value = ''; $('status').textContent = ''; $('status').className = 'status'; }
  else atualizar();
  window.scrollTo(0, 0);
  const prim = controles.find(x => x.visivel && x.focar); if (prim) prim.focar();
}

function limparTudo() {
  catAtual = null; controles = []; ordenados = [];
  document.querySelector('main').dataset.tela = 'inicio';
  filtrarGrade(null);
  $('campos').replaceChildren();
  $('aviso-opcoes').replaceChildren();
  mostrarNaturezas([]);
  $('saida').value = '';
  $('saida').readOnly = false;
  $('busca-categoria').value = '';
  fecharSugestoes();
  $('tela-gerador').classList.add('hidden');
  $('tela-inicio').classList.remove('hidden');
  window.scrollTo(0, 0);
  $('busca-categoria').focus();
}

function limparCampos() {
  controles.forEach(c => c.reset());
  atualizar();
  const prim = controles.find(x => x.visivel && x.focar); if (prim) prim.focar();
}

let toastTimer;
function aviso(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2200);
}

async function copiar() {
  const texto = $('saida').value;
  if (!texto) return false;
  try {
    await navigator.clipboard.writeText(texto);
  } catch (_) {
    const s = $('saida'); s.focus(); s.select();
    try { if (!document.execCommand('copy')) throw 0; } catch (__) { aviso('Não foi possível copiar. Selecione o texto e use Ctrl+C.'); return false; }
  }
  aviso('Texto copiado!');
  const bc = $('btn-copiar'); bc.classList.add('copiado'); setTimeout(() => bc.classList.remove('copiado'), 1600);
  return true;
}

$('btn-limpar').addEventListener('click', limparTudo);
$('btn-voltar').addEventListener('click', limparTudo);

/* Tamanho do texto (A− / A+): é a única coisa que fica salva no navegador. */
let escala = 1;
function aplicarEscala(n) {
  escala = Math.min(1.4, Math.max(0.9, Math.round(n * 100) / 100));
  document.documentElement.style.setProperty('--fs', escala);
  try { localStorage.setItem('copycom_fs', String(escala)); } catch (_) {}
}
try { const salvo = parseFloat(localStorage.getItem('copycom_fs')); if (salvo) aplicarEscala(salvo); } catch (_) {}
$('btn-fonte-menos').addEventListener('click', () => aplicarEscala(escala - 0.05));
$('btn-fonte-mais').addEventListener('click', () => aplicarEscala(escala + 0.05));

/* O card do texto gerado "gruda" logo abaixo do header compartilhado, seja qual for a altura dele. */
const hdr = $('app-header');
if (hdr && window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--hdr', hdr.offsetHeight + 'px')).observe(hdr);

/* Atalhos:  /  vai para a busca  ·  Ctrl+Enter copia o texto */
document.addEventListener('keydown', e => {
  const t = e.target, digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
  if (e.key === '/' && !digitando && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); const b = $('busca-categoria'); b.focus(); b.select();
  } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && catAtual && !$('btn-copiar').disabled) {
    e.preventDefault(); copiar();
  }
});
$('btn-limpar-campos').addEventListener('click', limparCampos);
$('btn-copiar').addEventListener('click', copiar);
$('saida').addEventListener('input', () => { $('btn-copiar').disabled = !$('saida').value; });

/* Atualizar/voltar pelo histórico sempre começa do zero */
window.addEventListener('pageshow', e => { if (e.persisted) limparTudo(); });

/* O tema (claro/escuro) é controlado pelo header compartilhado (/shared/header.js, chave "copom_theme"). */

/* ===================== 7. PONTE PARA A CAPI ===================== */
/* Duas formas de a extensão interagir com esta página:
   (a) window.copycom.*  — funções diretas (se o script rodar no mesmo "mundo" da página);
   (b) window.postMessage({source:'capi', id, type:'copycom.xxx', ...}) — funciona de qualquer
       content script. A resposta volta como {source:'copycom', id, ok, data|error}.
   Documentação completa no README.md. */
const API = {
  listarCategorias: () => CATS.map(c => ({ id: c.id, nome: c.nome, descricao: c.descricao || '', palavrasChave: c.palavrasChave || [] })),

  estado() {
    return {
      tela: catAtual ? 'gerador' : 'inicio',
      categoria: catAtual ? { id: catAtual.id, nome: catAtual.nome } : null,
      campos: controles.map(c => ({
        id: c.f.id, tipo: c.f.tipo, rotulo: c.f.rotulo || c.f.id, obrigatorio: !!c.f.obrigatorio, visivel: c.visivel,
        valor: c.get(), opcoes: c.f.opcoes ? c.f.opcoes.map(o => ({ valor: o.valor, rotulo: o.rotulo })) : undefined
      })),
      pendentes: catAtual ? pendentes() : [],
      avisos: catAtual ? opcoesComAviso() : [],
      semOcorrencia: catAtual ? opcoesComAviso().some(x => x.bloqueia) : false,
      naturezas: catAtual && !opcoesComAviso().some(x => x.bloqueia) ? coletarNaturezas().map(n => ({ nome: n.nome, codigo: n.codigo, origens: n.origens })) : [],
      texto: $('saida').value
    };
  },

  buscar: q => buscar(q).map(r => ({ id: r.c.id, nome: r.c.nome, descricao: r.c.descricao || '', via: r.via, hits: r.hits.slice(0, 8) })),

  selecionarCategoria(q, campo, valor) {
    const n = norm(q);
    const achado = buscar(q)[0];
    const c = CATS.find(x => x.id === q) || CATS.find(x => x._nome === n) || (achado && achado.c);
    if (!c) return { ok: false, erro: 'categoria não encontrada' };
    let hit = null;
    if (campo && valor != null) hit = { campoId: campo, valor };
    else if (achado && achado.c === c) hit = hitUnico(achado);
    abrirCategoria(c, hit);
    return { ok: true, categoria: { id: c.id, nome: c.nome } };
  },

  definirCampo(id, valor) {
    const c = controles.find(x => x.f.id === id);
    if (!c) return { ok: false, erro: `campo "${id}" não existe nesta categoria` };
    const ok = c.set(valor);
    atualizar();
    return ok ? { ok: true } : { ok: false, erro: `valor inválido para "${id}"` };
  },

  definirCampos(mapa) {
    const res = {};
    Object.entries(mapa || {}).forEach(([k, v]) => { res[k] = API.definirCampo(k, v); });
    return { ok: Object.values(res).every(r => r.ok), resultados: res };
  },

  obterTexto: () => $('saida').value,
  copiar: async () => ({ ok: await copiar(), texto: $('saida').value }),
  limpar: () => { limparTudo(); return { ok: true }; }
};
window.copycom = Object.freeze(API);

window.addEventListener('message', async e => {
  if (e.source !== window) return;   /* só aceita mensagens vindas desta mesma janela (content script da CAPI) */
  const m = e.data;
  if (!m || m.source !== 'capi' || typeof m.type !== 'string' || !m.type.startsWith('copycom.')) return;
  let data, ok = true, error;
  try {
    switch (m.type) {
      case 'copycom.listar': data = API.listarCategorias(); break;
      case 'copycom.estado': data = API.estado(); break;
      case 'copycom.buscar': data = API.buscar(String(m.query ?? '')); break;
      case 'copycom.selecionar': data = API.selecionarCategoria(String(m.categoria ?? ''), m.campo, m.valor); break;
      case 'copycom.definir': data = m.campos ? API.definirCampos(m.campos) : API.definirCampo(String(m.campo), m.valor); break;
      case 'copycom.texto': data = API.obterTexto(); break;
      case 'copycom.copiar': data = await API.copiar(); break;
      case 'copycom.limpar': data = API.limpar(); break;
      default: ok = false; error = 'operação desconhecida';
    }
  } catch (err) { ok = false; error = String(err && err.message || err); }
  window.postMessage({ source: 'copycom', id: m.id, ok, data, error }, /^https?:/.test(location.origin) ? location.origin : '*');
});

/* ===================== INÍCIO ===================== */
carregarCategorias();
renderGradeCategorias();
$('contagem').textContent = CATS.length
  ? `${CATS.length} categoria${CATS.length === 1 ? '' : 's'} cadastrada${CATS.length === 1 ? '' : 's'}.`
  : 'Ainda não há categorias cadastradas. Adicione em categorias.js (veja o README).';
if (ERROS.length) {
  const av = $('avisos'); av.classList.remove('hidden');
  av.append(el('b', '', 'Há problemas em categorias.js (essas categorias foram ignoradas):'));
  const ul = el('ul'); ERROS.forEach(t => ul.append(el('li', '', t))); av.append(ul);
}
$('busca-categoria').value = '';
})();
