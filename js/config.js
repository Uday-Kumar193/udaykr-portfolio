// Only PUBLIC client configuration belongs here. Never add a service-role key, secret key, owner email/password or database password. See First-time admin setup at admin/.
export const CONFIG = {
 supabaseUrl: "",
 publishableKey: "",
 // Optional: true only after deploying the contact Edge Function.
 contactEnabled: false,
 // Optional: Cloudflare Turnstile site key, matching the server secret.
 turnstileSiteKey: ""
};
