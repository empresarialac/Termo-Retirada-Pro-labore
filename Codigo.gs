/* =====================================================================
   RECEBIMENTO DOS TERMOS — RETIRADA DE PRÓ-LABORE
   Empresarial Assessoria Contábil

   Cole este arquivo no Apps Script de uma planilha Google
   (Extensões → Apps Script) e implante como "App da Web":
     - Executar como: Eu
     - Quem pode acessar: Qualquer pessoa
   A cada termo recebido:
     1. grava o PDF na pasta do Drive;
     2. registra uma linha na planilha de controle;
     3. envia o e-mail com o PDF anexo ao escritório (e, opcionalmente, ao cliente).
   ===================================================================== */

var CONFIG = {
  EMAIL_DESTINO: 'contato@empresarialsc.com.br',
  COPIA_INTERNA: '',                 // ex.: 'fiscal@empresarialsc.com.br' (vazio = sem cópia)
  ENVIAR_COPIA_CLIENTE: true,        // envia a via do termo ao responsável e à empresa
  NOME_PASTA_DRIVE: 'Termos Pró-labore',
  NOME_ABA: 'Termos',
  NOME_REMETENTE: 'Empresarial Assessoria Contábil'
};

var CABECALHO = [
  'Nº', 'Recebido em', 'Protocolo', 'Data/hora formalização', 'Razão social', 'CNPJ',
  'E-mail empresa', 'Responsável', 'CPF responsável', 'Cargo', 'E-mail responsável',
  'Decisão', 'Competência início', 'Motivo (opção 3)', 'Código verificação', 'Versão conteúdo', 'Status e-mail', 'Link PDF', 'Navegador'
];

/* ---------- Recebimento ---------- */
function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    trava.waitLock(30000);
    var d = JSON.parse(e.postData.contents);
    validar_(d);

    var aba = obterAba_();
    var existente = localizarProtocolo_(aba, d.protocolo);
    if (existente) return resposta_({ ok: true, duplicado: true, protocolo: d.protocolo });

    var pdf = Utilities.newBlob(Utilities.base64Decode(d.pdfBase64), 'application/pdf', d.nomeArquivo);
    var arquivo = obterPasta_().createFile(pdf);

    var statusEmail = enviarEmails_(d, pdf);

    aba.appendRow([
      aba.getLastRow(), new Date(), d.protocolo, d.dataHoraTexto, d.empresa.razaoSocial, d.empresa.cnpj,
      d.empresa.email, d.responsavel.nome, d.responsavel.cpf, d.responsavel.cargo, d.responsavel.email,
      d.decisao.rotulo + ' — ' + d.decisao.titulo, d.decisao.competenciaInicio || '', d.decisao.motivo || '',
      d.codigoVerificacao, d.versaoConteudo, statusEmail, arquivo.getUrl(), d.navegador
    ]);

    return resposta_({ ok: true, protocolo: d.protocolo, email: statusEmail });
  } catch (err) {
    console.error(err);
    return resposta_({ ok: false, erro: String(err && err.message || err) });
  } finally {
    try { trava.releaseLock(); } catch (e2) {}
  }
}

function doGet() {
  return resposta_({ ok: true, servico: 'Termo Pró-labore — recebimento ativo' });
}

/* ---------- E-mail ---------- */
function enviarEmails_(d, pdf) {
  var assunto = 'Termo Pró-labore – ' + d.empresa.razaoSocial + ' – ' + d.empresa.cnpj + ' – ' + d.protocolo;
  var corpo =
    'Prezados,\n\n' +
    'Foi formalizado o Termo de Ciência e Decisão sobre a Retirada de Pró-labore pelos Sócios.\n\n' +
    'Empresa:\n' + d.empresa.razaoSocial + '\n\n' +
    'CNPJ:\n' + d.empresa.cnpj + '\n\n' +
    'Responsável:\n' + d.responsavel.nome + ' (' + d.responsavel.cargo + ')\n\n' +
    'Decisão:\n' + d.decisao.rotulo + ' — ' + d.decisao.titulo +
    (d.decisao.competenciaInicio ? '\nCompetência de início: ' + d.decisao.competenciaInicio : '') +
    (d.decisao.motivo ? '\nMotivo informado: ' + d.decisao.motivo : '') + '\n\n' +
    'Protocolo:\n' + d.protocolo + '\n\n' +
    'Data e hora:\n' + d.dataHoraTexto + '\n\n' +
    'Código de verificação:\n' + d.codigoVerificacao + '\n\n' +
    'O Termo de Ciência e Decisão segue anexado em PDF.\n\n' +
    'Empresarial Assessoria Contábil';

  var status = [];
  try {
    var opc = { attachments: [pdf], name: CONFIG.NOME_REMETENTE };
    if (CONFIG.COPIA_INTERNA) opc.cc = CONFIG.COPIA_INTERNA;
    MailApp.sendEmail(CONFIG.EMAIL_DESTINO, assunto, corpo, opc);
    status.push('Escritório: enviado');
  } catch (e) { status.push('Escritório: FALHA (' + e.message + ')'); }

  if (CONFIG.ENVIAR_COPIA_CLIENTE) {
    try {
      var dest = [d.responsavel.email, d.empresa.email].filter(function (v, i, a) { return v && a.indexOf(v) === i; }).join(',');
      MailApp.sendEmail(dest, 'Sua via – Termo de Ciência e Decisão – Pró-labore – Protocolo ' + d.protocolo,
        'Prezado(a) ' + d.responsavel.nome + ',\n\n' +
        'Confirmamos o recebimento do Termo de Ciência e Decisão sobre a Retirada de Pró-labore da empresa ' +
        d.empresa.razaoSocial + ' (CNPJ ' + d.empresa.cnpj + ').\n\n' +
        'Protocolo: ' + d.protocolo + '\nData e hora: ' + d.dataHoraTexto + '\n\n' +
        'Segue a sua via em PDF.\n\nAtenciosamente,\nEmpresarial Assessoria Contábil',
        { attachments: [pdf], name: CONFIG.NOME_REMETENTE, replyTo: CONFIG.EMAIL_DESTINO });
      status.push('Cliente: enviado');
    } catch (e) { status.push('Cliente: FALHA (' + e.message + ')'); }
  }
  return status.join(' / ');
}

