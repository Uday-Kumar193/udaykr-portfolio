import {$} from "./utils.js";
import {CONFIG} from "./config.js";
import {configured,sendMessage} from "./storage.js";
let initialized=false;
export function initContact(site={},preview=false){
 const form=$("#contact-form"),status=$("#contact-status"),fallback=$("#email-fallback"),result=$("#form-result");
 if(preview||site.showContactForm===false||!configured||!CONFIG.contactEnabled||!CONFIG.turnstileSiteKey){form.hidden=true;status.textContent=preview?"Contact form is disabled in draft preview.":(site.contactOfflineText||"Email directly.");return;}
 status.textContent=site.contactOnlineText||"Your message will be delivered to my inbox.";form.hidden=false;fallback.hidden=true;if(initialized)return;initialized=true;
 let widgetId=null,ready=!CONFIG.turnstileSiteKey;
 if(CONFIG.turnstileSiteKey){const script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;script.onload=()=>{try{widgetId=window.turnstile.render("#turnstile-widget",{sitekey:CONFIG.turnstileSiteKey});ready=true}catch{result.textContent="Verification did not load. Email me directly.";fallback.hidden=false}};script.onerror=()=>{result.textContent="Verification did not load. Email me directly.";fallback.hidden=false};document.head.append(script)}
 form.addEventListener("submit",async e=>{e.preventDefault();const submit=form.querySelector("button[type=submit]");if(!ready){result.textContent="Verification is not ready. Try again or email directly.";return}const values=Object.fromEntries(new FormData(form));if(CONFIG.turnstileSiteKey){values.turnstileToken=window.turnstile?.getResponse(widgetId)||"";if(!values.turnstileToken){result.textContent="Complete the verification first.";return}}submit.disabled=true;result.textContent="Sending…";try{await sendMessage(values);result.textContent="Message received. Thank you!";form.reset()}catch(error){result.textContent=error.message;fallback.hidden=false}finally{submit.disabled=false;if(widgetId!==null)window.turnstile?.reset(widgetId)}})
}
