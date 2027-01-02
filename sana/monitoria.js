/* Monitorias de Qualidade: fichas, fluxo entre responsáveis, contestação e anexos. */
(() => {
const T = 'MONITORIAS', M = 'MONITORIA_MODELOS', B = 'monitorias', AN = 'MONITORIA_ANEXOS';
const EQ = 'OPERADOR_EQUIPE', EQUIPES = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
/* Horário de cada equipe: o mesmo de TURNOS em api/_equipe.js. */
const TURNOS = { Alpha: '00:00 às 06:20', Bravo: '06:00 às 12:20', Charlie: '12:00 às 18:20', Delta: '18:00 às 00:20' };
const OP = 'Aguardando o retorno do operador', FIM = 'Finalizada';
const h = escapeHtml, eu = () => user.email.toLowerCase(), gestao = () => CARGOS_GESTAO.includes(role);
const atrasada = m => m.prazo && m.estagio !== FIM && m.prazo < hojeISO();
let lista = [], dlg;

const css = document.createElement('style');
css.textContent = `#mon{width:min(960px,96vw);height:92vh;border:0;border-radius:12px;padding:16px;background:var(--paper,#fff);color:var(--ink,inherit);box-sizing:border-box}
#mon fieldset{border:1px solid var(--line);margin:8px 0}#mon .q{display:grid;grid-template-columns:minmax(0,1fr) 76px auto auto auto;gap:4px;align-items:center;border-bottom:1px solid var(--line);padding:4px 0}#mon .q [data-k=desc]{grid-column:1/-1;font-size:12px}
#mon .rodape{position:sticky;bottom:-16px;background:var(--paper,#fff);display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;font-weight:700}
#mon .form{display:grid;gap:8px;max-width:460px}#mon .form label{display:grid}#mon th{text-align:left;padding:14px 7px 4px}
#mon .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}#mon .kpi{border:1px solid var(--line);border-radius:8px;padding:10px}#mon .kpi b{display:block;font-size:22px}#mon .kpi.mau b{color:#dc2626}#mon .kpis label{display:grid}
#mon{overflow-x:hidden}#mon *{box-sizing:border-box}#mon input,#mon select,#mon textarea{min-width:0;font:inherit}
#mon .kpis label{display:flex;flex-direction:column;justify-content:space-between;gap:4px;min-width:0}#mon .kpis input{width:100%;margin:0}#mon fieldset{min-width:0}#mon .form textarea{width:100%;margin:0}
#mon .hint{display:block;margin:0 0 4px 26px;color:var(--muted);font-size:12px}
@media(max-width:600px){#mon table{display:block;overflow-x:auto}#mon fieldset{padding:6px}}
#mon{padding-top:0}#mon .fixo{position:sticky;top:0;z-index:2;background:var(--paper,#fff);justify-content:flex-start;margin:0 0 8px;padding:12px 0 8px}
#mon .envio{justify-content:flex-start;align-items:end;width:100%;border:0}#mon .envio label{display:grid;flex:1;max-width:420px}#mon .nota-envio{width:100%;color:var(--muted)}
#mon .barra{margin:6px 0}#mon .barra i{display:block;height:8px;background:#dc2626;border-radius:4px}#mon .chk{display:block}#mon .form.larga{max-width:none}
@media(max-width:600px){#mon .q{grid-template-columns:76px 1fr auto auto}#mon .q [data-k=t]{grid-column:1/-1}}
#mon::backdrop{background:#0007}#mon input,#mon select,#mon textarea{padding:6px;margin:3px;border:1px solid #cbd5e1;border-radius:6px;max-width:100%;background:transparent;color:inherit}
#mon table{width:100%;border-collapse:collapse}#mon td{padding:7px;border-bottom:1px solid #8884}#mon tr[data-id]{cursor:pointer}#mon .late{color:#dc2626;font-weight:700}#mon .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}`;
document.head.append(css);

const ok = ({ data, error }) => { if (error) { alert('Erro: ' + error.message); throw error; } return data; };
function tela(html) {
  if (!dlg) { dlg = Object.assign(document.createElement('dialog'), { id: 'mon' }); dlg.onclose = () => central(); document.body.append(dlg); }
  dlg.innerHTML = `<div class="row fixo"><button class="btn" data-a="lista">Monitorias</button>${gestao() ? '<button class="btn" data-a="fichas">Fichas</button><button class="btn" data-a="acomp">Acompanhamento</button><button class="btn" data-a="qual">Qualidade mensal</button><button class="btn pri" data-a="nova">+ Nova monitoria</button>' : ''}<button class="btn" data-a="x" style="margin-left:auto" aria-label="Fechar painel">✕ Fechar</button></div>${html}`;
  if (!dlg.open) dlg.showModal();
  on('[data-a=x]', () => dlg.close()); on('[data-a=lista]', abrir); on('[data-a=fichas]', fichas); on('[data-a=nova]', nova); on('[data-a=acomp]', acompanhamento); on('[data-a=qual]', () => abrirQualidade());
}
const on = (s, fn) => dlg.querySelectorAll(s).forEach(e => { e.onclick = () => fn(e); });
const v = id => dlg.querySelector('#' + id)?.value.trim() || '';

const dt = d => d ? new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
let pessoas = [];
const quem = e => e ? pessoas.find(p => p.email === e)?.nome || e.split('@')[0] : '—';
const titulo = c => c ? c[0].toUpperCase() + c.slice(1) : 'Cargo ainda não registrado';
async function carregarPessoas() {
  if (!gestao()) return true;
  const { data: { session } } = await sb.auth.getSession();
  const salvo = JSON.parse(sessionStorage.getItem('pessoas:' + eu()) || 'null');
  if (salvo && Date.now() - salvo.em < 6e5) { pessoas = salvo.pessoas; return true; }
  const j = await fetch('/api/pessoas', { headers: { Authorization: `Bearer ${session.access_token}` } }).then(r => r.ok ? r.json() : null).catch(() => null);
  if (j) { pessoas = j.pessoas; sessionStorage.setItem('pessoas:' + eu(), JSON.stringify({ pessoas, em: Date.now() })); }
  return !!j;
}
/* <option>s das contas de gestão (ou sem cargo registrado), agrupadas por cargo. */
function opcoes(fora) {
  const g = {};
  pessoas.filter(p => p.email !== fora && (!p.cargo || CARGOS_GESTAO.includes(p.cargo))).forEach(p => (g[titulo(p.cargo)] ||= []).push(p));
  return Object.entries(g).map(([c, l]) => `<optgroup label="${h(c)}">${l.map(p => `<option value="${h(p.email)}">${h(p.nome || p.email)} — ${h(c)}</option>`).join('')}</optgroup>`).join('');
}
function prazo(m) {
  if (!m.prazo) return ['', 'Sem prazo'];
  const br = m.prazo.split('-').reverse().join('/');
  if (m.estagio === FIM) return new Date(m.finalizado_em || m.updated_at).toLocaleDateString('sv') <= m.prazo ? ['bom', 'Finalizada no prazo'] : ['mau', 'Finalizada fora do prazo'];
  const d = Math.round((Date.parse(m.prazo) - Date.parse(hojeISO())) / 864e5);
  return d < 0 ? ['mau', `Atrasada há ${-d} dia(s), venceu ${br}`] : d === 0 ? ['alerta', 'Vence hoje'] : [d <= 2 ? 'alerta' : 'bom', `No prazo, ${d} dia(s), até ${br}`];
}
function ficha(m) {
  const passo = { 'Aguardando monitoria': 0, 'Enviado ao Supervisor': 1, [OP]: 2, Contestada: 2, [FIM]: 3 }[m.estagio] ?? 0;
  const etapas = ['Monitoria', 'Revisão', 'Operador', 'Finalizada'].map((n, i) =>
    `<li class="${i === passo ? (m.estagio === 'Contestada' ? 'atual volta' : 'atual') : i < passo && (i !== 1 || m.revisado_por) ? 'feito' : ''}">${n}</li>`).join('');
  const [cls, txt] = prazo(m);
  const rev = m.revisado_por ? `Revisada por ${h(quem(m.revisado_por))} em ${dt(m.revisado_em)}` : m.estagio === 'Enviado ao Supervisor' ? 'Aguardando revisão' : 'Sem revisão';
  return `<ol class="etapas">${etapas}</ol><p class="selos"><span class="selo ${cls}">${txt}</span><span class="selo ${m.estagio === 'Contestada' ? 'mau' : ''}">${h(m.estagio)}</span>${m.devolucoes ? `<span class="selo alerta">Voltou ${m.devolucoes}×</span>` : ''}</p>
  <dl><div><dt>Nome completo do operador</dt><dd><b>${h(m.operador_nome)}</b></dd></div><div><dt>E-mail</dt><dd>${h(m.operador_email || '—')}</dd></div><div><dt>Matrícula</dt><dd>${h(m.matricula || '—')}</dd></div><div><dt>Equipe</dt><dd>${h(m.respostas?.x?.turno || '—')}</dd></div><div><dt>Turno</dt><dd>${TURNOS[m.respostas?.x?.turno] || '—'}</dd></div>${m.respostas?.x?.chamada ? `<div><dt>Chamada</dt><dd>${h(m.respostas.x.chamada)} · ${h((m.respostas.x.data || '').split('-').reverse().join('/'))} ${h(m.respostas.x.hora || '')}</dd></div>` : ''}<div><dt>Com quem está</dt><dd>${m.estagio === FIM ? 'Encerrada' : h(quem(m.responsavel))}</dd></div><div><dt>Enviada por</dt><dd>${h(quem(m.enviado_por))}, ${dt(m.enviado_em)}</dd></div>
  <div><dt>Criada por</dt><dd>${h(quem(m.criador))}, ${dt(m.criado_em)}</dd></div><div><dt>Revisão</dt><dd>${rev}</dd></div>
  <div><dt>Nota</dt><dd>${m.nota == null ? 'Sem nota' : `${m.nota} ${m.aprovado ? '(aprovado)' : '(reprovado)'}`}</dd></div><div><dt>Última movimentação</dt><dd>${dt(m.updated_at)}</dd></div></dl>`;
}
const FILTROS = {
  todas: ['Todas', () => true], meu: ['Comigo', m => m.responsavel === eu() && m.estagio !== FIM], atraso: ['Atrasadas', atrasada],
  revisao: ['Em revisão', m => m.estagio === 'Enviado ao Supervisor'], operador: ['Com o operador', m => m.estagio === OP],
  alerta: ['Notas divergentes', m => !!m.respostas?.x?.alerta],
  volta: ['Contestadas', m => m.estagio === 'Contestada'], fim: ['Finalizadas', m => m.estagio === FIM]
};
let filtro = 'todas', termo = '', vez = 0, visiveis = 20;
async function central() {
  const el = $('central'), n = ++vez;
  if (!window.sessaoPronta) return;
  if (!user) {
    el.innerHTML = '<div class="entrar"><h2>Central de monitoria</h2><p>Conecte-se para acompanhar suas monitorias, prazos e devolutivas.</p><button class="btn pri">Conectar</button></div>';
    el.querySelector('button').onclick = exigirLogin; return;
  }
  const gente = pessoas.length ? null : carregarPessoas(); // em paralelo com a lista
  const chave = 'mon:' + eu(), salva = JSON.parse(sessionStorage.getItem(chave) || 'null');
  if (salva) { lista = salva; desenhar(el); } // mostra na hora o que já se tinha e atualiza depois
  const { data, error } = await sb.from(T).select('id,titulo,operador_nome,operador_email,matricula,nota,aprovado,estagio,responsavel,criador,prazo,updated_at,criado_em,enviado_por,enviado_em,revisado_por,revisado_em,devolucoes,finalizado_em,x:respostas->x').order('updated_at', { ascending: false }).limit(200);
  if (n !== vez) return;
  if (error) { el.innerHTML = `<p class="selo mau">Não foi possível carregar: ${h(error.message)}. Rode supabase/monitoria-v2.sql no SQL Editor.</p>`; return; }
  lista = data.map(({ x, ...m }) => ({ ...m, respostas: { x: x || {} } }));
  sessionStorage.setItem(chave, JSON.stringify(lista));
  desenhar(el);
  gente?.then(() => { if (n === vez) desenhar(el); }); // os nomes chegam sem travar a tela
}
function desenhar(el) {
  el.innerHTML = `<header class="topo"><h2>Central de monitoria</h2>${gestao() ? '<button class="btn" data-c="fichas">Fichas</button><button class="btn" data-c="acomp">Acompanhamento</button><button class="btn" data-c="qual">Qualidade mensal</button><button class="btn pri" data-c="nova">Nova monitoria</button>' : ''}${['gerente', 'suporte', 'desenvolvedor'].includes(role) ? '<button class="btn" data-c="arq">Extrato e limpeza</button>' : ''}<button class="btn" data-c="att">Atualizar</button></header>
  <nav class="filtros">${Object.entries(FILTROS).map(([k, [nome, f]]) => `<button data-f="${k}" class="${k === 'atraso' ? 'mau' : ''}"><b>${lista.filter(f).length}</b>${nome}</button>`).join('')}</nav>
  <input type="search" class="procura" placeholder="Operador, matrícula, ficha ou e-mail de quem enviou"><div class="fila"></div>`;
  const pintar = () => {
    el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === filtro));
    const r = lista.filter(FILTROS[filtro][1]).filter(m => norm([m.operador_nome, m.operador_email, m.matricula, m.titulo, m.enviado_por, m.responsavel].join(' ')).includes(norm(termo)));
    el.querySelector('.fila').innerHTML = r.slice(0, visiveis).map(m => `<section class="mon ${prazo(m)[0]}"><div class="topo"><div><h3>${h(m.operador_nome)}</h3><small>${h(m.titulo)}${m.matricula ? ', matrícula ' + h(m.matricula) : ''}</small></div><button class="btn" data-id="${m.id}">Abrir</button></div>${ficha(m)}</section>`).join('') || '<p class="muted">Nenhuma monitoria neste filtro.</p>';
    if (r.length > visiveis) {
      el.querySelector('.fila').insertAdjacentHTML('beforeend', `<button class="btn" data-mais>Mostrar mais (${r.length - visiveis})</button>`);
      el.querySelector('[data-mais]').onclick = () => { visiveis += 20; pintar(); };
    }
    el.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => ver(b.dataset.id); });
  };
  el.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { filtro = b.dataset.f; pintar(); }; });
  const q = el.querySelector('.procura'); q.value = termo; q.oninput = () => { termo = q.value; pintar(); };
  el.querySelector('[data-c=att]').onclick = central;
  const arq = el.querySelector('[data-c=arq]'); if (arq) arq.onclick = () => abrirArquivo();
  if (gestao()) { el.querySelector('[data-c=fichas]').onclick = fichas; el.querySelector('[data-c=nova]').onclick = nova; el.querySelector('[data-c=acomp]').onclick = acompanhamento; el.querySelector('[data-c=qual]').onclick = () => abrirQualidade(); }
  pintar();
  window.pedidosAcesso?.(el);
}
function abrir() { if (dlg?.open) return dlg.close(); return central(); }

