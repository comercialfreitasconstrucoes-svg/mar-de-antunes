/* Portal do corretor da Freitas Construções */
(function () {
  "use strict";
  var API = "/api/portal/", K = "portal_corretor", app = document.getElementById("app"), D = null, U = null;
  var IC = {
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    volta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    ant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg>',
    prox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    grupo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 012.89 6.99c0 5.45-4.44 9.88-9.88 9.88zm8.41-18.3A11.81 11.81 0 0012.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 005.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>'
  };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function post(r, b) { return fetch(API + r, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then(function (x) { return x.json().then(function (j) { j._st = x.status; return j; }); }); }
  function ev(tipo, item) { if (U && U.token) post("evento", { token: U.token, tipo: tipo, item: item }).catch(function () {}); }
  function btn(rot, info, href, nome, cheio) {
    var a = el("a", "btn" + (cheio ? " cheio" : "")); a.href = href;
    if (nome) a.setAttribute("download", nome); else { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = (nome ? IC.dl : IC.seta); a.appendChild(el("span", "", rot)); if (info) a.appendChild(el("small", "", info));
    return a;
  }
  function nomeArq(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* ---------- cadastro ---------- */
  function telFmt(v) { var d = v.replace(/\D/g, "").slice(0, 11); if (d.length > 6) return "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4); if (d.length > 2) return "(" + d.slice(0, 2) + ") " + d.slice(2); return d; }
  function gate(aviso) {
    document.title = "Portal do Corretor | Freitas Construções";
    app.innerHTML = "";
    var g = el("section", "gate"), w = el("div", "wrap"), b = el("form", "box"); b.noValidate = true;
    var lg = el("img", "glogo"); lg.src = "m/logos/freitas.png"; lg.alt = "Freitas Construções"; b.appendChild(lg);
    b.appendChild(el("p", "kicker", "Freitas Construções · Portal do corretor"));
    b.appendChild(el("h1", "", "Boas-vindas, parceiro"));
    b.appendChild(el("p", "desc", "Cadastre-se uma vez para acessar materiais, tabelas e disponibilidade de todos os empreendimentos da Freitas."));
    var campos = [["nome", "Nome completo", "text", "name", ""], ["creci", "CRECI", "text", "off", ""], ["tel", "WhatsApp", "tel", "tel", ""], ["email", "E-mail", "email", "email", ""]];
    var inp = {};
    campos.forEach(function (c) {
      var f = el("div", "f"), l = el("label"); l.htmlFor = "c_" + c[0]; l.textContent = c[1];
      if (c[4]) l.appendChild(el("small", "", c[4]));
      var i = el("input"); i.id = "c_" + c[0]; i.type = c[2]; i.autocomplete = c[3];
      if (c[0] === "tel") { i.inputMode = "tel"; i.placeholder = "(81) 90000-0000"; i.addEventListener("input", function () { i.value = telFmt(i.value); }); }
      if (c[0] === "email") i.placeholder = "nome@email.com";
      f.appendChild(l); f.appendChild(i); b.appendChild(f); inp[c[0]] = i;
    });
    var er = el("p", "err", aviso || ""); er.setAttribute("role", "alert");
    var go = el("button", "btn cheio"); go.type = "submit"; go.style.marginTop = "20px"; go.style.justifyContent = "center"; go.textContent = "Acessar o portal";
    b.appendChild(go); b.appendChild(er);
    b.appendChild(el("p", "lgpd", "Seu acesso fica lembrado neste aparelho. Seus dados são usados só pelo comercial da Freitas para falar com você sobre os empreendimentos."));
    b.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = { nome: inp.nome.value.trim(), creci: inp.creci.value.trim(), tel: inp.tel.value.replace(/\D/g, ""), email: inp.email.value.trim() };
      if (v.nome.length < 3) { er.textContent = "Informe seu nome completo."; inp.nome.focus(); return; }
      if (v.tel.length < 10) { er.textContent = "Informe seu WhatsApp com DDD."; inp.tel.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) { er.textContent = "Informe um e-mail válido."; inp.email.focus(); return; }
      er.textContent = ""; go.disabled = true; go.textContent = "Entrando…";
      post("cadastro", v).then(function (j) {
        if (j.ok) { U = { token: j.token, nome: j.nome }; ls(K, U); rota(); }
        else { er.textContent = j.erro === "bloqueado" ? "Acesso não liberado. Fale com o comercial da Freitas." : "Confira os dados e tente de novo."; }
      }).catch(function () { er.textContent = "Sem conexão. Tente de novo."; })
        .then(function () { go.disabled = false; go.textContent = "Acessar o portal"; });
    });
    w.appendChild(b); g.appendChild(w); app.appendChild(g);
  }

  /* ---------- estrutura ---------- */
  function topo(voltar) {
    var t = el("header", "top"), w = el("div", "wrap");
    var br = el("a", "brand"); br.href = "#"; br.innerHTML = '<img class="lg" src="m/logos/freitas.png" alt="Freitas Construções">'; br.appendChild(el("span", "bx", "PORTAL DO CORRETOR"));
    w.appendChild(br); w.appendChild(el("span", "sp"));
    if (voltar) { var v = el("a", "back"); v.href = "#"; v.innerHTML = IC.volta; v.appendChild(el("span", "", "Voltar")); w.appendChild(v); }
    t.appendChild(w); return t;
  }
  function rodape() {
    var f = el("footer"), w = el("div", "wrap"), c = D.contato;
    var lst = el("div", "ctt");
    [["Vendas", c], ["Locação", D.contatoLocacao]].forEach(function (x) {
      if (!x[1]) return;
      var r = el("p", "ctl"); r.appendChild(el("span", "ctk", x[0])); r.appendChild(el("span", "ctd", "·"));
      var a = el("a", "", x[1].fmt); a.href = "https://wa.me/" + x[1].tel; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", "WhatsApp de " + x[1].nome + ": " + x[1].fmt); r.appendChild(a);
      r.appendChild(el("span", "ctd", "·")); r.appendChild(el("span", "ctn", x[1].nome)); lst.appendChild(r);
    });
    var p3 = el("p", "", "Freitas Construções · 68 anos construindo em Pernambuco.");
    w.appendChild(lst); w.appendChild(p3); f.appendChild(w); return f;
  }

  /* ---------- início ---------- */
  function inicio() {
    document.title = "Portal do Corretor | Freitas Construções";
    document.body.classList.remove("ap", "nacapa"); AP = null;
    app.innerHTML = ""; app.appendChild(topo(false));
    var m = el("main", "wrap"), h = el("section", "hero");
    h.appendChild(el("p", "kicker", "Freitas Construções · 68 anos"));
    h.appendChild(el("h1", "", "Portal do corretor"));
    h.appendChild(el("p", "ola", "Seja bem-vindo(a), " + (U.nome || "").split(" ")[0] + "!"));
    h.appendChild(el("p", "ola", "Aqui você encontra tudo sobre os empreendimentos da Freitas: apresentações, fotos, tabelas e disponibilidade atualizada, prontos para você mostrar aos seus clientes."));
    var g = el("a", "grupo"); g.href = D.grupo; g.target = "_blank"; g.rel = "noopener";
    var ic = el("span", "ic"); ic.innerHTML = IC.grupo; g.appendChild(ic);
    var gt = el("span"); gt.appendChild(el("b", "", "Grupo da Freitas no WhatsApp")); gt.appendChild(el("span", "", "Onde compartilhamos novidades. Entre e fique por dentro.")); g.appendChild(gt);
    var ga = el("span", "ar"); ga.innerHTML = IC.seta; ga.firstChild.style.width = "20px"; g.appendChild(ga);
    g.addEventListener("click", function () { ev("grupo", "whatsapp"); });
    h.appendChild(g); m.appendChild(h);
    [["venda", "Venda", null], ["locacao", "Locação", ["Comercial", "Residencial"]]].forEach(function (cn) {
      var s = el("section", "canal"); s.appendChild(el("p", "kicker", cn[1])); s.appendChild(el("h2", "", cn[0] === "venda" ? "Empreendimentos à venda" : "Imóveis para locação"));
      (cn[2] || [null]).forEach(function (sub) {
        if (sub) s.appendChild(el("p", "sub", sub));
        var cs = el("div", "cards");
        D.emps.filter(function (e) { return e.canal === cn[0] && (!sub || e.sub === sub); }).forEach(function (e) {
          var a = el("a", "card"); a.href = "#" + e.id;
          var im = el("div", "im"); if (e.capa) im.style.backgroundImage = "url('" + e.capa + "')"; else im.appendChild(el("div", "ph", "Freitas"));
          if (e.tag) im.appendChild(el("span", "tg", e.tag));
          var tx = el("div", "tx"); tx.appendChild(el("b", "", e.nome)); tx.appendChild(el("span", "", e.local));
          a.appendChild(im); a.appendChild(tx); cs.appendChild(a);
        });
        s.appendChild(cs);
      });
      m.appendChild(s);
    });
    app.appendChild(m); app.appendChild(rodape()); scrollTo(0, 0);
  }

  /* ---------- empreendimento: apresentação por etapas ---------- */
  var AP = null;
  function conteudo(sc, s, e, ultimo) {
    var base = nomeArq(e.nome + " " + s.titulo);
    if (s.tipo === "multi") {
      s.partes.forEach(function (p) { var bl = el("div", "parte"); bl.appendChild(el("h3", "", p.titulo)); if (p.desc) bl.appendChild(el("p", "desc", p.desc)); conteudo(bl, p, e, false); sc.appendChild(bl); });
      if (ultimo) contato(sc, e); return;
    }
    if (s.tipo === "video") {
      var md = el("div", "media"), vd = el("video"); vd.controls = true; vd.playsInline = true; vd.preload = "none"; vd.poster = s.poster; vd.src = s.mp4; md.appendChild(vd); sc.appendChild(md);
      vd.addEventListener("play", function () { ev("video", e.id + ":" + s.titulo); }, { once: true });
      var b1 = el("div", "btns"); b1.appendChild(rastro(btn("Baixar vídeo", "MP4 · " + String(s.mb).replace(".", ",") + " MB", s.mp4, base + ".mp4"), e, s)); sc.appendChild(b1);
    } else if (s.tipo === "book") {
      livro(sc, s); var b2 = el("div", "btns"); b2.appendChild(rastro(btn("Baixar em PDF", s.paginas.length + " págs · " + String(s.mb).replace(".", ",") + " MB", s.pdf, base + ".pdf"), e, s)); sc.appendChild(b2);
    } else if (s.tipo === "fotos") {
      var gr = el("div", "grid" + (/planta/i.test(s.titulo) ? " planta" : ""));
      s.itens.forEach(function (f, k) { var bt = el("button"); bt.type = "button"; bt.setAttribute("aria-label", "Ampliar foto " + (k + 1)); var im = el("img"); im.loading = "lazy"; im.src = f.t; im.alt = ""; bt.appendChild(im); bt.addEventListener("click", function () { visor(s, k); }); gr.appendChild(bt); });
      sc.appendChild(gr); var b3 = el("div", "btns"); b3.appendChild(rastro(btn(s.itens.length > 1 ? "Baixar todas" : "Baixar", s.itens.length + (s.itens.length > 1 ? " fotos · " : " foto · ") + String(s.mb).replace(".", ",") + " MB", s.zip, base + ".zip"), e, s)); sc.appendChild(b3);
    } else if (s.tipo === "tabelas") {
      var tg = el("div", "tabs");
      s.itens.forEach(function (t) { var a = el("a", "tab"); a.href = t.pdf; a.setAttribute("download", nomeArq(t.rotulo) + ".pdf"); var pv = el("div", "pv"); pv.style.backgroundImage = "url('" + t.previa + "')"; var tt = el("div", "tt"); tt.appendChild(el("span", "", t.rotulo)); tt.insertAdjacentHTML("beforeend", IC.dl); a.appendChild(pv); a.appendChild(tt); a.addEventListener("click", function () { ev("download", e.id + ":" + t.rotulo); }); tg.appendChild(a); });
      sc.appendChild(tg);
    } else if (s.tipo === "consulta") {
      var C2 = D.contatoLocacao || D.contato, nm = C2.nome.split(" ")[0];
      var cb = el("div", "consulta");
      cb.appendChild(el("p", "ck", "Consultar disponibilidade"));
      cb.appendChild(el("p", "", s.texto || ""));
      var bl2 = el("div", "btns");
      var msg = "Olá, " + nm + "! Sou corretor(a) e quero consultar a disponibilidade e os valores de locação no " + e.nome + ".";
      var wa = btn("Consultar com a " + nm, null, "https://wa.me/" + C2.tel + "?text=" + encodeURIComponent(msg), null, true);
      wa.addEventListener("click", function () { ev("contato", e.id + ":disponibilidade"); });
      bl2.appendChild(wa); cb.appendChild(bl2); cb.appendChild(el("p", "cn", "WhatsApp da locação: " + C2.fmt)); sc.appendChild(cb);
      if (ultimo) { var q2 = el("div", "quiet"), v2 = el("a"); v2.href = "#"; v2.appendChild(document.createTextNode("Ver outros empreendimentos")); v2.appendChild(el("small", "", "Portal do corretor")); q2.appendChild(v2); sc.appendChild(q2); }
      return;
    } else if (s.tipo === "tabela-ao-vivo") {
      if (s.link) { var bl = el("div", "btns"); var lk = btn("Ver disponibilidade e valores", "ao vivo", s.link, null, true); lk.addEventListener("click", function () { ev("abriu", e.id + ":disponibilidade"); }); bl.appendChild(lk); sc.appendChild(bl); }
      tabelaAoVivo(sc, e);
    }
    if (ultimo) contato(sc, e);
  }
  function contato(sc, e) {
    var loc = e.canal === "locacao" && D.contatoLocacao, C = loc ? D.contatoLocacao : D.contato;
    var q = el("div", "quiet");
    var txt = loc ? "Olá! Sou corretor(a) e tenho um cliente interessado em locação no " + e.nome + "." : "Olá, Érica! Sou corretor(a) e tenho interesse no " + e.nome + ".";
    var a = el("a"); a.href = "https://wa.me/" + C.tel + "?text=" + encodeURIComponent(txt); a.target = "_blank"; a.rel = "noopener";
    a.appendChild(document.createTextNode(loc ? "Falar com a locação da Freitas" : "Reservar com " + C.nome.split(" ")[0] + " (comercial da Freitas)")); a.appendChild(el("small", "", C.fmt));
    a.addEventListener("click", function () { ev("contato", e.id); });
    var v = el("a"); v.href = "#"; v.appendChild(document.createTextNode("Ver outros empreendimentos")); v.appendChild(el("small", "", "Portal do corretor"));
    q.appendChild(a); q.appendChild(v); sc.appendChild(q);
  }
  function emp(e) {
    document.title = e.nome + " | Portal do Corretor Freitas";
    ev("abriu", e.id);
    var N = e.secoes.length, cur = 0, chs = [];
    app.innerHTML = ""; document.body.classList.add("ap");
    /* topo */
    var tp = el("header", "atop"), bk = el("a", "aback"); bk.href = "#"; bk.innerHTML = IC.volta; bk.appendChild(el("span", "", "Portal"));
    var nm = el("span", "anome", e.nome);
    var ib = el("button", "idxbtn"); ib.type = "button"; ib.appendChild(document.createTextNode("Índice")); ib.appendChild(el("i"));
    tp.appendChild(bk); tp.appendChild(nm); tp.appendChild(ib); app.appendChild(tp);
    /* progresso */
    var pg = el("div", "progress"), sg = el("div", "segs"); sg.style.gridTemplateColumns = "repeat(" + N + ",minmax(0,1fr))";
    for (var i = 0; i < N; i++) sg.appendChild(el("i", i === N - 1 ? "last" : ""));
    var sl = el("div", "slab"), sl1 = el("span"), sl2 = el("span", "v", N + " · " + e.secoes[N - 1].titulo);
    sl.appendChild(sl1); sl.appendChild(sl2); pg.appendChild(sg); pg.appendChild(sl); app.appendChild(pg);
    /* capa */
    var cv = el("section", "ch open"), bgx = el("div", "bg"); if (e.capa) bgx.style.backgroundImage = "url('" + e.capa + "')"; cv.appendChild(bgx);
    var ci = el("div", "in");
    if (e.logo) { var lg = el("img", "mark" + (e.id === "mar-de-antunes" ? "" : " sm")); lg.src = e.logo; lg.alt = e.nome; ci.appendChild(lg); } else ci.appendChild(el("h1", "nomecapa", e.nome));
    ci.appendChild(el("p", "for", "Material exclusivo para " + ((U && U.nome) || "").split(" ")[0]));
    ci.appendChild(el("p", "local", e.local));
    if (e.status) ci.appendChild(el("p", "status", e.status));
    if (e.resumo) ci.appendChild(el("p", "desc", e.resumo));
    if (N) {
      var st = el("button", "start"); st.type = "button"; st.appendChild(el("span", "", "Iniciar apresentação")); var cc = el("span", "c"); cc.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'; st.appendChild(cc);
      st.onclick = function () { ir(1); }; ci.appendChild(st);
      ci.appendChild(el("p", "plantit", N + (N === 1 ? " etapa" : " etapas") + " · toque para ir direto"));
      var ol = el("ol", "plan");
      e.secoes.forEach(function (s, k) { var li = el("li", k === N - 1 ? "v" : ""), b = el("button"); b.type = "button"; b.appendChild(el("span", "", String(k + 1))); b.appendChild(document.createTextNode(s.titulo)); b.onclick = function () { ir(k + 1); }; li.appendChild(b); ol.appendChild(li); });
      ci.appendChild(ol);
    } else { var vz = el("div", "vazio", "Os materiais deste empreendimento estão sendo atualizados. Fale com o comercial da Freitas para receber book, fotos e tabela."); ci.appendChild(vz); contato(ci, e); }
    cv.appendChild(ci); app.appendChild(cv); chs.push(cv);
    /* etapas */
    e.secoes.forEach(function (s, k) {
      var ch = el("section", "ch" + (k === N - 1 ? " fim" : "")), stg = el("div", "stage"), hd = el("div", "head");
      hd.appendChild(el("p", "kicker2", "Etapa " + (k + 1) + " de " + N)); hd.appendChild(el("h2", "", s.titulo)); if (s.desc) hd.appendChild(el("p", "desc", s.desc));
      stg.appendChild(hd); var corpo = el("div", "corpo"); stg.appendChild(corpo); ch.appendChild(stg); app.appendChild(ch); chs.push(ch);
      ch._montar = function () { if (ch._ok) return; ch._ok = true; conteudo(corpo, s, e, k === N - 1); };
    });
    /* navegação */
    var bt = el("nav", "bot"), pv = el("button", "prev"), nx = el("button", "next");
    pv.type = nx.type = "button"; pv.innerHTML = IC.ant; pv.setAttribute("aria-label", "Etapa anterior");
    var nt = el("span", "t"), ns = el("small"), nb = el("b"); nt.appendChild(ns); nt.appendChild(nb); nx.appendChild(nt); var nc = el("span", "c"); nc.innerHTML = IC.prox; nx.appendChild(nc);
    bt.appendChild(pv); bt.appendChild(nx); app.appendChild(bt);
    pv.onclick = function () { ir(cur - 1); };
    nx.onclick = function () { if (cur >= N) location.hash = ""; else ir(cur + 1); };
    /* índice */
    var ix = el("div", "index"), ixi = el("div", "ixin"), ixt = el("div", "ixtop"); ixt.appendChild(el("b", "", e.nome)); var ixx = el("button"); ixx.type = "button"; ixx.innerHTML = IC.x; ixx.setAttribute("aria-label", "Fechar índice"); ixt.appendChild(ixx); ixi.appendChild(ixt);
    var ixl = el("ol", "plan"); var l0 = el("li"), b0 = el("button"); b0.type = "button"; b0.appendChild(el("span", "", "·")); b0.appendChild(document.createTextNode("Início")); b0.onclick = function () { fx(); ir(0); }; l0.appendChild(b0); ixl.appendChild(l0);
    e.secoes.forEach(function (s, k) { var li = el("li", k === N - 1 ? "v" : ""), b = el("button"); b.type = "button"; b.appendChild(el("span", "", String(k + 1))); b.appendChild(document.createTextNode(s.titulo)); b.onclick = function () { fx(); ir(k + 1); }; li.appendChild(b); ixl.appendChild(li); });
    var lv = el("li"), bv = el("button"); bv.type = "button"; bv.appendChild(el("span", "", "‹")); bv.appendChild(document.createTextNode("Outros empreendimentos")); bv.onclick = function () { fx(); location.hash = ""; }; lv.appendChild(bv); ixl.appendChild(lv);
    ixi.appendChild(ixl); ix.appendChild(ixi); app.appendChild(ix);
    function fx() { ix.classList.remove("on"); }
    ib.onclick = function () { ix.classList.add("on"); }; ixx.onclick = fx; ix.addEventListener("click", function (x) { if (x.target === ix) fx(); });
    function ir(c) {
      c = Math.max(0, Math.min(N, c));
      chs.forEach(function (h, k) { h.classList.toggle("on", k === c); if (k !== c) h.querySelectorAll("video").forEach(function (v) { v.pause(); }); });
      cur = c; if (chs[c]._montar) chs[c]._montar(); chs[c].scrollTop = 0;
      document.body.classList.toggle("nacapa", c === 0);
      sg.querySelectorAll("i").forEach(function (x, k) { x.classList.toggle("done", k < c - 1); x.classList.toggle("now", k === c - 1); });
      sl1.innerHTML = ""; if (c) { sl1.appendChild(document.createTextNode("Etapa ")); sl1.appendChild(el("b", "", c + " de " + N)); sl1.appendChild(document.createTextNode(" · " + e.secoes[c - 1].titulo)); }
      if (c >= N) { ns.textContent = "Concluído"; nb.textContent = "Ver outros empreendimentos"; } else { ns.textContent = "Continuar para"; nb.textContent = e.secoes[c].titulo; }
      if (c > 0) ev("etapa", e.id + ":" + c);
    }
    AP = { ir: ir, fx: fx, get cur() { return cur; }, N: N };
    ir(0); scrollTo(0, 0);
  }
  function rastro(a, e, s) { a.addEventListener("click", function () { ev("download", e.id + ":" + s.titulo); }); return a; }
  function livro(sc, s) {
    var fd = el("div", "feed"); fd.tabIndex = 0; fd.setAttribute("aria-label", "Páginas de " + s.titulo);
    s.paginas.forEach(function (p, i) { var d = el("div"), im = el("img"); im.alt = "Página " + (i + 1); im.loading = i < 2 ? "eager" : "lazy"; im.src = p; if (s.w) { im.width = s.w; im.height = s.h; } d.appendChild(im); fd.appendChild(d); });
    var ct = el("div", "bctl"), c = el("span", "c"), ar = el("div", "ar"), pb = el("button"), nb = el("button");
    pb.innerHTML = IC.ant; nb.innerHTML = IC.prox; pb.setAttribute("aria-label", "Página anterior"); nb.setAttribute("aria-label", "Próxima página");
    function at() { if (!fd.clientWidth) return; var i = Math.round(fd.scrollLeft / fd.clientWidth); c.innerHTML = ""; c.appendChild(document.createTextNode("Página " + (i + 1) + " ")); c.appendChild(el("span", "", "de " + s.paginas.length)); }
    function go(d) { fd.scrollBy({ left: d * fd.clientWidth, behavior: "smooth" }); }
    pb.onclick = function () { go(-1); }; nb.onclick = function () { go(1); };
    fd.addEventListener("scroll", function () { clearTimeout(fd._t); fd._t = setTimeout(at, 60); });
    fd.addEventListener("keydown", function (k) { if (k.key === "ArrowRight") go(1); if (k.key === "ArrowLeft") go(-1); });
    ar.appendChild(pb); ar.appendChild(nb); ct.appendChild(c); ct.appendChild(ar); c.appendChild(document.createTextNode("Página 1 ")); c.appendChild(el("span", "", "de " + s.paginas.length));
    sc.appendChild(fd); sc.appendChild(ct);
  }
  function visor(s, k) {
    var lb = el("div", "lb"), lt = el("div", "lt"), c = el("span"), x = el("button"); x.innerHTML = IC.x; x.setAttribute("aria-label", "Fechar");
    var tr = el("div", "tr");
    s.itens.forEach(function (f) { var d = el("div"), im = el("img"); im.src = f.f; im.alt = ""; im.loading = "lazy"; d.appendChild(im); tr.appendChild(d); });
    function at() { c.textContent = s.titulo + " · " + (Math.round(tr.scrollLeft / tr.clientWidth) + 1) + " de " + s.itens.length; }
    function fecha() { lb.remove(); document.removeEventListener("keydown", kd); document.body.style.overflow = ""; }
    function kd(e) { if (e.key === "Escape") fecha(); if (e.key === "ArrowRight") tr.scrollBy({ left: tr.clientWidth, behavior: "smooth" }); if (e.key === "ArrowLeft") tr.scrollBy({ left: -tr.clientWidth, behavior: "smooth" }); }
    x.onclick = fecha; document.addEventListener("keydown", kd); tr.addEventListener("scroll", function () { clearTimeout(tr._t); tr._t = setTimeout(at, 60); });
    lt.appendChild(c); lt.appendChild(x); lb.appendChild(lt); lb.appendChild(tr); document.body.appendChild(lb); document.body.style.overflow = "hidden";
    tr.scrollLeft = k * tr.clientWidth; at();
  }
  function tabelaAoVivo(sc, e) {
    var b = el("button", "btn cheio"); b.type = "button"; b.style.marginTop = "18px"; b.innerHTML = IC.dl;
    var sp = el("span", "", "Baixar tabela atualizada"); b.appendChild(sp); b.appendChild(el("small", "", "PDF"));
    var msg = el("p", "msg"); sc.appendChild(b); sc.appendChild(msg);
    var pronto = null;
    function carregar() {
      if (pronto) return pronto;
      pronto = new Promise(function (ok, erro) { var n = 0; ["../tabela/jspdf.umd.min.js", "../tabela/tabela-exclusiva.js"].forEach(function (src) { var s = document.createElement("script"); s.src = src; s.onload = function () { if (++n === 2) ok(); }; s.onerror = erro; document.head.appendChild(s); }); });
      pronto.catch(function () { pronto = null; }); return pronto;
    }
    b.onclick = function () {
      if (b.getAttribute("aria-busy") === "true") return;
      b.setAttribute("aria-busy", "true"); sp.textContent = "Gerando a tabela…"; msg.textContent = "";
      carregar().then(function () { return window.TabelaExclusiva.gerar(); }).then(function (r) {
        var u = URL.createObjectURL(r.blob), a = document.createElement("a"); a.href = u; a.download = r.nome; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
        msg.textContent = r.total + " unidades disponíveis agora. Tabela gerada com os valores de hoje."; ev("download", e.id + ":tabela-exclusiva");
      }).catch(function () { msg.textContent = "Não foi possível gerar a tabela agora. Verifique a internet e tente de novo."; })
        .then(function () { b.removeAttribute("aria-busy"); sp.textContent = "Baixar tabela atualizada"; });
    };
  }

  /* ---------- rotas ---------- */
  function rota() {
    if (!U) return gate();
    var id = location.hash.slice(1), e = D && D.emps.filter(function (x) { return x.id === id; })[0];
    if (e) emp(e); else inicio();
  }
  window.addEventListener("hashchange", function () { if (U) rota(); });
  document.addEventListener("keydown", function (k) {
    if (!AP || document.querySelector(".lb") || /INPUT|TEXTAREA/.test((k.target || {}).tagName || "")) return;
    if (k.target && k.target.closest && k.target.closest(".feed")) return;
    if (k.key === "ArrowRight" && AP.cur < AP.N) AP.ir(AP.cur + 1); else if (k.key === "ArrowLeft" && AP.cur > 0) AP.ir(AP.cur - 1); else if (k.key === "Escape") AP.fx();
  });
  fetch("dados.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) {
    D = j; U = ls(K);
    if (!U) return gate();
    rota();
    post("entrar", { token: U.token }).then(function (r) {
      if (r._st === 403) { ls(K, null); U = null; gate("Acesso não liberado. Fale com o comercial da Freitas."); }
      else if (r._st === 404) { ls(K, null); U = null; gate(); }
    }).catch(function () {});
  }).catch(function () { app.textContent = "Não foi possível carregar o portal. Verifique a internet e tente de novo."; });
})();
