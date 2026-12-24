import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,cp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";

test("secure owner session expires, locks after inactivity, and rejects revoked/unauthorized credentials",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"portfolio-secure-auth-"));
 const originalFetch=globalThis.fetch, originalNow=Date.now;
 let now=originalNow(),ttl=3600,forceDenied=false,owner=false,logoutCalls=0;
 try{
  await cp(new URL("../js",import.meta.url),join(dir,"js"),{recursive:true});await cp(new URL("../admin",import.meta.url),join(dir,"admin"),{recursive:true});
  await writeFile(join(dir,"package.json"),'{"type":"module"}');
  await writeFile(join(dir,"js/config.js"),'export const CONFIG={supabaseUrl:"https://mock.supabase.co",publishableKey:"sb_publishable_test_secure_key_12345",contactEnabled:false,turnstileSiteKey:""};');
  Date.now=()=>now;
  globalThis.fetch=async(url,opt)=>{
   let status=200,data=null;
   if(url.includes("/auth/v1/token")){
    const body=JSON.parse(opt.body);
    if(body.password!=="mock"){status=400;data={error:"invalid credentials"}}
    else{owner=body.email==="owner@example.com";data={access_token:"mock-token",refresh_token:"do-not-store-this",expires_in:ttl}}
   }else if(url.includes("/auth/v1/logout")){assert.equal(opt.headers.Authorization,"Bearer mock-token");logoutCalls++;status=204}
   else if(url.includes("/portfolio_admins"))data=owner?[{user_id:"owner"}]:[];
   else if(url.includes("/portfolio_drafts")){assert.equal(opt.headers.Authorization,"Bearer mock-token");if(forceDenied){status=403;data={}}else data=[]}
   else throw Error("Unexpected endpoint "+url);
   return new Response(status===204?null:JSON.stringify(data),{status});
  };
  const publicApi=await import(pathToFileURL(join(dir,"js/storage.js")));const ownerApi=await import(pathToFileURL(join(dir,"admin/auth.js")));const api={...publicApi,...ownerApi};
  await assert.rejects(api.signIn("owner@example.com","wrong"),/Check your email and password/);
  assert.equal(api.loggedIn(),false);
  await assert.rejects(api.signIn("other@example.com","mock"),/not an authorized/);
  assert.equal(api.loggedIn(),false);
  await api.signIn("owner@example.com","mock");
  now+=14*60*1000;api.touchSession();now+=14*60*1000;
  assert.equal(api.loggedIn(),true,"real activity extends idle deadline");
  now+=16*60*1000;
  assert.equal(api.loggedIn(),false,"owner session locked when idle");
  await assert.rejects(api.loadDraft(),/Sign in first/);
  ttl=60;await api.signIn("owner@example.com","mock");
  now+=61*1000;
  assert.equal(api.loggedIn(),false,"access token expiration locks before idle timeout");
  ttl=3600;await api.signIn("owner@example.com","mock");forceDenied=true;
  await assert.rejects(api.loadDraft(),/Access denied/);
  assert.equal(api.loggedIn(),false,"revoked session cleared on denied API request");
  forceDenied=false;await api.signIn("owner@example.com","mock");
  await api.signOut();assert.equal(api.loggedIn(),false);
  assert.ok(logoutCalls>=4);
 }finally{Date.now=originalNow;globalThis.fetch=originalFetch;await rm(dir,{recursive:true,force:true})}
});
