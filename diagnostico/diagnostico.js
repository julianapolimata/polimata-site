(function () {
  "use strict";

  var FUNCAO = "https://euktswsroqgvewzqappq.supabase.co/functions/v1/diagnostico-publico";
  var CHAVE_PUBLICA = "sb_publishable_A0MpBjMJh-QuOoGXofEagA_rZ8h9RD1";
  var D = window.DIAG;

  // O código do convite vem depois do "#": nunca é enviado em logs de servidor
  // nem em cabeçalho de referência. Tiramos da barra de endereço logo ao abrir.
  var token = (location.hash.match(/[#&]c=([A-Za-z0-9_-]{32,64})/) || [])[1] || null;
  if (location.hash) history.replaceState(null, "", location.pathname);

  var estado = { perfil: null, respostas: {}, dim: 0, inicio: Date.now(), enviado: false };

  function $(id) { return document.getElementById(id); }
  function mostrar(id) {
    document.querySelectorAll(".tela").forEach(function (t) { t.classList.add("oculto"); });
    $(id).classList.remove("oculto");
    window.scrollTo(0, 0);
  }
  function erro(id, msg) { var e = $(id); e.textContent = msg; e.classList.toggle("oculto", !msg); }

  function chamar(corpo) {
    return fetch(FUNCAO, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": CHAVE_PUBLICA },
      body: JSON.stringify(Object.assign({ token: token }, corpo)),
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }

  // ---------- abertura
  if (!token) { mostrar("tela-convite"); return; }
  chamar({ acao: "abrir" }).then(function (r) {
    if (!r.ok) { mostrar("tela-convite"); return; }
    var f = $("form-perfil");
    if (r.prefill) {
      if (r.prefill.nome) f.nome.value = r.prefill.nome;
      if (r.prefill.email) f.email.value = r.prefill.email;
      if (r.prefill.empresa) f.empresa.value = r.prefill.empresa;
    }
    mostrar("tela-intro");
  }).catch(function () { mostrar("tela-convite"); });

  window.addEventListener("beforeunload", function (e) {
    if (estado.perfil && !estado.enviado) { e.preventDefault(); e.returnValue = ""; }
  });

  $("btn-comecar").addEventListener("click", function () {
    $("barra-perfil").style.width = (100 / 11) + "%";
    mostrar("tela-perfil");
  });

  // ---------- perfil
  var fp = $("form-perfil");
  fp.querySelector('input[value="outro"]').addEventListener("change", function (e) {
    fp.motivacao_outro.classList.toggle("oculto", !e.target.checked);
  });

  fp.addEventListener("submit", function (e) {
    e.preventDefault();
    var obrig = ["nome", "cargo", "email", "empresa", "cidade_uf", "segmento", "funcionarios", "cnpjs", "familiar"];
    for (var i = 0; i < obrig.length; i++) {
      if (!fp[obrig[i]].value.trim()) { erro("erro-perfil", "Preencha os campos marcados com *."); fp[obrig[i]].focus(); return; }
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(fp.email.value.trim())) { erro("erro-perfil", "Confira o e-mail."); fp.email.focus(); return; }
    var zap = fp.whatsapp.value.replace(/\D/g, "");
    if (zap && (zap.length < 10 || zap.length > 13)) { erro("erro-perfil", "Confira o WhatsApp (com DDD)."); fp.whatsapp.focus(); return; }
    var motivos = Array.prototype.map.call(fp.querySelectorAll('input[name="motivacao"]:checked'), function (c) { return c.value; });
    if (!motivos.length) { erro("erro-perfil", "Marque pelo menos um motivo."); return; }
    erro("erro-perfil", "");

    estado.perfil = {
      nome: fp.nome.value, cargo: fp.cargo.value, email: fp.email.value, empresa: fp.empresa.value,
      cidade_uf: fp.cidade_uf.value, segmento: fp.segmento.value, funcionarios: fp.funcionarios.value,
      cnpjs: fp.cnpjs.value, familiar: fp.familiar.value, motivacao: motivos,
    };
    if (zap) estado.perfil.whatsapp = zap;
    if (fp.socios.value) estado.perfil.socios = fp.socios.value;
    if (fp.faturamento.value) estado.perfil.faturamento = fp.faturamento.value;
    if (fp.erp.value.trim()) estado.perfil.erp = fp.erp.value;
    if (motivos.indexOf("outro") >= 0 && fp.motivacao_outro.value.trim()) estado.perfil.motivacao_outro = fp.motivacao_outro.value;
    estado.dim = 0;
    renderDim();
  });

  // ---------- perguntas por dimensão
  function renderDim() {
    var dim = D.dimensoes[estado.dim];
    $("etapa-rotulo").textContent = "Etapa " + (estado.dim + 2) + " de 11 · Dimensão " + (estado.dim + 1) + " de " + D.dimensoes.length;
    $("dim-nome").textContent = dim.nome;
    $("barra-perguntas").style.width = ((estado.dim + 2) / 11 * 100) + "%";
    var lista = $("lista-perguntas");
    lista.textContent = "";
    dim.perguntas.forEach(function (p) {
      var fs = document.createElement("fieldset");
      fs.className = "pergunta";
      var lg = document.createElement("legend");
      lg.textContent = p.t;
      fs.appendChild(lg);
      var ops = (p.opcoes || D.escala).slice();
      if (p.na) ops.push({ v: "na", t: "Não se aplica: " + p.na.toLowerCase() });
      ops.forEach(function (o) {
        var l = document.createElement("label");
        l.className = "opcao" + (o.v === "ns" || o.v === "na" ? " opcao-neutra" : "");
        var i = document.createElement("input");
        i.type = "radio"; i.name = p.id; i.value = o.v;
        if (estado.respostas[p.id] === o.v) i.checked = true;
        var s = document.createElement("span");
        s.textContent = o.t;
        l.appendChild(i); l.appendChild(s);
        fs.appendChild(l);
      });
      lista.appendChild(fs);
    });
    $("btn-avancar").textContent = estado.dim === D.dimensoes.length - 1 ? "Concluir" : "Continuar";
    erro("erro-dim", "");
    mostrar("tela-perguntas");
  }

  $("form-dim").addEventListener("submit", function (e) {
    e.preventDefault();
    var dim = D.dimensoes[estado.dim];
    for (var i = 0; i < dim.perguntas.length; i++) {
      var marcado = document.querySelector('input[name="' + dim.perguntas[i].id + '"]:checked');
      if (!marcado) { erro("erro-dim", "Responda todas as perguntas desta etapa."); return; }
      estado.respostas[dim.perguntas[i].id] = marcado.value;
    }
    if (estado.dim < D.dimensoes.length - 1) { estado.dim++; renderDim(); }
    else { mostrar("tela-envio"); }
  });

  $("btn-voltar").addEventListener("click", function () {
    if (estado.dim === 0) { mostrar("tela-perfil"); return; }
    estado.dim--; renderDim();
  });
  $("btn-voltar-envio").addEventListener("click", function () { renderDim(); });

  // ---------- envio
  $("btn-enviar").addEventListener("click", function () {
    if (!$("consentimento").checked) { erro("erro-envio", "Para ver o resultado, é preciso marcar a autorização."); return; }
    erro("erro-envio", "");
    var b = $("btn-enviar");
    b.disabled = true; b.textContent = "Calculando…";
    chamar({
      acao: "enviar", perfil: estado.perfil, respostas: estado.respostas,
      consentimento: true, hp: $("form-perfil").site.value,
    }).then(function (r) {
      if (r.ok && r.resultado) { estado.enviado = true; mostrarResultado(r.resultado); return; }
      b.disabled = false; b.textContent = "Ver meu resultado";
      if (r.erro === "convite_invalido") erro("erro-envio", "Este convite expirou ou já foi utilizado. Fale com a Polímata.");
      else if (r.erro === "dados_invalidos") erro("erro-envio", "Alguma informação não foi aceita. Volte e confira os dados.");
      else erro("erro-envio", "Não foi possível enviar agora. Tente novamente em instantes.");
    }).catch(function () {
      b.disabled = false; b.textContent = "Ver meu resultado";
      erro("erro-envio", "Sem conexão. Verifique a internet e tente novamente.");
    });
  });

  function mostrarResultado(res) {
    $("res-empresa").textContent = estado.perfil.empresa;
    $("res-codigo").textContent = res.nivel.codigo;
    $("res-nome").textContent = res.nivel.nome;
    $("res-descricao").textContent = res.nivel.descricao;
    document.querySelectorAll(".regua-passo").forEach(function (p) {
      p.classList.toggle("atual", p.getAttribute("data-n") === res.nivel.codigo);
    });

    var barras = $("res-dimensoes");
    barras.textContent = "";
    res.dimensoes.forEach(function (d) {
      var linha = document.createElement("div");
      linha.className = "barra-linha";
      var nome = document.createElement("span");
      nome.className = "barra-nome"; nome.textContent = d.nome;
      var trilho = document.createElement("div");
      trilho.className = "barra-trilho";
      var cheio = document.createElement("div");
      cheio.className = "barra-cheia";
      cheio.style.width = (d.pct === null ? 0 : d.pct) + "%";
      trilho.appendChild(cheio);
      var val = document.createElement("span");
      val.className = "barra-valor"; val.textContent = d.pct === null ? "n/a" : d.pct + "%";
      linha.appendChild(nome); linha.appendChild(trilho); linha.appendChild(val);
      barras.appendChild(linha);
    });

    var ol = $("res-prioridades");
    ol.textContent = "";
    res.prioridades.forEach(function (p) {
      var li = document.createElement("li");
      var h = document.createElement("strong"); h.textContent = p.nome;
      var t = document.createElement("p"); t.textContent = p.risco;
      li.appendChild(h); li.appendChild(t);
      ol.appendChild(li);
    });

    var msg = "Olá, Juliana! Concluí o Diagnóstico de Governança da " + estado.perfil.empresa + " e gostaria de agendar a devolutiva.";
    $("btn-devolutiva").href = "https://wa.me/5519997793378?text=" + encodeURIComponent(msg);
    mostrar("tela-resultado");
  }
})();
