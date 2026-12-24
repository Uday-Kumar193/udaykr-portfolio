import {DEFAULT_DATA} from "./data.js";
import {upgradeData,validateData} from "./model.js";
import {renderPortfolio} from "./sections.js";
import {loadPortfolio} from "./storage.js";
import {initNavigation,initTheme} from "./navigation.js";
import {initContact} from "./ui.js";
const preview=new URLSearchParams(location.search).get("preview")==="1"&&window.parent!==window;
function render(raw){const d=renderPortfolio(raw);initTheme(d.site,preview);initNavigation();return d}
let current=render(DEFAULT_DATA);
if(preview){
 const notice=document.createElement("div");notice.className="preview-notice";notice.textContent="Draft preview — changes are not published.";document.body.prepend(notice);
 window.addEventListener("message",e=>{if(e.origin!==location.origin||e.source!==window.parent||e.data?.type!=="portfolio-v3-preview")return;try{current=render(validateData(e.data.data));initContact(current.site,true)}catch{notice.textContent="Draft preview — complete required fields before previewing."}});
 window.parent.postMessage({type:"portfolio-v3-ready"},location.origin);
 initContact(current.site,true)
}else{
 const payload=await loadPortfolio();
 if(payload.source==="cloud"){try{current=render(validateData(payload.data))}catch{current=render(DEFAULT_DATA)}}
 initContact(current.site,false)
}