/* Dados da auditoria e devolutiva: ficam em respostas.x (sem coluna nova). */
const PROVIDENCIAS = ['Manutenção na escala / Elogio', 'Feedback corretivo em sala', 'Trilha de reciclagem técnica'];
const CAMPOS = [['rua', 'Rua ausente no SADE (se houver)'], ['protocolo', 'Protocolo CAD'], ['turno', 'Equipe', EQUIPES], ['data', 'Data da ligação', 'date'], ['dur', 'Duração (mm:ss)'], ['periodo', 'Período', ['Dia útil', 'Fim de semana / Pico']], ['tipo', 'Tipo', ['Áudio retrospectivo', 'Tempo real (escuta ativa)']], ['fortes', 'Pontos fortes e não conformidades', 'area'], ['acao', 'Ação corretiva acordada', 'area'], ['providencia', 'Providência gerencial', PROVIDENCIAS]];
const campos = (x, edita) => `<div class="form">${CAMPOS.map(([k, nome, t]) => {
  const a = `data-x="${k}" ${edita ? '' : 'disabled'}`, val = h(x[k] || '');
  return `<label>${nome}${Array.isArray(t) ? `<select ${a}><option value="">—</option>${t.map(o => `<option ${x[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : t === 'area' ? `<textarea rows="3" ${a}>${val}</textarea>` : `<input type="${t || 'text'}" value="${val}" ${a}>`}</label>`;
}).join('')}</div>`;

const seg = d => { const m = /^(\d+):([0-5]?\d)$/.exec(d || ''); return m ? +m[1] * 60 + +m[2] : null; };
const mmss = s => `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
const media = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;

/* Visto ou assinatura obrigatórios antes de a monitoria mudar de mãos. Resolve null se cancelar. */
function assinar(acao) {
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.style.cssText = 'width:min(380px,94vw);border:0;border-radius:12px;padding:16px';
    d.innerHTML = `<p style="margin-top:0"><b>${h(acao)}</b><br><small>${h(eu())}</small></p>
      <label><input type="checkbox"> Li a monitoria e dou meu visto</label>
      <p style="margin:10px 0 4px"><small>Ou assine abaixo:</small></p>
      <canvas width="340" height="110" style="width:100%;background:#fff;border:1px dashed #888;touch-action:none"></canvas>
      <p role="alert" style="color:#dc2626"></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" value="ok">Confirmar</button><button class="btn" value="limpar">Limpar</button><button class="btn" value="x">✕ Cancelar</button></div>`;
    const c = d.querySelector('canvas'), g = c.getContext('2d'), visto = d.querySelector('input');
    let desenhando = false, tracos = 0, saida = null;
    const ponto = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    c.onpointerdown = e => { desenhando = true; c.setPointerCapture(e.pointerId); g.lineWidth = 2; g.lineCap = 'round'; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(...ponto(e)); };
    c.onpointermove = e => { if (!desenhando) return; g.lineTo(...ponto(e)); g.stroke(); tracos++; };
    c.onpointerup = c.onpointercancel = () => { desenhando = false; };
    d.querySelectorAll('button').forEach(b => { b.onclick = () => {
      if (b.value === 'limpar') { g.clearRect(0, 0, c.width, c.height); tracos = 0; return; }
      if (b.value === 'ok') {
        const assinou = tracos > 5;
        if (!assinou && !visto.checked) return (d.querySelector('[role=alert]').textContent = 'Marque o visto ou assine.');
        saida = { visto: true, ...(assinou && { assinatura: c.toDataURL('image/png') }) };
      }
      d.close();
    }; });
    d.onclose = () => { d.remove(); res(saida); };
    document.body.append(d); d.showModal();
  });
}
const rubrica = x => !x.visto ? '' : /^data:image\/png;base64,[\w+/=]+$/.test(x.assinatura || '') ? `<img src="${x.assinatura}" alt="Assinatura" style="display:block;max-width:220px;background:#fff">` : '<small>✔ Visto registrado</small>';

