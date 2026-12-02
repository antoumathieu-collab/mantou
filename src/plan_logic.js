/* ---------- Logique du planning (pure, sans DOM : utilisée par l'appli et par le générateur de calendrier) ---------- */
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10);
const addDays=(d,n)=>new Date(d.getTime()+n*864e5);
const MONTHS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const DAYS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const SITE={t:"Tarbes",p:"Périgueux"};
const durOf=v=>(v.match(/(\d+ h(?: \d+)?|\d+ min)/)||["—"])[0];
const S=(kind,title,dur,text,note,short)=>({kind,title,dur,text,note:note||"",short:short||title});

/* Calendrier ENIT 2026-2027, S5APP puis S6APP : semaines école = Tarbes, semaines entreprise = Périgueux (SNCF) */
const ENIT_BLOCKS=[{from:"2026-08-31",to:"2026-09-20",site:"p"},{from:"2026-09-21",to:"2026-10-25",site:"t"},{from:"2026-10-26",to:"2026-11-22",site:"p"},
 {from:"2026-11-23",to:"2026-12-20",site:"t"},{from:"2026-12-21",to:"2027-02-21",site:"p"},{from:"2027-02-22",to:"2027-04-04",site:"t"},
 {from:"2027-04-05",to:"2027-05-09",site:"p"},{from:"2027-05-10",to:"2027-06-20",site:"t"},{from:"2027-06-21",to:"2027-08-29",site:"p"}];
