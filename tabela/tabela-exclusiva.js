/* Tabela exclusiva para reservas (Mar de Antunes Resort)
   Gera, no navegador do corretor, um PDF com SOMENTE as unidades disponíveis no momento,
   no padrão visual das tabelas da Freitas. Fonte dos dados:
   - preços, áreas e tipologias: a própria página /corretor/ (mesma tabela que o corretor vê)
   - disponibilidade: o worker /status (tempo real)
   Arquivo independente: não altera nada das páginas existentes. */
(function (root) {
  "use strict";
  var WORKER = "https://mardeantunes.comercial-freitasconstrucoes.workers.dev";
  var BASE = (function () { try { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^/]*$/, "") : "/tabela/"; } catch (e) { return "/tabela/"; } })();
  var CHAVES_DATA = "30/12/2031";
  var CONTATO = "Reservas com Erica Carneiro, comercial da Freitas: (81) 98789-3090.";

  var TIP = { r2: "2 Qts", r3: "3 Suítes", r22: "2 Suítes", rst: "Studio" };
  var DIF = { d_T: " com piscina", d_P1: " com SPA", d_P2: "", d_P2x: " com SPA" };
  var PAV = { 1: "Térreo", 2: "1º andar", 3: "2º andar", 4: "3º andar", 5: "4º andar" };

  /* ---------- datas das parcelas, a partir do dia da emissão ---------- */
  function dia30(y, m) { var ult = new Date(y, m + 1, 0).getDate(); return new Date(y, m, Math.min(30, ult)); }
  function fmt(d) { return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear(); }
  function datas(now) {
    var y = now.getFullYear(), m = now.getMonth(), s = dia30(y, m);
    if (now.getDate() > s.getDate()) s = dia30(y, m + 1);
    var sm = s.getMonth() + s.getFullYear() * 12;
    function mes(k) { var t = sm + k; return dia30(Math.floor(t / 12), t % 12); }
    return { sinal: fmt(s), mensal: fmt(mes(1)), semestral: fmt(mes(6)), chaves: CHAVES_DATA };
  }

  /* ---------- leitura dos dados da página do corretor ---------- */
  function pick(html, re, how) { var m = html.match(re); if (!m) throw new Error("dados: " + re); return how === "json" ? JSON.parse(m[1]) : (new Function("return (" + m[1] + ")"))(); }
  function parseCorretor(html) {
    var d = {
      TABELA: pick(html, /var TABELA=(\{[\s\S]*?\});/, "json"),
      STATUS: pick(html, /var STATUS=(\{[\s\S]*?\});/, "json"),
      NIV: pick(html, /var NIV=(\{[\s\S]*?\n\});/),
      BGD: pick(html, /var BGD=(\{[\s\S]*?\});/),
      BLOCOS: pick(html, /var BLOCOS=(\[[\s\S]*?\]);/),
      MANUAIS: (function () { try { return pick(html, /var MANUAIS=(\[[\s\S]*?\]);/); } catch (e) { return []; } })(),
      MARKUP: (function () { var m = html.match(/var MARKUP_CORRETOR=([\d.]+)/); return m ? +m[1] : 1; })()
    };
    d.NIV.DT = d.NIV.CT; d.NIV.DP1 = d.NIV.CP1; d.NIV.DP2 = d.NIV.CP2; d.NIV.DP3 = d.NIV.CP3;
    if (d.MARKUP !== 1) for (var k in d.TABELA) (d.TABELA[k].fluxo || []).forEach(function (r) { r[2] = Math.round(r[2] * d.MARKUP * 100) / 100; });
    return d;
  }

  /* ---------- lista de unidades disponíveis, agrupadas como nas tabelas da Freitas ---------- */
  function unidades(d, srv) {
    function st(key) { var x = (srv && srv[key]) || (d.MANUAIS.indexOf(key) >= 0 ? "r" : "") || d.STATUS[key] || "d"; return x; }
    var grupos = [], idx = {};
    function add(gk, titulo, row) { if (!idx[gk]) { idx[gk] = { titulo: titulo, rows: [] }; grupos.push(idx[gk]); } idx[gk].rows.push(row); }
    d.BLOCOS.forEach(function (B) {
      if (B.id === "B1" || B.id === "B2") {
        var D = d.BGD[B.id];
        for (var c = D.casas[0]; c <= D.casas[1]; c++) {
          var u = "C" + ("0" + c).slice(-2), key = B.id + "-" + u, pr = d.TABELA[key] || d.TABELA[B.id];
          if (st(key) !== "d" || !pr) continue;
          add("CASAS", "CASAS | 6 E 4 SUÍTES COM PISCINA",
            { bloco: "TIPO " + B.id.slice(1), un: "CASA " + u.slice(1), area: D.area, gar: "-", pos: "Casa", tip: D.su + " Suítes com piscina", fluxo: pr.fluxo });
        }
        return;
      }
      B.niv.forEach(function (k) {
        var N = d.NIV[k]; if (!N) return;
        Object.keys(N.area).sort().forEach(function (s) {
          N.pref.forEach(function (p) {
            var num = "" + p + s, key = B.id + "-" + num, pr = d.TABELA[key] || d.TABELA[num] || d.TABELA[k + "-" + s];
            if (st(key) !== "d" || !pr) return;
            var big = (s === "01" || s === "02"), code, dif;
            if (N.dm) { code = N.dm[s] || N.dm.x; dif = N.dk; } else { code = big ? "r3" : "r2"; dif = k === "T" ? "d_T" : k === "P1" ? "d_P1" : (big ? "d_P2x" : "d_P2"); }
            add(B.id, "BLOCO " + B.id + " | APARTAMENTOS",
              { bloco: "BLOCO " + B.id, un: num + B.id, area: N.area[s], gar: code === "r3" ? "2" : "1", pos: PAV[p] || (p + "º pav."), tip: TIP[code] + DIF[dif], fluxo: pr.fluxo });
          });
        });
      });
    });
    return grupos;
  }

  /* ---------- desenho do PDF ---------- */
  function brl(v, semSimbolo) { var s = (Math.round(v * 100) / 100).toFixed(2).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "."); return (semSimbolo ? "" : "R$ ") + s[0] + "," + s[1]; }
  var COLS = [["BLOCO", 16], ["UNIDADE", 17], ["ÁREA PRIVATIVA", 26], ["GARAGEM", 16.5], ["POSIÇÃO", 16.5], ["TIPOLOGIA", 31.5], ["SITUAÇÃO", 19],
    ["SINAL", 26.5, "(3x)", "sinal"], ["MENSAL", 26, "(48x)", "mensal"], ["SEMESTRAL", 27, "(8x)", "semestral"], ["CHAVES", 28, "(1x)", "chaves"], ["VALOR TOTAL", 32]];

  function desenhar(jsPDF, assets, grupos, now) {
    var doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    doc.addFileToVFS("OS-R.ttf", assets.fr); doc.addFont("OS-R.ttf", "OS", "normal");
    doc.addFileToVFS("OS-B.ttf", assets.fb); doc.addFont("OS-B.ttf", "OS", "bold");
    var dt = datas(now), emit = fmt(now) + " às " + ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
    var X0 = 5.5, W = COLS.reduce(function (a, c) { return a + c[1]; }, 0), RH = 6.4, MAXR = 16;
    var paginas = [];
    grupos.forEach(function (g) { for (var i = 0; i < g.rows.length; i += MAXR) paginas.push({ titulo: g.titulo, rows: g.rows.slice(i, i + MAXR) }); });
    if (!paginas.length) paginas.push({ titulo: "NENHUMA UNIDADE DISPONÍVEL NO MOMENTO", rows: [] });
    doc.setLineWidth(0.25); doc.setDrawColor(0); doc.setTextColor(0);
    paginas.forEach(function (pg, pi) {
      if (pi) doc.addPage();
      /* topo */
      doc.addImage(assets.lf, "PNG", 9, 7, 26.7, 15);
      doc.setFont("OS", "bold"); doc.setFontSize(21); doc.text("TABELA EXCLUSIVA PARA RESERVAS", 37 + (292 - 37) / 2, 17.5, { align: "center" });
      /* cabeçalho do quadro */
      var y = 28, xs = [X0]; COLS.forEach(function (c) { xs.push(xs[xs.length - 1] + c[1]); });
      var xSplit = xs[7], HB = 22;
      doc.rect(X0, y, W, HB);
      doc.line(xSplit, y, xSplit, y + HB);
      doc.addImage(assets.lf, "PNG", X0 + 9, y + 3.5, 26.7, 15);
      doc.setFont("OS", "bold"); doc.setFontSize(8.5); doc.text("MAR DE ANTUNES RESORT", X0 + (xSplit - X0) / 2, y + 12, { align: "center" });
      doc.addImage(assets.lm, "PNG", xSplit - 46, y + 3, 30, 17);
      doc.setFont("OS", "normal"); doc.setFontSize(8); doc.text("Tabela:", xSplit + 2.5, y + 6);
      doc.setFont("OS", "bold"); var fs = 15.5; doc.setFontSize(fs);
      while (doc.getTextWidth(pg.titulo) > (X0 + W - xSplit - 5) && fs > 9) { fs -= 0.5; doc.setFontSize(fs); }
      doc.text(pg.titulo, xSplit + 2.5, y + 15);
      y += HB;
      /* cabeçalho das colunas */
      var HH = 9.5; doc.rect(X0, y, W, HH);
      COLS.forEach(function (c, i) {
        if (i) doc.line(xs[i], y, xs[i], y + HH);
        var cx = xs[i] + c[1] / 2;
        if (c[2]) {
          doc.setFont("OS", "bold"); doc.setFontSize(8); var w1 = doc.getTextWidth(c[0] + " ");
          doc.setFont("OS", "normal"); var w2 = doc.getTextWidth(c[2]);
          var sx = cx - (w1 + w2) / 2; doc.setFont("OS", "bold"); doc.text(c[0], sx, y + 4); doc.setFont("OS", "normal"); doc.text(c[2], sx + w1, y + 4);
          doc.text(dt[c[3]], cx, y + 7.6, { align: "center" });
        } else { doc.setFont("OS", "bold"); doc.setFontSize(8); doc.text(c[0], cx, y + 5.8, { align: "center" }); }
      });
      y += HH;
      /* linhas */
      pg.rows.forEach(function (r) {
        doc.rect(X0, y, W, RH); for (var i = 1; i < COLS.length; i++) doc.line(xs[i], y, xs[i], y + RH);
        var f = {}; (r.fluxo || []).forEach(function (q) { f[q[0]] = q; });
        var tot = (r.fluxo || []).reduce(function (a, q) { return a + q[1] * q[2]; }, 0);
        var by = y + RH / 2 + 1.1; doc.setFontSize(8);
        doc.setFont("OS", "normal"); doc.text(r.bloco, xs[0] + 1.2, by);
        doc.setFont("OS", "bold"); doc.text(r.un, xs[1] + COLS[1][1] / 2, by, { align: "center" });
        doc.setFont("OS", "normal");
        doc.text(r.area + " m²", xs[2] + COLS[2][1] / 2, by, { align: "center" });
        doc.text(r.gar, xs[3] + COLS[3][1] / 2, by, { align: "center" });
        doc.text(r.pos, xs[4] + COLS[4][1] / 2, by, { align: "center" });
        doc.text(r.tip, xs[5] + COLS[5][1] / 2, by, { align: "center" });
        doc.setFont("OS", "bold"); doc.text("Disponível", xs[6] + COLS[6][1] / 2, by, { align: "center" });
        doc.setFont("OS", "normal");
        ["sinal", "mensal", "semestral", "chaves"].forEach(function (k, j) { var q = f[k]; doc.text(q ? brl(q[2]) : "-", xs[7 + j] + COLS[7 + j][1] / 2, by, { align: "center" }); });
        doc.text("R$", xs[11] + 2, by); doc.text(brl(tot, true), xs[12] - 2, by, { align: "right" });
        y += RH;
      });
      /* observações */
      y += 4.5; var oh = 25; doc.rect(X0, y, W, oh);
      doc.setFont("OS", "bold"); doc.setFontSize(7.6); doc.text("OBSERVAÇÕES:", X0 + 3, y + 5); doc.line(X0 + 3, y + 5.6, X0 + 3 + doc.getTextWidth("OBSERVAÇÕES:"), y + 5.6);
      doc.setFont("OS", "normal");
      ["1. Tabelas com valores para venda futura;", "2. Até assinatura do contrato futuro correção pelo INCC;",
        "3. Somente unidades disponíveis no momento da emissão. Valores e disponibilidade sujeitos a alteração sem aviso prévio;",
        "4. " + CONTATO].forEach(function (l, i) { doc.text(l, X0 + 6, y + 10 + i * 4); });
      /* rodapé */
      doc.setDrawColor(150); doc.line(X0, 202, X0 + W, 202); doc.setDrawColor(0);
      doc.setFontSize(7); doc.setTextColor(70);
      doc.text("Emitida em " + emit, X0, 205.5); doc.text((pi + 1) + " / " + paginas.length, X0 + W, 205.5, { align: "right" });
      doc.setTextColor(0);
    });
    return doc;
  }

  /* ---------- uso no navegador ---------- */
  function b64(buf) { var s = "", b = new Uint8Array(buf); for (var i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }
  function getBuf(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }); }
  function gerar() {
    var now = new Date();
    return Promise.all([
      fetch("/corretor/", { cache: "no-store" }).then(function (r) { return r.text(); }),
      fetch(WORKER + "/status", { cache: "no-store" }).then(function (r) { return r.json(); })
        .catch(function () { return fetch("/api/portal/status", { cache: "no-store" }).then(function (r) { return r.json(); }); }).catch(function () { return null; }),
      getBuf(BASE + "OpenSans-400.ttf"), getBuf(BASE + "OpenSans-700.ttf"),
      getBuf(BASE + "logo-freitas.png"), getBuf(BASE + "logo-mar.png")
    ]).then(function (a) {
      if (!a[1]) throw new Error("status");
      var d = parseCorretor(a[0]), grupos = unidades(d, a[1]);
      var assets = { fr: b64(a[2]), fb: b64(a[3]), lf: "data:image/png;base64," + b64(a[4]), lm: "data:image/png;base64," + b64(a[5]) };
      var doc = desenhar(root.jspdf.jsPDF, assets, grupos, now);
      var nome = "Tabela-Exclusiva-Reservas-Mar-de-Antunes-" + fmt(now).replace(/\//g, "-") + ".pdf";
      return { blob: doc.output("blob"), nome: nome, total: grupos.reduce(function (s, g) { return s + g.rows.length; }, 0) };
    });
  }
  var API = { gerar: gerar, _parse: parseCorretor, _unidades: unidades, _desenhar: desenhar, _datas: datas };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.TabelaExclusiva = API;
})(typeof window !== "undefined" ? window : globalThis);
