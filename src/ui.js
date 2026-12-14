/* =====================================================================
   ui.js — interface « app Apple » : navigation, écrans, cartes, graphiques style Santé.
   Concaténé après app.js dans le même <script> (build.js). Ne déclare que des fonctions
   et des constantes ; l'initialisation est en fin de fichier.
   ===================================================================== */

/* ---------- Petits composants ---------- */
const ico=(name,cls)=>{const s=document.createElementNS(SVGNS,"svg");s.setAttribute("class","ico"+(cls?" "+cls:""));s.setAttribute("aria-hidden","true");const u=document.createElementNS(SVGNS,"use");u.setAttribute("href","#i-"+name);s.append(u);return s};
const nb=t=>String(t).replace(/(\d) (?=\d{3}\b)/g,"$1 ").replace(/ (km|m|h|min|bpm|%|kg|s)\b/g," $1");
const fmtInt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ");
const DABR=["lun.","mar.","mer.","jeu.","ven.","sam.","dim."];
const dayLong=d=>DAYS[(d.getUTCDay()+6)%7]+" "+d.getUTCDate()+" "+MONTHS[d.getUTCMonth()];
const dayShort=d=>DABR[(d.getUTCDay()+6)%7].replace(/^./,c=>c.toUpperCase())+" "+d.getUTCDate()+" "+MABR[d.getUTCMonth()];
const daysTo=k=>Math.round((parse(k)-TODAY)/864e5);
const jx=n=>n>0?"J‑"+n:n===0?"Jour J":"Courue";
function sectionEl(title,opts={}){
  const s=el("section",{class:"section"});
  if(title){const h=el("div",{class:"section-header"+(opts.small?" small":"")},el("h2",{text:title}));if(opts.more)h.append(opts.more);s.append(h)}
  (opts.kids||[]).forEach(k=>k&&s.append(k));
  if(opts.footer)s.append(el("p",{class:"section-footer",text:opts.footer}));
  return s;
}
const moreLink=(t,href,onclick)=>el("a",{class:"more",href,text:t,onclick});
function cellEl(o){
  const tag=o.href?"a":o.onclick?"button":"div";
  const c=el(tag,{class:"cell"+(o.tile?" has-icon":o.glyph?" has-glyph":"")+(o.href||o.link?" link":"")+(o.cls?" "+o.cls:""),href:o.href,type:tag==="button"?"button":null,"aria-label":o.aria});
  if(o.onclick)c.onclick=o.onclick;
  if(o.tile)c.append(el("span",{class:"icon-tile "+o.tile},ico(o.icon)));
  else if(o.glyph)c.append(o.glyph);
  if(o.lead)c.append(o.lead);
  const b=el("div",{class:"cell-body"},el("span",{class:"cell-title"+(o.wrap?" wrap":""),text:o.title}));
  if(o.sub)b.append(el("span",{class:"cell-sub"+(o.wrap?" wrap":""),text:o.sub}));
  c.append(b);
  if(o.value!=null)c.append(typeof o.value==="string"?el("span",{class:"cell-value",text:o.value}):o.value);
  return c;
}
function bannerEl(kind,title,text){
  const icon=kind==="good"?"check-circle":kind==="info"?"info":"alert";
  return el("div",{class:"banner "+kind},ico(icon),el("div",{},title?el("b",{text:title}):null,text?el("p",{text}):null));
}
function ringSvg(rings,size,label){
  const svg=document.createElementNS(SVGNS,"svg");svg.setAttribute("class","ring");svg.setAttribute("viewBox","0 0 100 100");svg.setAttribute("role","img");svg.setAttribute("aria-label",label||"");
  if(size)svg.style.setProperty("--ring-size",size+"px");
  rings.forEach(r=>{const t=sv("circle",{class:"ring-track",cx:50,cy:50,r:r.r});t.style.setProperty("--c",r.c);const v=sv("circle",{class:"ring-val",cx:50,cy:50,r:r.r,pathLength:100});v.style.setProperty("--c",r.c);
    v.style.setProperty("--p","0");svg.append(t);if(r.p>0.5)svg.append(v);requestAnimationFrame(()=>requestAnimationFrame(()=>v.style.setProperty("--p",String(Math.max(0,Math.min(100,r.p))))))});
  return svg;
}
const meterEl=(p,c,label)=>{const m=el("div",{class:"meter",role:"progressbar","aria-valuenow":String(Math.round(p)),"aria-valuemin":"0","aria-valuemax":"100","aria-label":label||""},el("i"));m.style.setProperty("--p",String(Math.max(0,Math.min(100,p))));if(c)m.style.setProperty("--c",c);return m};
const statEl=(label,val,unit)=>el("div",{class:"stat"},el("span",{text:label}),el("b",{class:"num"},val,unit?el("small",{text:unit}):null));

/* Type de séance → tuile, picto, libellé, couleurs (une couleur = un sens) */
function kindInfo(s){
  if(!s)return{tile:"tile-rest",icon:"moon",label:"Repos",c:"var(--rest-fill)",soft:"var(--rest-soft)",tint:"var(--label-2)",pill:"neutral"};
  if(s.kind==="race")return{tile:"tile-race",icon:"flag",label:"Course",c:"var(--race-fill)",soft:"var(--race-soft)",tint:"var(--race)",pill:"race"};
  if(s.kind==="hard")return{tile:"tile-quality",icon:"bolt",label:"Qualité",c:"var(--quality-fill)",soft:"var(--quality-soft)",tint:"var(--quality)",pill:"quality"};
  if(s.kind==="gym")return{tile:"tile-gym",icon:s.home?"home":"dumbbell",label:s.withRun?"Footing · renfo":"Salle · renfo",c:"var(--gym-fill)",soft:"var(--gym-soft)",tint:"var(--gym)",pill:"gym"};
  if(s.kind==="rest")return{tile:"tile-rest",icon:"moon",label:"Repos",c:"var(--rest-fill)",soft:"var(--rest-soft)",tint:"var(--label-2)",pill:"neutral"};
  if(s.injury&&s.sport==="autre")return{tile:"tile-endurance",icon:/Piscine/.test(s.title)?"drop":"heart",label:/Piscine/.test(s.title)?"Piscine":"Sans impact",c:"var(--endurance-fill)",soft:"var(--endurance-soft)",tint:"var(--endurance)",pill:"endurance"};
  if(s.sport==="rando")return{tile:"tile-tarbes",icon:"mountain",label:"Randonnée",c:"var(--tarbes-fill)",soft:"var(--tarbes-soft)",tint:"var(--tarbes)",pill:"tarbes"};
  if(s.daySpec==="TRAIL")return{tile:"tile-endurance",icon:"mountain",label:"Trail",c:"var(--endurance-fill)",soft:"var(--endurance-soft)",tint:"var(--endurance)",pill:"endurance"};
  const long=/Sortie longue/.test(s.title);
  return{tile:"tile-endurance",icon:long?"mountain":"run",label:long?"Sortie longue":/Veille/.test(s.title)?"Veille de course":/récup/i.test(s.title)?"Récupération":"Endurance",c:"var(--endurance-fill)",soft:"var(--endurance-soft)",tint:"var(--endurance)",pill:"endurance"};
}
/* Style par lieu (une couleur = un sens) : Tarbes indigo, Périgueux brun, vacances neutre, La Réunion et Corse violet course */
const SITE_STYLE={t:{pill:"tarbes",tile:"tile-tarbes",icon:"mountain",fill:"--tarbes-fill",tint:"--tarbes"},
 p:{pill:"perigueux",tile:"tile-perigueux",icon:"pin",fill:"--perigueux-fill",tint:"--perigueux"},
 v:{pill:"neutral",tile:"tile-accent",icon:"home",fill:"--label-3",tint:"--accent"},
 r:{pill:"race",tile:"tile-race",icon:"mountain",fill:"--race-fill",tint:"--race"},
 c:{pill:"race",tile:"tile-race",icon:"flag",fill:"--race-fill",tint:"--race"}};
const siteStyle=x=>SITE_STYLE[x]||SITE_STYLE.p;
const sessTitle=s=>s.head||s.title;
const sessMeta=(s,date,withSite)=>[s.dur&&s.dur!=="—"&&s.kind!=="race"?s.dur:"",s.zone||"",s.dplusTarget?"~"+fmtInt(s.dplusTarget)+" m D+":"",withSite?SITE[siteFor(date)]:""].filter(Boolean).join(" · ");
const isDone=k=>!!(logs[k]&&logs[k].done);
const cleanFlag=t=>String(t||"").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]️?\s*/gu,"").trim();

/* ---------- Feuille modale ---------- */
function openSheet(title,content,onClose){
  closeSheet();const scrim=el("div",{class:"scrim",id:"scrim"});const sh=el("div",{class:"sheet",id:"sheet",role:"dialog","aria-modal":"true","aria-label":title});
  const done=el("button",{type:"button",class:"btn plain",text:"OK",onclick:()=>{closeSheet();if(onClose)onClose()}});
  sh.append(el("div",{class:"sheet-h"},el("h2",{text:title}),done),content);scrim.onclick=()=>{closeSheet();if(onClose)onClose()};
  document.body.append(scrim,sh);document.body.style.overflow="hidden";done.focus();
}
function closeSheet(){["sheet","scrim"].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});document.body.style.overflow=""}

/* ---------- Graphique style Apple Santé ----------
   o: {type:"line"|"bar", series:[{name,color,points:[{x:Date,y,tip}],plan?,dash?,thin?,area?}], yFmt, invert, target:{y,label}, kpi:{host,label,fmt}, vmarks, h} */
function chart(host,o){
  if(!host)return;host.innerHTML="";host.classList.add("hc");
  const pts=o.series.flatMap(s=>s.points);
  if(!pts.length){host.append(el("p",{class:"empty",text:o.empty||"Pas encore de données."}));return}
  const W=Math.max(280,Math.round(host.clientWidth||330)),H=o.h||170,m={l:2,r:o.yW||36,t:10,b:22};
  let xs=pts.map(p=>p.x.getTime()),x0=Math.min(...xs),x1=Math.max(...xs);
  if(o.x1)x1=Math.max(x1,o.x1.getTime());
  if(x1-x0<7*864e5){x0-=3.5*864e5;x1+=3.5*864e5}
  const barMode=o.type==="bar";if(barMode){x0-=3.5*864e5;x1+=3.5*864e5}
  let ys=pts.map(p=>p.y).concat(o.target?[o.target.y]:[]),y0=Math.min(...ys),y1=Math.max(...ys);
  if(barMode||o.zero){y0=0;y1=Math.max(y1,1e-6)}else{const pad=(y1-y0||Math.abs(y1)*0.1||1)*0.12;y0-=pad;y1+=pad}
  const ticks=o.paceTicks?(()=>{const span=y1-y0;const st=[5,10,15,20,30,60,120].find(s=>span/s<=3)||300;const t=[];for(let v=Math.floor(y0/st)*st;v<=Math.ceil(y1/st)*st+1e-9;v+=st)t.push(v);return t})():niceTicks(y0,y1,3);y0=ticks[0];y1=ticks.at(-1);
  const X=t=>m.l+(t-x0)/(x1-x0)*(W-m.l-m.r);
  const Y=v=>o.invert?m.t+(v-y0)/(y1-y0)*(H-m.t-m.b):H-m.b-(v-y0)/(y1-y0)*(H-m.t-m.b);
  const svg=sv("svg",{viewBox:`0 0 ${W} ${H}`,role:"img","aria-label":o.label||""});
  const g=sv("g",{class:"grid"});ticks.forEach((t,i)=>{g.append(sv("line",{x1:m.l,x2:W-m.r,y1:Y(t),y2:Y(t),class:(o.invert?i===ticks.length-1:i===0)?"base":""}));const tx=sv("text",{x:W,y:Y(t)+4,"text-anchor":"end",class:"axis"});tx.textContent=o.yFmt(t);svg.append(tx)});svg.prepend(g);
  const nx=Math.min(4,Math.max(2,Math.floor((W-m.l-m.r)/90)));
  for(let i=0;i<nx;i++){const t=x0+(x1-x0)*(i+0.5)/nx;const d=new Date(t);const tx=sv("text",{x:X(t),y:H-4,"text-anchor":"middle",class:"axis"});tx.textContent=d.getUTCDate()+" "+MABR[d.getUTCMonth()];svg.append(tx)}
  (o.vmarks||[]).forEach(v=>{const t=v.x.getTime();if(t<x0||t>x1)return;const x=X(t);svg.append(sv("line",{x1:x,x2:x,y1:m.t,y2:H-m.b,class:"vm"+(v.today?" today":"")}));
    if(v.label){const tx=sv("text",{x:x+(v.left?-3:3),y:m.t+2+(v.row||0)*11,"text-anchor":v.left?"end":"start",class:"vl"});tx.textContent=v.label;svg.append(tx)}});
  if(o.target){const ln=sv("line",{x1:m.l,x2:W-m.r,y1:Y(o.target.y),y2:Y(o.target.y),class:"target"});svg.append(ln)}
  const marks=[];
  o.series.forEach(s=>{
    const P=[...s.points].sort((a,b)=>a.x-b.x);
    if(barMode&&!s.plan){const bw=Math.max(4,Math.min(12,(W-m.l-m.r)/Math.max(P.length,1)*0.55));
      P.forEach(p=>{const x=X(p.x.getTime()),y=Y(p.y),z=Y(0);const h=Math.max(p.y>0?2:0,z-y);const r=sv("rect",{x:x-bw/2,y:z-h,width:bw,height:h,rx:Math.min(3,bw/2),class:"bar"+(p.dim?" dim":"")});r.style.fill=p.color||s.color;if(p.dim)r.style.opacity=".35";svg.append(r);marks.push({x,y,p,s})})}
    else if(P.length){
      const d=(s.step?P.map((p,i)=>{const x=X(p.x.getTime()),y=Y(p.y);return i?"H"+x.toFixed(1)+" V"+y.toFixed(1):"M"+x.toFixed(1)+" "+y.toFixed(1)}):P.map((p,i)=>(i?"L":"M")+X(p.x.getTime()).toFixed(1)+" "+Y(p.y).toFixed(1))).join(" ");
      if(s.area&&P.length>1){const a=sv("path",{d:d+" L"+X(P.at(-1).x.getTime()).toFixed(1)+" "+Y(o.invert?y1:y0)+" L"+X(P[0].x.getTime()).toFixed(1)+" "+Y(o.invert?y1:y0)+" Z",class:"area"});a.style.fill=s.color;svg.append(a)}
      if((P.length>1||s.plan)&&!s.noLine){const pa=sv("path",{d,class:"ln"+(s.plan?" plan":"")+(s.thin?" thin":"")});if(!s.plan)pa.style.stroke=s.color;if(s.dash)pa.style.strokeDasharray=s.dash;if(s.opacity)pa.style.opacity=s.opacity;svg.append(pa)}
      P.forEach((p,i)=>{const x=X(p.x.getTime()),y=Y(p.y);if(s.dots||(i===P.length-1&&!s.plan&&!s.noLast)){const c=sv("circle",{cx:x,cy:y,r:s.dots?3.5:4,class:"pt"});c.style.fill=s.color;if(s.dots&&s.opacity)c.style.opacity=s.opacity;svg.append(c)}if(!s.noScrub)marks.push({x,y,p,s})});
    }
  });
  const cross=sv("line",{y1:m.t,y2:H-m.b,class:"cross",visibility:"hidden"});svg.append(cross);
  const dot=sv("circle",{r:5,class:"pt",visibility:"hidden"});svg.append(dot);
  host.append(svg);
  const kpi=o.kpi;const kHost=kpi&&kpi.host;const kDefault=kHost?kHost.cloneNode(true):null;
  const showAt=cx=>{let best=null,bd=1e9;marks.forEach(mk=>{const d=Math.abs(mk.x-cx);if(d<bd){bd=d;best=mk}});if(!best||bd>30){hide();return}
    cross.setAttribute("x1",best.x);cross.setAttribute("x2",best.x);cross.setAttribute("visibility","visible");
    if(!barMode){dot.setAttribute("cx",best.x);dot.setAttribute("cy",best.y);dot.style.fill=best.s.color;dot.setAttribute("visibility","visible")}
    if(kHost){kHost.innerHTML="";kHost.append(el("span",{class:"k-label",text:best.s.name||kpi.label||""}),el("span",{class:"k-val num",text:best.p.tip||o.yFmt(best.p.y)}),el("span",{class:"k-sub",text:dayShort(best.p.x)+(best.p.sub?" · "+best.p.sub:"")}))}};
  const hide=()=>{cross.setAttribute("visibility","hidden");dot.setAttribute("visibility","hidden");if(kHost&&kDefault){kHost.replaceWith(kDefault);kpi.host=kDefault}};
  svg.addEventListener("pointermove",e=>{const r=svg.getBoundingClientRect();showAt((e.clientX-r.left)*W/r.width)});
  svg.addEventListener("pointerdown",e=>{const r=svg.getBoundingClientRect();showAt((e.clientX-r.left)*W/r.width)});
  svg.addEventListener("pointerleave",hide);
  const leg=o.series.filter(s=>s.name&&!s.noLegend);
  if(leg.length>1)host.append(el("div",{class:"legend-inline"},...leg.map(s=>el("span",{},el("i",{class:"dot",style:"--c:"+(s.plan?"var(--label-3)":s.color)}),s.name))));
}
function kpiEl(label,val,unit,sub){return el("div",{class:"kpi"},el("span",{class:"k-label",text:label}),el("span",{class:"k-val num"},val,unit?el("small",{text:unit}):null),sub?el("span",{class:"k-sub",text:sub}):null)}

/* =====================================================================
   NAVIGATION
   ===================================================================== */
