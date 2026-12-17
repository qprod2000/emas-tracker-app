// Verifikasi login Cloudflare Access untuk API Emas Tracker.
//
// Aplikasi dijaga Access di emas.adua.my.id; Access meneruskan JWT di header
// cf-access-jwt-assertion. Token diverifikasi di sini (tanda tangan RS256,
// issuer, audience, masa berlaku) agar API tidak bisa dipakai lewat URL
// *.vercel.app yang tidak melewati Access. Tanpa dependensi: Web Crypto saja.
//
// Env: CF_ACCESS_TEAM_DOMAIN (mis. aduaaithanaya.cloudflareaccess.com)
//      CF_ACCESS_AUD (Application Audience aplikasi Access emas.adua.my.id)

type Jwk = JsonWebKey & { kid?: string };
let keys: { at: number; list: Jwk[] } | null = null;

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const json = (s: string) => JSON.parse(new TextDecoder().decode(b64url(s)));

async function certs(team: string, refresh = false): Promise<Jwk[]> {
  if (!refresh && keys && Date.now() - keys.at < 3600_000) return keys.list;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error(`certs HTTP ${r.status}`);
  const list = ((await r.json()) as { keys?: Jwk[] }).keys ?? [];
  keys = { at: Date.now(), list };
  return list;
}

export type AccessCheck = { ok: true; email: string } | { ok: false; status: 401 | 503; error: string };

export async function verifyAccess(token: string | undefined): Promise<AccessCheck> {
  const team = (process.env.CF_ACCESS_TEAM_DOMAIN || '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const aud = (process.env.CF_ACCESS_AUD || '').trim();
  if (!team || !aud) return { ok: false, status: 503, error: 'Login belum dikonfigurasi di server' };
  if (!token) return { ok: false, status: 401, error: 'Perlu login lewat emas.adua.my.id' };
  try {
    const [h, p, sig] = token.split('.');
    if (!h || !p || !sig) throw new Error('format token');
    const header = json(h) as { alg?: string; kid?: string };
    if (header.alg !== 'RS256') throw new Error('alg');
    let jwk = (await certs(team)).find((k) => k.kid === header.kid);
    if (!jwk) jwk = (await certs(team, true)).find((k) => k.kid === header.kid);
    if (!jwk) throw new Error('kid tidak dikenal');
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
    if (!valid) throw new Error('tanda tangan');
    const claims = json(p) as { iss?: string; aud?: string | string[]; exp?: number; nbf?: number; email?: string };
    const now = Math.floor(Date.now() / 1000);
    if (claims.iss !== `https://${team}`) throw new Error('issuer');
    if (!(Array.isArray(claims.aud) ? claims.aud : [claims.aud]).includes(aud)) throw new Error('audience');
    if (!claims.exp || claims.exp < now - 60) throw new Error('kedaluwarsa');
    if (claims.nbf && claims.nbf > now + 60) throw new Error('belum berlaku');
    return { ok: true, email: String(claims.email ?? '') };
  } catch (e) {
    console.warn('access: token ditolak:', e instanceof Error ? e.message : e);
    return { ok: false, status: 401, error: 'Sesi login tidak valid, muat ulang halaman' };
  }
}
