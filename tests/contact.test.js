import test from "node:test";
import assert from "node:assert/strict";
test("edge contact validation, throttling response, and email failure (mocked)",async()=>{
 const oldFetch=globalThis.fetch;
 const settings={ALLOWED_ORIGINS:"https://example.github.io",TURNSTILE_SECRET_KEY:"mock-secret",SUPABASE_URL:"https://mock.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"test-service"};
 let handler,dbStatus=200,mailStatus=200,dbCalls=0,mailCalls=0,captchaSuccess=true;
 globalThis.Deno={env:{get:k=>settings[k]},serve:fn=>{handler=fn}};
 globalThis.fetch=async(url,opts)=>{
  if(url.includes("siteverify"))return Response.json({success:captchaSuccess,hostname:"example.github.io"});
  if(url.includes("/rpc/")){dbCalls++;assert.equal(opts.headers.Authorization,"Bearer test-service");return Response.json(dbStatus===429?{code:"P0001"}:"mock-id",{status:dbStatus});}
  if(url.includes("resend.com")){mailCalls++;return Response.json({},{status:mailStatus});}
  throw new Error("Unexpected URL");
 };
 try{
  await import("../supabase/functions/contact/index.ts");
  assert.equal(typeof handler,"function");
  const payload={name:"Visitor",email:"visitor@example.com",subject:"Hello",message:"This is a test message.",turnstileToken:"test-captcha",website:""};
  const submit=(body=payload,origin="https://example.github.io")=>handler(new Request("https://mock.supabase.co/functions/v1/contact",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},body:JSON.stringify(body)}));
  assert.equal((await submit(payload,"https://other.example")).status,403);
  assert.equal((await submit({...payload,turnstileToken:""})).status,400);
  assert.equal((await submit({...payload,message:"x"})).status,400);
  assert.equal((await submit({...payload,website:"spam"})).status,400);
  captchaSuccess=false;assert.equal((await submit()).status,400);assert.equal(dbCalls,0);
  captchaSuccess=true;let res=await submit();assert.deepEqual(await res.json(),{ok:true,notified:false});assert.equal(dbCalls,1);
  dbStatus=429;assert.equal((await submit()).status,429);dbStatus=200;
  Object.assign(settings,{RESEND_API_KEY:"test-mail-key",CONTACT_TO:"owner@example.com",CONTACT_FROM:"sender@example.com"});
  res=await submit();assert.deepEqual(await res.json(),{ok:true,notified:true});assert.equal(mailCalls,1);
  mailStatus=502;res=await submit();assert.deepEqual(await res.json(),{ok:true,notified:false});assert.equal(mailCalls,2);
  delete settings.TURNSTILE_SECRET_KEY;assert.equal((await submit()).status,503);
 }finally{globalThis.fetch=oldFetch;delete globalThis.Deno}
});
