// Public portfolio access only. Owner authentication lives in admin/auth.js.
import {CONFIG} from "./config.js";
import {DEFAULT_DATA} from "./data.js";
import {clone} from "./utils.js";
import {configured,base} from "./api-config.js";
export {configured};
async function request(path,{method="GET",body}={}){
 if(!configured)throw Error("Connect Supabase first.");
 const headers={apikey:CONFIG.publishableKey};
 if(CONFIG.publishableKey.split(".").length===3)headers.Authorization="Bearer "+CONFIG.publishableKey;
 if(body!==undefined)headers["Content-Type"]="application/json";
 let response;
 try{response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)})}
 catch{throw Error("Connection failed. Check the network and try again.")}
 if(!response.ok){
  if(response.status===429)throw Error("Too many requests. Try again later.");
  throw Error("Request failed. Please try again or use the direct email link.");
 }
 const t=await response.text();return t?JSON.parse(t):null;
}
export async function loadPortfolio(){
 if(!configured)return {data:clone(DEFAULT_DATA),source:"bundled"};
 try{const rows=await request("/rest/v1/portfolio_content?id=eq.main&select=data");
 if(rows?.length){
  const d=rows[0].data;
  if(d?.profile && typeof d.profile.name==="string" && ["projects","experience","skills","education","achievements"].every(k=>Array.isArray(d[k])))return {data:d,source:"cloud"};
  return {data:clone(DEFAULT_DATA),source:"offline"};
 }
 return {data:clone(DEFAULT_DATA),source:"unpublished"};}
 catch{return {data:clone(DEFAULT_DATA),source:"offline"};}
}
export async function sendMessage(body){
 if(!CONFIG.contactEnabled)throw new Error("Contact service is not enabled. Use the email link instead.");
 const result=await request("/functions/v1/contact",{method:"POST",body});
 if(!result?.ok)throw new Error("Message could not be sent. Please email directly.");
 return result;
}

