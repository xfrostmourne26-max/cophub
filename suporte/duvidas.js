/* ==========================================================================
   SUPORTE — DÚVIDAS MAIS FREQUENTES (é aqui que você adiciona/edita tudo)
   Quando um operador avisar uma dúvida nova no Teams, copie um bloco { ... } e cole no fim da lista.
     categoria      (opcional) título do grupo na lista; mantenha juntas as do mesmo grupo
     pergunta       título que aparece na lista
     plataformas    (opcional) ['servicePoint'] ou ['rhConnecta'] (só quando o colaborador precisar mesmo)
     resposta       texto (use \n para quebrar linha)
     palavrasChave  (opcional) outras palavras que levam a esta dúvida na busca
     imagens        (opcional) [{ src: '/suporte/img/passo1.png', legenda: 'Passo 1' }] (ou URL https)
     links          (opcional) [{ texto: 'Vídeo', href: 'https://...' }]
     link           (opcional) { texto: 'Abrir o Copycom', href: '/copycom/' }
   ========================================================================== */
/* Plataformas administrativas da Indra: de propósito NÃO ficam na página inicial (shared/links.js).
   Só aparecem dentro das dúvidas que realmente precisam delas: use plataformas: ['servicePoint'] ou ['rhConnecta']. */
window.COPHUB_PLATAFORMAS = {
  servicePoint: { nome: 'SERVICE POINT', desc: 'Chamados de TI, acessos, VPN e suporte técnico.', href: 'https://indraistiprovisioning-dwp.onbmc.com/dwp/app/' },
  rhConnecta: { nome: 'RHConnecta', desc: 'Atendimento e solicitações de Recursos Humanos.', href: 'https://rhconecta.indrabrasil.com.br/login' }
};

