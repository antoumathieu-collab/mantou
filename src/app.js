/* ---------- Appli : état, stockage ---------- */
const {parse,iso,addDays,MONTHS,DAYS,SITE,RACES,CHECK}=PLAN;
/* store : les erreurs d'écriture (quota plein, navigation privée) sont remontées à l'écran au lieu d'être avalées */
const storeFail=e=>{console.warn("Écriture impossible",e);if(!storeFail.shown){storeFail.shown=1;setTimeout(()=>{try{toast("Impossible d'enregistrer sur ce téléphone (stockage plein ?). Exporte une sauvegarde.","bad")}catch(x){}},0)}};
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){storeFail(e)}},
  json(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},setJson(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){storeFail(e)}}};
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
function toast(t,kind){let h=document.getElementById("toast");if(!h){h=document.createElement("div");h.id="toast";h.setAttribute("role","status");document.body.append(h)}
  h.className="toast "+(kind||"");h.textContent=t;h.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{h.hidden=true},4000)}
let site=store.get("site","t")==="p"?"p":"t";
const mode="race";
let logs=store.json("logs",{});
let weights=store.json("weights",[]);
const HEIGHT=1.79;
/* (ancien seed codé en dur supprimé : il réinjectait 3 doublons et une pesée de 86 kg) */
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
const RACE_INFO={"2027-02-21":{dist:20,dplus:495,terrain:"roulant",est:true,prio:"C",night:true},
 "2027-03-13":{dist:25,dplus:850,terrain:"montagne",prio:"C"},
 "2027-05-08":{dist:46,dplus:1400,terrain:"roulant",prio:"B",ctrl:true},
 "2027-05-29":{dist:45,dplus:2700,terrain:"montagne",prio:"B",jalon:true},
 "2027-06-12":{dist:25,dplus:800,terrain:"roulant",est:true,prio:"C",ctrl:true},
 "2027-07-10":{dist:69,dplus:3950,terrain:"technique",prio:"A",night:true},
 "2027-08-22":{dist:21.8,dplus:530,terrain:"roulant"},
 "2027-09-25":{dist:56,dplus:2800,terrain:"roulant",prio:"B"}};
let raceEdits=store.json("raceEdits",{});
let userRaces=store.json("userRaces",[]);
const saveRaces=()=>{store.setJson("raceEdits",raceEdits);store.setJson("userRaces",userRaces)};
function raceInfo(date){const u=userRaces.find(r=>r.date===date);if(u)return Object.assign({user:true},u);
  const r=RACES.find(x=>x[0]===date);if(!r)return null;return Object.assign({date,name:r[1],est:false,url:r[5]||"",urlLabel:r[6]||""},RACE_INFO[date]||{dist:null,dplus:0,terrain:"roulant"},raceEdits[date]||{})}
function allRaceInfos(){return RACES.map(r=>raceInfo(r[0])).concat(userRaces.map(u=>Object.assign({user:true},u))).sort((a,b)=>a.date<b.date?-1:1)}
const saveLogs=()=>{store.setJson("logs",logs);_pmc=null;_dayIdx=null;_M=null};
const saveWeights=()=>store.setJson("weights",weights);
let checkins=store.json("checkins",{}),wellness=store.json("wellness",{}),blocks=store.json("blocks",[]),raceResults=store.json("raceResults",{});
/* Blocs Tarbes/Périgueux : semés une seule fois (installation neuve), jamais réécrits par-dessus ceux de l'utilisateur */
/* Lieux : semés à l'installation ; le calendrier v2 (vacances, La Réunion, Corse) remplace l'ancien semis s'il n'a pas été modifié à la main */
if(!blocks.length||store.get("blocksSeed","")==="enit2627"){blocks=PLAN.ENIT_BLOCKS.map(b=>Object.assign({},b));store.setJson("blocks",blocks);store.set("blocksSeed","enit2627v2")}
PLAN.setOpt({morningRun:store.get("morningRun","1")!=="0"});
const saveCheckins=()=>store.setJson("checkins",checkins),saveWell=()=>store.setJson("wellness",wellness),saveBlocks=()=>store.setJson("blocks",blocks),saveResults=()=>store.setJson("raceResults",raceResults);
function siteFor(date){const k=typeof date==="string"?date:iso(date);const b=blocks.find(x=>x.from<=k&&k<=x.to);return b?b.site:site}
const ctxFor=date=>Object.assign(ctx(),{site:siteFor(date)});
const ctx=()=>({mode,site,hidden:Object.keys(raceEdits).filter(k=>raceEdits[k].hidden),
  extra:userRaces.map(u=>[u.date,u.name,(u.dist?String(u.dist).replace(".",",")+" km"+(u.dplus?", "+u.dplus+" m D+":""):"")+" · "+PREDICT.TERRAINS[u.terrain||"roulant"].name+". Ta course ajoutée.",(u.dist||0)>=30,false])});
/* ---------- Migration des données au démarrage (idempotente, avant tout rendu) ---------- */
function runMigration(){
  if(store.get("pd.schema","")===String(DATA.SCHEMA))return null;
  try{
    if(store.get("pd.legacy.v1",null)==null){const old={};for(const k of Object.keys(DATA.KEYS)){if(DATA.KEYS[k]==="secret"||/^pd\./.test(k))continue;const v=localStorage.getItem(k);if(v!=null)old[k]=v}store.setJson("pd.legacy.v1",old)}
    const today=iso(new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())));
    const {logs:nl,report}=DATA.migrateLogs(logs,{PRO,today,sessionFor:k=>{try{const d=parse(k);return PLAN.sessionFor(d,ctxFor(d))}catch(e){return null}}});
    logs=nl;store.setJson("logs",logs);
    store.setJson("pd.migration",{at:Date.now(),report});
    store.set("pd.schema",String(DATA.SCHEMA)); /* écrit en dernier : une coupure relance la migration */
    console.info("Migration des données",report);return report;
  }catch(e){console.warn("Migration impossible",e);return null}
}
runMigration();
/* index montre → clé : toujours dérivé des séances (plus de copie qui diverge) */
function rebuildGarminMap(){const m={};for(const[k,v]of Object.entries(logs))if(v&&v.garmin&&v.garmin.id)m[v.garmin.id]=k;return m}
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
  /* version maison : on ne rajoute un footing que si la séance de salle en avait un, et on garde sa durée prévue */
  const type=s.gymType||"A";const light=/60 %/.test(s.text);const run=!!s.withRun;
  const fd=run?((s.text.match(/Footing (\d+ h(?: \d+)?|\d+ min)/)||[])[1]||"30-40 min"):"";
  const keepTail=(s.text.match(/ Puis 10 min de proprio[^.]*\./)||[""])[0];
  Object.assign(s,{home:true,homeLight:light,salle:{title:s.title,dur:s.dur},
    title:(run?"Footing + renfo maison · ":"Renfo maison · ")+PLAN.GYM_NAMES[type],
    dur:run?PLAN.hm((PRO.parseMin(fd)||35)+30):"30 min",
    text:(run?"Footing "+fd+" en Z2, puis renfo maison ":"Renfo maison ")+(light?"(semaine allégée) ":"")+"(25-30 min). Matériel : une chaise, un sac à dos lesté (livres, bouteilles), un tapis. Puis 5 min de mobilité."+keepTail,
    withRun:run});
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


