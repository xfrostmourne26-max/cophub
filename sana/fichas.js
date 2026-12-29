/* Montador de fichas de monitoria e modelo padrão. Itens: { cat, t, pts, elim, desc }. */
(() => {
const h = escapeHtml;
/* Manual Integrado de Qualidade 190, Fase 3. */
const bloco = (cat, ...l) => l.map(([t, pts, desc]) => ({ cat, t, pts, desc }));
const elim = (...l) => l.map(([t, desc]) => ({ cat: 'Tolerância zero', t, desc, pts: 0, elim: true }));
const PADRAO = { nome: 'Monitoria 190 (Manual de Qualidade)', media: 75, validade_dias: 7, itens: [
  ...bloco('Bloco 1: Abertura e identificação',
    ['1.1 Prontidão e abertura', 5, 'Atendeu em até 3–5s, usou a fraseologia padrão ("Polícia Militar, emergência...") e direcionou com clareza'],
    ['1.2 Identificação', 5, 'Identificou de imediato a natureza (e se está em andamento) e iniciou o registro']),
  ...bloco('Bloco 2: Coleta de dados, risco e complementos',
    ['2.1 Localização completa', 15, 'Endereço, bairro, telefone e referência. Fora do SADE: regra dos 20s (cruzamento ou mapa auxiliar)'],
    ['2.2 Fato e vítimas', 8, 'Registrou a dinâmica, as vítimas e o estado de saúde'],
    ['2.3 Verificação de autor', 7, 'Se está no local ou rota de fuga, características, vestimentas e veículos'],
    ['2.4 Análise de risco', 10, 'Armas, disparos, reféns; avaliou a urgência e demonstrou prontidão'],
    ['2.5 Coleta complementar', 5, 'Informações relevantes, sem excessos investigativos']),
  ...bloco('Bloco 3: Comunicação, empatia e gestão da ligação',
    ['3.1 Comunicação profissional', 9, 'Clara, dicção nítida e respeitosa, sem ironia, rispidez ou elevação de voz'],
    ['3.2 Empatia e controle', 9, 'Contenção verbal no pânico e corte firme e educado de conversas desnecessárias'],
    ['3.3 Gestão do tempo', 7, 'Informou pausas, manteve orientação e respeitou a meta de 60s']),
  ...bloco('Bloco 4: Sistema e encerramento',
    ['4.1 Fluxo no sistema', 12, 'Seguiu o POP, digitou junto no CAD/SADE com clareza e classificou a prioridade'],
    ['4.2 Encerramento técnico', 8, 'Confirmou o endereço, orientou sobre segurança e liberou a linha com agilidade']),
  ...elim(['Erro geográfico fatal', 'Endereço ou bairro errado, inviabilizando a viatura'],
    ['Descortesia grave', 'Ironia, grosseria, insulto ou discussão'],
    ['Omissão de risco vital', 'Não perguntou sobre armas ou feridos graves'],
    ['Desconexão proposital', 'Desligou antes de concluir o protocolo'],
    ['Classificação incorreta', 'Tratou emergência grave como fato simples'],
    ['Omissão administrativa', 'Recusou registro legítimo por julgamento'])
] };
const classe = n => n >= 90 ? 'Excelente (Padrão Ouro)' : n >= 75 ? 'Adequado' : 'Abaixo do padrão';

/* Agrupa itens por bloco mantendo o índice original (as respostas são salvas por índice). */
const blocos = itens => itens.reduce((g, i, n) => {
  const cat = i.cat || 'Geral'; let b = g.find(x => x.cat === cat);
  if (!b) g.push(b = { cat, itens: [] });
  b.itens.push({ ...i, n }); return g;
}, []);

function editor(box, modelo, salvar) {
  let g = blocos(modelo.itens).map(b => ({ cat: b.cat, itens: b.itens.map(({ n, ...i }) => i) }));
  box.innerHTML = `<div class="row"><label>Nome <input id="f-nome" size="34" value="${h(modelo.nome)}"></label>
    <label>Média <input id="f-media" type="number" min="0" max="100" value="${modelo.media ?? 75}"></label>
    <label>Prazo (dias) <input id="f-val" type="number" min="1" value="${modelo.validade_dias || ''}"></label></div>
    <div id="f-blocos"></div><button type="button" class="btn" data-f="bloco">+ Bloco</button>
    <div class="rodape"><span id="f-total"></span><button type="button" class="btn pri" data-f="salvar">Salvar ficha</button></div>`;
  const area = box.querySelector('#f-blocos');
  const total = () => {
    const l = g.flatMap(b => b.itens);
    box.querySelector('#f-total').textContent = `${l.filter(i => !i.elim).length} questões · ${l.reduce((s, i) => s + (i.elim ? 0 : +i.pts || 0), 0)} pontos · ${l.filter(i => i.elim).length} eliminatórias`;
  };
  const pintar = () => {
    area.innerHTML = g.map((b, x) => `<fieldset><div class="row"><input data-b="${x}" value="${h(b.cat)}" placeholder="Nome do bloco"><button type="button" class="btn" data-f="delbloco" data-x="${x}">Remover bloco</button></div>
      ${b.itens.map((i, y) => `<div class="q" data-x="${x}" data-y="${y}">
        <input data-k="t" value="${h(i.t)}" placeholder="Questão"><input data-k="pts" type="number" min="0" step="0.5" value="${i.elim ? 0 : i.pts}" ${i.elim ? 'disabled' : ''} title="Pontos">
        <label><input data-k="elim" type="checkbox" ${i.elim ? 'checked' : ''}> Eliminatória</label>
        <button type="button" class="btn" data-f="sobe" title="Subir">↑</button><button type="button" class="btn" data-f="del" title="Remover">✕</button>
        <input data-k="desc" value="${h(i.desc || '')}" placeholder="Orientação para quem avalia (opcional)"></div>`).join('')}
      <button type="button" class="btn" data-f="item" data-x="${x}">+ Questão</button></fieldset>`).join('');
    total();
  };
  box.oninput = e => {
    const el = e.target, q = el.closest('.q');
    if (el.dataset.b) g[el.dataset.b].cat = el.value;
    if (!q || !el.dataset.k) return;
    const i = g[q.dataset.x].itens[q.dataset.y];
    i[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
    el.type === 'checkbox' ? pintar() : total();
  };
  box.onclick = async e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    const q = b.closest('.q'), x = q?.dataset.x ?? b.dataset.x, y = +q?.dataset.y, a = b.dataset.f;
    if (a === 'salvar') {
      const itens = g.flatMap(c => c.itens.filter(i => i.t.trim()).map(i => ({ cat: c.cat.trim() || 'Geral', t: i.t.trim(), pts: i.elim ? 0 : Math.max(0, +i.pts || 0), elim: !!i.elim, desc: (i.desc || '').trim() })));
      const nome = box.querySelector('#f-nome').value.trim(), m = box.querySelector('#f-media').value;
      if (!nome || !itens.length) return alert('Informe o nome e ao menos uma questão.');
      b.disabled = true;
      try { await salvar({ nome, media: m === '' ? 70 : +m, validade_dias: +box.querySelector('#f-val').value || null, itens }); } finally { b.disabled = false; }
      return;
    }
    if (a === 'bloco') g.push({ cat: '', itens: [{ t: '', pts: 5 }] });
    if (a === 'item') g[x].itens.push({ t: '', pts: 5 });
    if (a === 'del') g[x].itens.splice(y, 1);
    if (a === 'sobe' && y) g[x].itens.splice(y - 1, 0, ...g[x].itens.splice(y, 1));
    if (a === 'delbloco') { if (!confirm('Remover o bloco e suas questões?')) return; g.splice(x, 1); }
    pintar();
  };
  pintar();
}
window.SanaFichas = { PADRAO, blocos, editor, classe };
})();
