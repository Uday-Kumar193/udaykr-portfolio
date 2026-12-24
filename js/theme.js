const palettes={ocean:["#101d34","#54ddc9","#204fb7"],violet:["#251b3d","#d6b6ff","#6940ad"],forest:["#123427","#b8e9a0","#246a40"],ember:["#361d1b","#ffc49e","#9d492c"],slate:["#20262e","#b8d7ff","#345d9a"]};
function luminance(hex){const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function themeTokens(site){
 const [base,accent,link]=palettes[site.palette]||palettes.ocean;
 const hero=/^#[\da-f]{6}$/i.test(site.primaryColor||"")&&contrast(site.primaryColor,"#ffffff")>=7?site.primaryColor:base;
 const custom=/^#[\da-f]{6}$/i.test(site.accentColor||"")&&contrast(site.accentColor,"#10232b")>=4.5?site.accentColor:accent;
 return {hero,accent:custom,link,accentInk:"#10232b"}
}
export function applyAppearance(site){const t=themeTokens(site),root=document.documentElement;root.style.setProperty("--navy",t.hero);root.style.setProperty("--teal",t.accent);root.style.setProperty("--primary-ink",t.accentInk);root.style.setProperty("--brand-link",t.link);root.dataset.font=site.font||"jost";root.dataset.palette=site.palette||"ocean"}
