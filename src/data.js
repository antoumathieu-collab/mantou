/* ---------- Données : registre des clés, migration au démarrage, sauvegarde complète (fonctions pures) ----------
   L'appli garde son format de travail (localStorage « logs » & co, clés YYYY-MM-DD / YYYY-MM-DD~id).
   La migration applique les corrections du rapport DATA (doublons, faux fractionné, rattachement par durée,
   charges estimées figées…) directement sur ces clés. Elle est idempotente : chaque étape ne touche que ce
   qui est encore à corriger, et le numéro de schéma (pd.schema) évite de la relancer pour rien. */
const DATA=(function(){
  const SCHEMA=2;
  /* Registre : chaque clé localStorage, et ce qu'on en fait dans la sauvegarde.
     oui = exportée ; cache = re-téléchargeable ; secret = jamais exportée ; derive = recalculée */
  const KEYS={
    logs:"oui",weights:"oui",checkins:"oui",raceResults:"oui",raceEdits:"oui",userRaces:"oui",raceCP:"oui",raceStart:"oui",
    climbTests:"oui",blockChecks:"oui",blocks:"oui",blocksSeed:"oui",restDays:"oui",homeDays:"oui",gymDefault:"oui",site:"oui",
    why:"oui",nutri:"oui",check:"oui","unit-route":"oui","unit-trail":"oui",stratRace:"oui",strEx:"oui",qType:"oui",recapSeen:"oui",
    theme:"oui",injury:"oui",lastBackup:"cache",
    garminMap:"derive",seeded:"derive","pd.schema":"derive","pd.migration":"cache","pd.legacy.v1":"cache","pd.backup.beforeImport":"cache",
    wellness:"cache",edt:"cache",meteo2:"cache",gLast:"cache",gWin:"cache",gStatus:"cache",icsHash:"cache",icsStatus:"cache",
    appKey:"secret",edtUrl:"secret"
  };
  const RAW=new Set(["blocksSeed","gymDefault","site","why","unit-route","unit-trail","stratRace","strEx","qType","recapSeen","theme"]); /* chaînes brutes */
  const isRun=s=>s==="route"||s==="trail";
  const dayDiff=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/864e5;
  const paceOf=v=>v.time&&v.dist?v.time/v.dist:v.pace||null;

  /* Tours automatiques de 1 km pris pour des répétitions (rapport DATA §1.5) */
  function isAutoLapReps(v){
    if(!v||!v.reps||!v.reps.length)return false;
    const km=v.reps.filter(r=>Math.abs(r.d-1000)<=20).length;
    if(km<v.reps.length*0.6)return false;
    const avg=v.avgPace||(v.time&&v.dist?v.time/v.dist:null);
    const repAvg=v.reps.reduce((a,r)=>a+r.t,0)/(v.reps.reduce((a,r)=>a+r.d,0)/1000);
    /* tours auto = l'allure des « reps » est l'allure moyenne de la sortie (à 3 % près) */
    return avg?Math.abs(repAvg-avg)/avg<=0.03:/intervalles/.test(v.paceHow||"");
  }
  /* Laps « WORK » d'intervals.icu qui ne sont que des tours auto réguliers (synchro) */
  function autoLapsOnly(work,totalDist){
    if(!work||!work.length)return false;
    const km=work.filter(l=>Math.abs(l.dist-1000)<=20).length;
    const d=work.reduce((a,l)=>a+l.dist,0);
    return km>=work.length*0.6&&totalDist>0&&d>=0.75*totalDist;
  }
  /* Parmi des activités, celle dont la durée est la plus proche de la durée prévue (en rapport) */
  function closestTo(list,plannedMin){
    if(!list.length)return null;if(!plannedMin)return list.slice().sort((a,b)=>(b.time||0)-(a.time||0))[0];
    const dist=a=>Math.abs(Math.log(((a.time||60)/60)/plannedMin));
    return list.slice().sort((a,b)=>dist(a)-dist(b))[0];
  }

  /* ---- Migration des logs : renvoie un nouvel objet logs + un rapport ---- */
  function migrateLogs(logs0,opts){
    const {sessionFor,PRO,today}=opts;
    const logs=JSON.parse(JSON.stringify(logs0||{}));
    const rep={doublons:[],toursAuto:[],relinks:[],footings:[],allures:[],charges:[]};
    const entries=()=>Object.entries(logs).filter(([k,v])=>v&&v.done);
    const watchRuns=()=>entries().filter(([k,v])=>v.garmin&&isRun(v.sport)&&v.dist);
    /* 1. doublons : saisie manuelle (sans montre) ≈ activité montre (distance et allure à 3 %) */
    for(const [k,v] of entries()){
      if(!k.includes("~")||v.garmin||!isRun(v.sport)||!v.dist)continue;
      const d=k.slice(0,10),approx=/date (approximative|à vérifier)/i.test(v.title||"");const p=paceOf(v);
      const c=watchRuns().map(([wk,w])=>({wk,w,dd:dayDiff(wk.slice(0,10),d)}))
        .filter(({w,dd})=>Math.abs(w.dist-v.dist)/v.dist<=0.03&&(!p||Math.abs(paceOf(w)-p)/p<=0.03)&&(dd===0||(approx&&dd<=14)))
        .sort((a,b)=>a.dd-b.dd)[0];
      if(c){if(v.rpe&&!c.w.rpe)c.w.rpe=v.rpe;delete logs[k];rep.doublons.push(k+" = "+c.wk)}
    }
    /* 2. faux fractionné : tours auto de 1 km rangés dans laps, plus dans reps */
    for(const [k,v] of entries()){
      if(!isAutoLapReps(v))continue;
      v.laps=v.reps;const avg=v.avgPace||(v.time&&v.dist?Math.round(v.time/v.dist):v.pace);
      for(const f of ["reps","repKey","recov","repWhy","paceHow","noReps"])delete v[f];
      if(avg)v.pace=avg;v.autoLaps=true;rep.toursAuto.push(k);
    }
    /* 3. rattachement : séance du plan prise sur une course bien plus courte que prévu → la course du jour la plus proche du prévu */
    for(const [k,v] of entries()){
      if(k.includes("~")||!v.garmin||!isRun(v.sport)||v.planLock||(today&&k>today))continue;
      const s=sessionFor(k);if(!s)continue;const pm=PRO.parseMin(s.dur)||0;if(!pm||(v.time||0)>=0.5*pm*60)continue;
      const cands=entries().filter(([x,w])=>x.startsWith(k+"~")&&w.garmin&&isRun(w.sport)&&(w.time||0)>=300).map(([x,w])=>Object.assign({_k:x},w));
      const best=closestTo(cands.concat([Object.assign({_k:k},v)]),pm);
      if(!best||best._k===k)continue;
      const off=k+"~g"+v.garmin.id;
      logs[off]=Object.assign({},v,{free:true,title:v.garmin.name||"Activité"});
      const nb=Object.assign({},logs[best._k],{free:false,title:v.title,rpe:logs[best._k].rpe||v.rpe||null});delete nb._k;
      logs[k]=nb;delete logs[best._k];
      rep.relinks.push(k+" : "+Math.round(v.time/60)+" min → "+Math.round(nb.time/60)+" min");
    }
    /* 4. séance « Footing + salle/renfo » cochée sans montre + course montre le même jour : la course est le footing de la séance */
    for(const [k,v] of entries()){
      if(k.includes("~")||v.garmin||!/^Footing \+/.test(v.title||""))continue;
      const runs=entries().filter(([x,w])=>x.startsWith(k+"~")&&w.garmin&&isRun(w.sport));
      if(!runs.length||runs.some(([x,w])=>w.planRun))continue;
      const [rk,rv]=runs.sort((a,b)=>(b[1].time||0)-(a[1].time||0))[0];
      rv.planRun=true;v.runKey=rk;if(!v.sport)v.sport="renfo";rep.footings.push(k+" ← "+rk);
    }
    /* 5. allure « inventée » par la molette : coche du plan sans distance ni durée ni montre */
    for(const [k,v] of entries()){if(!k.includes("~")&&!v.garmin&&!v.dist&&!v.time&&v.pace){delete v.pace;delete v.avgPace;rep.allures.push(k)}}
    /* 6. charges manquantes : estimées UNE fois et figées (le passé ne bouge plus si le plan change) */
    for(const [k,v] of entries()){
      if(v.load>0)continue;const d=k.slice(0,10);
      const s=!k.includes("~")?sessionFor(d):null;let kind=s?s.kind:"easy",pm=s?PRO.parseMin(s.dur)||0:0;
      if(v.sport==="renfo"||(s&&s.kind==="gym")){kind="gym";pm=(/maison/i.test(v.title||"")||v.runKey)?30:Math.min(pm||60,60)}
      let time=v.time||(v.pace&&v.dist?Math.round(v.pace*v.dist):0);
      if(!v.time&&time)v.estTime=time;
      const ld=PRO.loadOf({time:time||null,rpe:v.rpe},kind,pm);
      if(ld>0){v.load=ld;v.loadEst=true;v.estWhy=time?"estimée depuis la durée":"estimée depuis la durée prévue ("+pm+" min)";rep.charges.push(k+" → "+ld)}
    }
    return {logs,report:rep};
  }

  /* ---- Sauvegarde ---- */
  function readAll(ls){const o={};for(const [k,st] of Object.entries(KEYS)){if(st!=="oui")continue;const v=ls.getItem(k);if(v==null)continue;if(RAW.has(k))o[k]=v;else{try{o[k]=JSON.parse(v)}catch(e){o[k]=v}}}return o}
  function exportAll(ls){return {app:"prepa-diag",schema:SCHEMA,exportedAt:new Date().toISOString(),data:readAll(ls)}}
  /* Lit une sauvegarde (v1 : {v:1,logs,weights,check,nutri} ; v2 : {app,schema,data}) → {data, schema, counts} */
  function parseBackup(txt){
    const d=typeof txt==="string"?JSON.parse(txt):txt;
    if(!d||typeof d!=="object")throw new Error("Sauvegarde illisible");
    let data;
    if(d.schema!=null&&d.data){if(d.schema>SCHEMA)throw new Error("Sauvegarde d'une version plus récente de l'appli");data=d.data}
    else if(d.logs&&typeof d.logs==="object"){data={};for(const k of Object.keys(d))if(KEYS[k]==="oui")data[k]=d[k]}
    else throw new Error("Format de sauvegarde non reconnu");
    if(!data.logs||typeof data.logs!=="object")throw new Error("Sauvegarde incomplète : séances manquantes");
    for(const k of Object.keys(data))if(KEYS[k]!=="oui")delete data[k]; /* jamais de secret ni de cache */
    const n=x=>x?(Array.isArray(x)?x.length:Object.keys(x).length):0;
    const counts={seances:n(data.logs),pesees:n(data.weights),bilans:n(data.raceResults),courses:n(data.userRaces),tests:n(data.climbTests),checkins:n(data.checkins)};
    return {data,schema:d.schema||1,counts};
  }
  /* Fusion : les objets sont fusionnés clé à clé (l'import gagne), les listes sont réunies sans doublon */
  function mergeInto(cur,inc){
    const out=Object.assign({},cur);
    for(const [k,v] of Object.entries(inc)){
      const c=cur[k];
      if(Array.isArray(v)&&Array.isArray(c)){const seen=new Set(c.map(x=>JSON.stringify(x)));out[k]=c.concat(v.filter(x=>!seen.has(JSON.stringify(x))))}
      else if(v&&typeof v==="object"&&c&&typeof c==="object"&&!Array.isArray(v))out[k]=Object.assign({},c,v);
      else out[k]=v;
    }
    return out;
  }
  function writeAll(ls,data){for(const [k,v] of Object.entries(data)){if(KEYS[k]!=="oui")continue;ls.setItem(k,RAW.has(k)&&typeof v==="string"?v:JSON.stringify(v))}}
  function summary(c){const p=(n,s,pl)=>n+" "+(n>1?pl:s);return [p(c.seances,"séance","séances"),p(c.pesees,"pesée","pesées"),p(c.bilans,"bilan de course","bilans de course"),p(c.courses,"course ajoutée","courses ajoutées"),p(c.tests,"test de côte","tests de côte"),p(c.checkins,"ressenti","ressentis")].filter(x=>!/^0 /.test(x)).join(", ")}
  return {SCHEMA,KEYS,RAW,isAutoLapReps,autoLapsOnly,closestTo,migrateLogs,readAll,exportAll,parseBackup,mergeInto,writeAll,summary};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DATA;
