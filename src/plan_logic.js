/* ---------- Logique du planning (pure, sans DOM : utilisée par l'appli et par le générateur de calendrier) ---------- */
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10);
const addDays=(d,n)=>new Date(d.getTime()+n*864e5);
const MONTHS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const DAYS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const SITE={t:"Tarbes",p:"Périgueux",v:"Vacances",r:"La Réunion",c:"Corse"};
const durOf=v=>(v.match(/(\d+ h(?: \d+)?|\d+ min)/)||["—"])[0];
const S=(kind,title,dur,text,note,short)=>({kind,title,dur,text,note:note||"",short:short||title});

/* Calendrier ENIT 2026-2027, S5APP puis S6APP : semaines école = Tarbes, semaines entreprise = Périgueux (SNCF) */
const ENIT_BLOCKS=[{from:"2026-08-31",to:"2026-09-20",site:"p"},{from:"2026-09-21",to:"2026-10-25",site:"t"},{from:"2026-10-26",to:"2026-11-22",site:"p"},
 {from:"2026-11-23",to:"2026-12-18",site:"t"},{from:"2026-12-19",to:"2027-01-04",site:"v"},{from:"2027-01-05",to:"2027-02-21",site:"p"},
 {from:"2027-02-22",to:"2027-04-04",site:"t"},{from:"2027-04-05",to:"2027-04-11",site:"p"},{from:"2027-04-12",to:"2027-04-25",site:"r"},
 {from:"2027-04-26",to:"2027-05-09",site:"p"},{from:"2027-05-10",to:"2027-06-20",site:"t"},{from:"2027-06-21",to:"2027-07-06",site:"p"},
 {from:"2027-07-07",to:"2027-07-11",site:"c"},{from:"2027-07-12",to:"2027-08-29",site:"p"}];
