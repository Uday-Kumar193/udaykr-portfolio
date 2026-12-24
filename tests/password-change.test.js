import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,cp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";

test("owner password change verifies current password, account identity, server update and fresh sign-in",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"portfolio-password-change-"));
 const oldFetch=globalThis.fetch, email="owner@example.test", oldPassword="Test-only-previous-123!",newPassword="Test-only-replacement-456!";
 let password=oldPassword,ownerAllowed=true,identityMismatch=false,updateReject=false,sequence=0,updates=0,globalLogout=false;
 const tokens=new Map();
 try{
  await cp(new URL("../js",import.meta.url),join(dir,"js"),{recursive:true});await cp(new URL("../admin",import.meta.url),join(dir,"admin"),{recursive:true});
  await writeFile(join(dir,"package.json"),'{"type":"module"}');
  await writeFile(join(dir,"js/config.js"),'export const CONFIG={supabaseUrl:"https://mock.supabase.co",publishableKey:"sb_publishable_test_password_change_12345",contactEnabled:false,turnstileSiteKey:""};');
  globalThis.fetch=async(url,opt)=>{
   let status=200,data=null;
   const token=opt.headers.Authorization?.replace("Bearer ","");
   const actor=tokens.get(token);
   if(url.includes("/auth/v1/token")){
    const body=JSON.parse(opt.body);
    if(body.email!==email||body.password!==password){status=400;data={error:"invalid credentials"}}
    else{const id=identityMismatch?"wrong-id":"owner-id",access_token="test-token-"+(++sequence);tokens.set(access_token,id);data={access_token,expires_in:3600,user:{id,email}}}
   }else if(url.includes("/auth/v1/logout")){
    if(url.includes("scope=global")){globalLogout=true;tokens.clear()}else tokens.delete(token);
    status=204;
   }else if(url.includes("/portfolio_admins"))data=actor==="owner-id"&&ownerAllowed?[{user_id:"owner-id"}]:[];
   else if(url.endsWith("/auth/v1/user")){
    assert.ok(actor,"authenticated user endpoint");
    if(opt.method==="PUT"){
     const body=JSON.parse(opt.body);
     assert.equal(actor,"owner-id");
     assert.equal(body.current_password,password);
     assert.equal(token,"test-token-"+sequence,"password update uses fresh verified token");
     if(updateReject){status=422;data={error:"policy rejected password"}}
     else{password=body.password;updates++;data={id:"owner-id",email}}
    }else data={id:actor,email};
   }else throw Error("Unexpected request "+url);
   return new Response(status===204?null:JSON.stringify(data),{status});
  };
  const publicApi=await import(pathToFileURL(join(dir,"js/storage.js")));const ownerApi=await import(pathToFileURL(join(dir,"admin/auth.js")));const api={...publicApi,...ownerApi};
  await assert.rejects(api.changePassword(oldPassword,newPassword),/Sign in first/);
  await api.signIn(email,oldPassword);
  assert.deepEqual(await api.getOwnerAccount(),{id:"owner-id",email});
  await assert.rejects(api.changePassword("wrong",newPassword),/Current password is incorrect/);
  await assert.rejects(api.changePassword(oldPassword,"short"),/12 characters/);
  await assert.rejects(api.changePassword(oldPassword,oldPassword),/different/);
  await assert.rejects(api.changePassword(oldPassword,"abc".repeat(30)),/72 UTF-8 bytes/);
  assert.equal(updates,0);
  identityMismatch=true;
  await assert.rejects(api.changePassword(oldPassword,newPassword),/verification failed/);
  identityMismatch=false;
  assert.equal(updates,0);
  updateReject=true;
  await assert.rejects(api.changePassword(oldPassword,newPassword),/Password change was rejected/);
  assert.equal(updates,0);
  updateReject=false;
  await api.changePassword(oldPassword,newPassword);
  assert.equal(updates,1);
  assert.equal(globalLogout,true);
  assert.equal(api.loggedIn(),false);
  await assert.rejects(api.signIn(email,oldPassword),/Sign-in failed/);
  await api.signIn(email,newPassword);
  assert.equal(api.loggedIn(),true);
  ownerAllowed=false;
  await assert.rejects(api.changePassword(newPassword,oldPassword),/Authorized owner/);
  assert.equal(updates,1);
 }finally{globalThis.fetch=oldFetch;await rm(dir,{recursive:true,force:true})}
});
