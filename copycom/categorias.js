/* ==========================================================================
   COPYCOM — CATEGORIAS (é aqui que você adiciona/edita tudo)
   --------------------------------------------------------------------------
   Para criar uma nova categoria, copie um bloco { ... } da lista abaixo, cole
   no fim (antes do "];") e mude os textos. Não precisa mexer em mais nada.
   Para remover o exemplo, apague o bloco "exemplo-acidente".

   CATEGORIA
     id             identificador único, sem espaços (ex.: 'furto')
     nome           nome mostrado na busca e no topo
     descricao      (opcional) frase curta mostrada abaixo do nome
     palavrasChave  (opcional) outras palavras que levam a esta categoria
     campos         lista de campos (veja abaixo)
     ordem          (opcional) ids dos campos na ordem em que o texto sai.
                    Campos que ficarem de fora vão depois, na ordem de "prioridade"
     separador      (opcional) o que fica entre os trechos. Padrão ' ' (espaço).
                    Use '\n' para um trecho por linha
     prefixo        (opcional) texto fixo no começo (aceita {campo})
     sufixo         (opcional) texto fixo no fim   (aceita {campo})

   CAMPO (cada campo gera UM trecho do texto)
     id             único dentro da categoria
     tipo           'texto' | 'area' | 'numero' | 'lista' | 'radio' | 'checkbox'
                    | 'multi' | 'data' | 'hora'
     rotulo         pergunta mostrada na tela
     ajuda          (opcional) dica pequena abaixo do rótulo
     obrigatorio    (opcional) true -> avisa quando estiver vazio
     padrao         (opcional) valor já preenchido
     prioridade     (opcional) número; menor sai primeiro (padrão: posição na lista)
     grupo          (opcional) título de seção; campos seguidos com o mesmo grupo ficam juntos
     mostrarSe      (opcional) só mostra o campo se a condição for verdadeira:
                      { campo:'tipo', igual:'colisao' }         (ou igual:['a','b'])
                      { campo:'tipo', diferente:'outro' }
                      { campo:'vitimas', maiorQue:0 }
                      { campo:'obs', preenchido:true }
     texto          modelo do trecho. Veja "MODELOS" abaixo
     placeholder    (opcional) texto de exemplo dentro do campo (texto/area/numero)
     min, max, passo  (opcional) só para 'numero'
     textoZero      (opcional, 'numero') modelo usado quando o valor é 0
     textoNao       (opcional, 'checkbox') trecho usado quando NÃO marcado
     opcoes         ('lista', 'radio', 'multi') lista de opções:
                      'Sim'                                       (só o rótulo)
                      { valor:'colisao', rotulo:'Colisão', texto:'Trecho desta opção' }

   MODELOS (os textos entre aspas)
     {valor}                 o que a pessoa preencheu/escolheu neste campo
     {outro_id}              o valor de outro campo
     {valor|singular|plural} escolhe pela quantidade: '{valor} {valor|pessoa|pessoas}'
     Campo vazio ou escondido não gera nada. Em 'lista'/'radio' o texto da opção
     tem prioridade sobre o "texto" do campo. Em 'multi' os trechos das opções
     marcadas são unidos assim: "a, b e c" e entram em {valor}.
   ========================================================================== */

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
  }

];
