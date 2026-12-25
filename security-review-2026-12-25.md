# Security review and pentest: BRDMS (2026-12-25)

Scope: the guestbook API (worker/index.js), the moderation page, static pages and their headers, files in the repo.
Method: the same code run locally with `wrangler dev` and a local D1 copy, attacked with scripted requests, then every page loaded in a browser to check the CSP breaks nothing. The live workers.dev URL could not be reached from the test machine, so results are from the identical local build.

## Results: 45 checks

| Area | Check | Before | After |
|---|---|---|---|
| Injection | SQL injection in name/message and in the id path | pass | pass |
| XSS | script/HTML in messages shown as text; `javascript:` website links dropped | pass | pass |
| Auth | admin API without, empty, wrong, partial or Basic token | pass (401) | pass |
| Auth | token guessing | **fail**: unlimited tries | pass: 10 failures per IP per 15 min, then 429 |
| CSRF / spam | another site posting a form into the guestbook | **fail**: accepted | pass: JSON only (415), other origins 403 |
| DoS | 2 MB request body | **fail**: accepted | pass: 413 above 8 KB |
| Input | malformed or non-object JSON | pass | pass (generic 400, no stack trace) |
| Rate limit | guestbook posts per IP | pass (5 per 10 min) | pass |
| Methods | PUT/DELETE on the public endpoint | pass (405) | pass |
| Headers | CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy on pages | **fail**: none | pass (public/_headers) |
| Headers | same on API responses | **fail** | pass |
| Caching | moderation page cached | **fail** | pass: no-store + X-Robots-Tag noindex |
| Exposure | .dev.vars, wrangler.jsonc, worker source, migrations, .git, package.json served | pass (404) | pass |
| Secrets | secrets in the public repo | pass: none (.dev.vars git-ignored; ADMIN_TOKEN only in Cloudflare) | pass |
| CORS | permissive Access-Control-Allow-Origin | pass: none | pass |

CSP: `script-src 'self'` with no inline scripts (Astro set to emit scripts and styles as files; the Random page no longer uses an inline script). Inline `style` attributes are allowed because the canvases position items with them. All 12 pages load with zero CSP violations; canvas drag, ticker pause, review cards, guestbook submit and Random were clicked through.

## Known and accepted

- `npm audit` reports moderate/high advisories in build-time packages (css-what, domutils via svgo inside Astro). They only process this project's own files during the build and never run on the live site. The suggested fix downgrades Astro, so it is not applied; recheck when Astro updates.
- Shared IPs (mobile carriers use CGNAT) can share the 5-posts limit. Fine at this site's traffic.
- The moderation page HTML is public; data and actions need the token. Cloudflare Access can hide the page entirely (needs Zero Trust enabled on the account).
