// No endereço da Freitas (freitasconstrucoes.pages.dev), a raiz abre o portal do corretor.
// No endereço do Mar de Antunes nada muda.
export async function onRequest({ request, next }) {
  const u = new URL(request.url);
  if (u.pathname === "/" && /^freitasconstrucoes\./.test(u.hostname)) return Response.redirect(u.origin + "/portal/", 302);
  return next();
}
