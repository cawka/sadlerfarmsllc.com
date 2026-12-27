// Cloudflare Pages Function: password-protects every request (pages, images,
// video segments, PDFs) with HTTP Basic Auth before the static file is served.
// GitHub Pages ignores this folder; it only takes effect on Cloudflare Pages.
//
// Settings (Cloudflare dashboard > the Pages project > Settings > Variables
// and Secrets; set them as encrypted "Secret" values):
//   SITE_USER  login name visitors type, e.g. "sadler"
//   SITE_PASS  the shared password
//   AUTH=off   optional: turns the check off (site becomes public)
//
// If SITE_PASS is missing the site stays locked (fails closed).

const REALM = 'Sadler Farms';

export async function onRequest({ request, env, next }) {
  if (env.AUTH === 'off') return next();

  if (!env.SITE_PASS) {
    return new Response('Site password is not configured.', {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  const header = request.headers.get('Authorization') || '';
  const expected = 'Basic ' + btoa(`${env.SITE_USER || ''}:${env.SITE_PASS}`);

  if (!(await sameString(header, expected))) {
    return new Response('Login required.', {
      status: 401,
      headers: {
        'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  // Shared caches must not hand protected files to someone without the password.
  if (!out.headers.has('Cache-Control')) out.headers.set('Cache-Control', 'private');
  return out;
}

// Compare via SHA-256 digests so the check takes the same time however many
// characters of a guess are right.
async function sameString(a, b) {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const x = new Uint8Array(da), y = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
