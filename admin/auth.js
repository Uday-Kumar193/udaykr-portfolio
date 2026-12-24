// Owner-only login, session, password and private content API.
import {CONFIG} from "../js/config.js";
import {configured,base} from "../js/api-config.js";
export {configured};
let accessToken="",expiresAt=0,lastActivity=0,sessionEpoch=0;
const IDLE_MS=15*60*1000;
function clearSession(){
 const token=accessToken;accessToken="";expiresAt=0;lastActivity=0;sessionEpoch++;
 return token;
}
async function revokeToken(token,scope="local"){
 if(!token)return;
 try{await fetch(base+"/auth/v1/logout?scope="+scope,{method:"POST",headers:{apikey:CONFIG.publishableKey,Authorization:"Bearer "+token},signal:AbortSignal.timeout(5000)})}catch{}
}
export function lockSession(reason="expired"){
 const token=clearSession();
 // Best effort: no refresh token is ever persisted or used by this client.
 void revokeToken(token);
 if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent("portfolio-session-locked",{detail:reason}));
}
export function loggedIn(){
 if(!accessToken)return false;
 if(Date.now()>=expiresAt){lockSession("expired");return false}
 if(Date.now()-lastActivity>=IDLE_MS){lockSession("idle");return false}
 return true;
}
export function touchSession(){
 if(loggedIn())lastActivity=Date.now();
}

