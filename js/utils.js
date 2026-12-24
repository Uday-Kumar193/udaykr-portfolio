export const $ = (s, root=document) => root.querySelector(s);
export const $$ = (s, root=document) => [...root.querySelectorAll(s)];
export function el(tag, cls="", text="") {
 const node=document.createElement(tag); if(cls) node.className=cls;
 if(text!==null && text!=="") node.textContent=String(text); return node;
}
export function safeUrl(value, kind="link") {
 if(typeof value!=="string"||!value.trim()) return "";
 try { const u = new URL(value,value.startsWith("./assets/")?new URL("../",import.meta.url):location.href);
  if(value.startsWith("./assets/") && u.origin===location.origin) return u.href;
  if(u.protocol==="https:" && !u.username && !u.password) return u.href;
  if(kind==="email" && u.protocol==="mailto:") return u.href;
 } catch {} return "";
}
export function link(label,url,cls="text-link",opts={}) {
 const href=safeUrl(url, opts.email?"email":"link"); if(!href) return null;
 const a=el("a",cls,label); a.href=href;
 if(opts.external){a.target="_blank";a.rel="noopener noreferrer";}
 if(opts.download)a.download=opts.download;
 return a;
}
export function append(parent,...children){for(const c of children.flat())if(c)parent.append(c);return parent}
export function clone(data){return JSON.parse(JSON.stringify(data))}
export function validEmail(s){return typeof s==="string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)}
export function splitLines(s){return s.split("\n").map(x=>x.trim()).filter(Boolean)}
export function splitTags(s){return s.split(",").map(x=>x.trim()).filter(Boolean)}
export function newId(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
export function safeStorage(key,value){try{if(value===undefined)return localStorage.getItem(key);localStorage.setItem(key,value)}catch{}return null}
