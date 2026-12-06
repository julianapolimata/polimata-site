(function () {
  "use strict";

  var FUNCAO = "https://euktswsroqgvewzqappq.supabase.co/functions/v1/diagnostico-publico";
  var CHAVE_PUBLICA = "sb_publishable_A0MpBjMJh-QuOoGXofEagA_rZ8h9RD1";
  var D = window.DIAG;

  // O código do convite vem depois do "#": nunca vai para logs de servidor
  // nem para cabeçalhos de referência. Sai da barra de endereço ao abrir.
  // Enquanto a aba estiver aberta, o código fica guardado só nela (sessionStorage),
  // para que recarregar a página não tire o acesso. Ao enviar, é apagado.
  var CHAVE_SESSAO = "polimata-diagnostico-convite";
  function guardar(t) { try { if (t) sessionStorage.setItem(CHAVE_SESSAO, t); else sessionStorage.removeItem(CHAVE_SESSAO); } catch (e) {} }
  function lembrado() { try { return sessionStorage.getItem(CHAVE_SESSAO); } catch (e) { return null; } }
  var token = (location.hash.match(/[#&]c=([A-Za-z0-9_-]{32,64})/) || [])[1] || null;
  if (location.hash) history.replaceState(null, "", location.pathname);
  if (token) guardar(token); else token = lembrado();

  var estado = { perfil: null, respostas: {}, etapas: [], passo: 0, enviado: false };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function mostrar(id) {
    document.querySelectorAll(".tela").forEach(function (t) { t.classList.add("oculto"); });
    $(id).classList.remove("oculto");
    window.scrollTo(0, 0);
  }
  function erro(id, msg) { var e = $(id); e.textContent = msg || ""; e.classList.toggle("oculto", !msg); }

  function chamar(corpo) {
    return fetch(FUNCAO, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": CHAVE_PUBLICA },
      body: JSON.stringify(Object.assign({ token: token }, corpo)),
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).then(function (r) { return r.json(); });
  }

  // Quais perguntas valem para o perfil (as demais aparecem como "próximo estágio")
  function conta(q, p) {
    if (q.id === "D1.2") return p.propriedade !== "A1";
    if (q.id === "D2.2") return p.fase !== "B1";
    if (q.id === "D6.3") return p.familia === "C2" || p.familia === "C3";
    return true;
  }
  function montarEtapas(p) {
    return D.etapas.map(function (et) {
      var grupos = et.dims
        .map(function (id) { return D.dimensoes.filter(function (d) { return d.id === id; })[0]; })
        .filter(function (d) { return !d.familiar || p.familia !== "C0"; })
        .map(function (d) { return { dim: d, perguntas: d.perguntas.filter(function (q) { return conta(q, p); }) }; })
        .filter(function (g) { return g.perguntas.length; });
      var perguntas = [];
      grupos.forEach(function (g) { perguntas = perguntas.concat(g.perguntas); });
      return { etapa: et, grupos: grupos, perguntas: perguntas };
    });
  }

  // ---------- perfil: eixos A, B e C
  var eixos = $("perfil-eixos");
  D.perfil.forEach(function (e) {
    var fs = el("fieldset", "eixo-perfil"); fs.id = "eixo-" + e.id;
    fs.appendChild(el("legend", null, e.t + " *"));
    e.opcoes.forEach(function (o) {
      var l = el("label", "opcao");
      var i = document.createElement("input");
      i.type = "radio"; i.name = e.id; i.value = o.v;
      var txt = el("span");
      var m = e.id === "fase" ? o.t.match(/^([^:]+): (.+)$/) : null;
      if (m) { txt.appendChild(el("strong", null, m[1] + ":")); txt.appendChild(document.createTextNode(" " + m[2])); }
      else txt.textContent = o.t;
      l.appendChild(i); l.appendChild(txt);
      fs.appendChild(l);
    });
    eixos.appendChild(fs);
  });

  // A pergunta sobre a família só aparece para empresa familiar (A3);
  // nos demais casos, a empresa é tratada como não familiar (C0).
  function coerenciaFamilia() {
    var familiar = marcado("propriedade") === "A3";
    $("eixo-familia").classList.toggle("oculto", !familiar);
    if (!familiar) document.querySelectorAll('input[name="familia"]').forEach(function (r) { r.checked = false; });
  }
  coerenciaFamilia();
  eixos.addEventListener("change", coerenciaFamilia);

  // ---------- abertura
  if (!token) { mostrar("tela-convite"); return; }
  // A apresentação aparece na hora; a conferência do convite corre por trás
  // (a primeira chamada ao servidor pode levar alguns segundos).
  var conviteOk = chamar({ acao: "abrir" }).then(function (r) {
    if (!r.ok) { guardar(null); mostrar("tela-convite"); return false; }
    var f = $("form-perfil");
    if (r.prefill) {
      if (r.prefill.nome) f.nome.value = r.prefill.nome;
      if (r.prefill.email) f.email.value = r.prefill.email;
      if (r.prefill.empresa) f.empresa.value = r.prefill.empresa;
    }
    if (r.email_fixo) {
      // O convite é exclusivo deste e-mail
      f.email.readOnly = true;
      f.email.classList.add("travado");
      $("nota-email").classList.remove("oculto");
    }
    return true;
  }).catch(function () { mostrar("tela-convite"); return false; });
  mostrar("tela-intro");

  window.addEventListener("beforeunload", function (e) {
    if (estado.perfil && !estado.enviado) { e.preventDefault(); e.returnValue = ""; }
  });

  $("btn-comecar").addEventListener("click", async function () {
    var b = this;
    b.disabled = true; b.textContent = "Carregando…";
    var ok = await conviteOk;
    b.disabled = false; b.textContent = "Começar";
    if (!ok) return;
    carregarCidades();
    $("barra-perfil").style.width = "8%";
    mostrar("tela-perfil");
  });

  var fp = $("form-perfil");

  // ---------- CNPJ: dados públicos da Receita (consultados pelo servidor da Polímata)
  var empresaDados = null; // { empresa, cidade_uf } vindos da Receita
  function soDigitos(v) { return String(v || "").replace(/\D/g, ""); }
  function cnpjOk(d) {
    if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
    function dv(base) { var soma = 0, peso = base.length - 7; for (var i = 0; i < base.length; i++) { soma += Number(base[i]) * peso--; if (peso < 2) peso = 9; } var r = soma % 11; return r < 2 ? 0 : 11 - r; }
    var d1 = dv(d.slice(0, 12)), d2 = dv(d.slice(0, 12) + d1);
    return d.slice(12) === "" + d1 + d2;
  }
  function mascara(d) {
    return d.replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2");
  }
  // A Receita devolve a cidade em maiúsculas: "SAO JOSE DOS CAMPOS" -> "Sao Jose dos Campos"
  function titulo(t) {
    return String(t).toLowerCase().replace(/(^|\s)(\S)/g, function (m, e, l) { return e + l.toUpperCase(); })
      .replace(/\s(De|Da|Do|Das|Dos|E)(?=\s)/g, function (m) { return m.toLowerCase(); });
  }
  // A Receita grava a cidade sem acento; recupera a grafia oficial pela lista do IBGE
  function semAcento(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]/g, "").toUpperCase(); }
  function nomeOficial(municipio, uf) {
    var lista = cidades && cidades[uf] || [];
    for (var i = 0; i < lista.length; i++) if (semAcento(lista[i]) === semAcento(municipio)) return lista[i];
    return titulo(municipio);
  }
  function statusCnpj(msg, ehErro) { var e = $("cnpj-status"); e.textContent = msg; e.classList.toggle("erro-cnpj", !!ehErro); }
  function modoManual(ativo) {
    fp.querySelectorAll(".manual").forEach(function (l) { l.classList.toggle("oculto", !ativo); });
    if (ativo) carregarCidades();
  }
  var cidades = null;
  function carregarCidades() {
    if (cidades) return;
    fetch("/diagnostico/municipios.json").then(function (r) { return r.json(); }).then(function (j) {
      cidades = j;
      Object.keys(j).sort().forEach(function (uf) { var o = el("option", null, uf); o.value = uf; fp.uf.appendChild(o); });
    });
  }
  fp.uf.addEventListener("change", function () {
    var sel = fp.cidade; sel.textContent = "";
    var o0 = el("option", null, fp.uf.value ? "Selecione" : "Selecione o estado primeiro"); o0.value = ""; sel.appendChild(o0);
    (cidades && cidades[fp.uf.value] || []).forEach(function (n) { var o = el("option", null, n); o.value = n; sel.appendChild(o); });
    sel.disabled = !fp.uf.value;
  });
  var ultimoCnpj = "";
  fp.cnpj.addEventListener("input", function () {
    var d = soDigitos(fp.cnpj.value).slice(0, 14);
    fp.cnpj.value = mascara(d);
    if (d === ultimoCnpj) return;
    empresaDados = null; $("dados-receita").classList.add("oculto");
    if (d.length < 14) { ultimoCnpj = ""; modoManual(false); statusCnpj("Se a empresa faz parte de um grupo, informe o CNPJ da principal."); return; }
    ultimoCnpj = d;
    if (!cnpjOk(d)) { modoManual(false); statusCnpj("CNPJ inválido. Confira os números.", true); return; }
    statusCnpj("Consultando dados públicos do CNPJ…");
    chamar({ acao: "cnpj", cnpj: d }).then(function (r) {
      if (d !== ultimoCnpj) return;
      if (r.ok && r.receita) {
        var nome = r.receita.nome_fantasia || r.receita.razao_social || "";
        var cid = r.receita.municipio && r.receita.uf ? nomeOficial(r.receita.municipio, r.receita.uf) + "/" + r.receita.uf : "";
        if (nome && cid) {
          empresaDados = { empresa: nome, cidade_uf: cid };
          var box = $("dados-receita"); box.textContent = "";
          box.appendChild(el("strong", null, r.receita.razao_social || nome));
          if (r.receita.nome_fantasia && r.receita.nome_fantasia !== r.receita.razao_social) box.appendChild(el("span", null, r.receita.nome_fantasia + " · "));
          box.appendChild(el("span", null, cid + (r.receita.situacao ? " · Situação: " + r.receita.situacao : "")));
          box.classList.remove("oculto");
          modoManual(false);
          statusCnpj("Dados públicos da Receita Federal.");
          return;
        }
      }
      if (r.erro === "convite_invalido") { mostrar("tela-convite"); return; }
      modoManual(true);
      statusCnpj("Não conseguimos consultar o CNPJ agora. Preencha a empresa e a cidade abaixo.");
    }).catch(function () { modoManual(true); statusCnpj("Não conseguimos consultar o CNPJ agora. Preencha a empresa e a cidade abaixo."); });
  });
  fp.querySelector('input[value="outro"]').addEventListener("change", function (e) {
    fp.motivacao_outro.classList.toggle("oculto", !e.target.checked);
  });

  function marcado(nome) { var m = document.querySelector('input[name="' + nome + '"]:checked'); return m ? m.value : ""; }

  fp.addEventListener("submit", function (e) {
    e.preventDefault();
    var obrig = ["nome", "cargo", "email", "segmento", "funcionarios", "cnpjs"];
    for (var i = 0; i < obrig.length; i++) {
      if (!fp[obrig[i]].value.trim()) { erro("erro-perfil", "Preencha os campos marcados com *."); fp[obrig[i]].focus(); return; }
    }
    var cnpj = soDigitos(fp.cnpj.value);
    if (!cnpjOk(cnpj)) { erro("erro-perfil", "Informe um CNPJ válido."); fp.cnpj.focus(); return; }
    var empresa = empresaDados ? empresaDados.empresa : fp.empresa.value.trim();
    var cidadeUf = empresaDados ? empresaDados.cidade_uf : (fp.cidade.value && fp.uf.value ? fp.cidade.value + "/" + fp.uf.value : "");
    if (!empresaDados && (!empresa || !cidadeUf)) {
      if (fp.querySelector(".manual.oculto")) { erro("erro-perfil", "Aguarde a conclusão da consulta do CNPJ."); return; }
      erro("erro-perfil", "Preencha a empresa, o estado e a cidade."); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(fp.email.value.trim())) { erro("erro-perfil", "Confira o e-mail."); fp.email.focus(); return; }
    var zap = fp.whatsapp.value.replace(/\D/g, "");
    if (zap && (zap.length < 10 || zap.length > 13)) { erro("erro-perfil", "Confira o WhatsApp (com DDD)."); fp.whatsapp.focus(); return; }
    coerenciaFamilia();
    var prop = marcado("propriedade"), fase = marcado("fase"), fam = prop === "A3" ? marcado("familia") : "C0";
    if (!prop || !fase || !fam) { erro("erro-perfil", "Responda às perguntas sobre a empresa."); eixos.scrollIntoView(); return; }
    var motivos = Array.prototype.map.call(fp.querySelectorAll('input[name="motivacao"]:checked'), function (c) { return c.value; });
    if (!motivos.length) { erro("erro-perfil", "Selecione ao menos um motivo."); return; }
    if (motivos.indexOf("outro") >= 0 && !fp.motivacao_outro.value.trim()) { erro("erro-perfil", "Descreva o outro motivo."); fp.motivacao_outro.focus(); return; }
    erro("erro-perfil", "");

    estado.perfil = {
      nome: fp.nome.value, cargo: fp.cargo.value, email: fp.email.value, empresa: empresa, cnpj: cnpj,
      cidade_uf: cidadeUf, segmento: fp.segmento.value, funcionarios: fp.funcionarios.value,
      cnpjs: fp.cnpjs.value, propriedade: prop, fase: fase, familia: fam, motivacao: motivos,
    };
    if (zap) estado.perfil.whatsapp = zap;
    if (fp.faturamento.value) estado.perfil.faturamento = fp.faturamento.value;
    if (motivos.indexOf("outro") >= 0 && fp.motivacao_outro.value.trim()) estado.perfil.motivacao_outro = fp.motivacao_outro.value;

    estado.etapas = montarEtapas(estado.perfil);
    // Descarta respostas de perguntas que deixaram de valer (se o perfil mudou)
    var validas = {};
    estado.etapas.forEach(function (et) { et.perguntas.forEach(function (q) { validas[q.id] = true; }); });
    Object.keys(estado.respostas).forEach(function (k) { if (!validas[k]) delete estado.respostas[k]; });
    estado.passo = 0;
    renderEtapa();
  });

  // ---------- perguntas por dimensão
  function renderEtapa() {
    var et = estado.etapas[estado.passo];
    var total = estado.etapas.length + 1;
    $("etapa-rotulo").textContent = "Etapa " + (estado.passo + 2) + " de " + total;
    $("dim-nome").textContent = et.etapa.nome;
    $("dim-sub").textContent = et.etapa.sub;
    $("barra-perguntas").style.width = ((estado.passo + 2) / total * 100) + "%";
    var lista = $("lista-perguntas");
    lista.textContent = "";
    // Numeração contínua ao longo do questionário
    var antes = 0;
    for (var k = 0; k < estado.passo; k++) antes += estado.etapas[k].perguntas.length;
    var grupoDe = {};
    et.grupos.forEach(function (g) { grupoDe[g.perguntas[0].id] = g.dim; });
    et.perguntas.forEach(function (q, idx) {
      if (grupoDe[q.id] && et.grupos.length > 1) lista.appendChild(el("h3", "grupo-dim", grupoDe[q.id].nome));
      var fs = el("fieldset", "pergunta");
      fs.id = "q-" + q.id.replace(".", "-");
      fs.dataset.num = antes + idx + 1;
      fs.appendChild(el("legend", null, (antes + idx + 1) + ". " + q.t));
      fs.addEventListener("change", function () { fs.classList.remove("falta"); });
      if (q.ajuda) fs.appendChild(el("p", "ajuda", q.ajuda));
      var ops = q.o.map(function (t, i) { return { v: String(i), t: t }; });
      ops.push({ v: "ns", t: "Não sei" });
      ops.forEach(function (o) {
        var l = el("label", "opcao" + (o.v === "ns" ? " opcao-neutra" : ""));
        var i = document.createElement("input");
        i.type = "radio"; i.name = q.id; i.value = o.v;
        if (estado.respostas[q.id] === o.v) i.checked = true;
        l.appendChild(i); l.appendChild(el("span", null, o.t));
        fs.appendChild(l);
      });
      lista.appendChild(fs);
    });
    $("btn-avancar").textContent = estado.passo === estado.etapas.length - 1 ? "Concluir" : "Continuar";
    erro("erro-dim", "");
    mostrar("tela-perguntas");
  }

  $("form-dim").addEventListener("submit", function (e) {
    e.preventDefault();
    var et = estado.etapas[estado.passo];
    var faltam = [], primeira = null;
    et.perguntas.forEach(function (q) {
      var fs = $("q-" + q.id.replace(".", "-"));
      var v = marcado(q.id);
      if (!v) { faltam.push(fs.dataset.num); fs.classList.add("falta"); if (!primeira) primeira = fs; }
      else { estado.respostas[q.id] = v; }
    });
    if (faltam.length) {
      erro("erro-dim", faltam.length === 1 ? "Falta responder à pergunta " + faltam[0] + "." : "Falta responder às perguntas " + faltam.slice(0, -1).join(", ") + " e " + faltam[faltam.length - 1] + ".");
      primeira.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (estado.passo < estado.etapas.length - 1) { estado.passo++; renderEtapa(); }
    else { mostrar("tela-envio"); }
  });

  $("btn-voltar").addEventListener("click", function () {
    if (estado.passo === 0) { mostrar("tela-perfil"); return; }
    estado.passo--; renderEtapa();
  });
  $("btn-voltar-envio").addEventListener("click", function () { renderEtapa(); });

  // ---------- envio
  $("btn-enviar").addEventListener("click", function () {
    if (!$("consentimento").checked) { erro("erro-envio", "Para ver o resultado, é preciso marcar a autorização."); return; }
    erro("erro-envio", "");
    var b = $("btn-enviar");
    b.disabled = true; b.textContent = "Calculando…";
    chamar({
      acao: "enviar", perfil: estado.perfil, respostas: estado.respostas,
      consentimento: true, hp: fp.site.value,
    }).then(function (r) {
      if (r.ok && r.resultado) { estado.enviado = true; guardar(null); mostrarResultado(r.resultado); return; }
      b.disabled = false; b.textContent = "Ver meu resultado";
      if (r.erro === "convite_invalido") { guardar(null); erro("erro-envio", "Este convite expirou ou já foi utilizado. Entre em contato com a Polímata."); }
      else if (r.erro === "email_diferente") erro("erro-envio", "Este convite é exclusivo do e-mail para o qual foi enviado.");
      else if (r.erro === "dados_invalidos") erro("erro-envio", "Algumas informações não foram aceitas. Revise os dados e tente novamente.");
      else erro("erro-envio", "Não foi possível enviar agora. Tente novamente em instantes.");
    }).catch(function () {
      b.disabled = false; b.textContent = "Ver meu resultado";
      erro("erro-envio", "Não foi possível conectar. Verifique sua internet e tente novamente.");
    });
  });

  // Gráfico radar desenhado em SVG (sem bibliotecas externas)
  function desenharRadar(alvo, dims) {
    var NS = "http://www.w3.org/2000/svg", L = 360, cx = L / 2, cy = L / 2, R = 118, n = dims.length;
    function sv(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
    function ponto(i, frac) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * frac, cy + Math.sin(a) * R * frac]; }
    var svg = sv("svg", { viewBox: "-50 -6 " + (L + 100) + " " + (L + 12), width: "100%" });
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var pts = dims.map(function (d, i) { return ponto(i, f).join(","); }).join(" ");
      svg.appendChild(sv("polygon", { points: pts, fill: "none", stroke: "#E3DDD4", "stroke-width": f === 1 ? 1.5 : 1 }));
    });
    dims.forEach(function (d, i) { var p = ponto(i, 1); svg.appendChild(sv("line", { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: "#E3DDD4" })); });
    var area = dims.map(function (d, i) { return ponto(i, Math.max(d.indice, 2) / 100).join(","); }).join(" ");
    svg.appendChild(sv("polygon", { points: area, fill: "rgba(21,54,90,0.18)", stroke: "#15365A", "stroke-width": 2, "stroke-linejoin": "round" }));
    dims.forEach(function (d, i) {
      var p = ponto(i, Math.max(d.indice, 2) / 100);
      svg.appendChild(sv("circle", { cx: p[0], cy: p[1], r: 3.5, fill: "#C8895C" }));
      var q = ponto(i, 1.22), anc = Math.abs(q[0] - cx) < 8 ? "middle" : (q[0] > cx ? "start" : "end");
      var t = sv("text", { x: q[0], y: q[1], "text-anchor": anc, "font-size": 11, fill: "#0A2540", "font-family": "Montserrat, sans-serif" });
      // quebra o nome em até duas linhas
      var palavras = d.nome.split(" "), l1 = "", l2 = "";
      palavras.forEach(function (w) { if ((l1 + " " + w).trim().length <= 14 && !l2) l1 = (l1 + " " + w).trim(); else l2 = (l2 + " " + w).trim(); });
      var y0 = l2 ? -6 : 0;
      [l1, l2].forEach(function (linha, j) { if (!linha) return; var ts = sv("tspan", { x: q[0], dy: j === 0 ? y0 : 13 }); ts.textContent = linha; t.appendChild(ts); });
      var tv = sv("tspan", { x: q[0], dy: 13, "font-weight": 600, fill: "#A66F44" }); tv.textContent = d.indice; t.appendChild(tv);
      svg.appendChild(t);
    });
    alvo.textContent = ""; alvo.appendChild(svg);
  }

  function mostrarResultado(res) {
    $("res-empresa").textContent = estado.perfil.empresa;
    $("res-indice").textContent = res.indice + "%";
    $("res-nome").textContent = res.estagio.nome;
    $("res-descricao").textContent = res.estagio.leitura;
    // Medidor: cada estágio preenchido até a aderência; o estágio atual em destaque
    document.querySelectorAll(".medidor-passo").forEach(function (p) {
      p.classList.toggle("atual", p.getAttribute("data-n") === res.estagio.nome);
      var i = p.querySelector("i"); if (!i) return;
      var pct = Math.max(0, Math.min(100, (res.indice - Number(p.getAttribute("data-ini"))) / 20 * 100));
      i.style.width = Math.round(pct) + "%";
    });
    $("res-opacidade").classList.toggle("oculto", !res.opacidade);

    desenharRadar($("res-radar"), res.dimensoes.filter(function (d) { return !d.separada; }));
    var barras = $("res-dimensoes");
    barras.textContent = "";
    var temFamilia = false;
    // O que cada dimensão avalia, com a aderência de cada uma
    res.dimensoes.forEach(function (d) {
      if (d.separada) temFamilia = true;
      var item = el("div", "dim-item" + (d.separada ? " dim-separada" : ""));
      var topo = el("div", "dim-topo");
      topo.appendChild(el("strong", null, d.nome + (d.separada ? " *" : "")));
      topo.appendChild(el("span", "dim-valor", d.indice + "%"));
      item.appendChild(topo);
      if (d.descricao) item.appendChild(el("p", null, d.descricao));
      barras.appendChild(item);
    });
    $("res-nota-familia").classList.toggle("oculto", !temFamilia);

    var ol = $("res-prioridades");
    ol.textContent = "";
    res.prioridades.forEach(function (p) {
      var li = el("li");
      li.appendChild(el("strong", null, p.titulo));
      li.appendChild(el("span", "prioridade-dim", " · " + p.dimensao));
      li.appendChild(el("p", null, p.porque));
      ol.appendChild(li);
    });
    if (!res.prioridades.length) ol.appendChild(el("li", null, "De acordo com as respostas, todas as práticas esperadas para o perfil da empresa estão atendidas."));

    var aj = $("res-ajuda");
    aj.textContent = "";
    (res.ajuda || []).forEach(function (a) {
      var c = el("div", "ajuda-cartao");
      c.appendChild(el("h3", null, a.nome));
      c.appendChild(el("p", null, a.descricao));
      c.appendChild(el("p", "ajuda-ligado", "Práticas relacionadas: " + a.praticas.join(" · ")));
      aj.appendChild(c);
    });
    $("bloco-ajuda").classList.toggle("oculto", !(res.ajuda && res.ajuda.length));

    var cargos = { socio: "sócio(a)", diretor: "diretor(a)", gestor: "gestor(a)", assessor: "contador(a) ou assessor(a) externo(a)" };
    var quem = estado.perfil.nome.trim().split(/\s+/)[0];
    var papel = cargos[estado.perfil.cargo] ? ", " + cargos[estado.perfil.cargo] + " da " : ", da ";
    var msg = "Olá, Juliana! Sou " + quem + papel + estado.perfil.empresa + ". Concluí o autodiagnóstico de governança da Polímata e gostaria de agendar a devolutiva.";
    $("btn-devolutiva").href = "https://wa.me/5519997793378?text=" + encodeURIComponent(msg);
    mostrar("tela-resultado");
  }
})();
