/* SANA: naturezas (posts) + monitorias (monitoria.js). */
const { SB_URL, SB_KEY } = window.SANA_CFG;
const sb = supabase.createClient(SB_URL, SB_KEY);
const $ = id => document.getElementById(id);
const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const escapeHtml = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hojeISO = () => new Date().toLocaleDateString('sv');
const CARGOS_GESTAO = ['supervisor', 'qualidade', 'suporte', 'coordenador', 'gerente', 'desenvolvedor'];
const PUB = `${SB_URL}/storage/v1/object/public/naturezas/`;
let N = [], A = new Map(), user = null, role = null, cur = null, quill = null, size = 17, sel = new Set();
const gestor = () => CARGOS_GESTAO.includes(role);
const art = n => n && A.get(n.artigo_id);
const publicada = n => !!art(n)?.busca;

/* ===== Cache (IndexedDB): só baixa o que mudou ===== */
const idb = new Promise(res => {
  const r = indexedDB.open(`sana-cache-v3-${new URL(SB_URL).host}`, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('t');
  r.onsuccess = () => res(r.result); r.onerror = () => res(null);
});
async function cache(key, val) {
  const db = await idb; if (!db) return null;
  return new Promise(res => {
    const st = db.transaction('t', val === undefined ? 'readonly' : 'readwrite').objectStore('t');
    const r = val === undefined ? st.get(key) : st.put(val, key);
    r.onsuccess = () => res(r.result); r.onerror = () => res(null);
  });
}
const ok = ({ data, error }) => { if (error) throw error; return data; };
let emCurso, IDX = new Map();
const depois = (fn, ms = 120) => { let t; return e => { clearTimeout(t); t = setTimeout(fn, ms, e); }; };
function aplicar(c) {
  N = c.nat; A = new Map(c.arts.map(a => [a.id, a]));
  IDX = new Map(N.map(n => [n.id, norm(`${n.id} ${n.natureza} ${art(n)?.busca || ''}`)])); // normaliza uma vez só
  $('status').classList.add('hidden');
  lista();
}
const carregarDados = () => emCurso ||= sincronizar().finally(() => { emCurso = null; });
async function sincronizar() {
  let c = await cache('indice');
  if (c && !N.length) aplicar(c); // mostra o cache na hora e confere a versão depois
  const v = ok(await sb.from('SYNC_VERSAO').select('versao').single()).versao;
  if (c?.v !== v) {
    const [nat, idx] = (await Promise.all([
      sb.from('NATUREZAS').select('id,natureza,artigo_id').order('id'), sb.from('ARTIGOS').select('id,updated_at')
    ])).map(ok);
    const antes = new Map((c?.arts || []).map(a => [a.id, a]));
    const mudou = idx.filter(a => antes.get(a.id)?.updated_at !== a.updated_at).map(a => a.id);
    const lotes = [];
    for (let i = 0; i < mudou.length; i += 100) lotes.push(sb.from('ARTIGOS').select('id,busca,updated_at').in('id', mudou.slice(i, i + 100)));
    (await Promise.all(lotes)).flatMap(ok).forEach(a => antes.set(a.id, a));
    c = { v, nat, arts: idx.map(a => antes.get(a.id)).filter(Boolean) };
    await cache('indice', c);
  }
  aplicar(c);
}
async function corpo(a) {
  const c = await cache('c' + a.id);
  if (c?.updated_at === a.updated_at) return c;
  const d = ok(await sb.from('ARTIGOS').select('conteudo,editado_por,updated_at').eq('id', a.id).single());
  await cache('c' + a.id, d);
  return d;
}

/* ===== Telas ===== */
function botao(cls, html, fn) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: cls, innerHTML: html });
  b.onclick = fn; return b;
}
const rotulo = n => `<span class="c">${n.id}</span><span>${escapeHtml(n.natureza)}</span>`;
function lista() {
  const f = norm($('filtro').value), com = N.filter(publicada);
  $('contador').textContent = `${com.length} publicada(s)`;
  $('lista').replaceChildren(...com.filter(n => norm(`${n.id} ${n.natureza}`).includes(f)).map(n => botao('nav', rotulo(n), () => abrir(n.id))));
  $('recentes').replaceChildren(...[...com].sort((a, b) => art(b).updated_at.localeCompare(art(a).updated_at)).slice(0, 9).map(n => {
    const li = document.createElement('li');
    li.append(botao('', `<b>${n.id} · ${escapeHtml(n.natureza)}</b><span>${escapeHtml(art(n).busca.slice(0, 130))}</span>`, () => abrir(n.id)));
    return li;
  }));
  if (!com.length) $('recentes').innerHTML = '<li class="muted">Nenhuma natureza publicada ainda.</li>';
}
const drawer = abre => { $('sidebar-drawer').classList.toggle('open', abre); $('drawer-backdrop').classList.toggle('hidden', !abre); };
function editando(sim) {
  $('editor-box').classList.toggle('hidden', !sim); $('conteudo').classList.toggle('hidden', sim);
  $('btn-salvar').classList.toggle('hidden', !sim);
}
function voltarInicio() {
  cur = null; editando(false); drawer(false);
  $('home').classList.remove('hidden'); $('artigo').classList.add('hidden');
  history.replaceState(null, '', location.pathname);
  window.renderCentral?.();
}
function limpar(html) {
  const d = new DOMParser().parseFromString(html || '', 'text/html');
  d.querySelectorAll('script,style,iframe,video,audio,object,embed,link,meta,form,base,svg,math').forEach(e => e.remove());
  d.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => {
    // o navegador ignora tab/quebra de linha dentro do esquema: tira antes de testar
    if (/^on/i.test(a.name) || /^(javascript|vbscript|data:text)/i.test(a.value.replace(/[\u0000-\u0020]/g, ''))) e.removeAttribute(a.name);
  }));
  d.querySelectorAll('img').forEach(i => { i.loading = 'lazy'; i.decoding = 'async'; });
  d.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  return d.body.innerHTML;
}
async function abrir(id) {
  const n = N.find(x => String(x.id) === String(id)); if (!n) return;
  cur = n; editando(false); drawer(false); $('res').classList.add('hidden');
  $('home').classList.add('hidden'); $('artigo').classList.remove('hidden');
  history.replaceState(null, '', `#natureza-${n.id}`);
  $('titulo').textContent = `${n.id} · ${n.natureza}`;
  const a = art(n), d = a ? await corpo(a) : null;
  if (cur !== n) return;
  $('conteudo').innerHTML = limpar(d?.conteudo) || '<p class="muted">Sem conteúdo ainda.</p>';
  const vinc = a ? N.filter(x => x.artigo_id === a.id && x !== n).map(x => x.id) : [];
  $('meta').textContent = [d && `Atualizado em ${new Date(d.updated_at).toLocaleDateString('pt-BR')}`, d?.editado_por, vinc.length && `Vinculadas: ${vinc.join(', ')}`].filter(Boolean).join(' · ');
  permissoes();
}
function permissoes() {
  document.querySelectorAll('.gest').forEach(b => b.classList.toggle('hidden', !gestor()));
  $('badge').textContent = user ? `${user.email} · ${role}` : 'Visitante';
  $('btn-entrar').classList.toggle('hidden', !!user);
  $('btn-sair').classList.toggle('hidden', !user);
  $('btn-senha').classList.toggle('hidden', !user);
  $('btn-redefinir').classList.toggle('hidden', !['gerente', 'suporte', 'desenvolvedor'].includes(role));
  $('btn-monitorias').classList.toggle('hidden', !user);
}

