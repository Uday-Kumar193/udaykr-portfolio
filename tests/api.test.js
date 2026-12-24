import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,cp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
test("cloud REST adapter contract with mocked fetch (no live credentials)",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"portfolio-test-"));
 const oldFetch=globalThis.fetch;let requests=[],owner=false,content=null;
 try{
  await cp(new URL("../js",import.meta.url),join(dir,"js"),{recursive:true});await cp(new URL("../admin",import.meta.url),join(dir,"admin"),{recursive:true});
  await writeFile(join(dir,"package.json"),'{"type":"module"}');
  await writeFile(join(dir,"js/config.js"),'export const CONFIG={supabaseUrl:"https://mock.supabase.co",publishableKey:"sb_publishable_mock_test_only_123456",contactEnabled:true,turnstileSiteKey:"mock"};');
  globalThis.fetch=async(url,options)=>{
   requests.push({url,options});let result=null,code=200;
   if(url.includes("/auth/v1/token")){owner=JSON.parse(options.body).email==="owner@example.com";result={access_token:"test-access-token"}}
   else if(url.includes("/portfolio_admins"))result=owner?[{user_id:"mock-user"}]:[];
   else if(url.includes("/portfolio_content")){if(options.method==="POST"){assert.equal(options.headers.Authorization,"Bearer test-access-token");content=JSON.parse(options.body).data;code=201}else result=content?[{data:content}]:[]}
   else if(url.includes("/storage/v1/object/")){assert.equal(options.headers["Content-Type"],"application/pdf");result={Key:"mock"}}
   else if(url.includes("/portfolio_messages")){if(options.method==="GET")result=[{id:"1"}];else code=204}
   else if(url.includes("/functions/v1/contact"))result={ok:true,notified:false};
   else if(url.includes("/auth/v1/logout"))code=204;
   else throw new Error("Unexpected request");
   return new Response(code===204||result===null?null:JSON.stringify(result),{status:code});
  };
  const publicApi=await import(pathToFileURL(join(dir,"js/storage.js")));const ownerApi=await import(pathToFileURL(join(dir,"admin/auth.js")));const api={...publicApi,...ownerApi};
  assert.equal(api.configured,true);
  assert.equal((await api.loadPortfolio()).source,"unpublished");
  await assert.rejects(api.signIn("other@example.com","mock-pass"),/not an authorized/);
  assert.equal(api.loggedIn(),false);
  await assert.rejects(api.publish({}),/Sign in first/);
  await api.signIn("owner@example.com","mock-pass");assert.equal(api.loggedIn(),true);
  const d=(await api.loadPortfolio()).data;d.profile.headline="Updated headline";await api.publish(d);
  assert.equal((await api.loadPortfolio()).data.profile.headline,"Updated headline");
  const file=new File(["%PDF mock"],"resume.pdf",{type:"application/pdf"});
  assert.match(await api.uploadAsset(file,"resume"),/^https:\/\/mock\.supabase\.co\/storage\/v1\/object\/public\/portfolio-assets\/resume\//);
  await assert.rejects(api.uploadAsset(new File(["x"],"bad.html",{type:"text/html"}),"photo"),/valid/);
  assert.equal((await api.listMessages()).length,1);await api.markRead("1");await api.deleteMessage("1");
  assert.equal((await api.sendMessage({name:"Mock",email:"test@example.com"})).ok,true);
  await api.signOut();assert.equal(api.loggedIn(),false);await assert.rejects(api.listMessages(),/Sign in first/);
  assert.ok(requests.some(x=>x.url.endsWith("/functions/v1/contact")));
 }finally{globalThis.fetch=oldFetch;await rm(dir,{recursive:true,force:true})}
});
