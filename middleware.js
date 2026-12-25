// Il sito si apre solo dal link segreto. Il segreto sta nelle variabili di Vercel, non nel codice.
export const config = { matcher: '/((?!anteprima.jpg|api/).*)' };
const enc = new TextEncoder();
export const impronta = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const biscotto = (r, n) => (r.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(n + '='))?.slice(n.length + 1);
const base = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
const pagina = (corpo, testa = '') => `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Caveau</title>${testa}<style>body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;background:#0b0705;color:#f4e6cf;font:400 clamp(26px,7vw,44px)/1.2 Impact,"Arial Black",sans-serif;text-align:center;padding:24px;box-sizing:border-box}a{color:#ffc65c}</style></head><body>${corpo}</body></html>`;

export default async function middleware(request) {
  const segreto = process.env.CHIAVE_SITO;
  const url = new URL(request.url);
  if (!segreto) return new Response(pagina('<p>Caveau chiuso.</p>'), { status: 503, headers: base });
  const giusta = await impronta(segreto + '|sito');
  if (url.pathname === '/per/' + segreto) {
    const testa = `<meta property="og:title" content="Nel caveau di Monaco è custodito qualcosa"><meta property="og:description" content="Una proposta di FORM per TractoLabel"><meta property="og:image" content="${url.origin}/anteprima.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=/">`;
    return new Response(pagina('<a href="/">Entra</a>', testa), { headers: { ...base, 'referrer-policy': 'no-referrer', 'set-cookie': `sito=${giusta}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=7776000` } });
  }
  if (biscotto(request, 'sito') !== giusta) return new Response(pagina('<p>Questo caveau è chiuso.</p>'), { status: 403, headers: base });
  if (url.pathname.startsWith('/s/') && biscotto(request, 'stanza') !== (await impronta(segreto + '|stanza'))) return new Response('Chiuso', { status: 403, headers: { 'cache-control': 'no-store' } });
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