/* Impressão: troca os campos pelos valores e acrescenta as assinaturas. */
function imprimir(box, assinaturas) {
  const w = window.open('', '_blank'); if (!w) return alert('Permita pop-ups para imprimir.');
  const c = box.cloneNode(true), orig = box.querySelectorAll('input,textarea,select');
  c.querySelectorAll('input,textarea,select').forEach((e, i) => e.replaceWith(Object.assign(document.createElement('div'), { textContent: e.type === 'checkbox' ? (orig[i].checked ? '☑' : '☐') : orig[i].value || '—', className: e.type === 'checkbox' ? 'x' : 'v' })));
  c.querySelectorAll('button').forEach(e => e.remove());
  w.document.write(`<meta charset="utf-8"><title>Qualidade 190</title><style>body{font:12px sans-serif;margin:24px}table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border:1px solid #999;padding:4px;text-align:left}.x{display:inline;margin-right:6px}.v{white-space:pre-wrap;border-bottom:1px solid #999;margin-bottom:6px}label{display:block;margin:3px 0}.kpis{display:flex;flex-wrap:wrap;gap:10px}.kpi{border:1px solid #999;padding:6px}.kpi b{display:block;font-size:18px}.barra i{display:none}</style>${c.innerHTML}${assinaturas.map(a => `<p style="margin-top:44px">______________________________<br>${a}</p>`).join('')}`);
  w.document.close(); w.focus(); w.print();
}