/* ---------- Apoio ---------- */
function validar_(d) {
  var obrig = ['protocolo', 'pdfBase64', 'nomeArquivo', 'codigoVerificacao'];
  obrig.forEach(function (k) { if (!d[k]) throw new Error('Campo ausente: ' + k); });
  if (!/^EMP-PROLAB-\d{4}-\d{6}$/.test(d.protocolo)) throw new Error('Protocolo em formato inválido.');
  if (!d.empresa || !d.empresa.cnpj || !d.responsavel || !d.responsavel.cpf || !d.decisao || !d.decisao.id) throw new Error('Dados incompletos.');
  if (d.pdfBase64.length > 15 * 1024 * 1024) throw new Error('Arquivo acima do limite.');
}

function obterAba_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var aba = ss.getSheetByName(CONFIG.NOME_ABA);
  if (!aba) {
    aba = ss.insertSheet(CONFIG.NOME_ABA);
    aba.appendRow(CABECALHO);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, CABECALHO.length).setFontWeight('bold').setBackground('#272F6D').setFontColor('#FFFFFF');
  }
  return aba;
}

function localizarProtocolo_(aba, protocolo) {
  var n = aba.getLastRow();
  if (n < 2) return false;
  var valores = aba.getRange(2, 3, n - 1, 1).getValues();
  for (var i = 0; i < valores.length; i++) if (valores[i][0] === protocolo) return true;
  return false;
}

function obterPasta_() {
  var it = DriveApp.getFoldersByName(CONFIG.NOME_PASTA_DRIVE);
  return it.hasNext() ? it.next() : DriveApp.createFolder(CONFIG.NOME_PASTA_DRIVE);
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Execute uma vez, pelo editor ---------- */
function prepararPlanilha() {
  obterAba_();
  obterPasta_();
  SpreadsheetApp.getActiveSpreadsheet().toast('Planilha e pasta prontas.', 'Termo Pró-labore');
}

/* Simula um envio, para testar planilha, Drive e e-mail */
function testarRecebimento() {
  var pdfTeste = Utilities.newBlob('%PDF-1.4\n%Teste\n', 'application/pdf', 'teste.pdf');
  var agora = new Date();
  var protocolo = 'EMP-PROLAB-' + agora.getFullYear() + '-999' + ('00' + Math.floor(Math.random() * 1000)).slice(-3);
  var e = { postData: { contents: JSON.stringify({
    protocolo: protocolo, dataHoraTexto: Utilities.formatDate(agora, 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss'),
    empresa: { razaoSocial: 'EMPRESA TESTE LTDA', cnpj: '00.000.000/0001-91', email: CONFIG.EMAIL_DESTINO },
    responsavel: { nome: 'Responsável Teste', cpf: '000.000.000-00', cargo: 'Sócio administrador', email: CONFIG.EMAIL_DESTINO },
    decisao: { id: 'ADOTAR', rotulo: 'OPÇÃO 1', titulo: 'ADOTAR A ORIENTAÇÃO — RETIRADA MENSAL DE PRÓ-LABORE', competenciaInicio: '01/2027' },
    codigoVerificacao: 'TEST-TEST-TEST-TEST', versaoConteudo: 'teste', navegador: 'Apps Script (teste)',
    nomeArquivo: 'Termo_ProLabore_TESTE_' + protocolo + '.pdf', pdfBase64: Utilities.base64Encode(pdfTeste.getBytes())
  }) } };
  Logger.log(doPost(e).getContent());
}
