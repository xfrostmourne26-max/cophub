/* ==========================================================================
   COPYCOM — CATEGORIAS
   Tudo o que o gerador mostra nasce aqui.
   ========================================================================== */
window.COPYCOM_CATEGORIAS = (() => {

/* ---------- 1. NATUREZAS ---------- */
const NAT = {
  sossego:          'PERTURBACAO DO TRABALHO OU SOSSEGO ALHEIO',
  direcao:          'DIRECAO PERIGOSA DE VEICULO OU EMBARCACAO',
  lesao:            'LESAO CORPORAL',
  violDomestica:    'LESAO CORPORAL - VIOLENCIA DOMESTICA E FAMILIAR',
  descMedida:       'DESCUMPRIMENTO DE MEDIDA PROTETIVA (ART. 24-A LEI 11.340/06)',
  ameaca:           'AMEACA',
  viasFato:         'VIAS DE FATO',
  desaparecimento:  'DESAPARECIMENTO DE PESSOA - SEM ILICITUDE',
  desapMenor:       'DESAPARECIMENTO DE CRIANCA - SEM ILICITUDE',
  apoio:            'APOIO A OUTROS ORGAOS - SEM ILICITUDE',
  animalSolto:      'OMISSAO DE CAUTELA NA GUARDA DE ANIMAIS',
  maustratosAnimal: 'CRIMES DE MAUS TRATOS AOS ANIMAIS QUANDO SE TRATAR DE CÃO E GATOS',
  furto:            'FURTO SIMPLES',
  roubo:            'ROUBO',
  atoObsceno:       'ATO OBSCENO',
  abandono:         'ABANDONO DE INCAPAZ',
  maustratos:       'MAUS-TRATOS',
  disparo:          'DISPARO DE ARMA DE FOGO',
  trafico:          'ADQUIRIR / VENDER / FORNECER E OU PRODUZIR DROGAS',
  usoDrogas:        'DROGAS PARA O CONSUMO PESSOAL',
  invasaoCasa:      'VIOLACAO DE DOMICILIO',
  invasaoEstab:     'INVASAO DE ESTABELECIMENTO IND. / COM. / AGRICOLA / SABOTAGEM',
  suspeito:         'ABORDAGEM DE SUSPEITOS - SEM ILICITUDE',
  incendio:         'INCÊNDIO / EMISSÃO DE FUMAÇA'
};

/* ---------- 2. ATALHOS ---------- */
const slug = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const op = (rotulo, a, b) => {
  const temTexto = typeof a === 'string';
  const extra = (a && typeof a === 'object') ? a : (b || {});
  return { valor: rotulo, rotulo, ...(temTexto ? { texto: a } : {}), ...extra };
};
const ops = (itens, extra = {}) => itens.map(i => Array.isArray(i) ? op(i[0], i[1], { ...extra, ...(i[2] || {}) }) : op(i, extra));

const lista    = (id, rotulo, opcoes, extra = {}) => ({ id, tipo: 'lista', rotulo, opcoes, ...extra });
const radio    = (id, rotulo, opcoes, extra = {}) => ({ id, tipo: 'radio', rotulo, opcoes, ...extra });
const multi    = (id, rotulo, opcoes, extra = {}) => ({ id, tipo: 'multi', rotulo, opcoes, ...extra });
const texto    = (id, rotulo, extra = {}) => ({ id, tipo: 'texto', rotulo, ...extra });
const area     = (id, rotulo, extra = {}) => ({ id, tipo: 'area', rotulo, ...extra });
const numero   = (id, rotulo, extra = {}) => ({ id, tipo: 'numero', rotulo, ...extra });
const checkbox = (id, rotulo, extra = {}) => ({ id, tipo: 'checkbox', rotulo, ...extra });

const categoria = (nome, descricao, campos, extra = {}) => ({
  id: slug(nome), nome, descricao, separador: ' ',
  icone: 'fa-solid fa-file-lines', cor: '#64748b',
  campos, ...extra
});
const orientar = (nome, orientacao, palavrasChave = [], extra = {}) => ({
  id: slug(nome), nome, descricao: 'Não é atendimento nosso — oriente o solicitante e transfira a ligação.',
  icone: 'fa-solid fa-circle-info', cor: '#d97706',
  palavrasChave, orientacao, campos: [], ...extra
});

/* ---------- 3. BLOCOS PRONTOS ---------- */
const BLOCO = {
  local: (obrigatorio = true) => [
    lista('tipo-local', 'TIPO DE LOCAL', ops([
      ['CASA', 'NA RESIDÊNCIA', { valor: 'casa' }],
      ['APARTAMENTO', 'NO APARTAMENTO', { valor: 'apto' }],
      ['CONDOMÍNIO', 'NO CONDOMÍNIO', { valor: 'condominio' }],
      ['ESTABELECIMENTO', 'NO ESTABELECIMENTO', { valor: 'estab' }],
      ['IGREJA', 'NA IGREJA', { valor: 'igreja' }],
      ['PRAÇA', 'NA PRAÇA', { valor: 'praca' }],
      ['RUA', 'NA RUA', { valor: 'rua' }]
    ]), { obrigatorio }),
    lista('localizado', 'LOCALIZAÇÃO', ops([
      'PRÓXIMO', 'EM FRENTE', 'AO LADO', 'NOS FUNDOS',
      'DE ESQUINA', 'ACIMA', 'ABAIXO', 'NA RUA DE TRÁS'
    ]), { obrigatorio }),
    texto('estab-nome', 'NOME DO ESTABELECIMENTO', {
      placeholder: 'Ex.: Bar do Zé',
      mostrarSe: { campo: 'tipo-local', igual: ['estab', 'igreja'] },
      texto: 'DE NOME {valor}'
    })
  ],

  recorrente: () => radio('recorrente', 'É RECORRENTE?', ops(['INFORMA SER RECORRENTE']), { pontoAntes: true, texto: '{valor}' }),

  vitima: (sufixo) => lista('vitima', 'VÍTIMA', ops([
    ['SOLICITANTE', 'QUE'],
    ['FAMILIAR', 'QUE UM FAMILIAR SEU'],
    ['FILHO', 'QUE SEU FILHO'], ['FILHA', 'QUE SUA FILHA'],
    ['MÃE', 'QUE SUA MÃE'], ['PAI', 'QUE SEU PAI'],
    ['VIZINHO', 'QUE SEU VIZINHO'], ['VIZINHA', 'QUE SUA VIZINHA'],
    ['CRIANÇA', 'QUE UMA CRIANÇA'], ['IDOSO', 'QUE UM IDOSO'],
    ['OUTRA PESSOA', 'QUE UMA PESSOA']
  ]), { obrigatorio: true, texto: `SOLICITANTE INFORMA {valor} ${sufixo}` }),

  autores: (id = 'autor', rotulo = 'AUTOR') => lista(id, rotulo, [
    ...ops([
      ['MARIDO', 'SEU MARIDO'], ['ESPOSA', 'SUA ESPOSA'],
      ['COMPANHEIRO', 'SEU COMPANHEIRO'], ['COMPANHEIRA', 'SUA COMPANHEIRA'],
      ['EX-MARIDO', 'SEU EX-MARIDO'], ['EX-ESPOSA', 'SUA EX-ESPOSA'],
      ['EX-COMPANHEIRO', 'SEU EX-COMPANHEIRO'], ['EX-COMPANHEIRA', 'SUA EX-COMPANHEIRA'],
      ['NAMORADO', 'SEU NAMORADO'], ['NAMORADA', 'SUA NAMORADA'],
      ['FILHO', 'SEU FILHO'], ['FILHA', 'SUA FILHA'],
      ['PAI', 'SEU PAI'], ['MÃE', 'SUA MÃE'], ['PADRASTO', 'SEU PADRASTO'],
      ['IRMÃO', 'SEU IRMÃO'], ['IRMÃ', 'SUA IRMÃ'], ['GENRO', 'SEU GENRO']
    ], { natureza: NAT.violDomestica }),
    ...ops([
      ['VIZINHO', 'SEU VIZINHO'], ['VIZINHA', 'SUA VIZINHA'],
      ['CONHECIDO', 'UM CONHECIDO'], ['DESCONHECIDO', 'UM DESCONHECIDO']
    ])
  ], { obrigatorio: true, texto: 'POR PARTE DE {valor}' }),

  situacao: (extras = []) => lista('situacao', 'SITUAÇÃO', ops([
    ['AUTOR NO LOCAL', 'INFORMA QUE O AUTOR AINDA SE ENCONTRA NO LOCAL'],
    ['AUTOR EVADIU-SE', 'INFORMA QUE O AUTOR SE EVADIU DO LOCAL'],
    ...extras
  ]), { pontoAntes: true }),

  solicitacao: () => lista('solicitacao', 'SOLICITAÇÃO', ops([
    'PEDE APOIO DA POLÍCIA',
    ['PEDE AVERIGUAÇÃO', 'PEDE AVERIGUAÇÃO DA POLÍCIA'],
    ['EXIGE PROVIDÊNCIAS', 'EXIGE PROVIDÊNCIAS DA POLÍCIA'],
    ['PEDE ANONIMATO', 'PEDE ANONIMATO E AVERIGUAÇÃO'],
    ['QUER REPRESENTAR', 'RELATA QUE IRÁ REPRESENTAR E AGUARDA NO LOCAL']
  ]), { pontoAntes: true })
};

/* ---------- 4. CATEGORIAS (ordenam automaticamente em ordem alfabética em app.js) ---------- */
return [
  orientar(
    'Acidente de Trânsito (orientar e transferir)',
    'Oriente e transfira para o "96190".',
    ['acidente de transito', 'acidente transito', 'batida', 'colisao', 'capotamento', 'atropelamento'],
    { id: 'acidente-transito-orientacao', icone: 'fa-solid fa-car-burst', cor: '#d97706' }
  ),

  categoria('Abandono de Incapazes', 'Periclitação da Vida e da Saúde', [
    lista('incapaz', 'QUEM', ops([
      ['CRIANÇA', 'UMA CRIANÇA'], ['BEBÊ', 'UM BEBÊ'], ['ADOLESCENTE', 'UM ADOLESCENTE'], ['IDOSO', 'UM IDOSO'],
      ['PESSOA COM DEFICIÊNCIA', 'UMA PESSOA COM DEFICIÊNCIA'], ['PESSOA ACAMADA', 'UMA PESSOA ACAMADA']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA ABANDONO DE {valor}' }),
    numero('idade', 'IDADE APROXIMADA', { texto: 'COM APROXIMADAMENTE {valor} {valor|ANO|ANOS}', textoZero: 'COM MENOS DE 1 ANO' }),
    ...BLOCO.local(false),
    multi('situacao', 'SITUAÇÃO', [
      ...ops(['DESACOMPANHADO', 'SEM ALIMENTAÇÃO', 'SEM HIGIENE', 'EM LOCAL INSALUBRE', 'EM VEÍCULO FECHADO', 'EM VIA PÚBLICA', 'COM FERIMENTOS APARENTES']),
      op('COM SINAIS DE MAUS-TRATOS', { natureza: NAT.maustratos })
    ], { pontoAntes: true, texto: 'INFORMA QUE SE ENCONTRA {valor}' }),
    lista('tempo', 'HÁ QUANTO TEMPO', ops(['HÁ ALGUMAS HORAS', 'DESDE ONTEM', 'HÁ VÁRIOS DIAS']),
      { pontoAntes: true, texto: 'A SITUAÇÃO PERDURA {valor}' }),
    lista('responsavel', 'RESPONSÁVEL', ops([
      ['NÃO LOCALIZADO', 'RESPONSÁVEL NÃO LOCALIZADO'],
      ['SAIU E NÃO VOLTOU', 'RESPONSÁVEL SAIU E NÃO RETORNOU'],
      ['EMBRIAGADO', 'RESPONSÁVEL ESTÁ EMBRIAGADO'],
      ['SE RECUSA A CUIDAR', 'RESPONSÁVEL SE RECUSA A PRESTAR CUIDADOS']
    ]), { pontoAntes: true }),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-child-reaching',
    cor: '#a855f7',
    palavrasChave: ['abandono', 'incapaz', 'crianca sozinha', 'bebe', 'idoso sozinho', 'acamado', 'crianca trancada', 'negligencia'],
    natureza: NAT.abandono
  }),

  categoria('Ameaça', 'Crime contra a Pessoa', [
    BLOCO.vitima('ESTARIA SENDO ALVO DE AMEAÇAS'),
    BLOCO.autores('autor', 'AMEAÇANTE'),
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
    BLOCO.solicitacao()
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
    multi('onde', 'ONDE', ops(['EM VIA PÚBLICA', 'EM RODOVIA', 'EM FRENTE A ESCOLA', 'EM ÁREA RESIDENCIAL', 'EM PRAÇA']), { texto: '{valor}' }),
    multi('risco', 'RISCO', [
      op('AGRESSIVO', 'ESTÁ AGRESSIVO'),
      op('FERIDO', 'ESTÁ FERIDO'),
      op('RISCO DE ACIDENTE', 'PODE CAUSAR ACIDENTE DE TRÂNSITO'),
      op('ATACOU PESSOA', 'ATACOU UMA PESSOA', { natureza: NAT.lesao })
    ], { pontoAntes: true, texto: 'INFORMA QUE O ANIMAL {valor}' }),
    lista('dono', 'PROPRIETÁRIO', ops([
      ['CONHECIDO', 'INFORMA CONHECER O PROPRIETÁRIO DO ANIMAL'],
      ['DESCONHECIDO', 'INFORMA NÃO CONHECER O PROPRIETÁRIO DO ANIMAL']
    ]), { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-horse',
    cor: '#16a34a',
    palavrasChave: ['animal', 'solto', 'cavalo', 'vaca', 'boi', 'cachorro', 'cao', 'porco', 'gado', 'silvestre'],
    natureza: NAT.animalSolto
  }),

  categoria('Apoio a Outros Órgãos / OBM / OPM', 'Apoio a outros órgãos', [
    lista('orgao', 'ÓRGÃO', ops([
      'SAMU', 'SIATE', 'CORPO DE BOMBEIROS', 'POLÍCIA CIVIL', 'POLÍCIA MILITAR', 'GUARDA MUNICIPAL', 'CONSELHO TUTELAR',
      'DEFESA CIVIL', 'PREFEITURA', 'OFICIAL DE JUSTIÇA', ['OUTRO ÓRGÃO', 'ÓRGÃO']
    ]), { obrigatorio: true, texto: 'APOIO SOLICITADO PELO(A) {valor}' }),
    texto('orgao-outro-nome', 'NOME DO ÓRGÃO', {
      placeholder: 'Ex.: IAT',
      mostrarSe: { campo: 'orgao', igual: 'OUTRO ÓRGÃO' },
      texto: 'DE NOME {valor}'
    }),
    texto('apoio-funcao', 'FUNÇÃO / PATENTE', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ['SAMU', 'SIATE', 'CORPO DE BOMBEIROS', 'POLÍCIA CIVIL', 'POLÍCIA MILITAR'] },
      placeholder: 'FUNÇÃO / PATENTE...',
      texto: 'FUNÇÃO / PATENTE: {valor}'
    }),
    texto('apoio-nome', 'NOME COMPLETO', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ['SAMU', 'SIATE', 'CORPO DE BOMBEIROS', 'POLÍCIA CIVIL', 'POLÍCIA MILITAR', 'CONSELHO TUTELAR', 'OFICIAL DE JUSTIÇA'] },
      placeholder: 'NOME...',
      texto: 'NOME COMPLETO: {valor}'
    }),
    texto('apoio-rg', 'NÚMERO DO RG/CPF', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ['SAMU', 'SIATE', 'CORPO DE BOMBEIROS', 'POLÍCIA CIVIL', 'POLÍCIA MILITAR', 'CONSELHO TUTELAR', 'OFICIAL DE JUSTIÇA'] },
      placeholder: 'DOCUMENTO...',
      texto: 'PORTADOR DO DOCUMENTO: {valor}'
    }),
    texto('apoio-prefixo', 'PREFIXO DA VIATURA / AMBULÂNCIA', {
      pontoAntes: true, obrigatorio: true,
      mostrarSe: { campo: 'orgao', igual: ['SAMU', 'SIATE', 'CORPO DE BOMBEIROS', 'POLÍCIA CIVIL', 'POLÍCIA MILITAR'] },
      placeholder: 'PREFIXO...',
      texto: 'PREFIXO DA VIATURA / AMBULÂNCIA: {valor}'
    }),
    multi('motivo', 'APOIO PARA', ops([
      'ATENDIMENTO MÉDICO', 'ISOLAMENTO E SEGURANÇA DO LOCAL', 'CONTENÇÃO DE PESSOA EM SURTO',
      'CUMPRIMENTO DE MANDADO', 'CONDUÇÃO DE PESSOA', 'BUSCA DE PESSOA', 'SEGURANÇA DA EQUIPE'
    ]), { texto: 'PARA {valor}' }),
    area('detalhes', 'DETALHES', { pontoAntes: true, placeholder: 'Informações adicionais do apoio', texto: '{valor}' })
  ], {
    icone: 'fa-solid fa-handshake-angle',
    cor: '#0284c7',
    palavrasChave: ['apoio', 'samu', 'siate', 'bombeiro', 'guarda municipal', 'conselho tutelar', 'defesa civil', 'oficial de justica', 'obt', 'opt', 'mandado'],
    natureza: NAT.apoio
  }),

  categoria('Ato Obsceno', 'Ultraje Público ao Pudor', [
    lista('autor', 'AUTOR', ops([
      ['HOMEM', 'UM HOMEM'], ['MULHER', 'UMA MULHER'], ['CASAL', 'UM CASAL'],
      ['GRUPO DE PESSOAS', 'UM GRUPO DE PESSOAS'], ['INDIVÍDUO', 'UM INDIVÍDUO']
    ]), { obrigatorio: true, texto: 'SOLICITANTE INFORMA QUE {valor}' }),
    multi('ato', 'ATO', ops([
      'EXIBINDO OS GENITAIS', 'MASTURBANDO-SE', 'PRATICANDO ATO SEXUAL', 'SIMULANDO ATO SEXUAL', 'URINANDO', 'ANDANDO NU'
    ]), { obrigatorio: true, texto: 'ESTARIA {valor}' }),
    multi('onde', 'ONDE', ops([
      'EM VIA PÚBLICA', 'EM PRAÇA PÚBLICA', 'EM FRENTE A ESCOLA', 'EM FRENTE A RESIDÊNCIA DO SOLICITANTE',
      'NO INTERIOR DE VEÍCULO', 'PRÓXIMO A CRIANÇAS'
    ]), { texto: '{valor}' }),
    BLOCO.situacao(),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-eye-slash',
    cor: '#db2777',
    palavrasChave: ['ato obsceno', 'obsceno', 'pelado', 'nu', 'exibicionismo', 'masturbando', 'urinando', 'sexo na rua'],
    natureza: NAT.atoObsceno
  }),

  categoria('Desaparecimento', 'Pessoa desaparecida', [
    lista('pessoa', 'QUEM DESAPARECEU', [
      op('CRIANÇA', 'UMA CRIANÇA', { natureza: NAT.desapMenor }),
      op('ADOLESCENTE', 'UM ADOLESCENTE', { natureza: NAT.desapMenor }),
      ...ops([['ADULTO', 'UM ADULTO'], ['IDOSO', 'UM IDOSO'], ['PESSOA COM DEFICIÊNCIA', 'UMA PESSOA COM DEFICIÊNCIA']])
    ], { obrigatorio: true, texto: 'SOLICITANTE INFORMA O DESAPARECIMENTO DE {valor}' }),
    texto('nome', 'NOME', { placeholder: 'Nome completo', texto: 'DE NOME {valor}' }),
    numero('idade', 'IDADE', { texto: 'COM {valor} {valor|ANO|ANOS} DE IDADE', textoZero: 'COM MENOS DE 1 ANO DE IDADE' }),
    lista('parentesco', 'SOLICITANTE É', ops(['RESPONSÁVEL LEGAL', 'FAMILIAR', 'AMIGO', 'VIZINHO', 'CONHECIDO']),
      { pontoAntes: true, texto: 'SOLICITANTE É {valor} DO DESAPARECIDO' }),
    lista('tempo', 'DESAPARECIDO HÁ', ops(['POUCOS MINUTOS', 'ALGUMAS HORAS', 'MENOS DE 24 HORAS', 'MAIS DE 24 HORAS', 'MAIS DE 48 HORAS', 'MAIS DE 7 DIAS']),
      { pontoAntes: true, texto: 'ESTÁ DESAPARECIDO HÁ {valor}' }),
    texto('ultimo', 'ÚLTIMO LOCAL CONHECIDO', { pontoAntes: true, texto: 'ÚLTIMO LOCAL CONHECIDO: {valor}' }),
    texto('roupas', 'ROUPAS / CARACTERÍSTICAS', { pontoAntes: true, placeholder: 'Ex.: camiseta azul, bermuda preta', texto: 'VESTIA {valor}' }),
    multi('condicoes', 'CONDIÇÕES', ops([
      'POSSUI DEFICIÊNCIA', 'POSSUI TRANSTORNO DO ESPECTRO AUTISTA', 'POSSUI DEMÊNCIA OU ALZHEIMER',
      'POSSUI PROBLEMAS PSIQUIÁTRICOS', 'FAZ USO DE MEDICAÇÃO CONTÍNUA', 'JÁ DESAPARECEU ANTERIORMENTE', 'LEVOU CELULAR E DOCUMENTOS'
    ]), { pontoAntes: true, texto: 'INFORMA QUE {valor}' }),
    multi('diligencias', 'DILIGÊNCIAS', ops([
      'JÁ PROCUROU NOS LOCAIS FREQUENTADOS', 'JÁ TENTOU CONTATO POR TELEFONE', 'JÁ ACIONOU FAMILIARES E AMIGOS'
    ]), { pontoAntes: true, texto: 'SOLICITANTE {valor}' }),
    checkbox('foto', 'TEM FOTO RECENTE', { pontoAntes: true, texto: 'SOLICITANTE POSSUI FOTO RECENTE DO DESAPARECIDO' }),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-person-circle-question',
    cor: '#7c3aed',
    palavrasChave: ['desaparecimento', 'desaparecido', 'sumiu', 'sumico', 'perdido', 'crianca perdida', 'fugiu de casa', 'idoso perdido'],
    natureza: NAT.desaparecimento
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
      op('DISPAROS PARA RESIDÊNCIAS', 'OS DISPAROS FORAM EM DIREÇÃO A RESIDÊNCIAS')
    ], { pontoAntes: true, texto: 'INFORMA QUE {valor}' }),
    BLOCO.solicitacao()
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
    area('descricao', 'DESCRIÇÃO DOS ENVOLVIDOS', { pontoAntes: true, placeholder: 'Características, apelidos, roupas...', texto: 'DESCRIÇÃO DOS ENVOLVIDOS: {valor}' }),
    texto('veiculo', 'VEÍCULO', { pontoAntes: true, placeholder: 'Modelo, cor, placa', texto: 'VEÍCULO ENVOLVIDO: {valor}' }),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-capsules',
    cor: '#0d9488',
    palavrasChave: ['drogas', 'trafico', 'boca de fumo', 'usuarios', 'maconha', 'crack', 'cocaina', 'venda de drogas', 'entorpecentes']
  }),

  categoria('Emissão de Fumaça / Incêndio', 'Fogo, fumaça ou risco de incêndio', [
    multi('tipo-fogo', 'TIPO', ops([
      ['INCÊNDIO EM ANDAMENTO', 'INCÊNDIO EM ANDAMENTO'],
      ['PRINCÍPIO DE INCÊNDIO', 'PRINCÍPIO DE INCÊNDIO'],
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
    lista('acionamento', 'ÓRGÃOS ACIONADOS', ops([
      ['BOMBEIROS ACIONADOS', 'CORPO DE BOMBEIROS JÁ ACIONADO'],
      ['NÃO ACIONADOS', 'CORPO DE BOMBEIROS AINDA NÃO ACIONADO'],
      ['DEFESA CIVIL', 'DEFESA CIVIL ACIONADA']
    ]), { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    id: 'emissao-fumaca-incendio',
    icone: 'fa-solid fa-fire',
    cor: '#ea580c',
    palavrasChave: ['fumaca', 'fumaça', 'incendio', 'incêndio', 'fogo', 'queimada', 'queima', 'labareda', 'bombeiro', 'gas'],
    natureza: NAT.incendio
  }),

  categoria('Furto / Roubo', 'Crime contra o Patrimônio', [
    lista('crime', 'CRIME', [
      op('FURTO', 'FURTO', { natureza: NAT.furto }),
      op('FURTO EM RESIDÊNCIA', 'FURTO EM RESIDÊNCIA', { natureza: NAT.furto }),
      op('TENTATIVA DE FURTO', 'TENTATIVA DE FURTO', { natureza: NAT.furto }),
      op('ROUBO', 'ROUBO', { natureza: NAT.roubo }),
      op('ROUBO COM ARMA DE FOGO', 'ROUBO COM EMPREGO DE ARMA DE FOGO', { natureza: NAT.roubo }),
      op('ROUBO COM ARMA BRANCA', 'ROUBO COM EMPREGO DE ARMA BRANCA', { natureza: NAT.roubo }),
      op('TENTATIVA DE ROUBO', 'TENTATIVA DE ROUBO', { natureza: NAT.roubo })
    ], { obrigatorio: true, texto: 'SOLICITANTE INFORMA QUE FOI VÍTIMA DE {valor}' }),
    multi('objeto', 'SUBTRAÍDO', [
      ...ops(['CELULAR', 'BOLSA', 'CARTEIRA', 'DINHEIRO', 'DOCUMENTOS', 'FIOS DE COBRE', 'BICICLETA', 'OBJETOS DA RESIDÊNCIA']),
      op('MOTOCICLETA', { orientacao: 'Transferir para o "96190" para realizar o ALERTA DE FURTO.' }),
      op('AUTOMÓVEL', 'VEÍCULO (AUTOMÓVEL)', { orientacao: 'Transferir para o "96190" para realizar o ALERTA DE FURTO.' })
    ], { texto: 'COM SUBTRAÇÃO DE {valor}' }),
    lista('quando', 'QUANDO', ops(['AGORA HÁ POUCO', 'HÁ ALGUMAS HORAS', 'DURANTE A MADRUGADA', 'NO DIA ANTERIOR']),
      { pontoAntes: true, texto: 'O FATO OCORREU {valor}' }),
    lista('fuga', 'AUTOR', ops([
      ['NO LOCAL', 'INFORMA QUE O AUTOR AINDA ESTÁ NO LOCAL'],
      ['CONTIDO POR POPULARES', 'INFORMA QUE O AUTOR FOI CONTIDO POR POPULARES'],
      ['A PÉ', 'INFORMA QUE O AUTOR SE EVADIU A PÉ'],
      ['BICICLETA', 'INFORMA QUE O AUTOR SE EVADIU EM BICICLETA'],
      ['MOTOCICLETA', 'INFORMA QUE O AUTOR SE EVADIU EM MOTOCICLETA'],
      ['VEÍCULO', 'INFORMA QUE O AUTOR SE EVADIU EM VEÍCULO'],
      ['AUTOR CONHECIDO', 'INFORMA CONHECER O AUTOR']
    ]), { pontoAntes: true }),
    area('descricao', 'DESCRIÇÃO DO AUTOR', { pontoAntes: true, placeholder: 'Ex.: homem, camiseta preta, bermuda jeans', texto: 'AUTOR DESCRITO COMO {valor}' }),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-mask',
    cor: '#4f46e5',
    palavrasChave: ['furto', 'roubo', 'assalto', 'subtracao', 'ladrao', 'celular', 'bolsa', 'moto', 'carro', 'fios', 'arrombamento']
  }),

  categoria('Invasão de Domicílio / Estabelecimento', 'Violação de domicílio ou invasão de imóvel', [
    lista('tipo-invasao', 'TIPO DE INVASÃO', [
      op('DOMICÍLIO / RESIDÊNCIA', 'INVASÃO DE DOMICÍLIO', { natureza: NAT.invasaoCasa }),
      op('CONDOMÍNIO / ÁREA COMUM', 'INVASÃO DE CONDOMÍNIO', { natureza: NAT.invasaoCasa }),
      op('ESTABELECIMENTO COMERCIAL / INDUSTRIAL', 'INVASÃO DE ESTABELECIMENTO', { natureza: NAT.invasaoEstab }),
      op('PROPRIEDADE / ÁREA AGRÍCOLA', 'INVASÃO DE ÁREA AGRÍCOLA', { natureza: NAT.invasaoEstab }),
      op('TERRENO / LOTE', 'INVASÃO DE TERRENO', { natureza: NAT.invasaoEstab })
    ], { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor}' }),
    ...BLOCO.local(false),
    BLOCO.situacao([
      ['INVASÃO EM ANDAMENTO', 'INFORMA QUE A INVASÃO ESTÁ EM ANDAMENTO'],
      ['INVASÃO JÁ CESSOU', 'INFORMA QUE A INVASÃO JÁ CESSOU']
    ]),
    multi('indicios', 'INDÍCIOS / AGRAVANTES', [
      op('ARROMBAMENTO', 'COM SINAIS DE ARROMBAMENTO'),
      op('DANO AO PATRIMÔNIO', 'COM DANO AO IMÓVEL'),
      op('SUBTRAÇÃO / FURTO', 'COM INDÍCIOS DE FURTO', { natureza: NAT.furto }),
      op('AMEAÇA A MORADORES', 'COM AMEAÇA AOS PRESENTES', { natureza: NAT.ameaca }),
      op('AUTOR ARMADO', 'COM INDIVÍDUO APARENTEMENTE ARMADO'),
      op('MORADORES NO INTERIOR', 'COM PESSOAS NO INTERIOR DO IMÓVEL'),
      op('OCUPAÇÃO REITERADA', 'COM TENTATIVA DE OCUPAÇÃO DO LOCAL')
    ], { pontoAntes: true, texto: 'RELATA {valor}' }),
    lista('autor-identidade', 'AUTORIA', ops([
      ['DESCONHECIDO', 'AUTORIA DESCONHECIDA'],
      ['CONHECIDO / EX-MORADOR', 'AUTORIA CONHECIDA'],
      ['MORADOR DE RUA', 'POSSIVELMENTE PESSOA EM SITUAÇÃO DE RUA']
    ]), { pontoAntes: true }),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-door-open',
    cor: '#9333ea',
    palavrasChave: ['invasao', 'invasão', 'violacao de domicilio', 'violação de domicílio', 'invadiram', 'arrombamento', 'estabelecimento', 'terreno', 'ocupacao']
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
      op('AGRESSOR ARMADO', 'O AGRESSOR ESTÁ ARMADO'),
      op('AGRESSOR ALCOOLIZADO', 'O AGRESSOR ESTÁ ALCOOLIZADO'),
      op('VÍTIMA COM FERIMENTOS', 'A VÍTIMA APRESENTA FERIMENTOS'),
      op('VÍTIMA PRECISA DE MÉDICO', 'A VÍTIMA NECESSITA DE ATENDIMENTO MÉDICO')
    ], { pontoAntes: true, texto: 'RELATA QUE {valor}' }),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    id: 'lesao-corporal',
    icone: 'fa-solid fa-hand-fist',
    cor: '#dc2626',
    palavrasChave: ['lesao', 'corporal', 'violencia', 'domestica', 'agressao', 'ameaca', 'psicologico', 'espancamento',
      'maria da penha', 'marido', 'esposa', 'soco', 'briga'],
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
      'LOCAL INADEQUADO PARA O ANIMAL', 'ENVENENAMENTO', 'ANIMAL FERIDO SEM TRATAMENTO'
    ]), { pontoAntes: true, texto: 'OS MAUS-TRATOS CONSISTIRIAM EM {valor}' }),
    lista('autor', 'AUTOR', ops([
      ['PROPRIETÁRIO', 'SEU PROPRIETÁRIO'], ['VIZINHO', 'UM VIZINHO'], ['DESCONHECIDO', 'UMA PESSOA NÃO IDENTIFICADA']
    ]), { pontoAntes: true, texto: 'POR PARTE DE {valor}' }),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-paw',
    cor: '#059669',
    palavrasChave: ['maus tratos', 'maus-tratos', 'animal', 'cachorro', 'gato', 'cavalo', 'acorrentado', 'abandono de animal', 'envenenado'],
    natureza: NAT.maustratosAnimal
  }),

  categoria('Perturbação Do Sossego', 'Crime contra a Paz', [
    multi('perturbacao', 'TIPO', [
      ...ops([
        'SOM ALTO', 'SOM AUTOMOTIVO', 'PAREDÃO DE SOM', 'CARRO DE SOM', 'MÚSICA AO VIVO', 'FESTA',
        'GRITARIA', 'ALGAZARRA', 'FALADEIRA', 'DISCUSSÕES', 'FOGOS', 'BOMBINHA',
        'MOTOCICLETA', 'AUTOMÓVEL', 'LATIDOS', 'CULTO RELIGIOSO', 'MAQUINÁRIO', 'OBRA',
        'ALARME DISPARADO', 'MANIFESTAÇÃO','ATOS LIBIDINOSOS'
      ], { natureza: NAT.sossego }),
      op('BRIGAS', { natureza: [NAT.sossego, NAT.viasFato] }),
      op('EXAUSTOR', {
        palavrasChave: ['exaustor'],
        orientacao: 'Não geramos ocorrências de perturbação do sossego por conta de exaustor, acione a PREFEITURA "0156" ou a CIVIL "0197".'
      })
    ], { obrigatorio: true, texto: 'SOLICITANTE DENUNCIA PERTURBAÇÃO DO SOSSEGO POR CONTA DE {valor}' }),
    ...BLOCO.local(),
    radio('contato', 'TENTOU CONTATO?', ops([
      'TENTOU CONTATO',
      ['TENTOU CONTATO E SOFREU AMEAÇA', 'TENTOU CONTATO E SOFREU AMEAÇA', { natureza: NAT.ameaca }],
      'TENTOU CONTATO E FOI IGNORADO',
      'NÃO TENTOU CONTATO'
    ]), { pontoAntes: true, texto: '{valor}' }),
    multi('consumo', 'CONSUMO', [
      op('ALCOOL'),
      op('ENTORPECENTES', { natureza: NAT.usoDrogas })
    ], { pontoAntes: true, texto: 'ESTARIAM CONSUMINDO {valor} NO LOCAL' }),
    BLOCO.recorrente(),
    multi('sofrimento', 'SOFRIMENTO', ops([
      'FILHOS PEQUENOS', 'FILHOS AUTISTAS', 'BEBÊ RECÉM-NASCIDO',
      'PARENTES IDOSOS', 'FAMILIAR IDOSO', 'FAMILIAR AUTISTA', 'FAMILIAR DOENTE', 'FAMILIAR GESTANTE',
      'DESCANSO PÓS TRABALHO', 'DESCANSO PARA IR TRABALHAR', 'DESCANSO DE TRABALHADOR NOTURNO', 'ESTUDOS',
      'RECUPERAÇÃO DE DOENÇA', 'RECUPERAÇÃO DE CIRURGIA',
      'SER AUTISTA', 'SER ESPECIAL', 'SER GESTANTE'
    ]), { pontoAntes: true, texto: 'RELATA SOFRIMENTO POR CONTA DE {valor}' }),
    lista('representacao', 'REPRESENTAÇÃO', ops([
      ['QUER REPRESENTAR', 'RELATA QUE IRÁ REPRESENTAR E AGUARDA NO LOCAL'],
      ['ANONIMATO', 'PEDE ANONIMATO E ORIENTAÇÃO DA POLÍCIA'],
      'PEDE APOIO DA POLÍCIA',
      ['ANONIMATO E APOIO', 'PEDE ANONIMATO E APOIO DA POLÍCIA']
    ]), { pontoAntes: true })
  ], {
    id: 'perturbacao-sossego',
    icone: 'fa-solid fa-volume-high',
    cor: '#3b82f6',
    palavrasChave: ['sossego', 'perturbação', 'barulho', 'som', 'gritaria', 'faladeira', 'drogas', 'briga', 'discussão',
      'motor', 'automotivo', 'carro', 'festa', 'paredão', 'latido', 'cachorro', 'igreja', 'culto', 'fogos']
  }),

  categoria('Pessoa Suspeita', 'Averiguação', [
    numero('qtd', 'QUANTIDADE', { obrigatorio: true, texto: 'SOLICITANTE INFORMA {valor} {valor|INDIVÍDUO|INDIVÍDUOS} EM ATITUDE SUSPEITA' }),
    ...BLOCO.local(false),
    multi('conduta', 'COMPORTAMENTO', [
      ...ops(['OBSERVANDO RESIDÊNCIAS', 'CIRCULANDO REPETIDAMENTE PELO LOCAL', 'ESCONDIDO NO LOCAL', 'COM OBJETOS SUSPEITOS']),
      op('TENTANDO ABRIR VEÍCULOS', { natureza: NAT.furto }),
      op('ESCALANDO MURO', { natureza: NAT.invasaoCasa }),
      op('USANDO DROGAS', { natureza: NAT.usoDrogas })
    ], { pontoAntes: true, texto: 'COMPORTAMENTO OBSERVADO: {valor}' }),
    lista('desloc', 'DESLOCAMENTO', ops(['A PÉ', 'DE BICICLETA', 'DE MOTOCICLETA', 'DE AUTOMÓVEL']),
      { pontoAntes: true, texto: 'DESLOCAMENTO: {valor}' }),
    area('descricao', 'DESCRIÇÃO', { pontoAntes: true, placeholder: 'Roupas, características, placa do veículo...', texto: 'DESCRIÇÃO: {valor}' }),
    lista('estado', 'SITUAÇÃO', ops(['AINDA NO LOCAL', 'JÁ NÃO ESTÁ NO LOCAL']), { pontoAntes: true, texto: 'SITUAÇÃO: {valor}' }),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-user-secret',
    cor: '#475569',
    palavrasChave: ['suspeito', 'suspeita', 'atitude suspeita', 'averiguacao', 'rondando', 'pessoa estranha'],
    natureza: NAT.suspeito
  }),

  categoria('Vias de Fato', 'Contravenção Penal', [
    BLOCO.vitima('ESTARIA SENDO ALVO DE VIAS DE FATO'),
    BLOCO.autores('autor', 'AUTOR'),
    multi('conduta', 'CONDUTA', ops([
      'EMPURRÕES', 'TAPAS', 'PUXÕES DE CABELO', 'CHUTES', 'ARREMESSO DE OBJETOS', 'ARRANHÕES'
    ]), { texto: 'CONSISTINDO EM {valor}' }),
    lista('lesoes', 'LESÕES', ops([
      ['SEM LESÕES', 'A VÍTIMA NÃO APRESENTA LESÕES APARENTES'],
      ['COM LESÕES', 'A VÍTIMA APRESENTA LESÕES APARENTES', { natureza: NAT.lesao }],
      ['PRECISA DE MÉDICO', 'A VÍTIMA NECESSITA DE ATENDIMENTO MÉDICO', { natureza: NAT.lesao }]
    ]), { pontoAntes: true }),
    BLOCO.situacao([['FATO JÁ CESSOU', 'INFORMA QUE O FATO JÁ CESSOU']]),
    BLOCO.recorrente(),
    BLOCO.solicitacao()
  ], {
    icone: 'fa-solid fa-people-arrows',
    cor: '#c2410c',
    palavrasChave: ['vias de fato', 'empurrao', 'tapa', 'briga', 'discussao', 'agressao', 'puxao'],
    natureza: NAT.viasFato
  })
];
})();