/* Ficha de Acompanhamento Individual: consolida as monitorias do operador no mês. */
async function acompanhamento(email, mesIni) {
  const ops = new Map(lista.filter(m => m.operador_email).map(m => [m.operador_email, m.operador_nome]));
  tela(`<div class="row"><select id="op">${[...ops].map(([e, n]) => `<option value="${h(e)}">${h(n)}</option>`).join('')}</select><input id="mes" type="month" value="${typeof mesIni === 'string' ? mesIni : hojeISO().slice(0, 7)}"><button class="btn" data-a="imprimir">Imprimir / PDF</button></div><div id="rel"></div>`);
  const box = dlg.querySelector('#rel');
  if (typeof email === 'string') dlg.querySelector('#op').value = email;
  let pedido = 0;
  const gerar = async () => {
    const n = ++pedido; box.textContent = 'Carregando…';
    const todas = ok(await sb.from(T).select('id,operador_email,matricula,nota,modelo,respostas,criado_em').eq('operador_email', v('op')).order('criado_em', { ascending: false }).limit(200));
    if (n !== pedido) return;
    const l = todas.map(m => ({ ...m, x: m.respostas?.x || {} })).map(m => ({ ...m, dia: m.x.data || new Date(m.criado_em).toLocaleDateString('sv') })).filter(m => m.nota != null && m.dia.startsWith(v('mes')));
    if (!l.length) return (box.innerHTML = '<p>Nenhuma monitoria avaliada neste mês.</p>');
    const geral = Math.round(media(l.map(m => +m.nota)) * 10) / 10, tempos = l.map(m => seg(m.x.dur)).filter(s => s != null);
    const zeros = [], soma = {};
    l.forEach(m => m.modelo.itens.forEach((i, k) => {
      const r = m.respostas[k];
      if (i.elim) { if (r === 'nao') zeros.push(`${i.t} (${m.x.protocolo || m.dia})`); return; }
      if (r !== 'sim' && r !== 'nao') return;
      const s = soma[i.cat || 'Geral'] ||= [0, 0]; s[1] += i.pts; if (r === 'sim') s[0] += i.pts;
    }));
    const juntar = k => l.filter(m => m.x[k]).map(m => `<li>${h(m.x[k])}</li>`).join('') || '<li>—</li>';
    box.innerHTML = `<h3>Ficha de Acompanhamento Individual — ${h(ops.get(v('op')))}</h3>
      <p>E-mail: ${h(l[0].operador_email)} · Matrícula: ${h(l[0].matricula || '—')} · Equipe: ${h(l[0].x.turno || '—')} · Turno: ${TURNOS[l[0].x.turno] || '—'}</p>
      <p>Período: ${v('mes').split('-').reverse().join('/')} · Auditorias: ${l.length}</p>
      <p><b>Média: ${geral} / 100</b> (${SanaFichas.classe(geral)}) · TMA: ${tempos.length ? mmss(Math.round(media(tempos))) : '—'}</p>
      <p><b>Tolerância zero:</b> ${zeros.length ? h(zeros.join('; ')) : 'Nenhuma'}</p>
      <table><tr><th>Bloco</th><th>Aproveitamento</th></tr>${Object.entries(soma).map(([c, [a, b]]) => `<tr><td>${h(c)}</td><td>${b ? Math.round(a / b * 100) + '%' : '—'}</td></tr>`).join('')}</table>
      <table><tr><th>Data</th><th>Protocolo</th><th>Duração</th><th>Nota</th><th>Providência</th><th></th></tr>${l.map(m => `<tr><td>${m.dia.split('-').reverse().join('/')}</td><td>${h(m.x.protocolo || '—')}</td><td>${h(m.x.dur || '—')}</td><td>${m.nota}</td><td>${h(m.x.providencia || '—')}</td><td><button class="btn" data-ver="${m.id}">Abrir</button></td></tr>`).join('')}</table>
      <h4>Pontos observados</h4><ul>${juntar('fortes')}</ul><h4>Ações corretivas acordadas</h4><ul>${juntar('acao')}</ul>`;
    on('[data-ver]', b => ver(b.dataset.ver));
  };
  dlg.querySelector('#op').onchange = dlg.querySelector('#mes').onchange = gerar;
  on('[data-a=imprimir]', () => imprimir(box, ['Supervisor / Auditor de Qualidade', 'Ciente do operador (data: ___/___/____)']));
  if (ops.size) gerar(); else box.innerHTML = '<p>Ainda não há monitorias.</p>';
}

