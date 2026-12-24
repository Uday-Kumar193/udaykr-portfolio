import {DEFAULT_DATA} from "./data.js";
import {clone,newId,validEmail} from "./utils.js";
export const V3_VERSION=3;
const F=(key,label,type="text",options)=>({key,label,type,options});
const show=F("visible","Show on public portfolio","checkbox");
export const schemas={
 profile:[F("name","Full name"),F("headline","Professional headline"),F("subtitle","Hero introduction","textarea"),F("about","About me","textarea"),F("location","Location"),F("education","Hero education line"),F("email","Public email"),F("phone","Public phone (optional)"),F("github","GitHub URL","url"),F("linkedin","LinkedIn URL","url"),F("interests","Research interests","textarea"),F("careerObjective","Career objective","textarea"),F("availability","Availability / open to work"),F("photoUrl","Profile photograph","image"),F("photoAlt","Photograph description"),F("resumeUrl","Resume PDF","pdf")],
 projects:[F("name","Project title"),F("subtitle","Short subtitle"),F("category","Category"),F("status","Status"),F("period","Dates / duration"),F("startDate","Start date"),F("endDate","End date"),F("description","Overview","textarea"),F("details","Technical contributions (one per line)","lines"),F("stack","Technologies (comma separated)","tags"),F("metrics","Performance metrics (value | label, one per line)","pairs"),F("repo","Repository URL","url"),F("repoLabel","Repository button label"),F("demo","Live demo URL","url"),F("demoLabel","Demo button label"),F("links","Additional links (label | HTTPS URL)","links"),F("imageUrl","Project thumbnail","image"),F("imageAlt","Thumbnail description"),F("gallery","Additional screenshots / diagrams (HTTPS URL | alt text, one per line)","gallery"),F("documentUrl","Project documentation (PDF)","pdf"),F("documentLabel","Documentation link label"),F("evidence","Featured evidence (label | value)","pairs"),F("featured","Featured project","checkbox"),show],
 experience:[F("role","Role / position"),F("organization","Organization"),F("period","Duration"),F("location","Location"),F("type","Experience type"),F("description","Overview","textarea"),F("details","Responsibilities and achievements","lines"),F("stack","Technologies","tags"),F("logoUrl","Organization logo","image"),F("certificateUrl","Certificate PDF","pdf"),F("link","Organization / project URL","url"),show],
 skills:[F("category","Skill category"),F("items","Skills (comma separated)","tags"),F("proficiency","Proficiency notes (optional)"),F("skillLevels","Individual proficiency (skill | level)","pairs"),F("technologyIcons","Technology icons (HTTPS URL | skill name)","gallery"),F("iconUrl","Category icon","image"),F("featured","Primary skill group","checkbox"),show],
 education:[F("degree","Degree / level"),F("institution","Institute"),F("period","Duration"),F("location","Location"),F("grade","CGPA / percentage"),F("details","Coursework (one per line)","lines"),F("logoUrl","Institute logo","image"),show],
 achievements:[F("title","Achievement / certification"),F("category","Category"),F("issuer","Issuing organization"),F("date","Date"),F("description","Description","textarea"),F("url","Credential URL","url"),F("imageUrl","Certificate image","image"),F("documentUrl","Certificate PDF","pdf"),show],
 socials:[F("label","Link label"),F("url","Link URL","url"),show],
 highlights:[F("value","Metric value"),F("label","Metric label"),F("note","Context"),F("projectId","Optional source project ID"),show],
 customSections:[F("title","Section heading"),F("navLabel","Navigation label"),F("description","Subtitle"),F("body","Content (paragraphs)","textarea"),F("items","Bullets / entries (one per line)","lines"),F("imageUrl","Section image","image"),F("imageAlt","Image description"),F("link","Call-to-action URL","url"),F("linkLabel","Call-to-action label"),show],
 sections:[F("title","Section heading"),F("description","Section subtitle"),F("navLabel","Navigation label"),F("inNav","Include in navigation","checkbox"),show],
 media:[F("label","Asset name"),F("kind","Asset type","select",["image","pdf"]),F("url","Asset URL","url"),F("alt","Description / image alt text")],
 site:[F("brandName","Brand name (blank uses profile name)"),F("monogram","Initials / brand mark"),F("logoUrl","Brand logo","image"),F("faviconUrl","Website favicon","image"),F("seoTitle","Website / browser title"),F("seoDescription","Search / social description","textarea"),F("socialTitle","Social sharing title"),F("socialImage","Social sharing image","image"),F("defaultTheme","Default theme","select",["light","dark","system"]),F("palette","Colour palette","select",["ocean","violet","forest","ember","slate"]),F("font","Heading font","select",["jost","system","serif"]),F("primaryColor","Custom dark hero colour (optional)","color"),F("accentColor","Custom bright accent colour (optional)","color"),F("showThemeToggle","Allow visitors to switch theme","checkbox"),F("showResume","Show resume button","checkbox"),F("showSocials","Show social links in hero","checkbox"),F("showContactForm","Enable contact form when backend is configured","checkbox"),F("showOwnerLink","Show owner login in footer","checkbox"),F("showCopyright","Show copyright","checkbox"),F("projectLayout","Project card layout","select",["grid","list"]),F("showFilters","Show project category filters","checkbox"),F("heroMode","Hero visual","select",["diagram","photo","none"]),F("heroTitle","Diagram heading"),F("heroBadge","Diagram topic"),F("heroFooter","Diagram footer"),F("heroCaption","Diagram footer detail"),F("heroNodes","Diagram stages (label | detail)","pairs"),F("heroCTA","Hero primary button text"),F("heroTarget","Hero primary button section ID"),F("resumeLabel","Resume button text"),F("profilePdfLabel","Bundled profile PDF label"),F("navCTA","Navigation action button"),F("repositoryLabel","All repositories link label"),F("repositoryUrl","All repositories URL (optional)","url"),F("detailsLabel","Technical details label"),F("allFilterLabel","All projects filter label"),F("aboutInterestsHeading","Research interests heading"),F("educationHeading","Education heading"),F("contactCardHeading","Contact card heading"),F("contactNameLabel","Contact name label"),F("contactEmailLabel","Contact email label"),F("contactSubjectLabel","Contact subject label"),F("contactMessageLabel","Contact message label"),F("contactSubmitLabel","Contact submit button"),F("contactFallbackLabel","Direct email button"),F("contactPrivacy","Contact privacy note"),F("contactOfflineText","Email-only contact guidance"),F("contactOnlineText","Online contact guidance"),F("footerText","Footer text (blank uses copyright)"),F("footerLinks","Additional footer links (label | HTTPS URL)","links"),F("backTopLabel","Back-to-top link label"),F("ownerLabel","Owner login link label")]
};
export const SECTION_DEFAULTS=[
 {id:"home",title:"Home",description:"",navLabel:"Home",inNav:false,visible:true},
 {id:"highlights",title:"Engineering highlights",description:"",navLabel:"Highlights",inNav:false,visible:true},
 {id:"projects",title:"Selected work",description:"Practical systems, research and engineering experiments.",navLabel:"Work",inNav:true,visible:true},
 {id:"experience",title:"Research & experience",description:"Where I have applied engineering knowledge.",navLabel:"Experience",inNav:true,visible:true},
 {id:"skills",title:"Technical toolkit",description:"From model development to retrieval and deployment.",navLabel:"Skills",inNav:true,visible:true},
 {id:"about",title:"About me",description:"",navLabel:"About",inNav:true,visible:true},
 {id:"achievements",title:"Certifications & achievements",description:"",navLabel:"Achievements",inNav:false,visible:true},
 {id:"contact",title:"Let's build something useful.",description:"I'm interested in AI engineering, machine learning, generative AI and research opportunities. Reach out to discuss projects or roles.",navLabel:"Contact",inNav:true,visible:true}
];
export const SITE_DEFAULTS={brandName:"",monogram:"UK.",logoUrl:"",faviconUrl:"",seoTitle:"",seoDescription:"Uday Kumar — AI engineering, multimodal RAG, deep learning, scientific ML and model optimization. Explore projects and research at NIT Calicut.",socialTitle:"Uday Kumar | AI Engineering Portfolio",socialImage:"",defaultTheme:"light",palette:"ocean",font:"jost",primaryColor:"",accentColor:"",showThemeToggle:true,showResume:true,showSocials:true,showContactForm:true,showOwnerLink:true,showCopyright:true,projectLayout:"grid",showFilters:true,heroMode:"diagram",heroTitle:"ResearchIQ / system design",heroBadge:"Multimodal RAG",heroFooter:"From research to answers",heroCaption:"Text + visual metadata",heroNodes:[{value:"Research papers + user query",label:""},{"value":"Extract & embed",label:"PyMuPDF · FastEmbed"},{"value":"BM25 + HNSW",label:"Keyword + dense search"},{"value":"Reciprocal Rank Fusion",label:"Hybrid retrieval"},{"value":"Gemini · Cited answer",label:""}],heroCTA:"Explore my work",heroTarget:"projects",resumeLabel:"Download resume",profilePdfLabel:"Profile PDF",navCTA:"Get in touch",repositoryLabel:"All repositories",repositoryUrl:"",detailsLabel:"Technical details",allFilterLabel:"All",aboutInterestsHeading:"Currently exploring",educationHeading:"Education",contactCardHeading:"Send a message",contactNameLabel:"Name",contactEmailLabel:"Email",contactSubjectLabel:"Subject",contactMessageLabel:"Message",contactSubmitLabel:"Send message",contactFallbackLabel:"Open email app",contactPrivacy:"Messages are stored for the portfolio owner.",contactOfflineText:"Email me directly using the link below.",contactOnlineText:"Your message will be delivered to my inbox.",footerText:"",footerLinks:[],backTopLabel:"Back to top",ownerLabel:"Owner sign in"};
const ARRAYS=["projects","experience","skills","education","achievements","socials","highlights","customSections","media"];
const KEY_TITLE={projects:"name",experience:"role",skills:"category",education:"degree",achievements:"title",socials:"label",highlights:"label",customSections:"title",media:"label"};
export const titleKey=key=>KEY_TITLE[key];
const baseValue=f=>f.type==="checkbox"?(f.key==="visible"):["tags","lines","pairs","links","gallery"].includes(f.type)?[]:f.type==="select"?f.options[0]:"";
export function makeRecord(key){const out={id:newId()};for(const f of schemas[key])out[f.key]=baseValue(f);if(key==="projects"){out.repoLabel="Source code";out.demoLabel="Live demo";out.documentLabel="Documentation"}return out}
function extendRecord(key,value,i){const out={id:typeof value?.id==="string"&&value.id?value.id:key+"-"+(i+1)};for(const f of schemas[key]){const v=value?.[f.key];out[f.key]=v===undefined?baseValue(f):clone(v)}if(key==="projects"){if(value.repoLabel===undefined)out.repoLabel="Source code";if(value.demoLabel===undefined)out.demoLabel="Live demo";if(value.documentLabel===undefined)out.documentLabel="Documentation";if(value.id==="researchiq"&&value.evidence===undefined)out.evidence=[{value:"Text + visual metadata",label:"Multimodal ingestion"},{value:"BM25 + HNSW",label:"Hybrid retrieval"},{value:"RRF + Gemini",label:"Cited answers"}]}return out}
function initialHighlights(projects){const refs=[["researchiq","Indexed embeddings"],["compression","Compression"],["compression","Test accuracy"],["superresolution","PSNR (EDSR)"]];return refs.flatMap(([id,label],i)=>{const p=projects.find(x=>x.id===id),m=p?.metrics?.find(x=>x.label===label);return m?[{id:"metric-"+(i+1),value:m.value,label:m.label,note:p.name,projectId:id,visible:true}]:[]})}
export function upgradeData(raw=DEFAULT_DATA){
 if(!raw||typeof raw!=="object"||!raw.profile||!Array.isArray(raw.projects))throw new Error("Invalid portfolio data.");
 const profile={};for(const f of schemas.profile)profile[f.key]=raw.profile[f.key]??DEFAULT_DATA.profile[f.key]??baseValue(f);
 const out={schemaVersion:3,profile,site:{...clone(SITE_DEFAULTS),...(raw.site||{})}};if(!raw.site&&profile.photoUrl)out.site.heroMode="photo";
 for(const key of ARRAYS){const base=key==="highlights"?initialHighlights(raw.projects):[];const values=raw[key]??base;if(!Array.isArray(values))throw new Error("Invalid "+key+" collection.");out[key]=values.map((r,i)=>extendRecord(key,r,i))}
 const existing=Array.isArray(raw.sections)?raw.sections:SECTION_DEFAULTS;
 const known=new Map(SECTION_DEFAULTS.map(s=>[s.id,s]));
 out.sections=[];for(const row of existing){if(known.has(row.id)){out.sections.push({...known.get(row.id),...row,id:row.id});known.delete(row.id)}else if(out.customSections.some(c=>c.id===row.id)){const custom=out.customSections.find(c=>c.id===row.id);out.sections.push({id:custom.id,title:custom.title,description:custom.description,navLabel:custom.navLabel,inNav:!!custom.navLabel,visible:custom.visible!==false,...row})}}
 for(const row of known.values())out.sections.push(clone(row));
 for(const c of out.customSections)if(!out.sections.some(s=>s.id===c.id))out.sections.push({id:c.id,title:c.title,description:c.description,navLabel:c.navLabel,inNav:!!c.navLabel,visible:true});
 return out
}
export function isPublicUrl(value){if(typeof value!=="string")return false;if(value==="")return true;if(/^\.\/assets\/[a-zA-Z0-9_./-]+$/.test(value)&&!value.includes(".."))return true;try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password}catch{return false}}
const cleanText=(v,max=5000)=>{if(typeof v!=="string"||v.length>max)throw new Error("Invalid text or text too long.");return v};
const pairTypes=new Set(["pairs","links","gallery"]);
function sanitizeField(v,f){
 if(f.type==="checkbox"){if(typeof v!=="boolean")throw new Error("Expected a checkbox value.");return v}
 if(f.type==="select"){if(!f.options.includes(v))throw new Error("Choose one of the available options.");return v}
 if(f.type==="color"){if(v!==""&&!/^#[0-9a-fA-F]{6}$/.test(v))throw new Error("Use a six-digit hex color, or leave it blank.");return v}
 if(["url","image","pdf"].includes(f.type)){if(!isPublicUrl(v)||v.length>2048)throw new Error("Use an HTTPS URL or a bundled ./assets/ file.");return v}
 if(f.type==="tags"||f.type==="lines"){if(!Array.isArray(v)||v.length>100)throw new Error("Maximum 100 list entries.");return v.map(x=>cleanText(x,1500))}
 if(pairTypes.has(f.type)){if(!Array.isArray(v)||v.length>40)throw new Error("Maximum 40 entries.");return v.map(x=>{if(!x||typeof x!=="object")throw new Error("Invalid pair.");const value=cleanText(x.value,2048),label=cleanText(x.label,2048);if(f.type==="links"&&(!value.trim()||!label||!isPublicUrl(label)))throw new Error("Use label | HTTPS URL.");if(f.type==="gallery"&&(!value||!isPublicUrl(value)))throw new Error("Use HTTPS URL | description.");if(f.type==="pairs"&&!value.trim())throw new Error("Each pair needs a value.");return {value,label}})}
 return cleanText(v)
}
function sanitizeObject(obj,key){const result={};for(const f of schemas[key]){try{result[f.key]=sanitizeField(obj[f.key],f)}catch(e){throw new Error(f.label+": "+e.message)}}return result}
export function validateData(raw){
 const u=upgradeData(raw),out={schemaVersion:3,profile:sanitizeObject(u.profile,"profile"),site:sanitizeObject(u.site,"site")};
 if(!out.profile.name.trim()||!out.profile.headline.trim()||!validEmail(out.profile.email))throw new Error("Profile name, headline and valid public email are required.");
 for(const key of ARRAYS){if(u[key].length>150)throw new Error("Maximum 150 entries in "+key+".");out[key]=u[key].map(r=>{const item=sanitizeObject(r,key);if(!item[titleKey(key)]?.trim())throw new Error("Every "+key+" entry needs a title.");if(!/^[a-zA-Z0-9_-]{1,100}$/.test(r.id))throw new Error("Invalid record ID.");return {id:r.id,...item}});if(new Set(out[key].map(r=>r.id)).size!==out[key].length)throw new Error("Duplicate IDs in "+key+".")}
 const validSections=new Set([...SECTION_DEFAULTS.map(x=>x.id),...out.customSections.map(x=>x.id)]);
 if(new Set(out.customSections.map(x=>x.id)).size!==out.customSections.length||out.customSections.some(x=>SECTION_DEFAULTS.some(s=>s.id===x.id)))throw new Error("Custom section IDs conflict with a built-in section.");
 out.sections=u.sections.filter(r=>validSections.has(r.id)).map(r=>({id:r.id,...sanitizeObject(r,"sections")}));
 if(new Set(out.sections.map(r=>r.id)).size!==out.sections.length)throw new Error("Duplicate website sections.");if(!out.sections.find(r=>r.id==="home")?.visible)throw new Error("Home must stay visible.");
 if(!validSections.has(out.site.heroTarget))throw new Error("Hero action must target an existing section ID (e.g. projects).");
 if(out.projects.filter(r=>r.featured&&r.visible).length>5)throw new Error("Choose at most five visible featured projects.");
 if(new TextEncoder().encode(JSON.stringify(out)).length>650000)throw new Error("Content exceeds 650 KB. Upload media rather than embedding it.");
 return out
}
export function publicProjection(raw){
 const d=validateData(raw);
 // Keep hidden records only in the private draft. Section visibility is presentation control.
 for(const key of ARRAYS.filter(k=>k!=="media"))d[key]=d[key].filter(x=>x.visible!==false);
 delete d.media;
 d.sections=d.sections.filter(s=>!s.id.startsWith("custom-")||d.customSections.some(x=>x.id===s.id));
 // Never leak hidden custom section content, even if a manually imported ID is used.
 const allowed=new Set([...SECTION_DEFAULTS.map(s=>s.id),...d.customSections.map(s=>s.id)]);
 d.sections=d.sections.filter(s=>allowed.has(s.id));
 d.highlights=d.highlights.filter(h=>!h.projectId||d.projects.some(p=>p.id===h.projectId));
 return d
}
export function duplicateRecord(record){const c=clone(record);c.id=newId();return c}
export function moveRecord(items,index,delta){const to=index+delta;if(to<0||to>=items.length)return false;[items[index],items[to]]=[items[to],items[index]];return true}
export function parsePairs(text){return text.split("\n").map(x=>x.trim()).filter(Boolean).map(s=>{const i=s.indexOf("|");return {value:(i<0?s:s.slice(0,i)).trim(),label:(i<0?"":s.slice(i+1)).trim()}})}
export function formatPairs(items){return (items||[]).map(x=>x.value+" | "+x.label).join("\n")}
