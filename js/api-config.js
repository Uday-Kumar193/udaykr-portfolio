import {CONFIG} from "./config.js";
function publicKey(key){
 if(typeof key!=="string"||key.length<=20||key.startsWith("sb_secret_"))return false;
 if(key.startsWith("sb_publishable_"))return true;
 try{const payload=JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));return payload.role==="anon"}catch{return false}
}
export const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(CONFIG.supabaseUrl) && publicKey(CONFIG.publishableKey);
export const base=CONFIG.supabaseUrl.replace(/\/$/,"");
