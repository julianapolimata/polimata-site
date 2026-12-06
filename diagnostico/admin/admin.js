(function () {
  "use strict";

  var URL_SUPA = "https://euktswsroqgvewzqappq.supabase.co";
  // Chave pública (anon): feita para ficar no navegador. O acesso aos dados
  // depende do login + 2º fator, validados no servidor.
  var CHAVE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV1a3Rzd3Nyb3FndmV3enFhcHBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwNTUyNTEsImV4cCI6MjA5MjYzMTI1MX0.FEHirX911DLZMhL6iScK1GpKmDLbTVLns-6mzUfVp0Y";
  var sb = window.supabase.createClient(URL_SUPA, CHAVE_ANON, {
    auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, storageKey: "polimata-diagnostico-admin" },
  });

  var NIVEL = {};
  var STATUS = { novo: "Novo", contatado: "Contatado", devolutiva: "Devolutiva feita", proposta: "Proposta enviada", cliente: "Virou cliente", descartado: "Descartado" };
  var ROTULO = {
    cargo: { socio: "Sócio(a)/proprietário(a)", diretor: "Diretor(a)", gestor: "Gestor(a)", assessor: "Contador(a)/assessor(a) externo(a)", outro: "Outro" },
    segmento: { industria: "Indústria", comercio: "Comércio", servicos: "Serviços", construcao: "Construção", agro: "Agronegócio", saude: "Saúde", tecnologia: "Tecnologia", outro: "Outro" },
    funcionarios: { ate9: "Até 9", "10a49": "10 a 49", "50a99": "50 a 99", "100a249": "100 a 249", "250a499": "250 a 499", "500mais": "500+" },
    cnpjs: { "1": "1", "2a3": "2 a 3", "4mais": "4 ou mais" },
    propriedade: { A1: "A1 · Sócio único", A2: "A2 · Dois ou mais sócios", A3: "A3 · Empresa familiar" },
    fase: { B1: "B1 · Centralizada", B2: "B2 · Compartilhada", B3: "B3 · Profissionalizada" },
    familia: { C0: "C0 · Não familiar", C1: "C1 · Fundadores", C2: "C2 · 2ª geração", C3: "C3 · 3ª geração ou ramos" },
    faturamento: { ate360k: "Até R$ 360 mil (ME)", "360ka4_8": "R$ 360 mil a 4,8 mi (EPP)", "4_8a78": "R$ 4,8 a 78 mi (Presumido possível)", "78a300": "R$ 78 a 300 mi (Lucro Real)", "300mais": "Acima de R$ 300 mi (grande porte)" },
    motivacao: { crescimento: "Crescimento", organizacao: "Organizar a gestão", financeiro: "Organizar as finanças", sucessao: "Sucessão", socio_investidor: "Sócio/investidor", exigencia: "Exigência externa", outro: "Outro" },
  };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function mostrar(id) {
    document.querySelectorAll(".tela").forEach(function (t) { t.classList.add("oculto"); });
    $(id).classList.remove("oculto");
  }
  function erro(id, msg) { var e = $(id); e.textContent = msg || ""; e.classList.toggle("oculto", !msg); }
  function data(d) { return d ? new Date(d).toLocaleDateString("pt-BR") : ""; }

  var fatorId = null;

  // ---------- fluxo de entrada
  async function decidir() {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) { mostrar("tela-login"); return; }
    $("btn-sair").classList.remove("oculto");
    var aal = (await sb.auth.mfa.getAuthenticatorAssuranceLevel()).data;
    if (aal && aal.currentLevel === "aal2") { carregar(); return; }
    var fatores = (await sb.auth.mfa.listFactors()).data;
    var totp = fatores && fatores.totp && fatores.totp[0];
    if (totp) { fatorId = totp.id; mostrar("tela-mfa"); return; }
    // primeira vez: cadastra o aplicativo autenticador
    var r = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Polimata " + Date.now() });
    if (r.error) { erro("erro-geral", "Não foi possível iniciar a verificação em duas etapas."); return; }
    fatorId = r.data.id;
    $("mfa-qr").src = r.data.totp.qr_code;
    $("mfa-segredo").textContent = r.data.totp.secret;
    mostrar("tela-mfa-cadastro");
  }

  $("form-login").addEventListener("submit", async function (e) {
    e.preventDefault();
    erro("erro-login", "");
    var r = await sb.auth.signInWithPassword({ email: this.email.value.trim(), password: this.senha.value });
    this.senha.value = "";
    if (r.error) { erro("erro-login", "E-mail ou senha incorretos."); return; }
    decidir();
  });

  async function verificar(codigo, erroId) {
    if (!/^\d{6}$/.test(codigo)) { erro(erroId, "Digite os 6 dígitos."); return; }
    var r = await sb.auth.mfa.challengeAndVerify({ factorId: fatorId, code: codigo });
    if (r.error) { erro(erroId, "Código inválido ou expirado. Tente o próximo código."); return; }
    erro(erroId, "");
    carregar();
  }
  $("form-mfa").addEventListener("submit", function (e) { e.preventDefault(); verificar(this.codigo.value.trim(), "erro-mfa"); });
  $("form-mfa-cadastro").addEventListener("submit", function (e) { e.preventDefault(); verificar(this.codigo.value.trim(), "erro-mfa-cadastro"); });

  $("btn-sair").addEventListener("click", async function () { await sb.auth.signOut(); location.reload(); });

  // ---------- chamadas à função restrita
  async function api(corpo) {
    var r = await sb.functions.invoke("diagnostico-admin", { body: corpo });
    if (r.error) {
      var st = r.error.context && r.error.context.status;
      if (st === 401 || st === 403) { erro("erro-geral", "Sessão sem permissão. Entre novamente."); await sb.auth.signOut(); mostrar("tela-login"); }
      else erro("erro-geral", "Falha ao falar com o servidor. Tente novamente.");
      throw r.error;
    }
    erro("erro-geral", "");
    return r.data;
  }

  // ---------- painel
  var dados = { respostas: [], convites: [] };

  async function carregar() {
    var d = await api({ acao: "listar" });
    dados = d;
    renderRespostas(); renderConvites();
    mostrar("tela-painel");
  }

  document.querySelectorAll(".aba").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".aba").forEach(function (x) { x.classList.toggle("ativa", x === b); });
      ["respostas", "convites", "novo"].forEach(function (a) { $("aba-" + a).classList.toggle("oculto", a !== b.dataset.aba); });
    });
  });

  function renderRespostas() {
    var tb = $("tb-respostas"); tb.textContent = "";
    dados.respostas.forEach(function (r) {
      var tr = el("tr", "clicavel");
      tr.appendChild(el("td", null, data(r.criado_em)));
      tr.appendChild(el("td", null, r.empresa));
      tr.appendChild(el("td", null, r.nome));
      tr.appendChild(el("td", null, r.nivel + " (" + r.pct + "%)"));
      tr.appendChild(el("td", null, r.alertas ? "⚠ " + r.alertas : "—"));
      tr.appendChild(el("td", null, STATUS[r.status] || r.status));
      tr.addEventListener("click", function () { abrir(r.id); });
      tb.appendChild(tr);
    });
    $("vazio-respostas").textContent = dados.respostas.length ? "" : "Nenhum diagnóstico recebido ainda.";
  }

  function situacao(c) {
    if (c.usado_em) return "Respondido em " + data(c.usado_em);
    if (c.cancelado_em) return "Cancelado";
    if (new Date(c.expira_em) < new Date()) return "Expirado";
    return "Aguardando (até " + data(c.expira_em) + ")";
  }

  function renderConvites() {
    var tb = $("tb-convites"); tb.textContent = "";
    dados.convites.forEach(function (c) {
      var tr = el("tr");
      tr.appendChild(el("td", null, data(c.criado_em)));
      tr.appendChild(el("td", null, c.empresa || "—"));
      tr.appendChild(el("td", null, [c.contato_nome, c.contato_email].filter(Boolean).join(" · ") || "—"));
      tr.appendChild(el("td", null, situacao(c)));
      var td = el("td", "acoes-convite");
      if (!c.usado_em && !c.cancelado_em && new Date(c.expira_em) > new Date()) {
        var b = el("button", "btn btn-secundario btn-pequeno", "Cancelar");
        b.type = "button";
        b.addEventListener("click", async function () {
          if (!confirm("Cancelar este convite? O link deixará de funcionar.")) return;
          await api({ acao: "cancelar_convite", id: c.id }); carregar();
        });
        td.appendChild(b);
        var rb = el("button", "btn btn-secundario btn-pequeno", "Reenviar e-mail");
        rb.type = "button";
        rb.addEventListener("click", async function () {
          if (!confirm("Reenviar o convite para " + c.contato_email + "? Um novo link será enviado e o anterior deixará de funcionar.")) return;
          rb.disabled = true;
          var r = null;
          try { r = await api({ acao: "reenviar_convite", id: c.id }); } catch (e) { /* mensagem abaixo */ }
          rb.disabled = false;
          if (r && r.email_enviado) { alert("Convite reenviado para " + c.contato_email + "."); }
          else if (r && r.link) { mostrarLink(r.link, false, c.contato_email); }
          else { alert("Não foi possível reenviar este convite."); }
        });
        td.appendChild(rb);
      }
      tr.appendChild(td);
      tb.appendChild(tr);
    });
  }

  // O botão diz o que vai acontecer: enviar por e-mail ou só criar o link
  function rotuloCriar() { $("btn-criar-convite").textContent = $("form-convite").enviar_email.checked ? "Enviar convite" : "Criar link"; }
  $("form-convite").enviar_email.addEventListener("change", rotuloCriar);

  $("form-convite").addEventListener("submit", async function (e) {
    e.preventDefault();
    var f = this, b = $("btn-criar-convite");
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(f.contato_email.value.trim())) { erro("erro-convite", "Informe o e-mail do contato: o convite é exclusivo dele."); return; }
    erro("erro-convite", "");
    b.disabled = true; b.textContent = f.enviar_email.checked ? "Enviando…" : "Criando…";
    var r = null;
    try {
      r = await api({
        acao: "criar_convite", contato_nome: f.contato_nome.value, contato_email: f.contato_email.value,
        empresa: f.empresa.value, observacao: f.observacao.value, validade_dias: Number(f.validade_dias.value),
        enviar_email: f.enviar_email.checked,
      });
    } catch (e2) { /* mensagem abaixo */ }
    b.disabled = false; rotuloCriar();
    if (!r || !r.link) { erro("erro-convite", "Não foi possível criar o convite. Tente novamente."); return; }
    mostrarLink(r.link, r.email_enviado, f.contato_email.value.trim(), r.expira_em);
    f.reset(); rotuloCriar();
    var d = await api({ acao: "listar" }); dados = d; renderRespostas(); renderConvites();
  });

  $("btn-outro-convite").addEventListener("click", function () {
    $("convite-gerado").classList.add("oculto");
    $("form-convite").classList.remove("oculto");
  });

  // Um card só com o resultado: situação do envio, link e próximos passos.
  // email_enviado: true (enviado), false (falhou), null (não pedido)
  function mostrarLink(link, enviado, para, expira) {
    $("link-gerado").textContent = link;
    var a = $("aviso-envio");
    a.classList.toggle("erro", enviado === false);
    a.textContent = enviado ? "✓ Convite enviado por e-mail"
      : enviado === false ? "O convite foi criado, mas o e-mail não foi enviado"
      : "✓ Convite criado";
    var validade = expira ? " · vale até " + new Date(expira).toLocaleDateString("pt-BR") : "";
    $("convite-detalhe").textContent = (enviado === false ? "Copie o link abaixo e envie para " : "Para ") + para + validade;
    document.querySelector('.aba[data-aba="novo"]').click();
    $("form-convite").classList.add("oculto");
    $("convite-gerado").classList.remove("oculto");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("btn-copiar").addEventListener("click", function () {
    navigator.clipboard.writeText($("link-gerado").textContent).then(function () {
      $("btn-copiar").textContent = "Copiado!";
      setTimeout(function () { $("btn-copiar").textContent = "Copiar link"; }, 2000);
    });
  });

  // ---------- detalhe de uma resposta
  $("btn-voltar-lista").addEventListener("click", function () { carregar(); });

  function rot(campo, v) { return (ROTULO[campo] && ROTULO[campo][v]) || v || "—"; }

  async function abrir(id) {
    var r = (await api({ acao: "detalhe", id: id })).resposta;
    var p = r.perfil, ri = r.relatorio_interno;
    $("det-empresa").textContent = p.empresa;
    var c = $("det-conteudo"); c.textContent = "";

    // Alertas-sentinela
    if (ri.alertas.length) {
      c.appendChild(el("h2", null, "Alertas"));
      ri.alertas.forEach(function (a) { c.appendChild(el("div", "alerta", a.pergunta + " · " + a.alerta)); });
    }

    // Perfil
    var cx = el("div", "caixa");
    cx.appendChild(el("h3", null, "Perfil"));
    var dl = el("dl", "dl");
    [["Contato", p.nome + " · " + rot("cargo", p.cargo)], ["E-mail", p.email], ["WhatsApp", p.whatsapp || "—"],
     ["Cidade/UF", p.cidade_uf], ["Segmento", rot("segmento", p.segmento)], ["Colaboradores", rot("funcionarios", p.funcionarios)],
     ["CNPJs no grupo", rot("cnpjs", p.cnpjs)], ["Propriedade", rot("propriedade", p.propriedade)], ["Fase", rot("fase", p.fase)], ["Família", rot("familia", p.familia)],
     ["Faturamento", rot("faturamento", p.faturamento)],
     ["CNPJ", p.cnpj ? p.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : "—"],
     ["Razão social", p.receita ? p.receita.razao_social || "—" : "Consulta à Receita indisponível no envio"],
     ["Atividade (CNAE)", p.receita && p.receita.cnae ? p.receita.cnae + " · " + (p.receita.cnae_descricao || "") : "—"],
     ["Situação cadastral", p.receita ? p.receita.situacao || "—" : "—"],
     ["Abertura", p.receita && p.receita.abertura ? new Date(p.receita.abertura + "T12:00:00").toLocaleDateString("pt-BR") : "—"],
     ["Porte (Receita)", p.receita ? p.receita.porte || "—" : "—"],
     ["Sócios no cadastro", p.receita && p.receita.qtd_socios != null ? String(p.receita.qtd_socios) : "—"],
     ["Motivação", p.motivacao.map(function (m) { return rot("motivacao", m); }).join(", ") + (p.motivacao_outro ? " (" + p.motivacao_outro + ")" : "")],
     ["Recebido em", new Date(r.criado_em).toLocaleString("pt-BR")], ["Apagar após", data(r.apagar_apos) + " (se não virar cliente)"]
    ].forEach(function (x) { dl.appendChild(el("dt", null, x[0])); dl.appendChild(el("dd", null, x[1])); });
    cx.appendChild(dl);
    c.appendChild(cx);

    // Resultado
    c.appendChild(el("h2", null, "Resultado: " + ri.nivel + " · aderência " + ri.geral_pct + "%"));
    if (ri.prioridades && ri.prioridades.length) c.appendChild(el("p", null, "Prioridades mostradas ao cliente: " + ri.prioridades.join(", ")));
    var barras = el("div", "barras");
    ri.dimensoes.forEach(function (d) {
      var linha = el("div", "barra-linha");
      linha.appendChild(el("span", "barra-nome", d.nome));
      var t = el("div", "barra-trilho"); var ch = el("div", "barra-cheia"); ch.style.width = (d.pct || 0) + "%"; t.appendChild(ch);
      linha.appendChild(t);
      linha.appendChild(el("span", "barra-valor", d.pct === null ? "n/a" : String(d.pct)));
      barras.appendChild(linha);
    });
    c.appendChild(barras);

    // Serviços sugeridos
    c.appendChild(el("h2", null, "Serviços ligados às lacunas"));
    var ul = el("ul", "lista-check");
    ri.servicos_sugeridos.forEach(function (s) { ul.appendChild(el("li", null, s)); });
    if (!ri.servicos_sugeridos.length) ul.appendChild(el("li", null, "Nenhuma lacuna relevante declarada."));
    c.appendChild(ul);
    if (ri.nao_sei.length) c.appendChild(el("p", "discreto", "Respondeu \"Não sei\" em: " + ri.nao_sei.join(", ")));

    // Respostas, pergunta a pergunta
    c.appendChild(el("h2", null, "Respostas"));
    var tab = el("table", "tabela"); var tbody = el("tbody");
    // Até a v8, a escala tinha 5 níveis (0 a 4); a partir da v9, 4 níveis (0 a 3)
    var escalaAntiga = Number((String(ri.versao || "").match(/-v(\d+)$/) || [0, 0])[1]) < 9;
    window.DIAG.dimensoes.forEach(function (d) {
      var h = el("tr"); var th = el("th", null, d.nome); th.colSpan = 2; h.appendChild(th); tbody.appendChild(h);
      d.perguntas.forEach(function (q) {
        var tr = el("tr");
        tr.appendChild(el("td", null, q.id + " " + q.t));
        var v = r.respostas[q.id];
        var txt = v === undefined ? "— (não conta para o perfil)" : v === "ns" ? "Não sei"
          : escalaAntiga ? "Nível " + v + " de 0 a 4 (versão anterior)" : v + " · " + q.o[Number(v)];
        tr.appendChild(el("td", null, txt));
        tbody.appendChild(tr);
      });
    });
    tab.appendChild(tbody);
    var rol = el("div", "rolagem"); rol.appendChild(tab); c.appendChild(rol);

    // Acompanhamento
    var ac = el("div", "caixa");
    ac.appendChild(el("h3", null, "Acompanhamento"));
    var sel = el("select");
    Object.keys(STATUS).forEach(function (k) { var o = el("option", null, STATUS[k]); o.value = k; if (k === r.status) o.selected = true; sel.appendChild(o); });
    var nota = el("textarea"); nota.rows = 4; nota.maxLength = 5000; nota.value = r.anotacoes || ""; nota.placeholder = "Anotações internas";
    var salvar = el("button", "btn btn-primario", "Salvar"); salvar.type = "button";
    salvar.addEventListener("click", async function () {
      await api({ acao: "atualizar", id: r.id, status: sel.value, anotacoes: nota.value });
      salvar.textContent = "Salvo"; setTimeout(function () { salvar.textContent = "Salvar"; }, 1500);
    });
    var apagar = el("button", "btn btn-secundario", "Apagar dados (pedido do titular)"); apagar.type = "button";
    apagar.addEventListener("click", async function () {
      if (!confirm("Apagar definitivamente este diagnóstico e o convite ligado a ele? Não há como desfazer.")) return;
      await api({ acao: "apagar", id: r.id }); carregar();
    });
    ac.appendChild(sel); ac.appendChild(el("br")); ac.appendChild(el("br")); ac.appendChild(nota);
    var acoes = el("div", "acoes"); acoes.appendChild(apagar); acoes.appendChild(salvar); ac.appendChild(acoes);
    c.appendChild(ac);

    mostrar("tela-detalhe");
    window.scrollTo(0, 0);
  }

  decidir();
})();