const GYM={
  /* Blessure (entorse) : rien en appui sur le pied blessé */
  IU:[{id:"tirage",name:"Tirage vertical (ou tractions)",sets:4,lo:8,hi:10,unit:"rép",start:40,inc:2.5,tip:"Assis, omoplates serrées"},
      {id:"dch",name:"Développé couché haltères",sets:3,lo:8,hi:10,unit:"rép",start:14,inc:2,tip:"Allongé sur le banc, pieds posés sans forcer"},
      {id:"rowassis",name:"Rowing assis à la poulie",sets:3,lo:10,hi:12,unit:"rép",start:35,inc:2.5,tip:"Pieds calés sans pousser, tire vers le nombril"},
      {id:"devmil",name:"Développé épaules assis (haltères)",sets:3,lo:8,hi:10,unit:"rép",start:10,inc:2,tip:"Assis, dos contre le dossier"},
      {id:"facepull",name:"Face pull (poulie)",sets:3,lo:15,hi:15,unit:"rép",start:10,inc:2,tip:"Assis ou à genoux, coudes hauts"},
      {id:"planchegen",name:"Planche sur les genoux",sets:3,lo:45,hi:60,unit:"s",start:0,inc:0,tip:"Genoux au sol : les pieds ne portent rien"},
      {id:"planchelatg",name:"Planche latérale sur le genou",sets:3,lo:30,hi:45,unit:"s/côté",start:0,inc:0,tip:"Genou au sol, hanche haute"},
      {id:"deadbug",name:"Dead bug",sets:3,lo:10,hi:10,unit:"rép/côté",start:0,inc:0,tip:"Lombaires collées au sol"}],
  IJ:[{id:"legext",name:"Leg extension (machine)",sets:3,lo:12,hi:15,unit:"rép",start:25,inc:2.5,tip:"Le boudin sur le tibia, au-dessus de la cheville"},
      {id:"legcurl",name:"Leg curl assis ou allongé",sets:3,lo:10,hi:12,unit:"rép",start:25,inc:2.5,tip:"Boudin au-dessus du talon, sans douleur"},
      {id:"abduct",name:"Abduction de hanche (machine)",sets:3,lo:15,hi:15,unit:"rép",start:30,inc:5,tip:"Assis, ouvre les genoux"},
      {id:"adduct",name:"Adduction de hanche (machine)",sets:3,lo:15,hi:15,unit:"rép",start:30,inc:5,tip:"Assis, serre les genoux"},
      {id:"pontsol",name:"Pont fessier au sol",sets:3,lo:12,hi:15,unit:"rép",start:0,inc:0,tip:"Talons posés, appui léger ; si ça tire, appuie sur le pied sain"},
      {id:"kickback",name:"Kickback fessier à la poulie (jambe blessée)",sets:3,lo:12,hi:12,unit:"rép/jambe",start:5,inc:2.5,tip:"Debout sur le pied SAIN, sangle au-dessus du genou"},
      {id:"presse1",name:"Presse à une jambe · jambe saine",sets:3,lo:10,hi:12,unit:"rép",start:40,inc:5,tip:"Entraîner la jambe saine entretient aussi un peu l'autre"},
      {id:"relevejb",name:"Relevé de jambes allongé",sets:3,lo:12,hi:15,unit:"rép",start:0,inc:0,tip:"Lombaires au sol, descente lente"}],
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
/* À Tarbes (soirs de cours) : 1 h 15 au plus en semaine */
function weekDurs(h,site){const D={q:h<7?60:h<10?75:90,wed:h<9?60:75,thu:h<7?60:h<10?75:90};if(site==="t"){D.q=Math.min(D.q,75);D.thu=Math.min(D.thu,75)}return D}
/* Jours fériés : salles fermées */
const HOLI=["2026-12-25","2027-01-01"];
/* Cible glucides des sorties longues, selon le bloc */
function fuelFor(mon){return mon<"2027-01-05"?"30-40":mon<"2027-02-22"?"40-50":mon<"2027-04-05"?"50-60":mon<"2027-04-26"?"60-70":"70-80"}
function baseSession(w,dow,site,opt){
  const [n,mon,phase,h,dp,tue,sat,sun]=w;opt=opt||{};
  /* Jours imposés (w[9]) : « TYPE:Titre|durée|texte » (séjour à La Réunion, voyage, stage…) */
  if(w[9]&&w[9][dow]){const sp=w[9][dow],i=sp.indexOf(":"),T=sp.slice(0,i);const [title,dur,txt]=sp.slice(i+1).split("|");
    const kind=(T==="REST"||T==="TRAVEL")?"rest":"easy";
    const x=S(kind,title,kind==="rest"?"—":dur,txt||title,"",title+(kind==="rest"?"":" · "+dur));
    x.daySpec=T;if(T==="RANDO")x.sport0="rando";if(T==="TRAIL")x.sport0="trail";
    const m=(txt||"").match(/~(\d[\d ]*) m D\+/);if(m)x.dplusTarget=+m[1].replace(/ /g,"");
    return x}
  const taper=/Affûtage/.test(phase);
  const light=/Allégée|Récup|Course|Reprise/.test(phase);
  const P=site==="p";const V=site==="v"||site==="c";const D=weekDurs(h,site);const winter=mon<WINTER_END;
  const satRace=sat.startsWith("RACE:");
  const school=site==="t"&&h>3;const rev=dayIso(mon,dow)>=REV_START&&dayIso(mon,dow)<=REV_END;
  if(dow===0) return S("rest","Repos","—","Repos. Option : 15 min de mobilité chevilles et hanches.");
  if(dow===1){
    if(tue.startsWith("EASY:")) {const d=durOf(tue.slice(5));return S("easy",/^Marche/.test(tue.slice(5))?"Marche ou vélo léger":"Footing facile",d==="—"?"1 h":d,tue.slice(5)+".")}
    const big=P&&!light&&!taper&&w[8];const qq=big?w[8]:tue;
    const dq=light?60:D.q+(big?15:0);
    return S("hard",big?"Grosse séance de qualité":"Séance de qualité",hm(dq),"Échauffement 20 min Z1-Z2, puis "+qq+", retour au calme 10-15 min"+(dq>60?" (complète en Z2 jusqu'à "+hm(dq)+")":"")+".","Terrain : "+(P?"sur le plat ou sur ta plus longue côte de Périgueux.":V?"sur les côtes autour de chez toi.":"en montée si la séance le dit, sinon sur le plat.")+" Plan B : jambes lourdes → 1 h Z2.","Qualité · "+qq);
  }
  if(dow===2){
    if(h<=3) return S("rest","Repos","—","Repos ou marche.");
    /* salle A (jambes) toute l'année ; à partir de mars, une semaine sur deux full body coureur */
    const t=winter||n%2===0||mon==="2027-04-05"?"A":"C"; /* avant La Réunion : salle A (excentrique) */
    if(school&&!light&&!taper&&mon>="2027-05-10"&&h>=9&&(opt.morningRun!=null?opt.morningRun:OPT.morningRun)!==false){const g=S("gym","Footing + Salle "+t+" · "+GYM_NAMES[t],"1 h 45",
      "Footing 45 min Z1-Z2 le matin avant les cours, puis "+GYM_NAMES[t].toLowerCase()+" le soir (ou l'inverse si tu finis tôt).","","Footing 45 min + Salle "+t);
      g.gymType=t;g.withRun=true;g.morning=true;return g}
    if(school&&!light){const g=S("gym","Salle "+t+" · "+GYM_NAMES[t]+(taper?" (allégée)":""),"1 h","15 min de footing pour t'échauffer, puis "+GYM_NAMES[t].toLowerCase()+(taper?" à 60 % de la charge":"")+"."+(rev?" Révisions : pas de footing en plus ce soir.":""),"","Salle "+t);g.gymType=t;return g}
    if(light){const g=S("gym","Salle "+t+" · "+GYM_NAMES[t]+" (allégée)","45 min",(t==="A"?"Jambes à 60 % de la charge.":"Full body allégé.")+" Pas de footing : semaine allégée.","","Salle "+t+" allégée");g.gymType=t;return g}
    const tapis=P&&/Durée/.test(phase);
    const g=S("gym","Footing + Salle "+t+" · "+GYM_NAMES[t]+(taper?" (allégée)":""),hm(D.wed+(taper?35:45)),"Footing "+hm(D.wed)+" en Z2 (le matin, ou juste avant la salle), puis "+GYM_NAMES[t].toLowerCase()+(taper?" à 60 % de la charge":"")+"."+(tapis?" Puis 20 min de marche rapide sur tapis à 15 %, 5,5-6 km/h (~250 m D+).":P?" Option : finis par 10 min de tapis incliné à 12-15 %.":"")+(V?" Puis 10 min de proprio et chevilles (routine C).":""),"","Footing "+hm(D.wed)+" + Salle "+t);g.gymType=t;g.withRun=true;if(V)g.forceHome=true;return g;
  }
  if(dow===3){
    if(h<=3) return S("easy","Footing libre","40 min","Au ressenti, Z1-Z2.");
    const d=light?60:D.thu;
    const heat=taper&&mon>="2027-06-21";
    return S("easy","Footing Z2",hm(d),"Z2, aisance respiratoire, "+hm(d)+". "+(P?"Parcours vallonné, avec 6-8 lignes droites de 20 s à la fin.":"Parcours vallonné : marche dans les montées qui te font sortir de Z2.")+(heat?" Chaleur : cours aux heures chaudes (ou habillé plus chaud), 500-700 mg de sodium par heure.":""),"","Footing Z2 · "+hm(d));
  }
  if(dow===4){
    if(satRace) return S("easy","Veille de course","40 min","40 min Z1 + 4 lignes droites de 20 s. Prépare ton sac et ta nutrition.","","Veille de course · 40 min Z1");
    if(V) return S("rest","Repos + proprio","—","Repos. 10 min de proprioception et chevilles (routine C).");
    const holi=HOLI.includes(dayIso(mon,dow));
    if(school&&rev&&!light) return S("rest","Repos","—","Révisions et DS : pas de salle ce vendredi, garde la soirée pour réviser et dormir.");
    /* Semaines en entreprise à Périgueux : soirées plus libres, une 6e sortie le vendredi pour charger ces semaines */
    if(P&&!light&&!taper&&h>3){const df=h<8?45:60;
      /* S10 (sortie des révisions) : pas de 6e sortie, on reprend progressivement le volume. Jour férié : salle fermée → version maison */
      if(winter&&n===10){const k=BASE.filter(x=>x[0]<n&&x[1]<WINTER_END&&!/Allégée|Récup|Affûtage|Course|Reprise/.test(x[2])&&x[3]>3).length;const t=["C","D","E","B"][k%4];
        const g=S("gym","Salle · "+GYM_NAMES[t],"45 min",GYM_NAMES[t]+", puis 10 min de mobilité. Pas de footing : on reprend progressivement le volume."+(holi?" Jour férié : salle fermée, version maison.":""),"","Salle · "+GYM_NAMES[t]);g.gymType=t;if(holi)g.forceHome=true;return g}
      /* jour férié : salles fermées → footing seul */
      if(holi)return S("easy","Footing Z2",hm(df),"Z2, "+hm(df)+". Jour férié : salle fermée, pas de renfo aujourd'hui.","","Footing Z2 · "+hm(df));
      if(winter){const k=BASE.filter(x=>x[0]<n&&x[1]<WINTER_END&&!/Allégée|Récup|Affûtage|Course|Reprise/.test(x[2])&&x[3]>3).length;const t=["C","D","E","B"][k%4];
        const g=S("gym","Footing + Salle · "+GYM_NAMES[t],hm(df+45),"Footing "+hm(df)+" en Z2, puis "+GYM_NAMES[t].toLowerCase()+".","","Footing "+hm(df)+" + Salle");g.gymType=t;g.withRun=true;return g}
      return S("easy","Footing Z2",hm(df),"Z2, "+hm(df)+", la veille de la sortie longue : toujours facile.","Plan B : jambes lourdes → saute-le, la sortie longue passe avant.","Footing Z2 · "+hm(df))}
    /* Tarbes, de mars à juin : 5e sortie le vendredi (45 min Z1 ou marche rapide avec bâtons) */
    if(site==="t"&&!winter&&!light&&!taper&&h>3) return S("easy","Footing Z1","45 min","45 min Z1, ou 40 min de marche rapide en côte avec bâtons.","","Footing Z1 · 45 min");
    if(holi&&winter&&!light&&!taper&&h>3) return S("rest","Repos","—","Jour férié : salle fermée. Repos, ou 30 min de mobilité à la maison.");
    if(light||taper||h<=3||!winter) return S("rest","Repos","—",winter?"Repos (semaine allégée : une seule séance de salle).":"Repos : à partir de mars, une seule séance de salle par semaine pour laisser la place au volume de course.");
    /* rotation sur les vendredis réellement travaillés de l'hiver */
    const k=BASE.filter(x=>x[0]<n&&x[1]<WINTER_END&&!/Allégée|Récup|Affûtage|Course|Reprise/.test(x[2])&&x[3]>3).length;
    const t=["C","D","E","B"][k%4];
    const g=S("gym","Salle · "+GYM_NAMES[t],t==="C"?"50 min":"45 min",GYM_NAMES[t]+", puis 10 min de mobilité.","","Salle · "+GYM_NAMES[t]);g.gymType=t;return g;
  }
  const val=dow===5?sat:sun;
  if(val.startsWith("RACE:")){const [t,txt]=val.slice(5).split("|");return S("race",t,"Course",txt||t,"La veille : repas riche en glucides. Le lendemain : Z1 ou repos.","COURSE · "+t)}
  if(val==="Repos") return S("rest",dow===6&&satRace?"Lendemain de course":"Repos","—",dow===6&&satRace?"Repos ou 30 min de marche / Z1 très facile.":"Repos.");
  /* D+ réel du lieu (plus de division par deux à Périgueux) ; objectif donné POUR LA SORTIE (45 % du D+ de la semaine) */
  const dSL=String(Math.round(dp*((P||V)?0.45:0.6)/100)*100).replace(/\B(?=(\d{3})+(?!\d))/g," ");
  if(dow===5){
    const isSL=val.startsWith("SL");const d=durOf(val);
    const desc=((/Côtes|Spécifique/.test(phase)&&isSL&&pm(d)>=180)?" Termine par 30 à 45 min de descente à allure de course (pas courts, regard 3 m devant).":"")
      +(taper&&mon>="2027-06-21"?" Chaleur : pars en fin de matinée, 500-750 ml d'eau et 500-700 mg de sodium par heure.":"");
    const sl=S("easy",isSL?"Sortie longue":"Sortie",d,val.replace(/^SL /,"Sortie longue de ")+". "+(dp>0&&!/D\+/.test(val)?((P||V)?"Parcours le plus vallonné, avec des côtes répétées : ~"+dSL+" m D+ sur cette sortie.":"En montagne : ~"+dSL+" m D+ sur cette sortie, marche dès que tu sors de Z2."):"")+desc,"",(isSL?"SL · ":"Sortie · ")+val.replace(/^SL /,""));
    if(isSL&&pm(d)>=150)sl.fuel=fuelFor(mon);
    return sl;
  }
  const enchain=/enchaînement/.test(val);
  return S("easy",enchain?"Sortie Z2 (enchaînement)":"Sortie Z2",durOf(val),val.replace(/ \(enchaînement\)/,"")+"."+(enchain?" sur les jambes de la sortie longue de la veille : c'est le cœur de la prépa ultra.":"")+((P||V)?" Parcours vallonné.":" En montagne si possible."),"","Sortie Z2 · "+val.replace(/ \(enchaînement\)/,""));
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
  if(r){ s=S("race",r[1],"Course",r[2],r[7]==="ctrl"?"Contrôle : sous 170 bpm, finis en réserve.":"La veille : repas riche en glucides. Le lendemain : Z1 ou repos.","COURSE · "+r[1]); s.raceDate=r[0]; s.role=r[7]||null; }
  const k=iso(date);
  /* Cas particuliers du RT100K : voyage vers la Corse, veille d'une course qui part à 2 h du matin */
  if(!s&&k===shiftIso(OBJ_DATE,-3)&&activeRaces(ctx).some(r=>r[0]===OBJ_DATE)) s=S("rest","Voyage vers la Corse","—","Voyage. Marche 20-30 min à l'arrivée, bois régulièrement, dîner normal.");
  if(!s&&k===shiftIso(OBJ_DATE,-2)&&activeRaces(ctx).some(r=>r[0]===OBJ_DATE)) s=S("easy","Reconnaissance","30 min","30 min Z1 sur le début du parcours (départ de Corte, gorges de la Restonica). Repère le départ et la remise des dossards.","","Reconnaissance · 30 min Z1");
  if(!s&&k===shiftIso(OBJ_DATE,-1)&&activeRaces(ctx).some(r=>r[0]===OBJ_DATE)) s=S("easy","Veille du RT100K","20 min","20 min Z1 le matin + 3 lignes droites. Sieste de 14 h à 16 h 30, dîner riche en glucides vers 18 h 30, coucher à 20 h, lever à 0 h 30, petit-déjeuner à 0 h 45.","Départ à 2 h du matin : cette veille, c'est déjà la nuit de course.","Veille du RT100K · 20 min Z1");
  /* Veille et lendemain de course, trouvés à partir des courses (même si la course est codée RACE: dans la semaine) */
  if(!s){
    const nx=raceOn(addDays(date,1),ctx),pv=raceOn(addDays(date,-1),ctx);
    if(nx){const prep=nx[7]==="ctrl";
      s=prep?S("easy","Veille de course","40 min","40 min Z1-Z2 + 4 lignes droites de 20 s. Course de préparation : pas d'objectif de temps.","","Veille de course · 40 min")
            :S("easy","Veille de course","40 min","40 min Z1 + 4 lignes droites de 20 s. Prépare ton sac et ta nutrition.","","Veille de course · 40 min Z1")}
    else if(pv&&dow!==0&&pv[7]!=="ctrl") s=S("rest","Lendemain de course","—","Repos ou 30 min de marche / Z1 très facile.");
  }
  if(!s && dow===1 && !/^EASY:/.test(w[5]||"")){
    const pr=raceOn(addDays(date,-2),ctx)||raceOn(addDays(date,-3),ctx);
    if(pr && pr[3] && pr[1]!=="10 km route") s=S("easy","Footing de récupération","40 min","Après une course longue : 40 min en Z1, marche dans les montées. Pas de qualité.","On reprend la séance de qualité la semaine suivante.","Récup · footing 40 min");
  }
  if(!s) s=baseSession(w,dow,ctx.site,ctx);
  if(s.kind==="easy"&&/^Marche libre/.test(s.text||"")&&s.dur==="—"){s.kind="rest";s.title="Marche libre";}
  if(s.kind==="easy"&&s.dur==="—"){s.title=s.title==="Sortie"?"Marche libre":s.title;s.kind="rest"}
  s.week=w;s.dow=dow;
  describe(s);
  s.run=((s.kind==="easy"||s.kind==="hard"||s.kind==="race") && s.dur!=="—")||!!s.withRun;
  /* sport par défaut pour la saisie de vitesse */
  if(s.sport0) s.sport=s.sport0;
  else if(s.kind==="race") s.sport=/10 km route/.test(s.title)?"route":"trail";
  else if(s.kind==="hard") s.sport="route";
  else if(/Sortie/.test(s.title)) s.sport=ctx.site==="t"?"trail":"route";
  else s.sport="route";
  /* allure de référence (s/km) pour pré-remplir la molette */
  s.refPace=s.sport==="rando"?720:s.kind==="race"?(s.sport==="route"?252:540):s.kind==="hard"?260:(s.sport==="trail"?420:330);
  s.routineLink=s.kind==="race"||/Veille de course/.test(s.title)||/Affûtage|Course/.test(w[2])||!!raceInWeek(w,ctx);
  return s;
}
function shiftIso(k,n){return iso(addDays(parse(k),n))}
/* Zones cardiaques (Guide) : Z1 < 140, Z2 140-155, Z3 156-170, Z4 171-182, Z5 > 182 */
const ZONES={z1:"< 140 bpm",z2:"140-155 bpm",z3:"156-170 bpm",z4:"171-182 bpm",z5:"> 182 bpm"};
/* Carte séance : titre court, zone en bpm et phrase de but, déduits du type de séance (une table, pas du texte écrit à la main) */
function describe(s){
  const t=s.text||"",T=s.title||"";let head=T,zone="",goal="",cat=s.kind;
  const rep=t.match(/(\d+\s*×\s*\d+(?:[.,]\d+)?\s*(?:min|km|m|s)\b)/);
  if(s.daySpec==="RANDO"){head=T;zone="Effort facile, < 155 bpm";goal="Du temps sur les pieds et du D+, sans casser les jambes.";}
  else if(s.daySpec==="TRAIL"){head=T;zone=ZONES.z2;goal="Courir sur le vrai terrain : racines, roches, marches.";}
  else if(s.daySpec==="TRAVEL"){head=T;goal="Voyager reposé : bois, marche, dors.";}
  else if(s.kind==="race"&&s.role==="ctrl"){head=T.split(/[,(]/)[0].trim();zone="< 170 bpm";goal="Une séance de qualité en course : contrôle, pas chrono.";}
  else if(s.kind==="race"){head=T.split(/[,(]/)[0].replace(/^Restonica Trail by UTMB.*/,"RT100K").replace(/^Hivernal Trail de /,"").trim();zone="Selon ta stratégie";goal="Le jour J : applique ta stratégie, mange et bois tôt."}
  else if(s.kind==="rest"){head=T;goal=/Marche/.test(T)?"Bouger sans fatiguer.":"Le repos fait partie du plan."}
  else if(s.kind==="gym"&&/Mobilité/.test(T)){head=T;zone="";goal="Récupérer : mobilité douce, pas de charge."}
  else if(s.kind==="gym"){head=T.replace(/^Footing \+ /,"Footing + ").replace(/ \(allégée\)$/," (allégée)");
    const g=s.gymType;zone=s.withRun?ZONES.z2+" (footing)":"";
    if(s.home)head=/Footing|Course/.test(T)?"Footing + renfo maison":"Renfo maison";
    goal=g==="A"?"Des cuisses qui encaissent 3 950 m de descente.":g==="B"?"Un tronc solide pour garder la posture en fin de course.":"Un corps solide qui tient 12 h de course."}
  else if(s.kind==="hard"){
    if(/Côte test/.test(t)){head="Côte test";zone="À fond, régulier";goal="Mesurer ta force en montée."}
    else if(/marche rapide/i.test(t)){head="Marche rapide"+(rep?" · "+rep[1]:"");zone="156-175 bpm";goal="Monter vite sans courir, comme au RT100K."}
    else if(/seuil|tempo/i.test(t)){head="Seuil"+(rep?" · "+rep[1]:"");zone=ZONES.z4;goal="Repousser l'allure que tu tiens longtemps."}
    else if(/côte/i.test(t)){head="Côtes"+(rep?" · "+rep[1]:"");zone=ZONES.z4+" dans les côtes, Z1 en descente";goal="Gagner de la force en montée sans casser les jambes."}
    else if(/allure course/i.test(t)){head="Allure course"+(rep?" · "+rep[1]:"");zone=ZONES.z3;goal="Caler l'allure du jour J."}
    else {head="Fractionné"+(rep?" · "+rep[1]:"");zone=ZONES.z4+" et plus";goal="Garder de la vitesse pour courir facile plus vite."}
  } else {
    if(/Veille/.test(T)){zone=ZONES.z1;goal="Arriver frais et prêt."}
    else if(/récup|très facile/i.test(T+" "+t)){zone=ZONES.z1;goal="Faire circuler le sang, rien de plus."}
    else if(/^Marche/.test(T)){zone=ZONES.z1;goal="Bouger sans fatiguer."}
    else if(/Voyage/.test(T)){zone=ZONES.z1;goal="Dérouiller les jambes après le voyage."}
    else if(/Sortie longue/.test(T)&&!/très facile|Z1-Z2 seulement/i.test(t)){zone=/de nuit/.test(t)?ZONES.z2+" · de nuit":ZONES.z2;goal=/nuit|frontale/.test(t)?"Apprendre à courir de nuit, frontale et ventre compris.":"Apprendre à durer : jambes, ventre et tête."}
    else if(/enchaînement/.test(T)){head="Sortie sur jambes fatiguées";zone=ZONES.z2;goal="Courir comme dans la 2e moitié du RT100K."}
    else if(/Z1/.test(T+" "+t.slice(0,12))){zone=ZONES.z1;goal="Du volume en plus, sans fatigue."}
    else {zone=ZONES.z2;goal="Construire l'endurance sans fatigue : lent, c'est voulu."}
  }
  s.head=head;s.zone=zone;s.goal=goal;
  const m=t.match(/~(\d[\d ]*) m D\+ sur cette sortie/);if(!s.daySpec)s.dplusTarget=m?+m[1].replace(/ /g,""):null;
  return s;
}
/* Heures de course PRÉVUES d'une semaine = somme des séances générées (w[3] n'est que le paramètre d'entrée) */
const _wh={};
/* Options de l'utilisateur lues par la génération (ex. footing du matin au pic, réglage dans l'appli) */
const OPT={morningRun:true};
function setOpt(o){Object.assign(OPT,o);for(const k of Object.keys(_wh))delete _wh[k]}
function weekRunMin(w,ctx){const out=[];let m=0;
  for(let i=0;i<7;i++){const d=addDays(parse(w[1]),i);const c=Object.assign({mode:"race",hidden:[],extra:[]},ctx||{});if(!c.site){const b=ENIT_BLOCKS.find(x=>x.from<=iso(d)&&iso(d)<=x.to);c.site=b?b.site:"t"}
    const s=sessionFor(d,c);if(!s)continue;let mm=0;
    if(s.kind==="easy"||s.kind==="hard")mm=pm(s.dur);
    if(s.withRun){const x=String(s.text).match(/Footing (\d+ h(?: \d+)?|\d+ min)/);mm=x?pm(x[1]):0}
    m+=mm}
  return m}
function weekHrs(w){const k=w[1];if(_wh[k]==null)_wh[k]=weekRunMin(w)/60;return _wh[k]}
/* Nombre de séances (hors repos) prévues sur une semaine */
function plannedInWeek(w,ctx){let n=0;for(let i=0;i<7;i++){const s=sessionFor(addDays(parse(w[1]),i),ctx);if(s&&s.kind!=="rest")n++}return n}

return {OPT,setOpt,hm,weekHrs,weekRunMin,ZONES,describe,HOLI,fuelFor,OBJ_DATE,WINTER_END,GYM,HOME,LIGHT_HA,homeLines,GYM_NAMES,gymLines,ENIT_BLOCKS,activeRaces,BASE,EXT,RACES,CHECK,parse,iso,addDays,MONTHS,DAYS,SITE,weeksFor,raceOn,raceInWeek,lookup,range,sessionFor,plannedInWeek};
