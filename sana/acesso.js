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

$('btn-senha').onclick = async () => {
  const nova = prompt('Nova senha (mínimo 8 caracteres):');
  if (nova === null) return;
  if (nova.length < 8) return alert('Use pelo menos 8 caracteres.');
  const { error } = await sb.auth.updateUser({ password: nova });
  alert(error ? error.message : 'Senha alterada.');
};
})();