/* Fichas e criação de monitoria (montador em fichas.js). */
const carregarFichas = async () => ok(await sb.from(M).select('*').order('nome'));
async function fichas(id) {
  const f = await carregarFichas(), atual = f.find(x => x.id === id), P = SanaFichas.PADRAO;
  tela(`<div class="row"><select id="sel"><option value="">Nova ficha (a partir do modelo)</option><option value="vazia">Nova ficha em branco</option>${f.map(x => `<option value="${x.id}">${h(x.nome)}</option>`).join('')}</select>
  ${atual ? '<button class="btn" data-a="copiar">Duplicar</button><button class="btn" data-a="apagar">Apagar</button>' : ''}</div><div id="ed"></div>`);
  const sel = dlg.querySelector('#sel');
  const montar = (mod, idFicha) => SanaFichas.editor(dlg.querySelector('#ed'), mod, async d => {
    const r = ok(await sb.from(M).upsert({ ...(idFicha && { id: idFicha }), ...d }).select('id').single());
    alert('Ficha salva.'); await fichas(r.id);
  });
  sel.value = atual?.id || '';
  sel.onchange = () => sel.value === 'vazia' ? montar({ nome: '', media: 70, itens: [{ t: '', pts: 5 }] }) : sel.value ? fichas(sel.value) : montar(P);
  montar(atual || P, atual?.id);
  on('[data-a=copiar]', () => { sel.value = ''; montar({ ...atual, nome: atual.nome + ' (cópia)' }); dlg.querySelectorAll('[data-a=copiar],[data-a=apagar]').forEach(b => b.remove()); });
  on('[data-a=apagar]', async () => {
    if (!confirm('Apagar esta ficha? As monitorias já criadas não mudam.')) return;
    if (!ok(await sb.from(M).delete().eq('id', atual.id).select('id')).length) return alert('Sem permissão para apagar.');
    fichas();
  });
}

