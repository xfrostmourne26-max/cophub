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
  saudacoes: [
    '{saudacao}, {nome}! Bom plantão 🦫',
    '{saudacao}, {nome}! A Capi está por aqui se precisar 🦫',
    '{saudacao}, {nome}! Capim conferido, headset a postos. Vamos nessa? 🌿',
    '{saudacao}, {nome}! Ligação difícil? Respira, que eu cuido dos atalhos.',
    '{saudacao}, {nome}! Já bebeu água hoje? A capivara aqui recomenda 💧',
  ],
  aniversario: '🎉 Feliz aniversário, {nome}! A Capi deseja um ótimo dia.',
  curiosidade: [
    '{nome}, lembrei de uma coisa sobre você: {texto}',
    '{nome}, está nos arquivos secretos da Capi: {texto}',
    'Momento curiosidade, {nome}! {texto}',
  ],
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
    'interacao-capi': ["Chefe Jean, área livre de pipoca? 🍿🚫"],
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
    'interacao-capi': ["Professor {nome}, hoje tem aula de história ou de plantão?"],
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
    curiosidades: ['Antiga Supervisora que Subia os funcionários.'],
    'interacao-capi': ["{nome}, coordenação na área! A Capi ajeitou a postura 🦫"],
  },

  {
    nome: "Vitor Duarte Da Gama",
    apelido: '',
    email: "vgamad@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Participou na criação e manutenção do CopHub e da capi-delta.", "Na linha de frente, é responsável por publicar a Capi na loja oficial do Chrome Extensions."],
    'interacao-capi': ["{nome}, a loja do Chrome manda lembranças. Capi publicada é Capi feliz!"],
  },
  {
    nome: "Matheus Ribeiro Silva Barros",
    apelido: '',
    email: "msilvari@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Segundo melhor falador de Español do COPOM."],
    'interacao-capi': ["¿Todo bien, {nome}? La capibara está aquí 🦫"],
  },
  {
    nome: "Cristiane Calabrese",
    apelido: '',
    email: "ccalabrese@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Apesar de ganhar um BIS BRANCO, ainda assim acha justo comparar com um mísero Milka.", "Sempre compra guloseimas para o time.", "Sustenta o vício insaciável por Monster do Castilho.", "No turno dela ninguém passa fome."],
    'interacao-capi': ["{nome}, o time pergunta: hoje tem guloseima? 🍫", "pausa: Pausa! BIS branco ou Milka?"],
  },
  {
    nome: "Thaissa Carolina Nazário De Jesus",
    apelido: '',
    email: "tnazario@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Tome cuidado com essa aí."],
    'interacao-capi': ["CAMISETA NOVA, THAISSA?"],
  },
  {
    nome: "Ingridi Dos Santos Vaz",
    apelido: '',
    email: "isantosdos@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Essa tem coragem."],
    'interacao-capi': [],
  },
  {
    nome: "Ana Carolina Santos",
    apelido: '',
    email: "acarolina@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Responsável por alimentar 80% da equipe Delta em meados de setembro a novembro."],
    'interacao-capi': ["{nome}, a Delta agradece cada lanche. A Capi aceita capim 🌿"],
  },
  {
    nome: "Icaro Daniel Da Silva Rodrigues",
    apelido: '',
    email: "isdaniel@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Responsável por perder 2 latinhas de Monster a caminho do trabalho por conta de 'GRAU' na moto.", "Uma máquina de matar.", "Já teve uma fratura no dedo indicador da mão direita causada por uma pressão na junta do dedo após tampar as vias auditivas da funcionária Ingridi Vaz."],
    'interacao-capi': ["{nome}, hoje os Monsters chegaram inteiros? 🏍️"],
  },
  {
    nome: "Pollyana Andrade Asserman Da Silva",
    apelido: '',
    email: "passerman@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Gente boa.", "Futura Doutora."],
    'interacao-capi': [],
  },
  {
    nome: "Sara Rebeca Da Rocha Pombo",
    apelido: '',
    email: "srocha@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Atendente",
    sobre: '',
    curiosidades: ["Veio da BRAVO para a DELTA pra ficar.", "Vegetariana.", "Frequentemente confundida como 'SARA RECEBA' pelo nosso Super."],
    'interacao-capi': ["{nome}, sem pressa: é SARA, não RECEBA. Eu anotei certo 🦫", "pausa: Pausa! Meu capim também é vegetariano 🌱"],
  },
  {
    nome: "Anderson Luiz De Matos Domingues",
    apelido: '',
    email: "amatosl@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "delta",
    equipes: ["Delta"],
    cargo: "Supervisor",
    sobre: '',
    curiosidades: ["Possui uma EcoSport vermelha.", "Já perdeu a placa do veículo nas dependências do COPOM; levou alguns dias até recuperar, graças a uma ação conjunta da DELTA e da ALPHA.", "Durante um sorteio de véspera de Natal da equipe Delta, de um voucher de 150 reais, foi acusado de ter forjado o sorteio, pois o nome 'Carlos' sempre aparecia nos testes.", "Responsável pelo número elevado de reclamações envolvendo a escala de dezembro.", "O primeiro a receber as broncas pela Indra como um todo."],
    'interacao-capi': ["Super, a placa da EcoSport está no lugar? 🚗"],
  },
  {
    nome: "Claudio Rogerio Bertho Da Silva",
    apelido: '',
    email: "cbertho@minsait.com",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "charlie",
    equipes: ["Charlie"],
    cargo: "Supervisor",
    sobre: '',
    curiosidades: ["Responsável por vários sistemas que outras pessoas da gestão utilizam.", "Barra de cereal.", "Conhecido por ofertas irrecusáveis de troca de turnos, convertendo os melhores atendentes dos outros turnos para a Charlie."],
    'interacao-capi': ["{nome}, alguma oferta irrecusável de troca de turno hoje?", "pausa: Barra de cereal na pausa, {nome}?"],
  },
  // ---- EX-INTEGRANTES (sem "equipes", para não serem listados como equipe atual) ----
  {
    nome: "Maricelle Barcelos",
    apelido: '',
    email: "",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "",
    equipes: [],
    cargo: "Ex-integrante",
    setor: "não faz mais parte da equipe",
    sobre: '',
    curiosidades: ["Parceira."],
    'interacao-capi': [],
  },
  {
    nome: "Erick",
    apelido: '',
    email: "",
    matricula: '',
    admissao: '', // DD-MM-AAAA
    aniversario: '', // DD-MM
    turno: "",
    equipes: [],
    cargo: "Ex-atendente",
    setor: "ex-integrante da Delta",
    sobre: '',
    curiosidades: ["Vibe codou uma extensão da qual o time ficou dependente; depois saiu e o acesso foi bloqueado."],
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

  {
    titulo: "Equipe Delta",
    tags: ["delta", "equipe delta", "turno delta"],
    texto: "A Delta é a equipe do turno das 18:00 às 00:20. Hoje fazem parte dela o supervisor Anderson e Castilho, Vitor, Matheus, Cristiane, Thaissa, Ingridi, Ana Carolina, Icaro, Pollyana e Sara (que veio da Bravo para ficar). O supervisor Gustavo, folguista, também atende a Delta. Já passaram pela equipe: Erick.",
  },
  {
    titulo: "O sorteio de Natal da Delta",
    tags: ["sorteio", "voucher", "carlos"],
    texto: "Num sorteio de véspera de Natal da Delta, valendo um voucher de 150 reais, o supervisor Anderson foi acusado de forjar o resultado, porque o nome 'Carlos' sempre aparecia nos testes.",
  },
  {
    titulo: "A placa perdida",
    tags: ["placa", "ecosport"],
    texto: "O supervisor Anderson perdeu a placa da EcoSport vermelha nas dependências do COPOM. Levou alguns dias até recuperá-la, graças a uma ação conjunta da Delta com a Alpha.",
  },

  {"titulo": "Monster: o combustível do Castilho", "tags": ["monster", "energetico", "castilho"], "texto": "Castilho, criador do CopHub e da Capi, é fã de Monster no sabor tradicional. A Cristiane ajuda a manter o estoque desse vício em dia."},
  {"titulo": "BIS branco x Milka", "tags": ["bis", "milka", "guloseima", "chocolate"], "texto": "Na Delta, a Cristiane garante que ninguém passa fome no turno dela. Mesmo ganhando um BIS branco, ela ainda acha justo comparar com um Milka."},
  {"titulo": "As trocas irrecusáveis da Charlie", "tags": ["charlie", "troca de turno", "claudio"], "texto": "O supervisor Claudio, da Charlie, é conhecido pelas ofertas irrecusáveis de troca de turno, que levam ótimos atendentes de outros turnos para a equipe dele."},
  {"titulo": "Zona livre de pipoca", "tags": ["pipoca", "jean", "alpha"], "texto": "Jean Da Silva ficou conhecido como o primeiro supervisor da Indra a eliminar completamente o consumo de pipoca nos domínios do COPOM."},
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
