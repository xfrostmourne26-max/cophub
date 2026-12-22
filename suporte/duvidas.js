/* ==========================================================================
   SUPORTE — DÚVIDAS MAIS FREQUENTES (é aqui que você adiciona/edita tudo)
   Quando um operador avisar uma dúvida nova no Teams, copie um bloco { ... } e cole no fim da lista.
     pergunta       título que aparece na lista
     resposta       texto (use \n para quebrar linha)
     palavrasChave  (opcional) outras palavras que levam a esta dúvida na busca
     imagens        (opcional) [{ src: '/suporte/img/passo1.png', legenda: 'Passo 1' }] (ou URL https)
     links          (opcional) [{ texto: 'Vídeo', href: 'https://...' }]
     link           (opcional) { texto: 'Abrir o Copycom', href: '/copycom/' }
   ========================================================================== */
window.COPHUB_DUVIDAS = [
  {
    pergunta: 'Como instalo o Capi (a capivara)?',
    resposta: 'Clique no botão "Baixar o Capi 🦫" no topo de qualquer página do COPHUB e baixe o .zip.\nDescompacte, abra chrome://extensions (ou edge://extensions), ligue o "Modo do desenvolvedor", clique em "Carregar sem compactação" e escolha a pasta descompactada.\nDepois recarregue as páginas do COPHUB (F5): o botão passa a mostrar a versão instalada.',
    palavrasChave: ['extensao', 'capivara', 'instalar', 'baixar', 'zip']
  },
  {
    pergunta: 'Como colar o texto do Copycom direto no SADE?',
    resposta: 'Com o Capi instalado e a aba do SADE (ou do SISCOP) aberta, gere o texto no Copycom e clique em "Colar direto no SADE". O Capi leva você até a aba do sistema e cola o texto junto com os dados de identificação, localização e referência.\nSe não houver aba do SADE/SISCOP aberta, nada é colado e aparece um aviso na tela.',
    palavrasChave: ['colar', 'sade', 'siscop', 'descricao', 'copiar']
  },
  {
    pergunta: 'O Capi diz que não achou a aba do SADE / SISCOP. E agora?',
    resposta: 'Abra o SADE (ou o SISCOP) em uma aba do mesmo navegador e deixe a tela de registro carregada. Se ainda assim não achar, abra o "Painel de vínculos" do Capi (clique com o botão direito no ícone da extensão) e escolha em "Sistema desta página" qual é o sistema.\nConfira também em chrome://extensions > Capi > Detalhes se o "Acesso ao site" está em "Em todos os sites".',
    palavrasChave: ['aba', 'nao acha', 'vincular', 'campos', 'permissao', 'acesso ao site']
  },
  {
    pergunta: 'Não encontrei a categoria que preciso no Copycom.',
    resposta: 'A busca do Copycom procura pelo nome da categoria e também por qualquer opção dentro delas. Tente palavras mais curtas (ex.: "colisão", "furto"). Se realmente não existir, peça pelo botão "Pedir Suporte" ou "Tenho uma IDEIA" do menu para ela ser cadastrada.',
    palavrasChave: ['categoria', 'natureza', 'buscar', 'procurar', 'falta']
  },
  {
    pergunta: 'Preciso de login para usar o SANA?',
    resposta: 'Não para ler: qualquer pessoa consulta naturezas, tópicos e alinhamentos gerais. Só é preciso entrar com a conta do SANA para criar, editar ou excluir conteúdo (cargo Supervisor ou superior).',
    palavrasChave: ['sana', 'login', 'entrar', 'conta', 'senha', 'cadastrar', 'alinhamento'],
    link: { texto: 'Abrir o SANA', href: '/sana/' }
  },
  {
    pergunta: 'Como mudo entre o tema claro e o escuro?',
    resposta: 'Use o botão de sol/lua no canto superior direito. A escolha vale para todas as páginas do COPHUB e para o painel do Capi.',
    palavrasChave: ['tema', 'escuro', 'claro', 'noturno', 'cor']
  },
  {
    pergunta: 'Como sugiro uma melhoria ou aviso um erro?',
    resposta: 'Abra o menu do COPHUB (botão de quadradinhos no topo, à esquerda) e use "Tenho uma IDEIA" ou "Pedir Suporte": o seu Teams abre direto no chat com o responsável, com a mensagem já iniciada.',
    palavrasChave: ['ideia', 'sugestao', 'erro', 'bug', 'problema', 'melhoria']
  }
];
