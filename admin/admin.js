import {$,el,append,clone,newId,splitLines,splitTags,validEmail,safeUrl} from "../js/utils.js";
import {DEFAULT_DATA} from "../js/data.js";
import {schemas,upgradeData,validateData,publicProjection,makeRecord,moveRecord,duplicateRecord,titleKey,parsePairs,formatPairs,SECTION_DEFAULTS} from "../js/model.js";
import {configured,signIn,signOut,loggedIn,touchSession,loadDraft,saveDraft,publishV3,uploadAsset,listMessages,markRead,deleteMessage,getOwnerAccount,changePassword} from "./auth.js";
import {loadPortfolio} from "../js/storage.js";
import {initTheme} from "../js/navigation.js";
import {themeTokens} from "../js/theme.js";
initTheme();
const setup=$("#setup"),login=$("#login"),dash=$("#dashboard"),editor=$("#admin-editor"),status=$("#admin-status"),cloud=$("#cloud-state"),publishBtn=$("#publish"),saveBtn=$("#save");
const tabs={overview:"Overview",profile:"Profile & resume",projects:"Projects",experience:"Experience",skills:"Skills",education:"Education",achievements:"Achievements",highlights:"Highlights",socials:"Social links",customSections:"Custom sections",sections:"Section layout",appearance:"Appearance",copy:"Website text",seo:"SEO & branding",media:"Media library",messages:"Inbox",account:"Account & security"};
const siteGroups={appearance:["defaultTheme","palette","font","primaryColor","accentColor","showThemeToggle","projectLayout","showFilters","heroMode","heroTitle","heroBadge","heroFooter","heroCaption","heroNodes","showResume","showSocials","showCopyright","showOwnerLink"],seo:["brandName","monogram","logoUrl","faviconUrl","seoTitle","seoDescription","socialTitle","socialImage"],copy:["heroCTA","heroTarget","resumeLabel","profilePdfLabel","navCTA","repositoryLabel","repositoryUrl","detailsLabel","allFilterLabel","aboutInterestsHeading","educationHeading","showContactForm","contactCardHeading","contactNameLabel","contactEmailLabel","contactSubjectLabel","contactMessageLabel","contactSubmitLabel","contactFallbackLabel","contactPrivacy","contactOfflineText","contactOnlineText","footerText","footerLinks","backTopLabel","ownerLabel"]};
let draft=upgradeData(DEFAULT_DATA),saved=JSON.stringify(draft),active="overview",mode="none",publishedVersion="",cloudReady=false,busy=false,openRecord="";
let previewData=null,passwordChanging=false;
const btn=(label,fn,cls="button outline")=>{const b=el("button",cls,label);b.type="button";b.onclick=fn;return b};
function notify(text,kind=""){status.hidden=false;status.className="notice "+kind;status.textContent=text}
function dirty(){return JSON.stringify(draft)!==saved}
function state(){
 let text=mode==="cloud"?(cloudReady?"Connected to private owner workspace":"V3 backend upgrade required — publishing blocked"):"";
 text+=" · "+(dirty()?"Unsaved changes":"Draft saved");
 if(mode==="cloud"&&cloudReady)text+=" · "+(publishedVersion===JSON.stringify(draft)?"Published version matches draft":"Draft may contain unpublished changes");
 cloud.textContent=text;saveBtn.disabled=busy||(mode==="cloud"&&!cloudReady);publishBtn.hidden=false;publishBtn.disabled=busy||!cloudReady;$("#discard").disabled=busy||!dirty();$("#logout").textContent="Sign out";
}
function changed(){state()}
function setActive(key){if(passwordChanging)return;active=key;openRecord="";renderTabs();renderEditor();editor.focus()}
function renderTabs(){const root=$("#admin-tabs");root.replaceChildren();for(const [key,label] of Object.entries(tabs)){const b=btn(label,()=>setActive(key),"tab"+(key===active?" active":""));b.setAttribute("aria-pressed",String(key===active));root.append(b)}const mobile=$("#mobile-tabs");mobile.replaceChildren();for(const [key,label] of Object.entries(tabs)){const o=el("option","",label);o.value=key;mobile.append(o)}mobile.value=active;mobile.onchange=()=>setActive(mobile.value)}
function syncCustom(obj,key){if(active==="customSections"&&["title","description","navLabel","visible"].includes(key)){const row=draft.sections.find(s=>s.id===obj.id);if(row)row[key]=obj[key]}else if(active==="sections"){const custom=draft.customSections.find(c=>c.id===obj.id);if(custom&&["title","description","navLabel","visible"].includes(key))custom[key]=obj[key]}}
function setField(obj,key,val){obj[key]=val;syncCustom(obj,key);changed()}
function mediaMatches(f){return draft.media.filter(m=>m.url&&m.kind===(f.type==="pdf"?"pdf":"image"))}
function registerMedia(url,file,kind){if(draft.media.some(m=>m.url===url))return;draft.media.push({id:newId(),label:file.name||"Uploaded asset",kind,url,alt:""})}
async function uploadFiles(files,kind,onAsset){if(mode!=="cloud"||!loggedIn())throw new Error("Uploads require a connected Supabase owner account.");if(!cloudReady)throw new Error("Complete the V3 backend upgrade first.");if(!files.length)throw new Error("Choose a file first.");for(const file of files){const actual=file.type==="application/pdf"?"pdf":"image";if(kind!=="any"&&kind!==actual)throw new Error("Choose the correct asset type.");const url=await uploadAsset(file,actual==="pdf"?"document":"image");registerMedia(url,file,actual);onAsset?.(url,file,actual);changed()}}
function assetControl(obj,f,input,wrap){const isPdf=f.type==="pdf",kind=isPdf?"pdf":"image";const control=el("div","asset-control");const picker=el("select");picker.setAttribute("aria-label","Choose "+f.label+" from media library");const ph=el("option","","Select existing media");ph.value="";picker.append(ph);for(const m of mediaMatches(f)){const o=el("option","",m.label);o.value=m.url;picker.append(o)}picker.onchange=()=>{if(picker.value){input.value=picker.value;setField(obj,f.key,picker.value);picker.value="";renderAssetThumb()}};control.append(picker);const file=el("input");file.type="file";file.accept=isPdf?"application/pdf":"image/jpeg,image/png,image/webp";file.setAttribute("aria-label","Upload "+f.label);const upload=btn("Upload",async()=>{upload.disabled=true;try{await uploadFiles([...file.files],kind,url=>{input.value=url;setField(obj,f.key,url)});renderAssetThumb();file.value="";notify("Asset uploaded to public Storage and added to the draft. Publish to display it.","success")}catch(e){notify(e.message,"error")}finally{upload.disabled=false}});if(mode==="cloud"){append(control,file,upload)}else control.append(el("small","muted","Cloud upload becomes available after setup."));const remove=btn("Clear link",()=>{input.value="";setField(obj,f.key,"");renderAssetThumb()},"button outline");control.append(remove);wrap.append(control);
 const thumb=el("div");wrap.append(thumb);function renderAssetThumb(){thumb.replaceChildren();const url=safeUrl(obj[f.key]);if(url){if(isPdf){const a=el("a","text-link","Open attached PDF");a.href=url;a.target="_blank";a.rel="noopener noreferrer";thumb.append(a)}else{const img=el("img","asset-thumb");img.src=url;img.alt=f.label+" preview";img.onerror=()=>img.remove();thumb.append(img)}}}input.addEventListener("change",renderAssetThumb);renderAssetThumb()
}
function galleryControls(obj,f,input,wrap){const key=f.key;const ctrl=el("div","asset-control"),select=el("select");select.setAttribute("aria-label","Choose image from media library");const p=el("option","","Select image from library");p.value="";select.append(p);for(const m of draft.media.filter(m=>m.kind==="image")){const o=el("option","",m.label);o.value=m.url;select.append(o)}select.onchange=()=>{if(!select.value)return;const asset=draft.media.find(m=>m.url===select.value);obj[f.key].push({value:select.value,label:asset?.alt||asset?.label||""});input.value=formatPairs(obj[f.key]);select.value="";changed()};ctrl.append(select);if(mode==="cloud"){const file=el("input");file.type="file";file.multiple=true;file.accept="image/jpeg,image/png,image/webp";file.setAttribute("aria-label","Upload project screenshots");const upload=btn("Upload images",async()=>{upload.disabled=true;try{await uploadFiles([...file.files],"image",(url,f)=>{obj[key].push({value:url,label:f.name});input.value=formatPairs(obj[key])});notify("Images uploaded. Publish the draft to display them.","success");file.value=""}catch(e){notify(e.message,"error")}finally{upload.disabled=false}});append(ctrl,file,upload)}wrap.append(ctrl)}
function field(obj,f){
 const key=f.key,type=f.type,wide=["textarea","lines","tags","pairs","links","gallery","image","pdf"].includes(type);
 const wrap=el("div","field"+(wide?" wide":""));const name=el("label","",f.label),inputId="f-"+newId();name.htmlFor=inputId;wrap.append(name);let input;
 if(type==="checkbox"){input=el("input");input.type="checkbox";input.checked=!!obj[key];if(active==="sections"&&obj.id==="home"&&key==="visible")input.disabled=true}
 else if(type==="select"){input=el("select");for(const v of f.options){const o=el("option","",v);o.value=v;input.append(o)}input.value=obj[key]||f.options[0]}
 else if(["textarea","lines","tags","pairs","links","gallery"].includes(type)){input=el("textarea");input.rows=type==="textarea"?4:3;input.value=type==="lines"?(obj[key]||[]).join("\n"):type==="tags"?(obj[key]||[]).join(", "):["pairs","links","gallery"].includes(type)?formatPairs(obj[key]):obj[key]||""}
 else{input=el("input");input.type=key==="email"?"email":"text";input.value=obj[key]||"";if(type==="color")input.placeholder="#RRGGBB or blank";if(["url","image","pdf"].includes(type))input.placeholder="https://…"}
 input.id=inputId;input.addEventListener("input",()=>{const value=type==="checkbox"?input.checked:type==="lines"?splitLines(input.value):type==="tags"?splitTags(input.value):["pairs","links","gallery"].includes(type)?parsePairs(input.value):input.value;setField(obj,key,value)});wrap.append(input);
 if(type==="image"||type==="pdf")assetControl(obj,f,input,wrap);if(type==="gallery")galleryControls(obj,f,input,wrap);return wrap
}
function fields(obj,fs){const box=el("div","fields");for(const f of fs)box.append(field(obj,f));return box}
function addCollection(key){const record=makeRecord(key);if(key==="customSections"){record.id="custom-"+newId();draft.sections.push({id:record.id,title:"",description:"",navLabel:"",inNav:true,visible:true})}draft[key].push(record);openRecord=record.id;changed();renderEditor()}
function deleteRecord(key,index){const record=draft[key][index];if(!confirm("Remove this item from your draft? It will disappear from the public portfolio after publishing."))return;draft[key].splice(index,1);if(key==="customSections"){draft.sections=draft.sections.filter(s=>s.id!==record.id);if(draft.site.heroTarget===record.id)draft.site.heroTarget="projects"}if(key==="projects")draft.highlights=draft.highlights.filter(h=>h.projectId!==record.id);openRecord="";changed();renderEditor()}
function copyRecord(key,index){const record=duplicateRecord(draft[key][index]);if(key==="customSections"){record.id="custom-"+newId();draft.sections.push({id:record.id,title:record.title,description:record.description,navLabel:record.navLabel,inNav:true,visible:record.visible})}const title=titleKey(key);record[title]+=" (copy)";if(key==="projects")record.featured=false;draft[key].splice(index+1,0,record);openRecord=record.id;changed();renderEditor()}
function recordEditor(key,obj,index,allowDelete=true){
 const item=el("details","edit-record");item.open=openRecord===obj.id;const summary=el("summary");const label=key==="sections"?obj.title||obj.id:obj[titleKey(key)]||"New item";append(summary,el("span","",label),el("span","record-state",obj.visible===false?"Hidden":obj.featured?"Featured":""));item.append(summary);
 item.addEventListener("toggle",()=>{if(item.open)openRecord=obj.id});const body=el("div","record-body");if(key==="projects"||key==="sections"){body.append(el("p","muted","Record ID: "+obj.id))}
 if(key==="sections"&&obj.id==="home"){body.append(el("p","muted","Home heading and introduction are edited in Profile & resume."));body.append(fields(obj,schemas[key].filter(f=>!["title","description"].includes(f.key))))}else body.append(fields(obj,schemas[key]));const actions=el("div","record-actions");
 const up=btn("Move up",()=>{if(moveRecord(draft[key],index,-1)){openRecord=obj.id;changed();renderEditor()}}),down=btn("Move down",()=>{if(moveRecord(draft[key],index,1)){openRecord=obj.id;changed();renderEditor()}});up.disabled=index===0;down.disabled=index===draft[key].length-1;append(actions,up,down);
 if(allowDelete)append(actions,btn("Duplicate",()=>copyRecord(key,index)),btn("Remove",()=>deleteRecord(key,index),"danger-button"));body.append(actions);item.append(body);return item
}
function renderOverview(){const cards=el("div","admin-stats");for(const [value,label] of [[draft.projects.length,"Projects"],[draft.experience.length,"Experience entries"],[draft.skills.length,"Skill groups"],[draft.achievements.length,"Achievements"],[draft.customSections.length,"Custom sections"],[draft.media.length,"Media assets"],[draft.projects.filter(p=>p.visible!==false).length,"Visible projects"],[draft.sections.filter(s=>s.visible).length,"Visible sections"]])cards.append(append(el("div","stat"),el("b","",value),el("span","",label)));editor.append(el("p","muted","Changes start as private drafts. Preview and publish when ready. Hidden records remain in your private workspace."),cards);
 const actions=el("div","quick-actions");for(const [label,key] of [["Edit profile","profile"],["Manage projects","projects"],["Change appearance","appearance"],["Reorder sections","sections"],["Media library","media"],["Account security","account"]])actions.append(btn(label,()=>setActive(key)));editor.append(actions,el("p","muted","Use the section menu to modify content. Change your admin login password under Account & security. Backend connection settings and application code remain separately managed."));
}
function renderMedia(){editor.append(el("p","muted","All uploaded files are publicly accessible by URL, even before publication. Upload only portfolio-ready assets. Removing an item here removes its library entry, not the underlying Storage object."));
 const controls=el("div","asset-control");if(mode==="cloud"){const file=el("input");file.type="file";file.multiple=true;file.accept="application/pdf,image/jpeg,image/png,image/webp";file.setAttribute("aria-label","Upload portfolio media");const upload=btn("Upload files",async()=>{upload.disabled=true;try{await uploadFiles([...file.files],"any");notify("Uploaded public assets. Save your draft to retain the media library.","success");renderEditor()}catch(e){notify(e.message,"error")}finally{upload.disabled=false}});append(controls,file,upload)}else controls.append(el("small","muted","Use an existing HTTPS link or connect Supabase for uploads."));controls.append(btn("Register existing URL",()=>addCollection("media")));editor.append(controls);
 for(const [i,m] of draft.media.entries())editor.append(recordEditor("media",m,i));if(!draft.media.length)editor.append(el("p","empty","No media registered. Upload a file or register an HTTPS link."));
}
async function renderInbox(){if(mode!=="cloud"){editor.append(el("p","empty","The private message inbox is available after Supabase is connected."));return}const target=el("div");editor.append(target);const refresh=btn("Refresh inbox",()=>renderEditor());target.append(refresh,el("p","muted","Loading messages…"));try{const messages=await listMessages();if(active!=="messages"||!target.isConnected)return;target.replaceChildren(refresh);if(!messages.length)target.append(el("p","empty","No messages yet."));for(const m of messages){const row=append(el("article","message"),el("h3","",m.subject),el("div","message-meta",[m.name,m.email,new Date(m.created_at).toLocaleString(),m.read_at?"Read":"Unread"].join(" · ")),el("p","",m.message));const actions=el("div","message-actions");if(validEmail(m.email)){const a=el("a","button outline","Reply by email");a.href="mailto:"+m.email;actions.append(a)}if(!m.read_at)actions.append(btn("Mark read",async()=>{try{await markRead(m.id);renderEditor()}catch(e){notify(e.message,"error")}}));actions.append(btn("Delete",async()=>{if(confirm("Permanently delete this message?"))try{await deleteMessage(m.id);renderEditor()}catch(e){notify(e.message,"error")}},"danger-button"));row.append(actions);target.append(row)}}catch(e){target.replaceChildren(refresh,el("p","notice error",e.message))}}
async function renderAccount(){
 const target=el("div","account-security");
 editor.append(target);
 const accountInfo=el("p","muted","Checking your authorized account…");target.append(accountInfo);
 try{
  const account=await getOwnerAccount();
  if(active!=="account"||!target.isConnected)return;
  accountInfo.replaceChildren(el("strong","","Login email: "),document.createTextNode(account.email));
  const identityNote=el("p","muted","This is your private Supabase sign-in email, not the public contact email in Profile & resume.");
  const card=el("section","password-card");card.append(el("h3","","Change login password"),el("p","muted","Enter your current password, then a new unique password. You will be signed out after a successful change. Save any unsaved portfolio edits first."));
  const form=el("form","password-form");form.setAttribute("aria-label","Change login password");form.autocomplete="on";
  const makePassword=(id,label,autocomplete)=>{
   const container=el("div","field wide"),name=el("label","",label),input=el("input");
   name.htmlFor=id;input.id=id;input.type="password";input.autocomplete=autocomplete;input.required=true;input.spellcheck=false;input.setAttribute("autocapitalize","off");
   container.append(name,input);form.append(container);return input
  };
  const current=makePassword("account-current","Current password","current-password");
  const next=makePassword("account-next","New password","new-password");
  const confirm=makePassword("account-confirm","Confirm new password","new-password");
  next.minLength=12;confirm.minLength=12;
  const hint=el("p","muted password-hint","At least 12 characters (16+ randomly generated recommended); maximum 72 UTF-8 bytes. Do not reuse your old password.");form.append(hint);
  const show=el("input");show.type="checkbox";show.id="show-account-passwords";
  const showLabel=el("label","","Show passwords");showLabel.htmlFor=show.id;
  const showRow=el("div","password-visibility");showRow.append(show,showLabel);form.append(showRow);
  show.onchange=()=>{for(const input of [current,next,confirm])input.type=show.checked?"text":"password"};
  const submit=el("button","button primary","Change password");submit.type="submit";
  const result=el("p","account-result");result.setAttribute("role","status");result.setAttribute("aria-live","polite");form.append(submit,result);card.append(form);target.append(identityNote,card);
  function message(text,kind=""){result.textContent=text;result.className="account-result "+kind}
  for(const input of [current,next,confirm])input.addEventListener("input",()=>{if(!passwordChanging&&result.classList.contains("error"))message("")});
  form.addEventListener("submit",async e=>{
   e.preventDefault();if(passwordChanging||busy)return;
   if(dirty()){message("Save or discard your unsaved portfolio changes before changing your password.","error");return}
   if(next.value!==confirm.value){message("The new passwords do not match.","error");return}
   if(next.value===current.value){message("Choose a password different from your current password.","error");return}
   if(next.value.length<12||new TextEncoder().encode(next.value).length>72){message("Use at least 12 characters and at most 72 UTF-8 bytes.","error");return}
   const oldValue=current.value,newValue=next.value;
   for(const input of [current,next,confirm]){input.value="";input.type="password";input.disabled=true}
   show.checked=false;show.disabled=true;submit.disabled=true;passwordChanging=true;busy=true;state();
   $("#preview").disabled=true;$("#logout").disabled=true;$("#export").disabled=true;$("#import").disabled=true;$("#admin-tabs").inert=true;$("#mobile-tabs").disabled=true;
   message("Verifying your current password and updating your account…");
   try{
    await changePassword(oldValue,newValue);
    dash.hidden=true;editor.replaceChildren();mode="none";
    const url=new URL(location.pathname,location.href);url.searchParams.set("passwordChanged","1");location.replace(url.href);
   }catch(err){
    message(err.message+(/Connection failed|Session ended|Request failed/.test(err.message)?" If the connection was interrupted, try signing in with your new password before retrying.":""),"error");
   }finally{
    passwordChanging=false;busy=false;if(target.isConnected){
      for(const input of [current,next,confirm])input.disabled=false;
      show.disabled=false;submit.disabled=false;$("#preview").disabled=false;$("#logout").disabled=false;$("#export").disabled=false;$("#import").disabled=false;$("#admin-tabs").inert=false;$("#mobile-tabs").disabled=false;state();
    }
   }
  });
 }catch(e){if(target.isConnected)accountInfo.textContent=e.message}
}
function renderEditor(){editor.replaceChildren();const head=append(el("div","editor-head"),el("h2","",tabs[active]));editor.append(head);
 if(active==="overview"){renderOverview();return}
 if(active==="messages"){renderInbox();return}
 if(active==="account"){renderAccount();return}
 if(active==="media"){renderMedia();return}
 if(active==="profile"){editor.append(fields(draft.profile,schemas.profile));return}
 if(siteGroups[active]){if(active==="appearance"){editor.append(el("p","muted","Custom colors must keep sufficient contrast; inaccessible selections fall back to the chosen palette. Use photo mode to show your uploaded portrait."))}if(active==="seo")editor.append(el("p","muted","Browser metadata updates with published content. Static GitHub Pages social crawlers may not execute JavaScript; see the deployment guide."));if(active==="copy")editor.append(el("p","muted","Hero target is a section ID shown under Section layout. The email form also requires server configuration."));editor.append(fields(draft.site,schemas.site.filter(f=>siteGroups[active].includes(f.key))));return}
 if(active==="sections"){editor.append(el("p","muted section-editor-note","Reorder everything using Move up / down. Control each section heading and navigation label. Home must remain visible. Hiding a whole section is presentation-only; hide individual records for privacy."));for(const [i,r] of draft.sections.entries())editor.append(recordEditor(active,r,i,false));return}
 if(active==="highlights")editor.append(el("p","muted","Edit the displayed metric value and context. Optionally enter a project ID; a highlight will then be excluded when that project is hidden."));
 head.append(btn("Add item",()=>addCollection(active),"button primary"));
 if(!draft[active].length)editor.append(el("p","empty","No items yet. Add one to get started."));
 for(const [i,r] of draft[active].entries())editor.append(recordEditor(active,r,i));
}
async function showDashboard(nextMode){
 mode=nextMode;publishedVersion="";cloudReady=false;
 if(mode!=="cloud"||!loggedIn())throw Error("Sign in first.");
 {
  const publicResult=await loadPortfolio();if(publicResult.source==="cloud")publishedVersion=JSON.stringify(upgradeData(publicResult.data));
  try{const privateResult=await loadDraft();draft=privateResult?validateData(privateResult.data):upgradeData(publicResult.data);cloudReady=!!privateResult||publicResult.source!=="offline"}
  catch(e){draft=upgradeData(publicResult.data);notify("V3 private draft table is unavailable. Run supabase/upgrade-v3.sql and sign in again. Publishing and saving are blocked.","error")}
 }
 if(!loggedIn())throw Error("Sign in again.");
 saved=JSON.stringify(draft);setup.hidden=true;login.hidden=true;$("#setup-guide").hidden=true;dash.hidden=false;active="overview";openRecord="";renderTabs();renderEditor();state()
}
const params=new URLSearchParams(location.search);
const lockReason=params.get("locked"),passwordChanged=params.get("passwordChanged")==="1";
if(configured){login.hidden=false;if(lockReason)$("#login-status").textContent=lockReason==="idle"?"Workspace locked after inactivity. Sign in again. Unsaved edits were discarded.":"Session ended. Sign in again. Unsaved edits were discarded."}
else setup.hidden=false;
if(configured&&passwordChanged)$("#login-status").textContent="Password changed successfully. Sign in using your new password.";
if(lockReason||passwordChanged)history.replaceState(null,"",location.pathname);
const passwordInput=$("#password"),passwordToggle=$("#toggle-password");
function hidePassword(){passwordInput.type="password";passwordToggle.textContent="Show";passwordToggle.setAttribute("aria-pressed","false")}
passwordToggle.onclick=()=>{if(passwordInput.type==="password"){passwordInput.type="text";passwordToggle.textContent="Hide";passwordToggle.setAttribute("aria-pressed","true")}else hidePassword()};
function hardLock(reason){
 // Navigating destroys private draft state and any pending editor callbacks.
 dash.hidden=true;editor.replaceChildren();if($("#preview-dialog").open)$("#preview-dialog").close();$("#preview-frame").src="about:blank";
 const next=new URL(location.pathname,location.href);next.searchParams.set("locked",reason);location.replace(next.href);
}
window.addEventListener("portfolio-session-locked",e=>{if(!dash.hidden||mode==="cloud")hardLock(e.detail)});
for(const event of ["pointerdown","keydown","touchstart"])window.addEventListener(event,()=>{if(mode==="cloud")touchSession()},{passive:true});
setInterval(()=>{if(mode==="cloud")loggedIn()},1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&mode==="cloud")loggedIn()});
window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
$("#login-form").addEventListener("submit",async e=>{e.preventDefault();const b=e.target.querySelector("button[type=submit]");if(b.disabled)return;b.disabled=true;$("#login-status").textContent="Signing in…";const password=passwordInput.value;passwordInput.value="";hidePassword();try{await signIn($("#email").value.trim(),password);await showDashboard("cloud");$("#login-status").textContent=""}catch(err){$("#login-status").textContent=err.message;passwordInput.focus()}finally{b.disabled=false}});
saveBtn.onclick=async()=>{if(busy)return;busy=true;state();try{const clean=validateData(draft);if(cloudReady&&loggedIn())await saveDraft(clean);else throw Error("Complete the V3 backend upgrade.");draft=clean;saved=JSON.stringify(draft);notify("Private cloud draft saved.","success");renderEditor()}catch(e){notify(e.message,"error")}finally{busy=false;state()}};
publishBtn.onclick=async()=>{if(busy||!cloudReady||mode!=="cloud")return;if(!confirm("Publish visible content to everyone who visits the portfolio? Hidden records remain in the private draft."))return;busy=true;state();try{const clean=validateData(draft),publicData=publicProjection(clean);await publishV3(clean,publicData);draft=clean;saved=JSON.stringify(draft);publishedVersion=saved;notify("Published successfully. The public website will load the new content on its next visit.","success");renderEditor()}catch(e){notify(e.message,"error")}finally{busy=false;state()}};
$("#discard").onclick=()=>{if(dirty()&&confirm("Discard changes since the last saved draft?")){draft=JSON.parse(saved);openRecord="";renderEditor();state();notify("Unsaved edits discarded.")}};
$("#logout").onclick=async()=>{if(dirty()&&!confirm("Unsaved changes will be discarded. Continue?"))return;dash.hidden=true;editor.replaceChildren();if($("#preview-dialog").open)$("#preview-dialog").close();$("#preview-frame").src="about:blank";mode="none";await signOut();location.replace(location.pathname)};
$("#export").onclick=()=>{try{const clean=validateData(draft);const url=URL.createObjectURL(new Blob([JSON.stringify(clean,null,2)],{type:"application/json"}));const a=el("a");a.href=url;a.download="portfolio-v3-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}catch(e){notify(e.message,"error")}};
$("#import").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>700000)throw Error("Backup is too large.");const next=validateData(JSON.parse(await file.text()));if(confirm("Replace current draft with this backup? Existing published content will remain unchanged until you publish.")){draft=next;openRecord="";renderEditor();state();notify("Backup imported into the draft.","success")}}catch(err){notify(err.message,"error")}finally{e.target.value=""}};
const dialog=$("#preview-dialog"),frame=$("#preview-frame");
function sendPreview(){if(previewData&&dialog.open)frame.contentWindow?.postMessage({type:"portfolio-v3-preview",data:previewData},location.origin)}
window.addEventListener("message",e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==="portfolio-v3-ready")sendPreview()});
$("#preview").onclick=()=>{try{previewData=publicProjection(draft);dialog.showModal();frame.src="../index.html?preview=1&t="+Date.now()}catch(e){notify(e.message,"error")}};
$("#preview-desktop").onclick=()=>frame.classList.remove("mobile");$("#preview-mobile").onclick=()=>frame.classList.add("mobile");$("#close-preview").onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{previewData=null;frame.src="about:blank"});
window.addEventListener("beforeunload",e=>{if(!dash.hidden&&dirty()){e.preventDefault();e.returnValue=""}});
