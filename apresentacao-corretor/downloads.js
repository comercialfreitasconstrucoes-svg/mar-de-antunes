/* Botões de download da apresentação do corretor (arquivo separado: a página só carrega este script).
   Etapas 1, 2 e 4: baixar o vídeo da etapa. Etapa 3: baixar a apresentação em PDF.
   Etapa 5: baixar a tabela exclusiva para reservas, gerada na hora só com as unidades disponíveis. */
(function () {
  "use strict";
  var V = "../apresentacao-exclusiva/videos/";
  var VIDEOS = {
    destino: ["Mar-de-Antunes-A-realizacao.mp4", "MP4 · 18 MB"],
    lifestyle: ["Mar-de-Antunes-O-resort.mp4", "MP4 · 19 MB"],
    empreendimento: ["Mar-de-Antunes-Viver-o-resort.mp4", "MP4 · 17 MB"]
  };
  var DECK = ["../apresentacao-exclusiva/Mar-de-Antunes-Resort-Apresentacao.pdf", "Mar-de-Antunes-Resort-Apresentacao.pdf", "PDF · 87 páginas"];
  var ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';

  var css = document.createElement("style");
  css.textContent =
    ".dlw{padding:14px 22px 0}" +
    ".dlb{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:0 18px;border:1px solid var(--gold);border-radius:999px;color:var(--sand);text-decoration:none;font:inherit;font-size:15px;background:none;cursor:pointer;text-align:left}" +
    ".dlb svg{width:18px;height:18px;color:var(--gold);flex:none}" +
    ".dlb small{margin-left:auto;color:var(--mute);font-size:13px;white-space:nowrap}" +
    ".dlb[aria-busy=true]{opacity:.7;cursor:progress}" +
    ".end .dlw{padding:16px 0 0}" +
    ".dlmsg{color:var(--mute);font-size:13px;margin:8px 4px 0;min-height:1em}";
  document.head.appendChild(css);

  function link(href, nome, rotulo, info) {
    var a = document.createElement("a");
    a.className = "dlb"; a.href = href; a.setAttribute("download", nome);
    a.innerHTML = ICO + "<span></span><small></small>";
    a.querySelector("span").textContent = rotulo; a.querySelector("small").textContent = info;
    a.addEventListener("click", function (e) { e.stopPropagation(); });
    var w = document.createElement("div"); w.className = "dlw"; w.appendChild(a);
    return w;
  }

  /* vídeos */
  document.querySelectorAll(".slot[data-v]").forEach(function (s) {
    var v = VIDEOS[s.getAttribute("data-v")]; if (!v) return;
    s.parentNode.insertBefore(link(V + s.getAttribute("data-v") + ".mp4", v[0], "Baixar vídeo", v[1]), s.nextSibling);
  });

  /* apresentação */
  var dtip = document.querySelector("#deckCh .dtip");
  if (dtip) dtip.parentNode.insertBefore(link(DECK[0], DECK[1], "Baixar apresentação", DECK[2]), dtip.nextSibling);

  /* tabela exclusiva */
  var fim = document.querySelector(".ch.end .in .go");
  if (fim) {
    var w = document.createElement("div"); w.className = "dlw";
    var b = document.createElement("button"); b.type = "button"; b.className = "dlb";
    b.innerHTML = ICO + "<span>Baixar tabela atualizada</span><small>PDF</small>";
    var msg = document.createElement("p"); msg.className = "dlmsg";
    w.appendChild(b); w.appendChild(msg);
    fim.parentNode.insertBefore(w, fim.nextSibling);
    var pronto = null;
    function carregar() {
      if (pronto) return pronto;
      pronto = new Promise(function (ok, erro) {
        var n = 0;
        function um(src) { var s = document.createElement("script"); s.src = src; s.onload = function () { if (++n === 2) ok(); }; s.onerror = erro; document.head.appendChild(s); }
        um("../tabela/jspdf.umd.min.js"); um("../tabela/tabela-exclusiva.js");
      });
      pronto.catch(function () { pronto = null; });
      return pronto;
    }
    b.addEventListener("click", function () {
      if (b.getAttribute("aria-busy") === "true") return;
      b.setAttribute("aria-busy", "true"); b.querySelector("span").textContent = "Gerando a tabela…"; msg.textContent = "";
      carregar().then(function () { return window.TabelaExclusiva.gerar(); }).then(function (r) {
        var u = URL.createObjectURL(r.blob), a = document.createElement("a");
        a.href = u; a.download = r.nome; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
        msg.textContent = r.total + " unidades disponíveis agora. Tabela gerada com os valores de hoje.";
      }).catch(function () {
        msg.textContent = "Não foi possível gerar a tabela agora. Verifique a internet e tente de novo.";
      }).then(function () { b.removeAttribute("aria-busy"); b.querySelector("span").textContent = "Baixar tabela atualizada"; });
    });
  }
})();
