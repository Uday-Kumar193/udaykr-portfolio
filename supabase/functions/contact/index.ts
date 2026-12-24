// Public contact endpoint. Gateway verify_jwt=false is deliberate: unauthenticated
// visitors can submit only after origin validation + server-side Turnstile verification.
const env = (key: string) => Deno.env.get(key) || "";
const origins = env("ALLOWED_ORIGINS").split(",").map(s=>s.trim()).filter(Boolean);
const json = (body: unknown, status: number, origin: string) => new Response(JSON.stringify(body), {
 status, headers: {"Content-Type":"application/json","Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"apikey, authorization, content-type","Vary":"Origin","Cache-Control":"no-store"}
});
const validEmail=(s:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
Deno.serve(async req=>{
 const origin=req.headers.get("Origin")||"";
 if(!origins.includes(origin))return new Response("Forbidden",{status:403});
 if(req.method==="OPTIONS")return json({},200,origin);
 if(req.method!=="POST")return json({ok:false},405,origin);
 try{
  if(!env("TURNSTILE_SECRET_KEY")||!env("SUPABASE_URL")||!env("SUPABASE_SERVICE_ROLE_KEY"))return json({ok:false},503,origin);
  if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return json({ok:false},415,origin);
  const length=Number(req.headers.get("content-length")||0);if(length>16000)return json({ok:false},413,origin);
  // Bound even chunked request bodies, before parsing JSON.
  const reader=req.body?.getReader();if(!reader)return json({ok:false},400,origin);
  const chunks:Uint8Array[]=[];let bytes=0;
  for(;;){const part=await reader.read();if(part.done)break;bytes+=part.value.byteLength;if(bytes>16000){await reader.cancel();return json({ok:false},413,origin)}chunks.push(part.value)}
  const merged=new Uint8Array(bytes);let offset=0;for(const c of chunks){merged.set(c,offset);offset+=c.byteLength}
  const body=JSON.parse(new TextDecoder().decode(merged));if(!body||typeof body!=="object")return json({ok:false},400,origin);
  const string=(key:string,max:number)=>typeof body[key]==="string"&&body[key].length<=max?body[key].trim():"";
  const name=string("name",100),email=string("email",254),subject=string("subject",150),message=string("message",3000),token=string("turnstileToken",2048);
  if(body.website||!name||!validEmail(email)||!subject||message.length<10||!token)return json({ok:false},400,origin);
  const verify=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret:env("TURNSTILE_SECRET_KEY"),response:token}),signal:AbortSignal.timeout(8000)});
  if(!verify.ok)return json({ok:false},502,origin);
  const captcha=await verify.json();if(!captcha.success||captcha.hostname!==new URL(origin).hostname)return json({ok:false},400,origin);
  const service=env("SUPABASE_SERVICE_ROLE_KEY");
  const database=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/submit_portfolio_message",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p_name:name,p_email:email,p_subject:subject,p_message:message}),signal:AbortSignal.timeout(10000)});
  if(!database.ok){const detail=await database.json().catch(()=>({}));if(detail.code==="P0001")return json({ok:false},429,origin);return json({ok:false},502,origin)}
  const messageId=await database.json();
  // Optional email delivery to the owner. Store first, so mail failures never lose messages.
  let notified=false;
  if(env("RESEND_API_KEY")&&env("CONTACT_TO")&&env("CONTACT_FROM")){
   try{
    const mailed=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+env("RESEND_API_KEY"),"Content-Type":"application/json","Idempotency-Key":"portfolio-"+messageId},body:JSON.stringify({from:env("CONTACT_FROM"),to:[env("CONTACT_TO")],reply_to:email,subject:"Portfolio message: "+subject,text:"From: "+name+" <"+email+">\n\n"+message}),signal:AbortSignal.timeout(8000)});
    notified=mailed.ok;if(!notified)console.error("Contact notification failed",mailed.status);
   }catch{console.error("Contact notification unavailable")}
  }
  return json({ok:true,notified},200,origin);
 }catch{ return json({ok:false},400,origin) }
});
