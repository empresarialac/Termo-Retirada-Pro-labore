/* =====================================================================
   Geração do PDF do Termo (jsPDF, no navegador do cliente)
   window.PdfTermo.gerar(dados) -> Promise<jsPDF>
   ===================================================================== */
(function () {
  'use strict';

  var MARINHO = [39, 47, 109], AZUL = [29, 124, 192], CINZA = [91, 96, 117];
  var TEXTO = [31, 34, 51], LINHA = [217, 220, 230], VERMELHO = [164, 38, 44];
  var FUNDO_AZUL = [232, 242, 250], FUNDO_VERMELHO = [253, 240, 240];
  var PAG_L = 210, PAG_A = 297, MARGEM = 18, LARG = PAG_L - 2 * MARGEM;
  var TOPO = 30, BASE = PAG_A - 22;

  function carregarLogo() {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          var g = c.getContext('2d');
          g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0);
          resolve({ dataUrl: c.toDataURL('image/png'), proporcao: img.naturalHeight / img.naturalWidth });
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { resolve(null); };
      img.src = 'assets/logo.png';
    });
  }

  function gerar(d) {
    var C = window.CONTEUDO;
    return carregarLogo().then(function (logo) {
      var jsPDF = window.jspdf.jsPDF;
      var doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
      doc.setProperties({
        title: C.documento.titulo + ' — ' + C.documento.subtitulo,
        subject: 'Protocolo ' + d.protocolo,
        author: C.escritorio.nome,
        creator: 'Formulário digital ' + C.escritorio.nome
      });

      var y = 0;

      /* ---------- utilidades de desenho ---------- */
      function fonte(tam, estilo, cor) {
        doc.setFont('helvetica', estilo || 'normal'); doc.setFontSize(tam); doc.setTextColor.apply(doc, cor || TEXTO);
      }
      function alturaLinha(tam) { return tam * 0.3528 * 1.35; }
      function novaPagina() { doc.addPage(); y = TOPO; }
      function garantir(h) { if (y + h > BASE) novaPagina(); }

      function paragrafo(texto, opc) {
        opc = opc || {};
        var tam = opc.tam || 9.5, x = MARGEM + (opc.recuo || 0), larg = (opc.larg || LARG) - (opc.recuo || 0);
        fonte(tam, opc.estilo, opc.cor);
        var linhas = doc.splitTextToSize(texto, larg), lh = alturaLinha(tam);
        linhas.forEach(function (l) { garantir(lh); doc.text(l, x, y + lh * 0.75); y += lh; });
        y += opc.depois === undefined ? 2 : opc.depois;
      }
      function secao(numero, titulo) {
        garantir(16);
        y += 3;
        doc.setFillColor.apply(doc, MARINHO); doc.rect(MARGEM, y, 1.6, 6, 'F');
        fonte(10.5, 'bold', MARINHO);
        doc.text(numero + '. ' + titulo, MARGEM + 4, y + 4.6);
        y += 8;
        doc.setDrawColor.apply(doc, LINHA); doc.setLineWidth(0.2); doc.line(MARGEM, y, MARGEM + LARG, y);
        y += 3;
      }
      function campos(pares) {
        var colL = LARG / 2;
        for (var i = 0; i < pares.length; i += 2) {
          var alt = 0;
          [pares[i], pares[i + 1]].forEach(function (p, k) {
            if (!p) return;
            var linhas = doc.splitTextToSize(p[1] || '—', colL - 4);
            alt = Math.max(alt, 4 + linhas.length * alturaLinha(9.5));
          });
          garantir(alt + 1);
          [pares[i], pares[i + 1]].forEach(function (p, k) {
            if (!p) return;
            var x = MARGEM + k * colL;
            fonte(7.5, 'normal', CINZA); doc.text(p[0].toUpperCase(), x, y + 2.5);
            fonte(9.5, 'bold', TEXTO);
            doc.text(doc.splitTextToSize(p[1] || '—', colL - 4), x, y + 6.6);
          });
          y += alt + 1.5;
        }
      }
      function caixaMarcada(x, yy) {
        doc.setDrawColor.apply(doc, MARINHO); doc.setLineWidth(0.35);
        doc.rect(x, yy, 3.4, 3.4);
        doc.setLineWidth(0.6);
        doc.line(x + 0.7, yy + 1.8, x + 1.4, yy + 2.6); doc.line(x + 1.4, yy + 2.6, x + 2.8, yy + 0.8);
      }
      function itemMarcado(texto) {
        fonte(9.5, 'normal', TEXTO);
        var linhas = doc.splitTextToSize(texto, LARG - 7), lh = alturaLinha(9.5);
        garantir(linhas.length * lh + 2);
        caixaMarcada(MARGEM, y + 0.4);
        linhas.forEach(function (l, i) { doc.text(l, MARGEM + 7, y + lh * 0.75 + i * lh); });
        y += linhas.length * lh + 2.2;
      }
      function marcador(texto, simbolo, recuo) {
        recuo = recuo || 6;
        fonte(9.3, 'normal', TEXTO);
        var linhas = doc.splitTextToSize(texto, LARG - recuo), lh = alturaLinha(9.3);
        garantir(linhas.length * lh + 1);
        doc.text(simbolo || '•', MARGEM + 1, y + lh * 0.75);
        linhas.forEach(function (l, i) { doc.text(l, MARGEM + recuo, y + lh * 0.75 + i * lh); });
        y += linhas.length * lh + 1.2;
      }

      /* ---------- PÁGINA 1: cabeçalho do documento ---------- */
      y = 14;
      if (logo) { var lw = 62; doc.addImage(logo.dataUrl, 'PNG', (PAG_L - lw) / 2, y, lw, lw * logo.proporcao); y += lw * logo.proporcao + 5; }
      else { fonte(14, 'bold', MARINHO); doc.text(C.escritorio.nome, PAG_L / 2, y + 6, { align: 'center' }); y += 12; }

      doc.setFillColor.apply(doc, MARINHO); doc.rect(MARGEM, y, LARG, 22, 'F');
      fonte(14, 'bold', [255, 255, 255]); doc.text(C.documento.titulo, PAG_L / 2, y + 8, { align: 'center' });
      fonte(11, 'normal', [255, 255, 255]); doc.text(C.documento.subtitulo, PAG_L / 2, y + 14, { align: 'center' });
      fonte(8.5, 'italic', [205, 215, 240]); doc.text(C.documento.referencia, PAG_L / 2, y + 19, { align: 'center' });
      y += 26;

      // Faixa de protocolo
      doc.setFillColor.apply(doc, FUNDO_AZUL); doc.rect(MARGEM, y, LARG, 13, 'F');
      var col = LARG / 3;
      [['PROTOCOLO', d.protocolo], ['DATA E HORA DA FORMALIZAÇÃO', d.dataHoraTexto], ['CÓDIGO DE VERIFICAÇÃO', d.codigoVerificacao]].forEach(function (p, i) {
        var x = MARGEM + 4 + i * col;
        fonte(7, 'normal', CINZA); doc.text(p[0], x, y + 4.5);
        fonte(9.5, 'bold', MARINHO); doc.text(p[1], x, y + 9.8);
      });
      y += 17;

      /* ---------- 1. Empresa ---------- */
      secao(1, 'IDENTIFICAÇÃO DA EMPRESA');
      campos([
        ['Razão social', d.empresa.razaoSocial], ['CNPJ', d.empresa.cnpj],
        ['Nome fantasia', d.empresa.nomeFantasia], ['E-mail', d.empresa.email],
        ['Telefone', d.empresa.telefone]
      ]);

      /* ---------- 2. Responsável ---------- */
      secao(2, 'IDENTIFICAÇÃO DO RESPONSÁVEL');
      campos([
        ['Nome completo', d.responsavel.nome], ['CPF', d.responsavel.cpf],
        ['Cargo / função', d.responsavel.cargo], ['E-mail', d.responsavel.email],
        ['Telefone', d.responsavel.telefone]
      ]);

      /* ---------- 3. Orientação ---------- */
      secao(3, 'ORIENTAÇÃO PRESTADA PELO ESCRITÓRIO');
      C.resumoPdf.forEach(function (p) { paragrafo(p); });
      paragrafo(C.orientacao.riscosTitulo, { estilo: 'bold', tam: 8.8, cor: VERMELHO, depois: 1 });
      C.orientacao.riscos.forEach(function (r) { marcador(r); });
      y += 1.5;
      paragrafo(C.orientacao.recomendacoesTitulo, { estilo: 'bold', tam: 8.8, cor: MARINHO, depois: 1 });
      C.orientacao.recomendacoes.forEach(function (r) { marcador(r); });

      /* ---------- 4. Base legal ---------- */
      secao(4, 'BASE LEGAL E ENTENDIMENTOS DA RECEITA FEDERAL');
      C.baseLegal.itens.forEach(function (i) {
        fonte(8.8, 'bold', MARINHO);
        var l1 = doc.splitTextToSize(i.norma, LARG), lh = alturaLinha(8.8);
        fonte(8.8, 'normal', TEXTO);
        var l2 = doc.splitTextToSize(i.descricao, LARG);
        garantir((l1.length + l2.length) * lh + 1.5);
        fonte(8.8, 'bold', MARINHO); l1.forEach(function (l) { doc.text(l, MARGEM, y + lh * 0.75); y += lh; });
        fonte(8.8, 'normal', TEXTO); l2.forEach(function (l) { doc.text(l, MARGEM, y + lh * 0.75); y += lh; });
        y += 1.5;
      });

      /* ---------- 5. Ciência ---------- */
      secao(5, 'TERMO DE CIÊNCIA');
      itemMarcado(C.orientacao.checkboxEtapa);
      C.ciencia.itens.forEach(function (i) { itemMarcado(i.texto); });

      /* ---------- 6. Decisão ---------- */
      secao(6, 'DECISÃO DA EMPRESA');
      paragrafo(C.decisao.introducao);
      var risco = d.decisao.id === 'NAO_ADOTAR';
      fonte(9.5, 'normal', TEXTO);
      var linhasOp = doc.splitTextToSize(d.decisao.texto, LARG - 10);
      var extras = [];
      if (d.decisao.competenciaInicio) extras.push('Competência de início do pró-labore: ' + d.decisao.competenciaInicio);
      if (risco) extras.push('Motivo informado: ' + (d.decisao.motivo || 'não informado'));
      var linhasEx = extras.length ? doc.splitTextToSize(extras.join('\n'), LARG - 10) : [];
      var hCaixa = 14 + linhasOp.length * alturaLinha(9.5) + (linhasEx.length ? linhasEx.length * alturaLinha(9.5) + 2 : 0);
      garantir(hCaixa + 2);
      doc.setFillColor.apply(doc, risco ? FUNDO_VERMELHO : FUNDO_AZUL);
      doc.setDrawColor.apply(doc, risco ? VERMELHO : MARINHO); doc.setLineWidth(0.5);
      doc.rect(MARGEM, y, LARG, hCaixa, 'FD');
      fonte(7.5, 'bold', risco ? VERMELHO : AZUL); doc.text('DECISÃO SELECIONADA — ' + d.decisao.rotulo, MARGEM + 5, y + 5);
      fonte(10.5, 'bold', risco ? VERMELHO : MARINHO); doc.text(doc.splitTextToSize(d.decisao.titulo, LARG - 10), MARGEM + 5, y + 10);
      var yy = y + 14 + 0.5;
      fonte(9.5, 'normal', TEXTO);
      linhasOp.forEach(function (l) { doc.text(l, MARGEM + 5, yy + 2.5); yy += alturaLinha(9.5); });
      if (linhasEx.length) { yy += 2; fonte(9.5, 'bold', TEXTO); linhasEx.forEach(function (l) { doc.text(l, MARGEM + 5, yy + 2.5); yy += alturaLinha(9.5); }); }
      y += hCaixa + 3;
      if (risco && d.decisao.confirmacaoRiscos) itemMarcado(d.decisao.confirmacaoRiscos);
      paragrafo('ATENÇÃO: ' + C.decisao.atencao, { tam: 8.8, estilo: 'italic', cor: CINZA });

      /* ---------- 7. Declaração ---------- */
      secao(7, C.declaracao.titulo);
      paragrafo(C.declaracao.abertura);
      var romanos = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
      C.declaracao.itens.forEach(function (t, i) { marcador(t, romanos[i] + ' –', 11); });
      y += 1;
      itemMarcado(C.declaracao.checkbox);

      /* ---------- 8. LGPD ---------- */
      secao(8, 'PROTEÇÃO DE DADOS PESSOAIS');
      paragrafo(C.lgpd.texto, { tam: 8.8 });
      itemMarcado(C.lgpd.checkbox);

      /* ---------- 9. Assinatura ---------- */
      secao(9, 'ASSINATURA DO RESPONSÁVEL');
      garantir(52);
      var img = d.assinatura.imagem, maxW = 70, maxH = 24;
      var esc = Math.min(maxW / img.largura, maxH / img.altura);
      var wImg = img.largura * esc, hImg = img.altura * esc;
      var cx = PAG_L / 2;
      doc.addImage(img.dataUrl, 'PNG', cx - wImg / 2, y + (maxH - hImg), wImg, hImg);
      y += maxH + 1.5;
      doc.setDrawColor.apply(doc, TEXTO); doc.setLineWidth(0.3); doc.line(cx - 45, y, cx + 45, y);
      y += 4.5;
      fonte(10, 'bold', TEXTO); doc.text(d.assinatura.nome, cx, y, { align: 'center' }); y += 4.6;
      fonte(9, 'normal', CINZA);
      doc.text('CPF ' + d.assinatura.cpf + '  ·  ' + d.responsavel.cargo, cx, y, { align: 'center' }); y += 4.4;
      doc.text(d.empresa.razaoSocial + '  ·  CNPJ ' + d.empresa.cnpj, cx, y, { align: 'center', maxWidth: LARG }); y += 4.4;
      doc.text('Assinado eletronicamente em ' + d.dataHoraTexto, cx, y, { align: 'center' }); y += 7;

      /* ---------- 10. Registro eletrônico ---------- */
      secao(10, 'REGISTRO ELETRÔNICO DA MANIFESTAÇÃO');
      campos([
        ['Protocolo', d.protocolo], ['Código de verificação', d.codigoVerificacao],
        ['Data e hora (' + (d.fusoHorario || 'horário local') + ')', d.dataHoraTexto], ['Data e hora (UTC)', d.dataHoraIso],
        ['Versão do conteúdo apresentado', d.versaoConteudo], ['Destinatário', C.escritorio.email]
      ]);
      paragrafo('Navegador: ' + d.navegador, { tam: 7.5, cor: CINZA });
      paragrafo(C.assinatura.validade, { tam: 8.5, estilo: 'italic', cor: CINZA });

      /* ---------- cabeçalho e rodapé de todas as páginas ---------- */
      var total = doc.getNumberOfPages();
      for (var p = 1; p <= total; p++) {
        doc.setPage(p);
        if (p > 1) {
          if (logo) doc.addImage(logo.dataUrl, 'PNG', MARGEM, 9, 34, 34 * logo.proporcao);
          fonte(8, 'bold', MARINHO); doc.text(C.documento.titulo, PAG_L - MARGEM, 12, { align: 'right' });
          fonte(7.5, 'normal', CINZA); doc.text(C.documento.subtitulo + '  ·  ' + d.protocolo, PAG_L - MARGEM, 16, { align: 'right' });
          doc.setDrawColor.apply(doc, AZUL); doc.setLineWidth(0.4); doc.line(MARGEM, 21, PAG_L - MARGEM, 21);
        }
        doc.setDrawColor.apply(doc, LINHA); doc.setLineWidth(0.2); doc.line(MARGEM, PAG_A - 16, PAG_L - MARGEM, PAG_A - 16);
        fonte(7.2, 'normal', CINZA);
        doc.text(C.escritorio.nome + '  ·  ' + C.escritorio.endereco + '  ·  ' + C.escritorio.email, MARGEM, PAG_A - 11.5);
        doc.text('Protocolo ' + d.protocolo + '  ·  Código ' + d.codigoVerificacao, MARGEM, PAG_A - 8);
        doc.text('Página ' + p + ' de ' + total, PAG_L - MARGEM, PAG_A - 8, { align: 'right' });
      }
      return doc;
    });
  }

  window.PdfTermo = { gerar: gerar };
})();
