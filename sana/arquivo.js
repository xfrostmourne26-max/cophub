/* Extrato e limpeza: baixa dados + anexos das monitorias finalizadas e só então apaga os arquivos pesados.
   A monitoria (operador, nota, comentários, histórico e links) continua no banco. */
function abrirArquivo() {
  const d = document.createElement('dialog');
  d.style.cssText = 'max-width:520px;padding:20px;border-radius:12px';
  d.innerHTML = `<h3>Extrato e limpeza</h3><p>Inclui monitorias <b>finalizadas</b> sem alteração há pelo menos
    <input type="number" min="0" value="7" style="width:70px"> dias.</p><p data-s role="status"></p>
    <button class="btn pri" data-a="baixar">1. Baixar extrato</button> <button class="btn" data-a="apagar" disabled>2. Apagar anexos do banco</button> <button class="btn" data-a="x">Fechar</button>`;
  document.body.append(d); d.showModal();
  const el = s => d.querySelector(s), status = t => { el('[data-s]').textContent = t; };
  let baixados = [];
  d.onclose = () => d.remove();
  el('[data-a=x]').onclick = () => d.close();
  el('input').oninput = () => { baixados = []; el('[data-a=apagar]').disabled = true; };
  const pedir = async (url, method, body) => {
    const { data: { session } } = await sb.auth.getSession();
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Erro ' + r.status);
    return j;
  };

  el('[data-a=baixar]').onclick = async e => {
    const botao = e.target; botao.disabled = true; baixados = []; el('[data-a=apagar]').disabled = true;
    try {
      await carregarScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
      const corte = new Date(Date.now() - (+el('input').value || 0) * 864e5).toISOString();
      const lista = ok(await sb.from(T).select('*').eq('estagio', FIM).lte('updated_at', corte).order('updated_at').limit(500));
      const zip = new JSZip(), com = [], ids = [];
      let bytes = 0;
      for (const [n, m] of lista.entries()) {
        status(`Lendo ${n + 1} de ${lista.length}…`);
        const anexos = ok(await sb.rpc('anexos_de', { p_monitoria: m.id }));
        const arquivos = anexos.filter(a => a.tipo !== 'link');
        if (!arquivos.length) continue;
        for (const a of arquivos) {
          const { url } = await pedir('/api/anexo', 'POST', { id: a.id });
          const r = await fetch(url);
          if (!r.ok) throw new Error('Falha ao baixar um anexo');
          const blob = await r.blob();
          const ext = { 'audio/mpeg': 'mp3', 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }[blob.type] || blob.type.split('/')[1] || 'bin';
          zip.file(`anexos/${m.id}/${a.id}.${ext}`, blob);
          bytes += blob.size; ids.push(a.id);
        }
        com.push({ ...m, anexos });
        if (bytes > 300 * 1048576) break; // o resto sai na próxima rodada
      }
      if (!com.length) return status('Nada para arquivar nesse período.');
      const csv = v => `"${String(v ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
      zip.file('resumo.csv', '\ufeff' + [['ID', 'Operador', 'E-mail', 'Matrícula', 'Ficha', 'Nota', 'Aprovado', 'Criada em'],
        ...com.map(m => [m.id, m.operador_nome, m.operador_email, m.matricula, m.titulo, m.nota, m.aprovado, m.criado_em])].map(l => l.map(csv).join(';')).join('\r\n'));
      zip.file('monitorias.json', JSON.stringify(com, null, 2));
      status('Gerando o arquivo…');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await zip.generateAsync({ type: 'blob' })), download: `sana-extrato-${hojeISO()}.zip` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      baixados = ids; el('[data-a=apagar]').disabled = false;
      status(`${com.length} monitorias e ${ids.length} anexos (${(bytes / 1048576).toFixed(1)} MB). Abra o ZIP e guarde numa pasta da gestão antes de apagar.`);
    } catch (err) { status('Não concluído, nada foi apagado: ' + err.message); }
    finally { botao.disabled = false; }
  };

  el('[data-a=apagar]').onclick = async e => {
    if (prompt(`Serão apagados ${baixados.length} arquivos do banco. Se o ZIP já está salvo, digite APAGAR.`) !== 'APAGAR') return;
    e.target.disabled = true;
    try {
      let n = 0;
      for (let i = 0; i < baixados.length; i += 100) n += (await pedir('/api/monitoria', 'DELETE', { anexos: baixados.slice(i, i + 100) })).apagados;
      status(`${n} arquivos apagados. As monitorias continuam na Central.`);
      baixados = [];
    } catch (err) { status('Erro: ' + err.message); e.target.disabled = false; }
  };
}