async function nova() {
  const f = [...await carregarFichas(), SanaFichas.PADRAO];
  await carregarPessoas();
  const equipeDe = new Map(((await sb.from(EQ).select('email,equipe')).data || []).map(e => [e.email, e.equipe]));
  const ops = new Map([...pessoas.filter(p => p.nome).map(p => [p.email, { operador_email: p.email, operador_nome: p.nome }]), ...lista.filter(m => m.operador_email).map(m => [m.operador_email, m])]);
  tela(`<div class="form"><label>Ficha <select id="f">${f.map((x, i) => `<option value="${i}">${h(x.nome)}</option>`).join('')}</select></label>
  <label>E-mail do operador <input id="oe" type="email" list="ops"></label><datalist id="ops">${[...ops.values()].map(m => `<option value="${h(m.operador_email)}">${h(m.operador_nome)}</option>`).join('')}</datalist>
  <label>Nome completo do operador <input id="on"></label><label>Matrícula <input id="om"></label><label>Equipe do operador <select id="tu"><option value="">Escolha…</option>${EQUIPES.map(e => `<option value="${e}">${e} — turno das ${TURNOS[e]}</option>`).join('')}</select></label>
  <label>Data da chamada <input id="cd" type="date" max="${hojeISO()}"></label><label>Hora da chamada <input id="ch" type="time" step="1"></label><label>ID da chamada <input id="ci" maxlength="60"></label>
  <h4>Anexos da chamada</h4><small>Depois de criada a monitoria, os anexos não podem ser alterados.</small>
  <label>Link de áudio ou vídeo <input id="link" type="url" placeholder="https://…"></label><label>Arquivos de áudio ou imagem (o áudio é comprimido antes do envio) <input id="arq" type="file" accept="audio/*,image/*" multiple></label>
  <h4>Indicadores (central telefônica / CAD)</h4><div class="kpis">${window.SANA_KPIS.map(([k, t]) => `<label>${t}<input type="number" min="0" step="any" data-kpi="${k}"></label>`).join('')}</div>
  <label>Prazo (vazio = o da ficha) <input id="pz" type="date"></label><label>Supervisor que dará a 1ª nota <select id="mo"><option value="">Escolha…</option>${opcoes(eu())}</select></label>
  <button class="btn pri" data-a="criar">Criar e enviar para nota</button></div>`);
  dlg.querySelector('#oe').onchange = e => { const email = e.target.value.trim().toLowerCase(), m = ops.get(email); dlg.querySelector('#tu').value = equipeDe.get(email) || ''; if (m) { dlg.querySelector('#on').value = m.operador_nome; dlg.querySelector('#om').value = m.matricula || ''; } };
  on('[data-a=criar]', async b => {
    const x = f[v('f')], mo = v('mo').toLowerCase(), oe = v('oe').toLowerCase();
    if (!v('on') || !oe.includes('@')) return alert('Informe nome e e-mail do operador.');
    if (!v('tu')) return alert('Escolha a equipe do operador.');
    if (!v('cd') || !v('ch') || !v('ci')) return alert('Informe data, hora e ID da chamada.');
    if (!mo) return alert('Escolha o supervisor que dará a 1ª nota.');
    const link = v('link'), arquivos = [...dlg.querySelector('#arq').files];
    if (link && !/^https:\/\//i.test(link)) return alert('O link precisa começar com https://');
    if (arquivos.some(a => !/^(audio|image)\//.test(a.type) || (a.type.startsWith('audio/') && a.size > 40 * 1048576))) return alert('Só imagem ou áudio de até 40 MB. Vídeo: use um link.');
    const kpi = Object.fromEntries([...dlg.querySelectorAll('[data-kpi]')].filter(e => e.value !== '').map(e => [e.dataset.kpi, +e.value]));
    const d = new Date(); d.setDate(d.getDate() + (x.validade_dias || 0));
    b.disabled = true;
    const r = await sb.from(T).insert({ titulo: x.nome, modelo: { media: x.media, itens: x.itens }, operador_nome: v('on'), operador_email: oe, matricula: v('om'), respostas: { x: { turno: v('tu'), data: v('cd'), hora: v('ch'), chamada: v('ci'), kpi } }, criador: eu(), responsavel: mo, cadeia: [eu()], envolvidos: [...new Set([eu(), mo])], estagio: 'Enviado ao Supervisor', prazo: v('pz') || (x.validade_dias ? d.toLocaleDateString('sv') : null), historico: [{ em: new Date().toISOString(), por: eu(), oque: 'Criou e enviou para a 1ª nota de ' + quem(mo) }] }).select('id').single();
    if (r.error) { b.disabled = false; return alert('Erro: ' + r.error.message); }
    if (equipeDe.get(oe) !== v('tu')) {
      const { error } = await sb.from(EQ).upsert({ email: oe, equipe: v('tu') });
      if (error) alert('Monitoria criada, mas a equipe não foi salva no cadastro: ' + error.message);
    }
    try { await anexar(r.data.id, link, arquivos); } catch (e) { alert('Monitoria criada, mas um anexo falhou. Anexe de novo na tela seguinte. ' + (e.message || '')); }
    ver(r.data.id);
  });
}
async function anexar(id, link, arquivos) {
  if (link) ok(await sb.from(AN).insert({ monitoria_id: id, nome: 'Link', tipo: 'link', url: link }));
  for (const original of arquivos) {
    const a = await comprimir(original);
    if (a.size > 5 * 1048576) throw new Error(`${original.name}: maior que 5 MB.`);
    const p = `${id}/${crypto.randomUUID()}.${a.name.split('.').pop().replace(/\W/g, '')}`;
    ok(await sb.storage.from(B).upload(p, a, { contentType: a.type }));
    ok(await sb.from(AN).insert({ monitoria_id: id, nome: original.name.slice(0, 40), tipo: a.type.startsWith('image/') ? 'imagem' : 'audio', path: p }));
  }
}

function calcular(mod, r) {
  let tem = 0, max = 0, fora = false;
  mod.itens.forEach((i, n) => { if (r[n] === 'na') return; if (i.elim) { fora ||= r[n] === 'nao'; return; } max += i.pts; if (r[n] === 'sim') tem += i.pts; });
  const nota = fora ? 0 : max ? Math.round(tem / max * 1000) / 10 : 100;
  return { nota, aprovado: !fora && nota >= mod.media };
}

const carregarScript = src => new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = Object.assign(document.createElement('script'), { src, onload: res, onerror: () => { s.remove(); rej(new Error('Sem acesso ao ' + src)); } }); document.head.append(s); });

/* Áudio vira MP3 mono 16 kHz / 24 kbps (cerca de 180 KB por minuto). Se não der, segue o original. */
async function comprimirAudio(file) {
  try {
    await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js');
    const ctx = new OfflineAudioContext(1, 1, 16000);
    const som = await ctx.decodeAudioData(await file.arrayBuffer());
    const canais = Array.from({ length: som.numberOfChannels }, (_, i) => som.getChannelData(i));
    const pcm = new Int16Array(som.length);
    for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-1, Math.min(1, canais.reduce((t, c) => t + c[i], 0) / canais.length)) * 32767;
    const enc = new lamejs.Mp3Encoder(1, 16000, 24), partes = [];
    for (let i = 0; i < pcm.length; i += 1152) {
      partes.push(enc.encodeBuffer(pcm.subarray(i, i + 1152)));
      if (i % (1152 * 200) === 0) await new Promise(r => setTimeout(r)); // não trava a tela
    }
    partes.push(enc.flush());
    const mp3 = new File(partes, file.name.replace(/\.\w+$/, '') + '.mp3', { type: 'audio/mpeg' });
    return mp3.size < file.size ? mp3 : file;
  } catch (e) { console.warn('Áudio enviado sem compressão:', e); return file; }
}

async function comprimir(file) {
  if (file.type.startsWith('audio/')) return comprimirAudio(file);
  if (!file.type.startsWith('image/')) return file;
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(b => res(new File([b], file.name.replace(/\.\w+$/, '.webp'), { type: 'image/webp' })), 'image/webp', .8));
}

/* Anexos: gestão abre quando quiser; operador, uma única vez, sem botão de baixar. */
async function anexos(id) {
  const l = ok(await sb.rpc('anexos_de', { p_monitoria: id })), box = dlg.querySelector('#anx');
  box.dataset.qtd = l.length;
  box.innerHTML = l.map(a => `<div class="row"><b>${h(a.nome)}</b> <small>${a.tipo}${a.visto_em ? ' · visto pelo operador em ' + new Date(a.visto_em).toLocaleString('pt-BR') : ''}</small>
    ${gestao() || !a.visto_em ? `<button class="btn btn-xs" data-ver="${a.id}">${gestao() ? 'Abrir' : 'Ver (uma única vez)'}</button>` : ''}
    ${gestao() ? `${a.visto_em ? `<button class="btn btn-xs" data-lib="${a.id}">Liberar de novo</button>` : ''}` : ''}</div>`).join('') || 'nenhum';
  on('[data-ver]', b => mostrar(b.dataset.ver, id));
  on('[data-lib]', async b => { ok(await sb.from(AN).update({ visto_em: null }).eq('id', b.dataset.lib)); anexos(id); });
}
async function mostrar(anexo, id) {
  if (!gestao() && !confirm('Você só poderá abrir este anexo UMA vez. Abrir agora?')) return;
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch('/api/anexo', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ id: anexo }) });
  const j = await r.json();
  if (!r.ok) return alert(j.error);
  const local = j.tipo === 'link' ? null : URL.createObjectURL(await (await fetch(j.url, { cache: 'no-store' })).blob());
  const d = document.createElement('dialog');
  d.style.cssText = 'max-width:92vw;max-height:92vh;user-select:none';
  const midia = j.tipo === 'imagem' ? `<img src="${local}" draggable="false" style="max-width:80vw;max-height:70vh">`
    : j.tipo === 'audio' ? `<audio src="${local}" controls controlslist="nodownload noplaybackrate" autoplay></audio>`
    : `<a href="${h(j.url)}" target="_blank" rel="noopener noreferrer">Abrir o áudio/vídeo</a>`;
  d.innerHTML = `<p><small>Uso restrito · ${h(eu())} · ${new Date().toLocaleString('pt-BR')}</small></p>${midia}`;
  d.insertAdjacentHTML('afterbegin', '<p style="position:sticky;top:0;text-align:right;margin:0"><button class="btn">✕ Fechar</button></p>');
  d.oncontextmenu = e => e.preventDefault();
  d.onclose = () => { if (local) URL.revokeObjectURL(local); d.remove(); anexos(id); };
  d.querySelector('button').onclick = () => d.close();
  document.body.append(d); d.showModal();
}

