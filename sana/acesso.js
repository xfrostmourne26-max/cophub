/* Pedido de acesso (visitante), aprovação (gestão) e troca de senha. */
(() => {
const T = 'SOLICITACOES_ACESSO';
const alternar = pedir => { $('form-acesso').classList.toggle('hidden', pedir); $('form-pedido').classList.toggle('hidden', !pedir); };
$('btn-pedir').onclick = () => alternar(true);
$('btn-voltar').onclick = () => alternar(false);
$('form-pedido').onsubmit = async e => {
  e.preventDefault();
  const botao = $('p-enviar'); botao.disabled = true;
  const { error } = await sb.from(T).insert({ nome: $('p-nome').value.trim(), email: $('p-email').value.trim().toLowerCase(), matricula: $('p-mat').value.trim() });
  botao.disabled = false;
  $('p-msg').textContent = !error ? 'Pedido enviado. Aguarde a gestão passar sua senha.'
    : error.code === '23505' ? 'Já existe um pedido pendente para este e-mail.' : 'Não foi possível enviar: ' + error.message;
};

window.pedidosAcesso = async el => {
  if (!gestor()) return;
  const { data, error } = await sb.from(T).select('*').eq('status', 'pendente').order('criado_em');
  el.querySelector('.pedidos')?.remove();
  const box = Object.assign(document.createElement('section'), { className: 'pedidos mon alerta' });
  box.innerHTML = error ? `<p>Pedidos de acesso: ${escapeHtml(error.message)}. Rode supabase/acesso.sql.</p>`
    : `<h3>Pedidos de acesso (${data.length})</h3>` + data.map(p => `<p class="topo"><span><b>${escapeHtml(p.nome)}</b><br><small>${escapeHtml(p.email)} ${escapeHtml(p.matricula || '')}</small></span><button class="btn pri" data-ok="${p.id}">Criar conta</button><button class="btn" data-no="${p.id}">Recusar</button></p>`).join('');
  if (!error && !data.length) return;
  el.querySelector('.topo').after(box);
  box.querySelectorAll('[data-no]').forEach(b => { b.onclick = async () => {
    if (!confirm('Recusar este pedido?')) return;
    const r = await sb.from(T).update({ status: 'recusado' }).eq('id', b.dataset.no);
    if (r.error) return alert(r.error.message);
    window.pedidosAcesso(el);
  }; });
  box.querySelectorAll('[data-ok]').forEach(b => { b.onclick = async () => {
    b.disabled = true;
    const { data: { session } } = await sb.auth.getSession();
    const r = await fetch('/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ id: b.dataset.ok }) });
    const j = await r.json().catch(() => ({ error: 'Resposta inválida do servidor' }));
    if (!r.ok) { b.disabled = false; return alert(j.error); }
    prompt(`Conta criada: ${j.email}\nCopie a senha provisória e envie à pessoa (não aparece de novo):`, j.senha);
    window.pedidosAcesso(el);
  }; });
};

async function redefinir() {
  const email = prompt('E-mail da conta que terá a senha redefinida (confirme a identidade da pessoa antes):')?.trim();
  if (!email) return;
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch('/api/conta', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ redefinir: email }) });
  const j = await r.json().catch(() => ({ error: 'Resposta inválida do servidor' }));
  if (!r.ok) return alert(j.error);
  prompt(`Nova senha provisória de ${j.email}. Copie e envie à pessoa:`, j.senha);
}

$('btn-redefinir').onclick = redefinir;

