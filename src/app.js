/* ---------- Appli : état, stockage ---------- */
const {parse,iso,addDays,MONTHS,DAYS,SITE,RACES,COURSES,PACKS,CHECK}=PLAN;
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},
  json(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},setJson(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let site=store.get("site","t")==="p"?"p":"t";
let mode=store.get("mode","race")==="base"?"base":"race";
let logs=store.json("logs",{});
let weights=store.json("weights",[]);
const HEIGHT=1.79;
if(store.get("seeded","")!=="2"){
  if(logs["2026-10-18"]&&logs["2026-10-18"].free){delete logs["2026-10-18"]}
  if(!logs["2026-10-18~odos"]) logs["2026-10-18~odos"]={done:true,sport:"trail",pace:306,dist:13.04,dplus:256,free:true,title:"Odos (sortie libre)"};
  if(!logs["2026-10-18~aureilhan"]) logs["2026-10-18~aureilhan"]={done:true,sport:"route",pace:250,dist:5.81,dplus:2,rpe:9,free:true,title:"Aureilhan 5,8 km (date à vérifier)"};
  if(!logs["2026-10-03~10k"]) logs["2026-10-03~10k"]={done:true,sport:"route",pace:276,dist:10,dplus:0,rpe:9,free:true,title:"10 km en 46 min (début octobre, date approximative)"};
  if(!weights.length) weights=[{d:"2026-10-20",kg:86}];
  store.setJson("logs",logs);store.setJson("weights",weights);store.set("seeded","2");
}
const kd=k=>parse(k.slice(0,10));
/* ---------- Jour off choisi par semaine (par défaut le lundi) : échange la séance de ce jour avec le repos du lundi ---------- */
let restDays=store.json("restDays",{});
const DOW_FR=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const restDowFor=mon=>{const v=restDays[mon];return v!=null?v:(restDays.def!=null?restDays.def:0)};
{const _sf=PLAN.sessionFor;PLAN.baseSessionFor=_sf;
 PLAN.sessionFor=function(date,ctx){const dow=(date.getUTCDay()+6)%7;const mon=addDays(date,-dow);const r=restDowFor(iso(mon));
   if(!r||(dow!==0&&dow!==r))return _sf(date,ctx);
   const a=_sf(mon,ctx),b=_sf(addDays(mon,r),ctx);
   if(!a||!b||a.kind!=="rest"||b.kind==="race"||b.kind==="rest"||(b.raceDate))return _sf(date,ctx);
   if(dow===r)return Object.assign({},a,{text:"Ton jour off cette semaine (à la place du lundi)."});
   return Object.assign({},b,{movedFrom:DOW_FR[r]})}}
/* ---------- Courses : conseillées (modifiables) + ajoutées ---------- */
const RACE_INFO={"2027-01-16":{dist:25,dplus:900,terrain:"roulant",prio:"B"},"2027-02-21":{dist:20,dplus:495,terrain:"roulant",est:true,prio:"C"},
 "2027-03-28":{dist:50,dplus:2000,terrain:"montagne",prio:"B"},
 "2027-05-29":{dist:45,dplus:2700,terrain:"montagne",prio:"B"},
 "2027-07-10":{dist:69,dplus:3950,terrain:"technique",prio:"A"},"2027-08-22":{dist:21.8,dplus:530,terrain:"roulant"},
 "2027-09-25":{dist:56,dplus:2800,terrain:"roulant",prio:"B"}};
let raceEdits=store.json("raceEdits",{});
let userRaces=store.json("userRaces",[]);
const saveRaces=()=>{store.setJson("raceEdits",raceEdits);store.setJson("userRaces",userRaces)};
function raceInfo(date){const u=userRaces.find(r=>r.date===date);if(u)return Object.assign({user:true},u);
  const r=RACES.find(x=>x[0]===date);if(!r)return null;return Object.assign({date,name:r[1],est:false,url:r[5]||"",urlLabel:r[6]||""},RACE_INFO[date]||{dist:null,dplus:0,terrain:"roulant"},raceEdits[date]||{})}
function allRaceInfos(){return RACES.map(r=>raceInfo(r[0])).concat(userRaces.map(u=>Object.assign({user:true},u))).sort((a,b)=>a.date<b.date?-1:1)}
const saveLogs=()=>{store.setJson("logs",logs);_pmc=null;_dayIdx=null};
const saveWeights=()=>store.setJson("weights",weights);
let checkins=store.json("checkins",{}),wellness=store.json("wellness",{}),blocks=store.json("blocks",[]),raceResults=store.json("raceResults",{});
if(store.get("blocksSeed","")!=="enit2627"){const keep=blocks.filter(b=>b.from>"2027-08-29");blocks=PLAN.ENIT_BLOCKS.map(b=>Object.assign({},b)).concat(keep);store.setJson("blocks",blocks);store.set("blocksSeed","enit2627")}
const saveCheckins=()=>store.setJson("checkins",checkins),saveWell=()=>store.setJson("wellness",wellness),saveBlocks=()=>store.setJson("blocks",blocks),saveResults=()=>store.setJson("raceResults",raceResults);
function siteFor(date){const k=typeof date==="string"?date:iso(date);const b=blocks.find(x=>x.from<=k&&k<=x.to);return b?b.site:site}
const ctxFor=date=>Object.assign(ctx(),{site:siteFor(date)});
const ctx=()=>({mode,site,hidden:Object.keys(raceEdits).filter(k=>raceEdits[k].hidden),
  extra:userRaces.map(u=>[u.date,u.name,(u.dist?String(u.dist).replace(".",",")+" km"+(u.dplus?", "+u.dplus+" m D+":""):"")+" · "+PREDICT.TERRAINS[u.terrain||"roulant"].name+". Ta course ajoutée.",(u.dist||0)>=30,false])});
const now=new Date();const TODAY=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
const fmtDate=d=>DAYS[(d.getUTCDay()+6)%7]+" "+d.getUTCDate()+" "+MONTHS[d.getUTCMonth()]+" "+d.getUTCFullYear();
const MABR=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const shortDate=d=>d.getUTCDate()+" "+MABR[d.getUTCMonth()];
const fmtPace=sec=>{sec=Math.round(sec);return Math.floor(sec/60)+"'"+String(sec%60).padStart(2,"0")};
const fr=(x,d=1)=>x.toFixed(d).replace(".",",");
const el=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==="class")e.className=v;else if(k==="text")e.textContent=v;else if(k.startsWith("on"))e[k]=v;else if(v!==false&&v!=null)e.setAttribute(k,v)}for(const c of kids)if(c!=null)e.append(c);return e};
const latestWeight=()=>{const w=[...weights].sort((a,b)=>a.d<b.d?-1:1);return w.length?w.at(-1).kg:86};

/* ---------- Saisie d'une séance : case + molette de vitesse ---------- */
function opts(sel,from,to,step,fmt,val){sel.innerHTML="";for(let v=from;v<=to+1e-9;v+=step){const o=el("option",{value:String(v),text:fmt(v)});sel.append(o)}sel.value=String(val)}
/* Séance de fractionné : son allure est celle des répétitions, on ne la mélange pas avec les allures continues */
const isIntervalLog=v=>!!(v&&(v.noReps||(v.reps&&v.reps.length)||(v.repsM&&v.repsM.length)||/intervalles|répétitions|tours proches/.test(v.paceHow||"")));
function lastPace(sport){const ks=Object.keys(logs).filter(k=>!k.includes("~")).filter(k=>logs[k].sport===sport&&logs[k].pace&&!isIntervalLog(logs[k])).sort();return ks.length?logs[ks.at(-1)].pace:null}
function logWidget(date,s){
  const k=iso(date);const isRun=s.run;const isGym=s.kind==="gym";
  if(!isRun&&!isGym)return null;
  const cur=logs[k]||{};
  const box=el("div",{class:"log"});
  const status=el("span",{class:"saved","aria-live":"polite"});
  const flash=t=>{status.textContent=t;clearTimeout(status._t);status._t=setTimeout(()=>status.textContent="",1800)};
  const save=(patch,msg)=>{logs[k]=Object.assign({},logs[k]||{title:s.title},patch);saveLogs();flash(msg||"Enregistré");};
  const cb=el("input",{type:"checkbox",id:"done-"+k});cb.checked=!!cur.done;
  cb.onchange=()=>{save({done:cb.checked,title:s.title},cb.checked?"Séance validée":"Validation retirée");if(cb.checked&&isRun&&!logs[k].pace)save({pace:wheelPace(),sport:sport},"Séance validée")};
  box.append(el("label",{class:"done",for:"done-"+k},cb,el("span",{text:"Séance faite"})),status);
  if(isGym){const gw=gymWidget(k,s,()=>{cb.checked=!!(logs[k]&&logs[k].done);flash("Enregistré")});
    const dt=el("details",{class:"gymdet"},el("summary",{text:"Noter mes séries ("+gymPlan(s).ex.length+" exercices)"}),gw);if(!inHome)dt.open=true;box.append(dt);return box}
  if(!isRun)return box;
  let sport=cur.sport||s.sport, unit=store.get("unit-"+sport,"minkm");
  let pace=cur.pace||lastPace(sport)||s.refPace;
  const sportSeg=el("div",{class:"seg small-seg",role:"group","aria-label":"Type de terrain"});
  const unitSeg=el("div",{class:"seg small-seg",role:"group","aria-label":"Unité de vitesse"});
  const a=el("select",{"aria-label":"Minutes ou km/h"}),b=el("select",{"aria-label":"Secondes ou dixièmes"});
  const suffix=el("span",{class:"unit"});
  const wheel=el("div",{class:"wheel"},a,el("span",{class:"sep"}),b,suffix);
  const eq=el("span",{class:"small"});
  function wheelPace(){if(unit==="minkm")return (+a.value)*60+(+b.value);const kmh=(+a.value)+(+b.value)/10;return kmh?3600/kmh:pace}
  function drawWheel(){
    if(unit==="minkm"){opts(a,2,15,1,v=>String(v),Math.min(15,Math.max(2,Math.floor(pace/60))));opts(b,0,59,1,v=>String(v).padStart(2,"0"),Math.round(pace%60)%60);wheel.querySelector(".sep").textContent="'";suffix.textContent="/km"}
    else{const kmh=3600/pace;opts(a,2,25,1,v=>String(v),Math.min(25,Math.max(2,Math.floor(kmh))));opts(b,0,9,1,v=>String(v),Math.round((kmh%1)*10)%10);wheel.querySelector(".sep").textContent=",";suffix.textContent="km/h"}
    eq.textContent="= "+(unit==="minkm"?fr(3600/pace)+" km/h":fmtPace(pace)+"/km");
    [...sportSeg.children].forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===sport));
    [...unitSeg.children].forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===unit));
  }
  [["route","Route"],["trail","Trail"]].forEach(([v,t])=>sportSeg.append(el("button",{type:"button","data-v":v,text:t,onclick:()=>{sport=v;unit=store.get("unit-"+sport,"minkm");drawWheel();if(logs[k]&&logs[k].done)save({sport})}})));
  [["minkm","min/km"],["kmh","km/h"]].forEach(([v,t])=>unitSeg.append(el("button",{type:"button","data-v":v,text:t,onclick:()=>{unit=v;store.set("unit-"+sport,v);drawWheel()}})));
  const onWheel=()=>{pace=wheelPace();cb.checked=true;save({pace:Math.round(pace),sport,done:true,title:s.title},"Vitesse enregistrée");drawWheel()};
  a.onchange=onWheel;b.onchange=onWheel;
  const dist=el("input",{type:"number",inputmode:"decimal",step:"0.01",min:"0",placeholder:"km",id:"dist-"+k,value:cur.dist??""});
  const dplus=el("input",{type:"number",inputmode:"numeric",step:"10",min:"0",placeholder:"m",id:"dplus-"+k,value:cur.dplus??""});
  const rpe=el("select",{id:"rpe-"+k});rpe.append(el("option",{value:"",text:"—"}));for(let i=1;i<=10;i++)rpe.append(el("option",{value:String(i),text:String(i)}));rpe.value=cur.rpe?String(cur.rpe):"";
  const num=v=>v===""?null:+v;
  dist.onchange=()=>save({dist:num(dist.value)});dplus.onchange=()=>save({dplus:num(dplus.value)});rpe.onchange=()=>save({rpe:num(rpe.value)});
  const rt=s.kind==="hard"?repType(s):null;let repsIn=null;
  if(rt){const cur2=cur.repsM||[];repsIn=el("input",{type:"text",id:"reps-"+k,inputmode:"text",placeholder:rt.dist?"ex. 1'32 1'30 1'31":"allure de chaque rép. ex. 4'05 4'02",
      value:cur2.length?cur2.map(r=>rt.dist?fmtPace(r.t):fmtPace(r.t/(r.d/1000))).join(" "):""});
    repsIn.onchange=()=>{const v=parseRepTimes(repsIn.value).filter(x=>x>0);
      const reps=v.map(x=>rt.dist?{d:rt.dist,t:x,hr:null}:{d:Math.round(rt.sec/x*1000),t:rt.sec,hr:null});
      const patch={repsM:reps};if(reps.length){patch.done=true;cb.checked=true;if(!(logs[k]&&logs[k].garmin))patch.pace=Math.round(repStats(reps).avg)}
      save(patch,reps.length?reps.length+" répétitions enregistrées":"Répétitions effacées");if(patch.pace){pace=patch.pace;drawWheel()}const card=box.parentElement;if(card){const old=card.querySelector(".reps");if(old)old.remove();const rb=repsBox(date,s);if(rb)card.insertBefore(rb,card.querySelector(".nutri")||box)}}}
  const det=el("details",{class:"more"},el("summary",{text:rt?"Répétitions, distance, D+ et ressenti":"Distance, D+ et ressenti (facultatif)"}),
    el("div",{class:"fields"},
      ...(rt?[el("label",{for:"reps-"+k},el("span",{text:rt.dist?"Temps par "+rt.key:"Allure par rép. ("+rt.key+")"}),repsIn)]:[]),
      el("label",{for:"dist-"+k},el("span",{text:"Distance (km)"}),dist),
      el("label",{for:"dplus-"+k},el("span",{text:"D+ (m)"}),dplus),
      el("label",{for:"rpe-"+k},el("span",{text:"Ressenti (1-10)"}),rpe)),
    el("p",{class:"small",text:"Ressenti 8 à 10 = effort à fond : avec la distance, la séance sert de référence pour tes temps théoriques."}));
  box.append(el("div",{class:"logrow"},el("span",{class:"lbl",text:"Vitesse moyenne"}),sportSeg,unitSeg),el("div",{class:"logrow"},wheel,eq),det);
  drawWheel();
  return box;
}


/* ---------- Musculation : exercices, cibles et saisie ---------- */
const GYM=PLAN.GYM;
const HOME=PLAN.HOME;
const GYM_ALL=Object.values(GYM).concat(Object.values(HOME)).flat().filter((x,i,arr)=>arr.findIndex(y=>y.id===x.id)===i);
const LIGHT_A=["squat","stepup","mollets"];
function gymPlan(s){const type=s.noLegs?"B":(s.gymType||(/Salle B/.test(s.title)?"B":"A"));
  if(s.home){const light=!!s.homeLight;let ex=HOME[type];if(light&&type==="A")ex=ex.filter(e=>PLAN.LIGHT_HA.includes(e.id));return{type,light,ex,home:true}}
  const light=/60 %/.test(s.text);
  let ex=GYM[type];if(light&&type==="A")ex=ex.filter(e=>LIGHT_A.includes(e.id));return{type,light,ex}}
/* ---------- Salle ou maison : choix par jour (ou par défaut) ---------- */
let homeDays=store.json("homeDays",{});
const isHome=date=>{const v=homeDays[iso(date)];return v!=null?v:store.get("gymDefault","salle")==="maison"};
function setHome(date,v){homeDays[iso(date)]=v;store.setJson("homeDays",homeDays);uploadIcs();show()}
function applyHome(s){
  const type=s.gymType||"A";const light=/60 %/.test(s.text);
  Object.assign(s,{home:true,homeLight:light,salle:{title:s.title,dur:s.dur},title:"Footing + renfo maison · "+PLAN.GYM_NAMES[type],dur:light?"50 min":"1 h 05",
    text:"Footing "+(light?"25-30":"30-40")+" min en Z2, puis renfo maison "+(light?"(semaine allégée) ":"")+"(25-30 min) : "+PLAN.homeLines(type,light)+". Matériel : une chaise, un sac à dos lesté (livres, bouteilles), un tapis. Puis 5 min de mobilité."});
}
function lastGym(id,beforeKey){const ks=Object.keys(logs).filter(k=>k<beforeKey&&logs[k].gym&&logs[k].gym[id]&&logs[k].gym[id].some(x=>x&&x.r)).sort();
  if(!ks.length)return null;return{key:ks.at(-1),sets:logs[ks.at(-1)].gym[id].filter(x=>x&&x.r)}}
const r25=x=>Math.round(x/2.5)*2.5;
function gymTarget(e,key,light){
  const last=lastGym(e.id,key);let kg=e.start,lo=e.lo,hi=e.hi,sets=e.sets,first=!last,up=false;
  if(last){const maxKg=Math.max(...last.sets.map(x=>+x.kg||0));kg=maxKg;
    const allHi=last.sets.length>=e.sets&&last.sets.every(x=>(+x.r||0)>=e.hi&&(+x.kg||0)>=maxKg);
    if(allHi){if(e.inc>0){kg=maxKg+e.inc;up=true}else{const best=Math.max(...last.sets.map(x=>+x.r||0));lo=hi=best+(e.unit.startsWith("s")?5:1);up=true}}}
  if(light){kg=e.inc>0&&kg>0?r25(kg*0.6):kg;sets=Math.max(2,sets-1)}
  return{sets,lo,hi,kg,first,up};
}
const fmtKg=x=>(Math.round(x*10)/10).toString().replace(".",",");
function gymWidget(k,s,onAny,preview){
  const {ex,light,type}=gymPlan(s);
  const wrap=el("div",{class:"gym"},el("div",{class:"eyebrow",text:"Séance "+type+(s.home?" maison":"")+(light?" allégée (60 % de la charge)":"")+(preview?" · aperçu, à remplir le jour J":" · noter tes séries")}));
  ex.forEach(e=>{
    const t=gymTarget(e,k,light);
    const reps=t.lo===t.hi?String(t.lo):t.lo+"-"+t.hi;
    const tgt=t.sets+" × "+reps+" "+e.unit+(t.kg>0?" · "+fmtKg(t.kg)+" kg":e.inc>0?" · poids du corps":"");
    const row=el("div",{class:"gex"});
    row.append(el("div",{class:"gname"},el("b",{text:e.name}),el("span",{class:"gtgt",text:"Visé : "+tgt+(t.up?" ↑":"")+(t.first&&e.inc>0?" (1re fois : ajuste la charge)":"")}),el("span",{class:"gtip",text:e.tip})));
    const cur=(logs[k]&&logs[k].gym&&logs[k].gym[e.id])||[];
    const setsBox=el("div",{class:"gsets"});const inputs=[];
    for(let i=0;i<t.sets;i++){
      const r=el("input",{type:"number",inputmode:"numeric",min:"0",step:"1",placeholder:String(t.hi),"aria-label":e.name+" série "+(i+1)+" "+e.unit,value:cur[i]&&cur[i].r!=null?cur[i].r:""});
      const w=el("input",{type:"number",inputmode:"decimal",min:"0",step:"0.5",placeholder:fmtKg(t.kg).replace(",","."),"aria-label":e.name+" série "+(i+1)+" kg",value:cur[i]&&cur[i].kg!=null?cur[i].kg:""});
      const save=()=>{logs[k]=logs[k]||{title:s.title};logs[k].gym=logs[k].gym||{};const arr=logs[k].gym[e.id]||[];
        arr[i]={r:r.value===""?null:+r.value,kg:w.value===""?(r.value===""?null:t.kg):+String(w.value).replace(",",".")};logs[k].gym[e.id]=arr;
        if(r.value!=="")logs[k].done=true;saveLogs();onAny()};
      r.onchange=save;w.onchange=save;inputs.push([r,w]);if(preview){r.disabled=true;w.disabled=true}
      setsBox.append(el("label",{class:"gset"},el("span",{class:"sn",text:"S"+(i+1)}),r,el("span",{class:"x",text:"×"}),w,el("span",{class:"u",text:"kg"})));
    }
    const fill=el("button",{type:"button",class:"chip",text:"= visé",title:"Remplir avec la cible"});
    fill.onclick=()=>{inputs.forEach(([r,w],i)=>{if(r.value==="")r.value=t.hi;if(w.value==="")w.value=t.kg;r.dispatchEvent(new Event("change"))})};
    if(!preview)setsBox.append(fill);
    row.append(setsBox);wrap.append(row);
  });
  wrap.append(el("p",{class:"small",text:"La cible monte quand tu as fait toutes les séries au haut de la fourchette : +2,5 kg à la barre, +2 kg aux haltères, +1 rép ou +5 s au poids du corps. En semaine allégée : 60 % de la charge et une série de moins."}));
  return wrap;
}


