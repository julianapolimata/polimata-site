// Perguntas do Autodiagnóstico de Governança (Polímata).
// Só o texto. Pesos, exigibilidade por perfil, cálculo e análise ficam no
// servidor da Polímata.
window.DIAG = {
  perfil: [
    { id: "propriedade", t: "Como é composto o quadro societário?", opcoes: [
      { v: "A1", t: "Sócio único." },
      { v: "A2", t: "Sociedade com dois ou mais sócios, sem vínculo familiar entre eles." },
      { v: "A3", t: "Empresa familiar: o capital pertence, total ou majoritariamente, a membros de uma mesma família." },
    ]},
    { id: "fase", t: "Como é a gestão do negócio?", opcoes: [
      { v: "B1", t: "Centralizada: os sócios conduzem a gestão diretamente, e poucas áreas (ou nenhuma) têm gestor próprio." },
      { v: "B2", t: "Compartilhada: as principais áreas têm gestores próprios, que se reportam diretamente aos sócios." },
      { v: "B3", t: "Profissionalizada: a empresa tem diretoria e gestores nas diversas áreas ou unidades, e os sócios se dedicam principalmente à estratégia." },
    ]},
    { id: "familia", t: "Qual é a participação da família na empresa?", opcoes: [
      { v: "C1", t: "Apenas a geração fundadora participa da sociedade e da gestão." },
      { v: "C2", t: "A segunda geração já participa da sociedade ou da gestão." },
      { v: "C3", t: "A terceira geração (ou seguintes) já participa, ou há ramos familiares com interesses distintos." },
    ]},
  ],
  dimensoes: [
    { id: "D0", nome: "Direcionamento Estratégico", sub: "Propósito, plano estratégico e os indicadores usados para acompanhar o rumo da empresa.", perguntas: [
      { id: "D0.1", t: "Propósito e valores da empresa", o: [
        "Nunca foram definidos.",
        "São conhecidos pelos sócios, mas não estão formalizados.",
        "Estão formalizados, mas têm pouca presença no dia a dia.",
        "Estão formalizados e são comunicados à equipe.",
        "Orientaram decisões relevantes nos últimos 12 meses." ] },
      { id: "D0.2", t: "Planejamento estratégico", o: [
        "Não há metas definidas; a empresa reage ao mercado.",
        "Há metas, mas são conhecidas apenas pelos sócios.",
        "Há metas anuais, concentradas no faturamento.",
        "Há plano com metas, responsáveis e orçamento.",
        "O plano é acompanhado com indicadores e revisado quando o cenário muda." ] },
      { id: "D0.3", t: "Relatórios gerenciais e indicadores", o: [
        "As decisões se baseiam no saldo bancário e na percepção dos sócios.",
        "Os relatórios são elaborados esporadicamente, sob demanda.",
        "Há DRE mensal, mas é entregue com atraso ou não é discutida.",
        "DRE gerencial, fluxo de caixa e indicadores são produzidos mensalmente, no prazo.",
        "Os indicadores são discutidos em reunião periódica e geram plano de ação." ] },
    ]},
    { id: "D1", nome: "Sócios e Propriedade", sub: "Regras da sociedade e separação entre o patrimônio dos sócios e o da empresa.", perguntas: [
      { id: "D1.1", t: "Contrato social", o: [
        "Está desatualizado, não reflete a composição societária e não trata de regras de decisão entre sócios.",
        "Está atualizado, mas segue um modelo padrão, sem regras específicas.",
        "Foi revisado, mas não trata de regras de decisão entre sócios.",
        "Reflete a realidade e define poderes de administração e quóruns.",
        "É revisado periodicamente com assessoria e está alinhado ao acordo de sócios." ] },
      { id: "D1.2", t: "Acordo de sócios", nota: "Prática esperada para empresas com mais de um sócio.", o: [
        "Não existe.",
        "As regras foram combinadas verbalmente.",
        "Está em elaboração ou abrange apenas parte dos temas.",
        "Está assinado e trata de entrada, saída, sucessão e conflitos.",
        "Está assinado, é conhecido por todos os sócios e é revisado periodicamente." ] },
      { id: "D1.3", t: "Patrimônio dos sócios × patrimônio da empresa", o: [
        "As contas pessoais e as da empresa se misturam.",
        "As contas são separadas, mas a empresa paga despesas pessoais com frequência.",
        "Há separação, mas as retiradas dos sócios não seguem critérios definidos.",
        "Há pró-labore definido e distribuição de lucros formalizada.",
        "Há política de remuneração e distribuição aprovada pelos sócios e cumprida mesmo em períodos de resultado menor." ] },
    ]},
    { id: "D2", nome: "Instâncias de Decisão", sub: "Onde e como as decisões estratégicas são tomadas, registradas e acompanhadas.", perguntas: [
      { id: "D2.1", t: "Onde as decisões estratégicas são tomadas", o: [
        "As decisões são tomadas por um único sócio, no dia a dia.",
        "Os sócios discutem informalmente, à medida que os temas surgem.",
        "Há reuniões periódicas, mas sem pauta nem ata.",
        "Há reuniões periódicas com pauta, ata e acompanhamento das decisões.",
        "Há calendário anual, material enviado com antecedência e acompanhamento formal das pendências." ] },
      { id: "D2.2", t: "Conselho consultivo ou de administração", nota: "Prática esperada quando a gestão é compartilhada ou profissionalizada.", o: [
        "Não há conselho nem apoio externo.",
        "Os sócios consultam mentores ou pessoas de confiança, de forma informal.",
        "Existe um conselho, formado apenas por sócios ou familiares.",
        "Há conselho consultivo com ao menos um membro externo e reuniões regulares.",
        "O conselho tem membro independente, regimento e avaliação periódica." ] },
      { id: "D2.3", t: "Avaliação da gestão", nota: "Prática esperada quando a gestão é compartilhada ou profissionalizada.", o: [
        "Ninguém avalia formalmente o desempenho da gestão.",
        "A avaliação ocorre apenas quando surgem problemas.",
        "Os resultados são revistos, mas sem critérios definidos.",
        "Sócios ou conselho avaliam a diretoria anualmente, com base em metas.",
        "A diretoria e o conselho (ou a reunião de sócios) são avaliados, e o resultado gera plano de desenvolvimento." ] },
    ]},
    { id: "D3", nome: "Diretoria e Gestão", sub: "Papéis, alçadas de aprovação e metas de quem conduz a empresa.", perguntas: [
      { id: "D3.1", t: "Papéis e responsabilidades", o: [
        "As funções não são claras; as pessoas executam atividades diversas.",
        "As funções são conhecidas, mas não estão formalmente descritas.",
        "Há organograma, mas ele não corresponde à estrutura atual.",
        "O organograma e as responsabilidades estão formalizados e atualizados.",
        "Cada área tem responsável, atribuições formalizadas e indicadores próprios." ] },
      { id: "D3.2", t: "Alçadas de aprovação", ajuda: "Quem pode aprovar compras, pagamentos, contratações e descontos, e até que valor.", o: [
        "Não há regra: cada pessoa compra, contrata ou paga conforme a necessidade.",
        "Todas as aprovações dependem dos sócios, o que torna a operação morosa.",
        "Há limites acordados verbalmente, sem formalização.",
        "Há matriz de alçadas formalizada, por tipo de operação e valor.",
        "A matriz está parametrizada no sistema e é revisada periodicamente." ] },
      { id: "D3.3", t: "Metas e desempenho dos gestores", o: [
        "Os gestores não têm metas definidas.",
        "As metas são informais e mudam com frequência.",
        "Há metas, mas sem acompanhamento sistemático.",
        "Há metas acompanhadas e avaliação anual de desempenho.",
        "Metas, avaliação e remuneração variável estão vinculadas ao plano estratégico." ] },
    ]},
    { id: "D8", nome: "Processos e Controles Internos", sub: "Como as atividades são feitas e conferidas para evitar erros, perdas e desvios.", perguntas: [
      { id: "D8.1", t: "Processos documentados", o: [
        "Os processos não estão descritos; cada pessoa executa à sua maneira.",
        "Os processos são conhecidos apenas por quem os executa.",
        "Alguns processos estão descritos, mas desatualizados ou incompletos.",
        "Os processos principais estão descritos e são seguidos.",
        "Os processos são revisados periodicamente, e as mudanças são comunicadas às equipes, com treinamento." ] },
      { id: "D8.2", t: "Controles nas áreas críticas", ajuda: "Compras, pagamentos, folha de pagamento, estoques e obrigações fiscais.", o: [
        "Não há controles definidos; a empresa depende da confiança nas pessoas.",
        "Há conferências pontuais, sem periodicidade definida.",
        "Há controles em algumas áreas, mas sem registro de execução.",
        "As áreas críticas têm controles com responsável, frequência e evidência.",
        "Os controles estão ligados aos riscos de cada processo (matriz de riscos e controles) e são revistos a cada mudança." ] },
      { id: "D4.2", t: "Controles financeiros", o: [
        "A mesma pessoa compra, aprova, paga e concilia.",
        "Os sócios conferem tudo pessoalmente, sem rotina definida.",
        "Há alguma separação de funções, mas a conciliação bancária não é mensal.",
        "Há segregação de funções e conciliação bancária mensal documentada.",
        "Os controles-chave estão documentados, com evidência de execução e revisão periódica." ] },
      { id: "D4.4", t: "Tecnologia e dados pessoais", o: [
        "As informações ficam em planilhas e e-mails, sem cópia de segurança.",
        "Há sistema de gestão, mas os acessos são compartilhados e não existe rotina de cópia de segurança.",
        "Há sistema, cópia de segurança e acessos individuais, mas os acessos não são revisados periodicamente.",
        "Os acessos seguem a função de cada pessoa, a cópia de segurança é testada e a empresa sabe quais dados pessoais trata (LGPD).",
        "Acessos e cópias de segurança são revisados periodicamente e há um responsável por privacidade e segurança da informação." ] },
    ]},
    { id: "D4", nome: "Riscos e Integridade", sub: "Conhecimento dos riscos do negócio, regras de conduta, canal de denúncias, conflitos de interesse e gestão de fornecedores.", perguntas: [
      { id: "D4.1", t: "Gestão de riscos", o: [
        "Os riscos nunca foram discutidos de forma estruturada.",
        "Os sócios conhecem os riscos, mas nada está registrado.",
        "Os principais riscos foram mapeados uma única vez, sem atualização.",
        "Há mapa de riscos com responsáveis e planos de resposta.",
        "O mapa é revisado periodicamente e reportado aos sócios ou ao conselho." ] },
      { id: "D5.1", t: "Código de conduta", o: [
        "Não existe.",
        "As regras de conduta são transmitidas verbalmente.",
        "Existe um documento, mas a equipe não o conhece.",
        "Existe, foi comunicado e todos assinaram termo de ciência.",
        "É reforçado com treinamentos e aplicado igualmente a todos, inclusive aos sócios." ] },
      { id: "D5.2", t: "Canal de denúncias", o: [
        "Não há canal; os problemas chegam por meios informais, quando chegam.",
        "Os sócios são acessíveis e se colocam à disposição.",
        "Existe um e-mail ou caixa de sugestões, sem garantia de sigilo.",
        "Há canal com sigilo e anonimato, e os relatos são registrados.",
        "Os relatos são apurados no prazo, por quem não tem conflito, e os resultados são reportados aos sócios." ] },
      { id: "D5.3", t: "Conflitos de interesse", ajuda: "Negócios com empresas de sócios ou parentes, contratação de familiares, fornecedores ligados a gestores.", o: [
        "Ocorrem sem qualquer regra.",
        "Acontecem e são conhecidos, mas o tema não é discutido.",
        "São tratados caso a caso, sem política formalizada.",
        "Há política formalizada para transações com partes relacionadas.",
        "As transações são aprovadas por quem não tem conflito e ficam registradas." ] },
      { id: "D5.4", t: "Gestão de fornecedores", ajuda: "Como os fornecedores e prestadores de serviço são escolhidos e acompanhados.", o: [
        "São escolhidos por indicação ou preço, sem verificação prévia.",
        "Há cotação de preços, mas não há verificação sobre o fornecedor.",
        "Os principais fornecedores passam por checagem cadastral (CNPJ, situação fiscal), sem rotina definida.",
        "Há critérios de seleção e verificação de idoneidade, e os contratos têm cláusulas de conduta e anticorrupção.",
        "Os fornecedores críticos são reavaliados periodicamente (entrega, riscos e conformidade), e o resultado orienta renovações." ] },
    ]},
    { id: "D7", nome: "Finanças e Caixa", sub: "Confiabilidade dos números, visibilidade do caixa, destino dos recursos, margem e orçamento.", perguntas: [
      { id: "D4.3", t: "Confiabilidade dos números", o: [
        "A contabilidade atende basicamente às obrigações fiscais.",
        "A contabilidade está em dia, mas os sócios não confiam plenamente nos números.",
        "Os balancetes são conciliados e revisados todo mês com a contabilidade.",
        "Há revisão independente periódica das demonstrações.",
        "Há auditoria independente anual e monitoramento interno dos controles." ] },
      { id: "D7.1", t: "Visibilidade do caixa", o: [
        "Não há projeção; acompanha-se apenas o saldo do dia.",
        "O caixa é projetado para poucos dias, em momentos de aperto.",
        "Há fluxo de caixa projetado para o mês, atualizado sem periodicidade definida.",
        "Há fluxo de caixa projetado para 90 dias ou mais, atualizado semanalmente.",
        "A projeção orienta decisões (investimentos, prazos, captação) e há reserva mínima definida." ] },
      { id: "D7.5", t: "Destino dos recursos", ajuda: "Como são aplicados os recursos que entram na empresa.", o: [
        "Não há clareza: os recursos entram e saem sem registro de destino.",
        "As saídas relevantes (folha, fornecedores) são conhecidas, mas as demais não são acompanhadas.",
        "As saídas são registradas, mas sem separar por natureza.",
        "As saídas são classificadas e conferidas todo mês, e os sócios sabem quanto foi destinado a operação, impostos, dívidas, investimentos e retiradas.",
        "O destino dos recursos é comparado com o orçado e orienta decisões de corte, investimento e distribuição aos sócios." ] },
      { id: "D7.2", t: "Recebimentos e inadimplência", o: [
        "Não há controle claro dos clientes inadimplentes.",
        "A cobrança ocorre apenas quando o caixa fica apertado.",
        "Os atrasos são controlados, mas sem rotina de cobrança.",
        "Há rotina de cobrança e acompanhamento semanal dos atrasos.",
        "Há política de crédito e cobrança, com prazo médio e inadimplência acompanhados por indicador." ] },
      { id: "D7.3", t: "Margem e formação de preço", o: [
        "O preço segue o mercado; a margem não é conhecida.",
        "Há uma estimativa da margem geral, mas não por produto, serviço ou projeto.",
        "O custo direto é calculado, mas as despesas indiretas não entram no preço.",
        "O preço parte de custos completos e a margem é conhecida por produto, serviço ou projeto.",
        "A margem é acompanhada todo mês e orienta o que vender, a que preço e para quem." ] },
      { id: "D7.4", t: "Orçamento e dívidas", o: [
        "Não há orçamento nem visão consolidada das dívidas.",
        "As dívidas são conhecidas, mas não há orçamento.",
        "Há orçamento anual, mas ele não é comparado com o realizado.",
        "O orçamento é comparado todo mês com o realizado, e as dívidas estão consolidadas com juros e vencimentos.",
        "Desvios do orçamento geram planos de ação, e a estrutura de dívidas é revista periodicamente com os sócios." ] },
    ]},
    { id: "D6", nome: "Família Empresária", sub: "Regras para familiares na empresa, sucessão e acordos da família.", familiar: true, perguntas: [
      { id: "D6.1", t: "Familiares trabalhando na empresa", o: [
        "Familiares podem ingressar em qualquer função, sem critérios definidos.",
        "Há um entendimento informal sobre o ingresso de familiares.",
        "Há critérios, mas são aplicados com exceções.",
        "Há regras formalizadas de ingresso, qualificação e remuneração de familiares.",
        "As regras são aplicadas sem exceção e os familiares são avaliados como os demais." ] },
      { id: "D6.2", t: "Sucessão", o: [
        "O assunto nunca foi tratado.",
        "O tema é discutido, mas não há plano.",
        "Há um sucessor presumido, sem preparação estruturada.",
        "Há plano de sucessão na gestão e na propriedade, com prazos.",
        "O plano está em execução, com preparação dos sucessores e revisão periódica." ] },
      { id: "D6.3", t: "Fórum e acordos da família", nota: "Prática esperada a partir da segunda geração.", o: [
        "Assuntos de família e de empresa se misturam.",
        "A família discute a empresa apenas em ocasiões pontuais.",
        "Há reuniões familiares, sem regras.",
        "Há protocolo familiar ou reunião de família com pauta e regras.",
        "Há conselho de família atuante e protocolo revisado periodicamente." ] },
    ]},
  ],
};
