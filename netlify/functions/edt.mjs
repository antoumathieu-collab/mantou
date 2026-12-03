/* Emploi du temps ENIT (export iCal HYPERPLANNING) : renvoie, jour par jour, l'heure de début et de fin des cours et les DS.
   Le lien reste sur le téléphone de l'utilisateur : il est envoyé à chaque lecture, jamais stocké ici. */
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const TZ=new Intl.DateTimeFormat("fr-FR",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
function local(v){
  /* 20261214T090000Z (UTC) ou 20261214T100000 (heure locale) ou 20261219 (journée) */
  const m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/.exec(v);if(!m)return null;
  if(!m[4])return{day:`${m[1]}-${m[2]}-${m[3]}`,t:null};
  if(v.endsWith("Z")){const p=Object.fromEntries(TZ.formatToParts(new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5]))).map(x=>[x.type,x.value]));return{day:`${p.year}-${p.month}-${p.day}`,t:`${p.hour}:${p.minute}`}}
  return{day:`${m[1]}-${m[2]}-${m[3]}`,t:`${m[4]}:${m[5]}`};
}
export default async (req)=>{
  if(req.method!=="POST")return json({error:"POST attendu"},405);
  if(!process.env.APP_KEY||req.headers.get("x-app-key")!==process.env.APP_KEY)return json({error:"Clé d'appli incorrecte"},403);
  let body={};try{body=await req.json()}catch{}
  let u;try{u=new URL(String(body.url||"").replace(/^webcal:/i,"https:"))}catch{return json({error:"Lien invalide"},400)}
  if(u.protocol!=="https:")return json({error:"Le lien doit commencer par https://"},400);
  try{
    const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),10000);
    const r=await fetch(u,{signal:ctl.signal,headers:{"user-agent":"Mozilla/5.0",accept:"text/calendar,*/*"}});clearTimeout(to);
    if(!r.ok)return json({error:"HYPERPLANNING a répondu "+r.status},502);
    const txt=(await r.text()).slice(0,3e6);
    if(!/BEGIN:VCALENDAR/.test(txt))return json({error:"Ce lien ne renvoie pas un calendrier iCal"},400);
    const lines=txt.replace(/\r?\n[ \t]/g,"").split(/\r?\n/);
    const days={};let ev=null;const vac=new Set();let until=null;
    for(const l of lines){
      if(l==="BEGIN:VEVENT"){ev={};continue}
      if(l==="END:VEVENT"){if(ev&&ev.s){const s=local(ev.s),e=ev.e?local(ev.e):null;const sum=(ev.sum||"").replace(/\\,/g,",").replace(/\\n/g," ");
          if(!s.t){if(/vacance|férié|ferie|congé/i.test(sum))vac.add(s.day)}
          else{const d=days[s.day]||(days[s.day]={s:s.t,e:(e&&e.t)||s.t,ds:[]});if(s.t<d.s)d.s=s.t;if(e&&e.t&&e.t>d.e)d.e=e.t;
            if(/\bDS\b|examen|partiel|contr[ôo]le/i.test(sum)){const mat=(sum.split(" - ")[1]||sum).trim().slice(0,40);if(!d.ds.includes(mat))d.ds.push(mat)}
            if(!until||s.day>until)until=s.day}}
        ev=null;continue}
      if(!ev)continue;
      const k=l.slice(0,l.indexOf(":")),v=l.slice(l.indexOf(":")+1);
      if(k.startsWith("DTSTART"))ev.s=v;else if(k.startsWith("DTEND"))ev.e=v;else if(k==="SUMMARY")ev.sum=v;
    }
    const from=new Date(Date.now()-14*864e5).toISOString().slice(0,10);
    for(const d of Object.keys(days))if(d<from||vac.has(d))delete days[d];
    return json({days,until,vacances:[...vac].filter(d=>d>=from).sort()});
  }catch(e){return json({error:e.name==="AbortError"?"HYPERPLANNING ne répond pas":e.message},502)}
};
export const config={path:"/api/edt"};
