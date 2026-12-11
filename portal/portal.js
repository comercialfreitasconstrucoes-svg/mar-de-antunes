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
    grupo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><path d="M15.5 5.2a3 3 0 010 5.6M18 14.3c1.6.7 2.7 2.4 3 4.7"/></svg>',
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
    b.appendChild(el("p", "kicker", "Freitas Construções · Portal do corretor"));
    b.appendChild(el("h1", "", "Boas-vindas, parceiro"));
    b.appendChild(el("p", "desc", "Cadastre-se uma vez para acessar materiais, tabelas e disponibilidade de todos os empreendimentos da Freitas."));
    var campos = [["nome", "Nome completo", "text", "name", ""], ["creci", "CRECI", "text", "off", " (opcional)"], ["tel", "WhatsApp", "tel", "tel", ""], ["email", "E-mail", "email", "email", ""]];
    var inp = {};
    campos.forEach(function (c) {
      var f = el("div", "f"), l = el("label"); l.htmlFor = "c_" + c[0]; l.textContent = c[1];
      if (c[4]) l.appendChild(el("small", "", c[4]));
      var i = el("input"); i.id = "c_" + c[0]; i.type = c[2]; i.autocomplete = c[3];
      if (c[0] === "tel") { i.inputMode = "tel"; i.placeholder = "(81) 90000-0000"; i.addEventListener("input", function () { i.value = telFmt(i.value); }); }
      if (c[0] === "email") i.placeholder = "nome@email.com";
      f.appendChild(l); f.appendChild(i); b.appendChild(f); inp[c[0]] = i;
    });
    var hp = el("input", "hp"); hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true"); b.appendChild(hp);
    var er = el("p", "err", aviso || ""); er.setAttribute("role", "alert");
    var go = el("button", "btn cheio"); go.type = "submit"; go.style.marginTop = "20px"; go.style.justifyContent = "center"; go.textContent = "Acessar o portal";
    b.appendChild(go); b.appendChild(er);
    b.appendChild(el("p", "lgpd", "Seu acesso fica lembrado neste aparelho. Seus dados são usados só pelo comercial da Freitas para falar com você sobre os empreendimentos."));
    b.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = { nome: inp.nome.value.trim(), creci: inp.creci.value.trim(), tel: inp.tel.value.replace(/\D/g, ""), email: inp.email.value.trim(), site: hp.value };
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
    var br = el("a", "brand"); br.href = "#"; br.innerHTML = "<b>FREITAS</b>"; br.appendChild(el("span", "bx", "PORTAL DO CORRETOR"));
    w.appendChild(br); w.appendChild(el("span", "sp"));
    if (voltar) { var v = el("a", "back"); v.href = "#"; v.innerHTML = IC.volta; v.appendChild(el("span", "", "Voltar")); w.appendChild(v); }
    t.appendChild(w); return t;
  }
  function rodape() {
    var f = el("footer"), w = el("div", "wrap"), c = D.contato;
    var p = el("p", "", "Vendas e reservas: " + c.nome + " (" + c.cargo + "), " + c.fmt + "." + (D.contatoLocacao ? " Locação: " + D.contatoLocacao.fmt + "." : ""));
    var p2 = el("p"); var a = el("a", "", "Falar pelo WhatsApp"); a.href = "https://wa.me/" + c.tel; a.target = "_blank"; a.rel = "noopener"; p2.appendChild(a);
    var p3 = el("p", "", "Freitas Construções · 65 anos construindo em Pernambuco.");
    w.appendChild(p); w.appendChild(p2); w.appendChild(p3); f.appendChild(w); return f;
  }

  /* ---------- início ---------- */
  function inicio() {
    document.title = "Portal do Corretor | Freitas Construções";
    app.innerHTML = ""; app.appendChild(topo(false));
    var m = el("main", "wrap"), h = el("section", "hero");
    h.appendChild(el("p", "kicker", "Freitas Construções · 65 anos"));
    h.appendChild(el("h1", "", "Portal do corretor"));
    h.appendChild(el("p", "ola", "Olá, " + (U.nome || "").split(" ")[0] + ". Todos os empreendimentos da Freitas, com materiais e tabelas para baixar."));
    var g = el("a", "grupo"); g.href = D.grupo; g.target = "_blank"; g.rel = "noopener";
    var ic = el("span", "ic"); ic.innerHTML = IC.grupo; g.appendChild(ic);
    var gt = el("span"); gt.appendChild(el("b", "", "Grupo de corretores no WhatsApp")); gt.appendChild(el("span", "", "Novidades, tabelas e lançamentos em primeira mão")); g.appendChild(gt);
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

  /* ---------- empreendimento ---------- */
  function emp(e) {
    document.title = e.nome + " | Portal do Corretor Freitas";
    app.innerHTML = ""; app.appendChild(topo(true)); ev("abriu", e.id);
    if (e.capa) { var cp = el("div", "capa"); cp.style.backgroundImage = "url('" + e.capa + "')"; app.appendChild(cp); }
    var m = el("main", "wrap"), hd = el("section", "ehead" + (e.capa ? "" : " sem"));
    hd.appendChild(el("p", "kicker", (e.canal === "venda" ? "Venda" : "Locação " + (e.sub || "").toLowerCase()) + " · " + e.local));
    hd.appendChild(el("h1", "", e.nome)); hd.appendChild(el("p", "desc", e.resumo));
    if (e.acoes) { var bs = el("div", "btns duo"); e.acoes.forEach(function (a, i) { var b = btn(a.rot, null, a.href, null, i === 0); b.addEventListener("click", function () { ev("abriu", e.id + ":" + a.href); }); bs.appendChild(b); }); hd.appendChild(bs); }
    if (e.secoes.length > 1) { var ch = el("nav", "chips"); e.secoes.forEach(function (s, i) { var a = el("a", "", s.titulo); a.href = "#" + e.id; a.addEventListener("click", function (x) { x.preventDefault(); document.getElementById("s" + i).scrollIntoView({ behavior: "smooth" }); }); ch.appendChild(a); }); hd.appendChild(ch); }
    m.appendChild(hd);
    if (e.emBreve) { var v = el("div", "vazio", "Os materiais deste empreendimento estão sendo atualizados. Enquanto isso, fale com o comercial da Freitas para receber book, fotos e tabela."); m.appendChild(v); }
    e.secoes.forEach(function (s, i) {
      var sc = el("section", "sec"); sc.id = "s" + i;
      sc.appendChild(el("p", "num", "Etapa " + (i + 1) + " de " + e.secoes.length)); sc.appendChild(el("h2", "", s.titulo)); if (s.desc) sc.appendChild(el("p", "desc", s.desc));
      var base = nomeArq(e.nome + " " + s.titulo);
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
      } else if (s.tipo === "tabela-ao-vivo") {
        tabelaAoVivo(sc, e);
      }
      m.appendChild(sc);
    });
    var loc = e.canal === "locacao" && D.contatoLocacao, C = loc ? D.contatoLocacao : D.contato;
    var ct = el("section", "contato"); ct.appendChild(el("p", "kicker", loc ? "Locação" : "Reservas")); ct.appendChild(el("h3", "", loc ? "Fale com a locação da Freitas" : "Fale com o comercial da Freitas"));
    var txt = loc ? "Olá! Sou corretor(a) e tenho um cliente interessado em locação no " + e.nome + "." : "Olá, Erica! Sou corretor(a) e tenho interesse no " + e.nome + ".";
    var cb = el("div", "btns"); cb.appendChild(btn(loc ? "Locação Freitas" : C.nome + " (" + C.cargo + ")", C.fmt, "https://wa.me/" + C.tel + "?text=" + encodeURIComponent(txt), null, true)); ct.appendChild(cb);
    m.appendChild(ct);
    app.appendChild(m); app.appendChild(rodape()); scrollTo(0, 0);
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