/* ===== Busca ===== */
function pesquisar(v) {
  const t = norm(v).split(/\s+/).filter(Boolean);
  if (!t.length) return $('res').classList.add('hidden');
  const r = N.filter(n => { const x = IDX.get(n.id); return t.every(k => x.includes(k)); }).slice(0, 40);
  $('res').replaceChildren(...r.map(n => {
    const b = botao('res-item', `<div class="res-top"><span class="res-badge">${publicada(n) ? 'Natureza' : 'Sem manual'}</span><span class="res-title">${n.id} · ${escapeHtml(n.natureza)}</span></div><span class="res-snip">${escapeHtml((art(n)?.busca || '').slice(0, 110))}</span>`, () => abrir(n.id));
    b.dataset.kind = 'natureza'; b.dataset.id = n.id; return b;
  }));
  if (!r.length) $('res').innerHTML = '<p class="muted">Nenhum resultado.</p>';
  $('res').classList.remove('hidden');
}

/* ===== Editor (só gestão baixa o Quill) ===== */
async function webp(file) {
  const img = await createImageBitmap(file);
  for (const [lado, q] of [[1280, .72], [1024, .65], [800, .55]]) {
    const k = Math.min(1, lado / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/webp', q));
    if (b.size <= 200 * 1024 || lado === 800) return b;
  }
}
async function inserirImagens(files, index) {
  for (const f of files) {
    try {
      const nome = `${crypto.randomUUID()}.webp`;
      ok(await sb.storage.from('naturezas').upload(nome, await webp(f), { contentType: 'image/webp', cacheControl: '31536000' }));
      quill.insertEmbed(index++, 'image', PUB + nome, 'user');
    } catch (e) { alert('Imagem não enviada: ' + e.message); }
  }
}
const carregarScript = src => new Promise((res, rej) => document.head.append(Object.assign(document.createElement('script'), { src, onload: res, onerror: rej })));
async function editar() {
  if (typeof Quill === 'undefined') {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/quill@2.0.5/dist/quill.snow.css' }));
    await carregarScript('https://cdn.jsdelivr.net/npm/quill@2.0.5/dist/quill.js');
  }
  quill ||= new Quill('#editor', { theme: 'snow', modules: {
    toolbar: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline'], [{ color: [] }, { background: [] }], [{ list: 'ordered' }, { list: 'bullet' }], ['blockquote', 'link', 'image', 'clean']],
    uploader: { handler: (r, files) => inserirImagens(files, r.index) }
  } });
  const a = art(cur);
  quill.setContents(quill.clipboard.convert({ html: a ? (await corpo(a)).conteudo : '' }), 'silent');
  editando(true);
}
const imagens = html => [...String(html || '').matchAll(/\/object\/public\/naturezas\/([\w.-]+)/g)].map(m => m[1]);
async function salvar() {
  const html = quill.root.innerHTML;
  if (html.includes('src="data:')) return alert('Há imagem colada dentro do texto. Apague e insira pelo botão de imagem.');
  const texto = quill.getText().replace(/\s+/g, ' ').trim();
  const vazio = !texto && !html.includes('<img');
  const dados = { titulo: cur.natureza, conteudo: vazio ? '' : html, busca: vazio ? '' : (texto || '(imagem)').slice(0, 3000), editado_por: user.email };
  const a = art(cur), id = cur.id;
  try {
    if (a) {
      const velhas = imagens((await corpo(a)).conteudo).filter(i => !imagens(html).includes(i));
      ok(await sb.from('ARTIGOS').update(dados).eq('id', a.id).select('id').single());
      if (velhas.length) await sb.storage.from('naturezas').remove(velhas);
    } else {
      const novo = ok(await sb.from('ARTIGOS').insert(dados).select('id').single());
      ok(await sb.from('NATUREZAS').update({ artigo_id: novo.id }).eq('id', id));
    }
    await carregarDados(); abrir(id);
  } catch (e) { alert('Erro ao salvar: ' + e.message); }
}
async function excluir() {
  const a = art(cur), id = cur.id;
  if (!a || !confirm('Excluir o post? (naturezas vinculadas também ficam sem ele)')) return;
  try {
    const imgs = imagens((await corpo(a)).conteudo);
    ok(await sb.from('ARTIGOS').delete().eq('id', a.id));
    if (imgs.length) await sb.storage.from('naturezas').remove(imgs);
    await carregarDados(); abrir(id);
  } catch (e) { alert(e.message); }
}

/* ===== Vínculos ===== */
function vinculos() {
  const f = norm($('v-busca').value);
  $('v-lista').replaceChildren(...N.filter(n => norm(`${n.id} ${n.natureza}`).includes(f)).map(n => {
    const l = document.createElement('label'), c = Object.assign(document.createElement('input'), { type: 'checkbox', checked: sel.has(n.id), disabled: n === cur });
    c.onchange = () => (c.checked ? sel.add(n.id) : sel.delete(n.id));
    l.append(c, ` ${n.id} · ${n.natureza}`); l.style.display = 'block'; return l;
  }));
}
async function salvarVinculos() {
  const a = art(cur), id = cur.id, antes = N.filter(n => n.artigo_id === a.id).map(n => n.id);
  const sai = antes.filter(i => !sel.has(i)), entra = [...sel].filter(i => !antes.includes(i));
  try {
    if (sai.length) ok(await sb.from('NATUREZAS').update({ artigo_id: null }).in('id', sai));
    if (entra.length) ok(await sb.from('NATUREZAS').update({ artigo_id: a.id }).in('id', entra));
    $('modal-vinc').classList.add('hidden'); await carregarDados(); abrir(id);
  } catch (e) { alert(e.message); }
}

/* ===== Login e eventos ===== */
const exigirLogin = () => $('modal-acesso').classList.remove('hidden');
async function sessao() {
  user = (await sb.auth.getSession()).data.session?.user || null;
  role = null;
  if (user) { // usa o cargo já conhecido na aba e confere em segundo plano
    const chave = `role:${user.id}`, salvo = sessionStorage.getItem(chave);
    const conferir = sb.rpc('garantir_perfil').then(({ data }) => {
      const novo = data || salvo || 'atendente';
      sessionStorage.setItem(chave, novo);
      if (salvo && novo !== salvo) { role = novo; permissoes(); window.renderCentral?.(); }
      return novo;
    });
    role = salvo || await conferir;
  }
  permissoes();
  window.sessaoPronta = true; window.renderCentral?.();
}
$('form-acesso').onsubmit = async e => {
  e.preventDefault();
  const email = $('a-email').value.trim().toLowerCase(), senha = $('a-senha').value;
  let { error } = await sb.auth.signInWithPassword({ email, password: senha });
  // senha copiada de conversa costuma vir com espaço sobrando
  if (error?.code === 'invalid_credentials' && senha !== senha.trim()) ({ error } = await sb.auth.signInWithPassword({ email, password: senha.trim() }));
  if (error) return ($('a-msg').textContent = error.code === 'invalid_credentials' ? 'E-mail ou senha incorretos. Esqueceu? Peça à coordenação para redefinir.'
    : error.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' : 'Não foi possível entrar: ' + error.message);
  $('modal-acesso').classList.add('hidden'); sessao().then(() => window.registrarPessoa?.());
};
$('btn-entrar').onclick = exigirLogin;
$('btn-sair').onclick = async () => { await sb.auth.signOut(); location.reload(); };
$('btn-monitorias').onclick = () => { drawer(false); voltarInicio(); };
$('nav-inicio').onclick = voltarInicio;
$('btn-menu-mobile').onclick = () => drawer(!$('sidebar-drawer').classList.contains('open'));
$('drawer-backdrop').onclick = () => drawer(false);
$('filtro').oninput = depois(lista);
$('busca').oninput = depois(e => pesquisar(e.target.value));
$('form-busca').onsubmit = e => { e.preventDefault(); pesquisar($('busca').value); };
document.addEventListener('click', e => { if (!e.target.closest('.search')) $('res').classList.add('hidden'); });
document.querySelectorAll('[data-fechar]').forEach(b => { b.onclick = () => b.closest('.modal').classList.add('hidden'); });
$('btn-editar').onclick = editar;
$('btn-salvar').onclick = salvar;
$('btn-excluir').onclick = excluir;
$('btn-link').onclick = () => navigator.clipboard.writeText(location.href);
$('btn-vincular').onclick = () => {
  const a = art(cur); if (!a) return alert('Salve um conteúdo antes de vincular.');
  sel = new Set(N.filter(n => n.artigo_id === a.id).map(n => n.id)); vinculos(); $('modal-vinc').classList.remove('hidden');
};
$('v-busca').oninput = depois(vinculos);
$('v-ok').onclick = salvarVinculos;
const fonte = d => { size = Math.max(15, Math.min(27, size + d)); document.documentElement.style.setProperty('--read', size + 'px'); $('tam').textContent = size + ' px'; };
$('menos').onclick = () => fonte(-1); $('mais').onclick = () => fonte(1);
const porHash = () => { const m = /^#natureza-(\d+)$/.exec(location.hash); if (m) abrir(m[1]); };
window.addEventListener('hashchange', porHash);
window.SANAPronto = Promise.all([sessao(), carregarDados()]).then(porHash).catch(e => { console.error(e); $('status').textContent = `Erro de conexão: ${e.message || e}`; });

/* ===== Ponte com o Capi ===== */
window.addEventListener('message', async e => {
  const m = e.data;
  if (e.source !== window || m?.source !== 'capi' || !String(m.type).startsWith('SANA.')) return;
  let okk = true, data, error;
  try {
    await window.SANAPronto;
    if (m.type === 'SANA.buscar') {
      await carregarDados(); $('busca').value = String(m.query || ''); pesquisar($('busca').value);
      const itens = [...document.querySelectorAll('#res .res-item')].slice(0, 8);
      data = itens.map(b => ({
        tipo: b.querySelector('.res-badge').textContent, titulo: b.querySelector('.res-title').textContent,
        trecho: b.querySelector('.res-snip').textContent, kind: 'natureza', id: b.dataset.id,
        url: `${location.origin}/sana/#natureza-${b.dataset.id}`
      }));
    } else { okk = false; error = 'operação desconhecida'; }
  } catch (err) { okk = false; error = String(err.message || err); }
  window.postMessage({ source: 'SANA', id: m.id, ok: okk, data, error }, location.origin);
});
