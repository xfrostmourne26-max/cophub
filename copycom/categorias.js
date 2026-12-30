/* ==========================================================================
   COPYCOM — CATEGORIAS
   Tudo o que o gerador mostra nasce aqui.
   ========================================================================== */
window.COPYCOM_CATEGORIAS = (() => {

/* ---------- 1. NATUREZAS ---------- */
const NAT = Object.freeze({
  sossego:          'PERTURBACAO DO TRABALHO OU SOSSEGO ALHEIO',
  direcao:          'DIRECAO PERIGOSA DE VEICULO OU EMBARCACAO',
  lesao:            'LESAO CORPORAL',
  violDomestica:    'LESAO CORPORAL - VIOLENCIA DOMESTICA E FAMILIAR',
  descMedida:       'DESCUMPRIMENTO DE MEDIDA PROTETIVA (ART. 24-A LEI 11.340/06)',
  descMedidaMulher: 'MULHER - DESCUMPRIR DECISÃO JUDICIAL QUE DEFERE MEDIDAS PROTETIVAS DE URGÊNCIA',
  ameaca:           'AMEACA',
  viasFato:         'VIAS DE FATO',
  desaparecimento:  'DESAPARECIMENTO DE PESSOA - SEM ILICITUDE',
  desapMenor:       'DESAPARECIMENTO DE CRIANCA - SEM ILICITUDE',
  apoio:            'APOIO A OUTROS ORGAOS - SEM ILICITUDE',
  animalSolto:      'OMISSAO DE CAUTELA NA GUARDA DE ANIMAIS',
  maustratosAnimal: 'CRIMES DE MAUS TRATOS AOS ANIMAIS QUANDO SE TRATAR DE CÃO E GATOS',
  furto:            'FURTO SIMPLES',
  furtoFios:        'FURTO DE FIOS, CABOS OU EQUIPAMENTOS DE FORNECIMENTO OU TRANSMISSÃO DE ENERGIA ELETRICA/TELEFONIA/TRANSFERENCIAS DE DADOS OU MATERIAIS FERROVIARIOS OU',
  roubo:            'ROUBO',
  atoObsceno:       'ATO OBSCENO',
  abandono:         'ABANDONO DE INCAPAZ',
  maustratos:       'MAUS-TRATOS',
  alarme:           'DISPARO DE ALARME',
  invasaoAlarme:    'INVASAO DE ESTABELECIMENTO IND., COM., AGRICOLA / SABOTAGEM',
  dano:             'DANO',
  furtoQualificado: 'FURTO QUALIFICADO',
  disparo:          'DISPARO DE ARMA DE FOGO',
  trafico:          'ADQUIRIR / VENDER / FORNECER E OU PRODUZIR DROGAS',
  usoDrogas:        'DROGAS PARA O CONSUMO PESSOAL',
  invasaoCasa:      'VIOLACAO DE DOMICILIO',
  invasaoEstab:     'INVASAO DE ESTABELECIMENTO IND. / COM. / AGRICOLA / SABOTAGEM',
  retirada:         'RETIRADA DE PERTENCES – PREVENÇÃO À VIOLÊNCIA DOMÉSTICA E FAMILIAR',
  suspeito:         'ABORDAGEM DE SUSPEITOS - SEM ILICITUDE',
  incendio:         'INCÊNDIO / EMISSÃO DE FUMAÇA'
});

/* ---------- 2. ATALHOS ---------- */
const slug = t => String(t)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const op = (rotulo, a, b) => {
  const temTexto = typeof a === 'string';
  const extra = (a && typeof a === 'object') ? a : (b || {});
  return { valor: rotulo, rotulo, ...(temTexto ? { texto: a } : {}), ...extra };
};

const ops = (itens, extra = {}) =>
  itens.map(i => Array.isArray(i) ? op(i[0], i[1], { ...extra, ...(i[2] || {}) }) : op(i, extra));

const comOpcoes = tipo => (id, rotulo, opcoes, extra = {}) => ({ id, tipo, rotulo, opcoes, ...extra });
const simples   = tipo => (id, rotulo, extra = {}) => ({ id, tipo, rotulo, ...extra });

const lista    = comOpcoes('lista');
const radio    = comOpcoes('radio');
const multi    = comOpcoes('multi');
const texto    = simples('texto');
const area     = simples('area');
const numero   = simples('numero');
const checkbox = simples('checkbox');

const categoria = (nome, descricao, campos, extra = {}) => ({
  id: slug(nome),
  nome,
  descricao,
  separador: ' ',
  icone: 'fa-solid fa-file-lines',
  cor: '#64748b',
  campos,
  ...extra
});

const orientar = (nome, orientacao, palavrasChave = [], extra = {}) => ({
  id: slug(nome),
  nome,
  descricao: 'Não é atendimento nosso — oriente o solicitante e transfira a ligação.',
  icone: 'fa-solid fa-circle-info',
  cor: '#d97706',
  palavrasChave,
  orientacao,
  campos: [],
  ...extra
});

/* ---------- 3. CONSTANTES E BLOCOS PRONTOS ---------- */
const ORGAOS_VIATURA = [
  'SAMU', 'SIATE', 'CORPO DE BOMBEIROS',
  'POLÍCIA CIVIL', 'POLÍCIA MILITAR', 'GUARDA MUNICIPAL', 'DEFESA CIVIL'
];
const ORGAOS_ID = [...ORGAOS_VIATURA, 'CONSELHO TUTELAR', 'OFICIAL DE JUSTIÇA'];

const AUTORES_FAMILIARES = [
  ['MARIDO', 'SEU MARIDO'], ['ESPOSA', 'SUA ESPOSA'],
  ['COMPANHEIRO', 'SEU COMPANHEIRO'], ['COMPANHEIRA', 'SUA COMPANHEIRA'],
  ['EX-MARIDO', 'SEU EX-MARIDO'], ['EX-ESPOSA', 'SUA EX-ESPOSA'],
  ['EX-COMPANHEIRO', 'SEU EX-COMPANHEIRO'], ['EX-COMPANHEIRA', 'SUA EX-COMPANHEIRA'],
  ['NAMORADO', 'SEU NAMORADO'], ['NAMORADA', 'SUA NAMORADA'],
  ['EX-NAMORADO', 'SEU EX-NAMORADO'], ['EX-NAMORADA', 'SUA EX-NAMORADA'],
  ['FILHO', 'SEU FILHO'], ['FILHA', 'SUA FILHA'],
  ['PAI', 'SEU PAI'], ['MÃE', 'SUA MÃE'],
  ['PADRASTO', 'SEU PADRASTO'], ['MADRASTA', 'SUA MADRASTA'],
  ['IRMÃO', 'SEU IRMÃO'], ['IRMÃ', 'SUA IRMÃ'],
  ['GENRO', 'SEU GENRO'], ['NORA', 'SUA NORA']
];

const AUTORES_TERCEIROS = [
  ['VIZINHO', 'SEU VIZINHO'], ['VIZINHA', 'SUA VIZINHA'],
  ['CONHECIDO', 'UM CONHECIDO'], ['DESCONHECIDO', 'UM DESCONHECIDO']
];

const BLOCO = {
  local: (obrigatorio = true) => [
    lista('tipo-local', 'TIPO DE LOCAL', ops([
      ['CASA', 'NA RESIDÊNCIA', { valor: 'casa' }],
      ['APARTAMENTO', 'NO APARTAMENTO', { valor: 'apto' }],
      ['CONDOMÍNIO', 'NO CONDOMÍNIO', { valor: 'condominio' }],
      ['ESTABELECIMENTO', 'NO ESTABELECIMENTO', { valor: 'estab' }],
      ['ESCOLA', 'NA ESCOLA', { valor: 'escola' }],
      ['IGREJA', 'NA IGREJA', { valor: 'igreja' }],
      ['PRAÇA', 'NA PRAÇA', { valor: 'praca' }],
      ['RUA', 'NA RUA', { valor: 'rua' }]
    ]), { obrigatorio }),
    lista('localizado', 'LOCALIZAÇÃO', ops([
      'PRÓXIMO', 'EM FRENTE', 'AO LADO', 'NOS FUNDOS',
      'DE ESQUINA', 'ACIMA', 'ABAIXO', 'NA RUA DE TRÁS', 'FINAL DA RUA'
    ]), { obrigatorio }),
    texto('estab-nome', 'NOME DO LOCAL / ESTABELECIMENTO', {
      placeholder: 'Ex.: Bar do Zé, Cond. Solar...',
      mostrarSe: { campo: 'tipo-local', igual: ['estab', 'igreja', 'condominio', 'escola'] },
      texto: 'DE NOME {valor}'
    })
  ],

  recorrente: () => radio(
    'recorrente',
    'É RECORRENTE?',
    ops(['INFORMA SER RECORRENTE']),
    { pontoAntes: true, texto: '{valor}' }
  ),

  vitima: (sufixo) => lista('vitima', 'VÍTIMA', ops([
    ['SOLICITANTE', 'QUE'],
    ['FAMILIAR', 'QUE UM FAMILIAR SEU'],
    ['FILHO', 'QUE SEU FILHO'], ['FILHA', 'QUE SUA FILHA'],
    ['MÃE', 'QUE SUA MÃE'], ['PAI', 'QUE SEU PAI'],
    ['VIZINHO', 'QUE SEU VIZINHO'], ['VIZINHA', 'QUE SUA VIZINHA'],
    ['CRIANÇA', 'QUE UMA CRIANÇA'], ['IDOSO', 'QUE UM IDOSO'],
    ['OUTRA PESSOA', 'QUE UMA PESSOA']
  ]), { obrigatorio: true, texto: `SOLICITANTE INFORMA {valor} ${sufixo}` }),

  autores: (id = 'autor', rotulo = 'AUTOR', { marcarViolDomestica = true } = {}) => lista(id, rotulo, [
    ...ops(AUTORES_FAMILIARES, marcarViolDomestica ? { natureza: NAT.violDomestica } : {}),
    ...ops(AUTORES_TERCEIROS)
  ], { obrigatorio: true, texto: 'POR PARTE DE {valor}' }),

  situacao: (extras = []) => lista('situacao', 'SITUAÇÃO', ops([
    ['AUTOR NO LOCAL', 'INFORMA QUE O AUTOR AINDA SE ENCONTRA NO LOCAL'],
    ['AUTOR EVADIU-SE', 'INFORMA QUE O AUTOR SE EVADIU DO LOCAL'],
    ...extras
  ]), { pontoAntes: true }),

  veiculo: (id = 'veiculo', rotulo = 'VEÍCULO', extra = {}) => texto(id, rotulo, {
    pontoAntes: true,
    placeholder: 'Ex.: Gol prata, placa ABC-1D23',
    texto: 'VEÍCULO ENVOLVIDO: {valor}',
    ...extra
  }),

  descricao: (id = 'descricao', rotulo = 'DESCRIÇÃO DO AUTOR', extra = {}) => area(id, rotulo, {
    pontoAntes: true,
    placeholder: 'Ex.: homem, camiseta preta, bermuda jeans...',
    texto: 'AUTOR DESCRITO COMO {valor}',
    ...extra
  }),

  /* Fatos sobre o solicitante. Pedido de apoio/viatura NÃO entra aqui. */
  solicitante: () => multi('info-solicitante', 'SOLICITANTE', ops([
    'PEDE ANONIMATO',
    ['IRÁ REPRESENTAR', 'RELATA QUE IRÁ REPRESENTAR']
  ]), { pontoAntes: true, texto: '{valor}' }),

  /* EXCEÇÃO: somente prioridade (violência doméstica contra a mulher) */
  apoioPrioridade: (quando) => checkbox('apoio-prioridade', 'PEDE APOIO DA POLÍCIA (PRIORIDADE)', {
    pontoAntes: true,
    texto: 'PEDE APOIO DA POLÍCIA',
    ...(quando ? { mostrarSe: quando } : {})
  })
};

/* ---------- 3b. PRIORIDADES ---------- */
const FAMILIARES = new Set(AUTORES_FAMILIARES.map(([rotulo]) => rotulo));

/* Violência doméstica contra a mulher: autor familiar/parceiro e vítima que não é claramente homem */
const violDomesticaMulher = campoAutor => valor => {
  const autor = valor(campoAutor), vitima = valor('vitima');
  if (!FAMILIARES.has(autor) || ['FILHO', 'PAI', 'VIZINHO'].includes(vitima)) return false;
  return !(vitima === 'SOLICITANTE' && /ESPOSA|COMPANHEIRA|NAMORADA/.test(autor));
};

/* Desaparecimento prioritário: menor, idoso ou pessoa especial */
const desaparecidoPrioritario = valor => {
  const pessoa = valor('pessoa');
  const idade = valor('idade');
  const temIdade = idade !== undefined && idade !== null && idade !== '';
  return ['BEBÊ', 'CRIANÇA', 'ADOLESCENTE', 'IDOSO', 'PESSOA COM DEFICIÊNCIA'].includes(pessoa)
    || (temIdade && (Number(idade) < 18 || Number(idade) >= 60))
    || [].concat(valor('condicoes') || []).some(c => /DEFICIÊNCIA|AUTISTA|DEMÊNCIA|PSIQUIÁTRICOS|SURTO/.test(c));
};

/* ---------- 4. CATEGORIAS (ordenam automaticamente em ordem alfabética em app.js) ---------- */
return [
  orientar(
    'Acidente de Trânsito',
    'Oriente e transfira para o "96190".',
    ['acidente de transito', 'acidente transito', 'batida', 'colisao', 'capotamento', 'atropelamento'],
    { id: 'acidente-transito-orientacao', icone: 'fa-solid fa-car-burst', cor: '#d97706' }
  ),

  categoria('Abandono de Incapazes', 'Periclitação da Vida e da Saúde', [
    lista('incapaz', 'QUEM', ops([
      ['CRIANÇA', 'UMA CRIANÇA'],
      ['BEBÊ', 'UM BEBÊ'],
      ['ADOLESCENTE', 'UM ADOLESCENTE'],
      ['IDOSO', 'UM IDOSO'],
      ['PESSOA COM DEFICIÊNCIA', 'UMA PESSOA COM DEFICIÊNCIA'],
      ['PESSOA ACAMADA', 'UMA PESSOA ACAMADA']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA ABANDONO DE {valor}' }),
    numero('idade', 'IDADE APROXIMADA', {
      texto: 'COM APROXIMADAMENTE {valor} {valor|ANO|ANOS}',
      textoZero: 'COM MENOS DE 1 ANO'
    }),
    ...BLOCO.local(false),
    multi('situacao', 'SITUAÇÃO', [
      ...ops([
        'DESACOMPANHADO', 'TRANCADO EM RESIDÊNCIA', 'SEM ALIMENTAÇÃO', 'SEM HIGIENE',
        'EM LOCAL INSALUBRE', 'EM VEÍCULO FECHADO', 'EM VIA PÚBLICA', 'COM FERIMENTOS APARENTES'
      ]),
      op('COM SINAIS DE MAUS-TRATOS', { natureza: NAT.maustratos })
    ], { pontoAntes: true, texto: 'INFORMA QUE SE ENCONTRA {valor}' }),
    lista('tempo', 'HÁ QUANTO TEMPO', ops(['HÁ ALGUMAS HORAS', 'DESDE ONTEM', 'HÁ VÁRIOS DIAS']),
      { pontoAntes: true, texto: 'A SITUAÇÃO PERDURA {valor}' }),
    lista('responsavel', 'RESPONSÁVEL', ops([
      ['NÃO LOCALIZADO', 'RESPONSÁVEL NÃO LOCALIZADO'],
      ['SAIU E NÃO VOLTOU', 'RESPONSÁVEL SAIU E NÃO RETORNOU'],
      ['EMBRIAGADO', 'RESPONSÁVEL ESTÁ EMBRIAGADO'],
      ['SOB EFEITO DE DROGAS', 'RESPONSÁVEL APARENTA ESTAR SOB EFEITO DE DROGAS'],
      ['SE RECUSA A CUIDAR', 'RESPONSÁVEL SE RECUSA A PRESTAR CUIDADOS']
    ]), { pontoAntes: true }),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-child-reaching',
    cor: '#a855f7',
    palavrasChave: ['abandono', 'incapaz', 'crianca sozinha', 'bebe', 'idoso sozinho', 'acamado', 'crianca trancada', 'negligencia'],
    natureza: NAT.abandono
  }),

  categoria('Ameaça', 'Crime contra a Pessoa', [
    BLOCO.vitima('ESTARIA SENDO ALVO DE AMEAÇAS'),
    BLOCO.autores('autor', 'AMEAÇANTE', { marcarViolDomestica: false }),
    lista('meio', 'MEIO', ops([
      'PESSOALMENTE',
      ['TELEFONE', 'ATRAVÉS DE LIGAÇÕES TELEFÔNICAS'],
      ['WHATSAPP', 'ATRAVÉS DE MENSAGENS DE WHATSAPP'],
      ['REDES SOCIAIS', 'ATRAVÉS DE REDES SOCIAIS']
    ])),
    multi('teor', 'AMEAÇA DE', ops([
      'MORTE', 'AGRESSÃO FÍSICA', 'DANO AO PATRIMÔNIO', 'USO DE ARMA DE FOGO', 'USO DE ARMA BRANCA'
    ]), { pontoAntes: true, texto: 'RELATA AMEAÇAS DE {valor}' }),
    BLOCO.situacao(),
    BLOCO.recorrente(),
    BLOCO.solicitante(),
    BLOCO.apoioPrioridade(violDomesticaMulher('autor'))
  ], {
    icone: 'fa-solid fa-triangle-exclamation',
    cor: '#ea580c',
    palavrasChave: ['ameaca', 'ameaçado', 'ameaçando', 'intimidacao', 'matar', 'morte', 'perseguicao'],
    natureza: NAT.ameaca
  }),

  categoria('Animal Solto', 'Animal em via pública', [
    lista('animal', 'ANIMAL', ops([
      ['CAVALO', 'A PRESENÇA DE UM CAVALO SOLTO'],
      ['BOI / VACA', 'A PRESENÇA DE GADO SOLTO'],
      ['CACHORRO', 'A PRESENÇA DE UM CÃO SOLTO'],
      ['PORCO', 'A PRESENÇA DE UM PORCO SOLTO'],
      ['ANIMAL DE GRANDE PORTE', 'A PRESENÇA DE ANIMAL DE GRANDE PORTE SOLTO'],
      ['ANIMAL SILVESTRE', 'A PRESENÇA DE ANIMAL SILVESTRE']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}' }),
    multi('onde', 'ONDE', ops([
      'EM VIA PÚBLICA', 'EM RODOVIA', 'EM FRENTE A ESCOLA', 'EM ÁREA RESIDENCIAL', 'EM PRAÇA', 'EM ESTRADA RURAL'
    ]), { texto: '{valor}' }),
    multi('risco', 'RISCO', [
      op('AGRESSIVO', 'ESTÁ AGRESSIVO'),
      op('FERIDO', 'ESTÁ FERIDO'),
      op('RISCO DE ACIDENTE', 'PODE CAUSAR ACIDENTE DE TRÂNSITO'),
      op('ATACOU PESSOA', 'ATACOU UMA PESSOA', { natureza: NAT.lesao })
    ], { pontoAntes: true, texto: 'INFORMA QUE O ANIMAL {valor}' }),
    lista('dono', 'PROPRIETÁRIO', [
      op('CONHECIDO', 'INFORMA CONHECER O PROPRIETÁRIO DO ANIMAL'),
      op('DESCONHECIDO', 'INFORMA NÃO CONHECER O PROPRIETÁRIO DO ANIMAL', {
        palavrasChave: ['animal sem dono', 'animal abandonado', 'de rua'],
        orientacao: 'Com ausência de um responsável, oriente o solicitante e transfira para a Prefeitura (0156).'
      })
    ], { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-horse',
    cor: '#16a34a',
    palavrasChave: ['animal', 'solto', 'cavalo', 'vaca', 'boi', 'cachorro', 'cao', 'porco', 'gado', 'silvestre'],
    natureza: NAT.animalSolto
  }),

  categoria('Apoio a Outros Órgãos', 'Apoio a outros órgãos', [
    lista('orgao', 'ÓRGÃO', ops([
      'SAMU', 'SIATE', 'CORPO DE BOMBEIROS', 'POLÍCIA CIVIL', 'POLÍCIA MILITAR',
      'GUARDA MUNICIPAL', 'CONSELHO TUTELAR', 'DEFESA CIVIL', 'PREFEITURA',
      'OFICIAL DE JUSTIÇA', ['OUTRO ÓRGÃO', 'ÓRGÃO']
    ]), { obrigatorio: true, texto: 'APOIO SOLICITADO PELO(A) {valor}' }),
    texto('orgao-outro-nome', 'NOME DO ÓRGÃO', {
      placeholder: 'Ex.: IAT',
      mostrarSe: { campo: 'orgao', igual: 'OUTRO ÓRGÃO' },
      texto: 'DE NOME {valor}'
    }),
    texto('apoio-funcao', 'FUNÇÃO / PATENTE', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ORGAOS_VIATURA },
      placeholder: 'FUNÇÃO / PATENTE...',
      texto: 'FUNÇÃO / PATENTE: {valor}'
    }),
    texto('apoio-nome', 'NOME COMPLETO', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ORGAOS_ID },
      placeholder: 'NOME...',
      texto: 'NOME COMPLETO: {valor}'
    }),
    texto('apoio-rg', 'NÚMERO DO RG/CPF', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ORGAOS_ID },
      placeholder: 'DOCUMENTO...',
      texto: 'PORTADOR DO DOCUMENTO: {valor}'
    }),
    texto('apoio-prefixo', 'PREFIXO DA VIATURA / AMBULÂNCIA', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ORGAOS_VIATURA },
      placeholder: 'PREFIXO...',
      texto: 'PREFIXO DA VIATURA / AMBULÂNCIA: {valor}'
    }),
    multi('motivo', 'APOIO PARA', ops([
      'ATENDIMENTO MÉDICO', 'ISOLAMENTO E SEGURANÇA DO LOCAL', 'CONTENÇÃO DE PESSOA EM SURTO',
      'CUMPRIMENTO DE MANDADO', 'CONDUÇÃO DE PESSOA', 'BUSCA DE PESSOA', 'SEGURANÇA DA EQUIPE'
    ]), { texto: 'PARA {valor}' }),
    texto('numero-mandado', 'NÚMERO DO MANDADO', {
      pontoAntes: true, manterPontos: true,
      mostrarSe: { campo: 'motivo', igual: 'CUMPRIMENTO DE MANDADO' },
      placeholder: 'Ex.: 0001234-56.2024.8.16.0001',
      texto: 'MANDADO N° {valor}'
    }),
    area('detalhes', 'DETALHES', { pontoAntes: true, placeholder: 'Informações adicionais do apoio', texto: '{valor}' })
  ], {
    icone: 'fa-solid fa-handshake-angle',
    cor: '#0284c7',
    palavrasChave: ['apoio', 'samu', 'siate', 'bombeiro', 'guarda municipal', 'conselho tutelar', 'defesa civil', 'oficial de justica', 'obm', 'opm', 'mandado'],
    natureza: NAT.apoio
  }),

  categoria('Atividade Suspeita', 'Averiguação de suspeitos', [
    lista('alvo', 'SUSPEITO(S)', ops([
      ['INDIVÍDUO DESCONHECIDO', 'UM INDIVÍDUO DESCONHECIDO'],
      ['INDIVÍDUOS DESCONHECIDOS', 'INDIVÍDUOS DESCONHECIDOS'],
      ['SUSPEITO CONHECIDO', 'UM SUSPEITO CONHECIDO'],
      ['GRUPO DE SUSPEITOS', 'UM GRUPO DE SUSPEITOS']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA ATIVIDADE DE {valor}' }),
    numero('qtd', 'QUANTIDADE (SE INFORMADA)', {
      min: 0,
      placeholder: 'Ex.: 1',
      texto: '({valor} {valor|PESSOA|PESSOAS})',
      textoZero: ''
    }),
    multi('conduta', 'ATIVIDADE / COMPORTAMENTO', [
      ...ops([
        ['SENTADO EM FRENTE A IMÓVEIS VAZIOS', 'NO QUAL ESTARIA SENTADO EM FRENTE A RESIDÊNCIAS VAZIAS OU SEM MORADORES NO MOMENTO (EX.: PERÍODO DE FÉRIAS)'],
        ['OBSERVANDO RESIDÊNCIAS', 'OBSERVANDO RESIDÊNCIAS'],
        ['CIRCULANDO REPETIDAMENTE', 'CIRCULANDO REPETIDAMENTE PELO LOCAL'],
        ['ESCONDIDO NO LOCAL', 'ESCONDIDO NO LOCAL'],
        ['COM OBJETOS SUSPEITOS', 'PORTANDO OBJETOS SUSPEITOS']
      ]),
      op('TENTANDO ABRIR VEÍCULOS', 'TENTANDO ABRIR VEÍCULOS', { natureza: NAT.furto }),
      op('FURTANDO FIOS / CABOS', 'FURTANDO FIOS / CABOS', { natureza: NAT.furtoFios }),
      op('ESCALANDO MURO', 'ESCALANDO MURO', { natureza: NAT.invasaoCasa }),
      op('USANDO DROGAS', 'CONSUMINDO DROGAS', { natureza: NAT.usoDrogas })
    ], { pontoAntes: true, texto: '{valor}' }),
    ...BLOCO.local(false),
    area('descricao-suspeito', 'DESCRIÇÃO DO SUSPEITO', {
      pontoAntes: true,
      placeholder: 'Ex.: MASCULINO, ALTO, MAGRO, BRANCO, BERMUDA VERDE, CAMISA VERDE, CHINELO, BONÉ BRANCO...',
      texto: 'DESCRIÇÃO: {valor}'
    }),
    BLOCO.veiculo('veiculo-suspeito', 'VEÍCULO (SE HOUVER)'),
    lista('desloc', 'DESLOCAMENTO', ops(['A PÉ', 'DE BICICLETA', 'DE MOTOCICLETA', 'DE AUTOMÓVEL']),
      { pontoAntes: true, texto: 'DESLOCAMENTO: {valor}' }),
    lista('estado', 'SITUAÇÃO', ops([
      ['NAS PROXIMIDADES', 'O MESMO AINDA SE ENCONTRA NAS PROXIMIDADES'],
      ['AINDA NO LOCAL', 'O MESMO AINDA SE ENCONTRA NO LOCAL'],
      ['JÁ NÃO ESTÁ NO LOCAL', 'O MESMO JÁ NÃO SE ENCONTRA NO LOCAL']
    ]), { pontoAntes: true, texto: '{valor}' }),
    BLOCO.solicitante()
  ], {
    id: 'atividade-suspeita',
    icone: 'fa-solid fa-user-secret',
    cor: '#475569',
    palavrasChave: [
      'atividade suspeita', 'suspeito', 'suspeita', 'atitude suspeita', 'averiguacao',
      'rondando', 'pessoa estranha', 'casa vazia', 'ferias', 'férias', 'descricao'
    ],
    natureza: NAT.suspeito
  }),

  categoria('Ato Obsceno', 'Ultraje Público ao Pudor', [
    lista('autor', 'AUTOR', ops([
      ['HOMEM', 'UM HOMEM'], ['MULHER', 'UMA MULHER'], ['CASAL', 'UM CASAL'],
      ['GRUPO DE PESSOAS', 'UM GRUPO DE PESSOAS'], ['INDIVÍDUO', 'UM INDIVÍDUO']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA QUE {valor}' }),
    multi('ato', 'ATO', ops([
      'EXIBINDO OS GENITAIS', 'MASTURBANDO-SE', 'PRATICANDO ATO SEXUAL',
      'SIMULANDO ATO SEXUAL', 'URINANDO', 'ANDANDO NU'
    ]), { obrigatorio: true, texto: 'ESTARIA {valor}' }),
    multi('onde', 'ONDE', ops([
      'EM VIA PÚBLICA', 'EM PRAÇA PÚBLICA', 'EM FRENTE A ESCOLA',
      'EM FRENTE A RESIDÊNCIA DO SOLICITANTE', 'NO INTERIOR DE VEÍCULO', 'PRÓXIMO A CRIANÇAS'
    ]), { texto: '{valor}' }),
    BLOCO.descricao(),
    BLOCO.situacao(),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-eye-slash',
    cor: '#db2777',
    palavrasChave: ['ato obsceno', 'obsceno', 'pelado', 'nu', 'exibicionismo', 'masturbando', 'urinando', 'sexo na rua'],
    natureza: NAT.atoObsceno
  }),

  categoria('Desaparecimento', 'Pessoa desaparecida', [
    lista('pessoa', 'QUEM DESAPARECEU', [
      op('BEBÊ', 'UM BEBÊ', { natureza: NAT.desapMenor }),
      op('CRIANÇA', 'UMA CRIANÇA', { natureza: NAT.desapMenor }),
      op('ADOLESCENTE', 'UM ADOLESCENTE', { natureza: NAT.desapMenor }),
      ...ops([['ADULTO', 'UM ADULTO'], ['IDOSO', 'UM IDOSO'], ['PESSOA COM DEFICIÊNCIA', 'UMA PESSOA COM DEFICIÊNCIA']])
    ], { obrigatorio: true, texto: 'SOLICITANTE INFORMA O DESAPARECIMENTO DE {valor}' }),
    texto('nome', 'NOME', { placeholder: 'Nome completo', texto: 'DE NOME {valor}' }),
    numero('idade', 'IDADE', { texto: 'COM {valor} {valor|ANO|ANOS} DE IDADE', textoZero: 'COM MENOS DE 1 ANO DE IDADE' }),
    lista('parentesco', 'SOLICITANTE É', ops(['RESPONSÁVEL LEGAL', 'FAMILIAR', 'AMIGO', 'VIZINHO', 'CONHECIDO']),
      { pontoAntes: true, texto: 'SOLICITANTE É {valor} DO DESAPARECIDO' }),
    lista('tempo', 'DESAPARECIDO HÁ', ops([
      'POUCOS MINUTOS', 'ALGUMAS HORAS', 'MENOS DE 24 HORAS', 'MAIS DE 24 HORAS', 'MAIS DE 48 HORAS', 'MAIS DE 7 DIAS'
    ]), { pontoAntes: true, texto: 'ESTÁ DESAPARECIDO HÁ {valor}' }),
    texto('ultimo', 'ÚLTIMO LOCAL CONHECIDO', { pontoAntes: true, texto: 'ÚLTIMO LOCAL CONHECIDO: {valor}' }),
    texto('roupas', 'ROUPAS / CARACTERÍSTICAS', { pontoAntes: true, placeholder: 'Ex.: camiseta azul, bermuda preta', texto: 'VESTIA {valor}' }),
    multi('condicoes', 'CONDIÇÕES', ops([
      'POSSUI DEFICIÊNCIA', 'POSSUI TRANSTORNO DO ESPECTRO AUTISTA', 'POSSUI DEMÊNCIA OU ALZHEIMER',
      'POSSUI PROBLEMAS PSIQUIÁTRICOS', 'APRESENTA RISCO DE SURTO OU AUTOEXTERMÍNIO',
      'FAZ USO DE MEDICAÇÃO CONTÍNUA', 'JÁ DESAPARECEU ANTERIORMENTE',
      'É USUÁRIO DE DROGAS', 'ESTAVA SOB EFEITO DE ENTORPECENTES QUANDO DESAPARECEU',
      'LEVOU CELULAR E DOCUMENTOS', 'ESTÁ SEM CELULAR E DOCUMENTOS'
    ]), { pontoAntes: true, texto: 'INFORMA QUE {valor}' }),
    multi('diligencias', 'DILIGÊNCIAS', ops([
      'JÁ PROCUROU NOS LOCAIS FREQUENTADOS', 'JÁ TENTOU CONTATO POR TELEFONE', 'JÁ ACIONOU FAMILIARES E AMIGOS'
    ]), { pontoAntes: true, texto: 'SOLICITANTE {valor}' }),
    checkbox('foto', 'TEM FOTO RECENTE', { pontoAntes: true, texto: 'SOLICITANTE POSSUI FOTO RECENTE DO DESAPARECIDO' })
  ], {
    icone: 'fa-solid fa-person-circle-question',
    cor: '#7c3aed',
    palavrasChave: ['desaparecimento', 'desaparecido', 'sumiu', 'sumico', 'perdido', 'crianca perdida', 'fugiu de casa', 'idoso perdido'],
    natureza: NAT.desaparecimento,
    // Alinhamento 28/12: a descrição nunca pede viatura (o contato já é a solicitação)
    sufixo: valor => (!valor('pessoa') || desaparecidoPrioritario(valor))
      ? ''
      : '\uE000 SOLICITANTE ORIENTADO A REGISTRAR BOLETIM DE OCORRÊNCIA NA DELEGACIA',
    // Aviso só na tela do atendente; não vai para o texto
    alertaTela: valor => {
      if (!valor('pessoa')) return '';
      return desaparecidoPrioritario(valor) ? 'PRIORIDADE (menor, idoso ou pessoa especial). Informar a Supervisão.': '';
    }
  }),

  categoria('Direção Perigosa', 'Condução perigosa de veículo ou embarcação', [
    lista('veiculo-tipo', 'VEÍCULO / EMBARCAÇÃO', ops([
      ['AUTOMÓVEL', 'UM AUTOMÓVEL'],
      ['MOTOCICLETA', 'UMA MOTOCICLETA'],
      ['CAMINHONETE / SUV', 'UMA CAMINHONETE'],
      ['CAMINHÃO / CARRETA', 'UM CAMINHÃO'],
      ['ÔNIBUS / VAN', 'UM ÔNIBUS / VAN'],
      ['EMBARCAÇÃO / JET SKI', 'UMA EMBARCAÇÃO'],
      ['VÁRIOS VEÍCULOS', 'VÁRIOS VEÍCULOS']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor} EM DIREÇÃO PERIGOSA' }),
    multi('conduta', 'CONDUTA / MANOBRAS', ops([
      ['CONDUTOR EMBRIAGADO', 'CONDUTOR APARENTEMENTE EMBRIAGADO'],
      'MANOBRAS PERIGOSAS',
      'ZIGUE-ZAGUE NA VIA',
      ['ALTA VELOCIDADE', 'EXCESSO DE VELOCIDADE'],
      ['RACHA / PEGA', 'PRÁTICA DE RACHA / DISPUTA DE CORRIDA'],
      ['CAVALO DE PAU / DERRAPAGEM', 'CAVALO DE PAU / DERRAPAGENS'],
      ['EMPINANDO MOTO (GRAU)', 'MOTOCICLETA SENDO EMPINADA'],
      ['CONTRAMÃO', 'CONDUÇÃO NA CONTRAMÃO'],
      ['FURANDO SINAL / PREFERENCIAL', 'DESRESPEITO À SINALIZAÇÃO'],
      ['SUBINDO NA CALÇADA / PRAÇA', 'VEÍCULO SUBINDO EM CALÇADA / PRAÇA'],
      ['MENOR / SEM HABILITAÇÃO', 'CONDUTOR APARENTEMENTE MENOR DE IDADE OU INABILITADO']
    ]), { obrigatorio: true, pontoAntes: true, texto: 'RELATA {valor}' }),
    multi('onde', 'LOCAL / VIA', ops([
      'EM VIA PÚBLICA', 'EM AVENIDA MOVIMENTADA', 'EM RODOVIA', 'EM ÁREA RESIDENCIAL',
      'PRÓXIMO A ESCOLA', 'PRÓXIMO A PRAÇA / PARQUE', 'EM ESTACIONAMENTO', 'EM ÁREA NÁUTICA / REPRESA'
    ]), { pontoAntes: true, texto: 'OCORRENDO {valor}' }),
    BLOCO.veiculo('dados-veiculo', 'DADOS DO VEÍCULO'),
    texto('sentido', 'SENTIDO / TRAJETO', {
      pontoAntes: true,
      placeholder: 'Ex.: sentido Centro pela Av. Brasil',
      texto: 'DESLOCANDO-SE {valor}'
    }),
    multi('risco', 'RISCOS / AGRAVANTES', [
      op('RISCO DE ATROPELAMENTO', 'COM RISCO IMINENTE DE ATROPELAMENTO'),
      op('QUASE COLIDIU', 'QUE QUASE COLIDIU COM OUTROS VEÍCULOS'),
      op('COLIDIU E EVADIU-SE', 'QUE COLIDIU E SE EVADIU DO LOCAL'),
      op('CRIANÇAS / PASSAGEIROS NO VEÍCULO', 'COM CRIANÇAS OU PASSAGEIROS NO INTERIOR DO VEÍCULO'),
      op('SOM AUTOMOTIVO ALTO', 'COM SOM AUTOMOTIVO ALTO', { natureza: NAT.sossego }),
      op('AMEAÇANDO TERCEIROS', 'COM CONDUTOR AMEAÇANDO TERCEIROS', { natureza: NAT.ameaca }),
      op('ACIDENTE / VÍTIMA FERIDA', 'COM ACIDENTE OU VÍTIMA FERIDA NO LOCAL', {
        natureza: NAT.lesao,
        orientacao: 'Havendo acidente de trânsito (com ou sem vítima), oriente e transfira para o "96190".'
      })
    ], { pontoAntes: true, texto: 'INFORMA AINDA {valor}' }),
    lista('situacao', 'SITUAÇÃO', ops([
      ['EM ANDAMENTO NO LOCAL', 'INFORMA QUE O VEÍCULO AINDA CIRCULA PELO LOCAL'],
      ['PARADO NO LOCAL', 'INFORMA QUE O VEÍCULO ENCONTRA-SE PARADO NO LOCAL'],
      ['SEGUIU SENTIDO IGNORADO', 'INFORMA QUE O VEÍCULO SEGUIU SENTIDO IGNORADO'],
      ['ACOMPANHANDO A DISTÂNCIA', 'INFORMA QUE ESTÁ ACOMPANHANDO O VEÍCULO A DISTÂNCIA']
    ]), { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-gauge-high',
    cor: '#e11d48',
    palavrasChave: [
      'direcao perigosa', 'direção perigosa', 'embriagado', 'bebado', 'bêbado', 'alcoolizado',
      'racha', 'pega', 'manobra', 'manobras', 'cavalo de pau', 'empinando', 'grau',
      'zigue-zague', 'contramao', 'contramão', 'alta velocidade', 'transito', 'trânsito',
      'embarcacao', 'embarcação', 'jet ski'
    ],
    natureza: NAT.direcao
  }),

  categoria('Disparo de Alarme', 'Monitoramento eletrônico e segurança patrimonial', [
    multi('tipo', 'TIPO DE ALARME', [
      op('INTRUSÃO', { palavrasChave: ['alarme de intrusao'] }),
      op('PÂNICO', { palavrasChave: ['alarme de panico'] }),
      op('QUEDA DE SINAL', { palavrasChave: ['alarme de queda de sinal'] })
    ], { obrigatorio: true, texto: 'SOLICITANTE INFORMA DISPARO DE ALARME DE {valor}' }),
    radio('local', 'LOCAL', ops([
      ['RESIDÊNCIA', 'NA RESIDÊNCIA'],
      ['ESTABELECIMENTO', 'NO ESTABELECIMENTO'],
      ['TORRE', 'NA TORRE DE TELEFONIA'],
      ['CAIXA 24H', 'NO CAIXA ELETRÔNICO 24H DO ESTABELECIMENTO'],
      ['BANCO', 'NA AGÊNCIA BANCÁRIA'],
      ['CONDOMÍNIO', 'NO CONDOMÍNIO'],
      ['OUTRO', 'EM OUTRO LOCAL']
    ]), { obrigatorio: true }),
    texto('estab-nome', 'NOME DO ESTABELECIMENTO', {
      mostrarSe: { campo: 'local', igual: ['ESTABELECIMENTO', 'CAIXA 24H'] },
      texto: '{valor}'
    }),
    texto('banco', 'NOME DO BANCO / AGÊNCIA', {
      mostrarSe: { campo: 'local', igual: 'BANCO' },
      placeholder: 'Ex.: Banco Exemplo, agência 1234',
      texto: 'DO {valor}'
    }),
    texto('condominio', 'NOME DO CONDOMÍNIO', {
      mostrarSe: { campo: 'local', igual: 'CONDOMÍNIO' },
      texto: '{valor}'
    }),
    texto('outro-local', 'ESPECIFIQUE O LOCAL', {
      mostrarSe: { campo: 'local', igual: 'OUTRO' },
      texto: ': {valor}'
    }),
    radio('imagens', 'POSSUI IMAGENS?', ops([
      ['SIM', 'POSSUI IMAGENS'],
      ['NÃO', 'NÃO POSSUI IMAGENS']
    ]), { obrigatorio: true, pontoAntes: true }),
    multi('visualizado', 'O QUE FOI VISUALIZADO?', [
      op('INDIVÍDUO NO LOCAL', { natureza: [NAT.invasaoAlarme, NAT.invasaoCasa] }),
      op('MOVIMENTAÇÃO SUSPEITA'),
      op('ARROMBAMENTO', { natureza: [NAT.invasaoAlarme, NAT.invasaoCasa] }),
      op('DANOS AO PATRIMÔNIO', { natureza: [NAT.dano, NAT.invasaoAlarme] }),
      op('SUBTRAÇÃO DE OBJETOS', { natureza: [NAT.furto, NAT.furtoFios] }),
      op('VIOLAÇÃO DE CAIXA ELETRÔNICO', { natureza: NAT.furtoQualificado }),
      op('OUTROS', '')
    ], {
      mostrarSe: { campo: 'imagens', igual: 'SIM' },
      pontoAntes: true,
      texto: 'VISUALIZA {valor}',
      combinacoes: [
        { opcoes: ['ARROMBAMENTO', 'SUBTRAÇÃO DE OBJETOS'], natureza: NAT.furtoQualificado }
      ]
    }),
    area('descricao-imagens', 'DESCRIÇÃO DAS IMAGENS', {
      mostrarSe: { campo: 'imagens', igual: 'SIM' },
      pontoAntes: true, texto: '{valor}'
    }),
    radio('tatica', 'EQUIPE TÁTICA', ops([
      ['EM DESLOCAMENTO', 'EQUIPE TÁTICA EM DESLOCAMENTO'],
      ['JÁ NO LOCAL', 'EQUIPE TÁTICA NO LOCAL'],
      ['NÃO HAVERÁ DESLOCAMENTO', 'SEM APOIO TÁTICO'],
      ['NÃO SOUBE INFORMAR', 'NÃO SOUBE INFORMAR SOBRE APOIO TÁTICO']
    ]), { obrigatorio: true, pontoAntes: true }),
    texto('empresa-tatica', 'EMPRESA TÁTICA', {
      mostrarSe: { campo: 'tatica', igual: ['EM DESLOCAMENTO', 'JÁ NO LOCAL'] },
      pontoAntes: true, texto: 'EMPRESA {valor}'
    }),
    radio('armada', 'EQUIPE ARMADA?', ops([
      ['SIM', 'EQUIPE ARMADA'],
      ['NÃO', 'EQUIPE DESARMADA'],
      ['NÃO SOUBE INFORMAR', 'NÃO SOUBE INFORMAR SE A EQUIPE ESTÁ ARMADA']
    ]), { mostrarSe: { campo: 'tatica', igual: ['EM DESLOCAMENTO', 'JÁ NO LOCAL'] }, pontoAntes: true }),
    radio('responsavel', 'RESPONSÁVEL PELO IMÓVEL', ops([
      ['EM DESLOCAMENTO', 'RESPONSÁVEL EM DESLOCAMENTO'],
      ['JÁ NO LOCAL', 'RESPONSÁVEL NO LOCAL'],
      ['NÃO IRÁ AO LOCAL', 'RESPONSÁVEL NÃO IRÁ AO LOCAL'],
      ['NÃO FOI POSSÍVEL CONTATO', 'SEM CONTATO COM O RESPONSÁVEL'],
      ['NÃO SOUBE INFORMAR', 'NÃO SOUBE INFORMAR SE O RESPONSÁVEL IRÁ AO LOCAL']
    ]), { pontoAntes: true }),
    // prioridade alta: o contato sai sempre por último no relato (a posição na tela não muda)
    radio('contato', 'CONTATO COM A EMPRESA', ops([
      ['CONTATO DISPONÍVEL', ''],
      ['EMPRESA NÃO PODE INFORMAR', 'EMPRESA NÃO PODE FORNECER TELEFONE'],
      ['NÃO POSSUI CONTATO', 'SEM TELEFONE PARA RETORNO']
    ]), { prioridade: 1000, pontoAntes: true }),
    texto('atendente', 'NOME DO ATENDENTE', {
      mostrarSe: { campo: 'contato', igual: 'CONTATO DISPONÍVEL' },
      prioridade: 1001, pontoAntes: true, texto: 'CONTATO: {valor}'
    }),
    texto('telefone', 'TELEFONE PARA RETORNO', {
      mostrarSe: { campo: 'contato', igual: 'CONTATO DISPONÍVEL' },
      prioridade: 1002, pontoAntes: true, texto: 'TEL PARA RETORNO: {valor}'
    }),
    multi('complementares', 'INFORMAÇÕES COMPLEMENTARES', ops([
      'EMISSOR DE FUMAÇA ACIONADO', 'ALARME SONORO ACIONADO', 'DISPAROS RECORRENTES',
      'PERDA DE COMUNICAÇÃO COM O SISTEMA'
    ]), { pontoAntes: true, texto: '{valor}' }),
    area('outras', 'OUTRAS INFORMAÇÕES', { pontoAntes: true, texto: '{valor}' })
  ], {
    icone: 'fa-solid fa-bell',
    cor: '#d97706',
    palavrasChave: [
      'alarme', 'disparo de alarme', 'monitoramento', 'verisure', 'tecban', 'bancos',
      'intrusao', 'panico', 'queda de sinal', 'caixa 24h', 'caixa eletronico', 'torre de telefonia'
    ],
    natureza: NAT.alarme
  }),

  categoria('Disparo de Arma de Fogo', 'Estatuto do Desarmamento', [
    lista('visto', 'SOLICITANTE', ops([
      ['OUVIU DISPAROS', 'TER OUVIDO DISPAROS DE ARMA DE FOGO'],
      ['VIU O ATIRADOR', 'TER VISTO UM INDIVÍDUO DISPARANDO ARMA DE FOGO'],
      ['VIU INDIVÍDUO ARMADO', 'TER VISTO UM INDIVÍDUO ARMADO'],
      ['FOI ALVO DOS DISPAROS', 'QUE FOI ALVO DE DISPAROS DE ARMA DE FOGO']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}' }),
    ...BLOCO.local(false),
    numero('qtd', 'QUANTIDADE DE DISPAROS', { pontoAntes: true, texto: 'QUANTIDADE APROXIMADA DE DISPAROS: {valor}' }),
    multi('ocorrencia', 'DETALHES', [
      op('HÁ PESSOA FERIDA', { natureza: NAT.lesao }),
      op('ATIRADOR EVADIU-SE', 'O ATIRADOR SE EVADIU DO LOCAL'),
      op('ATIRADOR NO LOCAL', 'O ATIRADOR AINDA ESTÁ NO LOCAL'),
      op('HÁ CRIANÇAS NO LOCAL'),
      op('DISPAROS PARA O ALTO', 'OS DISPAROS FORAM EFETUADOS PARA O ALTO'),
      op('DISPAROS PARA RESIDÊNCIAS', 'OS DISPAROS FORAM EM DIREÇÃO A RESIDÊNCIAS')
    ], { pontoAntes: true, texto: 'INFORMA QUE {valor}' }),
    BLOCO.veiculo(),
    BLOCO.descricao('descricao', 'DESCRIÇÃO DO ATIRADOR'),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-crosshairs',
    cor: '#b91c1c',
    palavrasChave: ['disparo', 'tiro', 'tiros', 'arma de fogo', 'atirando', 'barulho de tiro', 'estampido'],
    natureza: NAT.disparo
  }),

  categoria('Drogas (Tráfico / Uso)', 'Lei de Drogas', [
    multi('tipo', 'DENÚNCIA', [
      op('TRÁFICO DE DROGAS', { natureza: NAT.trafico }),
      op('VENDA DE DROGAS', { natureza: NAT.trafico }),
      op('PONTO DE VENDA', 'PONTO DE VENDA DE DROGAS', { natureza: NAT.trafico }),
      op('USO DE DROGAS', { natureza: NAT.usoDrogas }),
      op('MOVIMENTAÇÃO DE USUÁRIOS', 'MOVIMENTAÇÃO SUSPEITA DE USUÁRIOS')
    ], { obrigatorio: true, texto: 'SOLICITANTE DENUNCIA {valor}' }),
    ...BLOCO.local(),
    lista('momento', 'MOMENTO', ops([
      ['NO MOMENTO', 'INFORMA QUE A AÇÃO OCORRE NO MOMENTO'],
      ['CONSTANTE', 'INFORMA QUE A ATIVIDADE É CONSTANTE'],
      ['PERÍODO NOTURNO', 'INFORMA QUE A ATIVIDADE OCORRE NO PERÍODO NOTURNO']
    ]), { pontoAntes: true }),
    BLOCO.descricao('descricao', 'DESCRIÇÃO DOS ENVOLVIDOS', {
      placeholder: 'Características, apelidos, roupas...',
      texto: 'DESCRIÇÃO DOS ENVOLVIDOS: {valor}'
    }),
    BLOCO.veiculo(),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-capsules',
    cor: '#0d9488',
    palavrasChave: ['drogas', 'trafico', 'boca de fumo', 'usuarios', 'maconha', 'crack', 'cocaina', 'venda de drogas', 'entorpecentes']
  }),

  categoria('Fumaça / Fogo', 'Fogo, fumaça ou risco de incêndio', [
    multi('tipo-fogo', 'TIPO', ops([
      'INCÊNDIO EM ANDAMENTO',
      'PRINCÍPIO DE INCÊNDIO',
      'INCÊNDIO EM RESIDÊNCIA / IMÓVEL',
      'INCÊNDIO EM VEÍCULO',
      ['EMISSÃO DE FUMAÇA', 'EMISSÃO INTENSA DE FUMAÇA'],
      ['QUEIMA DE LIXO / VEGETAÇÃO', 'QUEIMA DE LIXO OU VEGETAÇÃO'],
      ['EXPLOSÃO / VAZAMENTO DE GÁS', 'VAZAMENTO DE GÁS COM RISCO DE INCÊNDIO']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}' }),
    ...BLOCO.local(false),
    multi('risco', 'RISCOS / IMPACTOS', [
      op('PROPAGAÇÃO PARA IMÓVEIS', 'COM RISCO DE PROPAGAÇÃO PARA IMÓVEIS VIZINHOS'),
      op('VÍTIMAS NO LOCAL', 'POSSIVELMENTE COM VÍTIMAS NO LOCAL', { natureza: NAT.lesao }),
      op('REDE ELÉTRICA ATINGIDA', 'COM REDE ELÉTRICA ATINGIDA'),
      op('VIA INTERDITADA', 'INTERDITANDO A VIA'),
      op('FUMAÇA INVADINDO RESIDÊNCIAS', 'FUMAÇA INVADINDO RESIDÊNCIAS PRÓXIMAS')
    ], { pontoAntes: true, texto: 'INFORMA AINDA {valor}' }),
    multi('sofrimento', 'SOFRIMENTO', ops([
      ['DOENÇA RESPIRATÓRIA (SOLICITANTE)', 'POSSUIR DOENÇA RESPIRATÓRIA (ASMA, BRONQUITE, RINITE OU DPOC)'],
      ['DOENÇA RESPIRATÓRIA (FAMILIAR)', 'TER FAMILIAR COM DOENÇA RESPIRATÓRIA (ASMA, BRONQUITE, RINITE OU DPOC)'],
      ['FALTA DE AR / INTOXICAÇÃO', 'DIFICULDADE PARA RESPIRAR / SINTOMAS DE INTOXICAÇÃO'],
      ['CRIANÇAS / FILHOS PEQUENOS', 'CRIANÇAS / FILHOS PEQUENOS NO LOCAL'],
      ['BEBÊ RECÉM-NASCIDO', 'BEBÊ RECÉM-NASCIDO NO LOCAL'],
      ['IDOSOS', 'IDOSOS NO LOCAL'],
      ['GESTANTE', 'GESTANTE NO LOCAL'],
      ['PESSOA ACAMADA / DOENTE', 'PESSOA ACAMADA OU DOENTE NO LOCAL'],
      ['RECUPERAÇÃO DE DOENÇA / CIRURGIA', 'RECUPERAÇÃO DE DOENÇA OU CIRURGIA'],
      ['PESSOA COM DEFICIÊNCIA / AUTISTA', 'PESSOA COM DEFICIÊNCIA OU AUTISTA NO LOCAL'],
      ['ANIMAIS DE ESTIMAÇÃO', 'ANIMAIS DE ESTIMAÇÃO SENDO AFETADOS PELA FUMAÇA']
    ]), { pontoAntes: true, texto: 'RELATA SOFRIMENTO POR CONTA DE {valor}' }),
    lista('acionamento', 'ÓRGÃOS ACIONADOS', ops([
      ['BOMBEIROS ACIONADOS', 'CORPO DE BOMBEIROS JÁ ACIONADO'],
      ['NÃO ACIONADOS', 'CORPO DE BOMBEIROS AINDA NÃO ACIONADO'],
      ['DEFESA CIVIL', 'DEFESA CIVIL ACIONADA']
    ]), { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    id: 'emissao-fumaca-incendio',
    icone: 'fa-solid fa-fire',
    cor: '#ea580c',
    palavrasChave: [
      'fumaca', 'fumaça', 'incendio', 'incêndio', 'fogo', 'queimada', 'queima', 'labareda', 'bombeiro', 'gas',
      'respiratoria', 'respiratória', 'asma', 'bronquite', 'crianca', 'criança', 'idoso', 'sofrimento'
    ],
    natureza: NAT.incendio
  }),

  categoria('Furto / Roubo', 'Crime contra o Patrimônio', [
    lista('quem', 'VÍTIMA / RELATO', ops([
      ['SOLICITANTE (VÍTIMA)', 'QUE FOI VÍTIMA DE'],
      ['FAMILIAR', 'QUE UM FAMILIAR SEU FOI VÍTIMA DE'],
      ['VIZINHO / VIZINHA', 'QUE SEU VIZINHO FOI VÍTIMA DE'],
      ['OUTRA PESSOA', 'QUE OUTRA PESSOA FOI VÍTIMA DE'],
      ['ESTABELECIMENTO / IMÓVEL', 'QUE UM ESTABELECIMENTO / IMÓVEL FOI ALVO DE'],
      ['SUSPEITO NO ATO (DENÚNCIA)', 'QUE UM SUSPEITO ESTARIA REALIZANDO'],
      ['SUSPEITOS NO ATO (DENÚNCIA)', 'QUE SUSPEITOS ESTARIAM REALIZANDO']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}' }),
    lista('crime', 'CRIME', [
      ...ops(['FURTO', 'FURTO EM RESIDÊNCIA', 'FURTO EM ESTABELECIMENTO', 'TENTATIVA DE FURTO'], { natureza: NAT.furto }),
      op('FURTO DE FIOS / CABOS', 'FURTO DE FIOS / CABOS', { valor: 'furto-fios', natureza: NAT.furtoFios }),
      ...ops([
        'ROUBO',
        ['ROUBO COM ARMA DE FOGO', 'ROUBO COM EMPREGO DE ARMA DE FOGO'],
        ['ROUBO COM ARMA BRANCA', 'ROUBO COM EMPREGO DE ARMA BRANCA'],
        'TENTATIVA DE ROUBO'
      ], { natureza: NAT.roubo })
    ], { obrigatorio: true, texto: '{valor}' }),
    multi('tipo-fios', 'MATERIAL / REDE (FIOS)', ops([
      'FIOS DE COBRE',
      'CABOS DE ENERGIA ELÉTRICA',
      'CABOS DE TELEFONIA / INTERNET',
      'EQUIPAMENTOS DE TRANSMISSÃO / DADOS',
      'MATERIAIS FERROVIÁRIOS',
      'FIAÇÃO DE POSTE / REDE PÚBLICA',
      'FIAÇÃO DE IMÓVEL / RESIDÊNCIA'
    ]), {
      mostrarSe: { campo: 'crime', igual: 'furto-fios' },
      texto: 'CONSISTINDO EM {valor}'
    }),
    multi('objeto', 'SUBTRAÍDO', [
      ...ops([
        'CELULAR', 'BOLSA', 'CARTEIRA', 'DINHEIRO', 'DOCUMENTOS',
        'BICICLETA', 'FERRAMENTAS / ELETRÔNICOS', 'OBJETOS DA RESIDÊNCIA'
      ]),
      ...ops([
        'FIOS DE COBRE / ENERGIA',
        'CABOS DE TELEFONIA / DADOS',
        'MATERIAIS FERROVIÁRIOS / EQUIPAMENTOS ELÉTRICOS'
      ], { natureza: NAT.furtoFios }),
      op('MOTOCICLETA', { orientacao: 'Transferir para o "96190" para realizar o ALERTA DE FURTO.' }),
      op('AUTOMÓVEL', 'VEÍCULO (AUTOMÓVEL)', { orientacao: 'Transferir para o "96190" para realizar o ALERTA DE FURTO.' })
    ], { texto: 'COM SUBTRAÇÃO DE {valor}' }),
    ...BLOCO.local(false),
    multi('modo-fios', 'CONDUTA (FURTO DE FIOS)', ops([
      'CORTANDO FIOS NO POSTE',
      'PUXANDO CABOS DE CAIXA SUBTERRÂNEA / BUEIRO',
      'ESCALANDO POSTE / USANDO ESCADA',
      'QUEIMANDO FIOS PARA RETIRAR COBRE',
      'PORTANDO FERRAMENTAS / ALICATE',
      'CARREGANDO ROLOS DE FIOS',
      'DEIXANDO O LOCAL SEM ENERGIA / TELEFONIA'
    ]), {
      pontoAntes: true,
      mostrarSe: { campo: 'crime', igual: 'furto-fios' },
      texto: 'CONDUTA OBSERVADA: {valor}'
    }),
    lista('quando', 'QUANDO', ops([
      ['NO MOMENTO (EM ANDAMENTO)', 'O FATO ESTÁ OCORRENDO NO MOMENTO'],
      ['AGORA HÁ POUCO', 'O FATO OCORREU AGORA HÁ POUCO'],
      ['HÁ ALGUMAS HORAS', 'O FATO OCORREU HÁ ALGUMAS HORAS'],
      ['DURANTE A MADRUGADA', 'O FATO OCORREU DURANTE A MADRUGADA'],
      ['NO DIA ANTERIOR', 'O FATO OCORREU NO DIA ANTERIOR']
    ]), { pontoAntes: true }),
    lista('fuga', 'AUTOR', ops([
      ['NO LOCAL', 'INFORMA QUE O AUTOR AINDA ESTÁ NO LOCAL'],
      ['CONTIDO POR POPULARES', 'INFORMA QUE O AUTOR FOI CONTIDO POR POPULARES'],
      ['A PÉ', 'INFORMA QUE O AUTOR SE EVADIU A PÉ'],
      ['BICICLETA', 'INFORMA QUE O AUTOR SE EVADIU EM BICICLETA'],
      ['MOTOCICLETA', 'INFORMA QUE O AUTOR SE EVADIU EM MOTOCICLETA'],
      ['VEÍCULO', 'INFORMA QUE O AUTOR SE EVADIU EM VEÍCULO'],
      ['AUTOR CONHECIDO', 'INFORMA CONHECER O AUTOR']
    ]), { pontoAntes: true }),
    BLOCO.veiculo('veiculo-fuga', 'VEÍCULO DA FUGA', {
      mostrarSe: { campo: 'fuga', igual: ['MOTOCICLETA', 'VEÍCULO'] },
      texto: 'VEÍCULO UTILIZADO NA FUGA: {valor}'
    }),
    texto('sentido-fuga', 'SENTIDO DA FUGA', {
      pontoAntes: true,
      mostrarSe: { campo: 'fuga', igual: ['A PÉ', 'BICICLETA', 'MOTOCICLETA', 'VEÍCULO'] },
      placeholder: 'Ex.: sentido bairro / rua X',
      texto: 'SEGUIU SENTIDO {valor}'
    }),
    BLOCO.descricao(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-mask',
    cor: '#4f46e5',
    palavrasChave: [
      'furto', 'roubo', 'assalto', 'subtracao', 'ladrao', 'celular', 'bolsa', 'moto', 'carro',
      'fios', 'furto de fios', 'cabo', 'cabos', 'cobre', 'energia', 'telefonia', 'internet',
      'poste', 'ferroviario', 'arrombamento'
    ]
  }),

  categoria('Invasão', 'Invasão de casa, estabelecimento ou terreno', [
    radio('local-invadido', 'O QUE FOI INVADIDO?', [
      ...ops([
        ['CASA', 'INVASÃO DE RESIDÊNCIA', { valor: 'casa' }],
        ['APARTAMENTO', 'INVASÃO DE APARTAMENTO', { valor: 'apto' }],
        ['CONDOMÍNIO', 'INVASÃO DE CONDOMÍNIO', { valor: 'condominio' }]
      ], { natureza: NAT.invasaoCasa }),
      ...ops([
        ['ESTABELECIMENTO', 'INVASÃO DE ESTABELECIMENTO', { valor: 'estab' }],
        ['ESCOLA', 'INVASÃO DE ESCOLA', { valor: 'escola' }],
        ['IGREJA', 'INVASÃO DE IGREJA', { valor: 'igreja' }],
        ['TERRENO / LOTE', 'INVASÃO DE TERRENO', { valor: 'terreno' }],
        ['ÁREA RURAL', 'INVASÃO DE ÁREA RURAL', { valor: 'rural' }]
      ], { natureza: NAT.invasaoEstab })
    ], { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}' }),
    texto('estab-nome', 'NOME DO LOCAL', {
      placeholder: 'Ex.: Bar do Zé, Cond. Solar...',
      mostrarSe: { campo: 'local-invadido', igual: ['estab', 'escola', 'igreja', 'condominio'] },
      texto: 'DE NOME {valor}'
    }),
    radio('onde', 'ONDE É?', ops([
      ['MINHA CASA / MEU IMÓVEL', 'NO IMÓVEL DO PRÓPRIO SOLICITANTE'],
      ['NESTE LUGAR MESMO', 'NO LOCAL ONDE O SOLICITANTE SE ENCONTRA'],
      ['AO LADO', 'AO LADO DO SOLICITANTE'],
      ['EM FRENTE', 'EM FRENTE AO SOLICITANTE'],
      ['NOS FUNDOS', 'NOS FUNDOS DO SOLICITANTE'],
      ['PRÓXIMO', 'PRÓXIMO AO SOLICITANTE'],
      ['NA RUA DE TRÁS', 'NA RUA DE TRÁS DO SOLICITANTE']
    ])),
    lista('situacao', 'SITUAÇÃO', ops([
      ['TENTANDO ENTRAR', 'INFORMA QUE O AUTOR ESTÁ TENTANDO ENTRAR'],
      ['AUTOR DENTRO DO LOCAL', 'INFORMA QUE O AUTOR ESTÁ DENTRO DO LOCAL'],
      ['AUTOR JÁ SAIU', 'INFORMA QUE O AUTOR SE EVADIU DO LOCAL']
    ]), { pontoAntes: true }),
    multi('indicios', 'AGRAVANTES', [
      op('ARROMBAMENTO', 'COM SINAIS DE ARROMBAMENTO'),
      op('DANO AO PATRIMÔNIO', 'COM DANO AO IMÓVEL'),
      op('SUBTRAÇÃO / FURTO', 'COM INDÍCIOS DE FURTO', { natureza: NAT.furto }),
      op('AMEAÇA', 'COM AMEAÇA AOS PRESENTES', { natureza: NAT.ameaca }),
      op('AUTOR ARMADO', 'COM INDIVÍDUO APARENTEMENTE ARMADO'),
      op('PESSOAS NO INTERIOR', 'COM PESSOAS NO INTERIOR DO IMÓVEL')
    ], { pontoAntes: true, texto: 'RELATA {valor}' }),
    lista('autor-identidade', 'AUTORIA', ops([
      ['DESCONHECIDO', 'AUTORIA DESCONHECIDA'],
      ['CONHECIDO / EX-MORADOR', 'AUTORIA CONHECIDA'],
      ['MORADOR DE RUA', 'POSSIVELMENTE PESSOA EM SITUAÇÃO DE RUA']
    ]), { pontoAntes: true }),
    BLOCO.descricao(),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-door-open',
    cor: '#9333ea',
    palavrasChave: ['invasao', 'invasão', 'domicilio', 'violacao de domicilio', 'violação de domicílio', 'invadiram', 'arrombamento', 'estabelecimento', 'terreno', 'ocupacao']
  }),

  categoria('Lesão Corporal', 'Crime contra a Pessoa', [
    BLOCO.vitima('ESTARIA SOFRENDO AGRESSÕES'),
    BLOCO.autores('agressor', 'AGRESSOR'),
    BLOCO.situacao([
      ['AGRESSÃO EM ANDAMENTO', 'INFORMA QUE A AGRESSÃO ESTÁ EM ANDAMENTO'],
      ['AGRESSÃO JÁ CESSOU', 'INFORMA QUE A AGRESSÃO JÁ CESSOU']
    ]),
    multi('outro', 'OUTROS', [
      op('SOFREU AMEAÇAS', { natureza: NAT.ameaca }),
      op('POSSUI MEDIDA PROTETIVA', 'POSSUI MEDIDA PROTETIVA CONTRA O AGRESSOR'),
      op('DESCUMPRIU MEDIDA PROTETIVA', 'O AGRESSOR DESCUMPRIU MEDIDA PROTETIVA', { natureza: NAT.descMedida }),
      op('HÁ CRIANÇAS NO LOCAL'),
      op('VÍTIMA GESTANTE', 'A VÍTIMA É GESTANTE'),
      op('AGRESSOR ARMADO', 'O AGRESSOR ESTÁ ARMADO'),
      op('AGRESSOR ALCOOLIZADO', 'O AGRESSOR ESTÁ ALCOOLIZADO'),
      op('AGRESSOR SOB EFEITO DE DROGAS', 'O AGRESSOR ESTÁ SOB EFEITO DE DROGAS'),
      op('VÍTIMA COM FERIMENTOS', 'A VÍTIMA APRESENTA FERIMENTOS'),
      op('VÍTIMA PRECISA DE MÉDICO', 'A VÍTIMA NECESSITA DE ATENDIMENTO MÉDICO')
    ], { pontoAntes: true, texto: 'RELATA QUE {valor}' }),
    BLOCO.recorrente(),
    BLOCO.solicitante(),
    BLOCO.apoioPrioridade(violDomesticaMulher('agressor'))
  ], {
    id: 'lesao-corporal',
    icone: 'fa-solid fa-hand-fist',
    cor: '#dc2626',
    palavrasChave: [
      'lesao', 'corporal', 'violencia', 'domestica', 'agressao', 'ameaca', 'psicologico', 'espancamento',
      'maria da penha', 'marido', 'esposa', 'soco', 'briga'
    ],
    natureza: NAT.lesao
  }),

  categoria('Maus-Tratos a Animais', 'Crime Ambiental', [
    lista('animal', 'ANIMAL', ops([
      ['CÃO', 'UM CÃO'], ['GATO', 'UM GATO'], ['CAVALO', 'UM CAVALO'], ['AVE', 'UMA AVE'],
      ['ANIMAL DE GRANDE PORTE', 'ANIMAL DE GRANDE PORTE'], ['VÁRIOS ANIMAIS', 'VÁRIOS ANIMAIS']
    ]), { obrigatorio: true, texto: 'SOLICITANTE DENUNCIA MAUS-TRATOS CONTRA {valor}' }),
    ...BLOCO.local(false),
    multi('conduta', 'MAUS-TRATOS', ops([
      'AGRESSÕES FÍSICAS', 'FALTA DE ÁGUA E ALIMENTO', 'ABANDONO', 'ANIMAL ACORRENTADO',
      'EXPOSIÇÃO AO SOL / CHUVA SEM ABRIGO', 'LOCAL INADEQUADO PARA O ANIMAL',
      'ENVENENAMENTO', 'ANIMAL FERIDO SEM TRATAMENTO'
    ]), { pontoAntes: true, texto: 'OS MAUS-TRATOS CONSISTIRIAM EM {valor}' }),
    lista('autor', 'AUTOR', ops([
      ['PROPRIETÁRIO', 'SEU PROPRIETÁRIO'], ['VIZINHO', 'UM VIZINHO'], ['DESCONHECIDO', 'UMA PESSOA NÃO IDENTIFICADA']
    ]), { pontoAntes: true, texto: 'POR PARTE DE {valor}' }),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-paw',
    cor: '#059669',
    palavrasChave: ['maus tratos', 'maus-tratos', 'animal', 'cachorro', 'gato', 'cavalo', 'acorrentado', 'abandono de animal', 'envenenado'],
    natureza: NAT.maustratosAnimal
  }),

  categoria('Perturbação do Sossego', 'Crime contra a Paz', [
    multi('perturbacao', 'TIPO', [
      ...ops([
        'SOM ALTO', 'SOM AUTOMOTIVO', 'CARRO DE SOM', 'KARAOKE', 'MÚSICA AO VIVO', 'FESTA',
        'GRITARIA', 'ALGAZARRA', 'FALADEIRA', 'DISCUSSÕES', 'FOGOS', 'BOMBINHA',
        'MOTOCICLETA', 'MOTOCICLETA SEM ESCAPAMENTO', 'CORTE DE GIRO', 'AUTOMÓVEL',
        'LATIDOS', 'CULTO RELIGIOSO', 'MAQUINÁRIO', 'OBRA',
        'ALARME DISPARADO', 'MANIFESTAÇÃO', 'ATOS LIBIDINOSOS', 'CHURRASCO'
      ], { natureza: NAT.sossego }),
      op('BRIGAS', { natureza: [NAT.sossego, NAT.viasFato] }),
      op('EXAUSTOR', {
        palavrasChave: ['exaustor'],
        orientacao: 'Não geramos ocorrências de perturbação do sossego por conta de exaustor, acione a PREFEITURA "0156" ou a CIVIL "0197".'
      })
    ], { obrigatorio: true, texto: 'SOLICITANTE DENUNCIA PERTURBAÇÃO DO SOSSEGO POR CONTA DE {valor}' }),
    ...BLOCO.local(),
    numero('qtd-pessoas', 'QUANTIDADE DE PESSOAS', {
      min: 0, pontoAntes: true,
      texto: '{valor|SOMENTE|CERCA DE} {valor} {valor|PESSOA|PESSOAS} NO LOCAL',
      textoZero: ''
    }),
    numero('qtd-veiculos', 'QUANTIDADE DE VEÍCULOS', {
      min: 0, pontoAntes: true,
      texto: '{valor} {valor|VEÍCULO|VEÍCULOS} NO LOCAL',
      textoZero: ''
    }),
    numero('qtd-motocicletas', 'QUANTIDADE DE MOTOCICLETAS', {
      min: 0, pontoAntes: true,
      texto: '{valor} {valor|MOTOCICLETA|MOTOCICLETAS} NO LOCAL',
      textoZero: ''
    }),
    radio('contato', 'TENTOU CONTATO?', [
      ...ops(['TENTOU CONTATO', 'TENTOU CONTATO E FOI IGNORADO', 'NÃO TENTOU CONTATO']),
      op('TENTOU CONTATO E SOFREU AMEAÇA', { natureza: NAT.ameaca })
    ], { pontoAntes: true, texto: '{valor}' }),
    multi('outros', 'OUTROS', [
      op('RECORRENTE', 'É RECORRENTE'),
      op('TEM MENORES NO LOCAL', 'HÁ MENORES NO LOCAL'),
      op('ÁLCOOL', 'HÁ CONSUMO DE ÁLCOOL'),
      op('ENTORPECENTES', 'HÁ CONSUMO DE ENTORPECENTES', { natureza: NAT.usoDrogas })
    ], { pontoAntes: true, texto: 'INFORMA QUE {valor}' }),
    multi('sofrimento', 'SOFRIMENTO', ops([
      'FILHOS PEQUENOS', 'FILHOS AUTISTAS', 'BEBÊ RECÉM-NASCIDO',
      'PARENTES IDOSOS', 'FAMILIAR IDOSO', 'FAMILIAR AUTISTA', 'FAMILIAR DOENTE', 'FAMILIAR GESTANTE',
      'DESCANSO PÓS TRABALHO', 'DESCANSO PARA IR TRABALHAR', 'DESCANSO DE TRABALHADOR NOTURNO', 'ESTUDOS',
      'RECUPERAÇÃO DE DOENÇA', 'RECUPERAÇÃO DE CIRURGIA',
      'SER AUTISTA', 'SER ESPECIAL', 'SER PESSOA COM DEFICIÊNCIA', 'SER GESTANTE', 'SER IDOSO', 'SER PESSOA DOENTE',
      'TER ANIMAIS DE ESTIMAÇÃO ATERRORIZADOS'
    ]), { pontoAntes: true, texto: 'RELATA SOFRIMENTO POR CONTA DE {valor}' }),
    checkbox('audivel-chamada', 'SOSSEGO AUDÍVEL DURANTE A CHAMADA', {
      pontoAntes: true,
      texto: 'PERTURBAÇÃO DO SOSSEGO AUDÍVEL DURANTE A CHAMADA'
    }),
    BLOCO.solicitante()
  ], {
    id: 'perturbacao-sossego',
    icone: 'fa-solid fa-volume-high',
    cor: '#3b82f6',
    palavrasChave: [
      'sossego', 'perturbação', 'perturbacao', 'barulho', 'som', 'gritaria', 'faladeira', 'drogas', 'briga', 'discussão',
      'motor', 'automotivo', 'carro', 'moto', 'motocicleta', 'escapamento', 'corte de giro',
      'festa', 'paredão', 'latido', 'cachorro', 'igreja', 'culto', 'fogos', 'menores'
    ]
  }),

  categoria('Quebra de Medida Protetiva', 'Descumprimento de MPU — Lei Maria da Penha', [
    lista('vitima-mpu', 'VÍTIMA', ops([
      ['SOLICITANTE', 'QUE A SOLICITANTE'],
      ['FAMILIAR', 'QUE UM FAMILIAR DO SEXO FEMININO'],
      ['FILHA', 'QUE SUA FILHA'],
      ['MÃE', 'QUE SUA MÃE'],
      ['IRMÃ', 'QUE SUA IRMÃ'],
      ['OUTRA MULHER', 'QUE OUTRA MULHER']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor} POSSUI MEDIDA PROTETIVA DE URGÊNCIA' }),

    lista('status-mpu', 'SITUAÇÃO DA MEDIDA', ops([
      ['VIGENTE / ATIVA', 'DECISÃO JUDICIAL VIGENTE'],
      ['POSSUI CÓPIA / PRINT', 'COMPROVANTE EM MÃOS'],
      ['NÃO SABE INFORMAR', 'SEM CONFIRMAR VIGÊNCIA NO MOMENTO']
    ]), { pontoAntes: true, texto: 'STATUS DA MPU: {valor}' }),

    lista('parte-contraria', 'AUTOR / PARTE CONTRÁRIA', ops(AUTORES_FAMILIARES),
      { obrigatorio: true, pontoAntes: true, texto: 'DESCUMPRIDA POR {valor}' }),

    multi('conduta-mpu', 'FORMA DE DESCUMPRIMENTO', ops([
      ['APROXIMAÇÃO INDEVIDA', 'APROXIMAÇÃO INDEVIDA DA VÍTIMA'],
      ['CONTATO POR TELEFONE / MENSAGEM', 'CONTATO POR LIGAÇÃO, WHATSAPP OU REDES SOCIAIS'],
      ['CONTATO POR TERCEIROS', 'CONTATO / RECADO POR INTERPOSTA PESSOA'],
      ['PRESENÇA NO LOCAL / IMÓVEL', 'PRESENÇA NO IMÓVEL / ENTORNO PROIBIDO'],
      ['PERSEGUIÇÃO / CAMPANA', 'PERSEGUIÇÃO OU CAMPANA NAS PROXIMIDADES'],
      ['DESCUMPRIMENTO DE AFASTAMENTO DO LAR', 'RECUSA EM DEIXAR O LAR / AFASTAMENTO DESCUMPRIDO']
    ]), { obrigatorio: true, pontoAntes: true, texto: 'RELATA {valor}' }),

    ...BLOCO.local(false),

    multi('agravantes-mpu', 'AGRAVANTES / CRIMES CONEXOS', [
      op('AMEAÇAS', 'AMEAÇAS NO MOMENTO', { natureza: NAT.ameaca }),
      op('AGRESSÃO FÍSICA', 'AGRESSÃO FÍSICA / LESÃO CORPORAL', { natureza: NAT.violDomestica }),
      op('DANO AO PATRIMÔNIO', 'DANO AO PATRIMÔNIO', { natureza: NAT.dano }),
      op('INVASÃO DE DOMICÍLIO', 'INVASÃO / FORÇANDO ENTRADA', { natureza: NAT.invasaoCasa }),
      op('CRIANÇAS NO LOCAL', 'CRIANÇAS NO LOCAL'),
      op('ARMADO', 'AUTOR APARENTEMENTE ARMADO'),
      op('ALCOOLIZADO', 'AUTOR ALCOOLIZADO'),
      op('DROGAS', 'AUTOR SOB EFEITO DE DROGAS')
    ], { pontoAntes: true, texto: 'CONSTA AINDA {valor}' }),

    area('descricao-autor-mpu', 'DESCRIÇÃO DO AUTOR', {
      pontoAntes: true,
      placeholder: 'Ex.: MASCULINO, CAMISETA PRETA, CALÇA JEANS, TATUAGEM NO BRAÇO...',
      texto: 'DESCRIÇÃO: {valor}'
    }),

    BLOCO.veiculo('veiculo-mpu', 'VEÍCULO (SE HOUVER)'),

    BLOCO.situacao([
      ['NAS PROXIMIDADES', 'INFORMA QUE O AUTOR ESTÁ NAS PROXIMIDADES']
    ]),

    BLOCO.recorrente(),
    BLOCO.solicitante(),
    BLOCO.apoioPrioridade()
  ], {
    id: 'quebra-de-medida-protetiva',
    icone: 'fa-solid fa-shield-halved',
    cor: '#be123c',
    palavrasChave: [
      'quebra de medida protetiva', 'descumprimento de medida protetiva', 'mpu',
      'medida protetiva', 'maria da penha', 'decisao judicial', 'aproximacao', 'ex-marido', 'ex-companheiro'
    ],
    natureza: NAT.descMedidaMulher
  }),

  categoria('Vias de Fato', 'Contravenção Penal', [
    lista('envolvidos', 'ENVOLVIDOS', ops([
      'DOIS HOMENS',
      'DUAS MULHERES',
      'UM CASAL',
      ['HOMEM E MULHER', 'UM HOMEM E UMA MULHER'],
      'FAMILIARES',
      'VIZINHOS',
      ['SOLICITANTE E OUTRA PESSOA', 'O SOLICITANTE E OUTRA PESSOA'],
      'INDIVÍDUOS',
      'VÁRIAS PESSOAS',
      'UM GRUPO DE PESSOAS'
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA BRIGA ENTRE {valor}' }),
    ...BLOCO.local(false),
    numero('qtd-envolvidos', 'QUANTIDADE DE PESSOAS', {
      min: 0, pontoAntes: true,
      placeholder: 'Ex.: 4',
      texto: 'APROXIMADAMENTE {valor} {valor|PESSOA ENVOLVIDA|PESSOAS ENVOLVIDAS}',
      textoZero: ''
    }),
    texto('envolvidos-detalhe', 'DETALHES DOS ENVOLVIDOS', {
      pontoAntes: true,
      placeholder: 'Ex.: dois irmãos, clientes do bar...',
      texto: 'ENVOLVIDOS: {valor}'
    }),
    multi('conduta', 'CONDUTA', ops([
      'EMPURRÕES', 'TAPAS', 'PUXÕES DE CABELO', 'CHUTES', 'SOCOS', 'ARREMESSO DE OBJETOS', 'ARRANHÕES'
    ]), { pontoAntes: true, texto: 'RELATA {valor}' }),
    lista('lesoes', 'LESÕES', ops([
      ['SEM LESÕES', 'NÃO HÁ LESÕES APARENTES'],
      ['COM LESÕES', 'HÁ ENVOLVIDOS COM LESÕES APARENTES', { natureza: NAT.lesao }],
      ['PRECISA DE MÉDICO', 'HÁ ENVOLVIDOS NECESSITANDO DE ATENDIMENTO MÉDICO', { natureza: NAT.lesao }]
    ]), { pontoAntes: true }),
    lista('situacao', 'SITUAÇÃO', ops([
      ['BRIGA EM ANDAMENTO', 'INFORMA QUE A BRIGA ESTÁ EM ANDAMENTO'],
      ['FATO JÁ CESSOU', 'INFORMA QUE A BRIGA JÁ CESSOU'],
      ['ENVOLVIDOS NO LOCAL', 'INFORMA QUE OS ENVOLVIDOS AINDA SE ENCONTRAM NO LOCAL'],
      ['ENVOLVIDOS EVADIRAM-SE', 'INFORMA QUE OS ENVOLVIDOS SE EVADIRAM DO LOCAL']
    ]), { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitante()
  ], {
    icone: 'fa-solid fa-people-arrows',
    cor: '#c2410c',
    palavrasChave: ['vias de fato', 'empurrao', 'tapa', 'briga', 'discussao', 'agressao', 'puxao'],
    natureza: NAT.viasFato
  }),

  categoria('Retirada de Pertences', 'Prevenção à Violência Doméstica e Familiar', [
    lista('quem', 'QUEM IRÁ RETIRAR', ops([
      ['SOLICITANTE (VÍTIMA)', 'QUE NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES'],
      ['FILHA', 'QUE SUA FILHA NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES'],
      ['FILHO', 'QUE SEU FILHO NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES'],
      ['MÃE', 'QUE SUA MÃE NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES'],
      ['IRMÃ', 'QUE SUA IRMÃ NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES'],
      ['FAMILIAR', 'QUE UM FAMILIAR SEU NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES'],
      ['OUTRA PESSOA (VÍTIMA)', 'QUE A VÍTIMA NECESSITA DE ACOMPANHAMENTO POLICIAL PARA RETIRADA DE PERTENCES']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}', natureza: NAT.retirada }),

    lista('tipo-imovel', 'TIPO DE IMÓVEL', ops([
      ['RESIDÊNCIA / CASA', 'NA RESIDÊNCIA', { valor: 'casa' }],
      ['APARTAMENTO', 'NO APARTAMENTO', { valor: 'apto' }],
      ['CONDOMÍNIO', 'NO CONDOMÍNIO', { valor: 'condominio' }],
      ['OUTRO LOCAL', 'NO LOCAL', { valor: 'outro' }]
    ])),

    texto('condominio-nome', 'CONDOMÍNIO / BLOCO / APTO', {
      placeholder: 'Ex.: Cond. Solar, Bloco B, Apto 302...',
      mostrarSe: { campo: 'tipo-imovel', igual: ['condominio', 'apto'] },
      texto: '({valor})'
    }),

    lista('envolvido', 'ENVOLVIDO (PARTE CONTRÁRIA)', [
      ...ops(AUTORES_FAMILIARES),
      op('OUTRO FAMILIAR', 'OUTRO FAMILIAR')
    ], { obrigatorio: true, pontoAntes: true, texto: 'SITUAÇÃO ENVOLVENDO {valor}' }),

    multi('motivo', 'CONTEXTO / MOTIVO', ops([
      'SEPARAÇÃO RECENTE',
      'DESENTENDIMENTO FAMILIAR',
      'HISTÓRICO DE VIOLÊNCIA DOMÉSTICA',
      'HISTÓRICO DE AMEAÇAS',
      'RECEIO DE AGRESSÃO OU CONFLITO',
      'IMPEDIMENTO DE RETIRADA PELO ENVOLVIDO'
    ]), { pontoAntes: true, texto: 'MOTIVADA POR {valor}' }),

    multi('pertences', 'PERTENCES A RETIRAR', ops([
      'ROUPAS E OBJETOS PESSOAIS',
      'DOCUMENTOS PESSOAIS',
      'PERTENCES DOS FILHOS',
      'MEDICAÇÕES',
      'ITENS / FERRAMENTAS DE TRABALHO',
      'ANIMAL DE ESTIMAÇÃO',
      'VEÍCULO',
      'MÓVEIS / ELETRODOMÉSTICOS'
    ]), { obrigatorio: true, pontoAntes: true, texto: 'TRATA-SE DA RETIRADA DE {valor}' }),

    radio('medida', 'MEDIDA PROTETIVA', [
      op('POSSUI MEDIDA PROTETIVA', 'INFORMA POSSUIR MEDIDA PROTETIVA DE URGÊNCIA VIGENTE'),
      op('SOLICITADA / EM ANDAMENTO', 'INFORMA TER SOLICITADO MEDIDA PROTETIVA (EM ANDAMENTO)'),
      op('NÃO POSSUI', 'INFORMA NÃO POSSUIR MEDIDA PROTETIVA'),
      op('DESCUMPRIMENTO NO LOCAL', 'INFORMA QUE O ENVOLVIDO ESTÁ DESCUMPRINDO MEDIDA PROTETIVA NO LOCAL', { natureza: NAT.descMedidaMulher })
    ], { pontoAntes: true }),

    lista('envolvido-local', 'ENVOLVIDO NO LOCAL?', ops([
      ['ESTÁ NO LOCAL', 'INFORMA QUE O ENVOLVIDO ENCONTRA-SE NO LOCAL'],
      ['NÃO ESTÁ NO LOCAL', 'INFORMA QUE O ENVOLVIDO NÃO SE ENCONTRA NO LOCAL'],
      ['NÃO SOUBE INFORMAR', 'NÃO SOUBE INFORMAR SE O ENVOLVIDO ESTÁ NO LOCAL'],
      ['PODE CHEGAR A QUALQUER MOMENTO', 'INFORMA QUE O ENVOLVIDO PODE CHEGAR AO LOCAL A QUALQUER MOMENTO']
    ]), { pontoAntes: true }),

    radio('acesso', 'ACESSO AO IMÓVEL', ops([
      ['POSSUI CHAVE', 'INFORMA POSSUIR AS CHAVES DO IMÓVEL'],
      ['NÃO POSSUI CHAVE', 'INFORMA NÃO POSSUIR AS CHAVES DO IMÓVEL'],
      ['ENVOLVIDO RECUSA ENTRADA', 'INFORMA QUE O ENVOLVIDO RECUSA A ENTRADA OU ENTREGA DOS PERTENCES'],
      ['ACESSO COMBINADO PREVIAMENTE', 'INFORMA QUE A RETIRADA FOI COMBINADA PREVIAMENTE COM O ENVOLVIDO']
    ]), { pontoAntes: true }),

    multi('riscos', 'RISCOS / AGRAVANTES', [
      op('ENVOLVIDO AGRESSIVO / ALTERADO', 'O ENVOLVIDO ESTÁ AGRESSIVO OU ALTERADO'),
      op('ENVOLVIDO ALCOOLIZADO', 'O ENVOLVIDO ESTÁ ALCOOLIZADO'),
      op('ENVOLVIDO SOB EFEITO DE DROGAS', 'O ENVOLVIDO APARENTA ESTAR SOB EFEITO DE DROGAS'),
      op('POSSUI ARMA DE FOGO', 'O ENVOLVIDO POSSUI ARMA DE FOGO'),
      op('POSSUI ARMA BRANCA', 'O ENVOLVIDO POSSUI ARMA BRANCA'),
      op('AMEAÇAS NO MOMENTO', 'ESTÁ SOFRENDO AMEAÇAS NO MOMENTO', { natureza: NAT.ameaca }),
      op('AGRESSÃO RECENTE / EM ANDAMENTO', 'HOUVE AGRESSÃO FÍSICA', { natureza: NAT.violDomestica }),
      op('HÁ CRIANÇAS NO LOCAL'),
      op('VÍTIMA GESTANTE', 'A VÍTIMA É GESTANTE')
    ], { pontoAntes: true, texto: 'RELATA QUE {valor}' }),

    lista('aguarda', 'ONDE AGUARDA A EQUIPE', ops([
      ['NO LOCAL', 'AGUARDA A EQUIPE NO LOCAL'],
      ['PRÓXIMO AO ENDEREÇO', 'AGUARDA A EQUIPE PRÓXIMO AO ENDEREÇO POR SEGURANÇA'],
      ['EM PONTO DE REFERÊNCIA', 'AGUARDA A EQUIPE EM PONTO DE REFERÊNCIA PRÓXIMO', { valor: 'ponto-ref' }],
      ['EM VEÍCULO PRÓXIMO', 'AGUARDA A EQUIPE NO INTERIOR DE VEÍCULO PRÓXIMO AO LOCAL', { valor: 'veiculo' }],
      ['ACOMPANHADO DE FAMILIARES', 'AGUARDA A EQUIPE ACOMPANHADO DE FAMILIARES'],
      ['EM DESLOCAMENTO', 'INFORMA ESTAR EM DESLOCAMENTO PARA O LOCAL']
    ]), { pontoAntes: true }),

    texto('ponto-ref-detalhe', 'PONTO DE REFERÊNCIA', {
      pontoAntes: true,
      placeholder: 'Ex.: em frente ao mercado da esquina, posto...',
      mostrarSe: { campo: 'aguarda', igual: 'ponto-ref' },
      texto: 'LOCAL DE ENCONTRO: {valor}'
    }),

    BLOCO.veiculo('veiculo-aguarda', 'VEÍCULO EM QUE AGUARDA', {
      mostrarSe: { campo: 'aguarda', igual: 'veiculo' },
      texto: 'VEÍCULO EM QUE AGUARDA: {valor}'
    }),

    area('detalhes', 'OBSERVAÇÕES COMPLEMENTARES', {
      pontoAntes: true,
      placeholder: 'Ex.: veículo para transporte, previsão de chegada, contato...',
      texto: '{valor}'
    }),

    lista('solicitacao', 'SOLICITAÇÃO', ops([
      ['PEDE ACOMPANHAMENTO NO LOCAL', 'PEDE ACOMPANHAMENTO POLICIAL PARA SEGURANÇA DURANTE A RETIRADA'],
      ['PEDE CONTATO AO CHEGAR', 'PEDE QUE A EQUIPE FAÇA CONTATO AO CHEGAR NO LOCAL'],
      'PEDE APOIO DA POLÍCIA'
    ]), { pontoAntes: true })
  ], {
    id: 'retirada-de-pertences',
    icone: 'fa-solid fa-suitcase',
    cor: '#be185d',
    palavrasChave: [
      'retirada de pertences', 'retirar pertences', 'pertences', 'pegar roupas', 'pegar documentos',
      'buscar roupas', 'acompanhamento', 'violencia domestica', 'violência doméstica',
      'separacao', 'separação', 'medida protetiva', 'maria da penha', 'ex-marido', 'ex-companheiro', 'ex-esposa'
    ],
    natureza: NAT.retirada
  })

];
})();