/* ---------- Montre COROS ou Garmin (via intervals.icu et la fonction Netlify /api/sync) ---------- */
const RUN_T=new Set(["Run","TrailRun","VirtualRun"]),BIKE_T=new Set(["Ride","VirtualRide","GravelRide","MountainBikeRide","EBikeRide"]),SWIM_T=new Set(["Swim","OpenWaterSwim"]);
const PLAN_START="2026-10-19";
const HISTORY_START="2026-09-01"; /* 1re synchro : on récupère aussi l'historique récent */
let garminMap=store.json("garminMap",{});
function actSport(a){if(RUN_T.has(a.type)){const km=a.dist/1000;return a.type==="TrailRun"||(km>0&&(a.dplus||0)/km>=20)?"trail":"route"}if(BIKE_T.has(a.type))return"velo";if(SWIM_T.has(a.type))return"natation";if(HIKE_T.has(a.type))return"rando";return (a.time||0)>=1200?"autre":null}
const HIKE_T=new Set(["Hike","Walk"]);
const isRunSport=s=>s==="route"||s==="trail";
/* Allure de séance de fractionné : intervalles « work », sinon tours proches de l'allure prévue, sinon moyenne */
function targetPaceOf(s){const m=(s.text||"").match(/(\d)'(\d{2})/);return m?(+m[1])*60+(+m[2]):null}
function qualityPace(a,s){
  const laps=(a.laps||[]).filter(l=>l&&l.dist>0&&l.time>0);
  const work=laps.filter(l=>l.work);
  const sum=L=>{const d=L.reduce((x,l)=>x+l.dist,0),t=L.reduce((x,l)=>x+l.time,0);return d>0?t/(d/1000):null};
  if(work.length)return{pace:sum(work),how:"intervalles",laps:work};
  const tp=targetPaceOf(s);
  if(tp&&laps.length){const near=laps.filter(l=>{const p=l.time/(l.dist/1000);return Math.abs(p-tp)/tp<=0.08});if(near.length)return{pace:sum(near),how:"tours proches de l'allure prévue",laps:near}}
  return{pace:a.time/(a.dist/1000),how:"moyenne"};
}
const REF_RE=/\btest\b|\brace\b|compétition|competition|\bsemi\b|marathon/i;
function recordFrom(a,sport){
  const km=a.dist/1000;const r={done:true,load:a.load!=null?Math.round(a.load):null,sport,dist:Math.round(km*100)/100,dplus:Math.round(a.dplus||0),time:Math.round(a.time||0),hr:a.hr?Math.round(a.hr):null,garmin:{id:a.id,name:a.name}};
  if(isRunSport(sport))r.pace=Math.round(a.time/km);
  if(sport==="velo")r.kmh=Math.round(km/(a.time/3600)*10)/10;
  if(sport==="natation")r.p100=Math.round(a.time/(a.dist/100));
  return r;
}
function applyActivities(acts){
  let read=acts.length,upd=0,off=0;
  const byDay={};acts.forEach(a=>{if(!a||!a.date)return;const d=a.date.slice(0,10);(byDay[d]=byDay[d]||[]).push(a)});
  for(const day of Object.keys(byDay).sort()){
    const list=byDay[day].filter(a=>actSport(a)).sort((x,y)=>x.date<y.date?-1:1);
    const s=PLAN.sessionFor(parse(day),ctxFor(parse(day)));
    /* activité déjà associée : elle garde sa séance */
    const todo=[];
    for(const a of list){const k=garminMap[a.id];if(k&&logs[k]){const sp=actSport(a);const keep={rpe:logs[k].rpe,title:logs[k].title,gym:logs[k].gym,free:logs[k].free};logs[k]=Object.assign({},logs[k],recordFrom(a,sp),keep);if(!logs[k].free)fixPace(logs[k],a,s);k.includes("~")?off++:upd++}else todo.push(a)}
    const slotFree=s&&s.run&&!(logs[day]&&logs[day].garmin&&garminMap[logs[day].garmin.id]===day);
    let pick=null;
    if(slotFree){const runs=todo.filter(a=>isRunSport(actSport(a)));
      if(runs.length){pick=/Sortie longue/.test(s.title)?(runs.find(a=>a.dist>15000)||runs[0]):runs[0]}}
    for(const a of todo){
      const sp=actSport(a);
      if(a===pick){const prev=logs[day]||{};logs[day]=Object.assign({},prev,recordFrom(a,sp),{title:s.title,rpe:prev.rpe||(s.kind==="race"||REF_RE.test(a.name||"")?9:null)});fixPace(logs[day],a,s);garminMap[a.id]=day;upd++}
      else{const k=day+"~g"+a.id;const prev=logs[k]||{};logs[k]=Object.assign({},prev,recordFrom(a,sp),{free:true,title:a.name||"Activité",rpe:prev.rpe||(REF_RE.test(a.name||"")?9:null)});fixPace(logs[k],a,null);garminMap[a.id]=k;off++}
    }
  }
  saveLogs();store.setJson("garminMap",garminMap);
  return{read,upd,off};
}
function fixPace(rec,a,s){
  if(!isRunSport(rec.sport))return;
  const det=detectReps(a.laps||[],s);
  rec.avgPace=Math.round(a.time/(a.dist/1000));delete rec.noReps;
  if(det){rec.reps=det.work.slice(0,40).map(l=>({d:Math.round(l.dist),t:Math.round(l.time),hr:l.hr?Math.round(l.hr):null}));rec.repKey=det.key;rec.recov=det.recov;rec.repWhy=det.why;
    rec.pace=Math.round(repStats(rec.reps).avg);rec.paceHow="répétitions";return}
  delete rec.reps;delete rec.repKey;delete rec.recov;delete rec.paceHow;
  if(s&&s.kind==="hard"){
    {const q=qualityPace(a,s);rec.pace=Math.round(q.pace);rec.paceHow=q.how;
      if(q.laps&&q.laps.length){rec.reps=q.laps.slice(0,40).map(l=>({d:Math.round(l.dist),t:Math.round(l.time),hr:l.hr?Math.round(l.hr):null}))}else rec.noReps=true}}
}
/* Lecture des tours de la montre (bouton tour) : on cherche la suite « effort / récup » qui se répète,
   ex. échauffement en 2-3 tours, puis 400 m rapide / 1 min de récup × 8, puis retour au calme. */
function recovOf(s){const m=((s&&s.text)||"").match(/récup\s*(\d+)'(\d{2})?|récup\s*(\d+)\s*s\b/);return m?(m[3]?+m[3]:(+m[1])*60+(+(m[2]||0))):null}
function detectReps(laps,s){
  const L=(laps||[]).filter(l=>l&&l.time>0&&l.dist>=0);if(L.length<4)return null;
  const pace=l=>l.dist>0?l.time/(l.dist/1000):1e9;const near=(x,y,t)=>Math.abs(x-y)<=t*y;
  const rt=s?repType(s):null,R=recovOf(s);
  let best=null;
  for(let i=0;i<L.length;i++){const w0=L[i];if(w0.dist<100||w0.time<15)continue;
    const byTime=rt&&rt.sec&&near(w0.time,rt.sec,0.12);
    const same=w=>w.dist>=100&&(byTime?near(w.time,w0.time,0.1):near(w.dist,w0.dist,0.12))&&near(pace(w),pace(w0),byTime?0.15:0.12);
    /* alternance effort / récup */
    let k=0,rests=[];for(let j=i;j<L.length&&same(L[j]);j+=2){
      const r=L[j+1];
      if(r&&!(pace(r)>pace(L[j])*1.2||r.dist<0.6*L[j].dist))break;
      if(r&&rests.length&&!near(r.time,rests[0],0.45)&&j+2<L.length&&same(L[j+2]))break;
      k++;if(r)rests.push(r.time);
      if(j+2<L.length&&!same(L[j+2]))break}
    const work=[];for(let j=i,c=0;c<k;j+=2,c++)work.push(L[j]);
    const sc=k+(R&&rests.length&&near(median(rests),R,0.35)?0.5:0)+(rt&&rt.dist&&near(w0.dist,rt.dist,0.12)?0.5:0);
    if(k>=3||(k>=2&&rt&&rt.n<=3)){if(!best||sc>best.sc)best={sc,work,rests,byTime}}
  }
  if(!best)return null;
  const md=median(best.work.map(l=>l.dist)),mt=median(best.work.map(l=>l.time));
  let key;
  if(rt&&rt.dist&&near(md,rt.dist,0.15))key=rt.key;
  else if(rt&&rt.sec&&near(mt,rt.sec,0.15))key=rt.key;
  else if(best.byTime)key=Math.round(mt/60)+" min";
  else key=kmTxt(md<1000?Math.round(md/50)*50:Math.round(md/100)*100);
  const recov=best.rests.length?Math.round(median(best.rests)):null;
  return{work:best.work,key,recov,why:best.work.length+" × "+key+(recov?" avec "+fmtPace(recov)+" de récup":"")+" repérés dans tes tours"};
}
const median=a=>{const b=[...a].sort((x,y)=>x-y);const n=b.length;return n?(n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2):0};
/* ---------- Fractionné : répétitions, allure moyenne et évolution par type de séance ---------- */
const kmTxt=d=>d%1000===0?d/1000+" km":d>=1000?String(d/1000).replace(".",",")+" km":d+" m";
function repType(s){const t=(s&&s.text)||"";let m=t.match(/(\d+)\s*×\s*(\d+(?:[.,]\d+)?)\s*(km|m)\b/);
  if(m){const d=Math.round(parseFloat(m[2].replace(",","."))*(m[3]==="km"?1000:1));return{key:kmTxt(d),dist:d,n:+m[1]}}
  m=t.match(/(\d+)\s*×\s*(\d+)\s*(?:'|min)(?!\d)/);if(m)return{key:m[2]+" min",sec:(+m[2])*60,n:+m[1]};
  m=t.match(/(\d+)\s*×\s*(\d+)\s*s\b/);if(m)return{key:m[2]+" s",sec:+m[2],n:+m[1]};return null}
function repsOf(rec){const r=rec&&(rec.reps&&rec.reps.length?rec.reps:rec.repsM);return r&&r.length?r:null}
function repStats(reps){const ps=reps.map(r=>r.t/(r.d/1000));const D=reps.reduce((a,r)=>a+r.d,0),T=reps.reduce((a,r)=>a+r.t,0);const hrs=reps.filter(r=>r.hr).map(r=>r.hr);
  return{n:reps.length,avg:T/(D/1000),best:Math.min(...ps),worst:Math.max(...ps),first:ps[0],last:ps.at(-1),hr:hrs.length?Math.round(hrs.reduce((a,b)=>a+b,0)/hrs.length):null,ps}}
/* Toutes les séances de qualité notées (montre ou saisie), avec leur type */
function qualityHistory(){const out=[];
  for(const[k,v]of Object.entries(logs)){if(!v||!v.done)continue;const reps=repsOf(v);if(!reps)continue;
    const d=kd(k);const s=k.includes("~")?null:PLAN.sessionFor(d,ctxFor(d));const rt=repType(s);const key=v.repKey||(rt&&rt.key);if(!key)continue;
    out.push({k,d,key,st:repStats(reps),target:rt&&rt.key===key?targetPaceOf(s):null,title:v.title||(s&&s.title)||"",src:v.reps&&v.reps.length?"montre":"saisie"})}
  return out.sort((a,b)=>a.k<b.k?-1:1)}
const sgn=x=>(x>0?"+":x<0?"−":"±")+Math.abs(Math.round(x))+" s/km";
function repsBox(date,s){
  const k=iso(date);const rec=logs[k];const reps=repsOf(rec);const rt0=repType(s);if(!reps)return null;
  const key=(rec.reps&&rec.reps.length&&rec.repKey)||(rt0&&rt0.key);const rt=key?{key,sec:/ (min|s)$/.test(key)?1:null}:null;
  const st=repStats(reps);const tgt=rt0&&rt0.key===key?targetPaceOf(s):null;
  const box=el("div",{class:"reps"},el("b",{text:"⏱ Répétitions"+(rt?" · "+st.n+" × "+rt.key:"")+(rt0&&rt0.key===key&&rt0.n&&rt0.n!==st.n?" (prévu "+rt0.n+")":"")+(rec.reps&&rec.reps.length?" (montre)":" (saisie)")}));
  const grid=el("div",{class:"repgrid"});
  reps.forEach((r,i)=>{const p=st.ps[i];const cls=tgt?(p<=tgt+2?"ok":p<=tgt+8?"mid":"slow"):"";
    grid.append(el("span",{class:"rep "+cls,title:"Répétition "+(i+1)},el("i",{text:String(i+1)}),el("b",{text:fmtPace(p)}),el("small",{text:(rt&&rt.sec?kmTxt(Math.round(r.d/10)*10):fmtPace(r.t))+(r.hr?" · ♥"+r.hr:"")}))) });
  box.append(grid);
  const line=["Moyenne "+fmtPace(st.avg)+"/km"+(tgt?" (cible "+fmtPace(tgt)+", "+sgn(st.avg-tgt)+")":""),"meilleure "+fmtPace(st.best),st.n>2?"dernière vs 1re "+sgn(st.last-st.first):"",st.hr?"FC moy. "+st.hr:"",rec.recov&&rec.reps&&rec.reps.length?"récup "+fmtPace(rec.recov):""].filter(Boolean).join(" · ");
  box.append(el("p",{class:"small",text:line}));
  if(rt){const prev=qualityHistory().filter(x=>x.key===rt.key&&x.k<k).at(-1);
    if(prev){const dd=st.avg-prev.st.avg;box.append(el("p",{class:"small "+(dd<=-1?"good":dd>=3?"warnt":""),text:"Séance "+rt.key+" précédente ("+shortDate(prev.d)+") : "+fmtPace(prev.st.avg)+"/km → "+sgn(dd)+(dd<=-1?" 👍":"")}))}}
  if(st.n>2&&st.last-st.first>8)box.append(el("p",{class:"small",text:"Tu as ralenti en fin de séance : pars un peu plus prudemment sur les premières répétitions."}));
  return box;
}
/* Saisie manuelle : temps de chaque répétition (« 1'32 1'30 92 ») ou allure par rép. pour les séances au temps */
function parseRepTimes(txt){return (String(txt).match(/\d+'\d{1,2}|\d+(?:[.,]\d+)?/g)||[]).map(t=>t.includes("'")?(+t.split("'")[0])*60+(+t.split("'")[1]):Math.round(parseFloat(t.replace(",","."))))}
const fmtDur=sec=>{sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+" h "+String(m).padStart(2,"0"):m+" min"};
function garminLine(rec,s){
  if(!rec||!rec.garmin)return null;
  if(isRunSport(rec.sport)&&isIntervalLog(rec)){
    const all=[rec.dist?fr(rec.dist,2)+" km":"",rec.time?fmtDur(rec.time):"",rec.avgPace?fmtPace(rec.avgPace)+"/km":"",rec.hr?"FC "+rec.hr:""].filter(Boolean).join(" · ");
    return el("p",{class:"garmin small",text:"⌚ "+rec.garmin.name+" · séance complète, échauffement et récup compris : "+all})}
  if(rec.noReps&&s&&s.kind==="hard")return el("p",{class:"garmin",text:"⌚ "+rec.garmin.name+" : répétitions non repérées dans tes tours. Appuie sur Tour au début de chaque répétition et de chaque récup (ou lance la séance depuis la montre), ou note tes temps dans « Répétitions »."});
  const parts=[rec.garmin.name,rec.dist?fr(rec.dist,2)+" km":"",rec.time?fmtDur(rec.time):"",rec.hr?"FC "+rec.hr:"",rec.dplus?rec.dplus+" m D+":""];
  if(rec.pace&&isRunSport(rec.sport))parts.push(fmtPace(rec.pace)+"/km"+(rec.paceHow&&rec.paceHow!=="moyenne"?" ("+rec.paceHow+")":""));
  if(rec.kmh)parts.push(fr(rec.kmh)+" km/h");if(rec.p100)parts.push(fmtPace(rec.p100)+"/100 m");
  if(s)parts.push("prévu "+(s.dur&&s.dur!=="—"?s.dur:s.title));
  return el("p",{class:"garmin",text:"⌚ Montre : "+parts.filter(Boolean).join(" · ")});
}
let syncing=false;
async function garminSync(manual){
  const st=document.getElementById("g-status");
  const say=t=>{if(st)st.textContent=t;store.set("gStatus",t)};
  const key=store.get("appKey","");
  if(typeof IS_PWA==="undefined"||!IS_PWA){if(manual)say("La synchro marche seulement dans l'appli en ligne (Netlify).");return}
  if(!key){if(manual)say("Entre d'abord la clé de l'appli.");return}
  if(syncing)return;syncing=true;if(manual)say("Synchronisation…");
  if(store.get("gWin","")!=="6"){store.set("gLast","0");store.set("gWin","6")} /* resynchro complète : charge d'entraînement + données de forme */
  const last=+store.get("gLast","0");
  /* Synchro auto : depuis la dernière (−3 jours). Bouton « Synchroniser » : les 21 derniers jours, pour rattraper une montre arrivée en retard sur intervals.icu */
  const full=Math.floor(Date.parse(HISTORY_START+"T00:00:00Z")/1000);
  const after=!last?full:manual?Math.max(full,Math.floor(Date.now()/1000)-21*86400):Math.floor(last/1000)-3*86400;
  try{
    const r=await fetch("/api/sync",{method:"POST",headers:{"content-type":"application/json","x-app-key":key},body:JSON.stringify({after})});
    let d={};try{d=await r.json()}catch(e){}
    if(!r.ok)throw new Error(d.error||("Erreur "+r.status));
    const res=applyActivities(d.activities||[]);applyWellness(d.wellness||[]);mergeAnswers(d.answers||{});uploadIcs();
    store.set("gLast",String(Date.now()));
    const nowS=new Date().toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
    say("Synchro du "+nowS+" : "+res.read+" activité"+(res.read>1?"s":"")+" lue"+(res.read>1?"s":"")+", "+res.upd+" séance"+(res.upd>1?"s":"")+" mise"+(res.upd>1?"s":"")+" à jour, "+res.off+" hors plan."+(res.read===0?" Si tu attendais des activités, vérifie qu'elles sont bien dans le calendrier d'intervals.icu.":""));
    show();
  }catch(e){say("Échec de la synchro : "+e.message)}
  finally{syncing=false}
}
function maybeAutoSync(){const last=+store.get("gLast","0");if(store.get("appKey","")&&Date.now()-last>30*60*1000)garminSync(false)}
function renderReglages(){
  const k=document.getElementById("g-key");k.value=store.get("appKey","");
  document.getElementById("g-status").textContent=store.get("gStatus","Pas encore synchronisé.");
  document.getElementById("ics-status").textContent=store.get("icsStatus","Calendrier pas encore envoyé.");
  renderIcs();
  const wc=document.getElementById("w-copy"),wok=document.getElementById("w-ok");
  let wcode=null;const wget=fetch("widget/chargeur.js",{cache:"no-store"}).then(r=>r.ok?r.text():null).then(t=>wcode=t).catch(()=>null);
  const fail=()=>wok.textContent="Copie impossible ici : touche « Voir le code », sélectionne tout et copie.";
  wc.onclick=()=>{try{
    if(wcode){navigator.clipboard.writeText(wcode).then(()=>wok.textContent="Code copié ✓ Colle-le dans Scriptable.",fail);return}
    if(window.ClipboardItem&&navigator.clipboard.write){navigator.clipboard.write([new ClipboardItem({"text/plain":wget.then(t=>{if(!t)throw 0;return new Blob([t],{type:"text/plain"})})})]).then(()=>wok.textContent="Code copié ✓ Colle-le dans Scriptable.",fail);return}
    fail()}catch(e){fail()}};
  document.getElementById("ics-send").onclick=()=>{document.getElementById("ics-status").textContent="Envoi…";uploadIcs(true)};
  document.getElementById("g-form").onsubmit=e=>{e.preventDefault();store.set("appKey",k.value.trim());document.getElementById("g-status").textContent="Clé enregistrée.";garminSync(true)};
  document.getElementById("g-sync").onclick=()=>garminSync(true);
  if(typeof IS_PWA==="undefined"||!IS_PWA)document.getElementById("g-status").textContent="La synchro marche seulement dans l'appli en ligne (Netlify).";
}


/* ---------- Forme, charge, adaptations ---------- */
function applyWellness(list){
  let addW=0;
  list.forEach(w=>{if(!w||!w.date)return;wellness[w.date]=Object.assign({},wellness[w.date],w);
    if(w.weight&&!weights.some(x=>x.d===w.date)){weights.push({d:w.date,kg:Math.round(w.weight*10)/10,src:"garmin"});addW++}});
  saveWell();if(addW)saveWeights();
}
const wellList=()=>Object.values(wellness).sort((a,b)=>a.date<b.date?-1:1);
const LOAD_START="2026-09-01";
function plannedMinOf(s){if(!s)return 0;if(s.kind==="race"&&s.raceDate){const pr=predictRace(raceInfo(s.raceDate));if(pr)return pr.sec/60}return PRO.parseMin(s.dur)}
function dailyLoads(){
  const L={};
  for(const [k,v] of Object.entries(logs)){if(!v.done)continue;const day=k.slice(0,10);
    let kind="easy",pm=0;
    if(!k.includes("~")){const s=PLAN.sessionFor(parse(day),ctxFor(day));if(s){kind=s.kind;pm=plannedMinOf(s)}}
    if(v.gym)kind="gym";
    L[day]=(L[day]||0)+PRO.loadOf(v,kind,pm)}
  return L;
}
let _pmc=null;
function pmcNow(){
  const L=dailyLoads();const today=iso(TODAY);
  const w0=wellness[PRO.shift(LOAD_START,-1)]||wellness[LOAD_START];
  let seed=w0&&w0.ctl!=null?{ctl:w0.ctl,atl:w0.atl}:null;
  if(!seed){let s=0,n=0;for(let i=0;i<28;i++){s+=L[PRO.shift(LOAD_START,i)]||0;n++}seed={ctl:s/n,atl:s/n}}
  _pmc=PRO.pmc(L,LOAD_START,today,seed);return _pmc;
}
function formNow(){const p=_pmc||pmcNow();const t=p.at(-1);const wk=p.at(-8)||p[0];
  return{ctl:t.ctl,atl:t.atl,tsb:t.tsb,acwr:t.ctl>1?t.atl/t.ctl:null,ramp:t.ctl-wk.ctl}}
function readinessFor(date){const k=iso(date);return SCORE.compute({date:k,ans:checkins[k],well:wellList()})}
/* Facteur de volume de la semaine en cours : régularité des 2 semaines passées, montée de charge, fatigue */
/* Séance hors plan la veille, longue (course ≥ 1 h, vélo/natation ≥ 1 h 30) ou dure (RPE ≥ 8 ou charge ≥ 100) → pas d'intensité aujourd'hui */
function extraBefore(date){
  const y=iso(addDays(date,-1));let best=null;
  for(const[k,r]of Object.entries(logs)){
    if(!k.startsWith(y+"~")||!r||!r.free||!r.done)continue;
    const sec=r.time||(isRunSport(r.sport)&&r.pace&&r.dist?r.pace*r.dist:0);
    const hard=(r.rpe>=8)||(r.load>=100);const long=sec>=(isRunSport(r.sport)?3600:5400);
    if(hard||long){const why=[long?fmtDur(sec):"",hard?(r.rpe>=8?"effort "+r.rpe+"/10":"charge "+Math.round(r.load)):""].filter(Boolean).join(", ");
      if(!best||sec>best.sec)best={sec,name:r.title||"Activité",why}}
  }
  return best;
}
/* ---------- Jours off ajustés selon ce que tu as vraiment fait ---------- */
let _dayIdx=null;
function dayIdx(){if(_dayIdx)return _dayIdx;_dayIdx={};for(const[k,v]of Object.entries(logs)){if(!v||!v.done)continue;const d=k.slice(0,10);(_dayIdx[d]=_dayIdx[d]||[]).push([k,v])}return _dayIdx}
function actSec(k,v){if(v.time)return v.time;if(v.pace&&v.dist)return v.pace*v.dist;if(v.dur)return v.dur*60;if(!k.includes("~")){const s=PLAN.sessionFor(parse(k),ctxFor(parse(k)));return s?(PRO.parseMin(s.dur)||45)*60:0}return 0}
/* activité réelle un jour donné (séance du plan faite, ou activité hors plan d'au moins 30 min) */
function didSomething(day){return (dayIdx()[day]||[]).some(([k,v])=>!k.includes("~")||actSec(k,v)>=1800)}
const keyDay=s=>s&&(s.kind==="hard"||s.kind==="race"||/Sortie longue|Sortie Z2|Sortie$/.test(s.title));
/* Grosse activité hors plan la veille (≥ 2 h 30 de sport, ou charge ≥ 150) */
function bigBefore(date){const y=iso(addDays(date,-1));let best=null;
  for(const[k,v]of (dayIdx()[y]||[])){if(!v.free)continue;const sec=actSec(k,v);if(sec>=9000||(v.load||0)>=150){if(!best||sec>best.sec)best={sec,name:v.title||"Activité"}}}return best}
function restAdjust(s,date){
  if(date<TODAY||s.kind==="race")return;
  const k=iso(date);const base=d=>PLAN.sessionFor(d,ctxFor(d));
  /* 1. Activité un jour de repos : le prochain footing ou la prochaine salle des 3 jours suivants devient le repos */
  if(s.kind==="easy"&&!keyDay(s)||s.kind==="gym"){
    for(let i=1;i<=3;i++){const r=addDays(date,-i);const br=base(r);
      if(br&&br.kind==="rest"&&r<TODAY&&didSomething(iso(r))){
        let first=null;for(let j=1;j<=3;j++){const c=addDays(r,j);const bc=base(c);if(bc&&bc.kind==="rest")break;if(bc&&(bc.kind==="gym"||(bc.kind==="easy"&&!keyDay(bc)))){first=c;break}}
        if(first&&iso(first)===k){s.planned={title:s.title,dur:s.dur};Object.assign(s,{kind:"rest",title:"Repos (décalé)",dur:"—",text:"Tu t'es entraîné "+DOW_FR[(r.getUTCDay()+6)%7].toLowerCase()+", ton jour de repos : il est décalé à aujourd'hui. Mobilité ou marche si tu veux bouger."});s.banners.push(["warn","Jour de repos décalé : tu as fait une activité "+DOW_FR[(r.getUTCDay()+6)%7].toLowerCase()])}
        break}
      if(br&&br.kind==="rest")break}
  }
  /* 2. Séance sautée : ce jour sans rien a servi de repos, le jour off qui suit reprend la séance sautée (jamais la qualité ni la sortie longue) */
  if(s.kind==="rest"&&!s.planned){
    for(let i=1;i<=3;i++){const d=addDays(date,-i);if(d>=TODAY)continue;const bd=base(d);if(!bd)continue;if(bd.kind==="rest")break;
      if(!didSomething(iso(d))&&(bd.kind==="gym"||(bd.kind==="easy"&&!keyDay(bd)))){
        Object.assign(s,{kind:bd.kind,title:bd.title+" (rattrapée)",dur:bd.dur,text:bd.text,gymType:bd.gymType,withRun:bd.withRun,run:bd.run});
        s.banners.push(["warn","Séance de "+DOW_FR[(d.getUTCDay()+6)%7].toLowerCase()+" sautée : ce jour-là t'a servi de repos, elle est reprise aujourd'hui."]);break}}
  }
  /* 3. Grosse activité hors plan la veille : repos ou footing très facile */
  const bb=bigBefore(date);
  if(bb&&s.kind!=="rest"){
    if(/Sortie longue/.test(s.title)){s.dur=PRO.scaleText(s.dur,0.7);s.text=PRO.scaleText(s.text,0.7);s.banners.push(["warn","Hier : « "+bb.name+" » ("+fmtDur(bb.sec)+") : sortie longue raccourcie de 30 %, en Z2 strict."])}
    else{s.planned={title:s.title,dur:s.dur};Object.assign(s,{kind:"easy",title:"Repos ou footing très facile",dur:"40 min",text:"Hier : « "+bb.name+" » ("+fmtDur(bb.sec)+"). Aujourd'hui repos, ou 30-40 min en Z1 si tu as envie de bouger. Pas de salle ni d'intensité."});
      s.banners.push(["warn","Grosse activité hier ("+fmtDur(bb.sec)+") : repos ou footing très facile aujourd'hui"])}}
}
function weekFactor(w){
  const s0=parse(w[1]);const cur=addDays(TODAY,-((TODAY.getUTCDay()+6)%7));
  if(iso(s0)!==iso(cur))return{f:1,why:""};
  const ws=weekStats();const prev=ws.filter(x=>x.d<s0).slice(-2);
  let f=1,why=[];
  {const W3=PLAN.weeksFor("base").filter(x=>parse(x[1])<s0&&parse(x[1])>=addDays(s0,-21));
   if(W3.length===3&&W3[0][1]>="2026-11-16"){const pl=W3.reduce((a,x)=>a+x[3],0),dn=W3.reduce((a,x)=>a+weekHours(parse(x[1])),0);
     if(pl>0&&dn/pl<0.65){f=0.85;why.push("volume des 3 dernières semaines à "+Math.round(dn/pl*100)+" % du prévu")}}}
  const p=_pmc||pmcNow();const row=p.find(x=>x.d===iso(addDays(s0,-1)));
  if(row&&row.ctl>10&&row.atl/row.ctl>1.5){f=Math.min(f,0.85);why.push("charge qui monte trop vite (ratio "+(row.atl/row.ctl).toFixed(2).replace(".",",")+")")}
  if(row&&row.tsb<-25){f=Math.min(f,0.85);why.push("fatigue accumulée (fraîcheur "+Math.round(row.tsb)+")")}
  return{f,why:why.join(", ")};
}
function raceKe(ri){return ri&&ri.dist?ri.dist+(ri.dplus||0)/100:10}
/* Récupération après course : durée de base selon le km-effort, ajustée par la montre (VFC, FC repos, sommeil) et le check-in */
function recoveryState(date){
  const k=iso(date),today=iso(TODAY),asOf=k<today?k:today;let best=null,wl=null;
  PLAN.activeRaces(ctxFor(date)).forEach(r=>{if(r[0]>=k)return;const i=Math.round((date-parse(r[0]))/864e5);if(i<1||i>42)return;
    const ke=raceKe(raceInfo(r[0]));const N0=PRO.recoveryDays(ke);if(i>N0+Math.max(1,Math.ceil(N0*0.5)))return;
    const rp=PRO.recoveryPlan({raceDate:r[0],ke,asOf,well:wl||(wl=wellList()),checkins});
    if(i<=rp.N&&(!best||r[0]>best.date))best={date:r[0],name:r[1],i,N:rp.N,rp,note:PRO.recoveryNote(rp)}});
  return best;
}
/* Séance effective : plan + récup après course + volume ajusté + forme du jour */
function effSession(date,noReady){
  const s0=PLAN.sessionFor(date,ctxFor(date));if(!s0)return s0;
  let s=Object.assign({},s0);s.banners=[];
  if(s.kind==="gym"&&s.gymType&&isHome(date))applyHome(s);
  const rec=recoveryState(date);
  if(rec&&s.kind!=="race"&&s.kind!=="rest"){
    const early=rec.i<=Math.ceil(rec.N/2);
    if(s.kind==="hard")Object.assign(s,{kind:"easy",title:"Footing de récupération",dur:"35 min",text:"Récupération après "+rec.name+" : 30-40 min en Z1, sans intensité."});
    else if(s.kind==="gym"&&early)Object.assign(s,{title:"Mobilité (récup)",dur:"20 min",text:"Récupération après course : mobilité douce, pas de charge."});
    else if(s.kind==="easy")Object.assign(s,{dur:PRO.scaleText(s.dur,early?0.5:0.75),text:PRO.scaleText(s.text,early?0.5:0.75)+" En Z1-Z2 seulement."});
    s.banners.push(["warn","Récupération après "+rec.name+" : jour "+rec.i+"/"+rec.N+" (pas d'intensité)"+(rec.rp.delta?" · ⌚ "+(rec.rp.delta<0?"raccourcie de "+(-rec.rp.delta):"prolongée de "+rec.rp.delta)+" j d'après ta montre":"")]);
  }
  const xb=date>=TODAY&&!rec&&!bigBefore(date)?extraBefore(date):null;
  if(xb&&s.kind==="hard"){s.planned={title:s.title,dur:s.dur};Object.assign(s,{kind:"easy",title:"Footing facile",dur:"40 min",text:"Hier : « "+xb.name+" » ("+xb.why+") en plus du plan. La séance intense est remplacée par 40 min en Z1-Z2 pour ne pas empiler la fatigue. Elle n'est pas rattrapée : la suivante reprend normalement."});
    s.banners.push(["warn","Séance hors plan hier ("+xb.why+") : qualité remplacée par un footing facile"])}
  if(date>=TODAY&&(s.kind==="easy"||s.kind==="hard")&&s.dur!=="—"&&!rec){const wf=weekFactor(s.week);
    if(wf.f!==1){s.dur=PRO.scaleText(s.dur,wf.f);s.text=PRO.scaleText(s.text,wf.f);s.banners.push(["warn","Semaine allégée de "+Math.round((1-wf.f)*100)+" % : "+wf.why])}}
  restAdjust(s,date);
  if(s.movedFrom)s.banners.push(["good","Séance du "+s.movedFrom.toLowerCase()+", déplacée ici parce que ton jour off est le "+s.movedFrom.toLowerCase()+" cette semaine"]);
  if(date>=TODAY)weatherAdapt(s,date);
  examAdapt(s,date);
  if(!noReady&&iso(date)===iso(TODAY)){const r=readinessFor(TODAY);
    if(r.answered||r.rhr||r.hrv){const ri=s.raceDate?raceInfo(s.raceDate):null;const ad=SCORE.adapt(Object.assign({},s,{prio:ri&&ri.prio}),r.level,r.pain);
      if(ad){s.planned={title:s.title,dur:s.dur};if(s.home&&ad.title)ad.title=ad.title.replace("Salle sans les jambes","Renfo maison sans les jambes");Object.assign(s,ad);s.adapted=r.level;s.banners.push([r.level==="rouge"||r.pain>=2?"bad":"warn",ad.flag+" · forme "+r.score+"/100"])}}}
  return s;
}


/* ---------- Forme du jour : réponses, envoi au serveur ---------- */
function mergeAnswers(srv){let ch=false;for(const[d,v]of Object.entries(srv)){if(!v)continue;const c=checkins[d];if(!c||(v.at||0)>(c.at||0)){checkins[d]=Object.assign({},v);ch=true}}if(ch)saveCheckins()}
async function postAnswer(date,ans){
  const key=store.get("appKey","");if(typeof IS_PWA==="undefined"||!IS_PWA||!key)return;
  try{await fetch("/api/well",{method:"POST",headers:{"content-type":"application/json","x-app-key":key},body:JSON.stringify(Object.assign({date},ans))})}catch(e){}
}
/* ---------- Météo (Open-Meteo, sans clé) ---------- */
const COORD={t:[43.23,0.08],p:[45.18,0.72]};
let meteo=store.json("meteo2",{});
async function loadMeteo(){
  if(meteo.at&&Date.now()-meteo.at<3*3600e3)return;
  const out={at:Date.now()};
  for(const [k,[la,lo]] of Object.entries(COORD)){try{const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+la+"&longitude="+lo+"&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=Europe%2FParis&forecast_days=14");
    if(r.ok){const j=await r.json();const D=j.daily;out[k]={};(D.time||[]).forEach((d,i)=>out[k][d]={tmax:D.temperature_2m_max[i],tmin:D.temperature_2m_min[i],app:D.apparent_temperature_max[i],rain:D.precipitation_sum[i],snow:D.snowfall_sum[i],wind:D.wind_speed_10m_max[i],gust:D.wind_gusts_10m_max[i],code:D.weather_code[i]})}}catch(e){}}
  meteo=out;store.setJson("meteo2",meteo);
}
function wxFor(date){const m=meteo[siteFor(date)];const w=m&&m[iso(date)];return w&&typeof w==="object"?w:null}
function tempFor(date){const w=wxFor(date);return w&&w.tmax!=null?w.tmax:null}
/* ---------- Météo : ajuste l'allure et la sécurité, jamais le volume ----------
Chaleur : ~0,4 % plus lent par °C ressenti au-dessus de 18 °C (fractionné). Orage : pas d'altitude. Vent fort : à la sensation. Gel/neige : pas de descente technique. Pluie : on garde. */
function shiftTargetPaces(text,f){return String(text).replace(/à (\d)'(\d{2})(?:-(\d)'?(\d{2}))?/g,(m,a,b,c,d)=>{const g=(x,y)=>{const p=(+x)*60+(+y);return fmtPace(p+f(p))};return "à "+g(a,b)+(c?"-"+g(c,d):"")})}
function weatherAdapt(s,date){
  const w=wxFor(date);if(!w||!s||s.cross||!(s.kind==="hard"||s.kind==="easy"||s.kind==="race"))return;
  const feels=w.app!=null?w.app:w.tmax;const mountain=siteFor(date)==="t"&&(/Sortie|trail|D\+|côte|montagne/i.test(s.title+" "+s.text));
  if(w.code>=95){s.banners.push(["bad",mountain?"⛈️ Orage prévu : pas de crête ni d'altitude. Fais la sortie en vallée, en côtes près d'un abri ou sur tapis, et surveille le ciel.":"⛈️ Orage prévu : cours avant ou après, pas pendant."])}
  if(feels>=22&&s.kind!=="race"){const pct=Math.min(0.08,(feels-18)*0.004);
    if(s.kind==="hard"&&/à \d'\d{2}/.test(s.text)){const ref=targetPaceOf(s)||240;const sec=Math.round(ref*pct);s.text=shiftTargetPaces(s.text,p=>Math.round(p*pct));
      s.banners.push(["warn","🌡️ Chaleur ("+Math.round(feels)+" °C ressentis) : allures cibles ralenties de "+sec+" s/km. Cours tôt le matin et bois régulièrement."])}
    else s.banners.push(["warn","🌡️ Chaleur ("+Math.round(feels)+" °C ressentis) : reste en Z2 au cardio, l'allure baissera, c'est normal. Pars tôt et emporte de l'eau."])}
  else if(feels>=22&&s.kind==="race")s.banners.push(["warn","🌡️ Chaleur ("+Math.round(feels)+" °C ressentis) : pars plus lentement que prévu, bois et sale plus que d'habitude."]);
  if(s.kind==="hard"&&(w.gust>=55||w.wind>=35))s.banners.push(["warn","💨 Vent fort (rafales "+Math.round(w.gust||w.wind)+" km/h) : fractionné à la sensation d'effort sur une boucle abritée, sans viser l'allure contre le vent."]);
  if((w.snow>0||(w.tmin<=0&&w.rain>=0.5))&&mountain)s.banners.push(["warn","🧊 Gel ou neige : évite les descentes techniques et les sentiers gelés ; route ou côtes à la place."]);
  else if(feels<=0&&s.kind==="hard")s.banners.push(["warn","🥶 Froid ("+Math.round(feels)+" °C ressentis) : échauffement plus long (15-20 min) et couches à retirer."]);
  if(w.rain>=5&&w.code<95)s.banners.push(["good","🌧️ Pluie ("+Math.round(w.rain)+" mm) : on garde la séance, c'est de l'entraînement spécifique Diag. Veste, crème anti-frottements aux pieds, chaussettes sèches après."]);
}
const tempCat=t=>t==null?"doux":t<10?"frais":t<20?"doux":t<27?"chaud":"tres_chaud";
/* ---------- Nutrition du jour (calculée pour chaque séance) ---------- */
function sessionNutrition(s,date){
  if(!s||s.kind==="rest"||s.kind==="gym"||s.cross||s.dur==="—")return null;
  let min=plannedMinOf(s);if(!min)return null;
  const isTrail=s.kind==="race"?(s.raceDate&&(raceInfo(s.raceDate)||{}).terrain!=="route"):(/Sortie/.test(s.title)&&siteFor(date)==="t");
  let kmh=s.kind==="race"&&s.raceDate&&predictRace(raceInfo(s.raceDate))?predictRace(raceInfo(s.raceDate)).kmh:s.kind==="hard"?12.5:isTrail?8:11;
  const dist=kmh*min/60;const t=tempFor(date);
  const r=NUTRI.compute({sport:isTrail?"trail":"route",dist,dplus:0,speedKmh:kmh,effort:s.kind==="race"?"competition":s.kind==="hard"?"tempo":"endurance",temp:tempCat(t),context:s.kind==="race"?"course":"entrainement",gut:(NI&&NI.gut)||"debutant",weight:latestWeight(),sweat:0});
  const W=latestWeight();const parts=[];
  if(r.carb.target){parts.push(r.carb.target+" g/h de glucides, 1er gel à "+NUTRI.hm(r.carb.start)+" puis toutes les 20 min")}
  else parts.push("rien à manger pendant ("+(min<45?"moins de 45 min":"moins de 75 min")+")");
  if(r.fluid.needed)parts.push("eau "+r.fluid.lo+"-"+r.fluid.hi+" ml/h");else parts.push("eau : bois avant et après");
  if(r.sodium.needed)parts.push("sel "+r.sodium.lo+"-"+r.sodium.hi+" mg/h");
  if(s.kind==="race")parts.push("caféine ~"+Math.round(W*3/10)*10+" mg 45-60 min avant (3 mg/kg, si testée)");
  const before=min>=90?"Avant : "+Math.round(W*2/10)*10+"-"+Math.round(W*3/10)*10+" g de glucides 3-4 h avant":"Avant : repas normal 2-3 h avant";
  const after=min>=90||s.kind==="hard"||s.kind==="race"?"Après : "+Math.round(W/10)*10+" g de glucides + "+Math.round(W*0.3/5)*5+" g de protéines dans l'heure":"Après : repas normal";
  return{line:parts.join(" · "),before,after,temp:t,why:r.why};
}
/* ---------- Calendrier personnel (.ics) envoyé au serveur ---------- */
const ICS_DAYS=90;
function buildIcs(){
  const esc=SCORE.esc,fold=SCORE.fold;const ymd=d=>iso(d).replace(/-/g,"");
  const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z");
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Prepa Diag 2030//FR","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Prépa Diag","X-WR-TIMEZONE:Europe/Paris","REFRESH-INTERVAL;VALUE=DURATION:PT1H","X-PUBLISHED-TTL:PT1H"];
  const [,end]=PLAN.range(mode);
  /* Fenêtre glissante (J−7 → J+90) pour un fichier léger ; au-delà, seulement les jours de course. L'appli le renvoie quand il change. */
  const horizon=addDays(TODAY,ICS_DAYS);
  for(let d=addDays(TODAY,-7);d<=end;d=addDays(d,1)){
    if(d>horizon&&!PLAN.raceOn(d,ctxFor(d)))continue;
    const s=effSession(d,true);if(!s||s.kind==="rest")continue;
    const w=s.week;const sp=siteFor(d);const n=sessionNutrition(s,d);
    const summary=(s.kind==="race"?"🏁 ":s.kind==="gym"?"💪 ":s.kind==="hard"?"⚡ ":"🏃 ")+s.title+(s.dur&&s.dur!=="—"&&s.kind!=="race"?" ("+s.dur+")":"");
    let desc=(sp==="t"?"Tarbes (école)":"Périgueux (entreprise)")+" · semaine "+w[0]+" · "+w[2]+"\n"+s.text;
    (s.banners||[]).forEach(b=>desc+="\n"+b[1]);
    if(s.note)desc+="\n"+s.note;
    if(s.raceDate){const ru=raceInfo(s.raceDate);if(ru&&ru.url&&d>=TODAY)desc+="\n🔗 "+(ru.urlLabel||"Inscription")+" : "+ru.url}
    if(s.kind==="gym"){const gp=gymPlan(s);desc+="\n\n💪 Exercices"+(gp.light?" (semaine allégée)":"")+" :";
      gp.ex.forEach(e=>{const t=gymTarget(e,iso(d),gp.light);desc+="\n- "+e.name+" : "+t.sets+" × "+(t.lo===t.hi?t.lo:t.lo+"-"+t.hi)+" "+e.unit+(t.kg>0?" · "+fmtKg(t.kg)+" kg":e.inc>0?" · poids du corps":"")})}
    if(n)desc+="\n\n🍌 Nutrition"+(n.temp!=null?" ("+Math.round(n.temp)+" °C prévus)":"")+" : "+n.line+"\n"+n.before+"\n"+n.after;
    const ri=s.raceDate?raceInfo(s.raceDate):null;
    L.push("BEGIN:VEVENT","UID:"+ymd(d)+"@prepa-diag-2030","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+ymd(d),"DTEND;VALUE=DATE:"+ymd(addDays(d,1)),
      "SUMMARY:"+esc(summary),"DESCRIPTION:"+esc(desc),"TRANSP:TRANSPARENT",
      "X-PREPA-KIND:"+s.kind,"X-PREPA-TITLE:"+esc(s.title),"X-PREPA-DUR:"+esc(s.dur||""),"X-PREPA-TEXT:"+esc(s.text||""),"X-PREPA-SITE:"+sp,(ri&&ri.prio?"X-PREPA-PRIO:"+ri.prio:"X-PREPA-PRIO:"),"END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n")+"\r\n";
}
let icsTimer=null;
/* Empreinte du calendrier (hors DTSTAMP) : on n'envoie que s'il a changé, pour économiser les crédits Netlify */
function icsHash(t){t=t.replace(/\r\nDTSTAMP:[^\r]*/g,"");let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)+"."+t.length}
function uploadIcs(force){clearTimeout(icsTimer);icsTimer=setTimeout(async()=>{
  const key=store.get("appKey","");if(typeof IS_PWA==="undefined"||!IS_PWA||!key)return;
  try{await loadMeteo();const body=buildIcs();const h=icsHash(body);
    if(!force&&h===store.get("icsHash","")){return}
    const r=await fetch("/api/ics",{method:"POST",headers:{"content-type":"text/calendar","x-app-key":key},body});
    if(r.ok)store.set("icsHash",h);
    let msg="";try{msg=(await r.json()).error||""}catch(e){}
    store.set("icsStatus",r.ok?"Calendrier envoyé le "+new Date().toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"Calendrier non envoyé : "+(msg||"erreur "+r.status))}
  catch(e){store.set("icsStatus","Calendrier non envoyé : "+e.message)}
  const el2=document.getElementById("ics-status");if(el2)el2.textContent=store.get("icsStatus","");
},800)}

/* ---------- Fiche séance ---------- */
function fillCard(c,date,withWeek){
  c.innerHTML="";
  const s=effSession(date);
  if(!s){c.append(el("p",{text:"Pas de séance prévue ce jour-là dans cette version du plan."}));return}
  const w=s.week;
  c.append(el("div",{},el("div",{class:"eyebrow",text:fmtDate(date)+" · semaine "+w[0]}),el("h3",{text:s.title})));
  const pills=el("div",{class:"pills"});const cls={hard:"hard",race:"race",easy:"easy"}[s.kind]||"";
  [[s.dur,cls],[SITE[siteFor(date)],""],[w[2],""]].forEach(([t,k])=>{if(t&&t!=="—")pills.append(el("span",{class:"pill "+k,text:t}))});
  c.append(pills);(s.banners||[]).forEach(([lv,t])=>c.append(el("p",{class:"banner "+lv,text:t})));
  if(s.planned)c.append(el("p",{class:"small",text:"Prévu à l'origine : "+s.planned.title+" ("+s.planned.dur+")"}));
  {const s0=PLAN.sessionFor(date,ctxFor(date));if(s0&&s0.kind==="gym"&&s0.gymType&&s.kind==="gym"){const h=isHome(date);const def=store.get("gymDefault","salle")==="maison";
    const seg=el("div",{class:"seg small-seg",role:"group","aria-label":"Salle ou maison"},
      el("button",{type:"button","aria-pressed":String(!h),text:"🏋️ Salle",onclick:()=>setHome(date,false)}),
      el("button",{type:"button","aria-pressed":String(h),text:"🏠 Course + maison",onclick:()=>setHome(date,true)}));
    const dflt=el("button",{type:"button",class:"linkbtn",text:def?"Par défaut : maison (repasser à la salle par défaut)":"Toujours la version maison par défaut",
      onclick:()=>{store.set("gymDefault",def?"salle":"maison");homeDays={};store.setJson("homeDays",homeDays);uploadIcs();show()}});
    c.append(el("div",{class:"homesw"},seg,dflt))}}
  c.append(el("p",{text:s.text}));
  if(s.note)c.append(el("p",{class:"note",text:s.note}));
  if(s.raceDate){const ru=raceInfo(s.raceDate);if(ru&&ru.url&&date>=TODAY)c.append(el("p",{class:"note"},"🔗 ",el("a",{href:ru.url,target:"_blank",rel:"noopener",text:ru.urlLabel||"Inscription"})))}
  if(s.kind==="hard"||repsOf(logs[iso(date)])){const rb=repsBox(date,s);if(rb)c.append(rb)}
  {const gl=garminLine(logs[iso(date)],s);if(gl)c.append(gl)}
  {const n=sessionNutrition(s,date);if(n&&date>=addDays(TODAY,-1))c.append(el("div",{class:"nutri"},el("b",{text:"🍌 Nutrition du jour"+(n.temp!=null?" · "+Math.round(n.temp)+" °C":"")}),el("span",{text:n.line}),el("span",{class:"small",text:n.before+" · "+n.after})))}
  if(s.routineLink)c.append(el("a",{href:"#routine",class:"goto",text:s.kind==="race"?"Routine du jour de course →":(/Veille/.test(s.title)?"Routine de la veille →":"Routine de la semaine avant course →")}));
  if(s.kind==="race"&&s.raceDate){const ri=raceInfo(s.raceDate);const pr=ri&&predictRace(ri);
    if(pr)c.append(el("p",{class:"pred"},el("span",{class:"eyebrow",text:"Temps théorique"}),el("b",{text:PREDICT.fmt(pr.sec)}),el("span",{class:"small",text:"fourchette "+PREDICT.fmt(pr.lo)+" à "+PREDICT.fmt(pr.hi)})));
    c.append(el("a",{href:"#strategie",class:"goto",text:"Stratégie de course →",onclick:()=>{stratRace=s.raceDate;store.set("stratRace",s.raceDate)}}),el("a",{href:"#calcul",class:"goto",text:"Calculer la nutrition de cette course →",onclick:()=>presetFromRace(s.raceDate)}))}
  const lw=logWidget(date,s);if(lw&&date<=TODAY)c.append(lw);
  else if(lw&&s.kind==="gym")c.append(gymWidget(iso(date),s,()=>{},true));
  else if(lw)c.append(el("p",{class:"small",text:"Tu pourras valider cette séance et saisir ta vitesse le jour J."}));
  if(withWeek){
    const sp=siteFor(date);const dp=sp==="p"?Math.round(w[4]/2/100)*100:w[4];
    const hrs=Number.isInteger(w[3])?w[3]+" h":Math.floor(w[3])+" h 30";
    c.append(el("div",{class:"weekbox"},el("div",{class:"eyebrow",text:"La semaine"}),
      el("dl",{},el("dt",{text:"Phase"}),el("dd",{text:w[2]}),el("dt",{text:"Volume"}),el("dd",{text:hrs+(w[3]>9?" (option)":"")}),el("dt",{text:"D+ cible"}),el("dd",{text:dp+" m"+(sp==="p"?" (version Périgueux)":"")}))));
  }
}

/* ---------- Planning ---------- */
let [FIRST,LAST]=PLAN.range(mode);
let selected=(TODAY>=FIRST&&TODAY<=LAST)?TODAY:FIRST;
let view={y:selected.getUTCFullYear(),m:selected.getUTCMonth()};
function renderPlanning(){
  [FIRST,LAST]=PLAN.range(mode);
  if(selected>LAST)selected=LAST;
  document.getElementById("mode-base").setAttribute("aria-pressed",mode==="base");
  document.getElementById("mode-race").setAttribute("aria-pressed",mode==="race");
  document.getElementById("site-t").setAttribute("aria-pressed",site==="t");
  document.getElementById("site-p").setAttribute("aria-pressed",site==="p");
  document.getElementById("mode-desc").textContent=mode==="race"
    ?"Avec mes courses : les 3 checkpoints UTMB Index et le RT100K, puis l'été jusqu'au X-Trail Corrèze Dordogne (fin sept. 2027)."
    :"Plan de base : les 3 checkpoints UTMB Index et le RT100K. Il s'arrête fin juillet 2027.";
  document.getElementById("month").textContent=MONTHS[view.m]+" "+view.y;
  const g=document.getElementById("grid");g.innerHTML="";
  ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].forEach(x=>g.append(el("div",{class:"dow",text:x})));
  const first=new Date(Date.UTC(view.y,view.m,1));const off=(first.getUTCDay()+6)%7;
  const days=new Date(Date.UTC(view.y,view.m+1,0)).getUTCDate();
  for(let i=0;i<off;i++)g.append(el("div"));
  for(let d=1;d<=days;d++){
    const date=new Date(Date.UTC(view.y,view.m,d));const s=effSession(date);
    const b=el("button",{type:"button"},el("span",{class:"n",text:String(d)}));
    if(s){b.className="day k-"+s.kind;b.append(el("span",{class:"t",text:s.title}));
      const lg=logs[iso(date)];if(lg&&lg.done)b.append(el("span",{class:"tick","aria-label":"faite",text:"✓"}));
      b.setAttribute("aria-label",d+" "+MONTHS[view.m]+" : "+s.title+(lg&&lg.done?", faite":""));b.onclick=()=>{selected=date;renderPlanning()};}
    else{b.className="day out";b.disabled=true}
    if(iso(date)===iso(TODAY))b.classList.add("today");
    if(iso(date)===iso(selected))b.classList.add("sel");
    g.append(b);
  }
  document.getElementById("prev").disabled=!(first>FIRST);
  document.getElementById("next").disabled=!(new Date(Date.UTC(view.y,view.m+1,1))<=LAST);
  fillCard(document.getElementById("card"),selected,true);
  const rl=document.getElementById("racelist");rl.innerHTML="";
  PLAN.activeRaces(ctx()).forEach(r=>{const d=parse(r[0]);const sp=el("span",{text:r[1]+(r[4]?" (date estimée)":"")});if(r[5])sp.append(" · ",el("a",{href:r[5],target:"_blank",rel:"noopener",text:parse(r[0])<TODAY?"Site":"Inscription"}));rl.append(el("div",{},el("b",{text:shortDate(d)+" "+d.getUTCFullYear()}),sp))});
  renderIcs();
}
function renderIcs(){
  document.querySelectorAll("#ics-box,.ics-box").forEach(icsInto);
}
function icsInto(box){
  box.innerHTML="";
  const file="plan.ics";
  if(typeof IS_PWA==="undefined"||!IS_PWA||location.protocol!=="https:"){
    box.append(el("p",{class:"small",text:"Disponible dans l'appli installée (mise en ligne sur Netlify) : le lien d'abonnement apparaîtra ici."}));return}
  const dir=location.pathname.replace(/[^/]*$/,"");
  const https=location.origin+dir+file, webcal="webcal://"+location.host+dir+file;
  const copy=el("button",{class:"btn",type:"button",text:"Copier le lien"});
  copy.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(https).then(()=>copy.textContent="Lien copié",()=>{inp.select()})};
  const inp=el("input",{type:"text",readonly:"readonly",value:https,class:"urlbox","aria-label":"Lien du calendrier"});
  box.append(el("div",{class:"controls"},el("a",{class:"btn primary",href:webcal,text:"S'abonner sur iPhone"}),copy),inp,
    el("p",{class:"small",text:"Ton calendrier personnel : alternance, courses ajoutées, nutrition du jour, et séance du jour adaptée à ta forme. Il se met à jour à chaque ouverture de l'appli. Si tu étais abonné à l'ancien calendrier, supprime-le et abonne-toi à celui-ci."}));
}

/* ---------- Accueil ---------- */
function renderHome(){
  _pmc=null;renderFormPanel();
  const tp=document.getElementById("today-panel");tp.innerHTML="";
  renderWeekStrip();
  const [f,l]=PLAN.range(mode);
  const d=TODAY<f?f:TODAY;
  if(d>l){tp.append(el("p",{text:"Le plan détaillé est terminé : on prépare la saison suivante ensemble."}))}
  else{
    if(d.getTime()!==TODAY.getTime())tp.append(el("p",{class:"small",text:"Le plan commence plus tard. Voici la première séance :"}));
    const box=el("div",{class:"todaycard"});inHome=true;try{fillCard(box,d,false)}finally{inHome=false}tp.append(box);
    const late=[];for(let i=1;i<=6&&late.length<3;i++){const dd=addDays(TODAY,-i);const s=PLAN.sessionFor(dd,ctxFor(dd));if(s&&(s.run||s.kind==="gym")&&!(logs[iso(dd)]&&logs[iso(dd)].done))late.push([dd,s])}
    if(late.length){const ul=el("div",{class:"late"},el("div",{class:"eyebrow",text:"Pas encore validées"}));
      late.forEach(([dd,s])=>ul.append(el("button",{type:"button",class:"latebtn",text:fmtDate(dd).replace(/ \d{4}$/,"")+" · "+s.title,onclick:()=>{selected=dd;view={y:dd.getUTCFullYear(),m:dd.getUTCMonth()};location.hash="#planning"}})));
      tp.append(ul)}
    tp.append(el("a",{href:"#planning",text:"Voir tout le planning →"}));
  }
  const nr=PLAN.activeRaces(ctx()).find(r=>parse(r[0])>=TODAY);
  if(nr){const d2=parse(nr[0]);const days=Math.round((d2-TODAY)/864e5);
    document.getElementById("next-race").textContent=days===0?"Aujourd'hui":"J-"+days;
    document.getElementById("next-race-d").textContent=nr[1]+" · "+d2.getUTCDate()+" "+MONTHS[d2.getUTCMonth()]+(nr[4]?" (date estimée)":"");}
  const da=Math.round((parse(PLAN.OBJ_DATE)-TODAY)/864e5);
  document.getElementById("cd-main").textContent=da>0?"J-"+da:da===0?"Aujourd'hui":"Courue";
}


/* ---------- Bande de la semaine (accueil) ---------- */
/* ---------- DS de l'ENIT (S5APP, décembre 2026) : le sport s'organise autour des révisions ---------- */
const EXAMS={"2026-12-14":"DS Maths 2 (8 h) et Statique (13 h)","2026-12-15":"DS RdM (10 h)","2026-12-17":"DS Méthodes de fabrication (8 h)","2026-12-18":"DS Automatismes (8 h), Info BDD (10 h) et Fabrication (14 h)"};
const REVISION_DAYS={"2026-12-12":"Révisions : simulations de DS de Maths et de Statique de 11 h à 17 h 30","2026-12-13":"Révisions : RdM le matin, Méthodes de fabrication l'après-midi","2026-12-07":"Révisions : gros bloc Info BDD de 16 h à 19 h","2026-12-08":"Révisions : gros bloc RdM de 16 h à 19 h"};
function examAdapt(s,date){
  const k=iso(date),nx=iso(addDays(date,1));
  if(EXAMS[k]){
    if(s.kind==="hard")s.banners.push(["warn","📚 "+EXAMS[k]+" : séance en fin de journée, une fois le DS passé. Si tu es vidé, remplace-la par 1 h Z2."]);
    else if(s.kind==="easy")s.banners.push(["warn","📚 "+EXAMS[k]+" : sors après le DS, 1 h Z2 tranquille pour décompresser."]);
    else if(s.kind==="gym")s.banners.push(["warn","📚 "+EXAMS[k]+" : salle légère après le DS, ou rien."]);
    else s.banners.push(["warn","📚 "+EXAMS[k]+" : jour de repos."]);
  }
  if(EXAMS[nx]&&s.kind!=="rest")s.banners.push(["warn","📚 Veille de DS ("+EXAMS[nx]+") : séance avant 19 h, pas d'intensité ajoutée, au lit avant 23 h."]);
  if(REVISION_DAYS[k]&&s.kind!=="rest")s.banners.push(["warn","📚 "+REVISION_DAYS[k]+(s.kind==="easy"&&/Sortie longue|Sortie Z2/.test(s.title)?" : pars à 8 h pour avoir fini avant.":" : cale la séance en dehors de ce créneau.")]);
}
/* ---------- Montée de volume : heures de course prévues / faites par semaine ---------- */
const fmtH=h=>{const m=Math.round(h*60/5)*5;const H=Math.floor(m/60),M=m%60;return H+" h"+(M?" "+String(M).padStart(2,"0"):"")};
function runSecOf(k,v){
  if(!v||!v.done)return 0;
  if(v.sport&&!isRunSport(v.sport))return 0;
  if(v.time)return v.time;if(v.pace&&v.dist)return v.pace*v.dist;
  if(k.includes("~"))return 0;
  const d=parse(k);const s=PLAN.sessionFor(d,ctxFor(d));
  if(!s||!(s.kind==="easy"||s.kind==="hard"||s.kind==="race"))return 0;
  return (PRO.parseMin(s.dur)||0)*60;
}
function weekHours(mon){const lo=iso(mon),hi=iso(addDays(mon,7));let sec=0;
  for(const[k,v]of Object.entries(logs)){const d=k.slice(0,10);if(d>=lo&&d<hi)sec+=runSecOf(k,v)}return sec/3600}
function plannedHours(w){const f=weekFactor(w).f;return w[3]*f}
function renderWeekStrip(){
  const box=document.getElementById("week-strip");if(!box)return;box.innerHTML="";
  const mon=addDays(TODAY,-((TODAY.getUTCDay()+6)%7));
  const row=el("div",{class:"wk"});
  for(let i=0;i<7;i++){const d=addDays(mon,i);const s=effSession(d);const lg=logs[iso(d)];
    const done=lg&&lg.done;const k=s?s.kind:"rest";
    const b=el("button",{type:"button",class:"wkd k-"+k+(iso(d)===iso(TODAY)?" now":"")+(done?" done":""),"aria-label":fmtDate(d)+" : "+(s?s.title:"rien")+(done?", faite":"")},
      el("span",{class:"wl",text:["L","M","M","J","V","S","D"][i]}),el("span",{class:"wn",text:String(d.getUTCDate())}),el("span",{class:"wdot",text:done?"✓":""}),
      el("span",{class:"wt",text:s&&k!=="rest"?(k==="gym"?"Salle":k==="race"?"Course":k==="hard"?"Qualité":/Sortie longue/.test(s.title)?"SL":"Footing"):"Repos"}));
    b.onclick=()=>{selected=d;view={y:d.getUTCFullYear(),m:d.getUTCMonth()};location.hash="#planning"};row.append(b)}
  const w=PLAN.lookup(TODAY,mode);
  box.append(el("div",{class:"wkhead"},el("b",{text:"Cette semaine"}),el("span",{class:"small",text:w?w.w[2]+" · "+SITE[siteFor(TODAY)]:""})),row);
  {const mk=(m,lab)=>{const sel=el("select",{class:"restsel","aria-label":"Jour off "+lab});DOW_FR.forEach((d,i)=>sel.append(el("option",{value:String(i),text:d})));sel.value=String(restDowFor(iso(m)));
      sel.onchange=()=>{restDays[iso(m)]=+sel.value;store.setJson("restDays",restDays);uploadIcs();show()};return sel};
    const nx=addDays(mon,7);const dflt=el("button",{type:"button",class:"linkbtn",text:"Garder ce jour off toutes les semaines",onclick:()=>{restDays={def:restDowFor(iso(mon))};store.setJson("restDays",restDays);uploadIcs();show()}});
    box.append(el("div",{class:"restrow small"},el("span",{text:"Jour off : "}),mk(mon,"cette semaine"),el("span",{text:" · semaine prochaine "}),mk(nx,"semaine prochaine"),dflt))}
  if(w){const pl=plannedHours(w.w),dn=weekHours(mon);const pct=Math.min(100,Math.round(dn/pl*100));
    const W=PLAN.weeksFor("base");const peak=W.reduce((a,x)=>x[3]>a[3]?x:a,W[0]);const nxt=W.find(x=>parse(x[1])>mon&&!/Allégée|Récup|Affûtage|Course|Reprise/.test(x[2]));
    box.append(el("div",{class:"volbar",role:"img","aria-label":"Volume de course : "+fmtH(dn)+" sur "+fmtH(pl)+" prévues"},el("i",{style:"width:"+pct+"%"})),
      el("p",{class:"small",text:"Course : "+fmtH(dn)+" / "+fmtH(pl)+" prévues"+(nxt?" · semaine pleine suivante : "+fmtH(nxt[3]):"")+" · pic : "+fmtH(peak[3])+" en "+["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][parse(peak[1]).getUTCMonth()]}))}
}
/* ---------- Courses, matériel, checklist ---------- */
function renderCourses(){
  const tb=document.getElementById("course-rows");tb.innerHTML="";
  COURSES.forEach(c=>{const tr=document.createElement("tr");if(c[6])tr.className="key";
    c.slice(0,6).forEach((v,i)=>{const td=document.createElement("td");
      if(i===3||i===4){const t=document.createElement("span");t.className="tag "+(/^Oui|Doubl|^\d/.test(v)?"ok":/^Non|—/.test(v)?"no":"");t.innerHTML=v;td.appendChild(t)}else td.innerHTML=v;
      tr.appendChild(td)});
    const td=document.createElement("td");if(c[7])td.append(el("a",{href:c[7],target:"_blank",rel:"noopener",text:c[8]||"Lien"}));else td.textContent="—";tr.appendChild(td);
    tb.appendChild(tr)});
}
let pk=store.get("pk","qp");if(!PACKS[pk])pk="qp";
function renderPack(){
  document.querySelectorAll("[data-pk]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.pk===pk));
  const tb=document.getElementById("pk-rows");tb.innerHTML="";
  PACKS[pk].forEach(r=>{const tr=el("tr",{class:r[0]==="Total"?"key":""});r.forEach(v=>tr.append(el("td",{text:v,style:r[0]==="Total"?"font-weight:600":null})));tb.append(tr)});
}
function renderChecklist(){
  const box=document.getElementById("checklist");box.innerHTML="";
  const st=store.json("check",{})||{};
  CHECK.forEach(([t,k],i)=>{const id="chk-"+i;const inp=el("input",{type:"checkbox",id});inp.checked=!!st[i];
    inp.onchange=()=>{st[i]=inp.checked;store.setJson("check",st)};
    box.append(el("label",{for:id},inp,el("span",{},t+" ",el("span",{class:"sz",text:k}))))});
}

/* ---------- Calcul nutrition ---------- */
const PRESETS=[
  ["10 km",{sport:"route",dist:10,dplus:0,pace:252,effort:"competition",context:"course"}],
  ["Semi",{sport:"route",dist:21.1,dplus:0,pace:270,effort:"competition",context:"course"}],
  ["Marathon",{sport:"route",dist:42.195,dplus:0,pace:300,effort:"competition",context:"course"}],
  ["SL trail 3 h",{sport:"trail",dist:24,dplus:1200,pace:450,effort:"endurance",context:"entrainement"}],
  ["RT100K 69 km",{sport:"trail",dist:69,dplus:3950,pace:640,effort:"competition",context:"course"}],
  ["X-Trail 56 km",{sport:"trail",dist:56,dplus:2800,pace:610,effort:"competition",context:"course"}],
  ["Diagonale",{sport:"trail",dist:180,dplus:10200,pace:660,effort:"competition",context:"course"}],
  ["Vélo 2 h",{sport:"velo",dist:60,dplus:600,pace:120,effort:"endurance",context:"entrainement"}],
  ["Natation 2 km",{sport:"natation",dist:2,dplus:0,pace:1200,effort:"endurance",context:"entrainement"}]
];
const RACE_PRESET={"2027-01-16":{sport:"trail",dist:25,dplus:900,pace:375},"2027-03-28":{sport:"trail",dist:50,dplus:2000,pace:480},
 "2027-05-29":{sport:"trail",dist:45,dplus:2700,pace:560},"2027-07-10":{sport:"trail",dist:69,dplus:3950,pace:640}};
let NI=Object.assign({sport:"trail",dist:24,dplus:1200,pace:450,effort:"endurance",temp:"doux",context:"entrainement",gut:"debutant",sweat:"",unit:"minkm",weight:null},store.json("nutri",{}));
function presetFromRace(k){const ri=raceInfo(k);if(!ri||!ri.dist)return;const pr=predictRace(ri);
  Object.assign(NI,{sport:ri.terrain==="route"?"route":"trail",dist:ri.dist,dplus:ri.dplus||0,pace:pr?pr.pace:(RACE_PRESET[k]||{}).pace||420,effort:"competition",context:"course",unit:"minkm"});store.setJson("nutri",NI)}
function defaultUnit(sp){return sp==="velo"?"kmh":sp==="natation"?"min100":"minkm"}
function renderCalc(){
  const f=document.getElementById("calc-form");f.innerHTML="";
  const pre=el("div",{class:"presets"});PRESETS.forEach(([n,p])=>pre.append(el("button",{type:"button",class:"chip",text:n,onclick:()=>{Object.assign(NI,p,{unit:defaultUnit(p.sport)});store.setJson("nutri",NI);renderCalc()}})));
  f.append(el("div",{class:"eyebrow",text:"Exemples à charger"}),pre);
  const seg=(name,obj,key,onSet)=>{const s=el("div",{class:"seg wrapseg",role:"group","aria-label":name});Object.entries(obj).forEach(([v,t])=>s.append(el("button",{type:"button","aria-pressed":String(NI[key]===v),text:t,onclick:()=>{NI[key]=v;if(onSet)onSet(v);store.setJson("nutri",NI);renderCalc()}})));return s};
  f.append(el("div",{class:"frow"},el("span",{class:"lbl",text:"Sport"}),seg("Sport",NUTRI.SPORTS,"sport",v=>{NI.unit=defaultUnit(v);if(v==="natation"&&NI.dist>10)NI.dist=2})));
  const sw=NI.sport==="natation";
  const dist=el("input",{type:"number",inputmode:"decimal",step:"0.1",min:"0",id:"c-dist",value:sw?Math.round(NI.dist*1000):NI.dist});
  dist.onchange=()=>{NI.dist=sw?(+dist.value)/1000:+dist.value;store.setJson("nutri",NI);renderCalc()};
  const dp=el("input",{type:"number",inputmode:"numeric",step:"10",min:"0",id:"c-dplus",value:NI.dplus});
  dp.onchange=()=>{NI.dplus=+dp.value;store.setJson("nutri",NI);renderCalc()};
  const fields=el("div",{class:"fields"},el("label",{for:"c-dist"},el("span",{text:sw?"Distance (m)":"Distance (km)"}),dist));
  if(!sw)fields.append(el("label",{for:"c-dplus"},el("span",{text:"Dénivelé positif (m)"}),dp));
  f.append(fields);
  /* vitesse */
  const units=sw?{min100:"min/100 m",kmh:"km/h"}:NI.sport==="velo"?{kmh:"km/h",minkm:"min/km"}:{minkm:"min/km",kmh:"km/h",min100:"min/100 m"};
  if(!units[NI.unit])NI.unit=Object.keys(units)[0];
  const kmh0=3600/NI.pace;
  const spWrap=el("div",{class:"speed"});
  if(NI.unit==="kmh"){const inp=el("input",{type:"number",inputmode:"decimal",step:"0.1",min:"0.5",id:"c-kmh",value:fr(kmh0).replace(",",".")});
    inp.onchange=()=>{const v=+inp.value;if(v>0){NI.pace=3600/v;store.setJson("nutri",NI);renderCalc()}};spWrap.append(inp,el("span",{class:"unit",text:"km/h"}))}
  else{const per=NI.unit==="minkm"?NI.pace:NI.pace/10;const m=el("select",{"aria-label":"Minutes"}),s=el("select",{"aria-label":"Secondes"});
    opts(m,0,NI.unit==="minkm"?20:6,1,v=>String(v),Math.floor(per/60));opts(s,0,59,1,v=>String(v).padStart(2,"0"),Math.round(per%60)%60);
    const upd=()=>{const sec=(+m.value)*60+(+s.value);if(sec>0){NI.pace=NI.unit==="minkm"?sec:sec*10;store.setJson("nutri",NI);renderCalc()}};m.onchange=upd;s.onchange=upd;
    spWrap.append(el("div",{class:"wheel"},m,el("span",{class:"sep",text:"'"}),s,el("span",{class:"unit",text:NI.unit==="minkm"?"/km":"/100 m"})))}
  const cv=NUTRI.conv.all(kmh0);
  f.append(el("div",{class:"frow"},el("span",{class:"lbl",text:NI.sport==="trail"?"Vitesse moyenne réelle (montées comprises)":"Vitesse moyenne"}),seg("Unité",units,"unit"),spWrap,
    el("span",{class:"small",text:"= "+cv.kmh+" km/h · "+cv.minkm+"/km · "+cv.min100+"/100 m"})));
  f.append(el("div",{class:"frow"},el("span",{class:"lbl",text:"Effort prévu"}),seg("Effort",NUTRI.EFFORTS,"effort")));
  f.append(el("div",{class:"frow"},el("span",{class:"lbl",text:"Météo"}),seg("Météo",NUTRI.TEMPS,"temp")));
  f.append(el("div",{class:"frow"},el("span",{class:"lbl",text:"Contexte"}),seg("Contexte",{entrainement:"Entraînement",course:"Course (compétition)"},"context")));
  f.append(el("div",{class:"frow"},el("span",{class:"lbl",text:"Estomac entraîné à manger en courant ?"}),seg("Estomac",{debutant:"Pas encore",entraine:"Oui, testé"},"gut")));
  const wv=NI.weight||latestWeight();
  const wIn=el("input",{type:"number",inputmode:"decimal",step:"0.1",min:"30",id:"c-weight",value:wv});wIn.onchange=()=>{NI.weight=+wIn.value||null;store.setJson("nutri",NI);renderCalc()};
  const sIn=el("input",{type:"number",inputmode:"decimal",step:"0.1",min:"0",placeholder:"inconnu",id:"c-sweat",value:NI.sweat});sIn.onchange=()=>{NI.sweat=sIn.value;store.setJson("nutri",NI);renderCalc()};
  f.append(el("div",{class:"fields"},el("label",{for:"c-weight"},el("span",{text:"Poids (kg)"}),wIn),el("label",{for:"c-sweat"},el("span",{text:"Sudation (L/h), si connue"}),sIn)));
  f.append(el("p",{class:"small",text:"Poids repris de ton dernier relevé dans Progression. Pour mesurer ta sudation : pèse-toi avant et après 1 h de course, sans boire. Chaque kg perdu correspond à environ 1 L/h."}));
  renderCalcResult();
}
function renderCalcResult(){
  const out=document.getElementById("calc-out");out.innerHTML="";
  const kmh=3600/NI.pace;
  if(!(NI.dist>0)||!(kmh>0)){out.append(el("p",{text:"Indique une distance et une vitesse."}));return}
  const r=NUTRI.compute({sport:NI.sport,dist:NI.dist,dplus:NI.sport==="natation"?0:(+NI.dplus||0),speedKmh:kmh,effort:NI.effort,temp:NI.temp,context:NI.context,gut:NI.gut,weight:NI.weight||latestWeight(),sweat:+NI.sweat||0});
  const tiles=el("div",{class:"tiles"});
  const tile=(v,l)=>tiles.append(el("div",{class:"tile"},el("b",{text:v}),el("span",{text:l})));
  tile(r.durTxt.replace(":"," h "),"durée estimée");
  tile(r.kcal.toLocaleString("fr-FR")+" kcal","dépense estimée ("+r.kcalH+"/h)");
  tile(r.carb.target?r.carb.target+" g/h":"Rien","glucides pendant l'effort");
  tile(r.fluid.needed?r.fluid.lo+"-"+r.fluid.hi+" ml/h":"Pas nécessaire","eau");
  out.append(tiles,el("p",{class:"lead",text:r.why}));
  if(r.kmEffort&&NI.sport==="trail")out.append(el("p",{class:"small",text:"Soit "+fr(r.kmEffort)+" km-effort, à "+fr(r.kmEffortH)+" km-effort/h."}));
  const tbl=(rows,head)=>{const t=el("table");if(head)t.append(el("thead",{},el("tr",{},...head.map(h=>el("th",{text:h})))));const tb=el("tbody");rows.forEach(r=>tb.append(el("tr",{},...r.map(c=>el("td",{text:c})))));t.append(tb);return el("div",{class:"tbl"},t)};
  /* cibles */
  const rows=[];
  if(r.carb.target)rows.push(["Glucides",r.carb.lo+"-"+r.carb.hi+" g/h, cible "+r.carb.target+" g/h","1re prise à "+NUTRI.hm(r.carb.start)+", puis toutes les "+(NI.sport==="natation"?30:20)+" min"]);
  else rows.push(["Glucides",r.carb.tier==="rinse"?"Pas nécessaire (option : rinçage de bouche)":"Pas nécessaire","Repas d'avant suffisant"]);
  rows.push(["Eau",r.fluid.needed?r.fluid.lo+"-"+r.fluid.hi+" ml/h":"Pas nécessaire",r.fluid.needed?"Petites gorgées régulières, selon ta soif":"Bois avant et après"]);
  rows.push(["Sodium",r.sodium.needed?r.sodium.lo+"-"+r.sodium.hi+" mg/h":"Pas nécessaire",r.sodium.needed?"500-700 mg par litre bu (pastilles ou boisson salée)":""]);
  if(r.protein)rows.push(["Protéines",r.protein.lo+"-"+r.protein.hi+" g/h","Au ravito : fromage, jambon, boisson de récup"]);
  out.append(el("h3",{text:"Les cibles"}),tbl(rows,["","Quantité","Comment"]));
  if(r.carb.target)out.append(el("p",{class:"small",text:"Ces "+r.carb.target+" g/h apportent environ "+r.intakeKcalH+" kcal/h, soit "+r.coverPct+" % de ta dépense. C'est normal : on ne compense jamais tout, on retarde l'épuisement des réserves."}));
  /* plan de prises */
  if(r.schedule.length){
    out.append(el("h3",{text:"Quand manger et boire"}));
    if(r.where)out.append(el("p",{class:"small",text:"Moment idéal pour une prise : "+r.where+". Boisson d'effort dosée à "+r.drinkConc+" g/L (≈ "+r.drinkCarbsH+" g/h de glucides par la boisson)."}));
    const byH={};r.schedule.forEach(x=>{const h=Math.floor(x.t/60);(byH[h]=byH[h]||[]).push(x)});
    const hr=Object.keys(byH).map(h=>["Heure "+(+h+1),byH[h].map(x=>x.clock+" : "+(x.drink?x.drink+" ml de boisson":"")+(x.food.length?(x.drink?" + ":"")+x.food.join(" "):"")).join("\n")]);
    const t=tbl(hr,["","Prises"]);t.querySelectorAll("td:nth-child(2)").forEach(td=>td.style.whiteSpace="pre-line");out.append(t);
    const sh=r.shopping,list=[];
    if(sh.drinkLiters)list.push(fr(sh.drinkLiters)+" L de boisson d'effort (≈ "+sh.powder+" g de poudre)");
    if(sh.gel)list.push(sh.gel+" gel"+(sh.gel>1?"s":""));if(sh.pate)list.push(sh.pate+" pâte"+(sh.pate>1?"s":"")+" de fruits ou ½ barres");
    if(sh.sale)list.push(sh.sale+" portion"+(sh.sale>1?"s":"")+" de salé (souvent aux ravitos)");if(sh.cafeine)list.push(sh.cafeine+" gel"+(sh.cafeine>1?"s":"")+" caféiné"+(sh.cafeine>1?"s":""));
    out.append(el("p",{},el("b",{text:"À prévoir : "}),list.join(" · ")+". Prends 1-2 gels de secours en plus."));
  }
  out.append(el("h3",{text:"Avant"}),tbl(r.pre.map(x=>[x.when,x.what])));
  if(r.caffeine.length)out.append(el("h3",{text:"Caféine (facultatif)"}),tbl(r.caffeine.map(x=>[x.when,x.dose])),el("p",{class:"small",text:"À tester à l'entraînement d'abord. Pas plus d'environ 400 mg sur la journée. Évite-la si elle te donne des troubles digestifs ou t'empêche de dormir avant la course."}));
  out.append(el("h3",{text:"Après"}),tbl(r.post.map(x=>[x.when,x.what])));
  if(r.notes.length){const ul=el("ul");r.notes.forEach(n=>ul.append(el("li",{text:n})));out.append(el("h3",{text:"Conseils du coach"}),ul)}
  out.append(el("p",{class:"small",text:"Dépense : environ 0,95 kcal/kg/km sur le plat, +10 % en trail, +0,6 kcal/kg par 100 m de D+ ; physique du vélo ; MET pour la natation. Ce sont des estimations à ±10-15 %, pas des valeurs médicales."}));
}

/* ---------- Graphiques (SVG dessiné à la largeur réelle) ---------- */
function niceTicks(lo,hi,n){const span=hi-lo||1;const step0=span/n;const mag=Math.pow(10,Math.floor(Math.log10(step0)));const step=[1,2,2.5,5,10].map(m=>m*mag).find(s=>span/s<=n)||mag*10;const a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step;const t=[];for(let v=a;v<=b+1e-9;v+=step)t.push(+v.toFixed(6));return t}
const SVGNS="http://www.w3.org/2000/svg";
const sv=(tag,attrs={})=>{const e=document.createElementNS(SVGNS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e};
function chart(host,o){
  /* o: {type:"line"|"bar", series:[{name,color,points:[{x:Date,y,tip}]}], yFmt, invert, empty} */
  host.innerHTML="";host.classList.add("chart");
  const pts=o.series.flatMap(s=>s.points);
  if(!pts.length){host.append(el("div",{class:"empty",text:o.empty}));return}
  const W=Math.max(280,host.clientWidth||600),H=220,m={l:46,r:16,t:14,b:28};
  let xs=pts.map(p=>p.x.getTime()),x0=Math.min(...xs),x1=Math.max(...xs);
  if(x1-x0<7*864e5){x0-=3.5*864e5;x1+=3.5*864e5}
  let ys=pts.map(p=>p.y),y0=Math.min(...ys),y1=Math.max(...ys);
  if(o.type==="bar"){y0=Math.min(0,y0);y1=o.yFmt&&String(o.yFmt(1)).includes("%")?Math.max(100,y1):Math.max(0,y1);if(y1===y0)y1=y0+1}else{const pad=(y1-y0||Math.abs(y1)*0.1||1)*0.15;y0-=pad;y1+=pad}
  if(o.yMin!=null)y0=o.yMin;if(o.yMax!=null)y1=o.yMax;
  const ticks=o.paceTicks?(()=>{const span=y1-y0;const st=[5,10,15,20,30,60,120].find(s=>span/s<=4)||300;const t=[];for(let v=Math.floor(y0/st)*st;v<=Math.ceil(y1/st)*st+1e-9;v+=st)t.push(v);return t})():niceTicks(y0,y1,4);y0=ticks[0];y1=ticks.at(-1);
  const X=t=>m.l+(t-x0)/(x1-x0)*(W-m.l-m.r);
  const Y=v=>o.invert?m.t+(v-y0)/(y1-y0)*(H-m.t-m.b):H-m.b-(v-y0)/(y1-y0)*(H-m.t-m.b);
  const svg=sv("svg",{width:W,height:H,viewBox:`0 0 ${W} ${H}`,role:"img","aria-label":o.label||""});
  ticks.forEach(t=>{svg.append(sv("line",{x1:m.l,x2:W-m.r,y1:Y(t),y2:Y(t),class:"grid"}));const tx=sv("text",{x:m.l-8,y:Y(t)+4,"text-anchor":"end",class:"axis"});tx.textContent=o.yFmt(t);svg.append(tx)});
  /* axe x : 2 à 5 dates */
  const nx=Math.min(5,Math.max(2,Math.floor((W-m.l-m.r)/110)));
  for(let i=0;i<nx;i++){const t=x0+(x1-x0)*i/(nx-1);const tx=sv("text",{x:X(t),y:H-8,"text-anchor":i===0?"start":i===nx-1?"end":"middle",class:"axis"});tx.textContent=shortDate(new Date(t));svg.append(tx)}
  const marks=[];
  (o.vmarks||[]).forEach(v=>{const t=v.x.getTime();if(t<x0||t>x1)return;const x=X(t);svg.append(sv("line",{x1:x,x2:x,y1:m.t,y2:H-m.b,stroke:v.color||"var(--muted)","stroke-width":1,"stroke-dasharray":v.solid?"":"2 3"}));
    if(v.label){const tx=sv("text",{x:x+(v.left?-3:3),y:m.t+9+(v.row||0)*12,"text-anchor":v.left?"end":"start",class:"axis"});tx.textContent=v.label;svg.append(tx)}});
  o.series.forEach((s,si)=>{
    const P=[...s.points].sort((a,b)=>a.x-b.x);
    if(o.type==="bar"){const bw=Math.max(6,Math.min(26,(W-m.l-m.r)/Math.max(P.length,1)*0.6));
      P.forEach(p=>{const x=X(p.x.getTime()),y=Y(p.y),z=Y(0),top=Math.min(y,z),h=Math.max(1,Math.abs(z-y));const r=sv("rect",{x:x-bw/2,y:top,width:bw,height:h,rx:Math.min(3,bw/2),fill:p.color||s.color});svg.append(r);marks.push({x,y,p,s})});
      if(y0<0)svg.append(sv("line",{x1:m.l,x2:W-m.r,y1:Y(0),y2:Y(0),stroke:"var(--muted)","stroke-width":1}))}
    else{
      if(P.length>1){const d=P.map((p,i)=>(i?"L":"M")+X(p.x.getTime()).toFixed(1)+" "+Y(p.y).toFixed(1)).join(" ");const at={d,fill:"none",stroke:s.color,"stroke-width":s.width||2,"stroke-linejoin":"round","stroke-linecap":"round"};if(s.dash)at["stroke-dasharray"]=s.dash;if(s.opacity)at["stroke-opacity"]=s.opacity;svg.append(sv("path",at))}
      P.forEach(p=>{const x=X(p.x.getTime()),y=Y(p.y);if(o.dots!==false||P.length<3)svg.append(sv("circle",{cx:x,cy:y,r:4,fill:s.color,stroke:"var(--surface)","stroke-width":2}));marks.push({x,y,p,s})});
    }
  });
  const cross=sv("line",{y1:m.t,y2:H-m.b,class:"cross",visibility:"hidden"});svg.append(cross);
  const ring=sv("circle",{r:6,fill:"none","stroke-width":2,visibility:"hidden"});svg.append(ring);
  host.append(svg);
  const tip=el("div",{class:"tip",hidden:true});host.append(tip);
  const showAt=cx=>{let best=null,bd=1e9;marks.forEach(mk=>{const d=Math.abs(mk.x-cx);if(d<bd){bd=d;best=mk}});if(!best||bd>40){hide();return}
    cross.setAttribute("x1",best.x);cross.setAttribute("x2",best.x);cross.setAttribute("visibility","visible");
    ring.setAttribute("cx",best.x);ring.setAttribute("cy",best.y);ring.setAttribute("stroke",best.s.color);ring.setAttribute("visibility",o.type==="bar"?"hidden":"visible");
    tip.hidden=false;tip.innerHTML="";tip.append(el("b",{text:fmtDate(best.p.x).replace(/^\S+ /,"")}),el("span",{text:(o.series.length>1?best.s.name+" : ":"")+best.p.tip}));
    const tw=tip.offsetWidth;tip.style.left=Math.min(W-tw-4,Math.max(4,best.x-tw/2))+"px";tip.style.top=Math.max(0,best.y-58)+"px"};
  const hide=()=>{cross.setAttribute("visibility","hidden");ring.setAttribute("visibility","hidden");tip.hidden=true};
  svg.addEventListener("pointermove",e=>{const r=svg.getBoundingClientRect();showAt(e.clientX-r.left)});
  svg.addEventListener("pointerdown",e=>{const r=svg.getBoundingClientRect();showAt(e.clientX-r.left)});
  svg.addEventListener("pointerleave",hide);
  if(o.series.length>1){const lg=el("div",{class:"legend"});o.series.filter(s=>!s.noLegend).forEach(s=>lg.append(el("span",{},el("i",{style:(s.dash?"background:repeating-linear-gradient(90deg,"+s.color+" 0 4px,transparent 4px 7px)":"background:"+s.color)+(s.opacity?";opacity:"+s.opacity:"")}),s.name)));host.append(lg)}
}

/* ---------- Progression ---------- */
function runLogs(sport){return Object.entries(logs).filter(([k,v])=>v.done&&v.pace&&v.sport===sport&&!isIntervalLog(v)).map(([k,v])=>({k,v,d:kd(k)})).sort((a,b)=>a.k<b.k?-1:1)}
function weekStats(){
  const res=[];const W=PLAN.weeksFor(mode);
  for(const w of W){const s0=parse(w[1]);if(s0>TODAY)break;
    let planned=0,done=0;for(let i=0;i<7;i++){const d=addDays(s0,i);if(d>TODAY)break;const s=PLAN.sessionFor(d,ctxFor(d));if(s&&s.kind!=="rest"){planned++;if(logs[iso(d)]&&logs[iso(d)].done)done++}}
    if(planned)res.push({w,d:s0,planned,done,pct:Math.round(done/planned*100)})}
  return res;
}
/* ---------- Trajectoire jusqu'à la Restonica ----------
   Forme (charge chronique 42 j) : courbe du plan depuis le 16 nov., ta forme réelle, et la projection si tu suis le plan à partir d'aujourd'hui.
   Les charges prévues sont calibrées sur tes séances réelles (rapport charge montre / charge estimée, borné 0,7-1,4). */
const TRAJ_START="2026-11-16";
function loadCalib(){
  let a=0,e=0;const from=PRO.shift(iso(TODAY),-42);
  for(const [k,v] of Object.entries(logs)){if(!v.done||!(v.load>0)||!v.time)continue;const day=k.slice(0,10);if(day<from)continue;
    let kind="easy";if(!k.includes("~")){const s=PLAN.sessionFor(parse(day),ctxFor(day));if(s)kind=s.kind}if(v.gym)kind="gym";
    a+=v.load;e+=PRO.loadOf({time:v.time,rpe:v.rpe},kind,0)}
  return e>200?Math.min(1.4,Math.max(0.7,a/e)):1;
}
function trajectory(){
  const real=_pmc||pmcNow();const byDay={};real.forEach(x=>byDay[x.d]=x);
  const end=OBJ_DATE_APP;const k=loadCalib();
  const planL=(from,to)=>{const L={};for(let d=parse(from);iso(d)<=to;d=addDays(d,1)){const s=PLAN.baseSessionFor?PLAN.baseSessionFor(d,ctxFor(d)):PLAN.sessionFor(d,ctxFor(d));L[iso(d)]=s?Math.round(PRO.loadOf(null,s.kind,plannedMinOf(s))*k):0}return L};
  const s0=byDay[PRO.shift(TRAJ_START,-1)]||real.find(x=>x.d>=TRAJ_START)||real[0];
  const plan=PRO.pmc(planL(TRAJ_START,end),TRAJ_START,end,{ctl:s0.ctl,atl:s0.atl});
  const today=iso(TODAY);const last=real.at(-1);
  const proj=today<end?PRO.pmc(planL(PRO.shift(today,1),end),PRO.shift(today,1),end,{ctl:last.ctl,atl:last.atl}):[];
  return{plan,real:real.filter(x=>x.d>=TRAJ_START),proj,k,last};
}
const OBJ_DATE_APP="2027-07-10";
function renderTrajectory(c1,c2){
  const host=document.getElementById("ch-traj");if(!host)return;
  const T=trajectory();const today=iso(TODAY);
  const wkly=(arr,keep)=>arr.filter((x,i)=>parse(x.d).getUTCDay()===0||i===arr.length-1||keep&&keep(x));
  const pPlan=wkly(T.plan,x=>x.d===OBJ_DATE_APP).map(x=>({x:parse(x.d),y:Math.round(x.ctl*10)/10,tip:"forme "+Math.round(x.ctl)+" prévue"}));
  const pReal=wkly(T.real).map(x=>({x:parse(x.d),y:Math.round(x.ctl*10)/10,tip:"forme "+Math.round(x.ctl)}));
  const pProj=[{x:TODAY,y:Math.round(T.last.ctl*10)/10,tip:"forme "+Math.round(T.last.ctl)+" aujourd'hui"}].concat(wkly(T.proj).map(x=>({x:parse(x.d),y:Math.round(x.ctl*10)/10,tip:"forme "+Math.round(x.ctl)+" si tu suis le plan"})));
  const lo=pPlan.map(p=>({x:p.x,y:Math.round(p.y*0.9*10)/10,tip:"bas du couloir : "+Math.round(p.y*0.9)}));
  const hi=pPlan.map(p=>({x:p.x,y:Math.round(p.y*1.1*10)/10,tip:"haut du couloir : "+Math.round(p.y*1.1)}));
  const cps=Object.keys(GOALS).map(d=>{const r=RACES.find(x=>x[0]===d);const nm=r?r[1].split(/[,(]/)[0].replace(/^Restonica Trail by UTMB.*/,"RT100K").replace(/^Trail (des |du )?/,"").trim():d;return{x:parse(d),label:nm,row:0}});
  cps.forEach((c,i)=>{c.row=i%2;if(c.label==="RT100K"){c.left=true;c.color="var(--accent,#c0392b)";c.solid=true}});
  chart(host,{type:"line",label:"Trajectoire de forme jusqu'à la Restonica",yFmt:v=>String(Math.round(v)),dots:false,yMin:0,empty:"",
    vmarks:[{x:TODAY,label:"auj.",solid:true,color:c1,row:2}].concat(cps),
    series:[{name:"Couloir ±10 %",color:c2,points:hi,dash:"2 4",width:1,opacity:.6},{name:"bas",color:c2,points:lo,dash:"2 4",width:1,opacity:.6,noLegend:true},
      {name:"Plan",color:c2,points:pPlan},{name:"Ta forme",color:c1,points:pReal,width:3},{name:"Projection",color:c1,points:pProj,dash:"5 4"}]});
  /* verdict */
  const pt=T.plan.find(x=>x.d===today)||T.plan.at(-1);const r=pt&&pt.ctl>0?T.last.ctl/pt.ctl:1;
  const endPlan=T.plan.at(-1).ctl,endProj=(T.proj.at(-1)||T.last).ctl;
  const box=document.getElementById("traj-note");if(!box)return;box.innerHTML="";
  const st=today<TRAJ_START?["","Le plan démarre le 16 novembre."]:r>=1.1?["warn","En avance sur le plan ("+Math.round(r*100)+" %) : bien, mais surveille la fatigue, n'en rajoute pas."]:r>=0.9?["ok","Dans le couloir ("+Math.round(r*100)+" % de la forme prévue) : tu es sur la trajectoire de la Restonica."]:r>=0.8?["warn","Un peu sous le couloir ("+Math.round(r*100)+" %) : priorité à la sortie longue et au footing du jeudi, sans rattraper."]:["bad","Nettement sous la trajectoire ("+Math.round(r*100)+" %) : ne rattrape pas d'un coup, l'appli allège pour repartir sur une base tenable."];
  const tl=el("div",{class:"tiles"});const t=(v,l)=>tl.append(el("div",{class:"tile"},el("b",{text:v}),el("span",{text:l})));
  t(String(Math.round(T.last.ctl)),"forme aujourd'hui");t(pt?String(Math.round(pt.ctl)):"—","forme prévue aujourd'hui");t(String(Math.round(endProj)),"forme le 10 juillet si tu suis le plan");t(String(Math.round(endPlan)),"forme visée au départ de Corte");
  box.append(tl,el("p",{class:"small "+st[0],text:st[1]}),el("p",{class:"small",text:"Forme = charge d'entraînement moyenne des 42 derniers jours (la « fitness » d'intervals.icu). Charges prévues calibrées sur tes séances : × "+T.k.toFixed(2).replace(".",",")+". Les creux avant chaque course sont voulus : c'est l'affûtage."}));
}
function renderProgress(){
  const css=getComputedStyle(document.documentElement);const c1=css.getPropertyValue("--s1").trim()||"#1f7a52",c2=css.getPropertyValue("--s2").trim()||"#8a45b8";
  const route=runLogs("route"),trail=runLogs("trail");
  const wk=weekStats();const last4=wk.slice(-4);const p4=last4.reduce((a,x)=>a+x.planned,0);const d4=last4.reduce((a,x)=>a+x.done,0);
  const nDone=Object.values(logs).filter(v=>v.done).length;
  const ws=[...weights].sort((a,b)=>a.d<b.d?-1:1);
  try{renderTrajectory(c1,c2)}catch(e){console.warn(e)}
  const tiles=document.getElementById("prog-tiles");tiles.innerHTML="";
  const t=(v,l)=>tiles.append(el("div",{class:"tile"},el("b",{text:v}),el("span",{text:l})));
  t(String(nDone),"séances validées");
  t(p4?Math.round(d4/p4*100)+" %":"—","régularité, 4 dernières semaines");
  t(route.length?fmtPace(Math.min(...route.map(x=>x.v.pace)))+"/km":"—","meilleure allure sur route");
  t(ws.length?fr(ws.at(-1).kg)+" kg":"—",ws.length>1?((ws.at(-1).kg-ws[0].kg>=0?"+":"")+fr(ws.at(-1).kg-ws[0].kg)+" kg depuis le "+shortDate(parse(ws[0].d))):"poids actuel");
  chart(document.getElementById("ch-route"),{type:"line",invert:true,paceTicks:true,label:"Allure sur route par séance",yFmt:v=>fmtPace(v),empty:"Valide une séance sur route avec ta vitesse pour voir ta courbe d'allure.",
    series:[{name:"Allure route",color:c1,points:route.map(x=>({x:x.d,y:x.v.pace,tip:fmtPace(x.v.pace)+"/km · "+fr(3600/x.v.pace)+" km/h"+(x.v.dist?" · "+fr(x.v.dist,2)+" km":"")}))}]});
  const tk=trail.map(x=>({x:x.d,y:3600/x.v.pace,tip:fr(3600/x.v.pace)+" km/h · "+fmtPace(x.v.pace)+"/km"+(x.v.dplus?" · "+x.v.dplus+" m D+":"")}));
  const te=trail.filter(x=>x.v.dist&&x.v.dplus!=null).map(x=>{const kmh=3600/x.v.pace;const ke=kmh*(1+(x.v.dplus/100)/x.v.dist);return{x:x.d,y:ke,tip:fr(ke)+" km-effort/h"}});
  chart(document.getElementById("ch-trail"),{type:"line",label:"Vitesse en trail par séance",yFmt:v=>fr(v),empty:"Valide une séance de trail pour suivre ta vitesse.",
    series:te.length?[{name:"Vitesse (km/h)",color:c1,points:tk},{name:"Vitesse km-effort/h (si D+ saisi)",color:c2,points:te}]:[{name:"Vitesse (km/h)",color:c1,points:tk}]});
  {const vol={};Object.entries(logs).forEach(([k,v])=>{if(!v.done||!isRunSport(v.sport)||!v.dist)return;const d=kd(k);const mon=addDays(d,-((d.getUTCDay()+6)%7));const key=iso(mon);vol[key]=(vol[key]||0)+v.dist});
   const pts=Object.keys(vol).sort().filter(k=>k>="2026-09-01").map(k=>({x:addDays(parse(k),3),y:Math.round(vol[k]*10)/10,tip:"Semaine du "+shortDate(parse(k))+" : "+fr(vol[k])+" km de course (séances du plan + hors plan)"}));
   chart(document.getElementById("ch-vol"),{type:"bar",label:"Volume de course par semaine",yFmt:v=>v+" km",empty:"Le volume apparaît dès que tes séances ont une distance (saisie ou montre).",series:[{name:"km",color:c1,points:pts}]});}
  {const W=PLAN.weeksFor("base").filter(w=>w[1]>="2026-11-16");const cur=iso(addDays(TODAY,-((TODAY.getUTCDay()+6)%7)));
   const plan=W.map(w=>({x:addDays(parse(w[1]),3),y:w[3],tip:"Semaine du "+shortDate(parse(w[1]))+" ("+w[2]+") : "+fmtH(w[3])+" prévues"}));
   const done=W.filter(w=>w[1]<=cur).map(w=>{const h=weekHours(parse(w[1]));return{x:addDays(parse(w[1]),3),y:Math.round(h*10)/10,tip:"Semaine du "+shortDate(parse(w[1]))+" : "+fmtH(h)+" courues sur "+fmtH(w[3])+" prévues"}});
   chart(document.getElementById("ch-hours"),{type:"line",label:"Heures de course par semaine",yFmt:v=>v+" h",dots:false,yMin:0,empty:"",series:[{name:"Prévu",color:c2,points:plan},{name:"Couru",color:c1,points:done}]});
   const last=W.filter(w=>w[1]<cur).slice(-3);const note=document.getElementById("hours-note");
   if(note&&last.length){const r=last.reduce((a,w)=>a+weekHours(parse(w[1])),0)/last.reduce((a,w)=>a+w[3],0);
     note.textContent="3 dernières semaines : "+Math.round(r*100)+" % du volume prévu. "+(r>=0.85?"Tu suis la montée, continue.":r>=0.65?"Un peu en dessous : garde en priorité la sortie longue et le footing du jeudi.":"Bien en dessous : ne cherche pas à rattraper, l'appli allège la semaine pour repartir sur une base tenable.")}}
  chart(document.getElementById("ch-reg"),{type:"bar",label:"Régularité par semaine",yFmt:v=>v+" %",empty:"La régularité s'affiche dès la première semaine du plan.",
    series:[{name:"Séances faites",color:c1,points:wk.map(x=>({x:addDays(x.d,3),y:x.pct,tip:"Semaine "+x.w[0]+" : "+x.done+"/"+x.planned+" séances ("+x.pct+" %)"}))}]});
  chart(document.getElementById("ch-weight"),{type:"line",label:"Poids",yFmt:v=>fr(v),empty:"Ajoute une pesée pour suivre ton poids.",
    series:[{name:"Poids",color:c1,points:ws.map(w=>({x:parse(w.d),y:w.kg,tip:fr(w.kg)+" kg · IMC "+fr(w.kg/(HEIGHT*HEIGHT))}))}]});
  renderStrength(c1);renderQuality(c1,c2);
  const bmi=ws.length?ws.at(-1).kg/(HEIGHT*HEIGHT):null;
  document.getElementById("bmi").textContent=bmi?"IMC actuel : "+fr(bmi)+" (taille 1,79 m).":"";
  renderWeightList();renderHistory();
}

let strEx=store.get("strEx","squat");
function renderStrength(color){
  const sel=document.getElementById("str-ex");if(!sel)return;
  if(!sel.options.length){const seen=new Set();Object.entries(GYM).forEach(([t,list0])=>{const list=list0.filter(e=>!seen.has(e.id)&&seen.add(e.id));if(!list.length)return;const g=el("optgroup",{label:PLAN.GYM_NAMES[t]});list.forEach(e=>g.append(el("option",{value:e.id,text:e.name})));sel.append(g)});
    {const hl=Object.values(HOME).flat().filter(e=>!seen.has(e.id)&&seen.add(e.id));if(hl.length){const g=el("optgroup",{label:"À la maison"});hl.forEach(e=>g.append(el("option",{value:e.id,text:e.name})));sel.append(g)}}sel.onchange=()=>{strEx=sel.value;store.set("strEx",strEx);renderStrength(color)}}
  if(!GYM_ALL.some(e=>e.id===strEx))strEx="squat";sel.value=strEx;
  const e=GYM_ALL.find(x=>x.id===strEx);const weighted=e.inc>0;
  const pts=Object.keys(logs).filter(k=>logs[k].gym&&logs[k].gym[e.id]).sort().map(k=>{const sets=logs[k].gym[e.id].filter(x=>x&&x.r);if(!sets.length)return null;
    let best=sets[0],val=0;sets.forEach(x=>{const v=weighted&&(+x.kg>0)?(+x.kg)*(1+(+x.r)/30):(+x.r);if(v>val){val=v;best=x}});
    const vol=sets.reduce((s,x)=>s+(+x.r)*((+x.kg)||0),0);
    return{x:kd(k),y:Math.round(val*10)/10,tip:"Meilleure série : "+best.r+" "+e.unit+(+best.kg>0?" × "+fmtKg(+best.kg)+" kg":"")+(weighted&&(+best.kg>0)?" · 1RM estimé "+fmtKg(val)+" kg":"")+(vol?" · volume "+Math.round(vol)+" kg":"")+" · "+sets.length+" séries"}}).filter(Boolean);
  const useKg=weighted&&pts.length&&Object.keys(logs).some(k=>logs[k].gym&&logs[k].gym[e.id]&&logs[k].gym[e.id].some(x=>x&&+x.kg>0));
  document.getElementById("str-note").textContent=useKg?"Force estimée (1RM, formule d'Epley : charge × (1 + rép/30)) de ta meilleure série.":"Répétitions (ou secondes) de ta meilleure série.";
  chart(document.getElementById("ch-str"),{type:"line",label:"Progression "+e.name,yFmt:v=>useKg?fmtKg(v)+" kg":String(Math.round(v)),empty:"Note tes séries sur une séance de salle pour voir ta progression sur cet exercice.",
    series:[{name:e.name,color,points:pts}]});
}
let qType=store.get("qType","");
function renderQuality(c1,c2){
  const sel=document.getElementById("q-type");if(!sel)return;
  const H=qualityHistory();const keys=[...new Set(H.map(x=>x.key))];
  sel.innerHTML="";keys.forEach(k=>sel.append(el("option",{value:k,text:k+" ("+H.filter(x=>x.key===k).length+" séance"+(H.filter(x=>x.key===k).length>1?"s":"")+")"})));
  sel.hidden=!keys.length;if(!keys.includes(qType))qType=keys.at(-1)||"";sel.value=qType;
  sel.onchange=()=>{qType=sel.value;store.set("qType",qType);renderQuality(c1,c2)};
  const L=H.filter(x=>x.key===qType);
  chart(document.getElementById("ch-q"),{type:"line",invert:true,paceTicks:true,label:"Allure des répétitions "+qType,yFmt:v=>fmtPace(v),
    empty:"Dès qu'une séance de fractionné a ses répétitions (montre ou saisie dans « Répétitions »), tu verras ici l'évolution de ton allure moyenne et de ta meilleure répétition, type par type (400 m, 1 km…).",
    series:L.length?[{name:"Allure moyenne",color:c1,points:L.map(x=>({x:x.d,y:x.st.avg,tip:shortDate(x.d)+" : "+x.st.n+" × "+x.key+" · moyenne "+fmtPace(x.st.avg)+"/km"+(x.target?" (cible "+fmtPace(x.target)+")":"")}))},
      {name:"Meilleure répétition",color:c2,points:L.map(x=>({x:x.d,y:x.st.best,tip:"Meilleure : "+fmtPace(x.st.best)+"/km"}))}]:[]});
  const note=document.getElementById("q-note");
  if(L.length>1){const a=L[0],b=L.at(-1);const dd=b.st.avg-a.st.avg;note.textContent="Depuis le "+shortDate(a.d)+" : allure moyenne "+sgn(dd)+(dd<0?" 👍":"")+" sur les "+qType+"."}else note.textContent="";
  const box=document.getElementById("q-list");box.innerHTML="";
  [...L].reverse().slice(0,10).forEach(x=>box.append(el("div",{class:"hrow"},el("span",{text:shortDate(x.d)}),el("b",{text:x.st.n+" × "+x.key+" · "+fmtPace(x.st.avg)+"/km"}),
    el("span",{class:"grow",text:"meilleure "+fmtPace(x.st.best)+(x.target?" · cible "+fmtPace(x.target):"")+(x.st.hr?" · FC "+x.st.hr:"")+" · "+x.src}))));
}
function renderWeightList(){
  const box=document.getElementById("w-list");box.innerHTML="";
  [...weights].sort((a,b)=>a.d<b.d?1:-1).slice(0,8).forEach(w=>{
    box.append(el("div",{class:"hrow"},el("span",{text:fmtDate(parse(w.d)).replace(/^\S+ /,"")}),el("b",{text:fr(w.kg)+" kg"}),
      el("button",{type:"button",class:"x","aria-label":"Supprimer la pesée du "+w.d,text:"Supprimer",onclick:()=>{weights=weights.filter(x=>x!==w);saveWeights();renderProgress()}})))});
}
function renderHistory(){
  const box=document.getElementById("hist");box.innerHTML="";
  const ks=Object.keys(logs).filter(k=>logs[k].done).sort().reverse().slice(0,15);
  if(!ks.length){box.append(el("p",{class:"small",text:"Aucune séance validée pour l'instant."}));return}
  ks.forEach(k=>{const v=logs[k];
    const info=[(v.garmin?"⌚ ":"")+(v.title||"Séance"),v.kmh?"vélo "+fr(v.kmh)+" km/h":"",v.p100?"natation "+fmtPace(v.p100)+"/100 m":"",v.hr?"FC "+v.hr:"",v.pace?(v.sport==="trail"?"trail ":"route ")+fmtPace(v.pace)+"/km":"",v.dist?fr(v.dist,2)+" km":"",v.dplus?v.dplus+" m D+":"",v.rpe?"ressenti "+v.rpe+"/10":"",v.gym?Object.keys(v.gym).filter(id=>v.gym[id].some(x=>x&&x.r)).length+" exercices notés":""].filter(Boolean).join(" · ");
    box.append(el("div",{class:"hrow"},el("span",{text:fmtDate(kd(k)).replace(/^\S+ /,"").replace(/ \d{4}$/,"")}),el("span",{class:"grow",text:info}),
      el("button",{type:"button",class:"x","aria-label":"Supprimer la séance du "+k,text:"Supprimer",onclick:()=>{delete logs[k];saveLogs();renderProgress()}})))});
}
function initProgressForms(){
  const wd=document.getElementById("w-date"),wk=document.getElementById("w-kg");wd.value=iso(TODAY);wk.value=latestWeight();
  document.getElementById("w-form").onsubmit=e=>{e.preventDefault();const kg=+String(wk.value).replace(",",".");if(!(kg>20&&kg<300))return;
    weights=weights.filter(x=>x.d!==wd.value);weights.push({d:wd.value,kg:Math.round(kg*10)/10});saveWeights();renderProgress()};
  /* séance libre */
  const fd=document.getElementById("f-date");fd.value=iso(TODAY);
  const fs=document.getElementById("f-sport"),fm=document.getElementById("f-min"),fsec=document.getElementById("f-sec");
  opts(fm,2,15,1,v=>String(v),6);opts(fsec,0,59,1,v=>String(v).padStart(2,"0"),0);
  const frpe=document.getElementById("f-rpe");frpe.append(el("option",{value:"",text:"—"}));for(let i=1;i<=10;i++)frpe.append(el("option",{value:String(i),text:String(i)}));
  document.getElementById("f-form").onsubmit=e=>{e.preventDefault();if(!fd.value)return;const k=fd.value+"~"+Date.now().toString(36);
    const dist=document.getElementById("f-dist").value,dp=document.getElementById("f-dplus").value,nm=document.getElementById("f-name").value.trim();
    const du=document.getElementById("f-dur").value;const run=isRunSport(fs.value);
    logs[k]={done:true,sport:fs.value,pace:run?(+fm.value)*60+(+fsec.value):null,dist:dist===""?null:+dist,dplus:dp===""?null:+dp,rpe:frpe.value?+frpe.value:null,title:nm||(run?"Séance libre":fs.options[fs.selectedIndex].text),free:true};
    if(du!=="")logs[k].time=Math.round(+du*60);
    saveLogs();renderProgress();uploadIcs();document.getElementById("f-ok").textContent="Séance ajoutée";setTimeout(()=>document.getElementById("f-ok").textContent="",1800)};
  /* sauvegarde */
  const ta=document.getElementById("backup");
  document.getElementById("b-export").onclick=()=>{const data=JSON.stringify({v:1,logs,weights,check:store.json("check",{}),nutri:NI});ta.value=data;ta.select();
    try{const blob=new Blob([data],{type:"application/json"});const a=el("a",{href:URL.createObjectURL(blob),download:"prepa-diag-sauvegarde-"+iso(TODAY)+".json"});document.body.append(a);a.click();a.remove()}catch(e){}
    if(navigator.clipboard)navigator.clipboard.writeText(data).then(()=>msg("Copié dans le presse-papiers"),()=>msg("Sélectionné : copie-le à la main"))};
  document.getElementById("b-import").onclick=()=>{try{const d=JSON.parse(ta.value);if(!d||!d.logs)throw 0;logs=d.logs;weights=d.weights||[];saveLogs();saveWeights();if(d.check)store.setJson("check",d.check);msg("Données importées");renderProgress()}catch(e){msg("Texte non reconnu : colle le contenu d'une sauvegarde")}};
  const msg=t=>{document.getElementById("b-msg").textContent=t};
}

/* ---------- Temps théoriques ---------- */
function routeRefs(){return Object.entries(logs).filter(([k,v])=>v.done&&v.pace&&v.sport==="route"&&v.dist&&!isIntervalLog(v)).map(([k,v])=>({key:k,date:kd(k),dist:v.dist,sec:v.pace*v.dist,rpe:v.rpe||null,title:v.title||"Séance"}))}
function bestTen(){const t=PREDICT.tenKm(routeRefs(),TODAY);return t.length?t[0]:null}
function predictRace(ri){const b=bestTen();if(!b||!ri||!ri.dist)return null;return PREDICT.timeFor(b.t10,ri.dist,ri.dplus||0,ri.terrain||"roulant")}
const terrainSel=(id,val)=>{const s=el("select",{id});Object.entries(PREDICT.TERRAINS).forEach(([k,t])=>s.append(el("option",{value:k,text:t.name})));s.value=val||"roulant";return s};
function renderTemps(){
  const refBox=document.getElementById("t-ref");refBox.innerHTML="";
  const list=PREDICT.tenKm(routeRefs(),TODAY);const b=list[0];
  if(!b){refBox.append(el("p",{text:"Aucune référence pour l'instant. Valide une séance sur route avec sa distance et un ressenti (8 à 10 si c'était à fond), ou ajoute une course passée dans Progression."}));
    ["t-std","t-races"].forEach(id=>document.getElementById(id).innerHTML="");return}
  refBox.append(el("p",{class:"lead"},"Ta référence : ",el("b",{text:b.title}),", "+fr(b.dist,2)+" km en "+PREDICT.fmtLong(b.sec)+" ("+shortDate(b.date)+(b.rpe?", ressenti "+b.rpe:"")+"). Équivalent 10 km : ",el("b",{text:PREDICT.fmtLong(b.t10)}),"."));
  if(!b.reliable)refBox.append(el("p",{class:"small",text:"Fiabilité moyenne : cette référence n'est pas un effort à fond (ressenti < 8). Les temps sont corrigés, mais un vrai test (5 ou 10 km à fond) les rendra plus justes."}));
  if(list.length>1)refBox.append(el("p",{class:"small",text:"Autres références prises en compte : "+list.slice(1,4).map(x=>x.title+" → 10 km en "+PREDICT.fmtLong(x.t10)).join(" · ")}));
  const tbl=(head,rows)=>{const t=el("table");t.append(el("thead",{},el("tr",{},...head.map(h=>el("th",{text:h})))));const tb=el("tbody");rows.forEach(r=>{const tr=el("tr",{class:r.cls||""});r.cells.forEach(c=>tr.append(el("td",{},c)));tb.append(tr)});t.append(tb);return el("div",{class:"tbl"},t)};
  const std=[["5 km",5],["10 km",10],["Semi-marathon",21.0975],["Marathon",42.195]].map(([n,d])=>{const r=PREDICT.timeFor(b.t10,d,0,"route");return{cells:[n,PREDICT.fmtLong(r.sec),fmtPace(r.pace)+"/km",PREDICT.fmt(r.lo)+" à "+PREDICT.fmt(r.hi)]}});
  const s=document.getElementById("t-std");s.innerHTML="";s.append(tbl(["Distance","Temps théorique","Allure","Fourchette"],std));
  const rows=allRaceInfos().filter(r=>r.dist&&!(r.hidden)).map(r=>{const p=PREDICT.timeFor(b.t10,r.dist,r.dplus||0,r.terrain||"roulant");
    return{cls:parse(r.date)<TODAY?"past":"",cells:[r.name+(r.user?" (ajoutée)":""),shortDate(parse(r.date))+" "+r.date.slice(0,4),fr(r.dist,1)+" km · "+(r.dplus||0)+" m"+(r.est?" (D+ estimé)":""),PREDICT.TERRAINS[r.terrain||"roulant"].name,el("b",{text:PREDICT.fmt(p.sec)}),PREDICT.fmt(p.lo)+" à "+PREDICT.fmt(p.hi),fr(p.kmh)+" km/h"]}});
  const rc=document.getElementById("t-races");rc.innerHTML="";rc.append(tbl(["Course","Date","Format","Terrain","Temps théorique","Fourchette","Vitesse"],rows));
}
function initWhatIf(){
  const box=document.getElementById("t-whatif");
  const d=el("input",{type:"number",id:"wi-dist",inputmode:"decimal",step:"0.1",min:"1",value:"42"}),dp=el("input",{type:"number",id:"wi-dplus",inputmode:"numeric",step:"10",min:"0",value:"2000"});
  const ts=terrainSel("wi-terrain","montagne");const out=el("p",{class:"lead","aria-live":"polite"});
  const go=()=>{const b=bestTen();if(!b){out.textContent="Il faut d'abord une référence sur route.";return}const r=PREDICT.timeFor(b.t10,+d.value||0,+dp.value||0,ts.value);
    out.textContent="Temps théorique : "+PREDICT.fmt(r.sec)+" (fourchette "+PREDICT.fmt(r.lo)+" à "+PREDICT.fmt(r.hi)+"), soit "+fr(r.kmh)+" km/h et "+fr(r.ke)+" km-effort."};
  [d,dp,ts].forEach(x=>x.oninput=go);
  box.append(el("div",{class:"fields"},el("label",{for:"wi-dist"},el("span",{text:"Distance (km)"}),d),el("label",{for:"wi-dplus"},el("span",{text:"D+ (m)"}),dp),el("label",{for:"wi-terrain"},el("span",{text:"Terrain"}),ts)),out);
  box._go=go;
}


/* ---------- Stratégie de course ---------- */
let stratRace=store.get("stratRace","");
let raceCP=store.json("raceCP",{});let raceStart=store.json("raceStart",{});
const saveCP=()=>{store.setJson("raceCP",raceCP);store.setJson("raceStart",raceStart)};
function raceKind(ri){const ke=ri.dist+(ri.dplus||0)/100;if(ri.terrain==="route")return ri.dist<=12?"route-court":ri.dist<=22?"route-semi":"route-long";return ke<=45?"trail-court":ke<=100?"trail-long":"ultra"}
const STRAT={
 "route-court":{phases:[["Départ (0-1 km)","Pars à ton allure cible, pas plus vite : au plus 3 s/km sous l'objectif. Laisse partir ceux qui s'enflamment."],["Installation (1-5 km)","Allure régulière, respiration contrôlée. Cale-toi derrière un groupe à ta vitesse."],["Le dur (5-8 km)","C'est là que la tête lâche : reste sur l'allure, coupe la course en 1 km à la fois."],["Finish (8-10 km)","Accélère progressivement à 2 km de l'arrivée, à fond sur les 500 derniers mètres."]],
  tips:["Échauffement de 15-20 min avec 3-4 accélérations de 20 s, fini 10 min avant le départ.","Rien à manger pendant la course : le repas d'avant suffit.","Montre en allure moyenne au tour (lap) de 1 km pour éviter les variations du GPS."]},
 "route-semi":{phases:[["0-5 km","1 à 2 % plus lent que l'allure cible. Tu dois avoir l'impression de te retenir."],["5-15 km","Allure cible, stable. Bois aux ravitos, 1 gel vers 45-50 min si l'effort dépasse 1 h 15."],["15-21 km","Si tu te sens bien à 15 km, accélère par paliers de 2-3 s/km."]],tips:["Un départ trop rapide de 10 s/km coûte souvent 2 à 3 min à la fin.","Repère les ravitos sur le plan du parcours avant la course."]},
 "route-long":{phases:[["0-10 km","Plus lent que l'allure cible de 3-5 s/km. Commence à boire et manger dès 20 min."],["10-30 km","Allure cible, régulière. Une prise toutes les 20 min, sans en sauter une."],["30-42 km","Le marathon commence ici. Garde la foulée courte, découpe en blocs de 2 km."]],tips:["Le mur du 30e km se prépare dès le départ : partir lentement et manger tôt.","Si l'allure chute de plus de 15 s/km, ralentis volontairement 2 km et mange : on récupère souvent."]},
 "trail-court":{phases:[["Premier quart","Pars en Z2-Z3, même si ça bouchonne : on double plus tard. Ne grimpe pas en courant ce que tu ne pourrais pas tenir 30 min."],["Milieu","Montées raides (> 15 %) en marche active, mains sur les cuisses ou bâtons. Relance dès que ça s'adoucit. Descentes relâchées, regard 3-4 m devant."],["Dernier quart","Si tu as encore de l'énergie, c'est ici que tu gagnes des places, surtout en descente et sur le plat."]],tips:["Mange à partir de 30 min si l'effort dépasse 1 h 15, de préférence en montée.","Ravitos : remplir, prendre, repartir, moins de 2 min."]},
 "trail-long":{phases:[["0-30 %","Strictement en Z2. Tu dois pouvoir parler. Marche toutes les montées raides dès le départ, même les premières."],["30-70 %","Allure stable. Manger toutes les 20 min, boire à la soif. Point toutes les heures : manger ? boire ? douleur ? frottement ?"],["70-100 %","La vraie course commence. Relance sur le plat et en descente si les jambes le permettent ; sinon, tiens la marche active."]],tips:["Ravitos : arrive en sachant ce que tu prends, repars en mangeant. 5 min maximum.","Coup de mou : mange, ralentis 20 min, puis juge. Ne décide jamais d'abandonner à chaud.","Descentes : petits pas rapides, ne freine pas en talon pour épargner les quadriceps."]},
 "ultra":{phases:[["0-25 %","Beaucoup plus lent que ce que tu peux faire. Z1-Z2, marche dès que ça monte. Laisse partir tout le monde."],["25-60 %","Routine : manger, boire, sel, une base de vie bien gérée. Préparer la nuit avant qu'elle tombe (frontale, couche chaude)."],["60-85 %","Le moment le plus dur : fatigue, sommeil, estomac. Avance de ravito en ravito, micro-sieste de 10-15 min si tu t'endors en marchant."],["85-100 %","Tu connais la fin : garde ta routine jusqu'à la ligne, ne relâche pas la nutrition."]],tips:["Sur 20 h et plus, le temps passé aux ravitos et bases de vie pèse lourd : prévois 3-5 min par ravito, 20-30 min par base de vie.","Change de chaussettes et soigne les pieds à mi-course.","Caféine de préférence la nuit et dans la 2e moitié."]}
};
function stratRaces(){return allRaceInfos().filter(r=>r.dist&&!r.hidden&&parse(r.date)>=addDays(TODAY,-1))}
function renderStrategy(){
  const box=document.getElementById("st-body");box.innerHTML="";
  const sel=document.getElementById("st-race");sel.innerHTML="";
  const races=stratRaces();
  if(!races.length){box.append(el("p",{text:"Aucune course à venir avec une distance. Ajoute-en une dans Mes courses."}));return}
  races.forEach(r=>sel.append(el("option",{value:r.date,text:shortDate(parse(r.date))+" "+r.date.slice(0,4)+" · "+r.name})));
  if(!races.some(r=>r.date===stratRace))stratRace=races[0].date;sel.value=stratRace;
  sel.onchange=()=>{stratRace=sel.value;store.set("stratRace",stratRace);renderStrategy()};
  const ri=raceInfo(stratRace);const pr=predictRace(ri);const ke=ri.dist+(ri.dplus||0)/100;const kind=raceKind(ri);const S=STRAT[kind];
  const tbl=(head,rows)=>{const t=el("table");if(head)t.append(el("thead",{},el("tr",{},...head.map(h=>el("th",{text:h})))));const tb=el("tbody");rows.forEach(r=>tb.append(el("tr",{},...r.map(c=>el("td",{},c)))));t.append(tb);return el("div",{class:"tbl"},t)};
  box.append(el("p",{class:"small",text:fr(ri.dist,1)+" km · "+(ri.dplus||0)+" m D+ · "+fr(ke)+" km-effort · "+PREDICT.TERRAINS[ri.terrain||"roulant"].name}));
  if(!pr){box.append(el("p",{text:"Ajoute une référence sur route (séance à fond avec distance) pour obtenir les objectifs de temps."}))}
  else{
    box.append(el("h3",{text:"Tes 3 objectifs"}));
    const tiles=el("div",{class:"tiles"});
    [["A",pr.lo,"Jour parfait"],["B",pr.sec,"Objectif réaliste"],["C",pr.hi,"Jour difficile : finir"]].forEach(([k,t,l])=>tiles.append(el("div",{class:"tile goal goal-"+k},el("span",{class:"eyebrow",text:"Objectif "+k}),el("b",{text:kind.startsWith("route")?PREDICT.fmtLong(t):PREDICT.fmt(t)}),el("span",{text:l+(kind.startsWith("route")?" · "+fmtPace(t/ri.dist)+"/km":" · "+fr(ri.dist/(t/3600))+" km/h")}))));
    box.append(tiles,el("p",{class:"small",text:"Tu pars sur l'objectif B. Tu ne vises A qu'après la moitié de la course, si tout va bien. C est ta limite pour finir sans te blesser."}));
  }
  {const tp=taperFor(ri);box.append(el("h3",{text:"Affûtage"}));
    if(!tp)box.append(el("p",{class:"small",text:(ri.prio||"C")==="C"?"Course C (entraînement) : pas d'affûtage spécifique, juste un allègement la veille.":"Course passée."}));
    else if(tp.far)box.append(el("p",{class:"small",text:"Course dans plus de 2 mois : l'analyse de la fraîcheur du jour J sera fiable à moins de 8 semaines. Cible : +"+tp.tg.lo+" à +"+tp.tg.hi+"."}));
    else box.append(el("p",{class:"banner "+(tp.ok?"good":"warn"),text:"Fraîcheur prévue le jour J : "+(tp.tsb>=0?"+":"")+Math.round(tp.tsb)+" (cible +"+tp.tg.lo+" à +"+tp.tg.hi+" pour une course "+(ri.prio||"C")+"). "+tp.advice}))}
  box.append(el("h3",{text:"Le déroulé"}),tbl(["Phase","Ce que tu fais"],S.phases));
  /* points de passage */
  box.append(el("h3",{text:"Temps de passage"}));
  const st=el("input",{type:"time",id:"st-start",value:raceStart[stratRace]||(kind.startsWith("route")?"09:30":"06:00")});
  st.onchange=()=>{raceStart[stratRace]=st.value;saveCP();renderStrategy()};
  box.append(el("div",{class:"fields"},el("label",{for:"st-start"},el("span",{text:"Heure de départ"}),st)));
  let cps=raceCP[stratRace];const auto=!cps||!cps.length;
  if(auto){const step=ri.dist<=12?2:ri.dist<=25?5:ri.dist<=60?10:20;cps=[];for(let d=step;d<ri.dist-0.5;d+=step)cps.push({name:"km "+d,km:d,dplus:Math.round((ri.dplus||0)*d/ri.dist)})}
  const all=[...cps].sort((a,b)=>a.km-b.km).concat([{name:"Arrivée",km:ri.dist,dplus:ri.dplus||0,finish:true}]);
  const [hh,mm]=(st.value||"06:00").split(":").map(Number);const t0=hh*3600+mm*60;
  const clock=s=>{s=Math.round(t0+s)%86400;return String(Math.floor(s/3600)).padStart(2,"0")+":"+String(Math.floor(s%3600/60)).padStart(2,"0")};
  if(pr){
    let prev=0,prevKm=0;
    const rows=all.map(c=>{const x=Math.min(1,(c.km+(c.dplus||0)/100)/ke);const t=PREDICT.elapsed(pr.sec,ke,x);const seg=t-prev;const segKm=c.km-prevKm;prev=t;prevKm=c.km;
      return[c.name,fr(c.km,1)+" km"+(ri.dplus?" · "+(c.dplus||0)+" m":""),PREDICT.fmt(t),clock(t),segKm>0?(kind.startsWith("route")?fmtPace(seg/segKm)+"/km":fr(segKm/(seg/3600))+" km/h"):"",
        c.finish||auto?"":el("button",{type:"button",class:"x",text:"Supprimer",onclick:()=>{raceCP[stratRace]=raceCP[stratRace].filter(z=>z!==c);saveCP();renderStrategy()}})]});
    box.append(tbl(["Point","Distance · D+ cumulé","Temps","Heure","Allure du tronçon",""],rows));
    box.append(el("p",{class:"small",text:(auto?"Points automatiques. Ajoute les vrais ravitos (distance et D+ cumulés, sur la fiche de la course) pour un plan précis. ":"")+"Les temps intègrent un ralentissement progressif de "+Math.round(PREDICT.fade(ke)*100)+" % entre le début et la fin, normal sur cette distance."}));
  }
  const nm=el("input",{type:"text",id:"cp-name",placeholder:"ex. Ravito 1"}),km=el("input",{type:"number",id:"cp-km",inputmode:"decimal",step:"0.1",min:"0"}),dp=el("input",{type:"number",id:"cp-dp",inputmode:"numeric",step:"10",min:"0"});
  const add=el("form",{class:"fields"},el("label",{for:"cp-name"},el("span",{text:"Point de passage"}),nm),el("label",{for:"cp-km"},el("span",{text:"Km"}),km),el("label",{for:"cp-dp"},el("span",{text:"D+ cumulé (m)"}),dp),el("button",{class:"btn primary",type:"submit",text:"Ajouter"}));
  add.onsubmit=e=>{e.preventDefault();if(!(+km.value>0))return;raceCP[stratRace]=(raceCP[stratRace]||[]).concat([{name:nm.value.trim()||"Point "+km.value,km:+km.value,dplus:+dp.value||0}]);saveCP();renderStrategy()};
  box.append(add);
  box.append(el("h3",{text:"Les clés de cette course"}));const ul=el("ul");S.tips.forEach(t=>ul.append(el("li",{text:t})));box.append(ul);
  if(ri.terrain!=="route"){box.append(el("h3",{text:"En montée et en descente"}));const u2=el("ul");
    ["Marche dès que la pente dépasse environ 15 % ou que tu sors de Z2 : sur un trail long, une marche active à 5-6 km/h coûte bien moins qu'une course lente.","Bâtons : pousse avec les deux en même temps dans les raidards, range-les sur le plat.","Descente : petits appuis rapides, bras écartés pour l'équilibre, ne bloque pas les genoux.","Au sommet d'une montée, trottine 1 min pour relancer avant de dérouler la descente."].forEach(t=>u2.append(el("li",{text:t})));box.append(u2)}
  box.append(el("p",{},el("a",{href:"#calcul",text:"Plan de nutrition de cette course →",onclick:()=>presetFromRace(stratRace)}),"  ",el("a",{href:"#routine",text:"Routine avant course →"})));
}

/* ---------- Accueil : check-in du matin et forme du jour ---------- */
let editCheckin=false,inHome=false;
const Q3=[["sleep","Sommeil",["Très mauvais","Mauvais","Moyen","Bon","Excellent"],1],["legs","Jambes",["Très lourdes","Lourdes","Normales","Bonnes","Fraîches"],1],["pain","Douleur",["Aucune","Légère","Gênante","Forte"],0]];
function renderFormPanel(){
  const box=document.getElementById("form-panel");if(!box)return;box.innerHTML="";box.className="panel hero";
  const k=iso(TODAY);const c=checkins[k];const r=readinessFor(TODAY);
  const ring=el("div",{class:"ring big "+r.level},el("b",{text:String(r.score)}),el("span",{text:"/100"}));
  const head=el("div",{class:"readyhead"},ring,el("div",{},el("div",{class:"eyebrow",text:fmtDate(TODAY)}),
    el("h2",{text:!r.answered?"Comment tu te sens ?":r.level==="vert"?"Feu vert":r.level==="orange"?"Forme moyenne":"Récupération"}),
    el("p",{class:"small",text:r.answered?(r.level==="vert"?"Séance comme prévue.":"Ta séance est adaptée automatiquement."):(r.rhr||r.hrv?"Score provisoire d'après ta montre. Réponds en 10 secondes pour l'affiner.":"Réponds en 10 secondes : ta séance s'adapte toute seule.")})));
  if(!r.answered)ring.classList.add("pending");
  box.append(head);
  const watch=[];if(r.rhr)watch.push("FC réveil "+r.rhr+(r.rhrAvg?" (moy. "+r.rhrAvg+")":""));if(r.hrv)watch.push("VFC "+Math.round(r.hrv)+" ms"+(r.hrvAvg?" (moy. "+r.hrvAvg+")":""));if(r.sleepH)watch.push("sommeil "+String(r.sleepH).replace(".",",")+" h");if(r.sleepScore)watch.push("score "+r.sleepScore);
  if(watch.length)box.append(el("p",{class:"watch",text:"⌚ "+watch.join(" · ")}));
  const rec=recoveryState(TODAY);
  if(rec)box.append(el("p",{class:"watch",text:"🔄 Récup après "+rec.name+" : jour "+rec.i+"/"+rec.N+(rec.note?" · "+rec.note:"")}));
  if(c&&!editCheckin){
    if(r.reasons.length){const ul=el("ul",{class:"why"});r.reasons.forEach(t=>ul.append(el("li",{class:r.level==="rouge"?"bad":"warn",text:t})));box.append(ul)}
    box.append(el("button",{type:"button",class:"linkbtn",text:"Modifier mes réponses",onclick:()=>{editCheckin=true;renderFormPanel()}}));return;
  }
  const draft=Object.assign({legs:3,pain:0,sleep:null},c||{});
  const noWatchSleep=!(r.sleepH||r.sleepScore);
  Q3.forEach(([key,label,opts,base])=>{
    if(key==="sleep"&&!noWatchSleep&&draft.sleep==null){}
    const seg=el("div",{class:"seg scale",role:"group","aria-label":label});
    opts.forEach((t,i)=>{const v=i+base;const b=el("button",{type:"button","aria-pressed":String(draft[key]===v),title:t,text:key==="pain"?["0","1","2","3"][i]:String(v)});
      b.onclick=()=>{draft[key]=draft[key]===v&&key==="sleep"?null:v;[...seg.children].forEach((x,j)=>x.setAttribute("aria-pressed",String(draft[key]===j+base)));lab.textContent=lt()};seg.append(b)});
    const lt=()=>label+" : "+(draft[key]==null?(key==="sleep"?(noWatchSleep?"à remplir":"selon la montre"):"—"):opts[draft[key]-base]);
    const lab=el("span",{class:"lbl",text:lt()});box.append(el("div",{class:"qrow"},lab,seg));
  });
  box.append(el("button",{type:"button",class:"btn primary wide",text:"Valider",onclick:()=>{const ans={legs:draft.legs,pain:draft.pain,at:Date.now()};if(draft.sleep!=null)ans.sleep=draft.sleep;
    checkins[k]=ans;saveCheckins();editCheckin=false;postAnswer(k,ans);uploadIcs();renderHome()}}));
}

/* ---------- Forme et charge ---------- */
function renderForme(){
  const css=getComputedStyle(document.documentElement);const c1=css.getPropertyValue("--s1").trim(),c2=css.getPropertyValue("--s2").trim();
  const good=css.getPropertyValue("--accent").trim(),bad=css.getPropertyValue("--hard").trim();
  _pmc=null;const p=pmcNow();const f=formNow();const z=PRO.tsbZone(f.tsb);
  const tiles=document.getElementById("fo-tiles");tiles.innerHTML="";
  const t=(v,l,cls)=>tiles.append(el("div",{class:"tile "+(cls||"")},el("b",{text:v}),el("span",{text:l})));
  t(String(Math.round(f.ctl)),"Forme (charge chronique, 42 j)");
  t(String(Math.round(f.atl)),"Fatigue (charge aiguë, 7 j)");
  t((f.tsb>=0?"+":"")+Math.round(f.tsb),"Fraîcheur : "+z.name.toLowerCase(),"z-"+z.z);
  t(f.acwr?f.acwr.toFixed(2).replace(".",","):"—","Ratio aiguë / chronique",f.acwr>1.5?"z-surcharge":f.acwr&&f.acwr<0.8?"z-tres-frais":"");
  {const rr=Math.round(f.ramp*10)/10;t((rr>0?"+":"")+fr(rr===0?0:rr,1),"Évolution de la forme sur 7 j",f.ramp>8?"z-surcharge":"")}
  const al=document.getElementById("fo-alerts");al.innerHTML="";const A=[];
  if(f.acwr>1.5)A.push(["bad","Ta charge des 7 derniers jours est "+Math.round((f.acwr-1)*100)+" % au-dessus de ta charge habituelle : c'est la zone où le risque de blessure grimpe. Allège 2-3 jours."]);
  else if(f.acwr>1.3)A.push(["warn","Charge en hausse rapide (ratio "+f.acwr.toFixed(2).replace(".",",")+") : reste vigilant aux douleurs."]);
  if(f.ramp>8)A.push(["warn","La forme monte de plus de 8 points par semaine : progression trop rapide pour durer."]);
  if(f.tsb<-30)A.push(["bad","Fraîcheur très basse : fatigue accumulée. Le plan s'allège automatiquement."]);
  if(f.acwr&&f.acwr<0.8&&f.ctl>15)A.push(["warn","Charge récente faible par rapport à ta base : tu perds de la forme si ça dure."]);
  if(!A.length)A.push(["good","Rien d'anormal : ta charge progresse dans une zone raisonnable."]);
  A.forEach(([lv,tx])=>al.append(el("p",{class:"banner "+lv,text:tx})));
  const last=p.filter(x=>x.d>=PRO.shift(iso(TODAY),-120));
  chart(document.getElementById("ch-ctl"),{type:"line",label:"Forme et fatigue",yFmt:v=>String(Math.round(v)),empty:"Pas encore de séances.",
    series:[{name:"Forme (42 j)",color:c1,points:last.map(x=>({x:parse(x.d),y:Math.round(x.ctl*10)/10,tip:"Forme "+Math.round(x.ctl)}))},{name:"Fatigue (7 j)",color:c2,points:last.map(x=>({x:parse(x.d),y:Math.round(x.atl*10)/10,tip:"Fatigue "+Math.round(x.atl)}))}],dots:false,yMin:0});
  chart(document.getElementById("ch-tsb"),{type:"bar",label:"Fraîcheur",yFmt:v=>(v>0?"+":"")+Math.round(v),empty:"Pas encore de séances.",
    series:[{name:"Fraîcheur",color:c1,points:last.filter((x,i)=>i%2===0||last.length<60).map(x=>({x:parse(x.d),y:Math.round(x.tsb),color:x.tsb<-30?bad:x.tsb<-10?c1:good,tip:"Fraîcheur "+(x.tsb>=0?"+":"")+Math.round(x.tsb)+" · "+PRO.tsbZone(x.tsb).name}))}]});
  const wl=wellList().filter(w=>w.date>=PRO.shift(iso(TODAY),-90));
  chart(document.getElementById("ch-hrv"),{type:"line",label:"VFC",dots:false,yFmt:v=>Math.round(v)+" ms",empty:"La VFC arrive avec la synchro de la montre si elle la mesure la nuit.",series:[{name:"VFC",color:c1,points:wl.filter(w=>w.hrv).map(w=>({x:parse(w.date),y:w.hrv,tip:"VFC "+Math.round(w.hrv)+" ms"}))}]});
  chart(document.getElementById("ch-rhr"),{type:"line",label:"FC au repos",dots:false,yFmt:v=>Math.round(v)+"",empty:"La FC au repos arrive avec la synchro de la montre.",series:[{name:"FC repos",color:c2,points:wl.filter(w=>w.rhr).map(w=>({x:parse(w.date),y:w.rhr,tip:"FC repos "+Math.round(w.rhr)}))}]});
  const rd=Object.keys(checkins).sort().filter(k=>k>=PRO.shift(iso(TODAY),-90)).map(k=>{const r=SCORE.compute({date:k,ans:checkins[k],well:wellList()});return{x:parse(k),y:r.score,tip:"Forme du jour "+r.score+"/100 ("+r.level+")"}});
  chart(document.getElementById("ch-ready"),{type:"line",label:"Forme du jour",yMin:0,yMax:100,yFmt:v=>Math.round(v)+"",empty:"Fais ton check-in du matin sur l'accueil pour suivre ta forme du jour.",series:[{name:"Forme du jour",color:c1,points:rd}]});
}

/* ---------- Blocs d'alternance ---------- */
function renderBlocks(){
  const box=document.getElementById("alt-box");if(!box)return;box.innerHTML="";
  const list=el("div",{class:"hlist"});
  [...blocks].sort((x,y)=>x.from<y.from?-1:1).forEach(b=>list.append(el("div",{class:"hrow"},el("span",{text:shortDate(parse(b.from))+" → "+shortDate(parse(b.to))+" "+b.to.slice(0,4)}),el("b",{text:SITE[b.site]}),
    el("button",{type:"button",class:"x",text:"Supprimer",onclick:()=>{blocks=blocks.filter(x=>x!==b);saveBlocks();renderBlocks();renderPlanning()}}))));
  if(!blocks.length)list.append(el("p",{class:"small",text:"Aucun bloc : le planning utilise le bouton Tarbes / Périgueux pour tous les jours."}));
  const fr0=el("input",{type:"date",id:"alt-from",required:"required"}),to=el("input",{type:"date",id:"alt-to",required:"required"});
  const sp=el("select",{id:"alt-site"},el("option",{value:"t",text:"Tarbes"}),el("option",{value:"p",text:"Périgueux"}));
  const f=el("form",{class:"fields"},el("label",{for:"alt-from"},el("span",{text:"Du"}),fr0),el("label",{for:"alt-to"},el("span",{text:"Au"}),to),el("label",{for:"alt-site"},el("span",{text:"Site"}),sp),el("button",{class:"btn primary",type:"submit",text:"Ajouter le bloc"}));
  f.onsubmit=e=>{e.preventDefault();if(!fr0.value||!to.value||to.value<fr0.value)return;blocks.push({from:fr0.value,to:to.value,site:sp.value});saveBlocks();renderBlocks();renderPlanning()};
  box.append(list,f);
}

/* ---------- Courses : affûtage et bilan ---------- */
function taperFor(ri){
  const tg=PRO.taperTarget(raceKe(ri),ri.prio||"C");if(!tg)return null;
  const p=_pmc||pmcNow();const last=p.at(-1);const rd=ri.date;if(rd<=iso(TODAY))return null;
  const L={};for(let d=addDays(TODAY,1);iso(d)<rd;d=addDays(d,1)){const s=PLAN.sessionFor(d,ctxFor(d));L[iso(d)]=s?PRO.loadOf(null,s.kind,plannedMinOf(s)):0}
  const proj=PRO.pmc(L,iso(addDays(TODAY,1)),PRO.shift(rd,-1),{ctl:last.ctl,atl:last.atl});
  const end=proj.at(-1)||last;const tsb=Math.round(end.ctl-end.atl);
  let advice;
  if(tsb<tg.lo)advice="Fraîcheur prévue trop basse : allège de 20 % de plus la dernière semaine, et supprime la séance de qualité à J-3.";
  else if(tsb>tg.hi)advice="Fraîcheur prévue très haute : garde une courte séance de rappel à J-4 et J-2 pour ne pas arriver rouillé.";
  else advice="Affûtage bien calibré : suis le plan tel quel.";
  return{tsb,tg,ctl:end.ctl,advice,ok:tsb>=tg.lo&&tsb<=tg.hi,far:(parse(rd)-TODAY)/864e5>60};
}
function bilanForm(r,row){
  const res=raceResults[r.date]||{};
  const f=el("form",{class:"fields raceform"});
  const sec=res.sec||0;const H=el("input",{type:"number",id:"bh-"+r.date,min:"0",value:sec?Math.floor(sec/3600):""}),M=el("input",{type:"number",id:"bm-"+r.date,min:"0",max:"59",value:sec?Math.floor(sec%3600/60):""}),Sx=el("input",{type:"number",id:"bs-"+r.date,min:"0",max:"59",value:sec?sec%60:""});
  const rank=el("input",{type:"text",id:"br-"+r.date,placeholder:"ex. 152/890",value:res.rank||""});
  const score=el("input",{type:"number",id:"bu-"+r.date,min:"0",max:"1000",placeholder:"ex. 612",value:res.score||""});
  const rpe=el("select",{id:"be-"+r.date});for(let i=1;i<=10;i++)rpe.append(el("option",{value:String(i),text:String(i)}));rpe.value=String(res.rpe||8);
  const gi=el("select",{id:"bg-"+r.date},...["Aucun souci","Petite gêne","Gros problème digestif"].map(t=>el("option",{value:t,text:t})));gi.value=res.gi||"Aucun souci";
  const notes=el("textarea",{id:"bn-"+r.date,rows:"3",placeholder:"Ce qui a marché, ce qu'il faut changer (allure, nutrition, matériel…)"});notes.value=res.notes||"";
  f.append(el("label",{for:H.id},el("span",{text:"Heures"}),H),el("label",{for:M.id},el("span",{text:"Minutes"}),M),el("label",{for:Sx.id},el("span",{text:"Secondes"}),Sx),
    el("label",{for:rank.id},el("span",{text:"Classement"}),rank),el("label",{for:score.id},el("span",{text:"Score UTMB (sur utmb.world)"}),score),el("label",{for:rpe.id},el("span",{text:"Effort (1-10)"}),rpe),el("label",{for:gi.id},el("span",{text:"Estomac"}),gi),
    el("label",{for:notes.id,style:"grid-column:1/-1"},el("span",{text:"Notes"}),notes),
    el("div",{class:"controls"},el("button",{class:"btn primary",type:"submit",text:"Enregistrer le bilan"}),el("button",{class:"btn",type:"button",text:"Annuler",onclick:()=>renderMesCourses()})));
  f.onsubmit=e=>{e.preventDefault();const s=(+H.value||0)*3600+(+M.value||0)*60+(+Sx.value||0);if(!s)return;
    raceResults[r.date]={sec:s,rank:rank.value.trim(),score:+score.value||null,rpe:+rpe.value,gi:gi.value,notes:notes.value.trim()};saveResults();
    const sport=r.terrain==="route"?"route":"trail";
    const target=logs[r.date]&&logs[r.date].done?r.date:r.date+"~race";
    logs[target]=Object.assign({},logs[target],{done:true,sport,dist:r.dist,dplus:r.dplus||0,time:s,pace:Math.round(s/r.dist),rpe:+rpe.value,title:"Course : "+r.name,free:target.includes("~")});
    saveLogs();renderMesCourses()};
  row.replaceWith(f);
}

/* ---------- Objectifs A/B et UTMB Index visé, recalés sur ton dernier résultat ---------- */
const GOALS={"2027-01-16":{a:9300,b:9900,idx:[600,650],cat:"20K"},"2027-03-28":{a:23400,b:25200,idx:[530,580],cat:"50K"},
 "2027-05-29":{a:26100,b:27000,idx:[520,570],cat:"50K"},"2027-07-10":{a:45000,b:48600,c:"finir fort sous 15 h",idx:[500,550],cat:"100K"}};
/* facteur = temps réel / objectif B sur le dernier checkpoint couru (borné 0,9-1,15) ; score UTMB réel → Index visé recentré */
function goalFor(date){
  const g=GOALS[date];if(!g)return null;
  const done=Object.keys(GOALS).filter(d=>d<date&&raceResults[d]&&raceResults[d].sec).sort();const last=done.at(-1);
  let f=1,from=null,idx=g.idx.slice();
  if(last){f=Math.min(1.15,Math.max(0.9,raceResults[last].sec/GOALS[last].b));from=last;
    const sc=raceResults[last].score;if(sc>0){const d=GOALS[date].idx[0]-GOALS[last].idx[0];idx=[Math.round((sc+d-25)/5)*5,Math.round((sc+d+25)/5)*5]}}
  const r=x=>Math.round(x*f/300)*300;
  return{a:r(g.a),b:r(g.b),c:g.c,idx,cat:g.cat,from,f};
}
/* ---------- Mes courses ---------- */
function renderMesCourses(){
  const box=document.getElementById("mc-list");box.innerHTML="";
  const races=allRaceInfos();const b=bestTen();
  races.forEach(r=>{
    const past=parse(r.date)<TODAY;const p=b&&r.dist?PREDICT.timeFor(b.t10,r.dist,r.dplus||0,r.terrain||"roulant"):null;
    const row=el("div",{class:"race"+(r.hidden?" off":"")+(past?" past":"")});
    const d=parse(r.date);
    row.append(el("div",{class:"rdate"},el("b",{text:String(d.getUTCDate())}),el("span",{text:MABR[d.getUTCMonth()]+" "+d.getUTCFullYear()})));
    const info=el("div",{class:"rinfo"},el("b",{},el("span",{class:"prio p"+(r.prio||"C"),text:r.prio||"C"})," "+r.name),el("span",{class:"small",text:(r.dist?fr(r.dist,1)+" km · "+(r.dplus||0)+" m D+"+(r.est?" (D+ estimé : à corriger)":""):"distance à compléter")+" · "+PREDICT.TERRAINS[r.terrain||"roulant"].name+(r.user?" · ajoutée par toi":" · conseillée")+(r.hidden?" · retirée du planning":"")}));
    {const g=goalFor(r.date);if(g&&!r.hidden)info.append(el("span",{class:"rgoal",text:"🎯 Objectif A "+PREDICT.fmtLong(g.a)+" · B "+PREDICT.fmtLong(g.b)+(g.c?" · C "+g.c:"")+" · UTMB Index visé ≈ "+g.idx[0]+"-"+g.idx[1]+" ("+g.cat+")"+(g.from&&Math.abs(g.f-1)>0.005?" · recalé sur ton résultat du "+shortDate(parse(g.from))+" ("+(g.f>1?"+":"")+Math.round((g.f-1)*100)+" %)":"")}))}
    if(p&&!r.hidden&&!raceResults[r.date])info.append(el("span",{class:"rpred",text:"Temps théorique "+PREDICT.fmt(p.sec)+" ("+PREDICT.fmt(p.lo)+" à "+PREDICT.fmt(p.hi)+")"}));
    const res=raceResults[r.date];
    if(res){const diff=p?Math.round((res.sec/p.sec-1)*100):null;info.append(el("span",{class:"rpred",text:"Réalisé "+PREDICT.fmtLong(res.sec)+(res.score?" · score UTMB "+res.score:"")+(res.rank?" · "+res.rank:"")+(diff!=null?" · "+(diff>0?"+":"")+diff+" % vs théorique":"")}))}
    if(!past&&!r.hidden&&r.dist){const tp=taperFor(r);if(tp&&!tp.far)info.append(el("span",{class:"small "+(tp.ok?"ok":"warnt"),text:"Fraîcheur prévue le jour J : "+(tp.tsb>=0?"+":"")+Math.round(tp.tsb)+" (cible +"+tp.tg.lo+" à +"+tp.tg.hi+")"}))}
    if(r.url&&!past&&!r.hidden)info.append(el("span",{class:"small"},"🔗 ",el("a",{href:r.url,target:"_blank",rel:"noopener",text:r.urlLabel||"Inscription"})));
    row.append(info);
    const act=el("div",{class:"ract"});
    act.append(el("button",{type:"button",class:"btn",text:"Modifier",onclick:()=>editRace(r,row)}));
    if(past&&r.dist&&!r.hidden)act.append(el("button",{type:"button",class:"btn primary",text:raceResults[r.date]?"Modifier le bilan":"Bilan",onclick:()=>bilanForm(r,row)}));
    if(r.dist&&!r.hidden)act.append(el("a",{class:"btn",href:"#calcul",text:"Nutrition",onclick:()=>presetFromRace(r.date)}),el("a",{class:"btn",href:"#strategie",text:"Stratégie",onclick:()=>{stratRace=r.date;store.set("stratRace",r.date)}}));
    if(r.user)act.append(el("button",{type:"button",class:"btn",text:"Supprimer",onclick:()=>{userRaces=userRaces.filter(x=>x.id!==r.id);saveRaces();renderMesCourses()}}));
    else act.append(el("button",{type:"button",class:"btn",text:r.hidden?"Remettre":"Je ne la fais pas",onclick:()=>{raceEdits[r.date]=Object.assign({},raceEdits[r.date],{hidden:!r.hidden});saveRaces();renderMesCourses()}}));
    row.append(act);box.append(row);
  });
}
function raceForm(r,onSave,onCancel){
  const f=el("form",{class:"fields raceform"});const id=(r&&r.id)||("u"+Date.now().toString(36));
  const nm=el("input",{type:"text",id:"rf-name-"+id,required:"required",value:r?r.name:"",placeholder:"Nom de la course"});
  const dt=el("input",{type:"date",id:"rf-date-"+id,required:"required",value:r?r.date:iso(addDays(TODAY,30))});
  const di=el("input",{type:"number",id:"rf-dist-"+id,inputmode:"decimal",step:"0.1",min:"1",required:"required",value:r&&r.dist?r.dist:""});
  const dp=el("input",{type:"number",id:"rf-dplus-"+id,inputmode:"numeric",step:"10",min:"0",value:r?(r.dplus||0):0});
  const te=terrainSel("rf-ter-"+id,r?r.terrain:"roulant");
  const pr=el("select",{id:"rf-prio-"+id},el("option",{value:"A",text:"A : objectif majeur"}),el("option",{value:"B",text:"B : course importante"}),el("option",{value:"C",text:"C : course d'entraînement"}));pr.value=(r&&r.prio)||"C";
  const rec=r&&!r.user;
  if(rec){nm.disabled=true;dt.disabled=true}
  f.append(el("label",{for:nm.id},el("span",{text:"Nom"}),nm),el("label",{for:dt.id},el("span",{text:"Date"}),dt),el("label",{for:di.id},el("span",{text:"Distance (km)"}),di),
    el("label",{for:dp.id},el("span",{text:"D+ (m)"}),dp),el("label",{for:te.id},el("span",{text:"Terrain"}),te),el("label",{for:pr.id},el("span",{text:"Priorité"}),pr),
    el("div",{class:"controls"},el("button",{class:"btn primary",type:"submit",text:r?"Enregistrer":"Ajouter la course"}),onCancel?el("button",{class:"btn",type:"button",text:"Annuler",onclick:onCancel}):null));
  f.onsubmit=e=>{e.preventDefault();onSave({id,name:nm.value.trim(),date:dt.value,dist:+di.value,dplus:+dp.value||0,terrain:te.value,prio:pr.value})};
  return f;
}
function editRace(r,row){
  const f=raceForm(r,v=>{if(r.user){userRaces=userRaces.map(x=>x.id===r.id?v:x)}else{raceEdits[r.date]=Object.assign({},raceEdits[r.date],{dist:v.dist,dplus:v.dplus,terrain:v.terrain,prio:v.prio,est:false})}saveRaces();renderMesCourses()},()=>renderMesCourses());
  row.replaceWith(f);
}
function initAddRace(){
  const box=document.getElementById("mc-add");box.innerHTML="";
  box.append(raceForm(null,v=>{userRaces.push(v);saveRaces();initAddRace();renderMesCourses();document.getElementById("mc-msg").textContent=v.name+" ajoutée : elle apparaît dans le planning et dans les temps théoriques."}));
}

/* ---------- Navigation (onglets regroupés) ---------- */
const GROUPS=[
  {id:"accueil",name:"Accueil",views:[["accueil","Accueil"]]},
  {id:"entrainement",name:"Planning",views:[["planning","Calendrier"],["forme","Forme et charge"],["progres","Progression"],["routine","Routine course"]]},
  {id:"courses",name:"Courses",views:[["mescourses","Mes courses"],["temps","Temps théoriques"],["strategie","Stratégie de course"],["courses","Calendrier des courses"],["objectifs","Objectifs Diag"]]},
  {id:"nutrition",name:"Nutrition",views:[["calcul","Calcul nutrition"],["nutrition","Guide nutrition"]]},
  {id:"infos",name:"Infos",views:[["reglages","Montre"],["materiel","Matériel"],["plan","Plan et règles"]]}
];
const VIEWS=GROUPS.flatMap(g=>g.views.map(v=>v[0]));
const groupOf=v=>GROUPS.find(g=>g.views.some(x=>x[0]===v));
let curView="accueil";
const ICONS={accueil:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
  entrainement:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  courses:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  nutrition:'<path d="M12 21c-4.4 0-7-3.4-7-7.5C5 8.6 8.4 5 12 5s7 3.6 7 8.5c0 4.1-2.6 7.5-7 7.5zM12 5c0-1.5.8-2.5 2-3"/>',
  infos:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'};
function buildNav(){
  const nav=document.getElementById("nav-main");nav.innerHTML="";
  GROUPS.forEach(g=>{const a=el("a",{href:"#"+g.views[0][0],"data-g":g.id});
    a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICONS[g.id]+'</svg>';
    a.append(el("span",{text:g.name}));nav.append(a)});
}
function show(){
  let v=(location.hash||"").slice(1);if(!VIEWS.includes(v))v="accueil";curView=v;
  const g=groupOf(v);
  VIEWS.forEach(x=>{document.getElementById("v-"+x).hidden=x!==v});
  document.querySelectorAll("#nav-main a").forEach(a=>{if(a.dataset.g===g.id){a.setAttribute("aria-current","page");a.scrollIntoView({block:"nearest",inline:"nearest"})}else a.removeAttribute("aria-current")});
  const sub=document.getElementById("nav-sub");sub.innerHTML="";sub.hidden=g.views.length<2;
  g.views.forEach(([id,name])=>{const a=el("a",{href:"#"+id,text:name});if(id===v)a.setAttribute("aria-current","page");sub.append(a)});
  if(v==="planning"){view={y:selected.getUTCFullYear(),m:selected.getUTCMonth()};renderPlanning();renderBlocks()}
  if(v==="accueil")renderHome();
  if(v==="progres")renderProgress();
  if(v==="calcul")renderCalc();
  if(v==="temps"){renderTemps();document.getElementById("t-whatif")._go()}
  if(v==="mescourses")renderMesCourses();
  if(v==="strategie")renderStrategy();
  if(v==="reglages")renderReglages();
  if(v==="forme")renderForme();
}
window.addEventListener("hashchange",()=>{show();window.scrollTo(0,0)});
let rz;window.addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(curView==="progres")renderProgress();if(curView==="forme")renderForme()},200)});
document.getElementById("mode-base").onclick=()=>{mode="base";store.set("mode",mode);renderPlanning()};
document.getElementById("mode-race").onclick=()=>{mode="race";store.set("mode",mode);renderPlanning()};
document.getElementById("site-t").onclick=()=>{site="t";store.set("site",site);renderPlanning()};
document.getElementById("site-p").onclick=()=>{site="p";store.set("site",site);renderPlanning()};
document.getElementById("prev").onclick=()=>{view.m--;if(view.m<0){view.m=11;view.y--}renderPlanning()};
document.getElementById("next").onclick=()=>{view.m++;if(view.m>11){view.m=0;view.y++}renderPlanning()};
document.getElementById("today-btn").onclick=()=>{selected=(TODAY>=FIRST&&TODAY<=LAST)?TODAY:FIRST;view={y:selected.getUTCFullYear(),m:selected.getUTCMonth()};renderPlanning()};
document.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{pk=b.dataset.pk;store.set("pk",pk);renderPack()});
document.getElementById("check-reset").onclick=()=>{store.setJson("check",{});renderChecklist()};
buildNav();initWhatIf();initAddRace();renderCourses();renderPack();renderChecklist();initProgressForms();show();
maybeAutoSync();loadMeteo().then(()=>{if(curView==="accueil")renderHome()});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")maybeAutoSync()});
