/* Qualidade mensal: indicadores automáticos + checklist PDCA (Manual 190, Fase 4). */
(() => {
const TAB = 'MONITORIA_CHECKLISTS', h = escapeHtml;
const FASES = [
  ['4.1 Coleta de indicadores (Check)', [['tempos', 'Verificar TME e TMA contra a meta de até 60s'], ['abandono', 'Medir abandono por dia e horário e sugerir ajuste de escala'], ['erros', 'Levantar rechamadas e endereços registrados errados']]],
  ['4.2 Auditoria de ligações e aderência ao POP', [['escutas', 'Revisar as 5 chamadas mais demoradas de cada turno por semana e marcar quando perderam o foco'], ['pilares', 'Conferir a Regra dos 3 Pilares (Onde, O quê, Risco) sem perguntas investigativas'], ['corte', 'Verificar as frases padrão de interrupção educada']]],
  ['4.3 Sistemas e gargalos (PDCA e 5 Porquês)', [['ruasTI', 'Enviar à TI as ruas não encontradas no SADE'], ['tripla', 'Auditar a tripla confirmação: referência fixa e cruzamento validados no mapa auxiliar'], ['porques', 'Aplicar os 5 Porquês nas falhas graves e demoras']]],
  ['4.4 Feedback, saúde da equipe e planejamento', [['retorno', 'Dar retorno individual a cada analista'], ['pausas', 'Conferir pausas após chamadas traumáticas'], ['ergonomia', 'Conferir headsets, cadeiras e telas'], ['plano', 'Definir a melhoria prioritária do próximo mês']]]
];
const KPIS = [['tme', 'TME (segundos)'], ['tma', 'TMA geral (segundos)'], ['despacho', 'Tempo de despacho (segundos)'], ['deslocamento', 'Tempo de deslocamento (min)'], ['abandono', 'Taxa de abandono (%)'], ['rechamadas', 'Rechamadas'], ['enderecos', 'Endereços errados']];
const DA_MONITORIA = ['tme', 'tma']; // só estes são pedidos na Nova monitoria; os demais são digitados aqui
const EQUIPES = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
window.SANA_KPIS = KPIS.filter(([k]) => DA_MONITORIA.includes(k));
const TEXTOS = [['pico', 'Dias e horários de maior abandono / ajuste de escala'], ['ruas', 'Ruas ausentes no SADE (uma por linha)'], ['p0', 'Falha analisada'], ['p1', '1º porquê'], ['p2', '2º porquê'], ['p3', '3º porquê'], ['p4', '4º porquê'], ['p5', '5º porquê (causa raiz)'], ['achados', 'Principais achados do mês'], ['prioridade', 'Ação prioritária para o próximo ciclo'], ['resp', 'Responsável e prazo da ação']];
const anterior = mes => { const [a, m] = mes.split('-').map(Number); return new Date(Date.UTC(a, m - 2, 1)).toISOString().slice(0, 7); };
const um = n => n == null ? '—' : Math.round(n * 10) / 10;

async function abrirQualidade() {
  const { turnos, tela, on, ver, acompanhamento, seg, mmss, media, imprimir } = window.SanaMon;
  const dlg = tela(`<div class="row"><input id="q-mes" type="month" value="${hojeISO().slice(0, 7)}"><select id="q-turno" aria-label="Equipe"><option value="Todos">Todas as equipes</option>${EQUIPES.map(t => `<option>${t}</option>`).join('')}</select>
    <input id="q-op" type="search" list="q-ops" placeholder="Funcionário: nome, e-mail ou matrícula"><datalist id="q-ops"></datalist>
    <select id="q-faixa" aria-label="Desempenho"><option value="">Qualquer desempenho</option><option value="exc">Excelente (90+)</option><option value="ade">Adequado (75 a 89)</option><option value="abx">Abaixo do padrão (menos de 75)</option><option value="zero">Com tolerância zero</option></select>
    <button class="btn" data-a="pdf">Imprimir / PDF</button><button class="btn" data-a="csv">Exportar CSV</button></div><div id="q">Carregando…</div>`);
  const box = dlg.querySelector('#q'), mesEl = dlg.querySelector('#q-mes'), turnoEl = dlg.querySelector('#q-turno'), opEl = dlg.querySelector('#q-op'), faixaEl = dlg.querySelector('#q-faixa');
  const { data, error } = await sb.from('MONITORIAS').select('id,operador_nome,operador_email,matricula,nota,modelo,respostas,criado_em,estagio').order('criado_em', { ascending: false }).limit(1000);
  if (error) return (box.textContent = 'Erro: ' + error.message);
  const todas = data.map(m => { const x = m.respostas?.x || {}; return { ...m, x, dia: x.data || new Date(m.criado_em).toLocaleDateString('sv') }; });
  let atual = [], pedido = 0;
  dlg.querySelector('#q-ops').innerHTML = [...new Map(todas.map(m => [m.operador_email, m.operador_nome]))].map(([e, n]) => `<option value="${h(e)}">${h(n)}</option>`).join('');

  const gerar = async () => {
    const n = ++pedido, mes = mesEl.value, turno = turnoEl.value, busca = norm(opEl.value.trim()), faixaOp = faixaEl.value;
    if (!mes) return;
    box.textContent = 'Carregando…';
    const doMes = k => todas.filter(m => m.nota != null && m.dia.startsWith(k) && (turno === 'Todos' || m.x.turno === turno) && (!busca || norm([m.operador_nome, m.operador_email, m.matricula].join(' ')).includes(busca)));
    const l = atual = doMes(mes), antes = media(doMes(anterior(mes)).map(m => +m.nota)), geral = media(l.map(m => +m.nota));
    const [r, r0] = await Promise.all([mes, anterior(mes)].map(k => sb.from(TAB).select('*').eq('mes', k).eq('turno', turno).maybeSingle()));
    if (n !== pedido) return;
    const d = r.data?.dados || {}, previa = r0.data?.dados?.prioridade;
    const tempos = l.map(m => seg(m.x.dur)).filter(s => s != null), tma = media(tempos);
    const zerou = m => m.modelo.itens.some((i, k) => i.elim && m.respostas[k] === 'nao');
    const crit = {}, ops = {};
    l.forEach(m => {
      m.modelo.itens.forEach((i, k) => {
        const v = m.respostas[k]; if (v !== 'sim' && v !== 'nao') return;
        const c = crit[i.t] ||= { elim: i.elim, falhas: 0, total: 0 }; c.total++; if (v === 'nao') c.falhas++;
      });
      (ops[m.operador_email] ||= { nome: m.operador_nome, email: m.operador_email, equipe: m.x.turno, matricula: m.matricula, notas: [], zeros: 0 }).notas.push(+m.nota); // lista vem da mais recente: vale a última equipe
      if (zerou(m)) ops[m.operador_email].zeros++;
    });
    const falhas = Object.entries(crit).filter(([, c]) => c.falhas).sort((a, b) => b[1].falhas / b[1].total - a[1].falhas / a[1].total).slice(0, 6);
    const ranking = Object.values(ops).map(o => ({ ...o, m: media(o.notas) })).sort((a, b) => a.m - b.m);
    const passa = { exc: o => o.m >= 90, ade: o => o.m >= 75 && o.m < 90, abx: o => o.m < 75, zero: o => o.zeros }[faixaOp];
    const listados = passa ? ranking.filter(passa) : ranking;
    const mediaKpi = (itens, k) => um(media(itens.map(m => m.x.kpi?.[k]).filter(v => v != null)));
    const porEquipe = turno !== 'Todos' || busca ? '' : `<h4>Comparativo por equipe</h4><table><tr><th>Equipe</th><th>Auditorias</th><th>Operadores</th><th>Média</th><th>TME (s)</th><th>TMA (s)</th><th>Tolerância zero</th></tr>${[...EQUIPES, ''].map(e => {
      const g = l.filter(m => e ? m.x.turno === e : !EQUIPES.includes(m.x.turno));
      return !e && !g.length ? '' : `<tr><td>${e || 'Sem equipe'}</td><td>${g.length}</td><td>${new Set(g.map(m => m.operador_email)).size}</td><td>${um(media(g.map(m => +m.nota)))}</td><td>${mediaKpi(g, 'tme')}</td><td>${mediaKpi(g, 'tma')}</td><td>${g.filter(zerou).length}</td></tr>`;
    }).join('')}</table>`;
    const longas = l.filter(m => seg(m.x.dur) != null).sort((a, b) => seg(b.x.dur) - seg(a.x.dur)).slice(0, 5);
    const faixa = f => l.filter(m => f(+m.nota)).length;
    const card = (t, v, cls = '') => `<div class="kpi ${cls}"><b>${v}</b><span>${t}</span></div>`;
    /* Preenchimento automático a partir das monitorias do mês. O que foi salvo tem prioridade. */
    const zeros = l.filter(zerou).length, fim = l.filter(m => m.estagio === 'Finalizada').length;
    const taxa = prefixo => { const c = Object.entries(crit).find(([t]) => t.startsWith(prefixo))?.[1]; return c ? `${c.falhas} falha(s) em ${c.total} avaliações` : 'sem avaliações'; };
    const auto = l.length ? {
      ruas: [...new Set(l.map(m => m.x.rua).filter(Boolean))].join('\n'),
      p0: falhas[0]?.[0] || '',
      achados: [`${l.length} auditoria(s), média ${um(geral)}.`, `Abaixo do padrão: ${faixa(v => v < 75)}. Tolerância zero: ${zeros}.`, tma == null ? '' : `TMA auditado: ${mmss(Math.round(tma))} (meta 60s).`, falhas.length ? 'Mais falhos: ' + falhas.slice(0, 3).map(([t]) => t).join('; ') + '.' : 'Sem falhas registradas.'].filter(Boolean).join('\n'),
      retorno: fim === l.length
    } : {};
    const val = k => (k === 'retorno' ? d[k] ?? auto[k] : d[k] || auto[k]) ?? '';
    const dica = {
      tempos: tma == null ? 'Sem durações registradas' : `TMA auditado: ${mmss(Math.round(tma))}`,
      escutas: `${tempos.length} chamada(s) com duração registrada`,
      pilares: `2.5 Coleta complementar: ${taxa('2.5')}`, corte: `3.2 Empatia e controle: ${taxa('3.2')}`,
      porques: `${zeros} ocorrência(s) de tolerância zero`, retorno: `${fim} de ${l.length} monitorias finalizadas`
    };
    box.innerHTML = `<h3>Qualidade 190 — ${mes.split('-').reverse().join('/')} · ${turno === 'Todos' ? 'Todas as equipes' : 'Equipe ' + turno}${busca ? ' · Funcionário: ' + h(opEl.value.trim()) : ''}</h3>
    ${previa ? `<p class="selo alerta">Prioridade definida no mês anterior: ${h(previa)}</p>` : ''}
    <div class="kpis">${card('Auditorias', l.length)}${card('Operadores', ranking.length)}${card(antes == null || geral == null ? 'Média' : `Média (${geral >= antes ? '▲' : '▼'} ${um(Math.abs(geral - antes))})`, um(geral), geral != null && geral < 75 ? 'mau' : '')}${card('TMA auditado (meta 60s)', tma == null ? '—' : mmss(Math.round(tma)), tma > 60 ? 'mau' : '')}${card('Dentro de 60s', tempos.length ? Math.round(tempos.filter(s => s <= 60).length / tempos.length * 100) + '%' : '—')}${card('Tolerância zero', l.filter(zerou).length, l.some(zerou) ? 'mau' : '')}</div>
    <p>Excelente: <b>${faixa(v => v >= 90)}</b> · Adequado: <b>${faixa(v => v >= 75 && v < 90)}</b> · Abaixo do padrão: <b>${faixa(v => v < 75)}</b></p>
    <h4>Indicadores do mês (central telefônica / CAD)</h4><p class="muted">TME e TMA: média do informado nas monitorias filtradas.${busca ? '' : ' Os demais são digitados aqui, conforme a central/CAD, e salvos junto com o checklist.'}</p><div class="kpis">${KPIS.map(([k, t]) => busca || DA_MONITORIA.includes(k) ? card(t, mediaKpi(l, k)) : `<div class="kpi"><label>${t}<input type="number" min="0" step="any" data-q="kpi_${k}" value="${h(d['kpi_' + k] ?? '')}" placeholder="${mediaKpi(l, k)}"></label></div>`).join('')}</div>
    ${porEquipe}
    <h4>Critérios que mais falham</h4>${falhas.map(([t, c]) => `<div class="barra"><span>${h(t)}${c.elim ? ' (tolerância zero)' : ''}: ${c.falhas}/${c.total}</span><i style="width:${Math.round(c.falhas / c.total * 100)}%"></i></div>`).join('') || '<p>Sem falhas registradas.</p>'}
    <h4>Operadores (menor média primeiro)</h4><table><tr><th>Operador</th><th>Matrícula</th><th>Equipe / turno</th><th>Auditorias</th><th>Média</th><th>Indicação</th><th></th></tr>${listados.map(o => `<tr><td>${h(o.nome)}<br><small>${h(o.email)}</small></td><td>${h(o.matricula || '—')}</td><td>${h(o.equipe || '—')}<br><small>${turnos[o.equipe] || ''}</small></td><td>${o.notas.length}</td><td>${um(o.m)}</td><!--i--><td class="${o.m < 75 || o.zeros ? 'late' : ''}">${o.zeros ? 'Feedback imediato (tolerância zero)' : o.m < 75 ? 'Trilha de reciclagem' : o.m < 90 ? 'Acompanhar' : 'Elogio'}</td><td><button class="btn" data-op="${h(o.email)}">Acompanhar</button></td></tr>`).join('') || '<tr><td colspan="7">Nenhum funcionário neste filtro.</td></tr>'}</table>
    <h4>5 chamadas mais demoradas do mês</h4><table>${longas.map(m => `<tr><td>${h(m.x.dur)}</td><td>${h(m.operador_nome)}</td><td>${h(m.x.protocolo || '—')}</td><td><button class="btn" data-ver="${m.id}">Abrir</button></td></tr>`).join('') || '<tr><td>Informe a duração nas monitorias.</td></tr>'}</table>
    ${busca ? '<p class="muted">O checklist mensal é da equipe. Limpe a busca de funcionário para vê-lo.</p>' : `<h3>Checklist mensal (PDCA)</h3>
    ${r.error ? `<p class="selo mau">Checklist indisponível: ${h(r.error.message)}. Rode supabase/checklist-mensal.sql.</p>` : ''}
    <button class="btn" data-a="auto">Atualizar com os dados das monitorias</button>
    <p id="q-prog"></p>${FASES.map(([t, itens]) => `<fieldset><legend><b>${t}</b></legend>${itens.map(([k, txt]) => `<label class="chk"><input type="checkbox" data-q="${k}" ${val(k) ? 'checked' : ''}> ${txt}</label>${dica[k] ? `<small class="hint">${h(dica[k])}</small>` : ''}`).join('')}</fieldset>`).join('')}
    <div class="form larga">${TEXTOS.map(([k, t]) => `<label>${t}<textarea rows="2" data-q="${k}" placeholder="${k === 'prioridade' && falhas[0] ? h('Sugestão: reforçar ' + falhas[0][0]) : ''}">${h(val(k))}</textarea></label>`).join('')}</div>
    <p>${r.data ? `Salvo por ${h(r.data.monitor || '')} em ${new Date(r.data.updated_at).toLocaleString('pt-BR')}` : 'Ainda não salvo.'}</p>
    <div class="rodape"><span></span><button class="btn pri" data-a="salvar" ${r.error ? 'disabled' : ''}>Salvar checklist e indicadores</button></div>`}`;
    const progresso = () => { const c = [...box.querySelectorAll('[type=checkbox]')]; box.querySelector('#q-prog').textContent = `Ciclo: ${c.filter(e => e.checked).length} de ${c.length} itens concluídos`; };
    box.onchange = busca ? null : progresso; if (!busca) progresso();
    box.querySelectorAll('[data-ver]').forEach(b => { b.onclick = () => ver(b.dataset.ver); });
    box.querySelectorAll('[data-op]').forEach(b => { b.onclick = () => acompanhamento(b.dataset.op, mes); });
    if (busca) return;
    box.querySelector('[data-a=auto]').onclick = () => {
      if (!l.length) return alert('Não há monitorias avaliadas neste mês/turno.');
      if (!confirm('Substituir ruas, falha analisada e achados pelos dados atuais?')) return;
      ['ruas', 'p0', 'achados'].forEach(k => { box.querySelector(`[data-q=${k}]`).value = auto[k]; });
      box.querySelector('[data-q=retorno]').checked = auto.retorno; progresso();
    };
    box.querySelector('[data-a=salvar]').onclick = async e => {
      const dados = { ...d, ...Object.fromEntries([...box.querySelectorAll('[data-q]')].map(c => [c.dataset.q, c.type === 'checkbox' ? c.checked : c.value.trim()])) };
      e.target.disabled = true;
      const s = await sb.from(TAB).upsert({ mes, turno, dados, monitor: user.email, updated_at: new Date().toISOString() });
      if (s.error) { e.target.disabled = false; return alert('Não salvou: ' + s.error.message); }
      alert('Checklist salvo.'); gerar();
    };
  };
  mesEl.onchange = turnoEl.onchange = opEl.onchange = faixaEl.onchange = gerar;
  on('[data-a=pdf]', () => imprimir(box, ['Assinatura do Monitor de Qualidade', 'Visto da Supervisão / Chefia Operacional']));
  on('[data-a=csv]', () => {
    // apóstrofo evita que o Excel execute texto como fórmula
    const cel = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const linhas = [['Data', 'Operador', 'E-mail', 'Matrícula', 'Equipe', 'Turno', 'Protocolo', 'Duração', 'Nota', 'Providência'], ...atual.map(m => [m.dia, m.operador_nome, m.operador_email, m.matricula, m.x.turno, turnos[m.x.turno], m.x.protocolo, m.x.dur, m.nota, m.x.providencia])];
    const url = URL.createObjectURL(new Blob(['\ufeff' + linhas.map(l => l.map(cel).join(';')).join('\r\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `qualidade-${mesEl.value}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  gerar();
}
window.abrirQualidade = abrirQualidade;
})();
