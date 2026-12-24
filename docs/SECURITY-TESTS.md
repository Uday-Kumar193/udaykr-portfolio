# Live acceptance checklist (after your Supabase setup)

Use a test project first. Do not treat mocked browser checks as a live security audit.

1. Signed out: opening the website shows default or published content, with no personal credentials or inbox accessible.
2. Signed out: try REST POST/PATCH to portfolio_content and GET to portfolio_messages, using only the publishable key. Writes must fail; reads must fail or return no rows.
3. Signed out: call submit_portfolio_message RPC directly with a publishable key; it must fail. Direct inserts to portfolio_messages must also fail.
4. Create a throwaway confirmed Auth user NOT on the portfolio_admins allowlist. Sign in: the admin UI must deny access. Use that user's JWT to attempt a content write and inbox read, marking or deletion. Expect failure or no rows, never a modification. Delete test account afterward.
5. Authorized owner: sign in, edit a title, publish, reload as a guest in an independent browser. Confirm edited title appears, then restore. Owner should be able to upload a permitted asset; a non-owner should be denied.
6. Upload a test PDF and photo under 5 MB. Confirm both open publicly and the portfolio updates after publishing. Verify oversized and disallowed file types are rejected. Clean up test assets in Storage.
7. Contact with valid CAPTCHA: submit a test message, check dashboard, mark read and delete. If email notification is configured, verify delivery independently. An invalid CAPTCHA, missing token, invalid origin, oversized message or direct RPC call from anon must not store a message.
8. Test rate limit (safe test project only): fourth valid message from same email in one hour should be refused. Only three should be stored.
9. Reload dashboard: session is cleared intentionally. An unauthenticated visitor must not see admin controls.
10. Inspect all project Security Advisor results in Supabase. Resolve unexpected findings; public reads of portfolio_content and public Storage assets are intentional.
11. Test on the actual GitHub Pages URL with mobile and desktop; verify no broken links and contact service works on the final hostname.

## V3-specific live tests
- Before using V3, run upgrade-v3.sql after base setup. Sign in with the authorized owner; create a private draft with a unique test string not in the published version. The public site must not show it.
- Sign out. With only the publishable key, GET /rest/v1/portfolio_drafts and POST /rest/v1/rpc/publish_portfolio_v3 must be rejected or return no draft rows. Repeat with a non-owner JWT. Verify no content is changed.
- Sign in as owner, add a test project, hide it, publish. Confirm the private draft retains it and the public REST payload does not contain its title/details. Confirm actual visitor page does not show it. Restore test changes.
- Test saving private drafts and public publishing separately. Reload and sign in; previously saved draft should be retained even when public copy differs. Public preview must not send contact messages.
- Check custom sections, navigation visibility, images, PDFs, theme, public SEO fields, mobile preview, and item ordering on the deployed URL.
- Upload permitted test media and check URLs. Delete from media library and verify only its reference is removed. Explicitly remove unused test objects from the Storage dashboard if desired.
- Repeat security advisor checks. The public bucket is deliberately public; draft JSON and messages must remain owner-only.


## V3.1 Secure login checks
- Before Supabase is configured, the dashboard is locked on localhost and on Pages. No local editor button.
- After setup, a wrong password and a valid but non-allowlisted user both leave the dashboard hidden. The password field clears after an attempt.
- Sign in as the owner, save a test draft, reload: the login screen returns. Sign in again and confirm the saved draft.
- Sign in, leave the tab idle for 15 minutes, then return. The browser workspace locks and discards unsaved changes. An expired or denied authenticated API session also locks; no refresh token is kept by the browser.
- Check localStorage and sessionStorage: they must contain no access tokens, refresh tokens or passwords (theme preference may remain).
- Sign out, then use Back: private editor should not reappear. Verify signing in with the existing authorized account still works.
- Review Supabase Auth settings, choose a strong unique password, disable self-service signups and configure Auth rate limits. Keep the publishable key public, all secret keys and account passwords private.
- Client-side timeout and logout do not guarantee immediate server-side invalidation of an already issued JWT. The database checks the live owner UUID on each protected operation; removing that UUID disables owner access.


## V3.2 owner password change
- In the live Supabase Auth Email provider settings, enable Require current password when changing password and secure password change / recent-login reauthentication if available. Set strong password requirements and rate limits.
- Open Account & security as the authorized owner. Confirm it shows the Auth login email, not the publicly editable contact email.
- Attempt mismatch, weak/same/oversized new password, and incorrect current password: no password change. Use a test owner account/project for negative tests.
- Confirm a valid password change signs out. Old password fails and new password works; saved private draft and public portfolio remain unchanged.
- Verify passwords are absent from local/session storage, exported portfolio JSON and public responses. Do not capture screenshots or logs containing actual credentials.
- Test the provider's direct password-update endpoint with a wrong current password (the configured server policy must reject it) and review Auth audit logs. A UI-only check is not a server security policy.
- Auth session revocation is best effort; existing access JWTs may stay valid until expiration. Remove the old owner's allowlist UID if replacing a compromised account.

## V3.3 separate admin folder
- Open the public portfolio URL, then append /admin/ (no admin.html). Confirm the login form or first-time setup appears and the content editor is inaccessible before sign-in.
- After signing in, use Account & security to change the password. Verify old password is rejected and new password accepted; saved portfolio data remains unchanged.
- Verify preview and bundled asset links work at the actual GitHub Pages repository URL. The admin folder's public code is not a security boundary; password verification and authorization are enforced by Supabase.
