// Portal do corretor da Freitas: cadastro rápido e registro de uso.
// Tabelas novas no mesmo banco D1 (não mexe nas tabelas do Mar de Antunes).
const SQL = [
  "CREATE TABLE IF NOT EXISTS portal_corretores (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE, nome TEXT, creci TEXT, tel TEXT, email TEXT, criado TEXT, ultimo TEXT, acessos INTEGER DEFAULT 1, bloqueado INTEGER DEFAULT 0, ua TEXT)",
  "CREATE TABLE IF NOT EXISTS portal_eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, corretor_id INTEGER, quando TEXT, tipo TEXT, item TEXT)"
];
let pronto = false;
async function prep(db) { if (pronto) return; for (const s of SQL) await db.prepare(s).run(); pronto = true; }
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const agora = () => new Date().toISOString();
const limpa = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);

export async function onRequest({ request, env, params }) {
  const rota = (params.path || []).join("/");
  if (rota === "status") {
    // disponibilidade em tempo real do Mar de Antunes (só leitura, mesma informação da página do corretor)
    try { const r = await fetch("https://mardeantunes.comercial-freitasconstrucoes.workers.dev/status", { headers: { origin: "https://mar-de-antunes.pages.dev" } }); return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } }); }
    catch (e) { return J({ ok: false }, 502); }
  }
  if (!env.DB) return J({ ok: false, erro: "sem banco" }, 500);
  await prep(env.DB);
  let body = {};
  if (request.method === "POST") { try { body = await request.json(); } catch (e) { return J({ ok: false, erro: "json" }, 400); } }

  if (rota === "cadastro" && request.method === "POST") {
    const nome = limpa(body.nome, 80), creci = limpa(body.creci, 20), email = limpa(body.email, 120).toLowerCase();
    const tel = String(body.tel || "").replace(/\D/g, "").slice(0, 15);
    if (nome.length < 3 || tel.length < 10 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || body.site) return J({ ok: false, erro: "dados" }, 400);
    const ex = await env.DB.prepare("SELECT id, token, bloqueado FROM portal_corretores WHERE tel = ? OR email = ? ORDER BY id LIMIT 1").bind(tel, email).first();
    if (ex) {
      if (ex.bloqueado) return J({ ok: false, erro: "bloqueado" }, 403);
      await env.DB.prepare("UPDATE portal_corretores SET nome = ?, creci = COALESCE(NULLIF(?, ''), creci), ultimo = ?, acessos = acessos + 1 WHERE id = ?").bind(nome, creci, agora(), ex.id).run();
      return J({ ok: true, token: ex.token, nome });
    }
    const token = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO portal_corretores (token, nome, creci, tel, email, criado, ultimo, ua) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(token, nome, creci, tel, email, agora(), agora(), limpa(request.headers.get("user-agent"), 200)).run();
    return J({ ok: true, token, nome });
  }

  if (rota === "entrar" && request.method === "POST") {
    const c = await env.DB.prepare("SELECT id, nome, bloqueado FROM portal_corretores WHERE token = ?").bind(limpa(body.token, 40)).first();
    if (!c) return J({ ok: false, erro: "token" }, 404);
    if (c.bloqueado) return J({ ok: false, erro: "bloqueado" }, 403);
    await env.DB.prepare("UPDATE portal_corretores SET ultimo = ?, acessos = acessos + 1 WHERE id = ?").bind(agora(), c.id).run();
    return J({ ok: true, nome: c.nome });
  }

  if (rota === "evento" && request.method === "POST") {
    const c = await env.DB.prepare("SELECT id, bloqueado FROM portal_corretores WHERE token = ?").bind(limpa(body.token, 40)).first();
    if (!c || c.bloqueado) return J({ ok: false }, 403);
    await env.DB.prepare("INSERT INTO portal_eventos (corretor_id, quando, tipo, item) VALUES (?, ?, ?, ?)").bind(c.id, agora(), limpa(body.tipo, 30), limpa(body.item, 160)).run();
    return J({ ok: true });
  }

  return J({ ok: false, erro: "rota" }, 404);
}
