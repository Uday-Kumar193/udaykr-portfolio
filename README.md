# Uday Kumar — Portfolio V3.3 Secure · Full Content Management System

Vanilla HTML/CSS/JavaScript, GitHub Pages, and Supabase. Built on V2 and preserves the nine projects, two internships, technical skills, education and achievements supplied in the original profile. V3 extends the owner dashboard, adds private drafts and supports an editable public website without source-code changes for ordinary content updates.

## 1. Run the portfolio

Extract the ZIP and open the `portfolio` folder (the one containing `index.html`) in VS Code. Start a local HTTP server:

```powershell
python -m http.server 8000
```

- Public portfolio: http://localhost:8000/
- Separate owner panel: http://localhost:8000/admin/

The public portfolio can run without a Supabase connection. All owner account and database setup instructions live inside the **First-time admin setup** panel at `admin/`. The owner panel requires a configured backend and valid login before it shows editing tools. Content and password changes are made there after sign-in.

## 2. GitHub Pages deployment

1. Create a GitHub repo (public repositories generally support free Pages). Review your public profile details.
2. Put the **contents** of the extracted `portfolio` directory at the repo root (not inside a second portfolio folder), including `.github`. Review `js/config.js` and ensure it only contains PUBLIC values.
3. In Settings → Pages choose GitHub Actions as the source.
4. Push to `main` (or trigger the included workflow). For a new empty repository, run from the portfolio directory:
   ```powershell
   git init
   git add .
   git commit -m "Deploy portfolio V3.3 Secure"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```
   If reusing a repository, back up your old source and use its existing remote; do not overwrite repository history. In repository Settings → Pages choose GitHub Actions, then Actions → Deploy portfolio → Run workflow (or rerun a failed job). It deploys only `index.html`, `admin/`, shared CSS, JS, and assets.
5. Open the exact deployed URL from Settings → Pages. Append `admin/` to the portfolio URL to access the separate owner dashboard.
6. After setup, normal content updates need no Git push. Application code and backend configuration changes still do.

Runtime SEO fields update the browser's document title, description, Open Graph fields and favicon. Some social link previews/search crawlers do not execute JavaScript on a static Pages site; if their preview must update reliably, edit the static meta defaults or run a build/pre-render and redeploy. This is a limitation of client-rendered static hosting, not a promise that dynamic metadata is indexed by every crawler.

## 3. Contact form and optional email notifications

Direct email contact works without the backend. To activate real submissions:
1. Create a Cloudflare Turnstile widget for the real GitHub Pages hostname (and localhost for testing). Store its site key publicly; keep the secret private.
2. Deploy the `contact` Edge Function using the Supabase CLI (see official CLI docs) after linking the correct project:
   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy contact --no-verify-jwt
   ```
3. Add Edge Function secrets: `ALLOWED_ORIGINS` (exact origins without path or trailing slash, comma separated), `TURNSTILE_SECRET_KEY`, and optionally `RESEND_API_KEY`, `CONTACT_FROM` (verified sender), `CONTACT_TO` (recipient).
4. Set `contactEnabled: true` and the public `turnstileSiteKey` in `js/config.js`. Push those configuration changes. Keep Website text → Enable contact form checked in the admin.
5. Test a signed-out visitor submission and verify it appears in Inbox. Verify optional Resend notifications separately. The server saves the message before emailing; email failure does not lose it. The contact form is disabled in draft preview.

## 4. Testing

Run with Node.js 24+:
```sh
npm run check
```

Optional local SQL checks: `npm install --no-save @electric-sql/pglite@0.6.4` then `node tests/sql-check.mjs` (test-only dependency).

See `docs/TEST-REPORT.md` for actual checks and `docs/SECURITY-TESTS.md` for required live acceptance tests. This package contains no live credentials, has not been deployed, and cannot verify your Supabase database, storage, CAPTCHA or Resend service until connected. Optional browser tests are in `tests/browser-check.py`; run them locally with Python Playwright and Chromium if available.

## 5. Operational limits

- Content changes are data-driven. New application functionality, secret configuration, database policies, static metadata for non-JS crawlers and backend deployment still require technical setup.
- Media uploads are JPEG/PNG/WebP or PDF, up to 5 MB each. To permanently delete public Storage objects, check they are no longer referenced and remove them through Supabase Storage. Removing a media-library entry only removes the editor reference.
- V3 JSON documents have a 650 KB client validation limit (database constraint 700 KB), 150 records per collection and practical per-field limits.
- Owner session is intentionally in-memory. Save drafts before refreshing or leaving the workspace idle. Underlying public HTML/JS remains viewable by anyone; this is access control, not encrypted client assets. Use HTTPS for production. The administrator UI expects the standard hosted https://PROJECT_REF.supabase.co URL, not a custom backend domain.
- Public content is fetched at visit/reload; existing open tabs are not pushed updates in real time.
- Project links and provided metrics were preserved from your README, not independently verified.
- Free-tier plans/quotas may change; no paid service has been purchased or provisioned.

## Official documentation
- RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Storage: https://supabase.com/docs/guides/storage/security/access-control
- Edge Functions: https://supabase.com/docs/guides/functions
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages
- Turnstile: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
