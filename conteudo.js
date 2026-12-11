/* =====================================================================
   TERMO DE CIÊNCIA E DECISÃO — RETIRADA DE PRÓ-LABORE
   Empresarial Assessoria Contábil

   ESTE É O ÚNICO ARQUIVO DE MANUTENÇÃO DO DIA A DIA.
   O formulário e o PDF leem os textos daqui. Alterou um texto aqui,
   ele muda nos dois lugares.

   Regras para editar:
   - Mantenha as aspas simples ' ' em volta de cada texto.
   - Se o texto tiver apóstrofo, use \' (ex.: 'd\'água').
   - Não apague vírgulas entre os itens das listas.
   - Ao mudar redação relevante, suba o "versaoConteudo": ele é impresso
     no PDF e gravado na planilha, provando qual texto o cliente leu.
   ===================================================================== */

window.CONTEUDO = {

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO TÉCNICA
     ------------------------------------------------------------------ */
  CONFIG: {
    // true = modo demonstração: gera o PDF, mas NÃO envia ao escritório.
    MODO_DEMO: false,

    // URL do Apps Script implantado como "App da Web" (termina em /exec).
    ENDPOINT: 'https://script.google.com/macros/s/AKfycbxpNED6-DQbe8V-G5a0bZL_-3sbl4n-5zjzsHhxfABVv088-fYDwoGyO9YoFjB83Imj/exec',

    // Prefixo do protocolo. Formato final: EMP-PROLAB-2026-DDDNNN
    prefixoProtocolo: 'EMP-PROLAB',

    // Tempo máximo de espera pelo envio (milissegundos).
    timeoutEnvio: 20000
  },

  versaoConteudo: '2026.12-v2',

  escritorio: {
    nome: 'EMPRESARIAL ASSESSORIA CONTÁBIL',
    endereco: 'R. dos Guajajaras, 40, sala 605 — Centro, Belo Horizonte/MG',
    email: 'contato@empresarialsc.com.br'
  },

  documento: {
    titulo: 'TERMO DE CIÊNCIA E DECISÃO DO CLIENTE',
    subtitulo: 'Retirada de Pró-labore pelos Sócios',
    referencia: 'Orientação fundamentada na Solução de Consulta COSIT nº 120/2016'
  },

  /* Valores de referência (atualize a cada ano) */
  referencias: {
    salarioMinimo: 'R$ 1.621,00',
    salarioMinimoNorma: 'Decreto nº 12.797/2025, vigente desde 01/01/2026',
    limiteLucrosMensal: 'R$ 50.000,00'
  },

  /* ------------------------------------------------------------------
     ETAPA "ENTENDA A ORIENTAÇÃO"
     ------------------------------------------------------------------ */
  orientacao: {
    titulo: 'ENTENDA A ORIENTAÇÃO RECEBIDA',
    introducao: [
      'A Empresarial Assessoria Contábil encaminhou à sua empresa orientação sobre a forma correta de remunerar os sócios, com fundamento na Solução de Consulta COSIT nº 120/2016 da Receita Federal do Brasil e na legislação previdenciária.',
      'Este termo tem a finalidade de registrar que a orientação foi recebida e compreendida, e de formalizar a decisão da empresa sobre a retirada de pró-labore pelos seus sócios.'
    ],

    perguntas: [
      {
        pergunta: '1. O sócio que trabalha na empresa deve ter pró-labore?',
        resposta: [
          'Sim. Pela legislação previdenciária, o sócio que presta serviços à sociedade ou nela exerce atividade de administração e recebe remuneração por esse trabalho é segurado obrigatório da Previdência Social, na categoria de contribuinte individual (Lei nº 8.212/1991, art. 12, V, "f").',
          'Por isso, ao menos parte do que é pago a ele deve ter natureza de pró-labore — a remuneração do sócio pelo trabalho realizado.'
        ]
      },
      {
        pergunta: '2. É possível remunerar o sócio que trabalha apenas com distribuição de lucros?',
        resposta: [
          'Não, segundo o entendimento da Receita Federal. Na Solução de Consulta COSIT nº 120/2016, reafirmado na Solução de Consulta COSIT nº 228/2023, a Receita concluiu que é obrigatória a discriminação entre a parcela paga a título de lucro e a parcela paga pelo trabalho do sócio.',
          'As soluções de consulta da COSIT vinculam a fiscalização da Receita Federal. Na prática, é esse o critério aplicado em uma auditoria.'
        ]
      },
      {
        pergunta: '3. Qual a diferença entre pró-labore e distribuição de lucros?',
        resposta: [
          'PRÓ-LABORE: é a remuneração pelo trabalho do sócio. Sobre ele incide a contribuição previdenciária do sócio (11%, retida pela empresa — Lei nº 10.666/2003, art. 4º) e a contribuição da empresa (20% — Lei nº 8.212/1991, art. 22, III; nas optantes pelo Simples Nacional, a contribuição patronal segue as regras do regime). Também incide Imposto de Renda Retido na Fonte, conforme a tabela progressiva. Recomenda-se valor não inferior ao salário mínimo vigente (R$ 1.621,00 em 2026).',
          'DISTRIBUIÇÃO DE LUCROS: é o retorno sobre o capital investido. Não sofre contribuição previdenciária e, em regra, é isenta de Imposto de Renda (Lei nº 9.249/1995, art. 10; LC nº 123/2006, art. 14), desde que exista lucro apurado e a escrituração contábil esteja regular.',
          'ATENÇÃO — a partir de 2026 (Lei nº 15.270/2025): os lucros pagos por uma mesma empresa a um mesmo sócio pessoa física acima de R$ 50.000,00 no mês sofrem retenção de 10% de Imposto de Renda na fonte sobre o valor total pago no mês, além da tributação mínima anual para rendas elevadas.'
        ]
      },
      {
        pergunta: '4. Quais são os riscos da ausência de pró-labore?',
        resposta: [
          'Em uma fiscalização, se ficar constatado que o sócio trabalha na empresa e recebe apenas distribuição de lucros, a Receita Federal pode tratar os valores recebidos como remuneração pelo trabalho e exigir a contribuição previdenciária (da empresa e do sócio) sobre o total pago, com juros e multa.'
        ]
      }
    ],

    riscosTitulo: 'PRINCIPAIS RISCOS EM CASO DE FISCALIZAÇÃO',
    riscos: [
      'Requalificação dos valores pagos ao sócio como remuneração pelo trabalho, com cobrança das contribuições previdenciárias da empresa e do sócio sobre o total.',
      'Multa de ofício de 75%, agravável ou qualificável nas hipóteses legais, e juros pela taxa Selic (Lei nº 8.212/1991, art. 35-A; Lei nº 9.430/1996, arts. 44 e 61).',
      'Possíveis reflexos no Imposto de Renda sobre os valores requalificados como rendimento do trabalho.',
      'Alcance da cobrança, em regra, sobre os últimos 5 (cinco) anos (Código Tributário Nacional, arts. 150, § 4º, e 173).',
      'Responsabilidade pessoal dos administradores por obrigações tributárias resultantes de atos praticados com infração de lei (Código Tributário Nacional, art. 135, III).',
      'Prejuízo previdenciário ao próprio sócio, que deixa de ter contribuições registradas para benefícios e aposentadoria.'
    ],

    recomendacoesTitulo: 'O QUE O ESCRITÓRIO RECOMENDA',
    recomendacoes: [
      'Garantir que todos os sócios que atuam na operação ou na administração tenham retirada mensal de pró-labore formalizada.',
      'Manter a escrituração contábil em dia, para comprovar a apuração do lucro e a separação correta entre pró-labore e distribuição de lucros.',
      'Informar ao escritório, todos os meses, os valores efetivamente pagos a cada sócio e a natureza de cada pagamento.'
    ],

    alertaTitulo: 'IMPORTANTE',
    alerta: 'A decisão sobre a remuneração dos sócios cabe à empresa e aos seus administradores. Este termo registra que a Empresarial Assessoria Contábil prestou previamente a orientação técnica e que a empresa tomou conhecimento dela antes de decidir.',

    checkboxEtapa: 'Declaro que li a orientação, os riscos e as recomendações apresentados nesta etapa.'
  },

  /* ------------------------------------------------------------------
     BASE LEGAL (quadro da etapa de orientação e seção do PDF)
     ------------------------------------------------------------------ */
  baseLegal: {
    titulo: 'BASE LEGAL E ENTENDIMENTOS DA RECEITA FEDERAL',
    itens: [
      { norma: 'Lei nº 8.212/1991, art. 12, V, "f"', descricao: 'O sócio que recebe remuneração decorrente de seu trabalho na empresa é segurado obrigatório da Previdência Social, como contribuinte individual.' },
      { norma: 'Lei nº 8.212/1991, arts. 21, 22, III, e 28, III e § 3º', descricao: 'Contribuição do segurado e da empresa sobre a remuneração do contribuinte individual; salário de contribuição e seu limite mínimo.' },
      { norma: 'Lei nº 10.666/2003, art. 4º', descricao: 'Obriga a empresa a reter e recolher a contribuição do contribuinte individual que lhe presta serviços.' },
      { norma: 'Decreto nº 3.048/1999 (Regulamento da Previdência Social), art. 9º, V, e art. 201, § 5º', descricao: 'Enquadramento do sócio como contribuinte individual e discriminação entre o lucro distribuído e a remuneração pelo trabalho.' },
      { norma: 'Instrução Normativa RFB nº 2.110/2022', descricao: 'Normas gerais de tributação previdenciária (substituiu a IN RFB nº 971/2009, citada na Solução de Consulta COSIT nº 120/2016).' },
      { norma: 'Solução de Consulta COSIT nº 120/2016', descricao: 'O sócio que presta serviços à sociedade é segurado obrigatório como contribuinte individual, sendo obrigatória a discriminação entre a parcela de lucro e a parcela paga pelo trabalho.' },
      { norma: 'Solução de Consulta COSIT nº 228/2023', descricao: 'Reafirma que cabe à sociedade discriminar a parcela de distribuição de lucros e a parcela de remuneração pelo trabalho do sócio de serviços.' },
      { norma: 'Lei nº 9.249/1995, art. 10, e LC nº 123/2006, art. 14', descricao: 'Tratamento dos lucros e dividendos distribuídos aos sócios, inclusive nas empresas do Simples Nacional.' },
      { norma: 'Lei nº 15.270/2025', descricao: 'Retenção de 10% de Imposto de Renda na fonte sobre lucros acima de R$ 50 mil no mês, pagos por uma mesma empresa a uma mesma pessoa física, a partir de 2026; tributação mínima anual para rendas elevadas.' },
      { norma: 'Lei nº 8.212/1991, art. 35-A, e Lei nº 9.430/1996, arts. 44 e 61', descricao: 'Multa de ofício e juros de mora aplicáveis em caso de lançamento pela fiscalização.' },
      { norma: 'Código Tributário Nacional, arts. 135, III, 150, § 4º, e 173', descricao: 'Responsabilidade pessoal dos administradores e prazo de 5 anos para o lançamento tributário.' },
      { norma: 'Código Civil, arts. 1.177 e 1.179', descricao: 'Responsabilidade do profissional contábil perante o cliente e obrigatoriedade da escrituração contábil.' }
    ]
  },

  /* ------------------------------------------------------------------
     TERMO DE CIÊNCIA
     ------------------------------------------------------------------ */
  ciencia: {
    titulo: 'TERMO DE CIÊNCIA',
    itens: [
      {
        texto: 'Declaro que recebi da Empresarial Assessoria Contábil orientação sobre a obrigatoriedade de retirada de pró-labore pelos sócios que exercem atividade na empresa, fundamentada na Solução de Consulta COSIT nº 120/2016 e na legislação previdenciária.',
        checkbox: 'Confirmo que recebi a orientação do escritório sobre a retirada de pró-labore.'
      },
      {
        texto: 'Declaro que compreendi a diferença entre pró-labore (remuneração pelo trabalho, sujeita a INSS e Imposto de Renda) e distribuição de lucros (retorno sobre o capital, que depende de lucro apurado e de escrituração contábil regular).',
        checkbox: 'Compreendi a diferença entre pró-labore e distribuição de lucros.'
      },
      {
        texto: 'Declaro que estou ciente de que a remuneração de sócio que exerce atividade exclusivamente por distribuição de lucros pode levar à requalificação dos valores pela Receita Federal, com cobrança de contribuição previdenciária, juros e multa sobre todo o valor pago.',
        checkbox: 'Estou ciente dos riscos de autuação apresentados.'
      },
      {
        texto: 'Declaro que estou ciente de que, desde 2026, os lucros pagos a um mesmo sócio acima de R$ 50.000,00 no mês estão sujeitos à retenção de 10% de Imposto de Renda na fonte (Lei nº 15.270/2025).',
        checkbox: 'Estou ciente da nova tributação sobre lucros distribuídos.'
      },
      {
        texto: 'Declaro que estou ciente de que cabe à empresa definir o valor do pró-labore, realizar os pagamentos e informar ao escritório, todos os meses, os valores pagos a cada sócio e a natureza de cada pagamento, e de que o escritório escritura os fatos conforme os documentos e informações recebidos.',
        checkbox: 'Estou ciente das responsabilidades da empresa na prestação das informações.'
      }
    ]
  },

  /* ------------------------------------------------------------------
     FORMALIZAÇÃO DA DECISÃO
     Regras (definidas em app.js) — não altere os "id":
       ADOTAR      -> exige a competência de início do pró-labore.
       NAO_ADOTAR  -> exige confirmação adicional de assunção de riscos.
     ------------------------------------------------------------------ */
  decisao: {
    titulo: 'FORMALIZAÇÃO DA DECISÃO',
    introducao: 'Após receber a orientação do escritório, manifesto formalmente a decisão da empresa quanto à retirada de pró-labore pelos seus sócios.',
    opcoes: [
      {
        id: 'ADOTAR',
        rotulo: 'OPÇÃO 1',
        titulo: 'ADOTAR A ORIENTAÇÃO — RETIRADA MENSAL DE PRÓ-LABORE',
        texto: 'A empresa decide manter ou formalizar a retirada mensal de pró-labore para todos os sócios que exercem atividade na sociedade, a partir da competência indicada, e compromete-se a informar ao escritório os valores definidos e qualquer alteração.'
      },
      {
        id: 'SEM_ATUACAO',
        rotulo: 'OPÇÃO 2',
        titulo: 'NENHUM SÓCIO EXERCE ATIVIDADE NA EMPRESA',
        texto: 'A empresa declara que nenhum de seus sócios presta serviços ou exerce atividade operacional ou de administração na sociedade, sendo todos sócios exclusivamente de capital, e compromete-se a comunicar imediatamente ao escritório qualquer mudança nessa situação.'
      },
      {
        id: 'NAO_ADOTAR',
        rotulo: 'OPÇÃO 3',
        titulo: 'NÃO ADOTAR A ORIENTAÇÃO — ASSUNÇÃO DOS RISCOS',
        texto: 'A empresa decide não formalizar a retirada de pró-labore para o(s) sócio(s) que exerce(m) atividade na sociedade, mesmo após a orientação expressa da Empresarial Assessoria Contábil em sentido contrário, e assume integral e exclusivamente os riscos tributários, previdenciários e financeiros decorrentes dessa decisão.',
        confirmacaoExtra: 'Declaro que esta decisão contraria a orientação expressa do escritório e que a empresa e seus administradores assumem integralmente as consequências dela, inclusive eventuais autuações, multas e juros.'
      }
    ],
    avisoAdministrador: 'O sócio designado como administrador no contrato social, em regra, é considerado pela fiscalização como sócio que exerce atividade na empresa.',
    atencao: 'A opção selecionada será registrada como manifestação formal da empresa.'
  },

  /* ------------------------------------------------------------------
     DECLARAÇÃO FINAL
     ------------------------------------------------------------------ */
  declaracao: {
    titulo: 'DECLARAÇÃO DE CIÊNCIA E DECISÃO',
    abertura: 'Declaro, na qualidade de responsável pela empresa identificada neste termo, que:',
    itens: [
      'recebi da Empresarial Assessoria Contábil, de forma prévia e clara, a orientação sobre a obrigatoriedade de retirada de pró-labore pelos sócios que exercem atividade na empresa e sobre os riscos da remuneração exclusivamente por distribuição de lucros;',
      'as informações prestadas neste termo, inclusive sobre a atuação dos sócios na empresa, são verdadeiras e completas;',
      'a decisão aqui manifestada é da empresa e de seus administradores, a quem compete a gestão da sociedade e a definição da remuneração dos sócios;',
      'compete à empresa informar ao escritório, em tempo hábil, os valores efetivamente pagos aos sócios, a natureza de cada pagamento e qualquer mudança na atuação dos sócios;',
      'eventuais autuações, multas, juros ou outros encargos decorrentes de decisão contrária à orientação prestada, ou de informações omitidas, incompletas ou inverídicas fornecidas pela empresa, não poderão ser atribuídos à Empresarial Assessoria Contábil;',
      'possuo poderes ou autorização para representar a empresa nesta manifestação.'
    ],
    checkbox: 'Li e concordo com a declaração acima.'
  },

  /* ------------------------------------------------------------------
     LGPD E ASSINATURA ELETRÔNICA
     ------------------------------------------------------------------ */
  lgpd: {
    texto: 'Os dados pessoais informados neste termo (nome, CPF, e-mail, telefone e assinatura) serão tratados pela Empresarial Assessoria Contábil para o cumprimento de obrigações legais, a execução do contrato de prestação de serviços contábeis e o exercício regular de direitos (Lei nº 13.709/2018, art. 7º, II, V e VI), e armazenados com acesso restrito pelo prazo necessário a essas finalidades.',
    checkbox: 'Estou ciente do tratamento dos meus dados pessoais descrito acima.'
  },

  assinatura: {
    validade: 'Documento assinado eletronicamente pelo responsável, com registro de data, hora, protocolo e código de verificação (Lei nº 14.063/2020 e Medida Provisória nº 2.200-2/2001, art. 10, § 2º).'
  },

  /* Resumo impresso no PDF, na seção "ORIENTAÇÃO PRESTADA" */
  resumoPdf: [
    'A Empresarial Assessoria Contábil orientou previamente a empresa de que o sócio que presta serviços ou exerce atividade de administração na sociedade é segurado obrigatório da Previdência Social como contribuinte individual (Lei nº 8.212/1991, art. 12, V, "f") e de que, segundo o entendimento da Receita Federal na Solução de Consulta COSIT nº 120/2016, reafirmado na Solução de Consulta COSIT nº 228/2023, é obrigatória a discriminação entre a parcela paga a título de lucro e a parcela paga pelo trabalho, não sendo admitida a remuneração desse sócio exclusivamente por distribuição de lucros.',
    'Foram apresentados à empresa: a diferença entre pró-labore e distribuição de lucros; a incidência de contribuição previdenciária e de Imposto de Renda sobre o pró-labore; as condições para a distribuição de lucros, inclusive a retenção de 10% de Imposto de Renda sobre lucros acima de R$ 50.000,00 mensais por sócio (Lei nº 15.270/2025); e os riscos de requalificação dos valores pela fiscalização, com cobrança de contribuições, multa de ofício e juros, em regra sobre os últimos 5 anos.',
    'O escritório recomendou formalizar a retirada mensal de pró-labore para todos os sócios que atuam na empresa e manter a escrituração contábil em dia, com a separação entre pró-labore e distribuição de lucros.'
  ],

  /* Textos finais */
  sucesso: {
    titulo: 'DECISÃO FORMALIZADA COM SUCESSO',
    mensagem: 'Sua manifestação foi registrada e encaminhada para a Empresarial Assessoria Contábil.'
  }
};
