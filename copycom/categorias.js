
window.COPYCOM_CATEGORIAS = [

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
    descricao: 'Crime contra a Paz',
    palavrasChave: 
    [
      'sossego',
      'perturbação',
      'barulho',
      'som',
      'gritaria',
      'faladeira',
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
        id: 'perturbacao', tipo: 'multi', rotulo: 'TIPO', obrigatorio: true,
        opcoes: [
          'SOM ALTO', 
          'GRITARIA', 
          'ALGAZARRA', 
          'FALADEIRA', 
          'FOGOS', 
          'BOMBINHA', 
          'MOTOCICLETA', 
          'AUTOMOVEL', 
          'BRIGAS', 
          'DROGAS', 
          'LATIDOS', 
          'CULTO RELIGIOSO', 
          'MAQUINARIO', 
          'MANIFESTACAO', 
          'PEGAÇÃO',
          {
            valor: 'EXAUSTOR',
            rotulo: 'EXAUSTOR',
            palavrasChave: ['exaustor'],
            orientacao: 'Não geramos ocorrências de perturbação do sossego por conta de exaustor, acione a PREFEITURA "0156" ou a CIVIL "0197".'
          }
        ],
        texto: 'SOLICITANTE DENUNCIA PERTURBAÇÃO DO SOSSEGO POR CONTA DE {valor}'
      },

      {
        id: 'tipo-local', tipo: 'lista', rotulo: 'OQUE', obrigatorio: true,
        opcoes: [
          { valor: 'casa', rotulo: 'CASA', texto: 'NA RESIDENCIA.' },
          { valor: 'estab', rotulo: 'ESTABELECIMENTO', texto: 'NO ESTABELECIMENTO' },
          { valor: 'igreja', rotulo: 'IGREJA', texto: 'NA IGREJA' },
          { valor: 'rua', rotulo: 'RUA', texto: 'NA RUA' }
        ]
      },

      {
        id: 'localizado', tipo: 'lista', rotulo: 'ONDE', obrigatorio: true,
        opcoes: [
          { valor: 'prox', rotulo: 'PROXIMO', texto: 'PROXIMO' },
          { valor: 'frente', rotulo: 'EM FRENTE ', texto: 'EM FRENTE' },
          { valor: 'lado', rotulo: 'AO LADO', texto: 'AO LADO' },
          { valor: 'fundos', rotulo: 'NOS FUNDOS', texto: 'NOS FUNDOS' },
          { valor: 'esquina', rotulo: 'DE ESQUINA', texto: 'DE ESQUINA' },
          { valor: 'rua-atras', rotulo: 'NA RUA DE TRAZ', texto: 'NA RUA DE TRÁZ' }
        ]
      },

      /* CAMPO CONDICIONAL: só aparece quando "local" = ESTABELECIMENTO PROXIMO */
      {
        id: 'estab-nome', tipo: 'texto', rotulo: 'NOME DO ESTABELECIMENTO',
        placeholder: 'Ex.: Bar do Zé',
        mostrarSe: { campo: 'tipo-local', igual: ['estab', 'igreja'] },
        texto: 'DE NOME {valor}'
      },

      {
        id: 'contato', tipo: 'radio', rotulo: 'TENTOU CONTATO?',
        opcoes: [
          'TENTOU CONTATO', 'TENTOU CONTATO E SOFREU AMEAÇA',
        ],
        pontoAntes: true,
        texto: '{valor}'
      },

      {
        id: 'recorrente', tipo: 'radio', rotulo: 'É RECORRENTE?',
        opcoes: ['INFORMA SER RECORRENTE'],
        pontoAntes: true,
        texto: '{valor}'
      },

      {
        id: 'sofrimento', tipo: 'multi', rotulo: 'SOFRIMENTO',
        opcoes: [
          'FILHOS PEQUENOS', 
          'FILHOS AUTISTAS',
          'PARENTES IDOSOS',
          'FAMILIAR IDOSO',
          'FAMILIAR AUTISTA',
          'FAMILIAR DOENTE',
          'FAMILIAR GESTANTE',
          'DESCANÇO PÓS TRABALHO', 
          'DESCANÇO PARA IR TRABALHAR', 
          'RECUPERAÇÃO DE DOENÇA',
          'RECUPERAÇÃO DE CIRURGIA',
          'SER AUTISTA', 
          'SER ESPECIAL', 
          'SER GESTANTE'
        ],
        pontoAntes: true,
        texto: 'RELATA SOFRIMENTO POR CONTA DE {valor}'
      },

      {
        id: 'representacao', tipo: 'lista', rotulo: 'REPRESENTAÇÃO',
        pontoAntes: true,
        opcoes: [
          { valor: 'REPRESENTAR', rotulo: 'QUER REPRESENTAR', texto: 'RELATA QUE IRA REPRESENTAR E AGUARDA NO LOCAL' },
          { valor: 'ANONIMO', rotulo: 'ANONIMATO', texto: 'PEDE ANONIMATO E ORIENTAÇÃO DA POLICIA' }
        ]
      },
    ],
    /* Ordem do texto: o que não estiver aqui vai depois, por prioridade */
    ordem: ['perturbacao', 'tipo-local', 'localizado', 'estab-nome', 'contato', 'recorrente', 'sofrimento', 'representacao']
  },
  
    {
      id: 'violencia-domestica',
      nome: 'Violencia Domestica',
      descricao: 'Crime contra a Familia',
      palavrasChave: 
      [
        'violencia',
        'domestica',
        'agressao',
        'lesao',
        'ameaca',
        'psicologico'
      ],
      separador: ' ',
      campos: [
        
        {
          id: 'vitima', tipo: 'lista', rotulo: 'VITIMA', obrigatorio: true,
          opcoes: [
            { valor: 'SOLICITANTE', rotulo: 'SOLICITANTE', texto: 'SOLICITANTE INFORMA SOFRER VIOLENCIA DOMESTICA' },
            { valor: 'VIZINHO', rotulo: 'VIZINHO', texto: 'SOLICITANTE INFORMA QUE SEU VIZINHO ESTÁ SOFRENDO VIOLENCIA DOMESTICA' },
            { valor: 'VIZINHA', rotulo: 'VIZINHA', texto: 'SOLICITANTE INFORMA QUE SUA VIZINHA ESTÁ SOFRENDO VIOLENCIA DOMESTICA' }
          ],
          texto: 'SOLICITANTE INFORMA VIOLENCIA DOMESTICA POR CONTA DE {valor}'
        },

        {
          id: 'tipo', tipo: 'multi', rotulo: 'TIPO', obrigatorio: true,
          opcoes: [
            'AMEAÇAS', 
            'AGRESSOES'
          ],
          texto: 'POR CONTA DE {valor}'
        },

        {
          id: 'quem', tipo: 'lista', rotulo: 'QUEM', obrigatorio: true,
          opcoes: [
            { valor: 'marido', rotulo: 'MARIDO', texto: 'SEU MARIDO' },
            { valor: 'filho', rotulo: 'FILHO', texto: 'SEU FILHO' }
          ],
          texto: 'POR PARTE DE {valor}'
        },

        {
          id: 'recorrente', tipo: 'radio', rotulo: 'É RECORRENTE?',
          opcoes: ['INFORMA SER RECORRENTE'],
          pontoAntes: true,
          texto: '{valor}'
        },

        {
          id: 'solicitacao', tipo: 'lista', rotulo: 'SOLICITAÇÃO',
          pontoAntes: true,
          opcoes: [
            { valor: 'representar', rotulo: 'Quer Representar', texto: 'RELATA QUE IRA REPRESENTAR E AGUARDA NO LOCAL' },
            { valor: 'anonimo', rotulo: 'Anonimato', texto: 'PEDE ANONIMATO E ORIENTAÇÃO DA POLICIA' }
          ]
        },
      ],
      /* Ordem do texto: o que não estiver aqui vai depois, por prioridade */
      ordem: ['vitima', 'tipo', 'quem', 'recorrente', 'solicitacao']
    }

  ];

