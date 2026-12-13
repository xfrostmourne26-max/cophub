
window.COPYCOM_CATEGORIAS = [

  /* ---------- EXEMPLO (pode apagar) ---------- */
  {
    id: 'exemplo-acidente',
    nome: 'Exemplo — Acidente de trânsito',
    descricao: 'Categoria de demonstração com todos os tipos de campo.',
    palavrasChave: ['acidente', 'colisão', 'batida', 'trânsito', 'atropelamento', 'capotamento'],
    separador: ' ',
    campos: [
      {
        id: 'tipo', tipo: 'lista', rotulo: 'Tipo do acidente', obrigatorio: true, grupo: 'Fato',
        opcoes: [
          { valor: 'colisao',      rotulo: 'Colisão entre veículos', texto: 'Solicitante informa colisão entre veículos.' },
          { valor: 'atropelamento', rotulo: 'Atropelamento',         texto: 'Solicitante informa atropelamento.' },
          { valor: 'capotamento',  rotulo: 'Capotamento',            texto: 'Solicitante informa capotamento de veículo.' },
          { valor: 'queda-moto',   rotulo: 'Queda de motocicleta',   texto: 'Solicitante informa queda de motocicleta.' }
        ]
      },
      { id: 'local', tipo: 'texto', rotulo: 'Local / referência', obrigatorio: true, placeholder: 'Ex.: Av. Sete de Setembro com Rua XV', texto: 'Local: {valor}.' },
      {
        id: 'veiculos', tipo: 'multi', rotulo: 'Veículos envolvidos',
        opcoes: ['Carro', 'Moto', 'Caminhão', 'Ônibus', 'Bicicleta'],
        texto: 'Veículos envolvidos: {valor}.'
      },

      { id: 'vitimas', tipo: 'numero', rotulo: 'Pessoas feridas', min: 0, max: 99, grupo: 'Vítimas',
        texto: 'Há {valor} {valor|pessoa ferida|pessoas feridas} no local.',
        textoZero: 'Sem feridos informados.' },
      {
        id: 'gravidade', tipo: 'radio', rotulo: 'Estado das vítimas', mostrarSe: { campo: 'vitimas', maiorQue: 0 },
        opcoes: [
          { valor: 'leve',  rotulo: 'Ferimentos leves',  texto: 'Vítimas conscientes, com ferimentos leves.' },
          { valor: 'grave', rotulo: 'Ferimentos graves', texto: 'Vítimas com ferimentos graves.' },
          { valor: 'inconsciente', rotulo: 'Inconsciente', texto: 'Vítima inconsciente.' }
        ]
      },
      { id: 'samu', tipo: 'checkbox', rotulo: 'SAMU / Bombeiros acionados', mostrarSe: { campo: 'vitimas', maiorQue: 0 },
        texto: 'Apoio médico acionado.', textoNao: 'Apoio médico ainda não acionado.' },

      { id: 'interditada', tipo: 'checkbox', rotulo: 'Via interditada', grupo: 'Situação', texto: 'Via interditada.' },
      { id: 'hora', tipo: 'hora', rotulo: 'Horário do fato', texto: 'Fato ocorrido por volta das {valor}.' },
      { id: 'obs', tipo: 'area', rotulo: 'Observações', texto: 'Obs.: {valor}' }
    ],
    /* Ordem do texto: o que não estiver aqui vai depois, por prioridade */
    ordem: ['tipo', 'local', 'veiculos', 'vitimas', 'gravidade', 'samu', 'interditada', 'hora', 'obs']
  },

  /* ---------- Exemplo de categoria "só orientação" (não atendemos, só orienta e transfere) ---------- */
  {
    id: 'acidente-transito-orientacao',
    nome: 'Acidente de Trânsito (orientar e transferir)',
    descricao: 'Não é atendimento nosso — oriente o solicitante e transfira a ligação.',
    palavrasChave: ['acidente de transito', 'acidente transito', 'batida', 'colisao', 'capotamento', 'atropelamento'],
    orientacao: 'Oriente e transfira para o "96190".',
    campos: []
  },

  {
    id: 'perturbacao-sossego',
    nome: 'Perturbação Do Sossego',
    descricao: 'Crimes contra a PAZ',
    palavrasChave: 
    [
      'sossego',
      'perturbação',
      'barulho',
      'som',
      'gritaria',
      'drogas',
      'briga',
      'discussão',
      'motor',
      'automotivo',
      'carro'
    ],
    separador: ' ',
    campos: [
      {
        id: 'perturbacao', tipo: 'multi', rotulo: 'Tipo de perturbação',
        opcoes: ['Som Alto', 'Gritaria', 'Motocicleta', 'Automovel', 'Briga', 'Drogas'],
        texto: 'Solicitante informa perturbação do sossego por conta de {valor}.'
      },

      {
        id: 'representacao', tipo: 'lista', rotulo: 'Representção',
        opcoes: [
          { valor: 'representar', rotulo: 'Quer Representar', texto: 'Relata que ira representar.' },
          { valor: 'anonimo', rotulo: 'Anonimato', texto: 'Pede anonimato.' },
        ]
      },
      
      { id: 'obs', tipo: 'area', rotulo: 'Observações', texto: 'Obs.: {valor}' }
    ],
    /* Ordem do texto: o que não estiver aqui vai depois, por prioridade */
    ordem: ['perturbacao', 'representacao']
  }

];
