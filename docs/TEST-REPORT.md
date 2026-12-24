# V3.3 Secure verification report

## Passed checks

### 15 automated Node tests
- V2 migration retains nine projects, two internship records, six skill categories, education and achievements; seeds V3 fields.
- V3 data round-trips editable profile, project images/gallery/links/metrics, skills, custom sections, socials, media and appearance.
- Record creation, duplication, order changes and deletion semantics; invalid URLs, duplicate IDs, inaccessible custom colors and invalid required data handled.
- Public projection excludes hidden records, hidden custom section content, media-library metadata and project-linked highlights.
- Mocked API contracts for authorized/unauthorized login, secure private draft, atomic public publish, image/PDF uploads, private inbox, contact validation and optional mail failure.

- Additional secure-auth tests: wrong password, non-owner denial, inactivity deadline and activity renewal, token expiration, denial on authenticated API request, logout.

- New password-change tests: authenticated owner verification, current-password validation, mismatch identity rejected, weak/same/oversized password rejected, rejected update preserves current credential, authenticated fresh-session password update, logout, old-password failure and new-password sign-in; revoked owner denied.

- Admin-folder separation test: old root admin.html removed, private session and CRUD API only in admin/auth.js, visitor adapter has read/contact methods, workflow deploys the admin directory.

### Actual Chromium browser acceptance
Tested the shipped HTML/JS/CSS through a local HTTP server using headless Chromium at 1440px and 390px using a nested /portfolio-v3/ repository path that mimics GitHub Pages:
- New /admin/ entry point, hidden editor before sign-in, embedded first-time setup details, public owner link, bundled PDF path from nested admin, and setup details hidden after sign-in.
- Public portfolio, all nine projects, category filter, expandable details, theme switching/persistence, genuine downloadable PDF, and mobile navigation.
- All original 16 admin content tabs plus Account & security; profile, project, experience, skills, education, achievements, highlights, socials, custom sections, section headings and ordering, appearance, branding/SEO, media registration and authenticated inbox state.
- Project add, edit, duplicate, remove, reorder and hide; custom section creation and ordering.
- Same-origin draft preview, desktop/mobile controls; hidden records absent from preview; updated text and layout reflected.
- Private cloud draft save, reload and re-authenticate, discard, JSON export/import, sign-out; separate normal visitor still sees original data.
- Responsive public/mobile admin pages: no horizontal overflow at tested mobile width. Inspected desktop, mobile and preview screenshots.
- Real browser interactions against **mocked cloud endpoints**: unconfigured setup has no editor, wrong password and non-owner denied, password visibility toggle, password field cleared, owner sign-in, in-memory token and reload lock, simulated 15-minute idle lock and re-login, PDF and image gallery upload controls, private draft persistence request, atomic publish request with hidden record removed, inbox read/delete, logout, changed public rendering and contact submit with mocked CAPTCHA.

- V3.2 actual browser interaction with simulated Auth service: open Account & security, confirm private login email, unsaved-edit password-change guard, mismatch and wrong-current-password errors, show/hide fields, successful update, password-change confirmation on sign-out, old password rejected, new password accepted, saved portfolio unchanged, and no password in public/private portfolio JSON.

### Local SQL verification
Executed the actual base setup and V3 migration (including rerun) in PostgreSQL-WASM/PGlite 0.6.4 with stand-in Supabase Auth and Storage system tables/roles:
- RLS rejects signed-out access to private drafts and non-owner draft/content writes; only owner reads/writes.
- Owner saves a draft while public content remains empty; atomic publish creates distinct private/public copies.
- Invalid public payload rolls back private draft mutation.
- Public projection does not contain hidden project title.
- Owner-only Storage policies; service-role-only contact RPC with per-sender throttle; owner inbox read, mark and delete.
- This verifies database SQL semantics in a local representative database, not a live hosted Supabase installation.

### Static and artifact checks
- All JS modules syntax-checked.
- HTML parsed, unique static IDs, same-page anchors and all local file/module references verified.
- CSS braces checked and GitHub Actions workflow parses.
- Bundled profile PDF remains valid and downloaded successfully through Chromium.
- ZIP integrity tested after packing.

## Reproduce
```sh
npm run check
```
Browser acceptance:
```sh
pip install playwright
playwright install chromium
python tests/browser-check.py
```
Optional local SQL (test-only package, not a runtime dependency):
```sh
npm install --no-save @electric-sql/pglite@0.6.4
node tests/sql-check.mjs
```

## Live requirements and limitations
No live Supabase project or GitHub repo was accessed or deployed during this admin-folder restructure. The user-created project must be configured and tested separately. Real login, storage uploads, Turnstile verification, Resend email delivery and public deployment must be confirmed in the user's own project via SECURITY-TESTS.md. Browser cloud endpoints were simulated; local SQL used stand-in Auth/Storage schemas. The content editor does not allow arbitrary JavaScript/HTML, private service credentials or application logic changes. SEO metadata is updated client-side, not guaranteed for non-JavaScript social crawlers. Public media is intentionally public even in a private draft. The bundled PDF is a profile summary, pending the actual resume. External project links and metrics were preserved from the supplied README and not independently live-verified.
