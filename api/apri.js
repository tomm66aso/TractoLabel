import { createHash, timingSafeEqual } from 'node:crypto';
const h = (t) => createHash('sha256').update(t).digest();
const uguali = (a, b) => timingSafeEqual(h(a), h(b));
const tentativi = new Map();

export async function POST(request) {
  const segreto = process.env.CHIAVE_SITO, codice = process.env.CODICE_CAVEAU;
  if (!segreto || !codice) return new Response(null, { status: 503 });
  const dentro = (request.headers.get('cookie') || '').split(/;\s*/).includes('sito=' + h(segreto + '|sito').toString('hex'));
  if (!dentro) return new Response(null, { status: 401 });
  const chi = request.headers.get('x-forwarded-for')?.split(',')[0] || '?', ora = Date.now();
  const p = (tentativi.get(chi) || []).filter((t) => ora - t < 600000);
  if (p.length >= 12) return new Response(null, { status: 429 });
  let dato = '';
  try { dato = String((await request.json()).codice ?? '').slice(0, 12); } catch { return new Response(null, { status: 400 }); }
  if (!uguali(dato, codice)) { p.push(ora); tentativi.set(chi, p); await new Promise((r) => setTimeout(r, 500)); return new Response(null, { status: 403 }); }
  tentativi.delete(chi);
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store', 'set-cookie': `stanza=${h(segreto + '|stanza').toString('hex')}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=7776000` } });
}
