// Uso:  node staff/gerar-env.mjs staff/staff.json
// Lê o cadastro REAL da equipe (arquivo local, fora do Git), confere os campos e imprime o JSON em UMA linha
// para você colar na Vercel: Settings → Environment Variables → STAFF_JSON  (depois, Redeploy).
import { readFileSync } from 'node:fs';

const PERMITIDOS = ['nome', 'apelido', 'email', 'cargo', 'setor', 'turno', 'admissao', 'nascimento', 'sobre', 'curiosidades'];
const PROIBIDOS = /advert|falt[ao]|suspens|puni|amor|namor|paquera|fofoc|boato|sa[uú]de|doen|atestado|cpf|rg\b|telefone|endere/i;

const arq = process.argv[2];
if (!arq) { console.error('Informe o arquivo: node staff/gerar-env.mjs staff/staff.json'); process.exit(1); }
const lista = JSON.parse(readFileSync(arq, 'utf8'));
let avisos = 0;
for (const p of lista) {
  for (const [k, v] of Object.entries(p)) {
    if (!PERMITIDOS.includes(k)) { console.error(`⚠ ${p.nome}: o campo "${k}" será IGNORADO (não é um campo básico permitido).`); avisos++; }
    else if (PROIBIDOS.test(String(v))) { console.error(`⚠ ${p.nome}: "${k}" parece conter assunto que NÃO deve ir para o cadastro (${String(v).slice(0, 40)}…). Revise.`); avisos++; }
  }
}
const saida = JSON.stringify(lista);
console.error(`${lista.length} pessoa(s), ${saida.length} caracteres, ${avisos} aviso(s).`);
console.log(saida);
