import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,cp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {upgradeData,publicProjection} from "../js/model.js";
test("private draft, atomic publish and cloud asset contract (mocked)",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"portfolio-v3-api-")),old=globalThis.fetch;let privateData=null,published=null,owner=false,uploaded=[];
 try{
  await cp(new URL("../js",import.meta.url),join(dir,"js"),{recursive:true});await cp(new URL("../admin",import.meta.url),join(dir,"admin"),{recursive:true});await writeFile(join(dir,"package.json"),'{"type":"module"}');await writeFile(join(dir,"js/config.js"),'export const CONFIG={supabaseUrl:"https://mock.supabase.co",publishableKey:"sb_publishable_test_v3_key_12345",contactEnabled:true,turnstileSiteKey:"mock"};');
  globalThis.fetch=async(url,opt)=>{let data=null,status=200;if(url.includes("/auth/v1/token")){owner=JSON.parse(opt.body).email==="owner@example.com";data={access_token:"fake-owner-token"}}else if(url.includes("/portfolio_admins"))data=owner?[{user_id:"test"}]:[];else if(url.includes("/portfolio_drafts")){assert.equal(opt.headers.Authorization,"Bearer fake-owner-token");if(opt.method==="POST"){privateData=JSON.parse(opt.body).data;status=201}else data=privateData?[{data:privateData}]:[]}else if(url.includes("/rpc/publish_portfolio_v3")){assert.equal(opt.headers.Authorization,"Bearer fake-owner-token");const b=JSON.parse(opt.body);privateData=b.p_draft;published=b.p_public;status=204}else if(url.includes("/portfolio_content"))data=published?[{data:published}]:[];else if(url.includes("/storage/v1/object/")){uploaded.push(url);data={Key:"mock"}}else if(url.includes("/auth/v1/logout"))status=204;else throw Error("Unexpected URL "+url);return new Response(status===204||data===null?null:JSON.stringify(data),{status})};
  const publicApi=await import(pathToFileURL(join(dir,"js/storage.js")));const ownerApi=await import(pathToFileURL(join(dir,"admin/auth.js")));const api={...publicApi,...ownerApi};await assert.rejects(api.loadDraft(),/Sign in/);await assert.rejects(api.signIn("guest@example.com","mock"),/not an authorized/);await api.signIn("owner@example.com","mock");
  const d=upgradeData();d.projects[0].visible=false;d.profile.name="Private name";await api.saveDraft(d);assert.equal((await api.loadDraft()).data.profile.name,"Private name");assert.equal((await api.loadPortfolio()).source,"unpublished");await api.publishV3(d,publicProjection(d));assert.equal((await api.loadPortfolio()).data.projects.length,8);assert.equal((await api.loadDraft()).data.projects.length,9);
  assert.match(await api.uploadAsset(new File(["%PDF"],"doc.pdf",{type:"application/pdf"}),"document"),/document\//);assert.match(await api.uploadAsset(new File(["mock"],"image.png",{type:"image/png"}),"image"),/image\//);await assert.rejects(api.uploadAsset(new File(["x"],"bad.html",{type:"text/html"}),"image"),/valid/);await assert.rejects(api.uploadAsset(new File(["x"],"x.png",{type:"image/png"}),"../evil"),/Invalid asset/);assert.equal(uploaded.length,2);await api.signOut();await assert.rejects(api.publishV3(d,publicProjection(d)),/Sign in/);
 }finally{globalThis.fetch=old;await rm(dir,{recursive:true,force:true})}
});
