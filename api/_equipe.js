// =====================================================================================================
//  EQUIPE e LORE DA EMPRESA — o Capi lê este arquivo para responder "quem é fulano?" e contar histórias.
//  É o ÚNICO arquivo que você precisa editar. O "_" no nome impede a Vercel de publicá-lo como página:
//  ele só é lido pelo servidor (api/capi-api.js).
//
//  COMO PREENCHER (passo a passo no final do arquivo "COMO ATUALIZAR").
//
//  CAMPOS DA PESSOA (todos opcionais, menos "nome"). Não sabe? Apague a linha, deixe "" ou escreva "?" —
//  o Capi simplesmente responde que não sabe aquele dado:
//    nome          nome completo
//    apelido       como chamam a pessoa
//    email         e-mail do Teams (é como o Capi descobre QUEM está falando com ele)
//    cargo         ex.: "Supervisora"
//    setor         ex.: "COPOM — turno B"
//    turno         ex.: "Noite (19h às 7h)"
//    equipes       lista, ex.: ["Delta"]  (quando alguém perguntar da equipe Delta, o Capi lista quem faz parte)
//    admissao      "AAAA-MM"  → o Capi calcula o tempo de empresa
//    nascimento    "AAAA-MM-DD" (dá idade e aniversário)  ou  "MM-DD" (só aniversário)  ou vazio se não sabe
//    sobre         frase livre sobre a pessoa
//    curiosidades  lista de frases leves: time que torce, hobbies, pets...
//
//  NÃO COLOQUE: faltas, advertências, saúde, vida amorosa, fofocas, CPF, telefone, endereço. O servidor ignora
//  qualquer campo fora da lista acima e o Capi é instruído a recusar esses assuntos (LGPD / exposição de RH).
//
//  ATENÇÃO: se o repositório do CopHub no GitHub for PÚBLICO, estes nomes ficam visíveis a quem acessar o
//  repositório. Deixe o repositório privado (Settings › Danger Zone › Change visibility).
// =====================================================================================================

// ---- TURNOS (nome em minúsculo) ----
export const TURNOS = {
  alpha: { inicio: '00:00', fim: '06:20' },
  bravo: { inicio: '06:00', fim: '12:20' },
  charlie: { inicio: '12:00', fim: '18:20' },
  delta: { inicio: '18:00', fim: '00:20' },
  administrativo: { inicio: '08:00', fim: '18:00' },
};

// ---- FALAS DA CAPI. {nome} = primeiro nome (ou apelido); {saudacao} = Bom dia / Boa tarde / Boa noite ----
export const FALAS = {
  intervaloMin: 150, // mínimo de minutos entre comentários direcionados à mesma pessoa
  saudacoes: ['{saudacao}, {nome}! Bom plantão 🦫', '{saudacao}, {nome}! A Capi está por aqui se precisar 🦫'],
  aniversario: '🎉 Feliz aniversário, {nome}! A Capi deseja um ótimo dia.',
  curiosidade: '{nome}, lembrei de uma coisa sobre você: {texto}',
};

