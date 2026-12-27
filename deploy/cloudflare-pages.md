# Deploying on Cloudflare Pages (password-protected)

An alternative to GitHub Pages. Cloudflare builds the site from the repo on
every push, and `functions/_middleware.js` asks for a username and password
before it serves any file: pages, images, video and PDFs alike.
GitHub Pages ignores `functions/`, so nothing changes there until you switch.

## One-time setup (Cloudflare dashboard)

1. **Workers & Pages > Create > Pages > Connect to Git**: pick
   `cawka/sadlerfarmsllc.com`, branch `main`.
2. Build settings:
   - Framework preset: **Astro** (or None)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `24`
3. **Settings > Variables and Secrets** (Production; add to Preview too if
   preview builds should be locked as well), type **Secret**:
   - `SITE_USER`: the login name, e.g. `sadler`
   - `SITE_PASS`: the shared password

   Without `SITE_PASS` the site answers "not configured" instead of going
   public. `AUTH` = `off` turns the password off on purpose.
4. Deploy. Check `https://<project>.pages.dev`: the browser should ask for
   the login. The footer shows the deployed commit.
5. **Custom domain** (when ready to move the live site): Pages project >
   Custom domains > `sadlerfarmsllc.com` (and `www`). The DNS is already in
   this Cloudflare account, so it swaps the records itself. Then turn off
   GitHub Pages (repo Settings > Pages) and remove
   `.github/workflows/deploy.yml` and `public/CNAME`.
6. Optional: make the GitHub repo private (Settings > General > Danger
   zone). Cloudflare keeps building from it; GitHub Pages would stop, which
   no longer matters.

## Changing or sharing the password

Edit `SITE_PASS` in the dashboard and redeploy (Deployments > ... > Retry).
Everyone then needs the new password.

## Per-person logins instead (Cloudflare Access)

Zero Trust > Access > Applications > Add > Self-hosted, domain = the site,
policy "Allow" with a list of emails. Visitors get a one-time code by email.
Free for up to 50 users. If you use it, set `AUTH` = `off` so visitors are
not asked twice.

## Limits (free plan)

Unlimited static traffic; 500 builds a month; the password check runs on
every request and is free up to 100,000 requests a day (one full visit with
the film is roughly 100-200). Over the limit, requests fail until the next
day; nothing is billed.