window.COPHUB_DUVIDAS = [
  // ---------- Senhas e acessos ----------
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Esqueci minha senha do login da Indra.',
    resposta: '1. Na página de login da Indra, clique em "Esqueci minha senha" e siga os passos.\n2. Se travar em alguma etapa, peça ajuda a um colega ou ao seu supervisor.\nNão precisa abrir chamado para isso. Nunca envie sua senha para ninguém.',
    palavrasChave: ['senha', 'indra', 'indraweb', 'adp', 'login', 'redefinir', 'trocar', 'bloqueado'],
    links: [{ texto: 'Abrir o login da Indra', href: 'https://login.indraweb.net/logon/LogonPoint/tmindex.html' }]
  },
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Esqueci minha senha do e-mail da Indra.',
    resposta: '1. Na tela de login do e-mail ou da Indra, use a opção "Esqueci minha senha" e siga os passos.\n2. Se precisar, peça ajuda a um colega ou ao seu supervisor.\nNão precisa abrir chamado para isso. Nunca envie sua senha para ninguém.',
    palavrasChave: ['senha', 'email', 'e-mail', 'outlook', 'teams', 'indra', 'minsait', 'redefinir'],
    links: [{ texto: 'Abrir o login da Indra', href: 'https://login.indraweb.net/logon/LogonPoint/tmindex.html' }]
  },
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Esqueci minha senha do pm-civil.',
    resposta: '1. Avise o seu supervisor.\n2. Abra um chamado no Service Point pedindo a redefinição da senha do pm-civil, informando seu nome completo e matrícula.\nNa página de Suporte, o botão do Service Point fica logo abaixo desta resposta.',
    palavrasChave: ['senha', 'pm-civil', 'pmcivil', 'pm civil', 'computador', 'windows', 'redefinir', 'bloqueado'],
    plataformas: ['servicePoint']
  },
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Esqueci minha senha do SADE / SISCOP.',
    resposta: '1. Avise o seu supervisor.\n2. Abra um chamado no Service Point pedindo a redefinição, informando se é SADE ou SISCOP, seu nome completo e matrícula.\nNa página de Suporte, o botão do Service Point fica logo abaixo desta resposta.',
    palavrasChave: ['senha', 'sade', 'siscop', 'siscopweb', 'redefinir', 'bloqueado', 'acesso'],
    plataformas: ['servicePoint']
  },
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Esqueci minha senha do PABX.',
    resposta: '1. Avise o seu supervisor, principalmente se você estiver em horário de atendimento.\n2. Abra um chamado no Service Point pedindo a redefinição da senha do PABX, informando seu nome completo e matrícula.\nNa página de Suporte, o botão do Service Point fica logo abaixo desta resposta.',
    palavrasChave: ['senha', 'pabx', 'telefone', 'ligacao', 'callcenter', 'redefinir', 'bloqueado'],
    plataformas: ['servicePoint']
  },
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Esqueci minha senha do SANA.',
    resposta: 'Peça à coordenação para redefinir. Você receberá uma senha provisória e pode trocá-la no botão "Trocar senha" do SANA.',
    palavrasChave: ['senha', 'sana', 'redefinir', 'provisoria'],
    link: { texto: 'Abrir o SANA', href: '/sana/' }
  },
  {
    categoria: 'Senhas e acessos',
    pergunta: 'Não consigo acessar a VPN ou um sistema da Indra.',
    resposta: '1. Confira sua internet e se a senha da Indra não venceu (teste o login da Indra).\n2. Se o problema continuar, abra um chamado no Service Point com o nome do sistema e um print da mensagem de erro.',
    palavrasChave: ['vpn', 'acesso', 'negado', 'sistema', 'permissao', 'erro', 'bloqueado'],
    plataformas: ['servicePoint']
  },

  // ---------- Pagamento e benefícios ----------
  {
    categoria: 'Pagamento e benefícios',
    pergunta: 'Meu Vale-Alimentação veio errado.',
    resposta: '1. Confira o valor e a data do crédito, e se houve faltas ou afastamento no período.\n2. Abra uma solicitação no RHConnecta informando o mês, o valor recebido e o valor que você esperava.',
    palavrasChave: ['va', 'vale', 'alimentacao', 'refeicao', 'vr', 'beneficio', 'valor', 'nao caiu'],
    plataformas: ['rhConnecta']
  },
  {
    categoria: 'Pagamento e benefícios',
    pergunta: 'Meu Vale-Transporte veio errado.',
    resposta: '1. Confira o valor, os dias de escala do período e se seu endereço está atualizado.\n2. Abra uma solicitação no RHConnecta informando o mês, o valor recebido e o valor que você esperava.',
    palavrasChave: ['vt', 'vale', 'transporte', 'onibus', 'passagem', 'beneficio', 'valor', 'nao caiu'],
    plataformas: ['rhConnecta']
  },
  {
    categoria: 'Pagamento e benefícios',
    pergunta: 'Meu salário ou holerite veio com valor errado.',
    resposta: '1. Compare o holerite com o seu ponto (horas, faltas, adicional noturno e descontos).\n2. Se a diferença continuar, abra uma solicitação no RHConnecta informando o mês e o item que está errado.',
    palavrasChave: ['salario', 'holerite', 'contracheque', 'pagamento', 'desconto', 'hora extra', 'adicional'],
    plataformas: ['rhConnecta']
  },
  {
    categoria: 'Pagamento e benefícios',
    pergunta: 'Tenho dúvidas sobre plano de saúde ou odontológico.',
    resposta: 'Inclusão, exclusão de dependentes, carteirinha e outras dúvidas do plano são assuntos do RH: abra uma solicitação no RHConnecta.',
    palavrasChave: ['plano', 'saude', 'odontologico', 'convenio', 'dependente', 'carteirinha'],
    plataformas: ['rhConnecta']
  },

  // ---------- Ponto, férias e documentos ----------
  {
    categoria: 'Ponto, férias e documentos',
    pergunta: 'Esqueci de bater o ponto ou o registro está errado no ADP.',
    resposta: '1. Avise o seu supervisor no mesmo dia, informando a data e o horário correto.\n2. Siga a orientação dele para o ajuste.\n3. Se o erro já afetou o pagamento, abra uma solicitação no RHConnecta.',
    palavrasChave: ['ponto', 'adp', 'batida', 'marcacao', 'ajuste', 'atraso'],
    links: [{ texto: 'Abrir o ADP', href: 'https://apps.indraweb.net/prelogon.jsp?app=RECNOADP' }],
    plataformas: ['rhConnecta']
  },
  {
    categoria: 'Ponto, férias e documentos',
    pergunta: 'Como entrego um atestado médico?',
    resposta: '1. Avise o seu supervisor o quanto antes.\n2. Envie o atestado pelo RHConnecta, dentro do prazo da empresa, e guarde o original.',
    palavrasChave: ['atestado', 'medico', 'falta', 'afastamento', 'licenca', 'doente'],
    plataformas: ['rhConnecta']
  },
  {
    categoria: 'Ponto, férias e documentos',
    pergunta: 'Como peço férias?',
    resposta: 'Registre o período desejado na plataforma de Intenção de Férias e alinhe com o seu supervisor. Para saldo, recibo ou pagamento de férias, use o RHConnecta.',
    palavrasChave: ['ferias', 'descanso', 'periodo', 'saldo', 'intencao'],
    links: [{ texto: 'Abrir a Intenção de Férias', href: 'https://leave-flow-planner.lovable.app' }],
    plataformas: ['rhConnecta']
  },
  {
    categoria: 'Ponto, férias e documentos',
    pergunta: 'Preciso atualizar meus dados ou pedir um documento ao RH.',
    resposta: 'Mudança de endereço, telefone ou conta para pagamento, declaração de vínculo e informe de rendimentos são pedidos pelo RHConnecta.',
    palavrasChave: ['endereco', 'telefone', 'dados', 'cadastro', 'banco', 'declaracao', 'informe de rendimentos', 'documento'],
    plataformas: ['rhConnecta']
  },

  // ---------- Equipamentos e sistemas ----------
  {
    categoria: 'Equipamentos e sistemas',
    pergunta: 'O computador, o headset ou a internet não funciona.',
    resposta: '1. Confira os cabos e reinicie o computador.\n2. Avise o seu supervisor e veja se os colegas estão com o mesmo problema.\n3. Se for equipamento ou acesso da Indra e não resolver no local, abra um chamado no Service Point.',
    palavrasChave: ['computador', 'headset', 'fone', 'microfone', 'internet', 'rede', 'travando', 'equipamento'],
    plataformas: ['servicePoint']
  },
  {
    categoria: 'Equipamentos e sistemas',
    pergunta: 'O SADE, o SISCOP ou o PABX está fora do ar.',
    resposta: '1. Atualize a página (F5) e confirme com um colega se o sistema caiu para todos.\n2. Avise o seu supervisor imediatamente e siga o procedimento de contingência orientado por ele.',
    palavrasChave: ['fora do ar', 'caiu', 'lento', 'sade', 'siscop', 'pabx', 'ligacao', 'nao abre']
  },

  // ---------- COPHUB e Capi ----------
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Apareceram duas capivaras no navegador. Como resolvo?',
    resposta: 'A versão antiga (.zip) continua instalada junto com a da Chrome Web Store.\n1. Abra chrome://extensions.\n2. Procure os itens do Capi (ou capi-delta).\n3. Na versão antiga, clique em "Remover". Ela costuma não ter o link para a loja em "Detalhes"; a nova tem.\n4. Recarregue as abas abertas (F5).\nDepois disso, a pasta e o .zip antigos podem ser apagados.',
    palavrasChave: ['duas capi', 'duplicada', 'dois icones', 'versao antiga', 'remover', 'capivara']
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Como instalo o Capi (a capivara)?',
    resposta: 'Clique no botão "Instalar o Capi 🦫" no topo do COPHUB e, na Chrome Web Store, em "Usar no Chrome".\nSe você usava a versão antiga (.zip), remova-a em chrome://extensions para não ficar com duas.\nO Chrome atualiza o Capi sozinho; clicar no botão do site antecipa a checagem.',
    palavrasChave: ['extensao', 'capivara', 'instalar', 'baixar', 'atualizar', 'loja']
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Como colar o texto do Copycom direto no SADE?',
    resposta: 'Com o Capi instalado e a aba do SADE (ou do SISCOP) aberta, gere o texto no Copycom e clique em "Colar direto no SADE". O Capi leva você até a aba do sistema e cola o texto junto com os dados de identificação, localização e referência.\nSe não houver aba do SADE/SISCOP aberta, nada é colado e aparece um aviso na tela.',
    palavrasChave: ['colar', 'sade', 'siscop', 'descricao', 'copiar']
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'O Capi diz que não achou a aba do SADE / SISCOP. E agora?',
    resposta: 'Abra o SADE (ou o SISCOP) em uma aba do mesmo navegador e deixe a tela de registro carregada. Se ainda assim não achar, abra o "Painel de vínculos" do Capi (clique com o botão direito no ícone da extensão) e escolha em "Sistema desta página" qual é o sistema.\nConfira também em chrome://extensions > Capi > Detalhes se o "Acesso ao site" está em "Em todos os sites".',
    palavrasChave: ['aba', 'nao acha', 'vincular', 'campos', 'permissao', 'acesso ao site']
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Não encontrei a categoria que preciso no Copycom.',
    resposta: 'A busca do Copycom procura pelo nome da categoria e também por qualquer opção dentro delas. Tente palavras mais curtas (ex.: "colisão", "furto"). Se realmente não existir, peça pelo botão "Pedir Suporte" ou "Tenho uma IDEIA" do menu para ela ser cadastrada.',
    palavrasChave: ['categoria', 'natureza', 'buscar', 'procurar', 'falta']
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Preciso de login para usar o SANA?',
    resposta: 'Não para ler: qualquer pessoa consulta naturezas, tópicos e alinhamentos gerais. Só é preciso entrar com a conta do SANA para criar, editar ou excluir conteúdo (cargo Supervisor ou superior).',
    palavrasChave: ['sana', 'login', 'entrar', 'conta', 'senha', 'cadastrar', 'alinhamento'],
    link: { texto: 'Abrir o SANA', href: '/sana/' }
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Como mudo entre o tema claro e o escuro?',
    resposta: 'Use o botão de sol/lua no canto superior direito. A escolha vale para todas as páginas do COPHUB e para o painel do Capi.',
    palavrasChave: ['tema', 'escuro', 'claro', 'noturno', 'cor']
  },
  {
    categoria: 'COPHUB e Capi',
    pergunta: 'Como sugiro uma melhoria ou aviso um erro?',
    resposta: 'Abra o menu do COPHUB (botão de quadradinhos no topo, à esquerda) e use "Tenho uma IDEIA" ou "Pedir Suporte": o seu Teams abre direto no chat com o responsável, com a mensagem já iniciada.',
    palavrasChave: ['ideia', 'sugestao', 'erro', 'bug', 'problema', 'melhoria']
  }
];