/* ---------- Montre COROS ou Garmin (via intervals.icu et la fonction Netlify /api/sync) ---------- */
const RUN_T=new Set(["Run","TrailRun","VirtualRun"]),BIKE_T=new Set(["Ride","VirtualRide","GravelRide","MountainBikeRide","EBikeRide"]),SWIM_T=new Set(["Swim","OpenWaterSwim"]);
const PLAN_START="2026-10-19";
const HISTORY_START="2026-09-01"; /* 1re synchro : on récupère aussi l'historique récent */
let garminMap=rebuildGarminMap();store.setJson("garminMap",garminMap);
function actSport(a){if(RUN_T.has(a.type)){const km=a.dist/1000;return a.type==="TrailRun"||(km>0&&(a.dplus||0)/km>=20)?"trail":"route"}if(BIKE_T.has(a.type))return"velo";if(SWIM_T.has(a.type))return"natation";if(HIKE_T.has(a.type))return"rando";return (a.time||0)>=1200?"autre":null}
const HIKE_T=new Set(["Hike","Walk"]);
const isRunSport=s=>s==="route"||s==="trail";
/* Allure de séance de fractionné : intervalles « work », sinon tours proches de l'allure prévue, sinon moyenne */
function targetPaceOf(s){const m=(s.text||"").match(/(\d)'(\d{2})/);return m?(+m[1])*60+(+m[2]):null}
function qualityPace(a,s){
  const laps=(a.laps||[]).filter(l=>l&&l.dist>0&&l.time>0);
  const work=laps.filter(l=>l.work);
  const sum=L=>{const d=L.reduce((x,l)=>x+l.dist,0),t=L.reduce((x,l)=>x+l.time,0);return d>0?t/(d/1000):null};
  if(work.length&&!DATA.autoLapsOnly(work,a.dist))return{pace:sum(work),how:"intervalles",laps:work};
  const tp=targetPaceOf(s);
  if(tp&&laps.length){const near=laps.filter(l=>{const p=l.time/(l.dist/1000);return Math.abs(p-tp)/tp<=0.08});if(near.length)return{pace:sum(near),how:"tours proches de l'allure prévue",laps:near}}
  return{pace:a.time/(a.dist/1000),how:"moyenne"};
}
const REF_RE=/\btest\b|\brace\b|compétition|competition|\bsemi\b|marathon/i;
function recordFrom(a,sport){
  const km=a.dist/1000;const r={done:true,load:a.load!=null?Math.round(a.load):null,sport,dist:Math.round(km*100)/100,dplus:Math.round(a.dplus||0),time:Math.round(a.time||0),hr:a.hr?Math.round(a.hr):null,garmin:{id:a.id,name:a.name}};
  if(a.start||(a.date&&a.date.length>=16))r.start=a.start||a.date.slice(11,16);
  if(Array.isArray(a.hrZoneTimes)&&a.hrZoneTimes.some(x=>x>0))r.hrZ={t:a.hrZoneTimes,b:Array.isArray(a.hrZones)?a.hrZones:null};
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
    for(const a of list){const k=garminMap[a.id];if(k&&logs[k]){const sp=actSport(a);const keep={rpe:logs[k].rpe,title:logs[k].title,gym:logs[k].gym,free:logs[k].free};const prevL=logs[k].load;logs[k]=Object.assign({},logs[k],recordFrom(a,sp),keep);if(logs[k].load==null&&prevL)logs[k].load=prevL;if(!logs[k].free)fixPace(logs[k],a,s);k.includes("~")?off++:upd++}else todo.push(a)}
    const slotFree=s&&s.run&&!(logs[day]&&logs[day].garmin&&garminMap[logs[day].garmin.id]===day);
    let pick=null;
    if(slotFree){const runs=todo.filter(a=>isRunSport(actSport(a))&&(a.time||0)>=300);
      /* la séance du jour = la course la plus proche de la durée prévue (et non la plus tôt) */
      if(runs.length)pick=DATA.closestTo(runs,PRO.parseMin(s.dur)||0)}
    for(const a of todo){
      const sp=actSport(a);
      if(a===pick){const prev=logs[day]||{};logs[day]=Object.assign({},prev,recordFrom(a,sp),{title:s.title,rpe:prev.rpe||(s.kind==="race"||REF_RE.test(a.name||"")?9:null)});fixPace(logs[day],a,s);garminMap[a.id]=day;upd++}
      else{const k=day+"~g"+a.id;const prev=logs[k]||{};logs[k]=Object.assign({},prev,recordFrom(a,sp),{free:true,title:a.name||"Activité",rpe:prev.rpe||(REF_RE.test(a.name||"")?9:null)});fixPace(logs[k],a,null);garminMap[a.id]=k;off++}
    }
  }
  saveLogs();store.setJson("garminMap",garminMap);
  return{read,upd,off};
}

/* Activités supprimées (ou fusionnées) sur intervals.icu : une activité MONTRE de la fenêtre synchronisée qui n'est plus
   dans la réponse est retirée. Jamais les saisies manuelles. Sur une séance du plan, on garde ce que Mathieu a saisi. */
function pruneDeleted(acts,after){
  const out=[];if(!acts||!acts.length)return out; /* réponse vide : prudence, on ne retire rien */
  const ids=new Set(acts.map(a=>String(a.id)));const lo=iso(new Date((+after+86400)*1000)),hi=iso(TODAY); /* marge d'un jour (fuseau) */
  for(const [k,v] of Object.entries(logs)){
    if(!v||!v.garmin||!v.garmin.id)continue;const d=k.slice(0,10);if(d<lo||d>hi)continue;if(ids.has(String(v.garmin.id)))continue;
    out.push((v.garmin.name||v.title||"Activité")+" du "+shortDate(parse(d)));delete garminMap[v.garmin.id];
    if(k.includes("~"))delete logs[k];
    else{const keep={done:false,title:v.title};if(v.rpe)keep.rpe=v.rpe;if(v.repsM){keep.repsM=v.repsM;keep.done=true}if(v.gym){keep.gym=v.gym;keep.done=true}logs[k]=keep}
  }
  if(out.length){saveLogs();store.setJson("garminMap",garminMap);store.setJson("pd.lastPrune",{at:Date.now(),list:out});console.info("Activités retirées",out)}
  return out;
}
/* Rattrapage : une sortie hors plan un jour où une course à pied était prévue et pas encore validée devient la séance du jour */
function rematchExtras(){
  let n=0;const today=iso(TODAY);const by={};
  for(const[k,v]of Object.entries(logs)){if(!k.includes("~")||!v||!v.done||!isRunSport(v.sport))continue;const d=k.slice(0,10);if(d>today)continue;(by[d]=by[d]||[]).push([k,v])}
  for(const d of Object.keys(by)){if(logs[d]&&logs[d].done)continue;const s=PLAN.sessionFor(parse(d),ctxFor(parse(d)));
    if(!s||!(s.kind==="easy"||s.kind==="hard"||s.kind==="race"))continue;
    const cand=by[d].filter(([k,v])=>!v.planRun&&(v.time||0)>=900).map(([k,v])=>Object.assign({_k:k},v));if(!cand.length)continue;
    const best=DATA.closestTo(cand,PRO.parseMin(s.dur)||0);const k=best._k,v=logs[k];
    logs[d]=Object.assign({},v,{free:false,title:s.title});if(v.garmin)garminMap[v.garmin.id]=d;delete logs[k];n++}
  if(n){saveLogs();store.setJson("garminMap",garminMap)}
  return n;
}
function fixPace(rec,a,s){
  if(!isRunSport(rec.sport))return;
  /* sans tours (synchro sans « laps », ou choix manuel) : on ne recalcule JAMAIS les répétitions déjà connues */
  const hasLaps=a&&a.laps&&a.laps.length;if(hasLaps)rec.lapsOk=true;
  if(!hasLaps&&((rec.reps&&rec.reps.length)||rec.autoLaps||rec.paceHow)){if(a&&a.time&&a.dist)rec.avgPace=Math.round(a.time/(a.dist/1000));return}
  const det=detectReps(a.laps||[],s);
  rec.avgPace=Math.round(a.time/(a.dist/1000));delete rec.noReps;
  if(det){rec.reps=det.work.slice(0,40).map(l=>({d:Math.round(l.dist),t:Math.round(l.time),hr:l.hr?Math.round(l.hr):null}));rec.repKey=det.key;rec.recov=det.recov;rec.repWhy=det.why;
    rec.pace=Math.round(repStats(rec.reps).avg);rec.paceHow="répétitions";return}
  delete rec.reps;delete rec.repKey;delete rec.recov;delete rec.paceHow;
  if(s&&s.kind==="hard"){
    {const q=qualityPace(a,s);rec.pace=Math.round(q.pace);rec.paceHow=q.how;
      if(q.how==="moyenne"&&hasLaps&&DATA.autoLapsOnly((a.laps||[]).filter(l=>l.work),a.dist)){rec.autoLaps=true}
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
/* Saisie manuelle : temps de chaque répétition (« 1'32 1'30 92 ») ou allure par rép. pour les séances au temps */
function parseRepTimes(txt){return (String(txt).match(/\d+'\d{1,2}|\d+(?:[.,]\d+)?/g)||[]).map(t=>t.includes("'")?(+t.split("'")[0])*60+(+t.split("'")[1]):Math.round(parseFloat(t.replace(",","."))))}
const fmtDur=sec=>{sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+" h "+String(m).padStart(2,"0"):m+" min"};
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
    const r=await fetch("/api/sync",{method:"POST",headers:{"content-type":"application/json","x-app-key":key},body:JSON.stringify({after,haveLaps:Object.values(logs).filter(v=>v&&v.garmin&&(v.lapsOk||v.autoLaps||(v.reps&&v.reps.length))).map(v=>v.garmin.id)})});
    let d={};try{d=await r.json()}catch(e){}
    if(!r.ok)throw new Error(d.error||("Erreur "+r.status));
    const pr=pruneDeleted(d.activities||[],after);
    const res=applyActivities(d.activities||[]);rematchExtras();applyWellness(d.wellness||[]);mergeAnswers(d.answers||{});uploadIcs();
    store.set("gLast",String(Date.now()));
    if(d.partial&&(garminSync.again=(garminSync.again||0)+1)<=3)setTimeout(()=>garminSync(manual),1500);else garminSync.again=0;
    const nowS=new Date().toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
    say("Synchro du "+nowS+" : "+res.read+" activité"+(res.read>1?"s":"")+" lue"+(res.read>1?"s":"")+", "+res.upd+" séance"+(res.upd>1?"s":"")+" mise"+(res.upd>1?"s":"")+" à jour, "+res.off+" hors plan."+(pr.length?" "+pr.length+" activité"+(pr.length>1?"s":"")+" retirée"+(pr.length>1?"s":"")+" (supprimée"+(pr.length>1?"s":"")+" sur intervals.icu) : "+pr.slice(0,3).join(", ")+(pr.length>3?"…":"")+".":"")+(res.read===0?" Si tu attendais des activités, vérifie qu'elles sont bien dans le calendrier d'intervals.icu.":""));
    show();
  }catch(e){say("Échec de la synchro : "+e.message)}
  finally{syncing=false}
}
function maybeAutoSync(){const last=+store.get("gLast","0");if(store.get("appKey","")&&Date.now()-last>30*60*1000)garminSync(false)}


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
const ckin=k=>{const c=checkins[k];return c&&!c.deleted?c:null};
const liveCheckins=()=>{const o={};for(const[k,v]of Object.entries(checkins))if(v&&!v.deleted)o[k]=v;return o};
function readinessFor(date){const k=iso(date);return SCORE.compute({date:k,ans:ckin(k),well:wellList()})}
/* Facteur de volume de la semaine en cours : régularité des 2 semaines passées, montée de charge, fatigue */
/* Séance hors plan la veille, longue (course ≥ 1 h, vélo/natation ≥ 1 h 30) ou dure (RPE ≥ 8 ou charge ≥ 100) → pas d'intensité aujourd'hui */
function extraBefore(date){
  /* Séance intense ou longue faite en plus du plan la veille ou l'avant-veille (fractionné détecté compris) */
  let best=null;
  for(let n=1;n<=2;n++){const y=iso(addDays(date,-n));const bp=PLAN.sessionFor(parse(y),ctxFor(parse(y)));
    for(const[k,r]of Object.entries(logs)){
      if(!r||!r.done)continue;const extra=k.startsWith(y+"~")&&r.free;const own=k===y&&!(bp&&bp.kind==="hard")&&!/^Course/.test(r.title||"");
      if(!extra&&!own)continue;
      const sec=r.time||(isRunSport(r.sport)&&r.pace&&r.dist?r.pace*r.dist:0);const reps=isRunSport(r.sport)&&isIntervalLog(r);
      const hard=reps||(r.rpe>=8)||(r.load>=100);const long=extra&&sec>=(isRunSport(r.sport)?3600:5400);
      if(n===2&&!reps)continue; /* l'avant-veille : seul un fractionné compte */
      if(hard||long){const why=[reps?(r.repKey?(r.reps||[]).length+" × "+r.repKey:"fractionné"):"",long&&!reps?fmtDur(sec):"",!reps&&hard?(r.rpe>=8?"effort "+r.rpe+"/10":"charge "+Math.round(r.load)):""].filter(Boolean).join(", ");
        if(!best||sec>best.sec)best={sec,name:r.title||"Activité",why,reps,when:n===1?"hier":"avant-hier"}}
    }}
  return best;
}
/* ---------- Jours off ajustés selon ce que tu as vraiment fait ---------- */
let _dayIdx=null;
function dayIdx(){if(_dayIdx)return _dayIdx;_dayIdx={};for(const[k,v]of Object.entries(logs)){if(!v||!v.done)continue;const d=k.slice(0,10);(_dayIdx[d]=_dayIdx[d]||[]).push([k,v])}return _dayIdx}
function actSec(k,v){if(v.time)return v.time;if(v.pace&&v.dist)return v.pace*v.dist;if(v.dur)return v.dur*60;if(!k.includes("~")){const s=PLAN.sessionFor(parse(k),ctxFor(parse(k)));return s?(PRO.parseMin(s.dur)||45)*60:0}return 0}
/* activité réelle un jour donné (séance du plan faite, ou activité hors plan d'au moins 30 min) */
const extrasOf=day=>(dayIdx()[day]||[]).filter(([k,v])=>k.includes("~"));
const SPORT_ICO={route:"🏃",trail:"⛰️",velo:"🚴",natation:"🏊",rando:"🥾",autre:"💪"};
function didSomething(day){return (dayIdx()[day]||[]).some(([k,v])=>!k.includes("~")||actSec(k,v)>=1800)}
const keyDay=s=>s&&(s.kind==="hard"||s.kind==="race"||/Sortie longue|Sortie Z2|Sortie$/.test(s.title));
/* Grosse activité hors plan la veille (≥ 2 h 30 de sport, ou charge ≥ 150) */
function bigBefore(date){const y=iso(addDays(date,-1));let best=null;
  const bp=PLAN.sessionFor(parse(y),ctxFor(parse(y)));const planned=bp&&bp.dur?(PRO.parseMin(bp.dur)||0)*60:0;
  for(const[k,v]of (dayIdx()[y]||[])){if(!v||!v.done)continue;
    /* hors plan, ou séance du jour bien plus grosse que prévu (ex. 3 h 20 de trail à la place d'un footing d'1 h 15) ; jamais une sortie longue ou une course prévue */
    const own=!k.includes("~");if(own&&(!bp||bp.kind==="race"||/Sortie longue/.test(bp.title)||actSec(k,v)<Math.max(7200,planned*1.8)))continue;if(!own&&!v.free)continue;
    const sec=actSec(k,v);if(sec>=9000||(v.load||0)>=150||(own&&sec>=7200)){if(!best||sec>best.sec)best={sec,name:(own?(v.garmin&&v.garmin.name)||"Ta sortie":v.title)||"Activité"}}}return best}
function restAdjust(s,date){
  if(siteFor(date)==="r")return; /* séjour à La Réunion : une rando de famille ne décale pas le plan */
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
    if(/Sortie longue/.test(s.title)){s.dur=PRO.scaleText(s.dur,0.7,30);s.text+=" Durée réduite à "+s.dur+".";s.banners.push(["warn","Hier : « "+bb.name+" » ("+fmtDur(bb.sec)+") : sortie longue raccourcie de 30 %, en Z2 strict."])}
    else{s.planned={title:s.title,dur:s.dur};Object.assign(s,{kind:"easy",title:"Repos ou footing très facile",dur:"40 min",text:"Hier : « "+bb.name+" » ("+fmtDur(bb.sec)+"). Aujourd'hui repos, ou 30-40 min en Z1 si tu as envie de bouger. Pas de salle ni d'intensité."});
      s.banners.push(["warn","Grosse activité hier ("+fmtDur(bb.sec)+") : repos ou footing très facile aujourd'hui"])}}
}
function weekFactor(w){
  const s0=parse(w[1]);const cur=addDays(TODAY,-((TODAY.getUTCDay()+6)%7));
  if(iso(s0)!==iso(cur))return{f:1,why:""};

  let f=1,why=[];
  {const W3=PLAN.weeksFor("base").filter(x=>parse(x[1])<s0&&parse(x[1])>=addDays(s0,-21));
   if(W3.length===3&&W3[0][1]>="2026-11-16"){const pl=W3.reduce((a,x)=>a+PLAN.weekHrs(x),0),dn=W3.reduce((a,x)=>a+weekHours(parse(x[1])),0);
     if(pl>0&&dn>0&&dn/pl<0.65){f=0.85;why.push("volume des 3 dernières semaines à "+Math.round(dn/pl*100)+" % du prévu")}}}
  const p=_pmc||pmcNow();const row=p.find(x=>x.d===iso(addDays(s0,-1)));
  if(row&&row.ctl>10&&row.atl/row.ctl>1.5){f=Math.min(f,0.85);why.push("charge qui monte trop vite (ratio "+(row.atl/row.ctl).toFixed(2).replace(".",",")+")")}
  if(row&&row.tsb<-25){f=Math.min(f,0.85);why.push("fatigue accumulée (fraîcheur "+Math.round(row.tsb)+")")}
  return{f,why:why.join(", ")};
}
function raceKe(ri){return ri&&ri.dist?ri.dist+(ri.dplus||0)/100:10}
/* Récupération après course : durée de base selon le km-effort, ajustée par la montre (VFC, FC repos, sommeil) et le check-in */
function recoveryState(date){
  const k=iso(date),today=iso(TODAY),asOf=k<today?k:today;let best=null,wl=null;
  PLAN.activeRaces(ctxFor(date)).forEach(r=>{if(r[0]>=k||r[7]==="ctrl")return; /* sortie contrôlée : pas de récupération imposée */const i=Math.round((date-parse(r[0]))/864e5);if(i<1||i>42)return;
    const ke=raceKe(raceInfo(r[0]));const N0=PRO.recoveryDays(ke);if(i>N0+Math.max(1,Math.ceil(N0*0.5)))return;
    const rp=PRO.recoveryPlan({raceDate:r[0],ke,asOf,well:wl||(wl=wellList()),checkins:liveCheckins()});
    if(i<=rp.N&&(!best||r[0]>best.date))best={date:r[0],name:r[1],i,N:rp.N,rp,note:PRO.recoveryNote(rp)}});
  return best;
}
const shortRace=n=>String(n||"").split(",")[0].replace(/\s*\(.*?\)/g,"").replace(/^Restonica Trail by UTMB$/,"RT100K");
/* Bannières : une seule visible, par priorité (sécurité, séance modifiée, contrainte du jour, chaleur) ; les autres sont repliées.
   Une seule bannière « école » (DS du jour, veille de DS, révisions, cours tardifs). */
const BAN_RANK={safety:0,mod:1,school:2,test:2,heat:3};
function sortBanners(s){
  const B=(s.banners||[]).map(b=>{const c=b[2]||(b[0]==="bad"?"safety":/DS|Révisions|Cours jusqu/.test(b[1])?"school":"mod");return [b[0],b[1],c]});
  let school=false;const out=B.filter(b=>{if(b[2]!=="school")return true;if(school)return false;school=true;return true});
  out.sort((a,b)=>BAN_RANK[a[2]]-BAN_RANK[b[2]]);s.banners=out;
}
/* Séance effective : plan + récup après course + volume ajusté + forme du jour */

/* ---------- Mode blessure / reprise (ex. entorse de cheville) ----------
   inj = {type, start, resumeFrom|null, crit:{walk,balance,hops}, end|null}
   Pause : pas de course, cross-training sans impact + routine chevilles. Reprise sur 3 semaines :
   S1 footings courts sur le plat un jour sur deux, S2 plan à 60 % sans intensité, S3 plan à 80 %, côtes autorisées, pas de descente technique. */
const INJ_TYPES={cheville:"Entorse de la cheville",genou:"Douleur au genou",autre:"Blessure"};
const INJ_CRIT=[["walk","Je marche toute une journée sans boiter ni douleur"],["balance","Je tiens 30 s en équilibre sur le pied blessé"],["hops","Je fais 10 sautillements sur ce pied sans douleur"]];
let injury=store.json("injury",null);
/* Entorse de cheville du 12 déc. 2026 : reprise de la course autorisée le 27 déc. (avis kinés). Posée une seule fois. */
if(!injury&&!store.get("injurySeed2612","")){injury={type:"cheville",start:"2026-12-12",resumeFrom:"2026-12-27",crit:{walk:true,balance:true,hops:true},note:"Reprise autorisée le 27 déc."};store.setJson("injury",injury);store.set("injurySeed2612","1")}
const saveInjury=()=>{if(injury)store.setJson("injury",injury);else store.del?store.del("injury"):localStorage.removeItem("injury");_M=null;try{uploadIcs()}catch(e){}};
const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
function injuryFor(date){
  const k=typeof date==="string"?date:iso(date);
  if(!injury||k<injury.start)return null;
  const end=injury.end||(injury.resumeFrom?PRO.shift(injury.resumeFrom,20):null);
  if(end&&k>end)return null;
  if(!injury.resumeFrom||k<injury.resumeFrom)return{phase:"pause",day:daysBetween(injury.start,k)+1};
  const d=daysBetween(injury.resumeFrom,k);return{phase:"reprise",day:d,week:Math.floor(d/7)+1};
}
const injName=()=>INJ_TYPES[injury&&injury.type]||"Blessure";
function injSess(base,o){const s=Object.assign({},base,{banners:base.banners||[],injury:true,head:o.title,zone:o.zone||"",goal:o.goal||"",dplusTarget:null,gymType:null,withRun:false,raceDate:null,role:null,home:false,homeLight:false,noLegs:false,forceHome:false,steps:null,note:null,planned:null},o);if(!o.run)s.run=false;return s}
function injurySession(s,date,st){
  const dow=(date.getUTCDay()+6)%7;const ank=injury.type==="cheville";
  const proprio=ank?" Puis routine chevilles (5 min) : équilibre sur un pied, montées sur pointes.":"";
  if(st.phase==="pause"){
    const aq="Aquajogging = course en eau profonde avec ceinture, pied qui ne touche pas le fond, seulement si ton kiné l'autorise ; sinon la même chose en crawl pull-buoy.";
    const pb="Tout en crawl avec pull-buoy entre les cuisses (pas de battements, pas de brasse). Repères tirés de tes séances : Z2 ≈ 2'20-2'30/100 m, seuil ≈ 2'05/100 m, très vite ≈ 1'50/100 m.";
    const day=[
      {kind:"easy",title:"Piscine · récup",dur:"40 min",zone:"Z1 · très facile",text:pb+proprio,goal:"Récupérer en bougeant.",
       steps:["Échauffement · 200 m crawl souple","Corps · 4 × 200 m pull-buoy très facile, récup 20 s","Technique · 4 × 50 m (rattrapé ou respiration 3 temps), récup 20 s","Retour au calme · 200 m dos, bras seulement","Après · 10 min de mobilité de cheville (alphabet, cercles)"]},
      {kind:"easy",title:"Piscine · seuil",dur:"1 h",zone:"Effort 7/10 · ≈ 2'05/100 m",text:pb+" "+aq+proprio,goal:"Monter ton seuil sans impact.",
       steps:["Échauffement · 300 m progressif, puis 4 × 50 m de plus en plus vite (récup 15 s)","Bloc 1 · 5 × 200 m au seuil, régulier (≈ 2'05/100 m), récup 30 s","Récup · 100 m souple","Bloc 2 · 3 × 5 min d'aquajogging au même effort, récup 1 min (ou 3 × 200 m pull-buoy au seuil)","Retour au calme · 200 m souple"]},
      {kind:"gym",gymType:"IU",title:"Salle · haut du corps + ergomètre à bras",dur:"1 h 30",zone:"",text:"Tous les exercices assis, allongés ou à genoux : le pied blessé ne porte rien."+proprio,goal:"Rester solide et garder du cardio.",
       steps:["Échauffement · 5 min d'ergomètre à bras facile + rotations d'épaules","Renfo · les 8 exercices ci-dessous, 1 min 30 de récup entre les séries","Cardio · ergomètre à bras 3 × 8 min en Z2 (récup 1 min), ou 40 min de crawl pull-buoy"]},
      {kind:"easy",title:"Piscine · VO2 max",dur:"1 h",zone:"Effort 8-9/10 · ≈ 1'50/100 m",text:pb+" "+aq+proprio,goal:"Agrandir le moteur : ta consommation d'oxygène max.",
       steps:["Échauffement · 300 m progressif, puis 4 × 50 m de plus en plus vite (récup 15 s)","Bloc 1 · 8 × 100 m très vite (≈ 1'50/100 m), récup 45 s","Récup · 200 m souple","Bloc 2 · 6 × 2 min d'aquajogging à fond, récup 1 min (ou 6 × 50 m très vite)","Retour au calme · 200 m souple"]},
      {kind:"gym",gymType:"IJ",title:"Salle · jambes sans appui + piscine",dur:"1 h 30",zone:"",text:"Machines assises ou allongées, ou debout sur le pied sain seulement. Pas de saut, pas de fente, pas de mollets debout."+proprio,goal:"Garder des cuisses solides pour la reprise.",
       steps:["Renfo · les 8 exercices ci-dessous, 1 min 30 de récup entre les séries","Piscine · 300 m échauffement, 4 × 300 m pull-buoy en Z2 (≈ 2'25/100 m), récup 30 s, 100 m souple"]},
      {kind:"easy",title:"Piscine · longue",dur:"1 h 30",zone:"Z2 · ≈ 2'20-2'30/100 m",text:pb+" "+aq+" Mange un petit quelque chose avant."+proprio,goal:"Du temps d'effort continu, sans impact.",
       steps:["Échauffement · 300 m souple","Bloc 1 · 20 min continu pull-buoy en Z2","Récup · 2 min","Bloc 2 · 20 min d'aquajogging en Z2 (ou pull-buoy)","Récup · 2 min","Bloc 3 · 20 min pull-buoy, les 5 dernières un peu plus vite","Retour au calme · 200 m souple"]},
      {kind:"easy",title:"Ergomètre à bras + marche",dur:"1 h 15",zone:"Z2",text:"Ergomètre à bras à la salle (ou 30 min de crawl pull-buoy), puis marche sur le plat si tu marches sans boiter."+proprio,goal:"Du volume facile pour finir la semaine.",
       steps:["Ergomètre à bras · 3 × 10 min en Z2, récup 1 min (ou 1 200 m pull-buoy)","Marche · 45 min sur terrain plat et régulier"]}][dow];
    const s2=injSess(s,Object.assign(day.kind==="gym"?{sport:"renfo"}:{sport:"autre"},day));
    s2.banners=[["warn","Pause blessure · "+injName().toLowerCase()+" · jour "+st.day+" : pas de course"+(injury.resumeFrom?" jusqu'au "+shortDate(parse(injury.resumeFrom))+" (reprise autorisée par tes kinés).":". Reprise quand les 3 critères sont validés sur Aujourd'hui.")]];
    return s2;
  }
  /* reprise */
  if(st.week===1){
    const pat=[["run","20 min"],["x","30 min"],["run","25 min"],["rest"],["run","30 min"],["x","40 min"],["run","35 min"]];
    const p=pat[Math.min(st.day,6)];let s2;
    if(p[0]==="run")s2=injSess(s,{kind:"easy",run:true,title:"Footing de reprise",dur:p[1],zone:"< 150 bpm",text:"Sur le plat, sol régulier (route, chemin roulant). Arrête-toi si la cheville fait mal ; si le lendemain elle est gonflée ou douloureuse, reviens à la séance précédente."+proprio,goal:"Remettre la cheville en route, sans douleur."});
    else if(p[0]==="x")s2=injSess(s,{kind:"easy",sport:"autre",title:"Piscine ou vélo",dur:p[1],zone:"140-155 bpm",text:"Piscine (pull-buoy) ou vélo, facile."+proprio,goal:"Du volume sans impact entre deux footings."});
    else if(p[0]==="rest")s2=injSess(s,{kind:"rest",title:"Repos",dur:"—",text:"Repos."+proprio,goal:"Laisser la cheville s'adapter."});
    else s2=injSess(s,{kind:"rest",title:"Marche",dur:"45 min",text:"Marche tranquille."+proprio,goal:"Bouger sans fatiguer."});
    s2.banners=[["warn","Reprise semaine 1/3 · jour "+(st.day+1)+" : footings courts sur le plat, un jour sur deux."]];
    return s2;
  }
  /* semaines 2 et 3 : le plan, allégé */
  const f=st.week===2?0.6:0.8;const s0kind=s.kind;
  if(s.kind==="race")return s;
  if(s.kind==="hard"){
    if(st.week===2){Object.assign(s,{kind:"easy",title:"Footing + lignes droites",dur:"45 min",text:"45 min sur le plat + 6 lignes droites de 20 s en fin de footing, sans changement de direction brusque."+proprio});}
    else if(!/côte|Côte/.test(s.text||"")){Object.assign(s,{kind:"easy",title:"Footing Z2",dur:"50 min",text:"La qualité revient la semaine prochaine. Footing tranquille."+proprio})}
  }
  const replaced=s.kind!==s0kind;
  if(!replaced&&(s.kind==="easy"||s.kind==="hard")&&s.dur&&s.dur!=="—"){const nd=PRO.scaleText(s.dur,f,20);s.dur=nd;s.text=(s.text||"")+" Durée réduite à "+nd+" (reprise après blessure)."}
  if(s.kind==="gym"){if(s.withRun&&s.dur&&s.dur!=="—"){const nd=PRO.scaleText(s.dur,f,20);s.dur=nd;s.text=(s.text||"")+" Footing raccourci (reprise) : "+nd+" au total."}s.text=(s.text||"")+" Pas de saut ni de pliométrie pendant la reprise."}
  s.injury=true;
  s.banners.push(["warn","Reprise semaine "+st.week+"/3 : plan à "+Math.round(f*100)+" %, terrain roulant"+(ank?", pas de descente technique ni de sentier caillouteux":"")+"."]);
  return null; /* null = on continue le circuit normal avec ces modifications */
}
/* Carte sur Aujourd'hui */
function renderInjuryHome(){
  const box=document.getElementById("home-injury");if(!box)return;box.innerHTML="";
  const st=injury&&injuryFor(TODAY);if(!st)return;
  const card=el("article",{class:"card"});
  if(st.phase==="pause"&&injury.resumeFrom){
    const n=daysBetween(iso(TODAY),injury.resumeFrom);
    card.append(el("div",{class:"card-head"},ico("heart"),"Pause blessure · jour "+st.day),el("h3",{class:"t-title3",text:injName()}),
      el("p",{class:"card-meta",text:"Reprise de la course le "+shortDate(parse(injury.resumeFrom))+(n>0?" (dans "+n+" j)":"")+". D'ici là : salle et piscine, routine chevilles chaque jour. Si ça ne va pas mieux d'ici là, repousse la date."}));
    const b=el("button",{type:"button",class:"btn",text:"Repousser la reprise d'une semaine"});
    b.onclick=()=>{injury.resumeFrom=PRO.shift(injury.resumeFrom,7);saveInjury();toast("Reprise repoussée au "+shortDate(parse(injury.resumeFrom))+".");renderHome()};
    card.append(el("div",{class:"actions one"},b));box.append(sectionEl("Blessure",{kids:[card]}));return;
  }
  if(st.phase==="pause"){
    injury.crit=injury.crit||{};
    card.append(el("div",{class:"card-head"},ico("heart"),"Pause blessure · jour "+st.day),el("h3",{class:"t-title3",text:injName()}),
      el("p",{class:"card-meta",text:"Pas de course pour l'instant : cross-training et routine chevilles. Coche les critères quand c'est le cas ; quand les 3 sont validés, tu peux reprendre."}));
    const g=el("div",{class:"group inset"});
    INJ_CRIT.forEach(([id,t])=>{const cb=el("input",{type:"checkbox",class:"switch",id:"inj-"+id});cb.checked=!!injury.crit[id];cb.onchange=()=>{injury.crit[id]=cb.checked;saveInjury();renderHome()};
      g.append(el("label",{class:"cell",for:"inj-"+id},el("span",{class:"cell-body cell-title wrap",text:t}),cb))});
    card.append(g);
    const ok=INJ_CRIT.every(([id])=>injury.crit[id]);
    const b=el("button",{type:"button",class:"btn primary",text:ok?"Je reprends la course aujourd'hui":"Les 3 critères d'abord"});b.disabled=!ok;
    b.onclick=()=>{injury.resumeFrom=iso(TODAY);saveInjury();toast("Reprise lancée : 3 semaines progressives.");renderHome()};
    card.append(el("div",{class:"actions one"},b));
  } else {
    const p=Math.min(100,(st.day+1)/21*100);
    card.append(el("div",{class:"card-head"},ico("heart"),"Reprise · semaine "+st.week+"/3"),el("h3",{class:"t-title3",text:injName()}),
      el("p",{class:"card-meta",text:st.week===1?"Footings courts sur le plat, un jour sur deux. Si la cheville gonfle ou fait mal le lendemain, refais la séance précédente.":st.week===2?"Le plan revient à 60 %, sans intensité, terrain roulant.":"Le plan à 80 %, côtes autorisées, toujours pas de descente technique."}),
      meterEl(p,"var(--accent)","Avancement de la reprise"));
    const b=el("button",{type:"button",class:"btn",text:"Douleur revenue : repasser en pause"});
    b.onclick=()=>{injury.resumeFrom=null;injury.crit={};saveInjury();toast("Retour en pause. Écoute ta cheville.");renderHome()};
    card.append(el("div",{class:"actions one"},b));
  }
  box.append(sectionEl("Blessure",{kids:[card]}));
}
/* Réglages : déclarer / terminer */
function renderInjurySettings(){
  const g=document.getElementById("rg-injury");if(!g)return;g.innerHTML="";
  const st=injury&&injuryFor(TODAY);
  if(!injury||(!st&&iso(TODAY)>(injury.end||PRO.shift(injury.resumeFrom||injury.start,20)))){
    const ty=el("select",{class:"menu",id:"inj-type"});Object.entries(INJ_TYPES).forEach(([k,v])=>ty.append(el("option",{value:k,text:v})));
    const dt=el("input",{type:"date",id:"inj-date",value:iso(TODAY),max:iso(TODAY)});
    const go=el("button",{type:"button",class:"cell"},el("span",{class:"cell-body cell-title c-accent",text:"Déclarer une blessure"}));
    go.onclick=()=>{injury={type:ty.value,start:dt.value||iso(TODAY),resumeFrom:null,crit:{}};saveInjury();toast("Plan mis en pause. Prends soin de toi.");renderReglages();};
    g.append(el("label",{class:"cell",for:"inj-type"},el("span",{class:"cell-body cell-title",text:"Type"}),ty),el("label",{class:"cell",for:"inj-date"},el("span",{class:"cell-body cell-title",text:"Depuis le"}),dt),go);
  } else {
    g.append(cellEl({title:injName(),sub:st?(st.phase==="pause"?"En pause depuis le "+shortDate(parse(injury.start)):"Reprise, semaine "+st.week+"/3"):"Pas encore commencée"}));
    const end=el("button",{type:"button",class:"cell"},el("span",{class:"cell-body cell-title c-accent",text:"Reprise terminée : plan normal"}));
    end.onclick=()=>{injury.end=PRO.shift(iso(TODAY),-1);saveInjury();toast("Plan normal rétabli.");renderReglages()};
    const del=el("button",{type:"button",class:"cell"},el("span",{class:"cell-body cell-title",style:"color:var(--danger,#d33)",text:"Supprimer (déclarée par erreur)"}));
    del.onclick=()=>{injury=null;saveInjury();toast("Blessure supprimée.");renderReglages()};
    g.append(end,del);
  }
}

function effSession(date,noReady){
  const s0=PLAN.sessionFor(date,ctxFor(date));if(!s0)return s0;
  let s=Object.assign({},s0);s.banners=[];
  if(s.kind==="gym"&&s.gymType&&(s.forceHome||isHome(date))){applyHome(s);PLAN.describe(s)}
  {const ist=injuryFor(date);if(ist){const r=injurySession(s,date,ist);if(r){examAdapt(r,date);sortBanners(r);return r}}}
  const rec=recoveryState(date);
  if(rec&&s.kind!=="race"&&s.kind!=="rest"){
    const early=rec.i<=Math.ceil(rec.N/2);
    if(s.kind==="hard")Object.assign(s,{kind:"easy",title:"Footing de récupération",dur:"35 min",text:"Récupération après "+rec.name+" : 30-40 min en Z1, sans intensité."});
    else if(s.kind==="gym"&&early)Object.assign(s,{title:"Mobilité (récup)",dur:"20 min",text:"Récupération après course : mobilité douce, pas de charge."});
    else if(s.kind==="easy"){const nd=PRO.scaleText(s.dur,early?0.5:0.75,30);Object.assign(s,{dur:nd,text:s.text+" Durée réduite à "+nd+", en Z1-Z2 seulement."})}
    s.banners.push(["warn","Récup "+shortRace(rec.name)+" · jour "+rec.i+"/"+rec.N+(rec.rp.delta?" ("+(rec.rp.delta<0?"raccourcie de "+(-rec.rp.delta):"prolongée de "+rec.rp.delta)+" j d'après ta montre)":"")+" : pas d'intensité."]);
  }
  const xb=date>=TODAY&&!rec&&!bigBefore(date)?extraBefore(date):null;
  if(xb&&s.kind==="hard"){s.planned={title:s.title,dur:s.dur};
    Object.assign(s,xb.reps?{kind:"easy",title:"Footing Z2",dur:"50 min",text:"Ta séance de qualité de la semaine est déjà faite ("+xb.why+", "+xb.when+"). Aujourd'hui footing en Z2 pour l'assimiler. Pas de rattrapage : la prochaine qualité reprend normalement."}
      :{kind:"easy",title:"Footing facile",dur:"40 min",text:xb.when.charAt(0).toUpperCase()+xb.when.slice(1)+" : « "+xb.name+" » ("+xb.why+") en plus du plan. La séance intense est remplacée par 40 min en Z1-Z2 pour ne pas empiler la fatigue. Elle n'est pas rattrapée : la suivante reprend normalement."});
    s.banners.push(["warn",xb.reps?"Qualité déjà faite "+xb.when+" ("+xb.why+") : footing Z2 à la place":"Séance hors plan "+xb.when+" ("+xb.why+") : qualité remplacée par un footing facile"])}
  if(date>=TODAY&&(s.kind==="easy"||s.kind==="hard")&&s.dur!=="—"&&!rec){const wf=weekFactor(s.week);
    if(wf.f!==1){s.dur=PRO.scaleText(s.dur,wf.f,30);s.text+=" Durée réduite à "+s.dur+".";s.banners.push(["warn","Semaine allégée de "+Math.round((1-wf.f)*100)+" % : "+wf.why])}}
  restAdjust(s,date);
  if(s.movedFrom)s.banners.push(["good","Séance du "+s.movedFrom.toLowerCase()+", déplacée ici parce que ton jour off est le "+s.movedFrom.toLowerCase()+" cette semaine"]);
  if(date>=TODAY)weatherAdapt(s,date);
  {const k=iso(date);if(k>="2027-05-30"&&k<="2027-06-02"&&s.kind!=="race"&&!BLOCK_HINTS[k]){const m=rtMode();s.banners.push(["info",m?"Jalon du Hautacam : "+RT_MODES[m].card:RT_MODE_PENDING,"mod"])}}
  if(s.kind==="race"&&s.raceDate===PLAN.OBJ_DATE){const m=rtMode();s.banners.push(["info",m?RT_MODES[m].card:RT_MODE_PENDING,"mod"])}
  examAdapt(s,date);
  if(!noReady&&iso(date)===iso(TODAY)){const r=readinessFor(TODAY);
    if(r.answered||r.rhr||r.hrv){const ri=s.raceDate?raceInfo(s.raceDate):null;const ad=SCORE.adapt(Object.assign({},s,{prio:ri&&ri.prio}),r.level,r.pain);
      if(ad){s.planned={title:s.title,dur:s.dur};s.head=null;if(s.home&&ad.title)ad.title=ad.title.replace("Salle sans les jambes","Renfo maison sans les jambes");Object.assign(s,ad);s.adapted=r.level;s.banners.push([r.level==="rouge"||r.pain>=2?"bad":"warn",ad.flag+" · forme "+r.score+"/100"])}}}
  if(s.kind!==s0.kind||s.title!==s0.title||s.dur!==s0.dur){s.head=null;s.dplusTarget=null;PLAN.describe(s)}
  sortBanners(s);
  return s;
}


/* ---------- Forme du jour : réponses, envoi au serveur ---------- */
/* Fusion sur l'horodatage du TÉLÉPHONE (le serveur garde l'« at » envoyé) ; une suppression est une réponse {deleted:true} */
function mergeAnswers(srv){let ch=false;for(const[d,v]of Object.entries(srv)){if(!v)continue;const c=checkins[d];if(!c||(v.at||0)>(c.at||0)){checkins[d]=Object.assign({},v);ch=true}}if(ch)saveCheckins()}
async function postAnswer(date,ans){
  const key=store.get("appKey","");if(typeof IS_PWA==="undefined"||!IS_PWA||!key)return;
  try{await fetch("/api/well",{method:"POST",headers:{"content-type":"application/json","x-app-key":key},body:JSON.stringify(Object.assign({date},ans))})}catch(e){}
}
/* ---------- Météo (Open-Meteo, sans clé) ---------- */
const SITE_LONG={t:"Tarbes (école)",p:"Périgueux (entreprise)",v:"Vacances (maison)",r:"La Réunion (séjour)",c:"Corse (course)"};
const COORD={t:[43.23,0.08],p:[45.18,0.72],v:[45.83,1.26],r:[-21.13,55.47],c:[42.31,9.15]};
let meteo=store.json("meteo2",{});
async function loadMeteo(){
  if(meteo.at&&Date.now()-meteo.at<3*3600e3)return;
  const out={at:Date.now()};
  const need=new Set([...Array(14)].map((_,i)=>siteFor(addDays(TODAY,i))));
  for(const [k,[la,lo]] of Object.entries(COORD)){if(!need.has(k))continue;try{const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+la+"&longitude="+lo+"&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code&timezone=Europe%2FParis&forecast_days=14");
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
  const feels=w.app!=null?w.app:w.tmax;const mountain=["t","r","c"].includes(siteFor(date))&&(/Sortie|trail|D\+|côte|montagne/i.test(s.title+" "+s.text));
  const big=s.kind==="hard"||s.kind==="race"||PRO.parseMin(s.dur)>=120;
  if(w.code>=95)s.banners.push(["bad",mountain?"Orage prévu : pas de crête ni d'altitude. Sortie en vallée ou en côtes près d'un abri.":"Orage prévu : cours avant ou après, pas pendant.","safety"]);
  if((w.snow>0||(w.tmin<=0&&w.rain>=0.5))&&mountain)s.banners.push(["warn","Gel ou neige : évite les descentes techniques et les sentiers gelés.","safety"]);
  if(feels>=22&&big){
    if(s.kind==="hard"&&/à \d'\d{2}/.test(s.text)){const pct=Math.min(0.08,(feels-18)*0.004);const ref=targetPaceOf(s)||240;const sec=Math.round(ref*pct);s.text=shiftTargetPaces(s.text,p=>Math.round(p*pct));
      s.banners.push(["warn","Chaleur ("+Math.round(feels)+" °C ressentis) : allures cibles ralenties de "+sec+" s/km.","heat"])}
    else s.banners.push(["warn","Chaleur ("+Math.round(feels)+" °C ressentis) : reste dans ta zone cardiaque, l'allure baissera. Pars tôt et emporte de l'eau.","heat"])}
  if(s.kind==="hard"&&(w.gust>=55||w.wind>=35))s.banners.push(["warn","Vent fort (rafales "+Math.round(w.gust||w.wind)+" km/h) : fractionné à la sensation, sur une boucle abritée.","heat"]);
}
const tempCat=t=>t==null?"doux":t<10?"frais":t<20?"doux":t<27?"chaud":"tres_chaud";
/* ---------- Nutrition du jour (calculée pour chaque séance) ---------- */
function sessionNutrition(s,date){
  if(!s||s.kind==="rest"||s.kind==="gym"||s.cross||s.dur==="—")return null;
  let min=plannedMinOf(s);if(!min)return null;
  const isTrail=s.kind==="race"?(s.raceDate&&(raceInfo(s.raceDate)||{}).terrain!=="route"):(s.sport==="rando"||s.sport==="trail"||(/Sortie/.test(s.title)&&["t","r","c"].includes(siteFor(date))));
  let kmh=s.sport==="rando"?4:s.kind==="race"&&s.raceDate&&predictRace(raceInfo(s.raceDate))?predictRace(raceInfo(s.raceDate)).kmh:s.kind==="hard"?12.5:isTrail?8:11;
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
    let desc=(SITE_LONG[sp]||SITE[sp]||"")+" · semaine "+w[0]+" · "+w[2]+"\n"+s.text;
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



/* Rappels liés au bloc en cours : tests, bâtons, nutrition, côte test */
const BLOCK_HINTS={
 "2027-01-21":["test","Test aérobie (décalé après ta reprise) : 45 min à 150 bpm sur un parcours plat que tu referas le 11 février, puis le reste en Z2."],
 "2027-02-11":["test","Test aérobie de fin de bloc : même parcours, 45 min à 150 bpm. Objectif : 10 s/km plus vite que le 7 janvier."],
 "2027-03-02":["test","Côte test : une montée de 15-20 min, au chrono, à fond mais régulier. Note ton temps dans Plan › Blocs."],
 "2027-03-30":["test","Côte test, 2e passage : même montée, même échauffement. Plus vite que le 2 mars = critère validé."],
 "2027-04-07":["test","Avant La Réunion : priorité à la descente de marche excentrique (4 × 10 par jambe, 4 s) et aux mollets. Ça protège tes quadriceps pour les descentes du séjour."],
 "2027-06-01":["test","Jalon du Hautacam : note ton temps dans Mes courses. L'appli fixe le mode du RT100K (performance ou finish solide), et tu peux le changer."]
};
/* Rappels du bloc : seulement les jours de test (les conseils de bloc vivent dans la carte du bloc, plus sur chaque séance) */
function blockAdapt(s,date){
  const h=BLOCK_HINTS[iso(date)];if(h&&s.kind!=="rest"&&s.kind!=="race")s.banners.push(["info",h[1],"test"]);
}
/* ---------- Routines (échauffement, mobilité, chevilles, renfo descente) ---------- */
const ROUTINES={
 A:{name:"Échauffement trail · 10 min",items:["5 min de footing très lent","Montées de genoux, talons-fesses, pas chassés : 2 × 20 m chacun","Fentes marchées avec rotation du buste, 10 de chaque côté","Sauts sur place pieds joints, 2 × 15","3 lignes droites progressives de 15 s"]},
 B:{name:"Mobilité après la course · 8 min",items:["Mollets contre un mur, 30 s par jambe, genou tendu puis fléchi","Fente basse (fléchisseurs de hanche), 30 s par côté","Pigeon pour le fessier, 30 s par côté","Chat-vache puis posture de l'enfant, 1 min","Balle de tennis sous le pied et sur les mollets, bouteille pleine sur les cuisses : 2 min après une sortie longue"]},
 C:{name:"Chevilles et équilibre · 5 min",items:["Équilibre sur un pied, yeux fermés, 3 × 30 s par pied","Sur une serviette pliée : un pied, attraper un objet au sol, 3 × 8","Montées sur pointes sur une marche, descente en 3 s, 3 × 15"]},
 D:{name:"Renfo descente (dans la salle)",items:["Squat, descente en 4 s, 4 × 8","Step-down lent d'une marche, 3 × 10 par jambe","Nordic curl (arrière des cuisses), 3 × 5","À partir d'avril : fentes sautées, 3 × 8 par jambe"]}
};
function routinesFor(s,date){
  if(!s)return[];const dow=(date.getUTCDay()+6)%7;
  if(s.kind==="hard"||s.kind==="race")return["A","B"];
  if(s.kind==="gym")return s.withRun?["D","B"]:["D","C"];
  if(s.kind==="rest")return dow===0?["C","B"]:["B"];
  if(s.kind==="easy")return/Veille/.test(s.title)?["A"]:["B"];
  return[];
}

/* ---------- Planning ---------- */
let [FIRST,LAST]=PLAN.range(mode);
let selected=(TODAY>=FIRST&&TODAY<=LAST)?TODAY:FIRST;
let view={y:selected.getUTCFullYear(),m:selected.getUTCMonth()};

/* ---------- Accueil ---------- */


/* ---------- Bande de la semaine (accueil) ---------- */
/* ---------- DS de l'ENIT (S5APP, décembre 2026) : le sport s'organise autour des révisions ---------- */
const EXAMS={"2026-12-14":"DS Maths 2 (8 h) et Statique (13 h)","2026-12-15":"DS RdM (10 h)","2026-12-17":"DS Méthodes de fabrication (8 h)","2026-12-18":"DS Automatismes (8 h), Info BDD (10 h) et Fabrication (14 h)"};
const REVISION_DAYS={"2026-12-12":"Révisions : simulations de DS de Maths et de Statique de 11 h à 17 h 30","2026-12-13":"Révisions : RdM le matin, Méthodes de fabrication l'après-midi","2026-12-07":"Révisions : gros bloc Info BDD de 16 h à 19 h","2026-12-08":"Révisions : gros bloc RdM de 16 h à 19 h"};
function examAdapt(s,date){
  const k=iso(date),nx=iso(addDays(date,1));
  if(EXAMS[k]){
    if(s.kind==="hard")s.banners.push(["warn",""+EXAMS[k]+" : séance en fin de journée, une fois le DS passé. Si tu es vidé, remplace-la par 1 h Z2."]);
    else if(s.kind==="easy"&&s.injury)s.banners.push(["warn",""+EXAMS[k]+" : fais ta séance après le DS, sans forcer."]);
    else if(s.kind==="easy")s.banners.push(["warn",""+EXAMS[k]+" : sors après le DS"+(s.planned?", "+s.dur+" tranquille.":", 1 h Z2 tranquille pour décompresser.")]);
    else if(s.kind==="gym")s.banners.push(["warn",""+EXAMS[k]+" : salle légère après le DS, ou rien."]);
    else s.banners.push(["warn",""+EXAMS[k]+" : jour de repos."]);
  }
  if(EXAMS[nx]&&s.kind!=="rest")s.banners.push(["warn","Veille de DS ("+EXAMS[nx]+") : séance avant 19 h, pas d'intensité ajoutée, au lit avant 23 h."]);
  if(REVISION_DAYS[k]&&s.kind!=="rest")s.banners.push(["warn",""+REVISION_DAYS[k]+(s.kind==="easy"&&/Sortie longue|Sortie Z2/.test(s.title)?" : pars à 8 h pour avoir fini avant.":" : cale la séance en dehors de ce créneau.")]);
  try{edtAdapt(s,date)}catch(e){}
  try{blockAdapt(s,date)}catch(e){}
}
/* ---------- Montée de volume : heures de course prévues / faites par semaine ---------- */
const fmtH=h=>{const m=Math.round(h*60/5)*5;const H=Math.floor(m/60),M=m%60;return H+" h"+(M?" "+String(M).padStart(2,"0"):"")};
function runSecOf(k,v){
  if(!v||!v.done)return 0;
  if(v.sport&&!isRunSport(v.sport)&&!(v.sport==="rando"&&siteFor(k.slice(0,10))==="r"))return 0;
  if(v.time)return v.time;if(v.pace&&v.dist)return v.pace*v.dist;
  if(k.includes("~"))return 0;
  const d=parse(k);const s=PLAN.sessionFor(d,ctxFor(d));
  if(!s||!(s.kind==="easy"||s.kind==="hard"||s.kind==="race"))return 0;
  return (PRO.parseMin(s.dur)||0)*60;
}
function weekHours(mon){const lo=iso(mon),hi=iso(addDays(mon,7));let sec=0;
  for(const[k,v]of Object.entries(logs)){const d=k.slice(0,10);if(d>=lo&&d<hi)sec+=runSecOf(k,v)}return sec/3600}
function plannedHours(w){const f=weekFactor(w).f;return PLAN.weekHrs(w)*f}
/* ---------- Courses, matériel, checklist ---------- */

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
const RACE_PRESET={"2027-02-21":{sport:"trail",dist:20,dplus:495,pace:345},"2027-03-13":{sport:"trail",dist:25,dplus:850,pace:400},
 "2027-05-08":{sport:"trail",dist:46,dplus:1400,pace:430},"2027-05-29":{sport:"trail",dist:45,dplus:2700,pace:560},
 "2027-06-12":{sport:"trail",dist:25,dplus:800,pace:420},"2027-07-10":{sport:"trail",dist:69,dplus:3950,pace:650}};
let NI=Object.assign({sport:"trail",dist:24,dplus:1200,pace:450,effort:"endurance",temp:"doux",context:"entrainement",gut:"debutant",sweat:"",unit:"minkm",weight:null},store.json("nutri",{}));
function presetFromRace(k){const ri=raceInfo(k);if(!ri||!ri.dist)return;const pr=predictRace(ri);
  Object.assign(NI,{sport:ri.terrain==="route"?"route":"trail",dist:ri.dist,dplus:ri.dplus||0,pace:pr?pr.pace:(RACE_PRESET[k]||{}).pace||420,effort:"competition",context:"course",unit:"minkm"});store.setJson("nutri",NI)}
function defaultUnit(sp){return sp==="velo"?"kmh":sp==="natation"?"min100":"minkm"}

/* ---------- Graphiques (SVG dessiné à la largeur réelle) ---------- */
function niceTicks(lo,hi,n){const span=hi-lo||1;const step0=span/n;const mag=Math.pow(10,Math.floor(Math.log10(step0)));const step=[1,2,2.5,5,10].map(m=>m*mag).find(s=>span/s<=n)||mag*10;const a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step;const t=[];for(let v=a;v<=b+1e-9;v+=step)t.push(+v.toFixed(6));return t}
const SVGNS="http://www.w3.org/2000/svg";
const sv=(tag,attrs={})=>{const e=document.createElementNS(SVGNS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e};

/* ---------- Progression ---------- */
function runLogs(sport){return Object.entries(logs).filter(([k,v])=>v.done&&v.pace&&v.sport===sport&&!isIntervalLog(v)).map(([k,v])=>({k,v,d:kd(k)})).sort((a,b)=>a.k<b.k?-1:1)}
/* ---------- Trajectoire jusqu'à la Restonica ----------
   Forme (charge chronique 42 j) réelle et courbe du plan, construite avec une charge horaire FIXE (55/h = footings vraiment faciles
   + une qualité) : on ne récompense plus les footings trop rapides (ancienne calibration supprimée). */
const TRAJ_START="2026-11-16";
function trajectory(){
  const real=_pmc||pmcNow();const byDay={};real.forEach(x=>byDay[x.d]=x);
  const end=OBJ_DATE_APP;const W=planWeeksM();
  const s0=byDay[PRO.shift(TRAJ_START,-1)]||real.find(x=>x.d>=TRAJ_START)||real[0];
  const plan=METRICS.planCtl(W.filter(w=>w.mon>=TRAJ_START),TRAJ_START,end,{ctl:s0.ctl,atl:s0.atl});
  const today=iso(TODAY);const last=real.at(-1);
  const proj=today<end?METRICS.planCtl(W.filter(w=>w.mon>=PRO.shift(today,-6)),PRO.shift(today,1),end,{ctl:last.ctl,atl:last.atl}):[];
  return{plan,real:real.filter(x=>x.d>=TRAJ_START),proj,last};
}
const OBJ_DATE_APP="2027-07-10";

let strEx=store.get("strEx","squat");
let qType=store.get("qType","");
/* ---------- Sauvegarde complète (toutes les données, sans secret ni cache) ---------- */
function backupText(){return JSON.stringify(DATA.exportAll(localStorage))}
function doExport(msg){
  const data=backupText();const name="prepa-diag-"+iso(TODAY)+".json";store.set("lastBackup",String(Date.now()));
  let shared=false;
  try{const file=new File([data],name,{type:"application/json"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:"Sauvegarde Prépa Diag"}).catch(()=>{});shared=true}}catch(e){}
  if(!shared)try{const blob=new Blob([data],{type:"application/json"});const a=el("a",{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove()}catch(e){}
  if(msg)msg("Sauvegarde complète créée ("+DATA.summary(DATA.parseBackup(data).counts)+").");
}
function startImport(text,host,msg){
  let b;try{b=DATA.parseBackup(text)}catch(e){msg(e.message||"Texte non reconnu");return}
  host.innerHTML="";
  host.append(el("p",{class:"t-subhead",text:"Sauvegarde "+(b.schema>=2?"complète":"ancienne (v1)")+" : "+DATA.summary(b.counts)+"."}),
    el("div",{class:"btn-row"},
      el("button",{type:"button",class:"btn tinted",text:"Fusionner",onclick:()=>applyImport(b,"merge")}),
      el("button",{type:"button",class:"btn destructive",text:"Remplacer",onclick:()=>applyImport(b,"replace")}),
      el("button",{type:"button",class:"btn plain",text:"Annuler",onclick:()=>{host.innerHTML=""}})),
    el("p",{class:"t-footnote",text:"Tes données actuelles sont copiées avant l'import (retour arrière possible)."}));
}
function applyImport(b,how){
  try{
    store.setJson("pd.backup.beforeImport",DATA.readAll(localStorage));
    const cur=DATA.readAll(localStorage);
    const next=how==="merge"?DATA.mergeInto(cur,b.data):b.data;
    if(how==="replace"&&b.schema>=2)for(const k of Object.keys(DATA.KEYS))if(DATA.KEYS[k]==="oui"&&!(k in next))localStorage.removeItem(k);
    DATA.writeAll(localStorage,next);
    localStorage.removeItem("pd.schema"); /* la migration repasse sur les données importées (idempotente) */
    localStorage.removeItem("garminMap");
    location.reload();
  }catch(e){alert("Import impossible : "+e.message)}
}
function initBackup(){
  const msg=t=>{const m=document.getElementById("b-msg");if(m)m.textContent=t};
  const ex=document.getElementById("b-export");if(ex)ex.onclick=()=>doExport(msg);
  const host=document.getElementById("b-preview");
  const fi=document.getElementById("b-file");
  if(fi)fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;f.text().then(t=>startImport(t,host,msg));fi.value=""};
  const ta=document.getElementById("backup"),bi=document.getElementById("b-import");
  if(bi&&ta)bi.onclick=()=>startImport(ta.value,host,msg);
}

/* ---------- Temps théoriques ---------- */
function routeRefs(){return Object.entries(logs).filter(([k,v])=>v.done&&v.pace&&v.sport==="route"&&v.dist&&!isIntervalLog(v)).map(([k,v])=>({key:k,date:kd(k),dist:v.dist,sec:v.pace*v.dist,rpe:v.rpe||null,title:v.title||"Séance"}))}
function bestTen(){const t=PREDICT.tenKm(routeRefs(),TODAY);return t.length?t[0]:null}
function predictRace(ri){const b=bestTen();if(!b||!ri||!ri.dist)return null;return PREDICT.timeFor(b.t10,ri.dist,ri.dplus||0,ri.terrain||"roulant")}
const terrainSel=(id,val)=>{const s=el("select",{id});Object.entries(PREDICT.TERRAINS).forEach(([k,t])=>s.append(el("option",{value:k,text:t.name})));s.value=val||"roulant";return s};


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

/* ---------- Accueil : check-in du matin et forme du jour ---------- */


/* ---------- Forme et charge ---------- */

/* ---------- Blocs d'alternance ---------- */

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

/* ---------- Objectifs A/B et UTMB Index visé, recalés sur ton dernier résultat ---------- */
const GOALS={
 "2027-02-21":{a:6600,b:7200,idx:null,cat:"Prépa"},
 "2027-03-13":{a:9600,b:10500,idx:null,cat:"Prépa"},
 "2027-05-08":{a:18600,b:19800,idx:[530,580],cat:"50K",ctrl:true},
 "2027-05-29":{a:25200,b:27000,idx:[520,570],cat:"50K",jalon:true},
 "2027-07-10":{a:45000,b:48600,c:"finir fort sous 15 h",idx:[500,550],cat:"100K",
   modes:{perf:{a:45000,b:48600,label:"Performance"},finish:{a:48600,b:52200,label:"Finish solide"}}}};
/* facteur = temps réel / objectif B sur le dernier checkpoint couru (borné 0,9-1,15) ; score UTMB réel → Index visé recentré */
function goalFor(date){
  const g=GOALS[date];if(!g)return null;
  /* recalibration sur la dernière course courue en effort réel (jamais sur une course en contrôle) */
  const done=Object.keys(GOALS).filter(d=>d<date&&!GOALS[d].ctrl&&raceResults[d]&&raceResults[d].sec).sort();const last=done.at(-1);
  let f=1,from=null,idx=g.idx?g.idx.slice():null;
  if(last){f=Math.min(1.15,Math.max(0.9,raceResults[last].sec/GOALS[last].b));from=last;
    const sc=raceResults[last].score;if(sc>0&&idx&&GOALS[last].idx){const d=g.idx[0]-GOALS[last].idx[0];idx=[Math.round((sc+d-25)/5)*5,Math.round((sc+d+25)/5)*5]}}
  const r=x=>Math.round(x*f/300)*300;
  if(g.modes){const mode=rtMode();const m=g.modes[mode||"perf"];
    if(mode)return{a:m.a,b:m.b,c:g.c,idx,cat:g.cat,from:null,f:1,mode,modeLabel:m.label,ctrl:g.ctrl,jalon:g.jalon};
    return{a:r(m.a),b:r(m.b),c:g.c,idx,cat:g.cat,from,f,mode:null,ctrl:g.ctrl,jalon:g.jalon}}
  return{a:r(g.a),b:r(g.b),c:g.c,idx,cat:g.cat,from,f,ctrl:g.ctrl,jalon:g.jalon};
}
/* Mode du RT100K décidé au Hautacam. Choix manuel (raceEdits["2027-07-10"].mode) > règle automatique > null tant que le Hautacam n'est pas couru */
function rtMode(){
  const man=(raceEdits["2027-07-10"]||{}).mode;if(man==="perf"||man==="finish")return man;
  const r=raceResults["2027-05-29"];if(!r||!r.sec)return null;
  const pain=Object.entries(checkins).some(([d,c])=>d>="2027-05-15"&&d<="2027-05-29"&&c&&!c.deleted&&c.pain>=2);
  return r.sec<=GOALS["2027-05-29"].b&&!pain?"perf":"finish";
}
const RT_MODES={perf:{label:"Performance",goals:"A 12 h 30 · B 13 h 30",allure:"Z2 jusqu'au km 25, relances dans les descentes, Z3 permise dans le dernier tiers.",nutri:"70-80 g/h.",card:"Mode performance : vise 12 h 30. Départ maîtrisé, on attaque dans le dernier tiers."},
  finish:{label:"Finish solide",goals:"A 13 h 30 · B 14 h 30 (limite 19 h)",allure:"Z2 strict de bout en bout, marche dès 10 % de pente, aucune relance avant le km 50.",nutri:"70 g/h, plus d'eau et de sel (arrivée en pleine chaleur).",card:"Mode finish solide : vise 13 h 30-14 h 30. Régularité, chaleur et descentes : finir fort compte plus que le chrono."}};
const RT_MODE_PENDING="Mode décidé au Hautacam (29 mai) : performance si tu passes sous 7 h 30 sans douleur, sinon finish solide.";
/* ---------- Mes courses ---------- */


/* ======================================================================
   COACH : objectif visible, blocs à valider, records, retours de séance
   ====================================================================== */
const RT_KM=69,RT_DP=3950,SEASON_START="2026-09-01";
let climbTests=store.json("climbTests",[]),blockChecks=store.json("blockChecks",{});
const saveClimb=()=>store.setJson("climbTests",climbTests),saveBlockChecks=()=>store.setJson("blockChecks",blockChecks);
const fmtHM=sec=>{const m=Math.round(sec/60);const h=Math.floor(m/60);return h?h+" h "+String(m%60).padStart(2,"0"):m+" min"};
const fmtMS=sec=>{sec=Math.round(sec);return Math.floor(sec/60)+" min "+String(sec%60).padStart(2,"0")};
/* Séances de course (montre ou saisie) */
function runList(){
  return Object.entries(logs).filter(([k,v])=>v&&v.done&&isRunSport(v.sport)&&(v.time||(v.pace&&v.dist)))
    .map(([k,v])=>({k,d:k.slice(0,10),v,sec:v.time||v.pace*v.dist,km:v.dist||0,dp:v.dplus||0,hr:v.hr||null}))
    .sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
}
const isRaceLog=r=>!!r.v.race||/^Course\b|COURSE/.test(r.v.title||"")||!!GOALS[r.d];
/* ---------- Indicateurs (METRICS, rapport ANALYSE) : calculés une fois par état des données ---------- */
let _M=null;
function planWeeksM(){return PLAN.weeksFor("base").map(w=>({n:w[0],mon:w[1],label:w[2],h:PLAN.weekHrs(w),dplus:w[4],sl:w[6]}))}
function metricsNow(){
  const key=iso(TODAY)+"|"+Object.keys(logs).length+"|"+(store.get("gLast","0"));
  if(_M&&_M._key===key)return _M;
  METRICS.setRaceDates(Object.keys(GOALS));
  const day=iso(TODAY);const M=METRICS.computeAll(logs,planWeeksM(),day);M._key=key;
  M.aeroSeason=METRICS.aeroSeries(METRICS.cleanRuns(logs)).filter(p=>p.d>=SEASON_START);
  return _M=M;
}
/* Allure à 150 bpm (méthode recommandée : pente fixe 0,020 m/s/bpm, correction terrain, tours si dispo, médiane des 6 derniers) */
function aeroAt(day){const r=METRICS.aeroAt(metricsNow().aeroPoints,day);return r?r.value:null}
function aeroPoints(){return metricsNow().aeroPoints.map(p=>({d:p.d,a:p.a,p}))}
/* ---------- Records ---------- */
function weekAgg(){const W={};runList().forEach(r=>{const d=parse(r.d);const m=iso(addDays(d,-((d.getUTCDay()+6)%7)));const w=W[m]||(W[m]={sec:0,dp:0,km:0});w.sec+=r.sec;w.dp+=r.dp;w.km+=r.km});return W}
function repBest(lo,hi){let best=null;
  Object.entries(logs).forEach(([k,v])=>{if(!v||!v.done||!Array.isArray(v.reps))return;let R=v.reps.filter(x=>x.d>=lo&&x.d<=hi&&x.t>0);if(R.length<3)return;const fast=Math.min(...R.map(x=>x.t/x.d));R=R.filter(x=>x.t/x.d<=fast*1.08);if(R.length<3)return;
    const p=R.reduce((a,x)=>a+x.t,0)/R.reduce((a,x)=>a+x.d,0)*1000;if(!best||p<best.v)best={v:p,d:k.slice(0,10),n:R.length}});return best}
function records(){
  const R=[];const runs=runList().filter(r=>!(r.v.loadEst&&!r.v.time));
  if(runs.length){const l=runs.reduce((a,b)=>b.sec>a.sec?b:a);R.push({id:"long",name:"Plus longue sortie",val:fmtHM(l.sec),d:l.d,sub:fr(l.km)+" km · "+l.dp+" m D+"})}
  const W=weekAgg();const ks=Object.keys(W);
  if(ks.length){const h=ks.reduce((a,b)=>W[b].sec>W[a].sec?b:a);R.push({id:"week",name:"Plus grosse semaine",val:fmtHM(W[h].sec),d:iso(addDays(parse(h),6)),sub:"semaine du "+shortDate(parse(h))+" · "+Math.round(W[h].km)+" km"});
    const dp=ks.reduce((a,b)=>W[b].dp>W[a].dp?b:a);R.push({id:"dplus",name:"Plus gros D+ en une semaine",val:W[dp].dp+" m",d:iso(addDays(parse(dp),6)),sub:"semaine du "+shortDate(parse(dp))})}
  const k1=repBest(900,1100);if(k1)R.push({id:"k1",name:"Fractionné 1 km",val:fmtPace(k1.v)+"/km",d:k1.d,sub:k1.n+" répétitions"});
  const k4=repBest(350,450);if(k4)R.push({id:"k4",name:"Fractionné 400 m",val:fmtPace(k4.v)+"/km",d:k4.d,sub:k4.n+" répétitions"});
  if(climbTests.length){const b=climbTests.reduce((a,c)=>c.sec<a.sec?c:a);R.push({id:"climb",name:"Côte test",val:fmtMS(b.sec),d:b.d,sub:climbTests.length+" passage"+(climbTests.length>1?"s":"")})}
  return R;
}
const isFresh=d=>d>=PRO.shift(iso(TODAY),-7);
/* ---------- Blocs ---------- */
/* Blocs : chaque critère = un nombre et une date limite ; au moins 2 critères calculés par bloc. « bonus » : ne compte pas dans la validation. */
const TBLOCKS=[
 {n:0,name:"Tenir et relancer",from:"2026-11-23",to:"2027-01-04",where:"Tarbes (DS) puis vacances",goal:"Passer les DS, soigner l'entorse (salle et piscine), puis reprendre la course le 27 déc. sans douleur.",
  crit:[{t:"Entorse soignée : salle et piscine pendant la pause",type:"manual",id:"v2-b0-cross"},{t:"Reprise sans douleur le 27 déc. (footings courts sur le plat)",type:"manual",id:"v2-b0-reprise"},{t:"Routine chevilles chaque jour pendant la pause",type:"manual",id:"v2-b0-proprio"}]},
 {n:1,name:"Consolidation",from:"2027-01-05",to:"2027-02-21",where:"Périgueux",goal:"Consolider à 9-10 h par semaine et apprendre à courir lentement.",
  crit:[{t:"80 % des footings à 155 bpm de moyenne ou moins",type:"z2share",min:0.8},{t:"Une sortie longue de 3 h 15 (hors course)",type:"longest",min:195},{t:"Allure à 150 bpm : 10 s/km plus vite qu'au début du bloc",type:"aeroGain",min:10},{t:"4 semaines à 85 % du volume prévu ou plus",type:"weeksPlan",min:4},{t:"Grand-Brassac sous l'objectif B",type:"race",date:"2027-02-21"}]},
 {n:2,name:"Côtes et montagne",from:"2027-02-22",to:"2027-04-04",where:"Tarbes · week-ends dans les Pyrénées",goal:"Grimper, descendre et utiliser les bâtons, sans dépasser 8 h par semaine.",
  crit:[{t:"Côte test courue 2 fois, plus vite la 2e",type:"climb"},{t:"3 semaines à 1 400 m D+ ou plus",type:"dplusWeeks",val:1400,min:3},{t:"Aucune semaine au-delà de 8 h 30 de course",type:"hoursMax",max:510},{t:"3 séances avec bâtons, 45 min de montée ou plus",type:"manual",id:"v2-b2-poles"},{t:"Trail des Écoliers sous l'objectif B",type:"race",date:"2027-03-13"}]},
 {n:3,name:"Volume et La Réunion",from:"2027-04-05",to:"2027-05-09",where:"Périgueux · La Réunion",goal:"Du temps sur les pieds et du D+ en randonnée-trail, puis 46 km en contrôle.",
  crit:[{t:"2 semaines à 2 500 m D+ ou plus (randonnée comprise)",type:"dplusWeeksAll",val:2500,min:2},{t:"Une journée de 6 h sur les pieds",type:"longestAny",min:360},{t:"Descentes techniques sans douleur aux genoux",type:"manual",id:"v2-b3-desc"},{t:"PGT fini sous l'objectif B, en contrôle",type:"race",date:"2027-05-08"},{t:"70 g de glucides par heure tenus sur le PGT",type:"manual",id:"v2-b3-fuel"}]},
 {n:4,name:"Spécifique montagne",from:"2027-05-10",to:"2027-06-20",where:"Tarbes · Pyrénées",goal:"Le terrain du RT100K : nuit, longues montées, descentes. Le Hautacam décide du mode de Corte.",
  crit:[{t:"Hautacam sous l'objectif B (jalon)",type:"race",date:"2027-05-29"},{t:"2 semaines à 2 500 m D+ ou plus",type:"dplusWeeks",val:2500,min:2},{t:"Sortie de 5 h ou plus partie entre 0 h et 4 h",type:"night",id:"v2-b4-night",min:300},{t:"Marquisat couru sous 170 bpm de moyenne",type:"raceHrMax",date:"2027-06-12",max:170},{t:"1 500 m de descente sans courbatures 2 jours après",type:"manual",id:"v2-b4-desc"}]},
 {n:5,name:"Affûtage et Corte",from:"2027-06-21",to:"2027-07-10",where:"Périgueux puis Corse",goal:"Arriver frais, acclimaté à la chaleur et sans surprise à Corte.",
  crit:[{t:"Semaine du 28 juin entre 40 et 60 % de celle du 14 juin",type:"taperVol",a:"2027-06-28",b:"2027-06-14"},{t:"Fraîcheur positive à J-3",type:"tsbAt",date:"2027-07-07"},{t:"2 séances à la chaleur faites",type:"manual",id:"v2-b5-heat"},{t:"Plan de course écrit (passages, nutrition par section)",type:"manual",id:"v2-b5-plan"},{t:"Matériel obligatoire, frontale et nutrition testés",type:"manual",id:"v2-b5-gear"}]}
];
const blockNow=(d=iso(TODAY))=>TBLOCKS.find(b=>d>=b.from&&d<=b.to)||(d<TBLOCKS[0].from?TBLOCKS[0]:null);
function footList(){return Object.entries(logs).filter(([k,v])=>v&&v.done&&(isRunSport(v.sport)||v.sport==="rando")&&(v.time||(v.pace&&v.dist))).map(([k,v])=>({k,d:k.slice(0,10),v,sec:v.time||v.pace*v.dist,dp:v.dplus||0,hr:v.hr||null}))}
function evalCrit(b,c){
  const today=iso(TODAY),hi=today<b.to?today:b.to;const runs=runList().filter(r=>r.d>=b.from&&r.d<=hi);
  const monday=d=>iso(addDays(parse(d),-((parse(d).getUTCDay()+6)%7)));
  const weeks=[];for(let m=monday(b.from);m<=hi;m=PRO.shift(m,7)){if(PRO.shift(m,6)<=hi||b.to<=hi)weeks.push(m)}
  const wk=m=>runs.filter(r=>r.d>=m&&r.d<=PRO.shift(m,6));
  switch(c.type){
    case"runsWeek":{const full=weeks.filter(m=>PRO.shift(m,6)<today);const ok=full.filter(m=>wk(m).length>=c.min).length;
      return{done:full.length>0&&ok===full.length,ok:full.length?ok===full.length:null,val:full.length?ok+"/"+full.length+" semaines":"en cours"}}
    case"z2share":{const R=runs.filter(r=>r.hr&&!isIntervalLog(r.v)&&!isRaceLog(r));const e=METRICS.easyOf(R.map(r=>({v:r.v,sec:r.sec,hr:r.hr})),155);
      const sh=e.share;return{done:sh!=null&&sh>=c.min&&R.length>=6,val:sh==null?"pas encore de données":Math.round(sh*100)+" %"+(e.zones?" (temps en zone)":"")}}
    case"longest":{const m=runs.filter(r=>!isRaceLog(r)).reduce((a,r)=>Math.max(a,r.sec),0)/60;return{done:m>=c.min,val:m?"record du bloc : "+fmtHM(m*60):"—"}}
    case"aero":{const v=aeroAt(hi);return{done:v!=null&&v<=c.max&&hi>=b.from,val:v?fmtPace(v)+"/km":"—"}}
    case"race":{const r=raceResults[c.date];const g=GOALS[c.date];const mx=c.max||(g&&g.b)||Infinity;return{done:!!(r&&r.sec&&r.sec<=mx),val:r&&r.sec?PREDICT.fmt(r.sec):"le "+shortDate(parse(c.date))+(g?" · B "+PREDICT.fmt(g.b):"")}}
    case"hoursMax":{const full=weeks.filter(m=>PRO.shift(m,6)<today);const over=full.filter(m=>wk(m).reduce((a,r)=>a+r.sec,0)>c.max*60);
      return{done:full.length>0&&over.length===0&&hi>=b.to,ok:over.length===0,val:full.length?(over.length?over.length+" semaine(s) au-dessus":"respecté sur "+full.length+" semaine(s)"):"en cours"}}
    case"dplusWeeksAll":{const F=footList().filter(r=>r.d>=b.from&&r.d<=hi);const ok=weeks.filter(m=>F.filter(r=>r.d>=m&&r.d<=PRO.shift(m,6)).reduce((a,r)=>a+r.dp,0)>=c.val).length;return{done:ok>=c.min,val:ok+" semaine"+(ok>1?"s":"")}}
    case"longestAny":{const m=footList().filter(r=>r.d>=b.from&&r.d<=hi&&!isRaceLog(r)).reduce((a,r)=>Math.max(a,r.sec),0)/60;return{done:m>=c.min,val:m?"record : "+fmtHM(m*60):"—"}}
    case"raceHrMax":{const r=runs.find(x=>x.d===c.date&&isRaceLog(x));return{done:!!(r&&r.hr&&r.hr<=c.max),val:r&&r.hr?r.hr+" bpm":"le "+shortDate(parse(c.date))}}
    case"hoursWeek":{const full=weeks.filter(m=>PRO.shift(m,6)<today);const ok=full.filter(m=>wk(m).reduce((a,r)=>a+r.sec,0)>=c.min*60).length;
      return{done:full.length>0&&ok===full.length,val:full.length?ok+"/"+full.length+" semaines":"en cours"}}
    case"aeroGain":{const a0=aeroAt(PRO.shift(b.from,6)),a1=aeroAt(hi);const g=a0&&a1?a0-a1:null;return{done:g!=null&&g>=c.min&&hi>PRO.shift(b.from,13),val:g==null?"—":(g>=0?"−":"+")+Math.abs(Math.round(g))+" s/km"}}
    case"weekendMin":{let best=0;weeks.forEach(m=>{const sat=PRO.shift(m,5),sun=PRO.shift(m,6);const t=runs.filter(r=>r.d===sat||r.d===sun).reduce((a,r)=>a+r.sec,0);best=Math.max(best,t)});return{done:best>=c.min*60,val:best?"record : "+fmtHM(best):"—"}}
    case"night":{const n=runs.find(r=>r.sec>=c.min*60&&r.v.start&&r.v.start<"04:00");return{done:!!n||!!blockChecks[c.id],manual:!n,val:n?shortDate(parse(n.d)):""}}
    case"taperVol":{const A=weekHours(parse(c.a)),B=weekHours(parse(c.b));const r=B?A/B:null;return{done:r!=null&&today>PRO.shift(c.a,6)&&r>=0.4&&r<=0.6,val:r==null||!A?"—":Math.round(r*100)+" %"}}
    case"tsbAt":{if(today<c.date)return{done:false,val:"le "+shortDate(parse(c.date))};const p=_pmc||pmcNow();const row=p.find(x=>x.d===c.date);return{done:!!row&&row.tsb>0,val:row?(row.tsb>0?"+":"")+Math.round(row.tsb):"—"}}
    case"weeksPlan":{const W=PLAN.weeksFor(mode);let ok=0,n=0;weeks.forEach(m=>{if(PRO.shift(m,6)>=today)return;const w=W.find(x=>x[1]===m);if(!w)return;n++;if(weekHours(parse(m))>=0.85*PLAN.weekHrs(w))ok++});return{done:ok>=c.min,val:ok+" semaine"+(ok>1?"s":"")+(n?" sur "+n:"")}}
    case"dplusWeeks":{const ok=weeks.filter(m=>wk(m).reduce((a,r)=>a+r.dp,0)>=c.val).length;return{done:ok>=c.min,val:ok+" semaine"+(ok>1?"s":"")}}
    case"climb":{const T=climbTests.filter(t=>t.d>=b.from&&t.d<=b.to).sort((x,y)=>x.d<y.d?-1:1);return{done:T.length>=2&&T.at(-1).sec<T[0].sec,val:T.length?T.map(t=>fmtMS(t.sec)).join(" → "):"pas encore de passage"}}
    case"manual":return{done:!!blockChecks[c.id],manual:true,val:""};
  }
  return{done:false,val:""};
}
function blockStatus(b){
  const R=b.crit.map(c=>evalCrit(b,c));const core=R.filter((r,i)=>!b.crit[i].bonus);const n=core.filter(r=>r.done).length,N=core.length;const today=iso(TODAY);
  const state=today<b.from?"avenir":today<=b.to?"encours":n===N?"valide":n>=N/2?"justesse":"rate";
  return{R,n,N,state};
}
const STATE_TXT={avenir:"À venir",encours:"En cours",valide:"Validé",justesse:"Validé de justesse",rate:"Non validé"};

/* ---------- Frise des blocs : où j'en suis, ce qui arrive, les jalons ---------- */
const MILESTONES=[["2027-02-21","Brassac"],["2027-03-13","Écoliers"],["2027-05-08","Périgord"],["2027-05-29","Hautacam"],["2027-07-10","Corte"]];
/* ---------- En-tête : objectif toujours visible ---------- */
function nextCheckpoint(){return Object.keys(GOALS).sort().find(d=>d>=iso(TODAY))}
/* ---------- Accueil ---------- */
function streakWeeks(){
  const W=PLAN.weeksFor(mode);let n=0;let m=iso(addDays(TODAY,-((TODAY.getUTCDay()+6)%7)-7));
  for(let i=0;i<30;i++){const w=W.find(x=>x[1]===m);if(!w)break;if(weekHours(parse(m))>=0.85*PLAN.weekHrs(w))n++;else break;m=PRO.shift(m,-7)}
  return n;
}
function feedbackLines(r){
  const L=[];const M=metricsNow();const pt=M.aeroPoints.find(x=>x.k===r.k);
  /* une seule sortie varie de ±23 s/km : on ne parle de progrès que si l'écart dépasse ce bruit */
  if(pt){const prev=METRICS.aeroAt(M.aeroPoints.filter(x=>x.d<r.d),r.d);const a=pt.a;
    L.push(["info","Allure à 150 bpm sur cette sortie : "+fmtPace(a)+"/km"+(prev?(prev.value-a>=23?", nettement plus vite que ta tendance ("+fmtPace(prev.value)+").":a-prev.value>=23?", plus lent que ta tendance ("+fmtPace(prev.value)+") : fatigue, chaleur ou terrain ?":", dans ta tendance ("+fmtPace(prev.value)+")."):".")])}
  const s=PLAN.sessionFor(parse(r.d),ctxFor(r.d));
  if(r.hr&&s&&s.kind==="easy"&&!isRaceLog(r)&&r.hr>160&&r.sec>=1800)L.push(["warn","Footing un peu rapide (moyenne "+r.hr+" bpm) : vise sous 155 bpm, c'est là que l'endurance se construit."]);
  records().filter(x=>x.d===r.d||(x.id==="week"||x.id==="dplus")&&x.d>=r.d&&isFresh(x.d)).forEach(x=>L.push(["good","Nouveau record : "+x.name.toLowerCase()+" ("+x.val+")"]));
  const k=streakWeeks();if(k>=2)L.push(["good",k+"ᵉ semaine régulière d'affilée."]);
  return L;
}
/* ---------- Réglages : pourquoi + emploi du temps ENIT ---------- */
let edt=store.json("edt",null);
function edtStatus(msg){const st=document.getElementById("edt-status");if(!st)return;
  if(msg){st.textContent=msg;return}
  if(!edt){st.textContent=store.get("edtUrl","")?"Pas encore lu.":"Aucun lien enregistré : l'appli utilise les DS saisis à la main.";return}
  const days=Object.keys(edt.days||{});const ds=days.filter(d=>edt.days[d].ds&&edt.days[d].ds.length);
  st.textContent="Lu le "+new Date(edt.at).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+" : "+days.length+" jours de cours"+(edt.until?" jusqu'au "+shortDate(parse(edt.until)):"")+", "+ds.length+" jour"+(ds.length>1?"s":"")+" de DS"+(ds.length?" ("+ds.slice(0,4).map(d=>shortDate(parse(d))).join(", ")+(ds.length>4?"…":"")+")":"")+".";
}
async function loadEdt(manual){
  const url=store.get("edtUrl",""),key=store.get("appKey","");
  if(!url)return;if(typeof IS_PWA==="undefined"||!IS_PWA){if(manual)edtStatus("La lecture de l'emploi du temps marche dans l'appli en ligne.");return}
  if(!key){if(manual)edtStatus("Entre d'abord la clé de l'appli (cadre Montre).");return}
  if(!manual&&edt&&Date.now()-edt.at<12*3600e3)return;
  if(manual)edtStatus("Lecture…");
  try{const r=await fetch("/api/edt",{method:"POST",headers:{"content-type":"application/json","x-app-key":key},body:JSON.stringify({url})});
    const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||("Erreur "+r.status));
    edt={at:Date.now(),days:d.days||{},until:d.until||null};store.setJson("edt",edt);edtStatus();if(curView==="accueil")renderHome();
  }catch(e){edtStatus("Lecture impossible : "+e.message)}
}
const hhmm=t=>{const[h,m]=t.split(":").map(Number);return h+(m?" h "+String(m).padStart(2,"0"):" h")};
/* Adaptation de la séance au jour de cours (appelée par examAdapt) */
function edtAdapt(s,date){
  if(siteFor(date)!=="t")return;
  if(!edt||!edt.days)return;const k=iso(date);const dow=(date.getUTCDay()+6)%7;if(dow>4)return;
  if(edt.until&&k>edt.until)return;
  const day=edt.days[k];const inTarbes=siteFor(date)==="t";
  const todayDs=EXAMS[k]||(day&&day.ds&&day.ds.length)||EXAMS[iso(addDays(date,1))];
  if(!todayDs)for(let i=1;i<=3;i++){const nx=edt.days[iso(addDays(date,i))];if(nx&&nx.ds&&nx.ds.length&&s.kind!=="rest"){s.banners.push(["warn","DS dans "+i+" jour"+(i>1?"s":"")+" ("+nx.ds.join(", ")+") : "+(i===1?"séance courte avant 19 h, pas d'intensité, au lit tôt.":"garde la séance prévue sans rien ajouter."),"school"]);break}}
  if(day&&day.ds&&day.ds.length&&!EXAMS[k])s.banners.push(["warn","DS aujourd'hui ("+day.ds.join(", ")+") : séance facile après le DS, ou repos si tu es vidé.","school"]);
  if(!inTarbes||!day)return;
  const end=day.e;const endH=+end.split(":")[0];
  if(endH>=18&&(s.kind==="easy"||s.kind==="hard")&&PRO.parseMin(s.dur)>75)s.banners.push(["warn","Cours jusqu'à "+hhmm(end)+" : 1 h 15 au plus ce soir pour rentrer avant 20 h.","school"]);
}

/* Navigation, écrans et initialisation : voir ui.js */
