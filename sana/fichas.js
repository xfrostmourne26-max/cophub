/* Montador de fichas de monitoria e modelo padrão. Itens: { cat, t, pts, elim, desc }. */
(() => {
const h = escapeHtml;
const bloco = (cat, ...l) => l.map(([t, pts, desc]) => ({ cat, t, pts, desc }));
const elim = (...l) => l.map(t => ({ cat: 'Eliminatórias', t, pts: 0, elim: true }));
const PADRAO = { nome: 'Modelo: Atendimento 190', media: 70, validade_dias: 7, itens: [
  ...bloco('Abertura', ['Atendeu com a saudação padrão', 5], ['Demonstrou prontidão, sem deixar o solicitante esperando', 5]),
  ...bloco('Coleta de dados', ['Confirmou o endereço completo', 15, 'Rua, número, bairro e município'], ['Pediu ponto de referência', 5], ['Registrou nome e telefone do solicitante', 5, 'Respeitar pedido de anonimato'], ['Fez as perguntas necessárias para entender o fato', 15, 'O que, quando, envolvidos, armas e feridos']),
  ...bloco('Registro', ['Classificou a natureza corretamente', 15], ['Descrição clara, objetiva e sem informação desnecessária', 10], ['Português e padrão de digitação corretos', 5]),
  ...bloco('Postura e encerramento', ['Manteve cordialidade e controle da ligação', 10], ['Orientou o solicitante ou transferiu para o órgão correto', 5], ['Encerrou com o script padrão', 5]),
  ...elim('Tratou o solicitante com grosseria ou deboche', 'Desligou antes de concluir o atendimento', 'Deixou de registrar ocorrência que deveria ser gerada', 'Não tratou como prioridade um caso prioritário', 'Passou informação sigilosa')
] };

/* Agrupa itens por bloco mantendo o índice original (as respostas são salvas por índice). */
const blocos = itens => itens.reduce((g, i, n) => {
  const cat = i.cat || 'Geral'; let b = g.find(x => x.cat === cat);
  if (!b) g.push(b = { cat, itens: [] });
  b.itens.push({ ...i, n }); return g;
}, []);

function editor(box, modelo, salvar) {
  let g = blocos(modelo.itens).map(b => ({ cat: b.cat, itens: b.itens.map(({ n, ...i }) => i) }));
  box.innerHTML = `<div class="row"><label>Nome <input id="f-nome" size="34" value="${h(modelo.nome)}"></label>
    <label>Média <input id="f-media" type="number" min="0" max="100" value="${modelo.media ?? 70}"></label>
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
window.SanaFichas = { PADRAO, blocos, editor };
})();