function requireCloud(){if(!configured)throw new Error("Connect Supabase first (see the setup guide).")}
async function request(path,{method="GET",body,auth=false,headers={},raw=false,tokenOverride=""}={}){
 requireCloud(); if(auth&&!loggedIn())throw new Error("Sign in first.");
 const epoch=sessionEpoch;
 const h={apikey:CONFIG.publishableKey,...headers};
 if(auth)h.Authorization="Bearer "+(tokenOverride||accessToken);
 else if(CONFIG.publishableKey.split(".").length===3)h.Authorization="Bearer "+CONFIG.publishableKey;
 if(body!==undefined&&!raw)h["Content-Type"]="application/json";
 let response;
 try{response=await fetch(base+path,{method,headers:h,body:body===undefined?undefined:raw?body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});}
 catch {throw new Error("Connection failed. Check your Supabase setup and network.");}
 if(auth&&epoch!==sessionEpoch)throw new Error("Session ended. Sign in again.");
 if(!response.ok){if(auth&&(response.status===401||response.status===403))lockSession("denied");
  if(response.status===429)throw new Error("Too many requests. Please try again later.");
  if(response.status===401||response.status===403)throw new Error("Access denied. Sign in as the authorized portfolio owner.");
  throw new Error("Request failed ("+response.status+"). Check the setup or try again.");}
 const t=await response.text();return t?JSON.parse(t):null;
}
export async function signIn(email,password){
 clearSession();
 let session;
 try{session=await request("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password}})}
 catch(e){if(/Request failed \(400\)|Access denied/.test(e.message))throw Error("Sign-in failed. Check your email and password.");throw e}
 if(!session?.access_token)throw new Error("Sign-in failed.");
 accessToken=session.access_token;
 const ttl=Number(session.expires_in);expiresAt=Date.now()+(Number.isFinite(ttl)&&ttl>0?Math.min(ttl,3600):3600)*1000;lastActivity=Date.now();
 try{const rows=await request("/rest/v1/portfolio_admins?select=user_id",{auth:true});
 if(!rows?.length)throw new Error("This account is not an authorized portfolio owner.");}
 catch(e){void revokeToken(clearSession());throw e;}
}
export async function signOut(){const token=clearSession();await revokeToken(token)}
// Private identity is read from Auth, not from the editable public profile.
export async function getOwnerAccount(){
 const user=await request("/auth/v1/user",{auth:true});
 const owners=await request("/rest/v1/portfolio_admins?select=user_id",{auth:true});
 if(!user?.id||typeof user.email!=="string"||!owners?.some(row=>row.user_id===user.id)){
  lockSession("denied");throw Error("Authorized owner account required.");
 }
 return {id:user.id,email:user.email};
}
export async function changePassword(currentPassword,newPassword){
 if(!loggedIn())throw Error("Sign in first.");
 if(typeof currentPassword!=="string"||!currentPassword)throw Error("Enter your current password.");
 if(typeof newPassword!=="string"||newPassword.length<12||new TextEncoder().encode(newPassword).length>72)
  throw Error("Use a new password of at least 12 characters and at most 72 UTF-8 bytes.");
 if(currentPassword===newPassword)throw Error("Choose a different new password.");
 const epoch=sessionEpoch;
 const account=await getOwnerAccount();
 let freshToken="",updated=false;
 try{
  // Explicitly verify the current password even if the dashboard's
  // Require current password policy has not yet been enabled.
  let verified;
  try{verified=await request("/auth/v1/token?grant_type=password",{method:"POST",body:{email:account.email,password:currentPassword}})}
  catch(e){if(/Request failed \(400\)|Access denied/.test(e.message))throw Error("Current password is incorrect. Check it and try again.");throw e}
  freshToken=verified?.access_token||"";
  if(!freshToken||verified?.user?.id!==account.id)throw Error("Account verification failed. Sign in again.");
  if(epoch!==sessionEpoch||!loggedIn())throw Error("Session ended. Sign in again.");
  // Send the old password to the native Auth endpoint as well, so the
  // server enforces its current-password policy when enabled.
  try{await request("/auth/v1/user",{method:"PUT",auth:true,tokenOverride:freshToken,body:{current_password:currentPassword,password:newPassword}})}
  catch(e){if(/Request failed \(400\)|Request failed \(422\)/.test(e.message))throw Error("Password change was rejected. Check your current password and Supabase password requirements.");throw e}
  updated=true;
  const originalToken=clearSession();
  // Best effort global logout; already-issued JWTs can remain valid until expiry.
  await Promise.all([revokeToken(freshToken,"global"),revokeToken(originalToken)]);
 }finally{
  if(freshToken&&!updated)await revokeToken(freshToken);
 }
}
export async function publish(data){
 return request("/rest/v1/portfolio_content?on_conflict=id",{method:"POST",auth:true,headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:{id:"main",data,updated_at:new Date().toISOString()}});
}
export async function uploadAsset(file,kind){
 if(!file)throw new Error("Select a file.");
 if(!["resume","photo","image","document"].includes(kind))throw new Error("Invalid asset type.");
 const isPDF=kind==="resume"||kind==="document";
 const types=isPDF?["application/pdf"]:["image/jpeg","image/png","image/webp"];
 if(!types.includes(file.type)||file.size>5*1024*1024||file.size===0)throw new Error("Select a valid "+(isPDF?"PDF":"JPEG, PNG or WebP")+" under 5 MB.");
 const ext={"application/pdf":"pdf","image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[file.type];
 const path=kind+"/"+crypto.randomUUID()+"."+ext;
 await request("/storage/v1/object/portfolio-assets/"+path,{method:"POST",auth:true,raw:true,headers:{"Content-Type":file.type,"x-upsert":"false"},body:file});
 return base+"/storage/v1/object/public/portfolio-assets/"+path;
}
export const listMessages=()=>request("/rest/v1/portfolio_messages?select=*&order=created_at.desc&limit=100",{auth:true});
export const markRead=id=>request("/rest/v1/portfolio_messages?id=eq."+encodeURIComponent(id),{method:"PATCH",auth:true,body:{read_at:new Date().toISOString()}});
export const deleteMessage=id=>request("/rest/v1/portfolio_messages?id=eq."+encodeURIComponent(id),{method:"DELETE",auth:true});
// V3: private draft and atomic publish RPC. Requires supabase/upgrade-v3.sql.
export async function loadDraft(){
 const rows=await request("/rest/v1/portfolio_drafts?id=eq.main&select=data,updated_at",{auth:true});
 return rows?.[0]||null;
}
export async function saveDraft(data){
 return request("/rest/v1/portfolio_drafts?on_conflict=id",{method:"POST",auth:true,headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:{id:"main",data,updated_at:new Date().toISOString()}});
}
export async function publishV3(draft,publicData){
 return request("/rest/v1/rpc/publish_portfolio_v3",{method:"POST",auth:true,body:{p_draft:draft,p_public:publicData}});
}