const GROUPS=[
  {id:"accueil",name:"Aujourd'hui",icon:"today",views:[["accueil","Aujourd'hui"]]},
  {id:"entrainement",name:"Plan",icon:"calendar",views:[["planning","Calendrier"],["blocs","Blocs"],["plan","Guide"]]},
  {id:"courses",name:"Courses",icon:"flag",views:[["mescourses","Mes courses"],["strategie","Stratégie"],["routine","Jour J"],["calcul","Nutrition"]]},
  {id:"progres",name:"Progrès",icon:"chart",views:[["progres","Progrès"]]},
  {id:"reglages",name:"Réglages",hidden:true,push:true,views:[["reglages","Réglages"]]},
  {id:"seance",name:"Séance",hidden:true,push:true,views:[["seance","Séance"]]},
  {id:"course",name:"Course",hidden:true,push:true,views:[["course","Course"]]},
  {id:"graph",name:"Graphique",hidden:true,push:true,views:[["graph","Graphique"]]}
];
const VIEWS=GROUPS.flatMap(g=>g.views.map(v=>v[0]));
const groupOf=v=>GROUPS.find(g=>g.views.some(x=>x[0]===v));
const isPushView=v=>{const g=groupOf(v);return!!(g&&g.push)};
let curView="accueil",seanceDate=null,courseDate=null,graphId=null;
/* Pile de navigation « page poussée » (comme iOS) : on mémorise l'écran d'où l'on vient pour le bouton retour */
const navStack=[];let navDir=null;
function buildNav(){
  const nav=document.getElementById("nav-main");nav.innerHTML="";
  GROUPS.filter(g=>!g.hidden).forEach(g=>{const a=el("a",{href:"#"+g.views[0][0],"data-g":g.id},ico(g.icon),el("span",{text:g.name}));
    a.onclick=()=>{navStack.length=0};nav.append(a)});
  const av=document.getElementById("avatar");if(av)av.onclick=e=>{e.preventDefault();pushTo("reglages")};
}
function pushTo(v){if(curView===v){show();return}navStack.push(curView);navDir="push";location.hash="#"+v}
function goBack(){if(navStack.length){navDir="pop";const v=navStack.pop();location.hash="#"+v}else{navDir="pop";location.hash="#accueil"}}
function openSeance(date){seanceDate=date;pushTo("seance")}
function openCourse(date){courseDate=date;pushTo("course")}
function openGraph(id){graphId=id;pushTo("graph")}
function viewLabel(v){if(v==="seance"&&seanceDate){const s=effSession(seanceDate);return s?sessTitle(s):"Séance"}if(v==="course")return"Course";if(v==="graph")return"Graphique";const g=groupOf(v);return g?g.name:"Retour"}
function animateView(dir){
  const els=[document.getElementById("main"),document.getElementById("lt-box"),document.getElementById("nav-sub")];
  if(!dir||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  document.body.classList.add("animating");
  els.forEach(e=>{if(!e)return;e.classList.remove("anim-push","anim-pop");void e.offsetWidth;e.classList.add(dir==="push"?"anim-push":"anim-pop")});
  clearTimeout(animateView.t);animateView.t=setTimeout(()=>{document.body.classList.remove("animating");els.forEach(e=>e&&e.classList.remove("anim-push","anim-pop"))},360);
}
function show(){
  let v=(location.hash||"").slice(1);if(!VIEWS.includes(v))v="accueil";
  if(v==="seance"&&!seanceDate)seanceDate=TODAY;
  if(v==="course"&&!courseDate){v="mescourses"}
  if(v==="graph"&&!graphId){v="progres"}
  /* retour navigateur (sans passer par le bouton) : dépile si l'on revient à l'écran précédent */
  if(!navDir&&navStack.length&&navStack.at(-1)===v){navStack.pop();navDir="pop"}
  if(!isPushView(v)&&navDir!=="pop")navStack.length=0;
  const dir=navDir;navDir=null;
  curView=v;const g=groupOf(v);closeSheet();
  VIEWS.forEach(x=>{const e=document.getElementById("v-"+x);if(e)e.hidden=x!==v});
  const base=[...navStack].reverse().find(x=>!isPushView(x))||"accueil";
  const navG=g.push?groupOf(base)||GROUPS[0]:g;
  document.querySelectorAll("#nav-main a").forEach(a=>{if(a.dataset.g===navG.id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  const sub=document.getElementById("nav-sub");sub.innerHTML="";sub.hidden=g.views.length<2;
  g.views.forEach(([id,name])=>sub.append(el("button",{type:"button",role:"tab","aria-pressed":String(id===v),"aria-selected":String(id===v),text:name,onclick:()=>{location.hash="#"+id}})));
  const push=!!g.push;document.body.classList.toggle("push",push);document.body.classList.toggle("home",v==="accueil");
  const back=document.getElementById("nav-back");back.hidden=!push;
  document.getElementById("nav-back-t").textContent=viewLabel(navStack.at(-1)||"accueil");
  back.onclick=goBack;
  const right=document.getElementById("nav-right");right.innerHTML="";
  let title=g.name,eyebrow="";
  if(v==="accueil")eyebrow=dayLong(TODAY);
  if(v==="planning"){right.append(el("button",{type:"button",class:"btn plain",text:"Aujourd'hui",onclick:()=>{selected=(TODAY>=FIRST&&TODAY<=LAST)?TODAY:FIRST;view={y:selected.getUTCFullYear(),m:selected.getUTCMonth()};renderPlanning()}}))}
  if(v==="mescourses")right.append(el("button",{type:"button",class:"icon-btn","aria-label":"Ajouter une course",onclick:()=>{const b=document.getElementById("mc-add");if(b){b.scrollIntoView({behavior:"smooth",block:"center"});const i=b.querySelector("input");if(i)i.focus({preventScroll:true})}}},ico("plus")));
  if(v==="seance"){const s=effSession(seanceDate);title=s?sessTitle(s):"Séance";eyebrow=dayLong(seanceDate)}
  if(v==="course"){const ri=raceInfo(courseDate);title=ri?shortRace(ri.name):"Course";eyebrow=dayLong(parse(courseDate))+" "+courseDate.slice(0,4)}
  if(v==="graph"){const G=GRAPHS.find(x=>x.id===graphId);title=G?G.title:"Graphique"}
  document.getElementById("lt").textContent=title;document.getElementById("nav-title").textContent=title;
  const eb=document.getElementById("lt-eyebrow");eb.textContent=eyebrow;eb.hidden=!eyebrow;
  document.getElementById("avatar").hidden=v!=="accueil";
  const R={accueil:renderHome,planning:()=>{view={y:selected.getUTCFullYear(),m:selected.getUTCMonth()};renderPlanning()},progres:renderProgress,calcul:renderCalc,mescourses:renderMesCourses,strategie:renderStrategy,reglages:renderReglages,blocs:renderBlocs,
    seance:()=>renderSeance(seanceDate),course:()=>renderCourse(courseDate),graph:()=>renderGraph(graphId),routine:renderChecklist};
  if(R[v])try{R[v]()}catch(e){console.error(e)}
  animateView(dir);
}
/* Geste retour : balayage depuis le bord gauche sur une page poussée */
(function edgeSwipe(){
  let x0=null,y0=0,dx=0;const M=()=>document.getElementById("main");
  document.addEventListener("touchstart",e=>{if(!document.body.classList.contains("push")||document.getElementById("sheet"))return;const t=e.touches[0];if(t.clientX>24)return;x0=t.clientX;y0=t.clientY;dx=0},{passive:true});
  document.addEventListener("touchmove",e=>{if(x0==null)return;const t=e.touches[0];dx=t.clientX-x0;if(Math.abs(t.clientY-y0)>Math.abs(dx)&&dx<20){x0=null;M().style.transform="";return}
    if(dx>0){M().style.transform="translateX("+dx+"px)";document.body.classList.add("animating")}},{passive:true});
  document.addEventListener("touchend",()=>{if(x0==null)return;const m=M();x0=null;m.style.transform="";document.body.classList.remove("animating");if(dx>90){navDir="pop";goBack()}});
})();

/* =====================================================================
   AUJOURD'HUI
   ===================================================================== */
function renderHome(){
  _pmc=null;
  [renderGoalCard,renderInjuryHome,renderTodaySession,renderWeekCard,renderLate,renderMonday,renderBlockHome,renderFeel,renderLastRun,renderWhy,renderSeason].forEach(fn=>{try{fn()}catch(e){console.warn(fn.name,e)}});
}
const MILES=[["2027-02-21","Brassac","Grand-Brassac"],["2027-03-13","Écoliers","Trail des Écoliers"],["2027-05-08","PGT","Périgord Grand Trail"],["2027-05-29","Hautacam","Hautacam · jalon"],["2027-06-12","Marquisat","Marquisat · contrôlé"]];
function renderGoalCard(){
  const box=document.getElementById("home-goal");if(!box)return;box.innerHTML="";
  const a=parse(SEASON_START),b=parse(PLAN.OBJ_DATE);const pos=d=>Math.max(0,Math.min(100,(d-a)/(b-a)*100));
  const near=MILES.find(m=>{const n=daysTo(m[0]);return n>=0&&n<=7});
  const ri=near?raceInfo(near[0]):raceInfo(PLAN.OBJ_DATE);
  const target=near?near[0]:PLAN.OBJ_DATE;const n=daysTo(target);
  const card=el("article",{class:"card hero objective","aria-label":"Objectif de la saison"});
  const top=el("div",{class:"obj-top"},
    el("div",{},el("div",{class:"card-head"},ico("flag"),near?"Prochaine course":"Objectif"),el("h2",{class:"t-title2",text:near?shortRace(ri.name):"RT100K · Corte"})),
    el("div",{class:"countdown"},el("b",{text:jx(n)})),
    el("p",{class:"card-meta obj-meta num",text:nb(dayShort(parse(target))+" "+target.slice(0,4)+" · "+fr(ri.dist,ri.dist%1?1:0)+" km · "+fmtInt(ri.dplus||0)+" m D+")}));
  const road=el("div",{class:"road","aria-hidden":"true"},el("div",{class:"track"}));
  const now=pos(TODAY);const done=el("div",{class:"done"});done.style.width=now+"%";road.append(done);
  {const nextM=MILES.find(m=>m[0]>=iso(TODAY));
   MILES.forEach(m=>{const p=pos(parse(m[0]));const cp=el("div",{class:"cp"+(m[0]<iso(TODAY)?" past":"")});cp.style.left=p+"%";road.append(cp);
     /* étiquettes : le prochain jalon et le Hautacam (jalon de décision), pour éviter qu'elles se chevauchent */
     if(m===nextM||m[0]==="2027-05-29"){const l=el("span",{class:"lbl",text:m[1]});l.style.left=p+"%";road.append(l)}})}
  {const g=el("div",{class:"cp goal"});g.style.left="100%";road.append(g)}
  {const nw=el("div",{class:"now"});nw.style.left=now+"%";road.append(nw)}
  card.append(top,road);
  const nx=MILES.find(m=>m[0]>=iso(TODAY));
  if(near)card.append(el("p",{class:"next"},"Ensuite : ",el("b",{text:"RT100K"})," dans "+daysTo(PLAN.OBJ_DATE)+" j"));
  else if(nx)card.append(el("p",{class:"next"},"Prochain jalon : ",el("b",{text:nx[2]})," dans "+daysTo(nx[0])+" j"));
  box.append(card);
}
function markDone(date,s,on){
  const k=iso(date);
  if(on===false){if(logs[k]){logs[k].done=false;if(logs[k].loadEst&&!logs[k].time){delete logs[k].load;delete logs[k].loadEst;delete logs[k].estWhy}}saveLogs();uploadIcs();return}
  const prev=logs[k]||{};const rec=Object.assign({},prev,{done:true,title:prev.title||s.title});
  if(s.kind==="gym"&&!rec.sport)rec.sport="renfo";
  if(s.injury&&s.sport==="autre"&&!rec.sport)rec.sport="autre";
  /* charge estimée UNE fois et figée (le passé ne bouge plus si le plan change) ; aucune allure inventée */
  if(!(rec.load>0)){const pm=s.kind==="gym"?Math.min(PRO.parseMin(s.dur)||60,60):plannedMinOf(s);const ld=PRO.loadOf(rec.time?{time:rec.time,rpe:rec.rpe}:null,s.kind,pm);if(ld>0){rec.load=ld;rec.loadEst=true;rec.estWhy="estimée depuis la durée prévue ("+Math.round(pm)+" min)"}}
  logs[k]=rec;saveLogs();uploadIcs();
}
function renderTodaySession(){
  const box=document.getElementById("home-session");if(!box)return;box.innerHTML="";
  const [f,l]=PLAN.range(mode);const d=TODAY<f?f:TODAY;
  if(d>l){box.append(sectionEl("Séance du jour",{kids:[el("div",{class:"card"},el("p",{text:"Le plan détaillé est terminé : place à la saison suivante."}))]}));return}
  const s=effSession(d);const k=iso(d);const ki=kindInfo(s);const done=isDone(k);
  const card=el("article",{class:"card"});
  const head=el("div",{class:"sess"},el("span",{class:"icon-tile lg "+ki.tile},ico(ki.icon)),
    el("div",{},el("p",{class:"kind",style:"--tint:"+ki.tint,text:ki.label+(s&&s.kind!=="rest"&&s.kind!=="race"?" · "+SITE[siteFor(d)]:"")}),el("h3",{text:s?sessTitle(s):"Repos"}),el("p",{class:"card-meta num",text:s?(sessMeta(s,d)||(s.kind==="rest"?"Mobilité 10 min, facultatif":"")):""})));
  if(s&&s.goal)head.append(el("p",{class:"goal",text:s.goal}));
  card.append(head);
  if(s&&s.banners&&s.banners.length){const bs=el("div",{class:"banners"});const [b0,...rest]=s.banners;bs.append(bannerEl(b0[0],null,cleanFlag(b0[1])));
    if(rest.length){const more=el("button",{type:"button",class:"more-ban",text:"+ "+rest.length+" autre"+(rest.length>1?"s":"")+" information"+(rest.length>1?"s":"")});
      more.onclick=()=>{rest.forEach(b=>bs.insertBefore(bannerEl(b[0],null,cleanFlag(b[1])),more));more.remove()};bs.append(more)}
    card.append(bs)}
  const lg=logs[k];
  if(done&&lg&&(lg.time||lg.dist)){card.append(el("div",{class:"runstats"},statEl("Distance",lg.dist?fr(lg.dist,lg.dist<10?2:1):"—","km"),statEl("Durée",lg.time?fmtDur(lg.time).replace(" min",""):"—",lg.time&&lg.time<3600?"min":""),statEl("Allure",lg.time&&lg.dist?fmtPace(lg.time/lg.dist):"—","/km"),statEl("FC moy.",lg.hr?String(lg.hr):"—","bpm")))}
  const act=el("div",{class:"actions"+((s&&(s.run||s.kind==="gym"))&&!done?"":" one")});
  act.append(el("button",{type:"button",class:"btn",text:s&&s.kind==="rest"?"Voir la routine":"Détails",onclick:()=>{if(s&&s.kind==="rest")location.hash="#plan";else openSeance(d)}}));
  if(s&&(s.run||s.kind==="gym")&&!done&&d<=TODAY){const nbtn=el("button",{type:"button",class:"btn primary"},ico("check"),"Séance faite");
    nbtn.onclick=()=>{markDone(d,s);toast("Séance validée. Bravo.");renderHome()};act.append(nbtn)}
  if(done)card.append(el("div",{class:"chips"},el("span",{class:"pill accent"},ico("check"),"Faite")));
  card.append(act);
  const moreA=el("a",{class:"more",href:"#planning",text:"Plan"});
  box.append(sectionEl("Séance du jour",{more:moreA,kids:[card]}));
}
function weekState(mon){
  const lo=iso(mon);const w=PLAN.lookup(mon,mode);
  const runs=runList().filter(r=>r.d>=lo&&r.d<=PRO.shift(lo,6));
  const dp=runs.reduce((a,r)=>a+r.dp,0);
  let planned=0,doneN=0;const days=[];
  for(let i=0;i<7;i++){const d=addDays(mon,i);const k=iso(d);const s=effSession(d);const ex=extrasOf(k).some(([kk,v])=>actSec(kk,v)>=1200);
    const dn=isDone(k)||(s&&s.kind!=="rest"?false:ex)||(s&&s.kind!=="rest"&&ex&&d<TODAY);
    if(s&&s.kind!=="rest"){planned++;if(isDone(k)||(ex&&d<=TODAY))doneN++}
    days.push({d,k,s,done:isDone(k)||ex})}
  return{w:w&&w.w,hrs:weekHours(mon),plan:w?plannedHours(w.w):0,dp,dpPlan:w?w.w[4]:0,planned,doneN,days};
}
function renderWeekCard(){
  const box=document.getElementById("home-week");if(!box)return;box.innerHTML="";
  const mon=addDays(TODAY,-((TODAY.getUTCDay()+6)%7));const W=weekState(mon);if(!W.w)return;
  const pv=W.plan?W.hrs/W.plan*100:0,pd=W.dpPlan?W.dp/W.dpPlan*100:0,ps=W.planned?W.doneN/W.planned*100:0;
  const card=el("article",{class:"card"});
  const legend=el("div",{class:"ring-legend"},
    el("div",{class:"lg-row",style:"--c:var(--endurance)"},el("span",{class:"lg-label",text:"Volume"}),el("span",{class:"lg-val num"},fmtHM(W.hrs*3600),el("small",{text:" / "+fmtH(W.plan)}))),
    el("div",{class:"lg-row",style:"--c:var(--tarbes)"},el("span",{class:"lg-label",text:"Dénivelé"}),el("span",{class:"lg-val num"},fmtInt(W.dp),el("small",{text:" / "+fmtInt(W.dpPlan)+" m"}))),
    el("div",{class:"lg-row",style:"--c:var(--accent)"},el("span",{class:"lg-label",text:"Séances"}),el("span",{class:"lg-val num"},String(W.doneN),el("small",{text:" / "+W.planned}))));
  card.append(el("div",{class:"week-top"},ringSvg([{r:44,c:"var(--m-volume)",p:pv},{r:31,c:"var(--m-dplus)",p:pd},{r:18,c:"var(--m-sessions)",p:ps}],104,"Volume "+Math.round(pv)+" %, dénivelé "+Math.round(pd)+" %, séances "+Math.round(ps)+" %"),legend));
  const days=el("div",{class:"days",role:"list","aria-label":"Semaine du "+shortDate(mon)});
  ["L","M","M","J","V","S","D"].forEach((x,i)=>days.append(el("span",{class:"d"+(iso(W.days[i].d)===iso(TODAY)?" today":""),text:x,"aria-hidden":"true"})));
  W.days.forEach(x=>{const ki=kindInfo(x.s);const rest=!x.s||x.s.kind==="rest";const b=el("button",{type:"button",role:"listitem",class:"b "+(x.done?"done":rest?"rest":"plan")+(x.k===iso(TODAY)?" today":""),"aria-label":dayLong(x.d)+" : "+(x.s?sessTitle(x.s):"repos")+(x.done?", faite":"")});
    b.style.setProperty("--c",x.done&&rest?"var(--accent-fill)":ki.c);b.style.setProperty("--soft",ki.soft);if(x.done)b.append(ico("check"));
    b.onclick=()=>{if(x.s&&x.s.kind!=="rest")openSeance(x.d);else{selected=x.d;location.hash="#planning"}};days.append(b)});
  card.append(days);
  const site=siteFor(TODAY);
  box.append(sectionEl("Cette semaine",{more:el("span",{class:"pill "+siteStyle(site).pill},ico(siteStyle(site).icon),SITE[site]+" · "+W.w[2].replace(/ \(.*\)/,"")),kids:[card]}));
}
function lateSessions(){const late=[];for(let i=1;i<=6;i++){const dd=addDays(TODAY,-i);const s=effSession(dd);if(s&&(s.run||s.kind==="gym")&&!isDone(iso(dd))&&!extrasOf(iso(dd)).some(([k,v])=>actSec(k,v)>=1200))late.push([dd,s])}return late}
function renderLate(){
  const box=document.getElementById("home-late");if(!box)return;box.innerHTML="";
  const late=lateSessions();if(!late.length)return;
  const g=el("div",{class:"group"},cellEl({glyph:ico("alert","c-quality"),title:late.length+" séance"+(late.length>1?"s":"")+" à valider",sub:"Fait sans montre ? Coche-les.",link:true,onclick:()=>{
    const list=el("div",{class:"group"});late.forEach(([dd,s])=>{const ki=kindInfo(s);const c=cellEl({tile:ki.tile,icon:ki.icon,title:sessTitle(s),sub:dayShort(dd)+" · "+(s.dur||"")});
      const bt=el("button",{type:"button",class:"btn small tinted",text:"Faite",onclick:()=>{markDone(dd,s);bt.replaceWith(el("span",{class:"pill accent",text:"Faite"}))}});c.append(bt);list.append(c)});
    openSheet("À valider",el("div",{class:"stack"},list,el("p",{class:"section-footer",text:"Une séance non faite reste simplement non cochée : on ne la rattrape pas."})),renderHome)}}));
  box.append(g);
}
function renderMonday(){
  const box=document.getElementById("home-monday");if(!box)return;box.innerHTML="";
  const dow=(TODAY.getUTCDay()+6)%7;const mon=iso(addDays(TODAY,-dow));if(dow>1||store.get("recapSeen","")===mon)return;
  const lm=PRO.shift(mon,-7);const W=PLAN.weeksFor(mode);const w=W.find(x=>x[1]===lm),nw=W.find(x=>x[1]===mon);
  const runs=runList().filter(r=>r.d>=lm&&r.d<mon);const h=runs.reduce((a,r)=>a+r.sec,0)/3600,dp=runs.reduce((a,r)=>a+r.dp,0);
  const recs=records().filter(x=>x.d>=lm&&x.d<mon);
  const card=el("article",{class:"card"},el("div",{class:"card-head",style:"--card-tint:var(--accent)"},ico("calendar"),"Bilan de la semaine",el("span",{class:"when",text:"du "+shortDate(parse(lm))})));
  card.append(el("div",{class:"stats"},statEl("Course",fmtHM(h*3600)),statEl("Sorties",String(runs.length)),statEl("D+",fmtInt(dp),"m")));
  if(w){const r=h/PLAN.weekHrs(w);card.append(bannerEl(r>=0.85?"good":"warn",r>=0.85?"Semaine tenue":"Semaine en dessous",nb(r>=0.85?"La trajectoire monte : "+Math.round(r*100)+" % du prévu.":r>=0.65?Math.round(r*100)+" % du prévu. On ne rattrape pas, on repart sur cette semaine.":"Semaine difficile : l'appli allège la suite, l'important est de repartir.")))}
  recs.forEach(x=>card.append(bannerEl("good","Nouveau record",x.name+" : "+x.val)));
  if(nw)card.append(el("p",{class:"card-meta",text:nb("Cette semaine : "+nw[2].toLowerCase()+", "+fmtH(PLAN.weekHrs(nw))+" prévues. Sortie longue : "+String(nw[6]).replace(/^RACE:/,"").split("|")[0].replace(/^SL /,"")+".")}));
  card.append(el("button",{type:"button",class:"btn tinted",text:"C'est parti",onclick:()=>{store.set("recapSeen",mon);renderMonday()}}));
  box.append(card);
}
function critCell(b,c,r,st){
  const manual=c.type==="manual"||(c.type==="night"&&r.manual);
  const glyph=ico(r.done?"check-circle":"circle",r.done?"ok":"no");
  const val=r.val&&st.state!=="avenir"&&r.val!=="—"?r.val:"";
  if(manual&&st.state!=="avenir"){const cb=el("input",{type:"checkbox",class:"tick","aria-label":c.t});cb.checked=!!blockChecks[c.id];cb.onchange=()=>{blockChecks[c.id]=cb.checked;saveBlockChecks();if(curView==="blocs")renderBlocs();else renderBlockHome()};
    const lab=el("label",{class:"cell has-glyph crit check-cell"},cb,el("div",{class:"cell-body"},el("span",{class:"cell-title wrap",text:c.t}),el("span",{class:"cell-sub",text:"À cocher toi-même"+(c.bonus?" · bonus":"")})));return lab}
  return cellEl({glyph,title:c.t,wrap:true,sub:c.bonus?"Bonus : ne compte pas dans la validation":null,value:val?nb(val):null,cls:"crit"});
}
function renderBlockHome(){
  const box=document.getElementById("home-block");if(!box)return;box.innerHTML="";const b=blockNow();if(!b)return;
  const st=blockStatus(b);const site=/Tarbes/.test(b.where)?"t":"p";const left=Math.round((parse(b.to)-TODAY)/864e5)+1;
  const tot=(parse(b.to)-parse(b.from))/864e5+1;const p=Math.max(0,Math.min(100,(TODAY-parse(b.from))/864e5/tot*100));
  const g=el("div",{class:"group"});
  const head=el("div",{class:"card",style:"border-radius:0;box-shadow:none"},el("div",{class:"card-head",style:"--card-tint:var("+(site==="t"?"--tarbes":"--perigueux")+")"},ico("layers"),"Bloc "+b.n+" · "+SITE[site],el("span",{class:"when num",text:left>0?"encore "+left+" j":""})),
    el("div",{},el("h3",{class:"t-title2",text:b.name}),el("p",{class:"card-meta",text:b.goal})),meterEl(p,site==="t"?"var(--tarbes-fill)":"var(--perigueux-fill)","Avancement du bloc"));
  g.append(head);b.crit.forEach((c,i)=>g.append(critCell(b,c,st.R[i],st)));
  const nxt=TBLOCKS.find(x=>x.from>b.to);if(nxt)g.append(cellEl({glyph:ico("circle","c-3"),title:"Ensuite : "+nxt.name,value:shortDate(parse(nxt.from)),href:"#blocs"}));
  box.append(sectionEl("Bloc en cours",{more:moreLink("Tous les blocs","#blocs"),kids:[g]}));
}
const FEEL=[["top","En forme",{legs:5,pain:0}],["mid","Moyen",{legs:2,pain:0}],["low","Pas bien",{legs:1,pain:2}]];
function renderFeel(){
  const box=document.getElementById("home-feel");if(!box)return;box.innerHTML="";
  const k=iso(TODAY);const c=ckin(k);const r=readinessFor(TODAY);const cur=c&&c.feel;
  const seg=el("div",{class:"seg",role:"radiogroup","aria-label":"Comment te sens-tu ?"});
  FEEL.forEach(([id,t,ans])=>seg.append(el("button",{type:"button",role:"radio","aria-pressed":String(cur===id),"aria-checked":String(cur===id),text:t,onclick:()=>{
    if(cur===id){checkins[k]={deleted:true,at:Date.now()}}else{checkins[k]=Object.assign({feel:id,at:Date.now()},ans)}saveCheckins();postAnswer(k,checkins[k]);uploadIcs();renderHome()}})));
  const watch=[];if(r.rhr)watch.push("FC au réveil "+r.rhr);if(r.hrv)watch.push("VFC "+Math.round(r.hrv)+" ms");if(r.sleepH)watch.push("sommeil "+String(r.sleepH).replace(".",",")+" h");
  const foot=c?(r.level==="vert"?"Feu vert : séance comme prévue.":r.level==="orange"?"Séance allégée automatiquement.":"Récupération : la séance est remplacée."):"Facultatif. Sert à alléger la séance si besoin.";
  box.append(sectionEl("Comment te sens-tu ?",{small:true,kids:[seg],footer:nb(foot+(watch.length?" Montre : "+watch.join(" · ")+".":""))}));
  box.firstChild.classList.add("feel");
}
function renderLastRun(){
  const box=document.getElementById("home-last");if(!box)return;box.innerHTML="";
  const runs=runList().filter(r=>r.d>=PRO.shift(iso(TODAY),-14)&&r.d<=iso(TODAY)&&r.sec>=600);const r=runs.at(-1);if(!r)return;
  const s=!r.k.includes("~")?PLAN.sessionFor(parse(r.d),ctxFor(r.d)):null;const ki=kindInfo(s||{kind:"easy",title:""});
  const card=el("article",{class:"card"},el("div",{class:"card-head",style:"--card-tint:"+ki.tint},ico(r.v.sport==="trail"?"mountain":"run"),(s?sessTitle(describeSafe(s)):r.v.title||"Sortie")+" · "+(r.v.sport==="trail"?"trail":"route")));
  card.append(el("div",{class:"runstats"},statEl("Distance",r.km?fr(r.km,r.km<10?2:1):"—","km"),statEl("Durée",r.sec>=3600?fmtHM(r.sec):String(Math.round(r.sec/60)),r.sec>=3600?"":"min"),statEl("Allure",r.km?fmtPace(r.sec/r.km):"—","/km"),statEl("FC moy.",r.hr?String(r.hr):"—","bpm")));
  const L=feedbackLines(r);const warn=L.find(x=>x[0]==="warn");const good=L.find(x=>x[0]==="good");const info=L.find(x=>x[0]==="info");
  if(warn)card.append(bannerEl("warn",/rapide/.test(warn[1])?"Trop rapide pour un footing":null,cleanFlag(warn[1]).replace(/^Footing un peu rapide \(moyenne (\d+) bpm\) : /,"Moyenne $1 bpm. ")));
  else if(good)card.append(bannerEl("good",null,cleanFlag(good[1])));
  if(info)card.append(el("p",{class:"card-meta",text:nb(info[1])}));
  box.append(sectionEl("Dernière sortie",{more:el("span",{class:"t-subhead c-2",text:dayShort(parse(r.d))}),kids:[card]}));
}
const describeSafe=s=>{if(!s.head)try{PLAN.describe(s)}catch(e){}return s};
function renderWhy(){
  const box=document.getElementById("home-why");if(!box)return;box.innerHTML="";const w=store.get("why","");
  if(w)box.append(sectionEl("Mon pourquoi",{small:true,kids:[el("article",{class:"card"},el("p",{class:"quote",text:"« "+w+" »"}))]}));
  else box.append(sectionEl("Mon pourquoi",{small:true,kids:[el("div",{class:"group"},cellEl({glyph:ico("quote","c-accent"),title:"Écrire mon pourquoi",href:"#reglages"}))]}));
}
function renderSeason(){
  const box=document.getElementById("home-season");if(!box)return;box.innerHTML="";
  const R=runList().filter(r=>r.d>=SEASON_START);const km=R.reduce((a,r)=>a+r.km,0),dp=R.reduce((a,r)=>a+r.dp,0),sec=R.reduce((a,r)=>a+r.sec,0);
  const g=el("div",{class:"group"},cellEl({tile:"tile-endurance",icon:"run",title:"Distance",value:fmtInt(km)+" km"}),cellEl({tile:"tile-tarbes",icon:"mountain",title:"Dénivelé positif",value:fmtInt(dp)+" m"}),cellEl({tile:"tile-accent",icon:"today",title:"Temps de course",value:Math.round(sec/3600)+" h"}));
  box.append(sectionEl("Depuis le 1er septembre",{small:true,kids:[g],footer:nb(fr(km/RT_KM)+" fois la distance du RT100K, "+fr(dp/RT_DP)+" fois son dénivelé.")}));
}

/* =====================================================================
   DÉTAIL DE SÉANCE (page poussée)
   ===================================================================== */
function renderSeance(date){
  const host=document.getElementById("seance-body");if(!host)return;host.innerHTML="";
  const s=effSession(date);const k=iso(date);
  if(!s){host.append(el("div",{class:"card"},el("p",{text:"Pas de séance prévue ce jour-là."})));return}
  const ki=kindInfo(s);const w=s.week;const sp=siteFor(date);
  const pills=el("div",{class:"pills"},el("span",{class:"pill "+ki.pill},ico(ki.icon),ki.label));
  if(s.dur&&s.dur!=="—"&&s.kind!=="race")pills.append(el("span",{class:"pill neutral num",text:nb(s.dur)}));
  pills.append(el("span",{class:"pill "+siteStyle(sp).pill,text:SITE[sp]}),el("span",{class:"pill neutral",text:"Semaine "+w[0]+" · "+w[2].replace(/ \(.*\)/,"")}));
  if(isDone(k))pills.append(el("span",{class:"pill accent"},ico("check"),"Faite"));
  host.append(pills);
  const top=el("div",{class:"card"});
  if(s.zone)top.append(el("div",{class:"stats"},statEl("Intensité",s.zone.replace(/ bpm.*$/,""),/bpm/.test(s.zone)?"bpm":""),s.dplusTarget?statEl("Dénivelé","~"+fmtInt(s.dplusTarget),"m"):s.fuel?statEl("Glucides",s.fuel,"g/h"):null));
  if(/dans les côtes|· de nuit|footing/.test(s.zone||""))top.append(el("p",{class:"card-meta",text:s.zone}));
  if(s.goal)top.append(el("p",{class:"t-headline",text:s.goal}));
  if(top.childNodes.length)host.append(top);
  (s.banners||[]).forEach(b=>host.append(bannerEl(b[0],null,cleanFlag(b[1]))));
  if(s.planned)host.append(el("p",{class:"section-footer",text:"Prévu à l'origine : "+s.planned.title+" ("+s.planned.dur+")"}));
  /* salle / maison */
  {const s0=PLAN.sessionFor(date,ctxFor(date));if(s0&&s0.kind==="gym"&&s0.gymType&&s.kind==="gym"&&!s0.forceHome){const h=isHome(date);
    host.append(el("div",{class:"seg",role:"radiogroup","aria-label":"Salle ou maison"},
      el("button",{type:"button","aria-pressed":String(!h),text:"Salle",onclick:()=>{setHome(date,false)}}),
      el("button",{type:"button","aria-pressed":String(h),text:"Course + maison",onclick:()=>{setHome(date,true)}})))}}
  /* déroulé */
  const det=el("div",{class:"d-body",style:"padding-top:12px"});
  if(s.steps&&s.steps.length){const ol=el("ol",{class:"steps"});s.steps.forEach(t=>{const m=t.split(" · ");ol.append(el("li",{},m.length>1?el("b",{text:m[0]}):null,el("span",{text:m.length>1?m.slice(1).join(" · "):t})))});det.append(ol)}
  det.append(el("p",{class:s.steps?"detail-text c-2":"detail-text",text:nb(s.text)}));
  if(s.note)det.append(el("p",{class:"c-2",text:s.note}));
  host.append(sectionEl("Déroulé",{small:true,kids:[el("div",{class:"group"},det)]}));
  /* exercices de salle */
  if(s.kind==="gym"&&s.gymType)host.append(gymSection(k,s,date));
  /* échauffement : seulement les jours de qualité et de course */
  if(s.kind==="hard"||s.kind==="race"){const r=ROUTINES.A;const ul=el("ul");r.items.forEach(t=>ul.append(el("li",{text:t})));
    host.append(el("div",{class:"group"},el("details",{class:"cell-d"},el("summary",{class:"cell has-icon"},el("span",{class:"icon-tile tile-endurance"},ico("run")),el("div",{class:"cell-body"},el("span",{class:"cell-title",text:"Échauffement"}),el("span",{class:"cell-sub",text:"10 min avant de commencer"}))),el("div",{class:"d-body"},ul))))}
  /* nutrition : seulement à partir de 1 h 15 */
  {const n=sessionNutrition(s,date);const pmn=plannedMinOf(s);if(n&&pmn>=75){const g=el("div",{class:"group"});
    g.append(cellEl({tile:"tile-quality",icon:"fork",title:s.fuel?"Glucides : "+s.fuel+" g/h":"Pendant",sub:n.line,wrap:true}),cellEl({glyph:ico("clock"),title:n.before,wrap:true}),cellEl({glyph:ico("drop"),title:n.after,wrap:true}));
    host.append(sectionEl("Nutrition"+(n.temp!=null?" · "+Math.round(n.temp)+" °C":""),{small:true,kids:[g]}))}}
  /* répétitions */
  {const rb=repsBox(date,s);if(rb)host.append(rb)}
  /* montre et activités du jour */
  {const g=el("div",{class:"group"});const lg=logs[k];
    if(lg&&lg.garmin){const parts=[lg.dist?fr(lg.dist,2)+" km":"",lg.time?fmtDur(lg.time):"",lg.time&&lg.dist&&isRunSport(lg.sport)?fmtPace(lg.time/lg.dist)+"/km":"",lg.hr?lg.hr+" bpm":"",lg.dplus?lg.dplus+" m D+":""].filter(Boolean).join(" · ");
      g.append(cellEl({tile:"tile-accent",icon:"watch",title:lg.garmin.name||"Activité",sub:nb(parts)+(s.dur&&s.dur!=="—"?" · prévu "+s.dur:""),wrap:true}))}
    extrasOf(k).forEach(([xk,v])=>{const parts=[v.time?fmtDur(v.time):"",v.dist?fr(v.dist,v.dist<10?2:1)+" km":"",v.dplus?v.dplus+" m D+":"",v.hr?v.hr+" bpm":""].filter(Boolean).join(" · ");
      const c=cellEl({tile:"tile-rest",icon:v.sport==="trail"||v.sport==="rando"?"mountain":v.sport==="velo"||v.sport==="natation"?"drop":"run",title:v.title||"Activité",sub:nb(parts)+(v.planRun?" · footing de la séance":" · hors plan"),wrap:true});
      if(s&&(s.kind==="easy"||s.kind==="hard"||s.kind==="race")&&isRunSport(v.sport)&&date<=TODAY&&!v.planRun){const bt=el("button",{type:"button",class:"btn small tinted",text:"C'est elle",onclick:()=>{
        const main=logs[k];if(main&&main.garmin){const mk=k+"~g"+main.garmin.id;logs[mk]=Object.assign({},main,{free:true,title:main.garmin.name||"Activité"});garminMap[main.garmin.id]=mk}
        logs[k]=Object.assign({},v,{free:false,title:s.title,planLock:true});if(v.garmin)garminMap[v.garmin.id]=k;delete logs[xk];
        try{fixPace(logs[k],{time:v.time,dist:(v.dist||0)*1000,laps:[]},s)}catch(e){}
        saveLogs();store.setJson("garminMap",garminMap);uploadIcs();toast("Rattachée à la séance du jour.");show()}});c.append(bt)}
      g.append(c)});
    if(g.childNodes.length)host.append(sectionEl("Ce jour-là",{small:true,kids:[g],footer:extrasOf(k).length&&s.kind!=="rest"?"« C'est elle » rattache l'activité à la séance du jour.":null}))}
  /* course */
  if(s.kind==="race"&&s.raceDate){const ri=raceInfo(s.raceDate);const pr=ri&&predictRace(ri);const g=el("div",{class:"group"});
    if(pr)g.append(cellEl({glyph:ico("clock"),title:"Temps théorique",value:PREDICT.fmt(pr.sec)}));
    g.append(cellEl({glyph:ico("flag"),title:"Stratégie de course",href:"#strategie",onclick:()=>{stratRace=s.raceDate;store.set("stratRace",s.raceDate)}}),cellEl({glyph:ico("fork"),title:"Plan de nutrition",href:"#calcul",onclick:()=>presetFromRace(s.raceDate)}),cellEl({glyph:ico("check-circle"),title:"Routine du jour J",href:"#routine"}));
    if(ri&&ri.url&&date>=TODAY)g.append(cellEl({glyph:ico("link"),title:ri.urlLabel||"Inscription",href:ri.url}));
    host.append(sectionEl("Course",{small:true,kids:[g]}));
    const lk=host.querySelector('a[href^="http"]');if(lk){lk.target="_blank";lk.rel="noopener"}}
  else if(s.routineLink)host.append(el("div",{class:"group"},cellEl({glyph:ico("check-circle"),title:"Routine avant course",href:"#routine"})));
  /* validation et saisie */
  if((s.run||s.kind==="gym")&&date<=TODAY)host.append(logSection(date,s));
  else if(s.run||s.kind==="gym")host.append(el("p",{class:"section-footer",text:"Tu pourras valider cette séance le jour J."}));
  host.append(el("p",{class:"section-footer num",text:nb("Semaine "+w[0]+" · "+w[2]+" · "+fmtH(PLAN.weekHrs(w))+" de course prévues · "+fmtInt(w[4])+" m D+")}));
}
function gymSection(k,s,date){
  const {ex,light,type}=gymPlan(s);const g=el("div",{class:"group"});
  ex.forEach(e=>{const t=gymTarget(e,k,light);const reps=t.lo===t.hi?String(t.lo):t.lo+"-"+t.hi;
    g.append(cellEl({title:e.name,wrap:true,sub:e.tip,value:nb(t.sets+" × "+reps+(t.kg>0?" · "+fmtKg(t.kg)+" kg":""))}))});
  const btn=el("button",{type:"button",class:"btn tinted block",text:"Noter mes séries",onclick:()=>openSheet("Séance "+type+(s.home?" maison":""),gymWidget(k,s,()=>{},date>TODAY),()=>renderSeance(date))});
  return sectionEl("Exercices",{small:true,kids:[g,el("div",{style:"margin-top:12px"},btn)],footer:"La cible monte quand toutes les séries sont au haut de la fourchette."+(light?" Semaine allégée : 60 % de la charge.":"")});
}
function gymWidget(k,s,onAny,preview){
  const {ex,light}=gymPlan(s);const wrap=el("div",{class:"group"});
  ex.forEach(e=>{const t=gymTarget(e,k,light);const reps=t.lo===t.hi?String(t.lo):t.lo+"-"+t.hi;
    const row=el("div",{class:"gym-ex"},el("div",{class:"gx-h"},el("b",{text:e.name}),el("span",{text:nb(t.sets+" × "+reps+" "+e.unit+(t.kg>0?" · "+fmtKg(t.kg)+" kg":""))+(t.up?" ↑":"")})));
    const cur=(logs[k]&&logs[k].gym&&logs[k].gym[e.id])||[];const setsBox=el("div",{class:"gsets"});const inputs=[];
    for(let i=0;i<t.sets;i++){
      const r=el("input",{type:"number",inputmode:"numeric",min:"0",step:"1",placeholder:String(t.hi),"aria-label":e.name+" série "+(i+1)+" "+e.unit,value:cur[i]&&cur[i].r!=null?cur[i].r:""});
      const w=el("input",{type:"number",inputmode:"decimal",min:"0",step:"0.5",placeholder:fmtKg(t.kg).replace(",","."),"aria-label":e.name+" série "+(i+1)+" kg",value:cur[i]&&cur[i].kg!=null?cur[i].kg:""});
      const save=()=>{logs[k]=logs[k]||{title:s.title};logs[k].gym=logs[k].gym||{};const arr=logs[k].gym[e.id]||[];
        arr[i]={r:r.value===""?null:+r.value,kg:w.value===""?(r.value===""?null:t.kg):+String(w.value).replace(",",".")};logs[k].gym[e.id]=arr;
        if(r.value!==""&&!logs[k].done){logs[k].done=true;logs[k].sport=logs[k].sport||"renfo"}saveLogs();onAny()};
      r.onchange=save;w.onchange=save;inputs.push([r,w]);if(preview){r.disabled=true;w.disabled=true}
      setsBox.append(el("label",{class:"gset"},el("span",{text:"S"+(i+1)}),r,el("span",{text:"×"}),w,el("span",{text:"kg"})))}
    if(!preview)setsBox.append(el("button",{type:"button",class:"chip",text:"= visé",onclick:()=>{inputs.forEach(([r,w])=>{if(r.value==="")r.value=t.hi;if(w.value==="")w.value=t.kg;r.dispatchEvent(new Event("change"))})}}));
    row.append(setsBox,el("span",{class:"tip",text:e.tip}));wrap.append(row)});
  return wrap;
}
function repsBox(date,s){
  const k=iso(date);const rec=logs[k];const reps=repsOf(rec);const rt0=repType(s);if(!reps)return null;
  const key=(rec.reps&&rec.reps.length&&rec.repKey)||(rt0&&rt0.key);const rt=key?{key,sec:/ (min|s)$/.test(key)?1:null}:null;
  const st=repStats(reps);const tgt=rt0&&rt0.key===key?targetPaceOf(s):null;
  const card=el("div",{class:"card"},el("div",{class:"card-head",style:"--card-tint:var(--quality)"},ico("bolt"),"Répétitions"+(rt?" · "+st.n+" × "+rt.key:""),el("span",{class:"when",text:rec.reps&&rec.reps.length?"montre":"saisie"})));
  const grid=el("div",{class:"reps-grid"});
  reps.forEach((r,i)=>{const p=st.ps[i];const cls=tgt?(p<=tgt+2?"ok":p<=tgt+8?"mid":"slow"):"";grid.append(el("span",{class:"rep "+cls},el("i",{text:String(i+1)}),el("b",{text:fmtPace(p)}),el("small",{text:(rt&&rt.sec?kmTxt(Math.round(r.d/10)*10):fmtPace(r.t))+(r.hr?" · "+r.hr:"")})))});
  card.append(el("div",{class:"stats"},statEl("Moyenne",fmtPace(st.avg),"/km"),statEl("Meilleure",fmtPace(st.best),"/km"),tgt?statEl("Cible",fmtPace(tgt),"/km"):null),grid);
  if(rt){const prev=qualityHistory().filter(x=>x.key===rt.key&&x.k<k).at(-1);if(prev){const dd=st.avg-prev.st.avg;card.append(el("p",{class:"card-meta",text:nb("Séance "+rt.key+" précédente ("+shortDate(prev.d)+") : "+fmtPace(prev.st.avg)+"/km, soit "+sgn(dd)+".")}))}}
  if(st.n>2&&st.last-st.first>8)card.append(el("p",{class:"card-meta",text:"Tu as ralenti en fin de séance : pars un peu plus prudemment."}));
  return card;
}
function logSection(date,s){
  const k=iso(date);const cur=logs[k]||{};const done=!!cur.done;const sec=el("section",{class:"section"});
  const num=v=>v===""?null:+String(v).replace(",",".");
  const save=patch=>{logs[k]=Object.assign({},logs[k]||{title:s.title},patch);saveLogs()};
  const g=el("div",{class:"group"});
  if(s.run&&!cur.garmin){
    const dur=el("input",{type:"number",inputmode:"numeric",min:"0",step:"1",placeholder:"min",id:"lg-dur-"+k,value:cur.time?Math.round(cur.time/60):""});
    const dist=el("input",{type:"number",inputmode:"decimal",min:"0",step:"0.01",placeholder:"km",id:"lg-dist-"+k,value:cur.dist??""});
    const dp=el("input",{type:"number",inputmode:"numeric",min:"0",step:"10",placeholder:"m",id:"lg-dp-"+k,value:cur.dplus??""});
    dur.onchange=()=>{const m=num(dur.value);save(m?{time:Math.round(m*60),done:true,sport:cur.sport||s.sport}:{time:null});recalc()};
    dist.onchange=()=>{save({dist:num(dist.value),sport:cur.sport||s.sport});recalc()};dp.onchange=()=>save({dplus:num(dp.value)});
    const recalc=()=>{const L=logs[k];if(L&&L.time&&L.dist){L.pace=Math.round(L.time/L.dist);if(L.loadEst){L.load=PRO.loadOf({time:L.time,rpe:L.rpe},s.kind,0)}saveLogs()}};
    g.append(el("label",{class:"cell",for:dur.id},el("span",{class:"cell-body cell-title",text:"Durée (min)"}),dur),el("label",{class:"cell",for:dist.id},el("span",{class:"cell-body cell-title",text:"Distance (km)"}),dist),el("label",{class:"cell",for:dp.id},el("span",{class:"cell-body cell-title",text:"D+ (m)"}),dp));
  }
  if(s.kind==="hard"){const rt=repType(s);if(rt){const cur2=cur.repsM||[];
    const ri=el("input",{type:"text",id:"lg-reps-"+k,placeholder:rt.dist?"1'32 1'30 1'31":"4'05 4'02",value:cur2.length?cur2.map(r=>rt.dist?fmtPace(r.t):fmtPace(r.t/(r.d/1000))).join(" "):""});
    ri.onchange=()=>{const v=parseRepTimes(ri.value).filter(x=>x>0);const reps=v.map(x=>rt.dist?{d:rt.dist,t:x,hr:null}:{d:Math.round(rt.sec/x*1000),t:rt.sec,hr:null});save(Object.assign({repsM:reps},reps.length?{done:true}:{}));renderSeance(date)};
    g.append(el("label",{class:"cell",for:ri.id},el("span",{class:"cell-body cell-title",text:rt.dist?"Temps par "+rt.key:"Allure par rép."}),ri))}}
  if(s.run){const rpe=el("select",{id:"lg-rpe-"+k,class:"menu"});rpe.append(el("option",{value:"",text:"—"}));for(let i=1;i<=10;i++)rpe.append(el("option",{value:String(i),text:String(i)}));rpe.value=cur.rpe?String(cur.rpe):"";
    rpe.onchange=()=>save({rpe:num(rpe.value)});g.append(el("label",{class:"cell",for:rpe.id},el("span",{class:"cell-body cell-title",text:"Ressenti (1-10)"}),rpe))}
  if(g.childNodes.length){sec.append(el("div",{class:"section-header small"},el("h2",{text:"Ma séance"})),g,el("p",{class:"section-footer",text:cur.garmin?"Données de la montre. Ton ressenti (8 à 10 = à fond) sert de référence pour les temps théoriques.":"Facultatif. L'allure se calcule avec la durée et la distance."}))}
  const btn=done?el("button",{type:"button",class:"btn destructive block",text:"Retirer la validation",onclick:()=>{markDone(date,s,false);renderSeance(date)}})
    :el("button",{type:"button",class:"btn primary block"},ico("check"),"Séance faite");
  if(!done)btn.onclick=()=>{markDone(date,s);toast("Séance validée. Bravo.");renderSeance(date)};
  sec.append(el("div",{style:"margin-top:16px"},btn));
  return sec;
}

/* =====================================================================
   PLAN · CALENDRIER
   ===================================================================== */
function renderPlanning(){
  [FIRST,LAST]=PLAN.range(mode);if(selected>LAST)selected=LAST;
  document.getElementById("month").textContent=MONTHS[view.m]+" "+view.y;
  const g=document.getElementById("grid");g.innerHTML="";
  ["L","M","M","J","V","S","D"].forEach(x=>g.append(el("div",{class:"dow",text:x,"aria-hidden":"true"})));
  const first=new Date(Date.UTC(view.y,view.m,1));const off=(first.getUTCDay()+6)%7;const days=new Date(Date.UTC(view.y,view.m+1,0)).getUTCDate();
  for(let i=0;i<off;i++)g.append(el("div",{class:"day out"}));
  for(let d=1;d<=days;d++){
    const date=new Date(Date.UTC(view.y,view.m,d));const k=iso(date);const s=effSession(date);
    const b=el("button",{type:"button",class:"day"},el("span",{class:"n",text:String(d)}));
    const dots=el("span",{class:"dots"});
    if(s){const ki=kindInfo(s);const X=extrasOf(k);const done=isDone(k)||(s.kind==="rest"&&X.length);
      if(done){const c=ico("check");c.style.setProperty("--c",s.kind==="rest"?"var(--accent-fill)":ki.c);dots.append(c)}
      else if(s.kind!=="rest"){const i=el("i");i.style.setProperty("--c",ki.c);dots.append(i)}
      if(X.length&&s.kind!=="rest"){const i=el("i");i.style.setProperty("--c","var(--label-3)");dots.append(i)}
      b.classList.add("site-"+siteFor(date));
      b.setAttribute("aria-label",d+" "+MONTHS[view.m]+" : "+sessTitle(s)+(isDone(k)?", faite":"")+(X.length?", "+X.length+" activité hors plan":""));
      b.onclick=()=>{selected=date;renderPlanning()}}
    else{b.disabled=true}
    b.append(dots);
    if(k===iso(TODAY))b.classList.add("today");if(k===iso(selected))b.classList.add("sel");
    g.append(b);
  }
  {const L=document.getElementById("cal-sites");if(L){L.innerHTML="";const seen=[...new Set([...Array(days)].map((_,i)=>siteFor(new Date(Date.UTC(view.y,view.m,i+1)))))];
    seen.forEach(x=>L.append(el("span",{},el("i",{class:"dot",style:"--c:var("+siteStyle(x).fill+")"}),SITE[x]||x)))}}
  document.getElementById("prev").disabled=!(first>FIRST);
  document.getElementById("next").disabled=!(new Date(Date.UTC(view.y,view.m+1,1))<=LAST);
  document.getElementById("prev").onclick=()=>{view.m--;if(view.m<0){view.m=11;view.y--}renderPlanning()};
  document.getElementById("next").onclick=()=>{view.m++;if(view.m>11){view.m=0;view.y++}renderPlanning()};
  renderCalWeek();renderSelectedDay();
}
function renderCalWeek(){
  const box=document.getElementById("cal-week");if(!box)return;box.innerHTML="";
  const mon=addDays(selected,-((selected.getUTCDay()+6)%7));const L=PLAN.lookup(mon,mode);if(!L)return;const w=L.w;
  const g=el("div",{class:"group"});
  const body=el("div",{class:"d-body"});
  const mk=(m,lab)=>{const sel=el("select",{class:"menu","aria-label":"Jour off "+lab,id:"off-"+lab.replace(/\W/g,"")});DOW_FR.forEach((d,i)=>sel.append(el("option",{value:String(i),text:d})));sel.value=String(restDowFor(iso(m)));
    sel.onchange=()=>{restDays[iso(m)]=+sel.value;store.setJson("restDays",restDays);uploadIcs();renderPlanning()};return el("label",{class:"cell",for:sel.id},el("span",{class:"cell-body cell-title",text:"Jour off "+lab}),sel)};
  const sub=el("div",{class:"group",style:"background:var(--surface-2)"},mk(mon,"cette semaine"),mk(addDays(mon,7),"la semaine suivante"));
  const keep=el("button",{type:"button",class:"btn small tinted",text:"Garder ce jour off toutes les semaines",onclick:()=>{restDays={def:restDowFor(iso(mon))};store.setJson("restDays",restDays);uploadIcs();toast("Jour off enregistré pour toutes les semaines.");renderPlanning()}});
  body.append(sub,keep);
  const d=el("details",{class:"cell-d"},el("summary",{class:"cell has-icon"},el("span",{class:"icon-tile "+siteStyle(siteFor(mon)).tile},ico("calendar")),el("div",{class:"cell-body"},el("span",{class:"cell-title",text:"Semaine "+w[0]+" · "+w[2].replace(/ \(.*\)/,"")}),el("span",{class:"cell-sub num",text:nb(fmtH(PLAN.weekHrs(w))+(siteFor(mon)==="r"?" sur les pieds · ":" de course · ")+fmtInt(w[4])+" m D+ · "+SITE[siteFor(mon)])}))),body);
  g.append(d);box.append(g);
}
function renderSelectedDay(){
  const box=document.getElementById("card");if(!box)return;box.innerHTML="";
  const s=effSession(selected);const k=iso(selected);
  const g=el("div",{class:"group"});
  if(!s)g.append(cellEl({title:"Pas de séance prévue"}));
  else{const ki=kindInfo(s);g.append(cellEl({tile:ki.tile,icon:ki.icon,title:sessTitle(s),sub:nb(sessMeta(s,selected,true)||ki.label),href:s.kind==="rest"?null:"#seance",link:s.kind!=="rest",onclick:s.kind==="rest"?null:e=>{e.preventDefault();openSeance(selected)},value:isDone(k)?el("span",{class:"pill accent"},ico("check"),"Faite"):null}));
    if(s.banners&&s.banners.length)g.append(cellEl({glyph:ico("alert","c-quality"),title:cleanFlag(s.banners[0][1]),wrap:true}));
    extrasOf(k).forEach(([xk,v])=>g.append(cellEl({glyph:ico(v.sport==="trail"?"mountain":"run"),title:v.title||"Activité",sub:nb([v.time?fmtDur(v.time):"",v.dist?fr(v.dist,1)+" km":""].filter(Boolean).join(" · ")+(v.planRun?" · footing de la séance":" · hors plan")),wrap:true})))}
  box.append(sectionEl(dayLong(selected),{small:true,kids:[g]}));
}

/* =====================================================================
   PLAN · BLOCS
   ===================================================================== */
function renderBlocs(){
  const host=document.getElementById("blocks-timeline");if(host)blockTimeline(host);
  const box=document.getElementById("blocks-list");if(!box)return;box.innerHTML="";
  const cur=blockNow();const today=iso(TODAY);
  if(cur){const st=blockStatus(cur);const site=/Tarbes/.test(cur.where)?"t":"p";const left=Math.round((parse(cur.to)-TODAY)/864e5)+1;
    const tot=(parse(cur.to)-parse(cur.from))/864e5+1;const p=Math.max(0,Math.min(100,(TODAY-parse(cur.from))/864e5/tot*100));
    const card=el("article",{class:"card"},el("div",{class:"card-head",style:"--card-tint:var("+(site==="t"?"--tarbes":"--perigueux")+")"},ico("layers"),"Bloc "+cur.n+" · "+SITE[site],el("span",{class:"when num",text:"encore "+left+" j"})),
      el("div",{},el("h2",{class:"t-title2",text:cur.name}),el("p",{class:"card-meta",text:cur.goal})),meterEl(p,site==="t"?"var(--tarbes-fill)":"var(--perigueux-fill)","Avancement du bloc"));
    const g=el("div",{class:"group"});cur.crit.forEach((c,i)=>g.append(critCell(cur,c,st.R[i],st)));
    box.append(card,sectionEl(null,{kids:[g],footer:st.n+" critère"+(st.n>1?"s":"")+" sur "+st.N+" atteints."}));
    if(cur.crit.some(c=>c.type==="climb"))box.append(climbForm(cur))}
  const list=el("div",{class:"group"});
  TBLOCKS.filter(b=>b!==cur).forEach(b=>{const st=blockStatus(b);const site=/Tarbes/.test(b.where)?"t":"p";
    const body=el("div",{class:"d-body"},el("p",{text:b.goal}));const cg=el("div",{class:"group",style:"background:var(--surface-2)"});b.crit.forEach((c,i)=>cg.append(critCell(b,c,st.R[i],st)));body.append(cg);
    if(b.crit.some(c=>c.type==="climb")&&today>=b.from)body.append(climbForm(b));
    const state=st.state==="avenir"?shortDate(parse(b.from))+" → "+shortDate(parse(b.to)):STATE_TXT[st.state];
    list.append(el("details",{class:"cell-d"},el("summary",{class:"cell has-icon"},el("span",{class:"icon-tile "+(st.state==="valide"?"tile-accent":site==="t"?"tile-tarbes":"tile-perigueux")},ico(st.state==="valide"?"check":"layers")),
      el("div",{class:"cell-body"},el("span",{class:"cell-title",text:"Bloc "+b.n+" · "+b.name}),el("span",{class:"cell-sub",text:state+" · "+b.where}))),body))});
  box.append(sectionEl(cur?"Les autres blocs":"Les blocs",{small:true,kids:[list],footer:"Un bloc est validé quand tous ses critères sont atteints, validé de justesse à partir de la moitié. Non validé : on prolonge le point faible dans le bloc suivant."}));
}
function climbForm(b){
  const d=el("input",{type:"date",id:"cl-d-"+b.n,value:iso(TODAY)}),m=el("input",{type:"number",id:"cl-m-"+b.n,inputmode:"numeric",min:"1",max:"180",placeholder:"min"}),sx=el("input",{type:"number",id:"cl-s-"+b.n,inputmode:"numeric",min:"0",max:"59",placeholder:"s"});
  const f=el("form",{class:"group"},el("label",{class:"cell",for:d.id},el("span",{class:"cell-body cell-title",text:"Date"}),d),el("label",{class:"cell",for:m.id},el("span",{class:"cell-body cell-title",text:"Minutes"}),m),el("label",{class:"cell",for:sx.id},el("span",{class:"cell-body cell-title",text:"Secondes"}),sx),el("button",{class:"cell",type:"submit"},el("span",{class:"cell-body cell-title c-accent",text:"Ajouter un passage"})));
  f.onsubmit=e=>{e.preventDefault();const sec=(+m.value||0)*60+(+sx.value||0);if(!sec)return;climbTests.push({d:d.value,sec});saveClimb();toast("Passage enregistré.");renderBlocs()};
  return sectionEl("Côte test",{small:true,kids:[f],footer:"Toujours la même montée de 15-20 min, au chrono, à fond mais régulier."});
}
function blockTimeline(host){
  host.innerHTML="";
  const W=Math.max(300,Math.round(host.clientWidth||340)),H=78,ml=2,mr=2,y=26,bh=14;const today=iso(TODAY);
  const t0=parse(TBLOCKS[0].from).getTime(),t1=parse(TBLOCKS.at(-1).to).getTime()+864e5;
  const X=d=>ml+(parse(d).getTime()-t0)/(t1-t0)*(W-ml-mr);
  const svg=sv("svg",{viewBox:`0 0 ${W} ${H}`,role:"img","aria-label":"Frise des 7 blocs jusqu'à Corte",class:"frise"});
  TBLOCKS.forEach(b=>{const st=blockStatus(b).state;const site=/Tarbes/.test(b.where)?"t":"p";const x0=X(b.from),x1=X(PRO.shift(b.to,1));
    const r=sv("rect",{x:x0+1,y,width:Math.max(2,x1-x0-2),height:bh,rx:4});r.style.fill=st==="valide"||st==="justesse"||st==="rate"?"var(--label-4)":site==="t"?"var(--tarbes-fill)":"var(--perigueux-fill)";
    r.style.opacity=st==="avenir"?".3":"1";const ti=sv("title");ti.textContent="Bloc "+b.n+" · "+b.name+" · "+STATE_TXT[st];r.append(ti);svg.append(r);
    if(x1-x0>18){const t=sv("text",{x:(x0+x1)/2,y:y+bh-3.5,"text-anchor":"middle",class:"fr-n"});t.style.fill=st==="avenir"?"var(--label-2)":"#fff";t.textContent=String(b.n);svg.append(t)}});
  MILESTONES.forEach(([d])=>{const x=X(d);const f=sv("path",{d:`M${x} ${y-2}V${y-14}h7l-2 3 2 3h-7`,fill:"none","stroke-width":1.5,"stroke-linejoin":"round"});f.style.stroke="var(--race-fill)";svg.append(f)});
  for(let d=new Date(Date.UTC(2026,11,1));d.getTime()<t1;d=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1))){const x=X(iso(d));if(x<ml+10||x>W-12)continue;const t=sv("text",{x,y:y+bh+15,"text-anchor":"middle",class:"fr-m"});t.textContent=MABR[d.getUTCMonth()].replace(".","");svg.append(t)}
  const tx=X(today);if(tx>=ml&&tx<=W-mr){const l=sv("line",{x1:tx,x2:tx,y1:y-6,y2:y+bh+4,"stroke-width":2});l.style.stroke="var(--label)";svg.append(l)}
  host.append(svg);
  const nxt=MILESTONES.find(m=>m[0]>=today);
  host.append(el("div",{class:"legend-inline",style:"margin-top:8px"},el("span",{},el("i",{class:"dot",style:"--c:var(--perigueux-fill)"}),"Périgueux · volume"),el("span",{},el("i",{class:"dot",style:"--c:var(--tarbes-fill)"}),"Tarbes · montagne"),el("span",{},el("i",{class:"dot",style:"--c:var(--race-fill)"}),"Courses")));
  if(nxt)host.append(el("p",{class:"card-meta",style:"margin-top:4px",text:"Prochain jalon : "+nxt[1]+" dans "+daysTo(nxt[0])+" j"}));
}

/* =====================================================================
   COURSES
   ===================================================================== */
function renderMesCourses(){
  const box=document.getElementById("mc-list");if(!box)return;box.innerHTML="";
  const races=allRaceInfos();const obj=races.find(r=>r.date===PLAN.OBJ_DATE);
  if(obj){const g=goalFor(obj.date);const card=el("article",{class:"card hero"},el("div",{class:"obj-top"},el("div",{},el("div",{class:"card-head",style:"--card-tint:var(--race)"},ico("flag"),"Objectif A"),el("h2",{class:"t-title2",text:"RT100K · Corte"})),el("div",{class:"countdown"},el("b",{text:jx(daysTo(obj.date))})),
      el("p",{class:"card-meta obj-meta num",text:nb(dayShort(parse(obj.date))+" "+obj.date.slice(0,4)+" · "+fr(obj.dist,0)+" km · "+fmtInt(obj.dplus)+" m D+ · départ à 2 h")})));
    if(g)card.append(el("div",{class:"stats"},statEl("Objectif A",PREDICT.fmt(g.a)),statEl("Objectif B",PREDICT.fmt(g.b))));
    card.append(el("div",{class:"btn-row"},el("button",{type:"button",class:"btn tinted small",text:"Fiche",onclick:()=>openCourse(obj.date)}),el("a",{class:"btn tinted small",href:"#strategie",text:"Stratégie",onclick:()=>{stratRace=obj.date;store.set("stratRace",obj.date)}}),el("a",{class:"btn tinted small",href:"#calcul",text:"Nutrition",onclick:()=>presetFromRace(obj.date)})));
    box.append(card)}
  const cps=races.filter(r=>r.date!==PLAN.OBJ_DATE&&GOALS[r.date]),others=races.filter(r=>r.date!==PLAN.OBJ_DATE&&!GOALS[r.date]);
  const grp=list=>{const g=el("div",{class:"group"});list.forEach(r=>g.append(raceCell(r)));return g};
  if(cps.length)box.append(sectionEl("Checkpoints",{small:true,kids:[grp(cps)]}));
  if(others.length)box.append(sectionEl("Autres courses",{small:true,kids:[grp(others)],footer:"A : objectif majeur · B : course importante · C : course d'entraînement."}));
  initAddRace();
}
function raceCell(r){
  const d=parse(r.date);const past=d<TODAY;const n=daysTo(r.date);
  const tile=el("span",{class:"date-tile"},el("small",{text:MABR[d.getUTCMonth()].replace(".","")}),el("b",{text:String(d.getUTCDate())}));
  const c=el("a",{class:"cell link"+(r.hidden?" race-off":""),href:"#course",onclick:e=>{e.preventDefault();openCourse(r.date)}},tile,el("div",{class:"cell-body"},el("span",{class:"cell-title wrap",text:shortRace(r.name)}),
    el("span",{class:"cell-sub num",text:nb((r.dist?fr(r.dist,r.dist%1?1:0)+" km · "+fmtInt(r.dplus||0)+" m D+":"distance à compléter")+(past?(raceResults[r.date]?" · "+PREDICT.fmt(raceResults[r.date].sec):" · courue"):" · "+jx(n))+(r.hidden?" · retirée":"")+({jalon:" · jalon",ctrl:" · contrôlée"}[(RACES.find(x=>x[0]===r.date)||[])[7]]||""))})),
    el("span",{class:"pill "+((r.prio||"C")==="C"?"neutral":"race"),text:r.prio||"C"}));
  return c;
}
/* Mode du RT100K (jalon du Hautacam) : affichage et choix manuel */
function modeSection(){
  const m=rtMode();const man=(raceEdits[PLAN.OBJ_DATE]||{}).mode;
  const seg=el("div",{class:"seg",role:"radiogroup","aria-label":"Mode du RT100K"});
  [["","Auto"],["perf","Performance"],["finish","Finish solide"]].forEach(([k,t])=>seg.append(el("button",{type:"button",role:"radio","aria-pressed":String((man||"")===k),"aria-checked":String((man||"")===k),text:t,onclick:()=>{
    raceEdits[PLAN.OBJ_DATE]=Object.assign({},raceEdits[PLAN.OBJ_DATE]);if(k)raceEdits[PLAN.OBJ_DATE].mode=k;else delete raceEdits[PLAN.OBJ_DATE].mode;saveRaces();uploadIcs();show()}})));
  const g=el("div",{class:"group"});
  ["perf","finish"].forEach(k=>{const M=RT_MODES[k];g.append(cellEl({glyph:ico(m===k?"check-circle":"circle",m===k?"ok":"no"),title:M.label+" · "+M.goals,sub:M.allure+" Nutrition : "+M.nutri,wrap:true}))});
  return sectionEl("Mode de course",{small:true,kids:[m?bannerEl("good",RT_MODES[m].label+(man?" (choisi par toi)":" (décidé au Hautacam)"),RT_MODES[m].card):bannerEl("info","Pas encore décidé",RT_MODE_PENDING),el("div",{style:"margin:12px 0"},seg),g],footer:"Auto : performance si Hautacam ≤ 7 h 30 sans douleur ≥ 2/3 dans les 2 semaines d'avant, sinon finish solide. Tu peux changer de mode."});
}
/* Fiche course (page poussée) */
function renderCourse(date){
  const host=document.getElementById("course-body");if(!host)return;host.innerHTML="";
  const r=allRaceInfos().find(x=>x.date===date);if(!r){host.append(el("div",{class:"card"},el("p",{text:"Course introuvable."})));return}
  const past=parse(r.date)<TODAY;const b=bestTen();const p=b&&r.dist?PREDICT.timeFor(b.t10,r.dist,r.dplus||0,r.terrain||"roulant"):null;const g0=goalFor(r.date);const res=raceResults[r.date];
  host.append(el("div",{class:"pills"},el("span",{class:"pill "+((r.prio||"C")==="C"?"neutral":"race"),text:"Priorité "+(r.prio||"C")}),el("span",{class:"pill neutral",text:PREDICT.TERRAINS[r.terrain||"roulant"].name}),past?el("span",{class:"pill neutral",text:"Courue"}):el("span",{class:"pill race",text:jx(daysTo(r.date))}),r.hidden?el("span",{class:"pill neutral",text:"Retirée du plan"}):null));
  const card=el("div",{class:"card"},el("div",{class:"stats stats3"},statEl("Distance",r.dist?fr(r.dist,r.dist%1?1:0):"—","km"),statEl("Dénivelé",fmtInt(r.dplus||0),"m"),
    res?statEl("Réalisé",PREDICT.fmt(res.sec)):p?statEl("Théorique",PREDICT.fmt(p.sec)):null));
  if(p&&!res)card.append(el("p",{class:"card-meta",text:nb("Fourchette "+PREDICT.fmt(p.lo)+" à "+PREDICT.fmt(p.hi)+", d'après tes références sur route.")}));
  if(res)card.append(el("p",{class:"card-meta",text:nb([res.score?"Score UTMB "+res.score:"",res.rank||"",p?(res.sec>p.sec?"+":"")+Math.round((res.sec/p.sec-1)*100)+" % vs théorique":"",res.gi&&res.gi!=="Aucun souci"?res.gi:""].filter(Boolean).join(" · "))}));
  host.append(card);
  if(g0&&!r.hidden){const g=el("div",{class:"group"});
    if(!g0.ctrl)g.append(cellEl({glyph:ico("flag","c-race"),title:"Objectif A",value:PREDICT.fmt(g0.a)}));
    g.append(cellEl({glyph:ico("flag","c-race"),title:g0.ctrl?"Objectif (en contrôle)":"Objectif B",value:PREDICT.fmt(g0.b)}));
    if(g0.c)g.append(cellEl({glyph:ico("flag","c-race"),title:"Objectif C",value:String(g0.c)}));
    if(g0.idx)g.append(cellEl({glyph:ico("chart"),title:"UTMB Index visé",value:g0.idx[0]+"-"+g0.idx[1]+" ("+g0.cat+")"}));
    host.append(sectionEl("Objectifs",{small:true,kids:[g],footer:g0.ctrl?"Course en contrôle : seul l'objectif B compte, l'effort réel est pour le Hautacam.":g0.jalon?"Jalon de décision : ton temps ici fixe le mode du RT100K.":g0.from&&Math.abs(g0.f-1)>0.005?"Recalés sur ton résultat du "+shortDate(parse(g0.from))+".":null}))}
  if(r.date===PLAN.OBJ_DATE)host.append(modeSection());
  {const rr=RACES.find(x=>x[0]===r.date);if(rr&&rr[7]==="ctrl")host.append(bannerEl("info","Sortie contrôlée","Pas de chrono : sous 170 bpm, marche dans les raidards, finis en réserve."))}
  if(!past&&!r.hidden&&r.dist){const tp=taperFor(r);if(tp&&!tp.far)host.append(bannerEl(tp.ok?"good":"info","Fraîcheur prévue le jour J : "+(tp.tsb>=0?"+":"")+Math.round(tp.tsb),"Cible +"+tp.tg.lo+" à +"+tp.tg.hi+". "+(tp.advice||"")))}
  const act=el("div",{class:"group"});
  if(r.dist&&!r.hidden&&!past)act.append(cellEl({glyph:ico("flag"),title:"Stratégie de course",href:"#strategie",onclick:()=>{stratRace=r.date;store.set("stratRace",r.date)}}),cellEl({glyph:ico("fork"),title:"Plan de nutrition",href:"#calcul",onclick:()=>presetFromRace(r.date)}));
  if(!past)act.append(cellEl({glyph:ico("check-circle"),title:"Routine du jour J",href:"#routine"}));
  if(r.url&&!past&&!r.hidden){const c=cellEl({glyph:ico("link"),title:r.urlLabel||"Site officiel",href:r.url});c.target="_blank";c.rel="noopener";act.append(c)}
  if(act.childNodes.length)host.append(sectionEl("Préparer",{small:true,kids:[act]}));
  host.append(el("p",{class:"section-footer",text:r.name}));
  const edit=el("div",{class:"stack"});
  const btns=el("div",{class:"stack"});
  if(past&&r.dist&&!r.hidden)btns.append(el("button",{type:"button",class:"btn primary block",text:res?"Modifier le bilan":"Faire le bilan",onclick:()=>{bilanForm(r,edit,()=>renderCourse(date))}}));
  btns.append(el("button",{type:"button",class:"btn block",text:"Modifier la course",onclick:()=>editRace(r,edit,()=>renderCourse(date))}));
  if(r.user)btns.append(el("button",{type:"button",class:"btn destructive block",text:"Supprimer la course",onclick:()=>{if(!confirm("Supprimer cette course ?"))return;userRaces=userRaces.filter(x=>x.id!==r.id);saveRaces();goBack()}}));
  else btns.append(el("button",{type:"button",class:"btn block "+(r.hidden?"tinted":"destructive"),text:r.hidden?"Remettre dans le plan":"Je ne la fais pas",onclick:()=>{raceEdits[r.date]=Object.assign({},raceEdits[r.date],{hidden:!r.hidden});saveRaces();uploadIcs();renderCourse(date)}}));
  host.append(edit,btns);
}
function raceForm(r,onSave,onCancel){
  const f=el("form",{class:"form-grid"});const id=(r&&r.id)||("u"+Date.now().toString(36));
  const nm=el("input",{type:"text",id:"rf-name-"+id,required:"required",value:r?r.name:"",placeholder:"Nom de la course"});
  const dt=el("input",{type:"date",id:"rf-date-"+id,required:"required",value:r?r.date:iso(addDays(TODAY,30))});
  const di=el("input",{type:"number",id:"rf-dist-"+id,inputmode:"decimal",step:"0.1",min:"1",required:"required",value:r&&r.dist?r.dist:""});
  const dp=el("input",{type:"number",id:"rf-dplus-"+id,inputmode:"numeric",step:"10",min:"0",value:r?(r.dplus||0):0});
  const te=terrainSel("rf-ter-"+id,r?r.terrain:"roulant");
  const pr=el("select",{id:"rf-prio-"+id},el("option",{value:"A",text:"A : objectif majeur"}),el("option",{value:"B",text:"B : course importante"}),el("option",{value:"C",text:"C : course d'entraînement"}));pr.value=(r&&r.prio)||"C";
  if(r&&!r.user){nm.disabled=true;dt.disabled=true}
  f.append(el("label",{for:nm.id},"Nom",nm),el("label",{for:dt.id},"Date",dt),el("label",{for:di.id},"Distance (km)",di),el("label",{for:dp.id},"D+ (m)",dp),el("label",{for:te.id},"Terrain",te),el("label",{for:pr.id},"Priorité",pr),
    el("div",{class:"btn-row"},el("button",{class:"btn primary",type:"submit",text:r?"Enregistrer":"Ajouter la course"}),onCancel?el("button",{class:"btn",type:"button",text:"Annuler",onclick:onCancel}):null));
  f.onsubmit=e=>{e.preventDefault();onSave({id,name:nm.value.trim(),date:dt.value,dist:+di.value,dplus:+dp.value||0,terrain:te.value,prio:pr.value})};
  return f;
}
function editRace(r,host,done){done=done||renderMesCourses;host.innerHTML="";host.append(el("div",{class:"card"},raceForm(r,v=>{if(r.user){userRaces=userRaces.map(x=>x.id===r.id?v:x)}else{raceEdits[r.date]=Object.assign({},raceEdits[r.date],{dist:v.dist,dplus:v.dplus,terrain:v.terrain,prio:v.prio,est:false})}saveRaces();uploadIcs();if(r.user&&v.date!==r.date&&curView==="course")courseDate=v.date;done()},()=>done())));host.scrollIntoView({behavior:"smooth",block:"start"})}
function initAddRace(){
  const box=document.getElementById("mc-add");if(!box)return;box.innerHTML="";
  box.append(raceForm(null,v=>{userRaces.push(v);saveRaces();renderMesCourses();document.getElementById("mc-msg").textContent=v.name+" ajoutée : elle apparaît dans le plan."}));
}
function bilanForm(r,host,done){done=done||renderMesCourses;
  const res=raceResults[r.date]||{};const sec=res.sec||0;const f=el("form",{class:"form-grid"});
  const H=el("input",{type:"number",id:"bh-"+r.date,min:"0",value:sec?Math.floor(sec/3600):""}),M=el("input",{type:"number",id:"bm-"+r.date,min:"0",max:"59",value:sec?Math.floor(sec%3600/60):""}),Sx=el("input",{type:"number",id:"bs-"+r.date,min:"0",max:"59",value:sec?sec%60:""});
  const rank=el("input",{type:"text",id:"br-"+r.date,placeholder:"152/890",value:res.rank||""}),score=el("input",{type:"number",id:"bu-"+r.date,min:"0",max:"1000",placeholder:"612",value:res.score||""});
  const rpe=el("select",{id:"be-"+r.date});for(let i=1;i<=10;i++)rpe.append(el("option",{value:String(i),text:String(i)}));rpe.value=String(res.rpe||8);
  const gi=el("select",{id:"bg-"+r.date},...["Aucun souci","Petite gêne","Gros problème digestif"].map(t=>el("option",{value:t,text:t})));gi.value=res.gi||"Aucun souci";
  const notes=el("textarea",{id:"bn-"+r.date,rows:"3",placeholder:"Ce qui a marché, ce qu'il faut changer"});notes.value=res.notes||"";
  f.append(el("div",{class:"field-row"},el("label",{for:H.id},"Heures",H),el("label",{for:M.id},"Minutes",M),el("label",{for:Sx.id},"Secondes",Sx)),el("label",{for:rank.id},"Classement",rank),el("label",{for:score.id},"Score UTMB",score),el("label",{for:rpe.id},"Effort (1-10)",rpe),el("label",{for:gi.id},"Estomac",gi),el("label",{for:notes.id},"Notes",notes),
    el("div",{class:"btn-row"},el("button",{class:"btn primary",type:"submit",text:"Enregistrer le bilan"}),el("button",{class:"btn",type:"button",text:"Annuler",onclick:()=>done()})));
  f.onsubmit=e=>{e.preventDefault();const s=(+H.value||0)*3600+(+M.value||0)*60+(+Sx.value||0);if(!s)return;
    raceResults[r.date]={sec:s,rank:rank.value.trim(),score:+score.value||null,rpe:+rpe.value,gi:gi.value,notes:notes.value.trim()};saveResults();
    const sport=r.terrain==="route"?"route":"trail";const target=logs[r.date]&&logs[r.date].done?r.date:r.date+"~race";
    logs[target]=Object.assign({},logs[target],{done:true,race:true,sport,dist:r.dist,dplus:r.dplus||0,time:s,pace:Math.round(s/r.dist),rpe:+rpe.value,title:"Course : "+r.name,free:target.includes("~")});
    saveLogs();done()};
  host.innerHTML="";host.append(el("div",{class:"card"},f));host.scrollIntoView({behavior:"smooth",block:"start"});
}
function renderChecklist(){
  const box=document.getElementById("checklist");if(!box)return;box.innerHTML="";const st=store.json("check",{})||{};
  CHECK.forEach(([t,k],i)=>{const id="chk-"+i;const inp=el("input",{type:"checkbox",id,class:"tick"});inp.checked=!!st[i];inp.onchange=()=>{st[i]=inp.checked;store.setJson("check",st)};
    box.append(el("label",{class:"cell has-glyph check-cell",for:id},inp,el("div",{class:"cell-body"},el("span",{class:"cell-title wrap",text:t})),k!=="toutes"?el("span",{class:"pill race",text:k}):null))});
  const rs=document.getElementById("check-reset");if(rs)rs.onclick=()=>{store.setJson("check",{});renderChecklist()};
}

/* ---------- Nutrition (mêmes calculs : NUTRI.compute) ---------- */
function stepperCell(label,val,txt,dec,inc,id){
  const c=el("div",{class:"cell"},el("span",{class:"cell-body cell-title",text:label}));
  const b1=el("button",{type:"button",class:"step","aria-label":"Moins : "+label,text:"−",onclick:dec}),b2=el("button",{type:"button",class:"step","aria-label":"Plus : "+label,text:"+",onclick:inc});
  c.append(el("span",{class:"cell-value num",id,text:txt}),el("span",{class:"stepper"},b1,b2));return c;
}
function menuCell(label,obj,cur,onSet,id){const sel=el("select",{class:"menu",id});Object.entries(obj).forEach(([v,t])=>sel.append(el("option",{value:v,text:t})));sel.value=cur;sel.onchange=()=>onSet(sel.value);
  return el("label",{class:"cell",for:id},el("span",{class:"cell-body cell-title",text:label}),sel)}
const saveNI=()=>{store.setJson("nutri",NI);renderCalc()};
function renderCalc(){
  const f=document.getElementById("calc-form");if(!f)return;f.innerHTML="";
  const chips=el("div",{class:"chip-row"});
  const nx=stratRaces()[0];if(nx)chips.append(el("button",{type:"button",class:"chip strong",text:shortRace(nx.name),onclick:()=>{presetFromRace(nx.date);renderCalc()}}));
  PRESETS.forEach(([n,pr])=>chips.append(el("button",{type:"button",class:"chip",text:n,onclick:()=>{Object.assign(NI,pr,{unit:defaultUnit(pr.sport)});saveNI()}})));
  f.append(sectionEl("Charger un exemple",{small:true,kids:[chips]}));
  const sw=NI.sport==="natation";const g=el("div",{class:"group"});
  g.append(menuCell("Sport",NUTRI.SPORTS,NI.sport,v=>{NI.sport=v;NI.unit=defaultUnit(v);if(v==="natation"&&NI.dist>10)NI.dist=2;saveNI()},"c-sport"));
  const dStep=sw?0.1:NI.dist<15?0.5:1;
  g.append(stepperCell("Distance",NI.dist,sw?Math.round(NI.dist*1000)+" m":fr(NI.dist,NI.dist%1?1:0)+" km",()=>{NI.dist=Math.max(dStep,Math.round((NI.dist-dStep)*10)/10);saveNI()},()=>{NI.dist=Math.round((NI.dist+dStep)*10)/10;saveNI()},"c-dist"));
  if(!sw)g.append(stepperCell("Dénivelé positif",NI.dplus,fmtInt(NI.dplus||0)+" m",()=>{NI.dplus=Math.max(0,(+NI.dplus||0)-100);saveNI()},()=>{NI.dplus=(+NI.dplus||0)+100;saveNI()},"c-dplus"));
  /* vitesse : allure (min/km), km/h (vélo) ou min/100 m (natation) — même stockage (NI.pace = s/km) */
  const unit=sw?"min100":NI.sport==="velo"?"kmh":"minkm";NI.unit=unit;
  const kmh=3600/NI.pace;
  const spTxt=unit==="kmh"?fr(kmh,1)+" km/h":unit==="min100"?fmtPace(NI.pace/10)+" /100 m":fmtPace(NI.pace)+" /km";
  const stepS=unit==="kmh"?null:unit==="min100"?50:10;
  g.append(stepperCell(NI.sport==="trail"?"Allure moyenne réelle":unit==="kmh"?"Vitesse moyenne":"Allure moyenne",NI.pace,spTxt,
    ()=>{if(unit==="kmh")NI.pace=3600/(kmh+1);else NI.pace=Math.max(120,NI.pace-stepS);saveNI()},()=>{if(unit==="kmh")NI.pace=3600/Math.max(5,kmh-1);else NI.pace=NI.pace+stepS;saveNI()},"c-pace"));
  f.append(sectionEl("Ton effort",{small:true,kids:[g],footer:NI.sport==="trail"?"Allure moyenne montées comprises : "+fr(kmh,1)+" km/h.":null}));
  const g2=el("div",{class:"group"});
  g2.append(menuCell("Effort prévu",{facile:"Facile (Z1-Z2)",endurance:"Endurance (Z2)",tempo:"Soutenu (Z3)",competition:"Compétition"},NI.effort,v=>{NI.effort=v;saveNI()},"c-effort"),menuCell("Météo",NUTRI.TEMPS,NI.temp,v=>{NI.temp=v;saveNI()},"c-temp"));
  const ctx=el("div",{class:"cell"},el("span",{class:"cell-body cell-title",text:"Contexte"}),el("div",{class:"seg seg-inline",role:"radiogroup","aria-label":"Contexte"},...[["entrainement","Entraînement"],["course","Course"]].map(([v,t])=>el("button",{type:"button","aria-pressed":String(NI.context===v),text:t,onclick:()=>{NI.context=v;saveNI()}}))));
  const gut=el("input",{type:"checkbox",class:"switch",id:"c-gut"});gut.checked=NI.gut==="entraine";gut.onchange=()=>{NI.gut=gut.checked?"entraine":"debutant";saveNI()};
  g2.append(ctx,el("label",{class:"cell",for:"c-gut"},el("span",{class:"cell-body cell-title",text:"Estomac entraîné à manger en courant"}),gut));
  const wv=NI.weight||latestWeight();const wIn=el("input",{type:"number",inputmode:"decimal",step:"0.1",min:"30",id:"c-weight",value:wv});wIn.onchange=()=>{NI.weight=+wIn.value||null;saveNI()};
  const sIn=el("input",{type:"number",inputmode:"decimal",step:"0.1",min:"0",placeholder:"inconnue",id:"c-sweat",value:NI.sweat});sIn.onchange=()=>{NI.sweat=sIn.value;saveNI()};
  g2.append(el("label",{class:"cell",for:"c-weight"},el("span",{class:"cell-body cell-title",text:"Poids (kg)"}),wIn),el("label",{class:"cell",for:"c-sweat"},el("span",{class:"cell-body cell-title",text:"Sudation (L/h)"}),sIn));
  f.append(sectionEl("Conditions",{small:true,kids:[g2],footer:"Sudation : pèse-toi avant et après 1 h de course sans boire ; 1 kg perdu ≈ 1 L/h."}));
  renderCalcResult();
}
function renderCalcResult(){
  const out=document.getElementById("calc-out");if(!out)return;out.innerHTML="";
  const kmh=3600/NI.pace;
  if(!(NI.dist>0)||!(kmh>0)){out.append(bannerEl("info",null,"Indique une distance et une vitesse."));return}
  const r=NUTRI.compute({sport:NI.sport,dist:NI.dist,dplus:NI.sport==="natation"?0:(+NI.dplus||0),speedKmh:kmh,effort:NI.effort,temp:NI.temp,context:NI.context,gut:NI.gut,weight:NI.weight||latestWeight(),sweat:+NI.sweat||0});
  const hero=el("article",{class:"card hero"},el("div",{class:"card-head",style:"--card-tint:var(--quality)"},ico("fork"),"Pendant l'effort",el("span",{class:"when num",text:r.durTxt.replace(":"," h ")})));
  hero.append(el("div",{class:"big-num"},el("b",{class:"num",text:r.carb.target?String(r.carb.target):"0"}),el("span",{text:r.carb.target?"g de glucides par heure":"rien à manger pendant"})));
  hero.append(el("div",{class:"stats stats3"},statEl("Eau",r.fluid.needed?r.fluid.lo+"-"+r.fluid.hi:"—",r.fluid.needed?"ml/h":""),statEl("Sodium",r.sodium.needed?r.sodium.lo+"-"+r.sodium.hi:"—",r.sodium.needed?"mg/h":""),statEl("Dépense",fmtInt(r.kcal),"kcal")));
  hero.append(el("p",{class:"card-meta",text:nb(r.why)}));
  out.append(hero);
  const t=el("div",{class:"group"});
  if(r.carb.target)t.append(cellEl({tile:"tile-quality",icon:"fork",title:"Glucides : "+r.carb.lo+"-"+r.carb.hi+" g/h",sub:"1re prise à "+NUTRI.hm(r.carb.start)+", puis toutes les "+(NI.sport==="natation"?30:20)+" min",wrap:true}));
  else t.append(cellEl({tile:"tile-quality",icon:"fork",title:"Glucides : pas nécessaires",sub:r.carb.tier==="rinse"?"Option : rinçage de bouche":"Le repas d'avant suffit",wrap:true}));
  t.append(cellEl({tile:"tile-endurance",icon:"drop",title:r.fluid.needed?"Eau : "+r.fluid.lo+"-"+r.fluid.hi+" ml/h":"Eau : bois avant et après",sub:r.fluid.needed?"Petites gorgées régulières, selon ta soif":null,wrap:true}));
  t.append(cellEl({tile:"tile-rest",icon:"drop",title:r.sodium.needed?"Sodium : "+r.sodium.lo+"-"+r.sodium.hi+" mg/h":"Sodium : pas nécessaire",sub:r.sodium.needed?"500-700 mg par litre bu (pastilles ou boisson salée)":null,wrap:true}));
  if(r.protein)t.append(cellEl({tile:"tile-gym",icon:"fork",title:"Protéines : "+r.protein.lo+"-"+r.protein.hi+" g/h",sub:"Au ravito : fromage, jambon, boisson de récup",wrap:true}));
  out.append(sectionEl("Les cibles",{small:true,kids:[t],footer:r.carb.target?nb("Ces "+r.carb.target+" g/h apportent ~"+r.intakeKcalH+" kcal/h, soit "+r.coverPct+" % de ta dépense : on ne compense jamais tout, on retarde l'épuisement des réserves."+(r.kmEffort&&NI.sport==="trail"?" "+fr(r.kmEffort)+" km-effort.":"")):null}));
  if(r.schedule.length){
    const byH={};r.schedule.forEach(x=>{const h=Math.floor(x.t/60);(byH[h]=byH[h]||[]).push(x)});
    const plan=el("div",{class:"stack"});
    Object.keys(byH).forEach(h=>{const g=el("div",{class:"group"});byH[h].forEach(x=>g.append(cellEl({lead:el("span",{class:"clock num",text:x.clock}),title:[x.drink?x.drink+" ml de boisson":"",x.food.join(" ")].filter(Boolean).join(" + "),wrap:true})));
      plan.append(sectionEl("Heure "+(+h+1),{small:true,kids:[g]}))});
    out.append(sectionEl("Quand manger et boire",{kids:[plan],footer:r.where?"Moment idéal pour une prise : "+r.where+". Boisson dosée à "+r.drinkConc+" g/L.":null}));
    const sh=r.shopping,L=el("div",{class:"group"});
    if(sh.drinkLiters)L.append(cellEl({glyph:ico("drop"),title:"Boisson d'effort",value:fr(sh.drinkLiters)+" L"}));
    if(sh.gel)L.append(cellEl({glyph:ico("bolt"),title:"Gels",value:String(sh.gel)}));
    if(sh.pate)L.append(cellEl({glyph:ico("fork"),title:"Pâtes de fruits ou ½ barres",value:String(sh.pate)}));
    if(sh.sale)L.append(cellEl({glyph:ico("fork"),title:"Portions de salé",value:String(sh.sale)}));
    if(sh.cafeine)L.append(cellEl({glyph:ico("bolt"),title:"Gels caféinés",value:String(sh.cafeine)}));
    if(L.childNodes.length)out.append(sectionEl("À prévoir",{small:true,kids:[L],footer:"Prends 1 ou 2 gels de secours en plus."+(sh.powder?" Poudre : ~"+sh.powder+" g.":"")}));
  }
  const lst=(title,rows,foot)=>{const g=el("div",{class:"group"});rows.forEach(x=>g.append(cellEl({title:x[1],sub:x[0],wrap:true})));out.append(sectionEl(title,{small:true,kids:[g],footer:foot}))};
  lst("Avant",r.pre.map(x=>[x.when,x.what]));
  if(r.caffeine.length)lst("Caféine (facultatif)",r.caffeine.map(x=>[x.when,x.dose]),"À tester à l'entraînement d'abord, 400 mg au plus sur la journée.");
  lst("Après",r.post.map(x=>[x.when,x.what]));
  if(r.notes.length){const ul=el("ul");r.notes.forEach(n=>ul.append(el("li",{text:n})));out.append(sectionEl("Conseils du coach",{small:true,kids:[el("div",{class:"card reading t-subhead"},ul)]}))}
  out.append(el("p",{class:"section-footer",text:"Estimations à ±10-15 % (0,95 kcal/kg/km sur le plat, +10 % en trail, +0,6 kcal/kg par 100 m de D+), pas des valeurs médicales."}));
}
/* ---------- Stratégie de course (mêmes calculs : PREDICT, STRAT, taperFor) ---------- */
function renderStrategy(){
  const box=document.getElementById("st-body");if(!box)return;box.innerHTML="";
  const sel=document.getElementById("st-race");sel.innerHTML="";const races=stratRaces();
  if(!races.length){box.append(bannerEl("info",null,"Aucune course à venir avec une distance. Ajoute-en une dans Mes courses."));return}
  races.forEach(r=>sel.append(el("option",{value:r.date,text:shortRace(r.name)+" · "+shortDate(parse(r.date))})));
  if(!races.some(r=>r.date===stratRace))stratRace=races[0].date;sel.value=stratRace;sel.onchange=()=>{stratRace=sel.value;store.set("stratRace",stratRace);renderStrategy()};
  const ri=raceInfo(stratRace);const pr=predictRace(ri);const ke=ri.dist+(ri.dplus||0)/100;const kind=raceKind(ri);const S=STRAT[kind];const road=kind.startsWith("route");
  const hero=el("article",{class:"card hero"},el("div",{class:"card-head",style:"--card-tint:var(--race)"},ico("flag"),shortRace(ri.name),el("span",{class:"when",text:jx(daysTo(ri.date))})),
    el("p",{class:"card-meta num",text:nb(fr(ri.dist,1)+" km · "+fmtInt(ri.dplus||0)+" m D+ · "+fr(ke)+" km-effort · "+PREDICT.TERRAINS[ri.terrain||"roulant"].name)}));
  if(pr){hero.append(el("div",{class:"stats stats3"},...[["A",pr.lo,"jour parfait"],["B",pr.sec,"réaliste"],["C",pr.hi,"finir"]].map(([k,t,l])=>el("div",{class:"stat"+(k==="B"?" stat-main":"")},el("span",{text:"Objectif "+k}),el("b",{class:"num",text:road?PREDICT.fmtLong(t):PREDICT.fmt(t)}),el("span",{text:l+" · "+fr(ri.dist/(t/3600),1)+" km/h"})))));
    hero.append(el("p",{class:"card-meta",text:"Tu pars sur B. Tu ne vises A qu'après la moitié, si tout va bien. C est ta limite pour finir sans te blesser."}))}
  else hero.append(el("p",{class:"card-meta",text:"Ajoute une référence sur route (séance à fond avec distance) pour obtenir des objectifs de temps."}));
  box.append(hero);
  if(ri.date===PLAN.OBJ_DATE){const m=rtMode();box.append(bannerEl(m?"good":"info",m?"Mode "+RT_MODES[m].label.toLowerCase():"Mode à décider au Hautacam",m?RT_MODES[m].goals+". "+RT_MODES[m].allure:RT_MODE_PENDING))}
  {const tp=taperFor(ri);if(tp&&!tp.far)box.append(bannerEl(tp.ok?"good":"warn","Fraîcheur prévue le jour J : "+(tp.tsb>=0?"+":"")+Math.round(tp.tsb),"Cible +"+tp.tg.lo+" à +"+tp.tg.hi+" (course "+(ri.prio||"C")+"). "+tp.advice));
    else if(tp&&tp.far)box.append(el("p",{class:"section-footer",text:"Fraîcheur : l'estimation sera fiable à moins de 8 semaines de la course. Cible +"+tp.tg.lo+" à +"+tp.tg.hi+"."}))}
  {const g=el("div",{class:"group"});S.phases.forEach(([ph,t])=>g.append(cellEl({title:ph,sub:t,wrap:true})));box.append(sectionEl("Le déroulé",{small:true,kids:[g]}))}
  /* temps de passage par section */
  const st=el("input",{type:"time",id:"st-start",value:raceStart[stratRace]||(road?"09:30":"06:00")});st.onchange=()=>{raceStart[stratRace]=st.value;saveCP();renderStrategy()};
  let cps=raceCP[stratRace];const auto=!cps||!cps.length;
  if(auto){const step=ri.dist<=12?2:ri.dist<=25?5:ri.dist<=60?10:20;cps=[];for(let d=step;d<ri.dist-0.5;d+=step)cps.push({name:"km "+d,km:d,dplus:Math.round((ri.dplus||0)*d/ri.dist)})}
  const all=[...cps].sort((a,b)=>a.km-b.km).concat([{name:"Arrivée",km:ri.dist,dplus:ri.dplus||0,finish:true}]);
  const [hh,mm]=(st.value||"06:00").split(":").map(Number);const t0=hh*3600+mm*60;
  const clock=x=>{x=Math.round(t0+x)%86400;return String(Math.floor(x/3600)).padStart(2,"0")+":"+String(Math.floor(x%3600/60)).padStart(2,"0")};
  const g=el("div",{class:"group"},el("label",{class:"cell",for:"st-start"},el("span",{class:"cell-body cell-title",text:"Heure de départ"}),st));
  if(pr){let prev=0,prevKm=0;
    all.forEach(c=>{const x=Math.min(1,(c.km+(c.dplus||0)/100)/ke);const t=PREDICT.elapsed(pr.sec,ke,x);const seg=t-prev;const segKm=c.km-prevKm;prev=t;prevKm=c.km;
      const cell=cellEl({lead:el("span",{class:"clock num",text:clock(t)}),title:c.name,sub:nb(fr(c.km,1)+" km"+(ri.dplus?" · "+fmtInt(c.dplus||0)+" m D+":"")+(segKm>0?" · "+(road?fmtPace(seg/segKm)+"/km":fr(segKm/(seg/3600),1)+" km/h")+" sur le tronçon":"")),value:PREDICT.fmt(t)});
      if(!c.finish&&!auto)cell.append(el("button",{type:"button",class:"del","aria-label":"Supprimer "+c.name,text:"Suppr.",onclick:()=>{raceCP[stratRace]=raceCP[stratRace].filter(z=>z!==c);saveCP();renderStrategy()}}));
      g.append(cell)})}
  box.append(sectionEl("Plan par section",{small:true,kids:[g],footer:(auto?"Points automatiques : ajoute les vrais ravitos (distance et D+ cumulés) pour un plan précis. ":"")+(pr?"Les temps intègrent un ralentissement progressif de "+Math.round(PREDICT.fade(ke)*100)+" % sur la course.":"")}));
  {const nm=el("input",{type:"text",id:"cp-name",placeholder:"Ravito 1"}),km=el("input",{type:"number",id:"cp-km",inputmode:"decimal",step:"0.1",min:"0",placeholder:"0"}),dp=el("input",{type:"number",id:"cp-dp",inputmode:"numeric",step:"10",min:"0",placeholder:"0"});
    const add=el("form",{class:"group"},el("label",{class:"cell",for:"cp-name"},el("span",{class:"cell-body cell-title",text:"Point de passage"}),nm),el("label",{class:"cell",for:"cp-km"},el("span",{class:"cell-body cell-title",text:"Km"}),km),el("label",{class:"cell",for:"cp-dp"},el("span",{class:"cell-body cell-title",text:"D+ cumulé (m)"}),dp),el("button",{class:"cell",type:"submit"},el("span",{class:"cell-body cell-title c-accent",text:"Ajouter le point"})));
    add.onsubmit=e=>{e.preventDefault();if(!(+km.value>0))return;raceCP[stratRace]=(raceCP[stratRace]||[]).concat([{name:nm.value.trim()||"Point "+km.value,km:+km.value,dplus:+dp.value||0}]);saveCP();renderStrategy()};
    box.append(sectionEl("Ajouter un ravito",{small:true,kids:[add]}))}
  {const g2=el("div",{class:"group"});S.tips.forEach(t=>g2.append(cellEl({glyph:ico("check-circle","c-accent"),title:t,wrap:true})));box.append(sectionEl("Les clés de cette course",{small:true,kids:[g2]}))}
  if(ri.terrain!=="route"){const g3=el("div",{class:"group"});["Marche dès que la pente dépasse environ 15 % ou que tu sors de Z2 : une marche active à 5-6 km/h coûte bien moins qu'une course lente.","Bâtons : pousse avec les deux en même temps dans les raidards, range-les sur le plat.","Descente : petits appuis rapides, bras écartés pour l'équilibre, ne bloque pas les genoux.","Au sommet d'une montée, trottine 1 min pour relancer avant de dérouler la descente."].forEach(t=>g3.append(cellEl({glyph:ico("mountain","c-tarbes"),title:t,wrap:true})));box.append(sectionEl("En montée et en descente",{small:true,kids:[g3]}))}
  box.append(el("div",{class:"group"},cellEl({glyph:ico("fork"),title:"Plan de nutrition de cette course",href:"#calcul",onclick:()=>presetFromRace(stratRace)}),cellEl({glyph:ico("check-circle"),title:"Routine du jour J",href:"#routine"})));
}
/* Sous-pages des graphiques : voir GRAPHS (Progrès) */
/* =====================================================================
   PROGRÈS (modèle : Résumé de Santé)
   ===================================================================== */
const mondayIso=k=>{const d=parse(k);return iso(addDays(d,-((d.getUTCDay()+6)%7)))};
function weeklySeries(from){
  const out=[];const cur=mondayIso(iso(TODAY));const runs=runList();
  for(let m=mondayIso(from);m<=cur;m=PRO.shift(m,7)){const R=runs.filter(r=>r.d>=m&&r.d<=PRO.shift(m,6));
    const E=R.filter(r=>(r.hr||r.v.hrZ)&&!isIntervalLog(r.v)&&!isRaceLog(r)&&r.sec>=600);const e=METRICS.easyOf(E.map(r=>({v:r.v,sec:r.sec,hr:r.hr})),155);
    out.push({mon:m,x:parse(PRO.shift(m,3)),sec:R.reduce((a,r)=>a+r.sec,0),dp:R.reduce((a,r)=>a+r.dp,0),long:R.filter(r=>!isRaceLog(r)).reduce((a,r)=>Math.max(a,r.sec),0),
      easy:e.share,current:m===cur})}
  return out;
}
/* ---------- Graphiques de Progrès : un registre, une carte-résumé et une sous-page chacun ---------- */
const PERIODS=[["4s","4 sem."],["3m","3 mois"],["saison","Saison"]];
let graphPeriod="3m";
const periodFrom=pp=>pp==="4s"?PRO.shift(iso(TODAY),-27):pp==="3m"?PRO.shift(iso(TODAY),-90):SEASON_START;
const periodTxt=pp=>pp==="4s"?"sur 4 semaines":pp==="3m"?"sur 3 mois":"depuis le 1er septembre";
const meanOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const planW=m=>PLAN.weeksFor("base").find(x=>x[1]===m);
const slMinOf=w=>{const m=String(w[6]||"").match(/SL (\d+) h(?: (\d+))?/);return m?(+m[1])*60+(+m[2]||0):null};
const GRAPHS=[
 {id:"forme",title:"Forme",icon:"chart",color:"var(--m-load)",tint:"var(--accent)",
  sum(M){const T=trajectory();const pt=T.plan.find(x=>x.d===iso(TODAY));return{val:String(Math.round(T.last.ctl)),unit:"",sub:"plan à cette date : "+(pt?Math.round(pt.ctl):"—"),spark:T.real.slice(-56).map(x=>x.ctl)}},
  detail(pp,M){const T=trajectory();const from=periodFrom(pp);const pt=T.plan.find(x=>x.d===iso(TODAY));const real=T.real.filter(x=>x.d>=from);const r0=real[0];
    const wk=arr=>arr.filter((x,i)=>parse(x.d).getUTCDay()===0||i===arr.length-1);const plan=T.plan.filter(x=>x.d>=from&&(pp==="saison"||x.d<=iso(TODAY)));
    const S=M.sentences.find(x=>x.id==="ramp")||M.sentences.find(x=>x.id==="tsb");
    return{kpi:["Aujourd'hui",String(Math.round(T.last.ctl)),"",(r0?(T.last.ctl-r0.ctl>=0?"+":"")+Math.round(T.last.ctl-r0.ctl)+" "+periodTxt(pp)+" · ":"")+"plan : "+(pt?Math.round(pt.ctl):"—")],
      chart:{type:"line",label:"Forme réelle et prévue",yFmt:v=>String(Math.round(v)),zero:true,x1:pp==="saison"?parse(PLAN.OBJ_DATE):null,vmarks:[{x:TODAY,today:true}],
        series:[{name:"Plan",plan:true,points:wk(plan).map(x=>({x:parse(x.d),y:x.ctl,tip:String(Math.round(x.ctl))}))},{name:"Ta forme",color:"var(--m-load)",area:true,points:wk(real).map(x=>({x:parse(x.d),y:x.ctl,tip:String(Math.round(x.ctl))}))}]},
      sentence:S?S.text:"Ta forme suit le plan : garde la régularité.",
      about:"La forme est la charge d'entraînement moyenne des 42 derniers jours (la « fitness » d'intervals.icu). La courbe du plan est construite à 55 de charge par heure : elle ne récompense pas les footings trop rapides. Les creux avant chaque course sont voulus : c'est l'affûtage. Visée au départ de Corte : "+Math.round(T.plan.at(-1).ctl)+"."}}},
 {id:"aero",title:"Allure à 150 bpm",icon:"heart",color:"var(--m-pace)",tint:"var(--m-pace)",
  sum(M){const a=M.aero;return{val:a?fmtPace(a.value):"—",unit:a?" /km":"",sub:a?"± "+Math.round(a.pm)+" s":"pas encore assez de footings",spark:M.aeroSeason.slice(-12).map(x=>-x.a)}},
  detail(pp,M){const from=periodFrom(pp);const pts=M.aeroSeason.filter(x=>x.d>=from);const a=M.aero;const a0=METRICS.aeroAt(M.aeroPoints,PRO.shift(from,0));
    const roll=pts.map(x=>{const r=METRICS.aeroAt(M.aeroPoints,x.d);return r?{x:parse(x.d),y:r.value,tip:fmtPace(r.value)+" /km"}:null}).filter(Boolean);
    const S=M.sentences.find(x=>x.id==="aero");
    return{kpi:["Tendance",a?fmtPace(a.value):"—",a?" /km":"",a?"± "+Math.round(a.pm)+" s · "+pts.length+" footings "+periodTxt(pp)+(a0&&a?" · "+sgn(a.value-a0.value)+" depuis le début":""):""],
      chart:{type:"line",invert:true,paceTicks:true,label:"Allure à 150 bpm",yFmt:v=>fmtPace(v),target:{y:325},empty:"Pas de footing plat avec la fréquence cardiaque sur cette période.",
        series:[{name:"Footing",color:"var(--m-pace)",dots:true,noLine:true,opacity:.45,noLast:true,points:pts.map(x=>({x:parse(x.d),y:x.a,tip:fmtPace(x.a)+" /km",sub:fmtPace(x.pace)+"/km à "+Math.round(x.hr)+" bpm"}))},{name:"Tendance",color:"var(--m-pace)",points:roll}]},
      sentence:S?S.text:"Il faut au moins 3 footings plats avec la fréquence cardiaque.",
      about:"Ton allure ramenée à 150 bpm sur chaque footing plat de 30 min ou plus (pente fixe de 0,020 m/s par battement, correction douce du dénivelé, tours de 1 km quand ils existent). La tendance est la médiane des 6 derniers footings ; une seule sortie varie de ± 20 s/km. Ligne pointillée : 5'25 /km, repère du bloc Fondation. Plus haut = plus rapide pour le même effort du cœur."}}},
 {id:"volume",title:"Volume",icon:"clock",color:"var(--m-volume)",tint:"var(--endurance)",
  sum(M){const W=weeklySeries(PRO.shift(iso(TODAY),-83));return{val:fmtH(M.reg.hours4||0),unit:" /sem.",sub:M.reg.held4+" semaines tenues sur 4",spark:W.map(w=>w.sec)}},
  detail(pp,M){const W=weeklySeries(periodFrom(pp));const full=W.filter(w=>!w.current);const pl=full.map(w=>planW(w.mon)).filter(Boolean);
    const S=M.sentences.find(x=>x.id==="yoyo")||M.sentences.find(x=>x.id==="reg");
    return{kpi:["Moyenne",fmtH(meanOf(full.map(w=>w.sec/3600))),"/sem.",(pl.length?"plan : "+fmtH(meanOf(pl.map(w=>PLAN.weekHrs(w))))+" · ":"")+M.reg.held4+" semaines tenues sur 4"+(M.reg.streak?" · série "+M.reg.streak:"")],
      chart:{type:"bar",label:"Heures de course par semaine",yFmt:v=>Math.round(v)+" h",
        series:[{name:"Couru",color:"var(--m-volume)",points:W.map(w=>({x:w.x,y:w.sec/3600,dim:w.current,tip:fmtHM(w.sec)}))},{name:"Prévu",plan:true,step:true,points:W.map(w=>{const p=planW(w.mon);return p?{x:w.x,y:PLAN.weekHrs(p),tip:fmtH(PLAN.weekHrs(p))+" prévues"}:null}).filter(Boolean)}]},
      sentence:S?S.text:"Volume régulier : continue comme ça.",
      about:"Heures de course par semaine, tous terrains : en trail, une heure en montagne vaut bien plus que 8 km. Une semaine est tenue avec au moins 3 sorties et 80 % des heures prévues. Variation conseillée d'une semaine de charge à l'autre : 15 % au plus. Barre pâle : semaine en cours."}}},
 {id:"easy",title:"Footings faciles",icon:"run",color:"var(--endurance-fill)",tint:"var(--endurance)",
  sum(M){const e=M.easy;const W=weeklySeries(PRO.shift(iso(TODAY),-83)).filter(w=>w.easy!=null);return{val:e?String(Math.round(e.share*100)):"—",unit:e?" %":"",sub:"sous 155 bpm · objectif 80 %",spark:W.map(w=>w.easy)}},
  detail(pp,M){const from=periodFrom(pp);const W=weeklySeries(from).filter(w=>w.easy!=null);
    const R=METRICS.cleanRuns(logs).filter(r=>r.kind==="easy"&&r.d>=from&&r.sec>=600&&(r.hr||r.v.hrZ));const e=METRICS.easyOf(R,155);const S=M.sentences.find(x=>x.id==="easy");
    return{kpi:["Sous 155 bpm",e.share!=null?String(Math.round(e.share*100)):"—",e.share!=null?" %":"",R.length+" footings "+periodTxt(pp)+" · "+(e.zones?"temps en zone":"FC moyenne")],
      chart:{type:"bar",label:"Part du temps de footing sous 155 bpm par semaine",yFmt:v=>Math.round(v)+" %",target:{y:80},
        series:[{name:"Sous 155 bpm",color:"var(--endurance-fill)",points:W.map(w=>({x:w.x,y:w.easy*100,dim:w.current,tip:Math.round(w.easy*100)+" %"}))}]},
      sentence:S?S.text:"",
      about:"Part du temps de footing passé sous 155 bpm (fractionné et courses exclus). Quand la montre fournit le temps par zone cardiaque, c'est lui qui compte ; sinon l'appli se replie sur la FC moyenne de chaque sortie, moins précise. 155 bpm ≈ 83 % de ton seuil estimé : c'est en dessous que se construit l'endurance du RT100K. Ligne pointillée : objectif 80 %."}}},
 {id:"long",title:"Sortie longue",icon:"mountain",color:"var(--endurance-fill)",tint:"var(--endurance)",
  sum(M){const W=weeklySeries(PRO.shift(iso(TODAY),-83));return{val:fmtHM((M.long||0)*60),unit:"",sub:"palier : "+(M.longPlan?fmtHM(M.longPlan*60):"—"),spark:W.map(w=>w.long)}},
  detail(pp,M){const from=periodFrom(pp);const W=weeklySeries(from);const best=W.reduce((a,w)=>Math.max(a,w.long),0);const S=M.sentences.find(x=>x.id==="long");
    const plan=PLAN.weeksFor("base").filter(w=>w[1]>=mondayIso(from)&&w[1]<=(pp==="saison"?PLAN.OBJ_DATE:iso(TODAY))&&slMinOf(w));
    return{kpi:["Plus longue",fmtHM(best),"",periodTxt(pp)+" · palier actuel : "+(M.longPlan?fmtHM(M.longPlan*60):"—")+" · record : "+fmtHM((M.longestEver||0)*60)],
      chart:{type:"bar",label:"Plus longue sortie par semaine",yFmt:v=>Math.round(v/60)+" h",x1:pp==="saison"?parse(PLAN.OBJ_DATE):null,
        series:[{name:"Plus longue",color:"var(--endurance-fill)",points:W.filter(w=>w.long>0).map(w=>({x:w.x,y:w.long/60,dim:w.current,tip:fmtHM(w.long)}))},{name:"Palier",plan:true,step:true,points:plan.map(w=>({x:parse(PRO.shift(w[1],3)),y:slMinOf(w),tip:fmtHM(slMinOf(w)*60)}))}]},
      sentence:S?S.text:"",
      about:"La plus longue sortie de chaque semaine (courses exclues), et en pointillé les paliers du plan : 2 h 15 à Noël, 3 h 15 mi-février, 3 h 45 fin mars, randonnées de 5-6 h 30 à La Réunion, 5 h de nuit en mai, 6 h de nuit le 19 juin. C'est elle qui compte le plus pour tenir 69 km. En « Saison », la courbe montre toute la montée jusqu'à Corte."}}},
 {id:"dplus",title:"Dénivelé",icon:"mountain",color:"var(--m-dplus)",tint:"var(--tarbes)",
  sum(M){const W=weeklySeries(PRO.shift(iso(TODAY),-83));return{val:fmtInt(M.dp4.real||0),unit:" m",sub:"par semaine · plan "+fmtInt(M.dp4.plan||0)+" m",spark:W.map(w=>w.dp)}},
  detail(pp,M){const W=weeklySeries(periodFrom(pp));const full=W.filter(w=>!w.current);const pl=full.map(w=>planW(w.mon)).filter(Boolean);const S=M.sentences.find(x=>x.id==="dp");
    return{kpi:["Moyenne",fmtInt(meanOf(full.map(w=>w.dp)))," m",(pl.length?"plan : "+fmtInt(meanOf(pl.map(w=>w[4])))+" m · ":"")+"record : "+fmtInt(W.reduce((a,w)=>Math.max(a,w.dp),0))+" m"],
      chart:{type:"bar",label:"Dénivelé positif par semaine",yFmt:v=>fmtInt(v)+" m",yW:44,
        series:[{name:"D+",color:"var(--m-dplus)",points:W.map(w=>({x:w.x,y:w.dp,dim:w.current,tip:fmtInt(w.dp)+" m"}))},{name:"Prévu",plan:true,step:true,points:W.map(w=>{const p=planW(w.mon);return p?{x:w.x,y:p[4],tip:fmtInt(p[4])+" m prévus"}:null}).filter(Boolean)}]},
      sentence:S?S.text:"Le RT100K, c'est 57 m de D+ par km : chaque côte compte.",
      about:"Dénivelé positif cumulé par semaine. Le RT100K fait 3 950 m pour 69 km (108 km-effort). Cibles : 1 400-1 800 m par semaine au bloc Côtes (8 h maximum), 2 500-3 000 m à La Réunion et au bloc Spécifique."}}}
];
function sparkSvg(vals,color){
  const v=vals.filter(x=>x!=null&&isFinite(x));const s=document.createElementNS(SVGNS,"svg");s.setAttribute("class","spark");s.setAttribute("viewBox","0 0 96 40");s.setAttribute("aria-hidden","true");
  if(v.length<2)return s;const lo=Math.min(...v),hi=Math.max(...v);const X=i=>2+i*(92/(v.length-1)),Y=x=>36-(hi>lo?(x-lo)/(hi-lo):0.5)*32;
  const d=v.map((x,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(x).toFixed(1)).join(" ");const pth=sv("path",{d,fill:"none","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"});pth.style.stroke=color;
  const dot=sv("circle",{cx:X(v.length-1),cy:Y(v.at(-1)),r:3});dot.style.fill=color;s.append(pth,dot);return s;
}
function graphCard(G,M){
  const S=G.sum(M);
  const card=el("a",{class:"card sumcard",href:"#graph",onclick:e=>{e.preventDefault();openGraph(G.id)},"aria-label":G.title+" : "+S.val+(S.unit||"")});
  card.append(el("div",{class:"card-head link",style:"--card-tint:"+G.tint},ico(G.icon),G.title));
  card.append(el("div",{class:"sum"},el("div",{},el("span",{class:"k-val num"},S.val,S.unit?el("small",{text:S.unit}):null),el("p",{text:nb(S.sub)})),sparkSvg(S.spark||[],G.color)));
  return card;
}
function renderGraph(id){
  const host=document.getElementById("graph-body");if(!host)return;host.innerHTML="";
  const G=GRAPHS.find(x=>x.id===id);if(!G)return;const M=metricsNow();
  const seg=el("div",{class:"seg",role:"radiogroup","aria-label":"Période"});
  PERIODS.forEach(([k,t])=>seg.append(el("button",{type:"button",role:"radio","aria-pressed":String(graphPeriod===k),"aria-checked":String(graphPeriod===k),text:t,onclick:()=>{graphPeriod=k;renderGraph(id)}})));
  const D=G.detail(graphPeriod,M);
  const card=el("article",{class:"card chart",style:"--c:"+G.color});const kpi=kpiEl(D.kpi[0],D.kpi[1],D.kpi[2],nb(D.kpi[3]||""));const ch=el("div");
  card.append(kpi,ch);host.append(seg,card);
  if(D.sentence)host.append(bannerEl(/Seulement|recul|yo-yo|vise|Fatigue|plan vise|ajoute/.test(D.sentence)?"warn":"info",null,nb(D.sentence)));
  host.append(sectionEl("À propos",{small:true,kids:[el("div",{class:"card"},el("p",{class:"t-subhead",text:nb(D.about)}))]}));
  requestAnimationFrame(()=>chart(ch,Object.assign({h:200,kpi:{host:kpi}},D.chart)));
}
function sumCard(o){
  const card=el("article",{class:"card chart",style:"--c:"+o.color});
  card.append(el("div",{class:"card-head",style:"--card-tint:"+o.tint},ico(o.icon),o.title,o.when?el("span",{class:"when",text:o.when}):null));
  const kpi=kpiEl(o.kLabel,o.kVal,o.kUnit,o.kSub);card.append(kpi);
  const host=el("div");card.append(host);
  if(o.sentence)card.append(el("p",{class:"card-meta",text:nb(o.sentence)}));
  requestAnimationFrame(()=>{try{o.draw(host,kpi)}catch(e){console.warn(e)}});
  return card;
}
function renderProgress(){
  const box=document.getElementById("prog-body");if(!box)return;box.innerHTML="";
  const M=metricsNow();
  const T=trajectory();const today=iso(TODAY);const pt=T.plan.find(x=>x.d===today)||T.plan.at(-1);const ratio=pt&&pt.ctl?T.last.ctl/pt.ctl:1;
  if(ratio<0.9&&today>=TRAJ_START)box.append(bannerEl("warn","Sous la trajectoire : "+Math.round(ratio*100)+" %","Ta forme est en dessous de celle prévue aujourd'hui. Priorité à la sortie longue et à la régularité, sans rattraper."));
  /* Indice « écart au plan » */
  {const I=M.index;const card=el("article",{class:"card"},el("div",{class:"card-head",style:"--card-tint:var(--race)"},ico("flag"),"Écart au plan RT100K",el("span",{class:"when",text:"aujourd'hui"})));
    const ring=el("div",{class:"idx-num"},ringSvg([{r:44,c:"var(--race-fill)",p:I.score}],96,"Écart au plan : "+I.score+" sur 100"),el("b",{text:String(I.score)}));
    const pil=el("div",{class:"pillars"});I.pillars.forEach(p=>pil.append(el("div",{class:"pillar"},el("span",{text:p.label}),el("b",{text:Math.round(p.r*100)+" %"}),meterEl(p.r*100,"var(--race-fill)",p.label))));
    card.append(el("div",{class:"idx"},ring,pil));
    const tips={regul:"tenir 3 sorties et 80 % des heures prévues chaque semaine.",long:"allonger la sortie longue jusqu'au palier du plan.",dplus:"ajouter une côte à chaque sortie.",forme:"suivre le volume prévu, sans rattraper."};
    card.append(el("p",{class:"card-meta",text:nb("Ce qui te ferait gagner le plus : "+(tips[I.weakest.id]||I.weakest.label))}),el("p",{class:"t-footnote c-2",text:"Ce n'est pas un pronostic de chrono : c'est où tu en es par rapport à là où le plan voulait que tu sois aujourd'hui (forme, sortie longue, dénivelé, régularité)."}));
    box.append(card)}
  box.append(sectionEl("Indicateurs",{small:true,kids:[el("div",{class:"stack"},...GRAPHS.map(G=>graphCard(G,M)))],footer:"Touche une carte pour voir le graphique, la période et l'explication."}));
  /* Records */
  {const R=records();if(R.length){const g=el("div",{class:"records"});R.forEach(r=>g.append(el("div",{class:"rec"+(isFresh(r.d)?" fresh":"")},ico("trophy"),el("b",{class:"num",text:nb(r.val)}),el("span",{text:r.name}),el("span",{text:shortDate(parse(r.d))}))));
    box.append(sectionEl("Records",{small:true,kids:[g],footer:"Liseré vert : battu cette semaine. Chaque bloc doit en battre au moins un."}))}}
  /* Fractionné : seulement à partir de 3 séances du même type */
  {const H=qualityHistory();const keys=[...new Set(H.map(x=>x.key))].filter(k=>H.filter(x=>x.key===k).length>=3);
    keys.forEach(key=>{const L=H.filter(x=>x.key===key);box.append(sumCard({title:"Fractionné · "+key,icon:"bolt",color:"var(--quality-fill)",tint:"var(--quality)",kLabel:"Dernière séance",kVal:fmtPace(L.at(-1).st.avg),kUnit:" /km",kSub:L.length+" séances",
      draw:(host,kpi)=>chart(host,{type:"line",invert:true,paceTicks:true,label:"Allure moyenne des répétitions "+key,yFmt:v=>fmtPace(v),kpi:{host:kpi},series:[{name:"Moyenne",color:"var(--quality-fill)",dots:true,points:L.map(x=>({x:x.d,y:x.st.avg,tip:fmtPace(x.st.avg)+" /km"}))}]})}))})}
  /* Musculation : seulement à partir de 3 séances notées */
  {const ex=GYM_ALL.find(e=>e.id===strEx)||GYM_ALL[0];const ks=Object.keys(logs).filter(k=>logs[k].gym&&Object.values(logs[k].gym).some(a=>a&&a.some(x=>x&&x.r))).sort();
    if(ks.length>=3){const pts=ks.filter(k=>logs[k].gym[ex.id]).map(k=>{const sets=logs[k].gym[ex.id].filter(x=>x&&x.r);if(!sets.length)return null;const v=Math.max(...sets.map(x=>ex.inc>0&&+x.kg>0?(+x.kg)*(1+(+x.r)/30):+x.r));return{x:kd(k),y:v,tip:ex.inc>0?fmtKg(v)+" kg":String(Math.round(v))}}).filter(Boolean);
      box.append(sumCard({title:"Musculation · "+ex.name,icon:"dumbbell",color:"var(--gym-fill)",tint:"var(--gym)",kLabel:ex.inc>0?"Force estimée (1RM)":"Meilleure série",kVal:pts.length?pts.at(-1).tip:"—",draw:(host,kpi)=>chart(host,{type:"line",label:"Progression "+ex.name,yFmt:v=>String(Math.round(v)),kpi:{host:kpi},series:[{name:ex.name,color:"var(--gym-fill)",dots:true,points:pts}]})}))}}
  /* Historique */
  {const ks=Object.keys(logs).filter(k=>logs[k].done).sort().reverse().slice(0,12);const g=el("div",{class:"group"});
    ks.forEach(k=>{const v=logs[k];const sub=[v.time?fmtDur(v.time):"",v.dist?fr(v.dist,v.dist<10?2:1)+" km":"",v.dplus?v.dplus+" m D+":"",v.hr?v.hr+" bpm":"",v.rpe?"ressenti "+v.rpe+"/10":""].filter(Boolean).join(" · ");
      g.append(cellEl({glyph:ico(v.garmin?"watch":v.gym||v.sport==="renfo"?"dumbbell":"check-circle"),title:v.title||"Séance",sub:nb(dayShort(kd(k))+(sub?" · "+sub:"")),wrap:true}))});
    if(ks.length)box.append(sectionEl("Dernières séances",{small:true,kids:[g]}))}
}

/* =====================================================================
   RÉGLAGES
   ===================================================================== */
function renderReglages(){
  const k=document.getElementById("g-key");if(k){k.value="";k.placeholder=store.get("appKey","")?"Enregistrée":"Saisir"}
  const last=+store.get("gLast","0");
  document.getElementById("g-status").textContent=typeof IS_PWA==="undefined"||!IS_PWA?"Seulement dans l'appli installée.":last?"Dernière : "+relTime(last):"Jamais synchronisée.";
  document.getElementById("ics-status").textContent=store.get("icsStatus","");
  renderIcs();
  document.getElementById("ics-send").onclick=()=>{document.getElementById("ics-status").textContent="Envoi…";uploadIcs(true)};
  document.getElementById("g-form").onsubmit=e=>{e.preventDefault();const v=k.value.trim();if(!v)return;store.set("appKey",v);k.value="";k.placeholder="Enregistrée";toast("Clé enregistrée.");garminSync(true)};
  document.getElementById("g-sync").onclick=()=>{document.getElementById("g-status").textContent="Synchronisation…";garminSync(true).then(()=>renderReglages())};
  const ws=[...weights].sort((a,b)=>a.d<b.d?-1:1);const lw=ws.at(-1);
  document.getElementById("rg-profile").textContent="1,79 m"+(lw?" · "+fr(lw.kg)+" kg":"");
  /* plan */
  {const g=document.getElementById("rg-plan");g.innerHTML="";
    const off=el("select",{id:"rg-off",class:"menu"});DOW_FR.forEach((d,i)=>off.append(el("option",{value:String(i),text:d})));off.value=String(restDays.def!=null?restDays.def:0);
    off.onchange=()=>{restDays={def:+off.value};store.setJson("restDays",restDays);uploadIcs();toast("Jour off : "+DOW_FR[+off.value].toLowerCase()+".")};
    const sw=el("input",{type:"checkbox",class:"switch",id:"rg-home"});sw.checked=store.get("gymDefault","salle")==="maison";sw.onchange=()=>{store.set("gymDefault",sw.checked?"maison":"salle");homeDays={};store.setJson("homeDays",homeDays);uploadIcs()};
    const st=el("select",{id:"rg-site",class:"menu"},el("option",{value:"t",text:"Tarbes"}),el("option",{value:"p",text:"Périgueux"}));st.value=site;st.onchange=()=>{site=st.value;store.set("site",site);uploadIcs()};
    const mr=el("input",{type:"checkbox",class:"switch",id:"rg-morning"});mr.checked=store.get("morningRun","1")!=="0";
    mr.onchange=()=>{store.set("morningRun",mr.checked?"1":"0");PLAN.setOpt({morningRun:mr.checked});_M=null;uploadIcs();toast(mr.checked?"Footing du matin remis au pic (mai-juin).":"Footing du matin retiré : le pic redescend vers 10 h 45.")};
    g.append(el("label",{class:"cell",for:"rg-morning"},el("span",{class:"cell-body"},el("span",{class:"cell-title",text:"Footing du matin au pic"}),el("span",{class:"cell-sub",text:"Mercredis du bloc 4 : 45 min avant les cours"})),mr));
    g.append(el("label",{class:"cell",for:"rg-off"},el("span",{class:"cell-body cell-title",text:"Jour off"}),off),el("label",{class:"cell",for:"rg-home"},el("span",{class:"cell-body cell-title",text:"Version maison par défaut"}),sw),el("label",{class:"cell",for:"rg-site"},el("span",{class:"cell-body cell-title",text:"Lieu hors alternance"}),st));
  }
  renderBlocks();
  try{renderInjurySettings()}catch(e){console.warn(e)}
  /* thème */
  {const cur=store.get("theme","");document.querySelectorAll("#theme-seg button").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.t===cur));b.onclick=()=>{store.set("theme",b.dataset.t);if(b.dataset.t)document.documentElement.dataset.theme=b.dataset.t;else delete document.documentElement.dataset.theme;renderReglages()}})}
  /* poids */
  chart(document.getElementById("ch-weight"),{type:"line",label:"Poids",h:130,yFmt:v=>fr(v,0)+" kg",empty:"Ajoute une pesée pour suivre ton poids.",series:[{name:"Poids",color:"var(--m-weight)",dots:true,points:ws.map(w=>({x:parse(w.d),y:w.kg,tip:fr(w.kg)+" kg"}))}]});
  document.getElementById("bmi").textContent=lw?"IMC : "+fr(lw.kg/(HEIGHT*HEIGHT))+" · ton dernier poids sert au calcul nutrition.":"";
  renderWeightList();renderHistory();
  const lb=+store.get("lastBackup","0");const bl=document.getElementById("b-last");
  if(bl)bl.textContent=lb?"Dernière : "+relTime(lb)+(Date.now()-lb>14*864e5?" · pense à en refaire une":""):"Jamais exportée : pense à en faire une";
  const av=document.getElementById("app-version");if(av)av.textContent="Prépa Diag · v"+(typeof APP_VERSION!=="undefined"?APP_VERSION:"");
}
function relTime(t){const m=Math.round((Date.now()-t)/60000);if(m<1)return"à l'instant";if(m<60)return"il y a "+m+" min";const h=Math.round(m/60);if(h<24)return"il y a "+h+" h";const d=Math.round(h/24);return"il y a "+d+" j"}
function renderIcs(){document.querySelectorAll(".ics-box").forEach(icsInto)}
function icsInto(box){
  box.innerHTML="";
  if(typeof IS_PWA==="undefined"||!IS_PWA||location.protocol!=="https:"){box.append(cellEl({glyph:ico("calendar"),title:"S'abonner sur l'iPhone",sub:"Disponible dans l'appli en ligne.",wrap:true}));return}
  const dir=location.pathname.replace(/[^/]*$/,"");const https=location.origin+dir+"plan.ics",webcal="webcal://"+location.host+dir+"plan.ics";
  box.append(cellEl({glyph:ico("calendar"),title:"S'abonner sur l'iPhone",href:webcal}),cellEl({glyph:ico("link"),title:"Copier le lien",onclick:()=>{if(navigator.clipboard)navigator.clipboard.writeText(https).then(()=>toast("Lien copié."))}}));
}
function renderBlocks(){
  const box=document.getElementById("alt-box");if(!box)return;box.innerHTML="";
  const g=el("div",{class:"group",style:"margin-top:var(--s-3)"});
  [...blocks].sort((x,y)=>x.from<y.from?-1:1).forEach(b=>{const c=cellEl({tile:siteStyle(b.site).tile,icon:siteStyle(b.site).icon,title:SITE[b.site]||b.site,sub:shortDate(parse(b.from))+" → "+shortDate(parse(b.to))+" "+b.to.slice(0,4)});
    c.append(el("button",{type:"button",class:"del","aria-label":"Supprimer la période du "+b.from,text:"Supprimer",onclick:()=>{blocks=blocks.filter(x=>x!==b);saveBlocks();store.set("blocksSeed","user");renderBlocks()}}));g.append(c)});
  const fr0=el("input",{type:"date",id:"alt-from",required:"required"}),to=el("input",{type:"date",id:"alt-to",required:"required"});
  const sp=el("select",{id:"alt-site",class:"menu"},...Object.entries(SITE).map(([k,t])=>el("option",{value:k,text:t})));
  const f=el("form",{class:"group",style:"margin-top:var(--s-3)"},el("label",{class:"cell",for:"alt-from"},el("span",{class:"cell-body cell-title",text:"Du"}),fr0),el("label",{class:"cell",for:"alt-to"},el("span",{class:"cell-body cell-title",text:"Au"}),to),el("label",{class:"cell",for:"alt-site"},el("span",{class:"cell-body cell-title",text:"Lieu"}),sp),el("button",{class:"cell",type:"submit"},el("span",{class:"cell-body cell-title c-accent",text:"Ajouter la période"})));
  f.onsubmit=e=>{e.preventDefault();if(!fr0.value||!to.value||to.value<fr0.value)return;blocks.push({from:fr0.value,to:to.value,site:sp.value});saveBlocks();store.set("blocksSeed","user");renderBlocks()};
  box.append(el("div",{class:"section-header small",style:"margin-top:var(--s-4)"},el("h2",{text:"Lieux de la saison"})),g,f,el("p",{class:"section-footer",text:"Chaque séance prend la version du lieu : Tarbes (montagne), Périgueux (volume), vacances, La Réunion, Corse."}));
}
function renderWeightList(){
  const box=document.getElementById("w-list");if(!box)return;box.innerHTML="";
  const L=[...weights].sort((a,b)=>a.d<b.d?1:-1).slice(0,6);box.hidden=!L.length;
  L.forEach(w=>{const c=cellEl({title:fmtDate(parse(w.d)).replace(/^\S+ /,""),value:fr(w.kg)+" kg"});c.append(el("button",{type:"button",class:"del","aria-label":"Supprimer la pesée du "+w.d,text:"Supprimer",onclick:()=>{weights=weights.filter(x=>x!==w);saveWeights();renderReglages()}}));box.append(c)});
}
function renderHistory(){
  const box=document.getElementById("hist");if(!box)return;box.innerHTML="";
  const ks=Object.keys(logs).filter(k=>logs[k].done).sort().reverse().slice(0,10);
  if(!ks.length){box.append(cellEl({title:"Aucune séance validée pour l'instant."}));return}
  ks.forEach(k=>{const v=logs[k];const c=cellEl({title:v.title||"Séance",sub:dayShort(kd(k))+(v.dist?" · "+fr(v.dist,1)+" km":""),wrap:true});
    c.append(el("button",{type:"button",class:"del","aria-label":"Supprimer la séance du "+k,text:"Supprimer",onclick:()=>{if(!confirm("Supprimer cette séance ?"))return;delete logs[k];saveLogs();renderReglages()}}));box.append(c)});
}
function initReglagesForms(){
  const wi=document.getElementById("why-in");if(wi){wi.value=store.get("why","");const save=()=>{store.set("why",wi.value.trim());toast("Pourquoi enregistré.")};document.getElementById("why-form").onsubmit=e=>{e.preventDefault();save();wi.blur()};wi.onchange=save}
  const eu=document.getElementById("edt-url");if(eu){eu.value="";eu.placeholder=store.get("edtUrl","")?"Enregistré":"Lien iCal";
    document.getElementById("edt-form").onsubmit=e=>{e.preventDefault();const v=eu.value.trim();if(!v)return;store.set("edtUrl",v);eu.value="";eu.placeholder="Enregistré";loadEdt(true)}}
  edtStatus();
}
function initProgressForms(){
  const wd=document.getElementById("w-date"),wk=document.getElementById("w-kg");wd.value=iso(TODAY);wk.value=latestWeight();
  document.getElementById("w-form").onsubmit=e=>{e.preventDefault();const kg=+String(wk.value).replace(",",".");if(!(kg>20&&kg<300))return;
    weights=weights.filter(x=>x.d!==wd.value);weights.push({d:wd.value,kg:Math.round(kg*10)/10});saveWeights();toast("Pesée enregistrée.");renderReglages()};
  const fd=document.getElementById("f-date");fd.value=iso(TODAY);
  const fs=document.getElementById("f-sport"),fm=document.getElementById("f-min"),fsec=document.getElementById("f-sec");
  opts(fm,2,15,1,v=>String(v),6);opts(fsec,0,59,1,v=>String(v).padStart(2,"0"),0);
  const frpe=document.getElementById("f-rpe");frpe.innerHTML="";frpe.append(el("option",{value:"",text:"—"}));for(let i=1;i<=10;i++)frpe.append(el("option",{value:String(i),text:String(i)}));
  document.getElementById("f-form").onsubmit=e=>{e.preventDefault();if(!fd.value)return;const k=fd.value+"~"+Date.now().toString(36);
    const dist=document.getElementById("f-dist").value,dp=document.getElementById("f-dplus").value,nm=document.getElementById("f-name").value.trim();
    const du=document.getElementById("f-dur").value;const run=isRunSport(fs.value);
    logs[k]={done:true,sport:fs.value,pace:run&&dist!==""?(+fm.value)*60+(+fsec.value):null,dist:dist===""?null:+dist,dplus:dp===""?null:+dp,rpe:frpe.value?+frpe.value:null,title:nm||(run?"Séance libre":fs.options[fs.selectedIndex].text),free:true};
    if(du!=="")logs[k].time=Math.round(+du*60);else if(logs[k].pace&&logs[k].dist)logs[k].estTime=Math.round(logs[k].pace*logs[k].dist);
    {const ld=PRO.loadOf({time:logs[k].time||logs[k].estTime||null,rpe:logs[k].rpe},"easy",0);if(ld>0){logs[k].load=ld;logs[k].loadEst=true;logs[k].estWhy="estimée depuis la durée"}}
    saveLogs();uploadIcs();toast("Séance ajoutée.");renderReglages()};
  initBackup();
}

/* =====================================================================
   INITIALISATION
   ===================================================================== */
window.addEventListener("hashchange",()=>{show();window.scrollTo(0,0)});
{let rz;window.addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(curView==="progres")renderProgress();if(curView==="blocs")renderBlocs()},250)})}
try{rematchExtras()}catch(e){}
buildNav();initReglagesForms();initProgressForms();show();
new IntersectionObserver(([e])=>document.body.classList.toggle("is-scrolled",!e.isIntersecting),{rootMargin:"-44px 0px 0px 0px",threshold:0}).observe(document.getElementById("lt"));
maybeAutoSync();loadEdt(false);loadMeteo().then(()=>{if(curView==="accueil")renderHome()});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")maybeAutoSync()});