const GYM={
  A:[{id:"squat",name:"Squat (barre ou goblet)",sets:4,lo:6,hi:8,unit:"rép",start:40,inc:2.5,tip:"Descente en 3 s"},
     {id:"bulgare",name:"Fente bulgare",sets:3,lo:8,hi:8,unit:"rép/jambe",start:16,inc:2,tip:"Charge = total des 2 haltères"},
     {id:"stepup",name:"Step-up lesté",sets:3,lo:10,hi:10,unit:"rép/jambe",start:16,inc:2,tip:"Box à hauteur du genou, total des 2 haltères"},
     {id:"sdtr",name:"Soulevé de terre roumain",sets:3,lo:8,hi:8,unit:"rép",start:40,inc:2.5,tip:"Dos plat"},
     {id:"excentrique",name:"Descente de marche excentrique",sets:3,lo:10,hi:10,unit:"rép/jambe",start:0,inc:2,tip:"4 s pour descendre ; 0 kg = poids du corps"},
     {id:"mollets",name:"Mollets à une jambe (tendue + fléchie)",sets:3,lo:12,hi:15,unit:"rép/jambe",start:0,inc:2,tip:"0 kg = poids du corps"}],
  B:[{id:"planche",name:"Planche ventrale",sets:3,lo:45,hi:60,unit:"s",start:0,inc:0,tip:"Bassin neutre"},
     {id:"planchelat",name:"Planche latérale",sets:3,lo:30,hi:45,unit:"s/côté",start:0,inc:0,tip:"Hanche haute"},
     {id:"deadbug",name:"Dead bug",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Lombaires collées au sol"},
     {id:"rowing",name:"Rowing haltère",sets:3,lo:10,hi:12,unit:"rép/bras",start:16,inc:2,tip:"Charge d'un haltère"},
     {id:"pompes",name:"Pompes",sets:3,lo:8,hi:20,unit:"rép",start:0,inc:0,tip:"Max propre"},
     {id:"pont",name:"Pont fessier à une jambe",sets:3,lo:12,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"Fessier, pas les lombaires"}]
,
  C:[{id:"goblet",name:"Squat goblet",sets:3,lo:10,hi:12,unit:"rép",start:20,inc:2,tip:"Haltère contre la poitrine, descente contrôlée"},
     {id:"sdt",name:"Soulevé de terre (barre ou trap bar)",sets:3,lo:5,hi:6,unit:"rép",start:50,inc:2.5,tip:"Dos plat, pousse le sol"},
     {id:"fentesm",name:"Fentes marchées",sets:3,lo:10,hi:10,unit:"rép/jambe",start:16,inc:2,tip:"Total des 2 haltères, buste droit"},
     {id:"tirage",name:"Tirage vertical (ou tractions)",sets:3,lo:8,hi:10,unit:"rép",start:40,inc:2.5,tip:"Omoplates serrées, poitrine haute"},
     {id:"dch",name:"Développé couché haltères",sets:3,lo:8,hi:10,unit:"rép",start:14,inc:2,tip:"Charge d'un haltère"},
     {id:"pallof",name:"Pallof press (élastique ou poulie)",sets:3,lo:12,hi:12,unit:"rép/côté",start:0,inc:0,tip:"Anti-rotation : le tronc ne bouge pas"},
     {id:"mollets",name:"Mollets à une jambe (tendue + fléchie)",sets:3,lo:12,hi:15,unit:"rép/jambe",start:0,inc:2,tip:"0 kg = poids du corps"}],
  D:[{id:"tirage",name:"Tirage vertical (ou tractions)",sets:4,lo:6,hi:10,unit:"rép",start:40,inc:2.5,tip:"Omoplates serrées, poitrine haute"},
     {id:"rowbarre",name:"Rowing barre",sets:3,lo:8,hi:10,unit:"rép",start:30,inc:2.5,tip:"Dos plat, tire vers le nombril"},
     {id:"facepull",name:"Face pull (poulie ou élastique)",sets:3,lo:15,hi:15,unit:"rép",start:10,inc:2,tip:"Coudes hauts : posture et épaules"},
     {id:"rowing",name:"Rowing haltère",sets:3,lo:10,hi:12,unit:"rép/bras",start:16,inc:2,tip:"Charge d'un haltère"},
     {id:"extlomb",name:"Extension lombaire",sets:3,lo:12,hi:15,unit:"rép",start:0,inc:2,tip:"Monte jusqu'à l'alignement, pas plus"},
     {id:"ytw",name:"Y-T-W allongé",sets:2,lo:8,hi:8,unit:"rép par lettre",start:0,inc:1,tip:"Lent et contrôlé, très léger"},
     {id:"planchelat",name:"Planche latérale",sets:3,lo:30,hi:45,unit:"s/côté",start:0,inc:0,tip:"Hanche haute"}],
  E:[{id:"dch",name:"Développé couché haltères",sets:4,lo:8,hi:10,unit:"rép",start:14,inc:2,tip:"Charge d'un haltère"},
     {id:"militaire",name:"Développé militaire haltères",sets:3,lo:8,hi:10,unit:"rép",start:10,inc:2,tip:"Charge d'un haltère, gainage serré"},
     {id:"pompes",name:"Pompes",sets:3,lo:8,hi:20,unit:"rép",start:0,inc:0,tip:"Max propre"},
     {id:"dips",name:"Dips (assistés si besoin)",sets:3,lo:8,hi:12,unit:"rép",start:0,inc:2,tip:"Épaules basses, descente à 90°"},
     {id:"elevlat",name:"Élévations latérales",sets:3,lo:12,hi:15,unit:"rép",start:6,inc:1,tip:"Charge d'un haltère, sans élan"},
     {id:"deadbug",name:"Dead bug",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Lombaires collées au sol"}]
};
/* Version maison : poids du corps, une chaise, un sac à dos (lesté de livres ou de bouteilles) et un tapis */
const HOME={
  A:[{id:"h_bulgare",name:"Fente bulgare (pied arrière sur une chaise)",sets:3,lo:10,hi:15,unit:"rép/jambe",start:0,inc:0,tip:"Sac à dos lesté quand 15 devient facile"},
     {id:"h_stepup",name:"Step-up sur chaise ou marche",sets:3,lo:12,hi:15,unit:"rép/jambe",start:0,inc:0,tip:"Pousse avec la jambe du haut, pas d'élan"},
     {id:"h_sdtuni",name:"Soulevé de terre à une jambe (sac à dos)",sets:3,lo:10,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"Dos plat, bassin de face : équilibre de traileur"},
     {id:"h_exc",name:"Descente de marche excentrique",sets:3,lo:10,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"4 s pour descendre : protège les genoux en descente"},
     {id:"h_chaise",name:"Chaise contre le mur",sets:3,lo:45,hi:75,unit:"s",start:0,inc:0,tip:"Cuisses parallèles au sol"},
     {id:"h_mollets",name:"Mollets à une jambe sur une marche",sets:3,lo:15,hi:20,unit:"rép/jambe",start:0,inc:0,tip:"Talon sous la marche, montée complète"}],
  B:[{id:"planche",name:"Planche ventrale",sets:3,lo:45,hi:60,unit:"s",start:0,inc:0,tip:"Bassin neutre"},
     {id:"planchelat",name:"Planche latérale",sets:3,lo:30,hi:45,unit:"s/côté",start:0,inc:0,tip:"Hanche haute"},
     {id:"deadbug",name:"Dead bug",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Lombaires collées au sol"},
     {id:"h_rowsac",name:"Rowing sac à dos (ou tirage sous une table)",sets:3,lo:12,hi:15,unit:"rép",start:0,inc:0,tip:"Omoplates serrées en haut"},
     {id:"pompes",name:"Pompes",sets:3,lo:8,hi:20,unit:"rép",start:0,inc:0,tip:"Max propre"},
     {id:"pont",name:"Pont fessier à une jambe",sets:3,lo:12,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"Fessier, pas les lombaires"}],
  C:[{id:"h_squat",name:"Squat lent (3 s pour descendre)",sets:3,lo:15,hi:20,unit:"rép",start:0,inc:0,tip:"Sac à dos lesté dans les bras si trop facile"},
     {id:"h_fentes",name:"Fentes arrière alternées",sets:3,lo:10,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"Genou avant au-dessus de la cheville"},
     {id:"pompes",name:"Pompes",sets:3,lo:8,hi:20,unit:"rép",start:0,inc:0,tip:"Max propre"},
     {id:"h_rowsac",name:"Rowing sac à dos (ou tirage sous une table)",sets:3,lo:12,hi:15,unit:"rép",start:0,inc:0,tip:"Omoplates serrées en haut"},
     {id:"h_sdtuni",name:"Soulevé de terre à une jambe (sac à dos)",sets:3,lo:10,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"Dos plat, bassin de face"},
     {id:"h_mollets",name:"Mollets à une jambe sur une marche",sets:3,lo:15,hi:20,unit:"rép/jambe",start:0,inc:0,tip:"Montée complète"},
     {id:"planche",name:"Planche ventrale",sets:3,lo:45,hi:60,unit:"s",start:0,inc:0,tip:"Bassin neutre"}],
  D:[{id:"h_rowsac",name:"Rowing sac à dos (ou tirage sous une table)",sets:4,lo:12,hi:15,unit:"rép",start:0,inc:0,tip:"Omoplates serrées en haut"},
     {id:"h_superman",name:"Superman",sets:3,lo:12,hi:15,unit:"rép",start:0,inc:0,tip:"2 s en haut, regard vers le sol"},
     {id:"h_ytw",name:"Y-T-W allongé au sol",sets:2,lo:8,hi:10,unit:"rép par lettre",start:0,inc:0,tip:"Lent, pouces vers le plafond"},
     {id:"h_birddog",name:"Bird dog",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Bassin immobile"},
     {id:"planchelat",name:"Planche latérale",sets:3,lo:30,hi:45,unit:"s/côté",start:0,inc:0,tip:"Hanche haute"},
     {id:"pont",name:"Pont fessier à une jambe",sets:3,lo:12,hi:12,unit:"rép/jambe",start:0,inc:0,tip:"Fessier, pas les lombaires"}],
  E:[{id:"pompes",name:"Pompes",sets:4,lo:8,hi:20,unit:"rép",start:0,inc:0,tip:"Max propre"},
     {id:"h_pike",name:"Pompes piquées (épaules)",sets:3,lo:6,hi:10,unit:"rép",start:0,inc:0,tip:"Fesses hautes, tête entre les mains"},
     {id:"h_dips",name:"Dips sur une chaise",sets:3,lo:10,hi:15,unit:"rép",start:0,inc:0,tip:"Épaules basses, descente à 90°"},
     {id:"h_pompesdecl",name:"Pompes pieds surélevés",sets:3,lo:6,hi:12,unit:"rép",start:0,inc:0,tip:"Pieds sur la chaise, gainage serré"},
     {id:"h_touches",name:"Planche haute, touches d'épaule",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Bassin immobile"},
     {id:"deadbug",name:"Dead bug",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Lombaires collées au sol"}]
};
const LIGHT_HA=["h_stepup","h_exc","h_mollets"];
function homeLines(type,light){let ex=HOME[type];if(light&&type==="A")ex=ex.filter(e=>LIGHT_HA.includes(e.id));
  return ex.map(e=>e.name+" "+(light?Math.max(2,e.sets-1):e.sets)+" × "+(e.lo===e.hi?e.lo:e.lo+"-"+e.hi)+" "+e.unit).join(" · ")}
const GYM_NAMES={A:"Jambes et force",B:"Gainage et haut du corps",C:"Full body coureur",D:"Dos et posture",E:"Pecs et épaules"};
const LIGHT_A=["squat","stepup","mollets"];
function gymLines(type,light){let ex=GYM[type];if(light&&type==="A")ex=ex.filter(e=>LIGHT_A.includes(e.id));
  return ex.map(e=>e.name+" "+(light?Math.max(2,e.sets-1):e.sets)+" × "+(e.lo===e.hi?e.lo:e.lo+"-"+e.hi)+" "+e.unit).join(" · ")}
/* Objectif de la saison : RT100K, samedi 10 juillet 2027. Le plan de base garde les checkpoints et l'objectif. */
const OBJ_DATE="2027-07-10";
function weeksFor(mode){return mode==="race"?BASE.concat(EXT):BASE}
/* Courses actives : conseillées (mode « avec courses », sauf masquées) + courses ajoutées par l'utilisateur (tous modes) */
function activeRaces(ctx){const h=ctx.hidden||[];const rec=ctx.mode==="race"?RACES.filter(r=>!h.includes(r[0])):RACES.filter(r=>r[0]<=OBJ_DATE);return rec.concat(ctx.extra||[]).sort((a,b)=>a[0]<b[0]?-1:1)}
function raceOn(d,ctx){const k=iso(d);return activeRaces(ctx).find(r=>r[0]===k)||null}
function raceInWeek(w,ctx){const s=parse(w[1]);return activeRaces(ctx).find(r=>{const x=(parse(r[0])-s)/864e5;return x>=0&&x<7})||null}

/* Semaine type (5 sorties, footings d'au moins 1 h) :
   lun repos · mar qualité · mer footing Z2 + salle A · jeu footing Z2 · ven salle (jusqu'à fin février) ou repos · sam sortie longue · dim sortie Z2.
   Semaine allégée : mer salle seule (allégée), ven repos. Durées des sorties de semaine selon le volume horaire h. */
const WINTER_END="2027-03-01";
const hm=m=>{const H=Math.floor(m/60),M=m%60;return H?H+" h"+(M?" "+String(M).padStart(2,"0"):""):M+" min"};
/* Semaines de cours à Tarbes : longues journées, retour vers 19 h-20 h max. Le soir, une seule séance d'1 h 30 au plus :
   le mercredi devient salle seule, le footing du mercredi passe au dimanche. Pendant les révisions et DS (jusqu'au 18 déc.), il n'est pas reporté et la salle du vendredi saute. */
const REV_START="2026-11-30",REV_END="2026-12-18";
const pm=t=>{const m=String(t).match(/(\d+) h(?: (\d+))?|(\d+) min/);return m?(m[3]?+m[3]:(+m[1])*60+(+(m[2]||0))):0};
const dayIso=(mon,dow)=>new Date(Date.parse(mon+"T00:00:00Z")+dow*864e5).toISOString().slice(0,10);
function weekDurs(h){return{q:h<7?60:h<10?75:90,wed:h<9?60:75,thu:h<7?60:h<10?75:90}}
function baseSession(w,dow,site){
  const [n,mon,phase,h,dp,tue,sat,sun]=w;
  const taper=/Affûtage/.test(phase);
  const light=/Allégée|Récup|Course|Reprise/.test(phase);
  const P=site==="p";const D=weekDurs(h);const winter=mon<WINTER_END;
  const satRace=sat.startsWith("RACE:");
  const school=site==="t"&&h>3;const rev=dayIso(mon,dow)>=REV_START&&dayIso(mon,dow)<=REV_END;
  if(dow===0) return S("rest","Repos","—","Repos. Option : 15 min de mobilité chevilles et hanches.");
  if(dow===1){
    if(tue.startsWith("EASY:")) {const d=durOf(tue.slice(5));return S("easy","Footing facile",d==="—"?"1 h":d,tue.slice(5))}
    const big=P&&!light&&!taper&&w[8];const qq=big?w[8]:tue;
    const dq=light?60:D.q+(big?15:0);
    return S("hard",big?"Grosse séance de qualité":"Séance de qualité",hm(dq),(big?"Semaine en entreprise : séance plus longue qu'à Tarbes. ":"")+"Échauffement 20 min Z1-Z2, puis "+qq+", retour au calme 10-15 min"+(dq>60?" (complète en Z2 jusqu'à "+hm(dq)+")":"")+". "+(P?"Sur le plat ou sur ta plus longue côte de Périgueux.":"En montée si la séance le dit, sinon sur le plat."),"Si les jambes ne sont pas revenues de la sortie longue, fais 1 h Z2 à la place.","Qualité · "+qq);
  }
  if(dow===2){
    if(h<=3) return S("rest","Repos","—","Repos ou marche.");
    /* salle A (jambes) toute l'année ; à partir de mars, une semaine sur deux full body coureur */
    const t=winter||n%2===0?"A":"C";
    if(school&&!light){const g=S("gym","Salle "+t+" · "+GYM_NAMES[t]+(taper?" (allégée)":""),"1 h","15 min de footing pour t'échauffer, puis "+GYM_NAMES[t].toLowerCase()+(taper?" à 60 % de la charge":"")+" : "+gymLines(t,taper)+". "+(rev?"Révisions : pas de footing en plus ce soir.":"Semaine de cours : le footing d'1 h du mercredi passe au dimanche, pour rentrer avant 20 h."),"","💪 Salle "+t+(rev?"":" · footing reporté dimanche"));g.gymType=t;return g}
    if(light){const g=S("gym","Salle "+t+" · "+GYM_NAMES[t]+" (allégée)","45 min",(t==="A"?"Jambes à 60 % de la charge : ":"Full body allégé : ")+gymLines(t,true)+". Pas de footing : semaine allégée.","","💪 Salle "+t+" allégée");g.gymType=t;return g}
    const g=S("gym","Footing + Salle "+t+" · "+GYM_NAMES[t]+(taper?" (allégée)":""),hm(D.wed+(taper?35:45)),"Footing "+hm(D.wed)+" en Z2 (le matin, ou juste avant la salle), puis "+GYM_NAMES[t].toLowerCase()+(taper?" à 60 % de la charge":"")+" : "+gymLines(t,taper)+". "+(P?"Option : finis par 10 min de tapis incliné à 12-15 %.":""),"Le footing compte dans ton volume : ne le saute pas, même si la salle est courte.","💪 Footing "+hm(D.wed)+" + Salle "+t);g.gymType=t;g.withRun=true;return g;
  }
  if(dow===3){
    if(h<=3) return S("easy","Footing libre","40 min","Au ressenti, Z1-Z2.");
    const d=light?60:D.thu;
    return S("easy","Footing Z2",hm(d),"Z2, aisance respiratoire, "+hm(d)+" minimum. "+(P?"Parcours vallonné, avec 6-8 lignes droites de 20 s à la fin.":"Parcours vallonné : marche dans les montées qui te font sortir de Z2."),"Toujours facile, même si tu te sens bien : c'est le volume qui construit l'endurance.","Footing Z2 · "+hm(d));
  }
  if(dow===4){
    if(satRace) return S("easy","Veille de course","40 min","40 min Z1 + 4 lignes droites de 20 s. Prépare ton sac et ta nutrition.","","Veille de course · 40 min Z1");
    if(school&&rev&&!light) return S("rest","Repos","—","Révisions et DS : pas de salle ce vendredi, garde la soirée pour réviser et dormir.");
    /* Semaines en entreprise à Périgueux : soirées plus libres, une 6e sortie le vendredi pour charger ces semaines */
    if(P&&!light&&!taper&&h>3){const df=h<8?45:60;
      if(winter){const k=BASE.filter(x=>x[0]<n&&x[1]<WINTER_END&&!/Allégée|Récup|Affûtage|Course|Reprise/.test(x[2])&&x[3]>3).length;const t=["C","D","E","B"][k%4];
        const g=S("gym","Footing + Salle · "+GYM_NAMES[t],hm(df+45),"Footing "+hm(df)+" en Z2, puis "+GYM_NAMES[t].toLowerCase()+" : "+gymLines(t,false)+". Semaine en entreprise : ce footing en plus charge la semaine, en restant facile.","","💪 Footing "+hm(df)+" + Salle");g.gymType=t;g.withRun=true;return g}
      return S("easy","Footing Z2",hm(df),"Z2, "+hm(df)+". Semaine en entreprise : 6e sortie pour charger la semaine, toujours facile, la veille de la sortie longue.","Si les jambes sont lourdes, saute-le : la sortie longue passe avant.","Footing Z2 · "+hm(df))}
    if(light||taper||h<=3||!winter) return S("rest","Repos","—",winter?"Repos (semaine allégée : une seule séance de salle).":"Repos : à partir de mars, une seule séance de salle par semaine pour laisser la place au volume de course.");
    /* rotation sur les vendredis réellement travaillés de l'hiver */
    const k=BASE.filter(x=>x[0]<n&&x[1]<WINTER_END&&!/Allégée|Récup|Affûtage|Course|Reprise/.test(x[2])&&x[3]>3).length;
    const t=["C","D","E","B"][k%4];
    const g=S("gym","Salle · "+GYM_NAMES[t],t==="C"?"50 min":"45 min",GYM_NAMES[t]+" : "+gymLines(t,false)+". Puis 10 min de mobilité.","","💪 Salle · "+GYM_NAMES[t]);g.gymType=t;return g;
  }
  const val=dow===5?sat:sun;
  if(val.startsWith("RACE:")){const [t,txt]=val.slice(5).split("|");return S("race",t,"Course",txt||t,"La veille : repas riche en glucides. Le lendemain : Z1 ou repos.","COURSE · "+t)}
  if(val==="Repos") return S("rest",dow===6&&satRace?"Lendemain de course":"Repos","—",dow===6&&satRace?"Repos ou 30 min de marche / Z1 très facile.":"Repos.");
  const dplus=P?Math.round(dp/2/100)*100:dp;
  if(dow===5){
    const isSL=val.startsWith("SL");
    return S("easy",isSL?"Sortie longue":"Sortie",durOf(val),val.replace(/^SL /,"Sortie longue de ")+". "+(dp>0?(P?"Parcours le plus vallonné, avec des répétitions de côtes, pour viser ~"+dplus+" m D+ sur la semaine.":"En montagne : vise ~"+dplus+" m D+ sur la semaine, marche dès que tu sors de Z2."):""),h>=8?"Mange dès la 1re heure : la cible est dans l'onglet Calcul nutrition.":"",(isSL?"SL · ":"Sortie · ")+val.replace(/^SL /,""));
  }
  const enchain=/enchaînement/.test(val);
  if(school&&!light&&!rev&&!/Course|Affûtage/.test(phase)){const o=pm(durOf(val));const m=Math.min(o+weekDurs(h).wed,Math.max(o,210));const d=hm(m);
    return S("easy",enchain?"Sortie Z2 (enchaînement)":"Sortie Z2",d,"Sortie de "+d+" en Z2 : elle inclut le footing d'1 h du mercredi, reporté ici parce que tes soirs de cours sont trop courts."+(enchain?" Sur les jambes de la sortie longue de la veille.":"")+(P?" Parcours vallonné.":" En montagne si possible."),"Tu peux aussi la couper en deux : une partie le matin, l'autre l'après-midi.","Sortie Z2 · "+d)}
  return S("easy",enchain?"Sortie Z2 (enchaînement)":"Sortie Z2",durOf(val),val.replace(/ \(enchaînement\)/,"")+(enchain?" sur les jambes de la sortie longue de la veille : c'est le cœur de la prépa ultra.":"")+(P?" Parcours vallonné.":" En montagne si possible."),"","Sortie Z2 · "+val.replace(/ \(enchaînement\)/,""));
}
function lookup(d,mode){
  for(const w of weeksFor(mode)){const diff=Math.round((d-parse(w[1]))/864e5);if(diff>=0&&diff<7)return{w,dow:diff}}
  return null;
}
function range(mode){const W=weeksFor(mode);return[parse(W[0][1]),addDays(parse(W.at(-1)[1]),6)]}

/* Séance d'un jour donné. ctx = {mode:"race"|"base", site:"t"|"p"} */
function sessionFor(date,ctx){
  const L=lookup(date,ctx.mode);if(!L)return null;
  const w=L.w,dow=L.dow;let s=null;
  const r=raceOn(date,ctx);
  if(r){ s=S("race",r[1],"Course",r[2],"La veille : repas riche en glucides. Le lendemain : Z1 ou repos.","COURSE · "+r[1]); s.raceDate=r[0]; }
  if(!s){
    const wr=raceInWeek(w,ctx);
    if(wr && !/^RACE:/.test(w[6])&&!/^RACE:/.test(w[7])){
      const rd=(parse(wr[0])-parse(w[1]))/864e5;
      if(dow===5 && rd===6) s=S("easy","Veille de course","40 min","40 min Z1 + 4 lignes droites de 20 s. Prépare ton sac et ta nutrition.","","Veille de course · 40 min Z1");
      else if(dow===6 && rd===5) s=S("rest","Lendemain de course","—","Repos ou 30 min Z1 très facile.");
    }
  }
  if(!s && dow===1){
    const pr=raceOn(addDays(date,-2),ctx)||raceOn(addDays(date,-3),ctx);
    if(pr && pr[3] && pr[1]!=="10 km route") s=S("easy","Footing de récupération","1 h","Après une course longue : 1 h en Z1-Z2 à la place de la qualité, en marchant dans les montées.","On reprend la séance de qualité la semaine suivante.","Récup · footing 1 h");
  }
  if(!s) s=baseSession(w,dow,ctx.site);
  s.week=w;s.dow=dow;
  s.run=((s.kind==="easy"||s.kind==="hard"||s.kind==="race") && s.dur!=="—")||!!s.withRun;
  /* sport par défaut pour la saisie de vitesse */
  if(s.kind==="race") s.sport=/10 km route/.test(s.title)?"route":"trail";
  else if(s.kind==="hard") s.sport="route";
  else if(/Sortie/.test(s.title)) s.sport=ctx.site==="t"?"trail":"route";
  else s.sport="route";
  /* allure de référence (s/km) pour pré-remplir la molette */
  s.refPace=s.kind==="race"?(s.sport==="route"?252:540):s.kind==="hard"?260:(s.sport==="trail"?420:330);
  s.routineLink=s.kind==="race"||/Veille de course/.test(s.title)||/Affûtage|Course/.test(w[2])||!!raceInWeek(w,ctx);
  return s;
}
/* Nombre de séances (hors repos) prévues sur une semaine */
function plannedInWeek(w,ctx){let n=0;for(let i=0;i<7;i++){const s=sessionFor(addDays(parse(w[1]),i),ctx);if(s&&s.kind!=="rest")n++}return n}

return {OBJ_DATE,WINTER_END,GYM,HOME,LIGHT_HA,homeLines,GYM_NAMES,gymLines,ENIT_BLOCKS,activeRaces,BASE,EXT,RACES,COURSES,PACKS,CHECK,parse,iso,addDays,MONTHS,DAYS,SITE,weeksFor,raceOn,raceInWeek,lookup,range,sessionFor,plannedInWeek};
