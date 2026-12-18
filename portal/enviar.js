/* Portal do corretor: botão "Enviar ao cliente" ao lado de cada material.
   Arquivo separado: não altera o portal.js. No celular compartilha o próprio arquivo
   (menu de compartilhar do aparelho); sem esse recurso, abre o WhatsApp com a mensagem e o link. */
(function () {
  "use strict";
  var WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.4 9.4 0 01-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 01-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.9.98 6.68 2.77a9.38 9.38 0 012.76 6.68c0 5.2-4.24 9.44-9.45 9.44zm8.04-17.48A11.3 11.3 0 0012.04.68C5.77.68.67 5.78.67 12.04c0 2 .52 3.96 1.52 5.68L.57 23.6l6.02-1.58a11.35 11.35 0 005.43 1.38h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.31-8.02z"/></svg>';
  var NOMES = {};
  fetch("dados.json").then(function (r) { return r.json(); }).then(function (d) { (d.emps || []).forEach(function (e) { NOMES[e.id] = e.nome; }); }).catch(function () {});

  function token() { try { var u = JSON.parse(localStorage.getItem("portal_corretor") || "null"); return u && u.token; } catch (e) { return null; } }
  function registra(item) { var t = token(); if (!t) return; fetch("/api/portal/evento", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: t, tipo: "enviou", item: item }) }).catch(function () {}); }
  function empAtual() { var id = location.hash.slice(1); return { id: id, nome: NOMES[id] || document.title.split("|")[0].trim() }; }
  function mensagem(material, emp, link) {
    var m = "Olá! Segue " + material + " do " + emp + ".";
    return link ? m + "\n" + link : m;
  }
  function mime(nome) { var x = (nome.split(".").pop() || "").toLowerCase(); return { pdf: "application/pdf", mp4: "video/mp4", zip: "application/zip", jpg: "image/jpeg", png: "image/png" }[x] || "application/octet-stream"; }

  function enviar(bt, href, nome, material) {
    if (bt.getAttribute("aria-busy") === "true") return;
    var e = empAtual(), abs = new URL(href, location.href).href, rot = bt.querySelector("span"), orig = rot.textContent;
    registra(e.id + ":" + material);
    var podeArquivo = navigator.canShare && navigator.share;
    function porLink() { window.open("https://wa.me/?text=" + encodeURIComponent(mensagem(material, e.nome, abs)), "_blank", "noopener"); }
    if (!podeArquivo) return porLink();
    bt.setAttribute("aria-busy", "true"); rot.textContent = "Preparando o arquivo…";
    fetch(abs).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      var f = new File([b], nome, { type: b.type || mime(nome) });
      if (!navigator.canShare({ files: [f] })) throw "sem-arquivo";
      rot.textContent = orig; bt.removeAttribute("aria-busy");
      return navigator.share({ files: [f], text: mensagem(material, e.nome) });
    }).catch(function (err) {
      rot.textContent = orig; bt.removeAttribute("aria-busy");
      if (err && err.name === "AbortError") return; /* o corretor fechou o menu */
      porLink();
    });
  }

  function botao(href, nome, material, compacto) {
    var b = document.createElement("button"); b.type = "button"; b.className = "btn env" + (compacto ? " mini" : "");
    b.innerHTML = WA; var s = document.createElement("span"); s.textContent = "Enviar ao cliente"; b.appendChild(s);
    if (!compacto) { var sm = document.createElement("small"); sm.textContent = "WhatsApp"; b.appendChild(sm); }
    b.addEventListener("click", function () { enviar(b, href, nome, material); });
    return b;
  }

  function titulo(a) { var sec = a.closest(".sec, .parte"); var h = sec && sec.querySelector("h2, h3"); return h ? h.textContent.trim() : "o material"; }
  function material(a, t) {
    var x = (a.getAttribute("download") || "").split(".").pop().toLowerCase(), base = t || titulo(a);
    if (x === "mp4") return "o vídeo " + base;
    if (x === "zip") return "as fotos " + base;
    return base.toLowerCase().indexOf("tabela") === 0 ? "a " + base : "o " + base;
  }

  function aplica(raiz) {
    raiz.querySelectorAll(".btns > a.btn[download]").forEach(function (a) {
      if (a.dataset.env) return; a.dataset.env = "1";
      a.parentNode.classList.add("duo");
      a.parentNode.insertBefore(botao(a.getAttribute("href"), a.getAttribute("download"), material(a)), a.nextSibling);
    });
    raiz.querySelectorAll(".tabs > a.tab[download]").forEach(function (a) {
      if (a.dataset.env) return; a.dataset.env = "1";
      var w = document.createElement("div"); w.className = "tabw"; a.parentNode.insertBefore(w, a); w.appendChild(a);
      var rot = (a.querySelector(".tt span") || {}).textContent || "tabela";
      w.appendChild(botao(a.getAttribute("href"), a.getAttribute("download"), "a " + rot, true));
    });
  }

  var css = document.createElement("style");
  css.textContent = ".btn.env{background:transparent;font:inherit;font-size:15px;cursor:pointer;border-color:#2f7d55;color:var(--sand)}" +
    ".btn.env svg{color:#3fbf7f}.btn.env[aria-busy=true]{opacity:.7;cursor:progress}" +
    ".tabw{display:grid;gap:8px;align-content:start}.btn.env.mini{min-height:44px;font-size:14px;justify-content:center;padding:0 14px}";
  document.head.appendChild(css);

  var app = document.getElementById("app");
  if (app) { aplica(app); new MutationObserver(function () { aplica(app); }).observe(app, { childList: true, subtree: true }); }
})();