async function ver(id, refazer) {
  const m = ok(await sb.from(T).select('*').eq('id', id).single());
  const temContas = await carregarPessoas();
  const meu = m.responsavel === eu() && m.estagio !== FIM;
  const operador = meu && m.operador_email === eu() && m.estagio === OP;
  const contestada = meu && m.estagio === 'Contestada';
  const r = m.respostas || {}, x = r.x || {}, n1 = x.n1, alerta = meu && gestao() && !!x.alerta && !contestada;
  const edita = meu && gestao() && !operador && !alerta && (!contestada || refazer);
  const etapa = !['Enviado ao Supervisor', 'Aguardando monitoria'].includes(m.estagio) ? 0 : n1 ? 2 : 1;
  const completar = m.criador === eu() && m.historico.length === 1; // só se o envio falhou na criação
  tela(`<h3>${h(m.titulo)} — ${h(m.operador_nome)}</h3>${ficha(m)}
  <h4>Anexos</h4><div id="anx">Carregando…</div>
  ${completar ? '<div class="row" id="completar" hidden><input id="link" placeholder="Link (https://…)"><input id="arq" type="file" accept="audio/*,image/*" multiple><button class="btn" data-a="anexar">Anexar</button></div>' : ''}
  ${x.n2 ? `<p class="selo ${x.alerta ? 'mau' : ''}">1ª nota: ${n1.nota} (${h(quem(n1.por))}) · 2ª nota: ${x.n2.nota} (${h(quem(x.n2.por))})${x.alerta ? ' · ALERTA: diferença maior que 15 pontos' : ''}</p>` : ''}
  <p>Nota atual: <b id="nota">${m.nota ?? '—'}</b> (média ${m.modelo.media}) ${m.nota == null ? '' : '· ' + SanaFichas.classe(+m.nota)}</p>
  ${edita ? '<button class="btn" data-a="tudo">✔ Marcar tudo SIM</button>' : ''}
  <table>${SanaFichas.blocos(m.modelo.itens).map(g => `<tr><th colspan="2">${h(g.cat)}</th></tr>` + g.itens.map(i => `<tr><td>${h(i.t)} <small class="${i.elim ? 'late' : ''}">${i.elim ? 'ELIMINATÓRIA' : i.pts + ' pts'}</small>${i.desc ? `<br><small>${h(i.desc)}</small>` : ''}</td><td><select data-n="${i.n}" ${edita ? '' : 'disabled'}>${[['', '—'], ['sim', i.elim ? 'SIM (não ocorreu)' : 'SIM'], ['nao', i.elim ? 'NÃO (ocorreu: zera)' : 'NÃO'], ['na', 'N/A']].map(([a, b]) => `<option value="${a}" ${r[i.n] === a ? 'selected' : ''}>${b}</option>`).join('')}</select></td></tr>`).join('')).join('')}</table>
  <h4>Auditoria e devolutiva</h4>${campos(x, edita)}
  <h4>Histórico</h4><ul class="linha">${(m.historico || []).map(x => `<li><b>${h(x.oque)}</b><small>${h(x.por)}, ${dt(x.em)}</small>${x.obs ? `<q>${h(x.obs)}</q>` : ''}${rubrica(x)}</li>`).join('')}</ul>
  ${meu ? '<textarea id="obs" rows="2" style="width:100%" placeholder="Comentário / motivo"></textarea>' : ''}<div class="row">
  ${edita && etapa === 1 ? `<label>2ª nota por <select id="para"><option value="">${temContas ? 'Grupo de supervisão…' : 'Não foi possível carregar as contas'}</option>${opcoes(eu())}</select></label><button class="btn pri" data-do="n1">Dar 1ª nota e repassar</button>` : ''}
  ${edita && etapa === 2 ? '<button class="btn pri" data-do="n2">Dar 2ª nota e comparar</button>' : ''}
  ${edita && !etapa ? '<button class="btn pri" data-do="operador">Enviar ao operador</button>' : ''}
  ${edita ? '<button class="btn" data-do="salvar">Salvar rascunho</button>' : ''}
  ${alerta ? '<button class="btn pri" data-do="liberar">Enviar ao operador com justificativa</button><button class="btn" data-do="rever">Devolver ao 1º avaliador</button>' : ''}
  ${operador ? '<button class="btn pri" data-do="aprovar">Aprovar</button><button class="btn" data-do="contestar">Contestar</button>' : ''}
  ${contestada && !refazer ? '<button class="btn pri" data-do="finalizar">Registrar feedback e finalizar</button><button class="btn" data-do="refazer">Refazer</button>' : ''}
  ${['gerente', 'suporte', 'desenvolvedor'].includes(role) ? '<button class="btn" data-a="excluir" style="margin-left:auto;color:#dc2626">Excluir monitoria</button>' : ''}</div>`);
  const respostas = () => ({ ...Object.fromEntries([...dlg.querySelectorAll('select[data-n]')].map(s => [s.dataset.n, s.value])), x: Object.fromEntries([...dlg.querySelectorAll('[data-x]')].map(e => [e.dataset.x, e.value.trim()])) });
  if (edita) dlg.querySelectorAll('[data-n]').forEach(s => { s.onchange = () => { dlg.querySelector('#nota').textContent = calcular(m.modelo, respostas()).nota; }; });
  anexos(id).then(() => { const c = dlg.querySelector('#completar'); if (c) c.hidden = +dlg.querySelector('#anx').dataset.qtd > 0; });
  on('[data-a=tudo]', () => { const l = [...dlg.querySelectorAll('select[data-n]')];
    if (l.some(s => s.value === 'nao' || s.value === 'na') && !confirm('Já há respostas NÃO ou N/A. Substituir todas por SIM?')) return;
    l.forEach(s => { s.value = 'sim'; }); dlg.querySelector('#nota').textContent = calcular(m.modelo, respostas()).nota; });
  on('[data-a=excluir]', async b => {
    if (!confirm(`Excluir de vez a monitoria de ${m.operador_nome}? Anexos e histórico também serão apagados.`)) return;
    b.disabled = true;
    const { data: { session } } = await sb.auth.getSession();
    const resp = await fetch('/api/monitoria', { method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ id }) });
    const j = await resp.json().catch(() => ({ error: 'Resposta inválida do servidor' }));
    if (!resp.ok) { b.disabled = false; return alert(j.error); }
    abrir();
  });
  on('[data-a=anexar]', async b => {
    b.disabled = true;
    const link = v('link');
    try { await anexar(id, /^https:\/\//i.test(link) ? link : '', [...dlg.querySelector('#arq').files]); ver(id); } catch (e) { b.disabled = false; alert(e.message); }
  });
  on('[data-do]', async b => {
    const a = b.dataset.do; if (a === 'refazer') return ver(id, true);
    const para = v('para').toLowerCase(), obs = v('obs');
    const rs = edita ? respostas() : null, completo = rs && m.modelo.itens.every((_, n) => rs[n]);
    if (['n1', 'n2', 'operador'].includes(a) && !completo) return alert('Responda todas as perguntas.');
    if (a === 'n1' && !para) return alert('Escolha quem dará a 2ª nota.');
    if (['contestar', 'finalizar', 'liberar'].includes(a) && !obs) return alert(a === 'finalizar' ? 'Escreva o feedback.' : 'Escreva o motivo.');
    if (rs?.x.dur && seg(rs.x.dur) == null) return alert('Duração no formato mm:ss, por exemplo 01:25.');

    const novoX = { ...x, ...rs?.x };
    let respostasNovas = rs ? { ...rs, x: novoX } : r, nota = m.nota, aprovado = m.aprovado;
    let [estagio, resp, oque] = {
      salvar: [m.estagio, eu(), 'Salvou'], n1: ['Enviado ao Supervisor', para, 'Deu a 1ª nota e repassou para ' + quem(para)],
      n2: [OP, m.operador_email, 'Deu a 2ª nota e enviou ao operador'], operador: [OP, m.operador_email, 'Enviou ao operador'],
      liberar: [OP, m.operador_email, 'Liberou ao operador apesar da divergência'], rever: ['Enviado ao Supervisor', n1?.por, 'Devolveu ao 1º avaliador'],
      aprovar: [FIM, null, 'Operador aprovou'], contestar: ['Contestada', n1?.por || m.cadeia.at(-1) || m.criador, 'Contestou'],
      finalizar: [FIM, null, 'Registrou o feedback e finalizou']
    }[a];

    const zerou = respostasDe => m.modelo.itens.some((i, n) => i.elim && respostasDe[n] === 'nao');
    const concluir = segunda => { // nota oficial = média das duas avaliações
      nota = Math.round((n1.nota + novoX.n2.nota) * 5) / 10;
      aprovado = nota >= m.modelo.media && !zerou(n1.r) && !zerou(segunda);
      novoX.alerta = false;
    };
    if (a === 'n1') {
      novoX.n1 = { por: eu(), nota: calcular(m.modelo, rs).nota, r: Object.fromEntries(m.modelo.itens.map((_, n) => [n, rs[n]])) };
      respostasNovas = { x: novoX }; nota = null; aprovado = null; // a 2ª avaliação é feita às cegas
    } else if (a === 'n2') {
      novoX.n2 = { por: eu(), nota: calcular(m.modelo, rs).nota };
      if (Math.abs(n1.nota - novoX.n2.nota) > 15) {
        novoX.alerta = true; [estagio, resp, oque] = [m.estagio, eu(), 'Deu a 2ª nota: divergência em alerta'];
        nota = null; aprovado = null;
      } else concluir(rs);
    } else if (a === 'liberar') concluir(r);
    else if (a === 'rever') { delete novoX.n2; delete novoX.alerta; delete novoX.n1; respostasNovas = { ...n1.r, x: novoX }; nota = null; aprovado = null; }
    else if (a === 'operador') ({ nota, aprovado } = calcular(m.modelo, rs));

    if (estagio === OP && !novoX.providencia) {
      novoX.providencia = PROVIDENCIAS[aprovado === false && zerou(respostasNovas) ? 1 : nota < 75 ? 2 : nota < 90 ? 1 : 0];
    }
    let visto;
    if (a !== 'salvar' && !(visto = await assinar(oque))) return;
    b.disabled = true;
    const s = await sb.from(T).update({ respostas: respostasNovas, nota, aprovado, estagio, responsavel: resp, cadeia: resp && resp !== eu() ? [...m.cadeia, eu()] : m.cadeia, envolvidos: [...new Set([...m.envolvidos, resp].filter(Boolean))], historico: [...m.historico, { em: new Date().toISOString(), por: eu(), oque, obs, ...visto }], updated_at: new Date().toISOString() }).eq('id', id).select('id').single();
    if (s.error) { b.disabled = false; return alert('Erro: ' + s.error.message); }
    if (a === 'n2' && novoX.alerta) { alert('Alerta: as notas diferem em mais de 15 pontos.'); return ver(id); }
    a === 'salvar' ? ver(id) : abrir();
  });
}

window.SanaMon = { turnos: TURNOS, acompanhamento, tela: html => { tela(html); return dlg; }, on, ver, seg, mmss, media, imprimir };
window.renderCentral = central; window.abrirCentralFichas = abrir;
central();
})();