// ---- PESSOAS. Para adicionar: copie um bloco inteiro { ... }, cole abaixo e preencha. Só "nome" é obrigatório.
//  interacao-capi: frases que a Capi fala direto para a pessoa. Comece com "pausa:" para falar na hora da pausa.
//  curiosidades: qualquer um que perguntar "quem é fulano?" recebe; evite o que possa constranger.
export const EQUIPE = [
  {
    nome: 'Luis Murilo Castilho',
    apelido: '',
    email: 'lcastilhom@minsait.com',
    matricula: '867961',
    admissao: '24-04-2026', // DD-MM-AAAA
    aniversario: '02-09', // DD-MM
    turno: 'delta',
    equipes: ['Delta'],
    cargo: 'Operador',
    sobre: 'Criou o CopHub e a Capi, faz a manutenção constante e dá suporte a todas as equipes.',
    curiosidades: ['é viciado em energético Monster, só no sabor tradicional', 'programa jogos em C#'],
    'interacao-capi': ['BOM DIA, CHEFE!', 'pausa: HORA DO MONSTER, NÃO?'],
  },

  {
    nome: 'Jean Da Silva',
    apelido: '',
    email: 'jeasilva@minsait.com',
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: 'alpha',
    equipes: ['Alpha'],
    cargo: 'Supervisor',
    sobre: '',
    curiosidades: ['Jean Da Silva foi o primeiro supervisor da INDRA a eliminar completamente o consumo de Pipocas nos domínios do COPOM.'],
    'interacao-capi': ['Jean na operação hoje? esqueça a pipoca galera da alpha.'],
  },
  {
    nome: 'Gustavo Henrique Braga',
    apelido: '',
    email: 'gbraga@minsait.com',
    matricula: '867890',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: 'Folgista (Delta - Alpha)',
    equipes: ['Delta', 'Alpha'],
    cargo: 'Supervisor',
    sobre: '',
    curiosidades: ['Formado em história, é Professor nas horas vagas.', 'Melhor amigo do VITOR ARKANJO.'],
    'interacao-capi': [],
  },
  {
    nome: 'Beatriz Cruz de Oliveira',
    apelido: '',
    email: 'boliveirac@minsait.com',
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: 'administrativo',
    equipes: ['Alpha', 'Bravo', 'Charlie', 'Delta'],
    cargo: 'Coordenadora',
    sobre: '',
    curiosidades: [],
    'interacao-capi': [],
  },

  // ---- MODELO (tire o "//") ----
  // {
  //   nome: 'Nome Completo', apelido: '', email: 'pessoa@minsait.com', matricula: '',
  //   admissao: '', aniversario: '', turno: 'delta', equipes: ['Delta'], cargo: 'Operador',
  //   sobre: '', curiosidades: [], 'interacao-capi': [],
  // },
];

// ---- LORE: histórias, curiosidades e fatos da empresa. Quanto mais títulos/tags, mais fácil o Capi achar. ----
//  titulo  nome da história (o Capi também a encontra quando alguém digita o título ou uma das tags)
//  tags    palavras que fazem o Capi lembrar dessa história (ex.: nome da equipe, de um lugar, de um apelido)
//  texto   a história em si, em linguagem natural (pode ser longa, mas só fatos que você quer que ele conte)
export const LORE = [
  {
    titulo: 'Indra / Minsait',
    tags: ['indra', 'minsait', 'empresa', 'terceirizada', 'aracaju'],
    texto: 'A Indra é uma multinacional espanhola de tecnologia e consultoria; Minsait é a marca do grupo para tecnologia da informação. Atualmente atua como empresa terceirizada para o Estado, prestando o atendimento de emergência do 190 no COPOM junto aos policiais militares. Há também uma operação desse tipo da Indra em Aracaju.',
  },
  {
    titulo: 'Quem é a Capi',
    tags: ['capi', 'capivara', 'mascote'],
    texto: 'A Capi é a capivara assistente dos operadores do COPOM: vive no navegador, ajuda com SADE, SISCOP, Copycom e SANA, e chama o suporte quando não sabe resolver.',
  },

  // ---- MODELO (tire o "//" e preencha com a história REAL da equipe) ----
  // {
  //   titulo: 'Equipe Delta',
  //   tags: ['delta', 'equipe delta', 'turno delta'],
  //   texto: 'A equipe Delta é ... (quem faz parte, como surgiu, por que o nome, histórias marcantes).',
  // },
];

// ---------------------------------------------------------------------------------------------------
//  COMO ATUALIZAR (passo a passo)
//  1. Edite este arquivo (no GitHub: abrir cophub/api/_equipe.js › lápis ✏ › editar).
//  2. Salve ("Commit changes"). A Vercel publica sozinha em ~1 minuto.
//  3. No Capi, pergunte "quem é <nome>?" ou "me conta uma curiosidade da empresa" para testar.
//  Se o arquivo tiver erro de digitação (falta vírgula, aspas), a publicação falha e a versão anterior continua
//  no ar: veja o aviso na aba Deployments da Vercel.
// ---------------------------------------------------------------------------------------------------