/* Nome completo no primeiro acesso; o cargo é regravado quando muda (usado no "Enviar para"). */
async function registrar(nome) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch('/api/pessoas', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ nome }) }).catch(() => null);
  if (r?.ok) await sb.auth.refreshSession();
  return !!r?.ok;
}
window.registrarPessoa = () => {
  if (!user) return;
  if (user.user_metadata?.nome_completo) { if (user.app_metadata?.cargo !== role) registrar(); pedirEquipe(); return; }
  if (document.getElementById('dlg-nome')) return;
  const d = Object.assign(document.createElement('dialog'), { id: 'dlg-nome' });
  d.innerHTML = `<form style="display:grid;gap:10px;min-width:260px"><b>Qual é o seu nome completo?</b><small>Aparece para a equipe no envio de monitorias.</small>
    <input name="nome" minlength="5" maxlength="80" autocomplete="name" required><p></p><button class="btn pri">Salvar</button><button type="button" class="btn">✕ Agora não</button></form>`;
  const f = d.firstElementChild;
  f.querySelector('[type=button]').onclick = () => d.close(); d.onclose = () => d.remove();
  f.onsubmit = async e => {
    e.preventDefault();
    const nome = f.elements.nome.value.trim();
    if (!nome.includes(' ')) return (f.querySelector('p').textContent = 'Informe nome e sobrenome.');
    if (await registrar(nome)) { user = (await sb.auth.getSession()).data.session.user; d.close(); window.renderCentral?.(); pedirEquipe(); }
    else f.querySelector('p').textContent = 'Não foi possível salvar. Tente de novo.';
  };
  document.body.append(d); d.showModal();
};
/* Equipe do atendente: perguntada uma vez. Depois só a gestão (monitoria ou banco) altera. */
async function pedirEquipe() {
  if (role !== 'atendente' || document.getElementById('dlg-equipe')) return;
  const email = user.email.toLowerCase();
  const { data, error } = await sb.from('OPERADOR_EQUIPE').select('equipe').eq('email', email).maybeSingle();
  if (error || data) return;
  const d = Object.assign(document.createElement('dialog'), { id: 'dlg-equipe' });
  d.innerHTML = `<form style="display:grid;gap:10px;min-width:260px"><b>Qual é a sua equipe?</b>
    <select name="equipe" required><option value="">Escolha…</option><option>Alpha</option><option>Bravo</option><option>Charlie</option><option>Delta</option></select>
    <p></p><button class="btn pri">Salvar</button><button type="button" class="btn">✕ Agora não</button></form>`;
  const f = d.firstElementChild;
  f.querySelector('[type=button]').onclick = () => d.close(); d.onclose = () => d.remove();
  f.onsubmit = async e => {
    e.preventDefault();
    const r = await sb.from('OPERADOR_EQUIPE').insert({ email, equipe: f.elements.equipe.value });
    if (r.error) return (f.querySelector('p').textContent = 'Não foi possível salvar: ' + r.error.message);
    d.close();
  };
  document.body.append(d); d.showModal();
}
window.SANAPronto.then(() => window.registrarPessoa());

/* Troca de senha com confirmação; autocomplete faz o navegador atualizar a senha salva. */
$('btn-senha').onclick = () => {
  const d = document.createElement('dialog');
  d.innerHTML = `<form style="display:grid;gap:10px;min-width:260px"><b>Trocar senha</b>
    <input type="email" autocomplete="username" value="${escapeHtml(user.email)}" readonly>
    <input type="password" name="a" autocomplete="new-password" placeholder="Nova senha (mín. 8)" minlength="8" required>
    <input type="password" name="b" autocomplete="new-password" placeholder="Repita a nova senha" required>
    <label><input type="checkbox" name="ver"> Mostrar senha</label><p name="msg"></p>
    <button class="btn pri">Salvar</button><button type="button" class="btn" name="x">Cancelar</button></form>`;
  const f = d.firstElementChild, { a, b, ver, x } = f.elements, msg = f.querySelector('[name=msg]');
  ver.onchange = () => { a.type = b.type = ver.checked ? 'text' : 'password'; };
  x.onclick = () => d.close(); d.onclose = () => d.remove();
  f.onsubmit = async e => {
    e.preventDefault();
    if (a.value !== b.value) return (msg.textContent = 'As duas senhas estão diferentes.');
    if (a.value !== a.value.trim()) return (msg.textContent = 'Não use espaço no começo ou no fim.');
    const { error } = await sb.auth.updateUser({ password: a.value });
    if (error) return (msg.textContent = 'Não foi possível trocar: ' + error.message);
    alert('Senha alterada. Use a nova no próximo acesso.'); d.close();
  };
  document.body.append(d); d.showModal();
};
})();
