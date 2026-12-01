// Perguntas do Diagnóstico de Governança (Polímata).
// Este arquivo contém só o texto das perguntas. Cálculo, pesos e análise
// ficam no servidor da Polímata.
window.DIAG = {
  escala: [
    { v: "0", t: "Não" },
    { v: "1", t: "Em parte, de modo informal" },
    { v: "2", t: "Sim, mas com falhas ou exceções" },
    { v: "3", t: "Sim, de forma estruturada e regular" },
    { v: "ns", t: "Não sei" },
  ],
  dimensoes: [
    { id: "estrategia", nome: "Estratégia e direção", perguntas: [
      { id: "E1", t: "A empresa tem objetivos definidos e escritos para os próximos anos?" },
      { id: "E2", t: "Existe um plano com ações, responsáveis e prazos para atingir esses objetivos?" },
      { id: "E3", t: "As metas são comunicadas à equipe e acompanhadas por indicadores?" },
    ]},
    { id: "socios", nome: "Sócios e decisão", perguntas: [
      { id: "S1", na: "Há um único sócio", t: "Os sócios têm um acordo escrito sobre direitos, deveres e saída da sociedade?" },
      { id: "S2", t: "As decisões estratégicas ficam registradas (atas, e-mails formais ou similares)?" },
      { id: "S3", t: "Os sócios ou a direção se reúnem periodicamente, com pauta, para acompanhar o negócio?" },
      { id: "S4", t: "Já se discutiu como a empresa continuaria se um sócio ou dirigente-chave se afastasse?" },
    ]},
    { id: "patrimonio", nome: "Separação patrimonial", perguntas: [
      { id: "P1", t: "As finanças dos sócios e as da empresa ficam em contas separadas?" },
      { id: "P2", t: "A remuneração dos sócios (pró-labore e lucros) segue uma regra definida?" },
      { id: "P3", na: "Não há esse tipo de operação", t: "Operações entre a empresa e sócios ou familiares (empréstimos, aluguéis) são formalizadas?" },
      { id: "P4", t: "Todos os recebimentos de clientes entram em contas da própria empresa?" },
    ]},
    { id: "caixa", nome: "Caixa e capital de giro", perguntas: [
      { id: "C1", t: "Até quanto tempo à frente a empresa enxerga o próprio caixa?",
        opcoes: [
          { v: "0", t: "Não fazemos projeção" },
          { v: "1", t: "Até 30 dias" },
          { v: "2", t: "De 30 a 90 dias" },
          { v: "3", t: "Mais de 90 dias" },
          { v: "ns", t: "Não sei" },
        ] },
      { id: "C2", t: "As contas bancárias são conferidas com o sistema ou os controles com regularidade?" },
      { id: "C3", t: "Os recebimentos em atraso são acompanhados e cobrados com uma rotina definida?" },
      { id: "C4", t: "A empresa sabe de quanto caixa mínimo precisa para operar e mantém essa reserva?" },
      { id: "C5", na: "A empresa não tem empréstimos", t: "Empréstimos e financiamentos (saldo, juros e vencimentos) estão reunidos em um só lugar?" },
    ]},
    { id: "resultado", nome: "Resultado e planejamento", perguntas: [
      { id: "R1", t: "A contabilidade é fechada todos os meses?" },
      { id: "R2", t: "Os sócios recebem mensalmente um relatório de resultado que entendem?" },
      { id: "R3", t: "A empresa tem um orçamento anual e o compara com o realizado?" },
      { id: "R4", t: "A empresa conhece a margem de cada produto, serviço ou projeto?" },
      { id: "R5", t: "O preço de venda é calculado a partir dos custos conhecidos?" },
    ]},
    { id: "processos", nome: "Processos e controles", perguntas: [
      { id: "PR1", t: "Os principais processos estão descritos e são conhecidos pela equipe?" },
      { id: "PR2", t: "Existem limites de valor definidos para aprovar compras e pagamentos?" },
      { id: "PR3", t: "As etapas de comprar, aprovar e pagar ficam com pessoas diferentes?" },
      { id: "PR4", na: "A empresa não tem estoques nem ativos relevantes", t: "Os estoques e ativos são conferidos periodicamente?" },
    ]},
    { id: "riscos", nome: "Riscos e conformidade", perguntas: [
      { id: "RC1", t: "A empresa já listou os principais riscos que podem afetar o negócio, com um responsável por cada um?" },
      { id: "RC2", t: "A situação fiscal (certidões, parcelamentos, obrigações) é acompanhada regularmente?" },
      { id: "RC3", na: "A empresa não contrata prestadores PJ", t: "Os contratos com prestadores de serviço (PJ) passam por revisão de um especialista?" },
      { id: "RC4", t: "A empresa tem regras de conduta escritas e um canal para relatos?" },
    ]},
    { id: "pessoas", nome: "Pessoas e estrutura", perguntas: [
      { id: "PE1", t: "Cada função tem responsabilidades definidas?" },
      { id: "PE2", t: "Outras pessoas, além do dono, conseguem conduzir a operação por algumas semanas?" },
      { id: "PE3", t: "Nos últimos dois anos, a empresa ouviu os colaboradores de forma estruturada (pesquisa de clima)?" },
    ]},
    { id: "tecnologia", nome: "Tecnologia e dados", perguntas: [
      { id: "T1", t: "As informações da empresa ficam em um sistema de gestão, e não espalhadas em planilhas?" },
      { id: "T2", t: "Cada pessoa acessa só o que precisa para sua função, e existe cópia de segurança dos dados?" },
      { id: "T3", t: "A empresa sabe quais dados pessoais trata e com qual finalidade (LGPD)?" },
    ]},
  ],
};
