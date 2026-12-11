/* =====================================================================
   Termo de Ciência e Decisão — Retirada de Pró-labore
   Lógica do formulário: etapas, máscaras, validações, sócios,
   assinatura, protocolo, geração do PDF e envio ao escritório.
   ===================================================================== */
(function () {
  'use strict';

  var C = window.CONTEUDO;
  var TOTAL_ETAPAS = 8;
  var etapaAtual = 1;
  var assinaturaFeita = false;
  var resultado = null;      // dados do termo formalizado
  var enviando = false;      // trava contra envio duplicado

  /* ---------------- utilitários ---------------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, filhos) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'texto') e.textContent = attrs[k];
      else if (k === 'classe') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach(function (f) { if (f) e.appendChild(typeof f === 'string' ? document.createTextNode(f) : f); });
    return e;
  }
  function valor(id) { var e = $(id); return e ? String(e.value || '').trim() : ''; }
  function definirTexto(id, t) { var e = $(id); if (e) e.textContent = t; }
  function soDigitos(s) { return String(s || '').replace(/\D/g, ''); }

  /* ---------------- máscaras ---------------- */
  var mascaras = {
    cnpj: function (v) {
      v = soDigitos(v).slice(0, 14);
      return v.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
              .replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
    },
    cpf: function (v) {
      v = soDigitos(v).slice(0, 11);
      return v.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    },
    documento: function (v) { // CPF ou CNPJ (sócio pessoa jurídica)
      return soDigitos(v).length <= 11 ? mascaras.cpf(v) : mascaras.cnpj(v);
    },
    telefone: function (v) {
      v = soDigitos(v).slice(0, 11);
      if (v.length <= 10) return v.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
      return v.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
    },
    competencia: function (v) {
      v = soDigitos(v).slice(0, 6);
      return v.replace(/(\d{2})(\d)/, '$1/$2');
    },
    moeda: function (v) {
      v = soDigitos(v).slice(0, 11);
      if (!v) return '';
      var n = (parseInt(v, 10) / 100).toFixed(2).split('.');
      return 'R$ ' + n[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + n[1];
    }
  };
  function aplicarMascara(input) {
    var tipo = input.getAttribute('data-mascara');
    if (!tipo || !mascaras[tipo]) return;
    input.addEventListener('input', function () { input.value = mascaras[tipo](input.value); });
  }

  /* ---------------- validadores ---------------- */
  function cpfValido(cpf) {
    cpf = soDigitos(cpf);
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    var s = 0, i, r;
    for (i = 0; i < 9; i++) s += +cpf[i] * (10 - i);
    r = (s * 10) % 11; if (r === 10) r = 0; if (r !== +cpf[9]) return false;
    s = 0; for (i = 0; i < 10; i++) s += +cpf[i] * (11 - i);
    r = (s * 10) % 11; if (r === 10) r = 0;
    return r === +cpf[10];
  }
  function cnpjValido(cnpj) {
    cnpj = soDigitos(cnpj);
    if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;
    var calc = function (base) {
      var pesos = base.length === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2];
      var s = 0; for (var i = 0; i < base.length; i++) s += +base[i] * pesos[i];
      var r = s % 11; return r < 2 ? 0 : 11 - r;
    };
    var d1 = calc(cnpj.slice(0, 12)); if (d1 !== +cnpj[12]) return false;
    return calc(cnpj.slice(0, 13)) === +cnpj[13];
  }
  function emailValido(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  function competenciaValida(c) {
    var m = /^(\d{2})\/(\d{4})$/.exec(c); if (!m) return false;
    var mes = +m[1], ano = +m[2];
    return mes >= 1 && mes <= 12 && ano >= 2020 && ano <= 2100;
  }

  /* ---------------- marcação de erros ---------------- */
  var erros = [];
  function limparErros() {
    erros = [];
    document.querySelectorAll('.invalido').forEach(function (e) { e.classList.remove('invalido'); });
    $('mensagemErro').hidden = true;
  }
  function erro(campo, msg) {
    erros.push(msg);
    if (campo) campo.classList.add('invalido');
  }
  function exibirErros() {
    if (!erros.length) return true;
    var box = $('mensagemErro');
    box.innerHTML = '';
    box.appendChild(el('strong', { texto: 'Corrija os itens abaixo para continuar:' }));
    var ul = el('ul');
    erros.forEach(function (m) { ul.appendChild(el('li', { texto: m })); });
    box.appendChild(ul);
    box.hidden = false;
    var primeiro = document.querySelector('.etapa:not([hidden]) .invalido');
    if (primeiro && primeiro.focus) primeiro.focus({ preventScroll: true });
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }
  function exigir(id, rotulo) {
    var c = $(id);
    if (!valor(id)) { erro(c, 'Preencha o campo "' + rotulo + '".'); return false; }
    return true;
  }

  /* =================================================================
     MONTAGEM DO CONTEÚDO A PARTIR DE conteudo.js
     ================================================================= */
  function paragrafos(container, lista) {
    lista.forEach(function (t) { container.appendChild(el('p', { texto: t })); });
  }

  function montarConteudo() {
    if (C.CONFIG.MODO_DEMO) $('faixaDemo').hidden = false;
    definirTexto('rodapeEndereco', C.escritorio.endereco + ' · ' + C.escritorio.email);

    // Etapas no indicador de progresso
    var lista = $('listaEtapas');
    document.querySelectorAll('.etapa').forEach(function (s) {
      var n = s.getAttribute('data-etapa');
      lista.appendChild(el('li', { 'data-indice': n }, [el('span', { classe: 'bolinha', texto: n }), s.getAttribute('data-nome')]));
    });


    // Orientação
    var o = C.orientacao;
    definirTexto('tituloOrientacao', o.titulo);
    var box = $('conteudoOrientacao');
    paragrafos(box, o.introducao);
    o.perguntas.forEach(function (q) {
      var d = el('div', { classe: 'pergunta' }, [el('h4', { texto: q.pergunta })]);
      paragrafos(d, q.resposta);
      box.appendChild(d);
    });

    var riscos = el('div', { classe: 'quadro quadro-alerta' }, [el('h4', { texto: o.riscosTitulo })]);
    var ulR = el('ul'); o.riscos.forEach(function (r) { ulR.appendChild(el('li', { texto: r })); });
    riscos.appendChild(ulR); box.appendChild(riscos);

    var bl = el('div', { classe: 'quadro quadro-info' }, [el('h4', { texto: C.baseLegal.titulo })]);
    var dl = el('dl', { classe: 'base-legal' });
    C.baseLegal.itens.forEach(function (i) {
      dl.appendChild(el('div', null, [el('dt', { texto: i.norma }), el('dd', { texto: i.descricao })]));
    });
    bl.appendChild(dl); box.appendChild(bl);

    var rec = el('div', { classe: 'quadro quadro-info' }, [el('h4', { texto: o.recomendacoesTitulo })]);
    var ulRec = el('ul'); o.recomendacoes.forEach(function (r) { ulRec.appendChild(el('li', { texto: r })); });
    rec.appendChild(ulRec); box.appendChild(rec);

    box.appendChild(el('div', { classe: 'quadro quadro-atencao' }, [el('h4', { texto: o.alertaTitulo }), el('p', { texto: o.alerta })]));
    definirTexto('textoAceiteOrientacao', o.checkboxEtapa);

    // Ciência
    definirTexto('tituloCiencia', C.ciencia.titulo);
    var ci = $('itensCiencia');
    C.ciencia.itens.forEach(function (item, i) {
      var cb = el('input', { type: 'checkbox', id: 'ciencia' + i, 'data-ciencia': i });
      ci.appendChild(el('div', { classe: 'item-ciencia' }, [
        el('p', { texto: item.texto }),
        el('label', { classe: 'aceite' }, [cb, el('span', { texto: item.checkbox })])
      ]));
    });

    // Decisão
    definirTexto('tituloDecisao', C.decisao.titulo);
    definirTexto('introDecisao', C.decisao.introducao);
    definirTexto('textoAtencaoDecisao', C.decisao.atencao);
    definirTexto('avisoAdministrador', C.decisao.avisoAdministrador);
    var op = $('opcoesDecisao');
    C.decisao.opcoes.forEach(function (o) {
      var radio = el('input', { type: 'radio', name: 'decisao', value: o.id });
      radio.addEventListener('change', aoMudarDecisao);
      op.appendChild(el('label', { classe: 'opcao' + (o.id === 'NAO_ADOTAR' ? ' opcao-risco' : '') }, [
        el('span', { classe: 'opcao-rotulo', texto: o.rotulo }),
        el('span', { classe: 'opcao-titulo', texto: o.titulo }),
        el('p', { classe: 'opcao-texto', texto: o.texto }),
        el('span', { classe: 'opcao-radio' }, [radio, 'Selecionar esta opção'])
      ]));
      if (o.confirmacaoExtra) definirTexto('textoAceiteRiscos', o.confirmacaoExtra);
    });

    // Declaração
    var d = C.declaracao;
    definirTexto('tituloDeclaracao', d.titulo);
    var td = $('textoDeclaracao');
    td.appendChild(el('p', { texto: d.abertura }));
    var ol = el('ol', { type: 'I' });
    d.itens.forEach(function (i) { ol.appendChild(el('li', { texto: i })); });
    td.appendChild(ol);
    definirTexto('textoAceiteDeclaracao', d.checkbox);

    // LGPD e sucesso
    definirTexto('textoLgpd', C.lgpd.texto);
    definirTexto('textoAceiteLgpd', C.lgpd.checkbox);
    definirTexto('tituloSucesso', C.sucesso.titulo);
    definirTexto('mensagemSucesso', C.sucesso.mensagem);
  }

  function opcaoPorId(id) {
    for (var i = 0; i < C.decisao.opcoes.length; i++) if (C.decisao.opcoes[i].id === id) return C.decisao.opcoes[i];
    return null;
  }
  function decisaoSelecionada() {
    var r = document.querySelector('input[name="decisao"]:checked');
    return r ? r.value : '';
  }
  function aoMudarDecisao() {
    var d = decisaoSelecionada();
    $('blocoCompetencia').hidden = d !== 'ADOTAR';
    $('blocoNaoAdotar').hidden = d !== 'NAO_ADOTAR';
    if (d !== 'NAO_ADOTAR') $('aceiteRiscos').checked = false;
  }

  /* =================================================================
     VALIDAÇÃO POR ETAPA
     ================================================================= */
  function validarEtapa(n) {
    limparErros();
    switch (n) {
      case 1:
        exigir('razaoSocial', 'Razão social');
        if (exigir('cnpj', 'CNPJ') && !cnpjValido(valor('cnpj'))) erro($('cnpj'), 'O CNPJ informado não é válido.');
        if (exigir('emailEmpresa', 'E-mail da empresa') && !emailValido(valor('emailEmpresa'))) erro($('emailEmpresa'), 'O e-mail da empresa não é válido.');
        break;
      case 2:
        exigir('nomeResponsavel', 'Nome completo');
        if (exigir('cpfResponsavel', 'CPF') && !cpfValido(valor('cpfResponsavel'))) erro($('cpfResponsavel'), 'O CPF do responsável não é válido.');
        exigir('cargoResponsavel', 'Cargo / função');
        if (exigir('emailResponsavel', 'E-mail') && !emailValido(valor('emailResponsavel'))) erro($('emailResponsavel'), 'O e-mail do responsável não é válido.');
        break;
      case 3:
        if (!$('aceiteOrientacao').checked) erro($('aceiteOrientacao').parentNode, 'Confirme que leu a orientação apresentada.');
        break;
      case 4:
        document.querySelectorAll('[data-ciencia]').forEach(function (cb) {
          if (!cb.checked) erro(cb.parentNode, 'Confirme: "' + C.ciencia.itens[+cb.getAttribute('data-ciencia')].checkbox + '"');
        });
        break;
      case 5:
        validarDecisao();
        break;
      case 6:
        if (!$('aceiteDeclaracao').checked) erro($('aceiteDeclaracao').parentNode, 'Confirme que leu e concorda com a declaração.');
        break;
      case 7:
        exigir('assinaturaNome', 'Nome completo do responsável');
        if (exigir('assinaturaCpf', 'CPF') && !cpfValido(valor('assinaturaCpf'))) erro($('assinaturaCpf'), 'O CPF da assinatura não é válido.');
        else if (soDigitos(valor('assinaturaCpf')) !== soDigitos(valor('cpfResponsavel')))
          erro($('assinaturaCpf'), 'O CPF da assinatura deve ser o mesmo do responsável informado na etapa 2.');
        if (!assinaturaFeita) erro($('canvasAssinatura').parentNode, 'Faça a assinatura no quadro.');
        if (!$('aceiteLgpd').checked) erro($('aceiteLgpd').parentNode, 'Confirme a ciência sobre o tratamento dos dados pessoais.');
        break;
    }
    return exibirErros();
  }

  // Regras específicas de cada decisão
  function validarDecisao() {
    var d = decisaoSelecionada();
    if (!d) { erro($('opcoesDecisao'), 'Selecione uma das opções de decisão.'); return; }
    if (d === 'ADOTAR' && !competenciaValida(valor('competenciaInicio')))
      erro($('competenciaInicio'), 'Informe a competência de início do pró-labore no formato mm/aaaa.');
    if (d === 'NAO_ADOTAR' && !$('aceiteRiscos').checked)
      erro($('aceiteRiscos').parentNode, 'Para a opção 3, confirme a declaração de assunção dos riscos.');
  }

  /* =================================================================
     NAVEGAÇÃO ENTRE ETAPAS
     ================================================================= */
  function mostrarEtapa(n) {
    etapaAtual = n;
    document.querySelectorAll('.etapa').forEach(function (s) { s.hidden = +s.getAttribute('data-etapa') !== n; });
    document.querySelectorAll('#listaEtapas li').forEach(function (li) {
      var i = +li.getAttribute('data-indice');
      li.className = i === n ? 'ativa' : (i < n ? 'feita' : '');
    });
    $('progressoPreenchido').style.width = ((n - 1) / (TOTAL_ETAPAS - 1) * 100) + '%';
    var nomeEtapa = document.querySelector('.etapa[data-etapa="' + n + '"]').getAttribute('data-nome');
    definirTexto('progressoTexto', 'Etapa ' + n + ' de ' + TOTAL_ETAPAS + ' — ' + nomeEtapa);

    $('btnVoltar').style.visibility = n === 1 ? 'hidden' : 'visible';
    var av = $('btnAvancar');
    av.textContent = n === TOTAL_ETAPAS ? 'CONFIRMAR E FORMALIZAR DECISÃO' : 'CONTINUAR';
    av.classList.toggle('botao-confirmar', n === TOTAL_ETAPAS);
    limparErros();

    if (n === 7) prepararAssinatura();
    if (n === TOTAL_ETAPAS) montarRevisao();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function avancar() {
    if (etapaAtual < TOTAL_ETAPAS) {
      if (validarEtapa(etapaAtual)) mostrarEtapa(etapaAtual + 1);
      return;
    }
    // Última etapa: revalida tudo antes de abrir a confirmação
    for (var i = 1; i < TOTAL_ETAPAS; i++) {
      if (!validarEtapa(i)) { mostrarEtapa(i); validarEtapa(i); return; }
    }
    var op = opcaoPorId(decisaoSelecionada());
    definirTexto('modalDecisao', op.rotulo + ' — ' + op.titulo);
    $('modalConfirmacao').hidden = false;
    $('btnModalConfirmar').focus();
  }

  /* =================================================================
     ASSINATURA (canvas — mouse, toque e caneta)
     ================================================================= */
  var canvas, ctx, desenhando = false, ultimo = null;
  function configurarCanvas() {
    canvas = $('canvasAssinatura');
    ctx = canvas.getContext('2d');
    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      desenhando = true; ultimo = ponto(e);
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(ultimo.x, ultimo.y, 1.1, 0, Math.PI * 2); ctx.fill();
      marcarAssinado();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!desenhando) return;
      e.preventDefault();
      var p = ponto(e);
      ctx.beginPath(); ctx.moveTo(ultimo.x, ultimo.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      ultimo = p;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      canvas.addEventListener(ev, function () { desenhando = false; });
    });
    window.addEventListener('resize', function () { if (etapaAtual === 7) redimensionarCanvas(true); });
  }
  function ponto(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function redimensionarCanvas(preservar) {
    var r = canvas.getBoundingClientRect();
    if (!r.width) return;
    var copia = preservar && assinaturaFeita ? canvas.toDataURL() : null;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1B2150'; ctx.fillStyle = '#1B2150';
    if (copia) {
      var img = new Image();
      img.onload = function () { ctx.drawImage(img, 0, 0, r.width, r.height); };
      img.src = copia;
    }
  }
  function prepararAssinatura() {
    if (!valor('assinaturaNome')) $('assinaturaNome').value = valor('nomeResponsavel');
    if (!valor('assinaturaCpf')) $('assinaturaCpf').value = valor('cpfResponsavel');
    $('assinaturaData').value = new Date().toLocaleDateString('pt-BR');
    requestAnimationFrame(function () { redimensionarCanvas(true); });
  }
  function marcarAssinado() { assinaturaFeita = true; $('assinaturaDica').hidden = true; }
  function limparAssinatura() {
    var r = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    assinaturaFeita = false; $('assinaturaDica').hidden = false;
  }
  // Exporta a assinatura recortada, em PNG com fundo transparente
  function imagemAssinatura() {
    var w = canvas.width, h = canvas.height;
    var dados = ctx.getImageData(0, 0, w, h).data;
    var minX = w, minY = h, maxX = 0, maxY = 0;
    for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) {
      if (dados[(y * w + x) * 4 + 3] > 0) {
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxX <= minX) return { dataUrl: canvas.toDataURL('image/png'), largura: w, altura: h };
    var m = 12; minX = Math.max(0, minX - m); minY = Math.max(0, minY - m);
    maxX = Math.min(w, maxX + m); maxY = Math.min(h, maxY + m);
    var c2 = document.createElement('canvas');
    c2.width = maxX - minX; c2.height = maxY - minY;
    c2.getContext('2d').drawImage(canvas, minX, minY, c2.width, c2.height, 0, 0, c2.width, c2.height);
    return { dataUrl: c2.toDataURL('image/png'), largura: c2.width, altura: c2.height };
  }

  /* =================================================================
     COLETA DOS DADOS E REVISÃO
     ================================================================= */
  function coletarDados() {
    var dId = decisaoSelecionada();
    var op = opcaoPorId(dId) || {};
    return {
      empresa: {
        razaoSocial: valor('razaoSocial'), nomeFantasia: valor('nomeFantasia'), cnpj: valor('cnpj'),
        email: valor('emailEmpresa'), telefone: valor('telefoneEmpresa')
      },
      responsavel: {
        nome: valor('nomeResponsavel'), cpf: valor('cpfResponsavel'), cargo: valor('cargoResponsavel'),
        email: valor('emailResponsavel'), telefone: valor('telefoneResponsavel')
      },
      decisao: {
        id: dId, rotulo: op.rotulo, titulo: op.titulo, texto: op.texto,
        competenciaInicio: dId === 'ADOTAR' ? valor('competenciaInicio') : '',
        motivo: dId === 'NAO_ADOTAR' ? valor('motivoDecisao') : '',
        confirmacaoRiscos: dId === 'NAO_ADOTAR' ? op.confirmacaoExtra : ''
      },
      ciencias: C.ciencia.itens.map(function (i) { return i.checkbox; }),
      assinatura: { nome: valor('assinaturaNome'), cpf: valor('assinaturaCpf'), data: valor('assinaturaData') }
    };
  }

  function linhaDl(dl, rotulo, texto) {
    dl.appendChild(el('dt', { texto: rotulo }));
    dl.appendChild(el('dd', { texto: texto || '—' }));
  }
  function montarRevisao() {
    var d = coletarDados();
    var r = $('resumoRevisao'); r.innerHTML = '';

    var b1 = el('div', { classe: 'resumo-bloco' }, [el('h3', { texto: 'EMPRESA' })]);
    var dl1 = el('dl'); linhaDl(dl1, 'Razão social', d.empresa.razaoSocial); linhaDl(dl1, 'CNPJ', d.empresa.cnpj);
    if (d.empresa.nomeFantasia) linhaDl(dl1, 'Nome fantasia', d.empresa.nomeFantasia);
    b1.appendChild(dl1); r.appendChild(b1);

    var b2 = el('div', { classe: 'resumo-bloco' }, [el('h3', { texto: 'RESPONSÁVEL' })]);
    var dl2 = el('dl'); linhaDl(dl2, 'Nome', d.responsavel.nome); linhaDl(dl2, 'CPF', d.responsavel.cpf); linhaDl(dl2, 'Cargo', d.responsavel.cargo);
    b2.appendChild(dl2); r.appendChild(b2);

    var b4 = el('div', { classe: 'resumo-bloco' }, [el('h3', { texto: 'DECISÃO' })]);
    b4.appendChild(el('div', { classe: 'resumo-decisao' + (d.decisao.id === 'NAO_ADOTAR' ? ' risco' : ''), texto: d.decisao.rotulo + ' — ' + d.decisao.titulo }));
    var dl4 = el('dl');
    if (d.decisao.competenciaInicio) linhaDl(dl4, 'Competência de início', d.decisao.competenciaInicio);
    if (d.decisao.id === 'NAO_ADOTAR') { linhaDl(dl4, 'Assunção de riscos', 'Confirmada'); linhaDl(dl4, 'Motivo', d.decisao.motivo || 'Não informado'); }
    if (dl4.children.length) b4.appendChild(dl4);
    r.appendChild(b4);

    var b5 = el('div', { classe: 'resumo-bloco' }, [el('h3', { texto: 'CIÊNCIA' })]);
    var ul = el('ul');
    [C.orientacao.checkboxEtapa].concat(d.ciencias, [C.declaracao.checkbox, C.lgpd.checkbox]).forEach(function (t) { ul.appendChild(el('li', { texto: '✓ ' + t })); });
    b5.appendChild(ul); r.appendChild(b5);

    var b6 = el('div', { classe: 'resumo-bloco' }, [el('h3', { texto: 'ASSINATURA' })]);
    var img = el('img', { src: imagemAssinatura().dataUrl, alt: 'Assinatura' });
    b6.appendChild(el('div', { classe: 'resumo-assinatura' }, [img, el('p', { texto: 'Assinatura realizada por ' + d.assinatura.nome + ' (CPF ' + d.assinatura.cpf + ') em ' + d.assinatura.data + '.' })]));
    r.appendChild(b6);
  }

  /* =================================================================
     PROTOCOLO, CÓDIGO DE VERIFICAÇÃO E ENVIO
     ================================================================= */
  function gerarProtocolo(agora) {
    var inicio = new Date(agora.getFullYear(), 0, 0);
    var dia = Math.floor((agora - inicio) / 86400000);
    var aleatorio = (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(new Uint32Array(1))[0] % 1000 : Math.floor(Math.random() * 1000);
    return C.CONFIG.prefixoProtocolo + '-' + agora.getFullYear() + '-' + String(dia).padStart(3, '0') + String(aleatorio).padStart(3, '0');
  }
  function codigoVerificacao(texto) {
    function formatar(hex) { return hex.slice(0, 16).toUpperCase().match(/.{4}/g).join('-'); }
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)).then(function (buf) {
        return formatar(Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join(''));
      });
    }
    // Alternativa simples quando a página não está em HTTPS (apenas testes locais)
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < texto.length; i++) { h1 = Math.imul(h1 ^ texto.charCodeAt(i), 16777619); h2 = Math.imul(h2 + texto.charCodeAt(i), 2654435761); }
    return Promise.resolve(formatar(((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'))));
  }

  function processando(texto) { definirTexto('textoProcessando', texto); $('telaProcessando').hidden = false; }

  function formalizar() {
    if (enviando || resultado) return;
    enviando = true;
    $('modalConfirmacao').hidden = true;
    $('btnAvancar').disabled = true;
    processando('Gerando o termo...');

    var agora = new Date();
    var dados = coletarDados();
    dados.protocolo = gerarProtocolo(agora);
    dados.dataHoraIso = agora.toISOString();
    dados.dataHoraTexto = agora.toLocaleDateString('pt-BR') + ' às ' + agora.toLocaleTimeString('pt-BR');
    dados.fusoHorario = (Intl.DateTimeFormat().resolvedOptions().timeZone) || '';
    dados.versaoConteudo = C.versaoConteudo;
    dados.navegador = navigator.userAgent;
    dados.assinatura.imagem = imagemAssinatura();

    var base = JSON.stringify([dados.protocolo, dados.dataHoraIso, dados.empresa, dados.responsavel, dados.decisao, dados.versaoConteudo, dados.assinatura.imagem.dataUrl.length]);

    codigoVerificacao(base).then(function (cod) {
      dados.codigoVerificacao = cod;
      return window.PdfTermo.gerar(dados);
    }).then(function (doc) {
      dados.pdfDoc = doc;
      dados.nomeArquivo = 'Termo_ProLabore_' + soDigitos(dados.empresa.cnpj) + '_' + dados.protocolo + '.pdf';
      processando('Enviando ao escritório...');
      return enviar(dados);
    }).then(function (statusEnvio) {
      dados.statusEnvio = statusEnvio;
      resultado = dados;
      try { localStorage.setItem('termoProLabore_ultimo', dados.protocolo); } catch (e) { /* armazenamento indisponível */ }
      mostrarSucesso();
    }).catch(function (e) {
      console.error(e);
      $('telaProcessando').hidden = true;
      enviando = false;
      $('btnAvancar').disabled = false;
      limparErros();
      erro(null, 'Não foi possível gerar o termo. Tente novamente; se o problema continuar, contate o escritório pelo e-mail ' + C.escritorio.email + '.');
      exibirErros();
    });
  }

  function enviar(dados) {
    if (C.CONFIG.MODO_DEMO || !C.CONFIG.ENDPOINT) return Promise.resolve('DEMO');

    var payload = JSON.stringify({
      protocolo: dados.protocolo, dataHoraIso: dados.dataHoraIso, dataHoraTexto: dados.dataHoraTexto,
      fusoHorario: dados.fusoHorario, empresa: dados.empresa, responsavel: dados.responsavel,
      decisao: { id: dados.decisao.id, rotulo: dados.decisao.rotulo, titulo: dados.decisao.titulo, competenciaInicio: dados.decisao.competenciaInicio, motivo: dados.decisao.motivo },
      ciencias: dados.ciencias, codigoVerificacao: dados.codigoVerificacao, versaoConteudo: dados.versaoConteudo,
      navegador: dados.navegador, nomeArquivo: dados.nomeArquivo,
      pdfBase64: dados.pdfDoc.output('datauristring').split(',')[1]
    });

    var controle = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (controle) controle.abort(); }, C.CONFIG.timeoutEnvio);

    // text/plain evita a verificação prévia (CORS) do Apps Script
    return fetch(C.CONFIG.ENDPOINT, {
      method: 'POST', body: payload, redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      signal: controle ? controle.signal : undefined
    }).then(function (r) { return r.text(); })
      .then(function (t) {
        clearTimeout(timer);
        try { var j = JSON.parse(t); return j && j.ok ? 'ENVIADO' : 'FALHA'; }
        catch (e) { return 'FALHA'; }   // o Apps Script respondeu com página de erro
      })
      .catch(function () {
        clearTimeout(timer);
        // Segunda tentativa "às cegas": o Apps Script ignora protocolo repetido
        return fetch(C.CONFIG.ENDPOINT, { method: 'POST', mode: 'no-cors', body: payload, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
          .then(function () { return 'ENVIADO_SEM_CONFIRMACAO'; })
          .catch(function () { return 'FALHA'; });
      });
  }

  function mostrarSucesso() {
    var d = resultado;
    $('telaProcessando').hidden = true;
    $('formTermo').hidden = true;
    document.querySelector('.progresso').hidden = true;
    $('telaSucesso').hidden = false;
    definirTexto('sucEmpresa', d.empresa.razaoSocial + ' — CNPJ ' + d.empresa.cnpj);
    definirTexto('sucProtocolo', d.protocolo);
    definirTexto('sucDataHora', d.dataHoraTexto);
    definirTexto('sucDecisao', d.decisao.rotulo + ' — ' + d.decisao.titulo);
    definirTexto('sucCodigo', d.codigoVerificacao);

    var aviso = $('avisoEnvio');
    var msgs = {
      DEMO: ['quadro-atencao', 'Modo demonstração: o termo foi gerado, mas não foi enviado ao escritório. Baixe o comprovante para conferir.'],
      ENVIADO_SEM_CONFIRMACAO: ['quadro-alerta', 'Não foi possível confirmar o recebimento do termo pelo escritório. O comprovante em PDF foi baixado: envie-o para ' + C.escritorio.email + ', informando o protocolo.'],
      FALHA: ['quadro-alerta', 'O termo foi gerado, mas o envio automático não se completou. Baixe o comprovante e envie para ' + C.escritorio.email + ', informando o protocolo.']
    };
    if (msgs[d.statusEnvio]) { aviso.className = 'quadro ' + msgs[d.statusEnvio][0]; aviso.textContent = msgs[d.statusEnvio][1]; aviso.hidden = false; }
    if (d.statusEnvio === 'FALHA' || d.statusEnvio === 'ENVIADO_SEM_CONFIRMACAO') {
      definirTexto('tituloSucesso', 'TERMO GERADO — ENVIO NÃO CONFIRMADO');
      definirTexto('mensagemSucesso', 'Sua manifestação foi registrada no comprovante abaixo, mas o envio automático ao escritório não foi confirmado.');
      var selo = document.querySelector('.sucesso-selo');
      if (selo) { selo.textContent = '!'; selo.style.background = '#B7791F'; }
      baixarComprovante();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function baixarComprovante() {
    if (resultado && resultado.pdfDoc) resultado.pdfDoc.save(resultado.nomeArquivo);
  }

  /* =================================================================
     INICIALIZAÇÃO
     ================================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    montarConteudo();
    document.querySelectorAll('[data-mascara]').forEach(aplicarMascara);
    configurarCanvas();

    $('btnAvancar').addEventListener('click', avancar);
    $('btnVoltar').addEventListener('click', function () { if (etapaAtual > 1) mostrarEtapa(etapaAtual - 1); });
    $('btnLimparAssinatura').addEventListener('click', limparAssinatura);
    $('btnModalVoltar').addEventListener('click', function () { $('modalConfirmacao').hidden = true; });
    $('btnModalConfirmar').addEventListener('click', formalizar);
    $('btnComprovante').addEventListener('click', baixarComprovante);
    $('btnFinalizar').addEventListener('click', function () { window.location.reload(); });
    $('formTermo').addEventListener('submit', function (e) { e.preventDefault(); });

    // Avisa antes de sair com o preenchimento em andamento
    window.addEventListener('beforeunload', function (e) {
      if (!resultado && etapaAtual > 1) { e.preventDefault(); e.returnValue = ''; }
    });

    mostrarEtapa(1);
  });
})();
