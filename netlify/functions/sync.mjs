import { getStore } from "@netlify/blobs";
import { answers } from "./lib/core.mjs";
const API = "https://intervals.icu/api/v1";
const RUN = new Set(["Run","TrailRun","VirtualRun"]);
const json = (d, s=200) => new Response(JSON.stringify(d), {status:s, headers:{"content-type":"application/json","cache-control":"no-store"}});
export default async (req) => {
  if (req.method !== "POST") return json({error:"POST attendu"}, 405);
  if (!process.env.APP_KEY || req.headers.get("x-app-key") !== process.env.APP_KEY) return json({error:"Clé d'appli incorrecte"}, 403);
  const key = process.env.INTERVALS_API_KEY;
  if (!key) return json({error:"INTERVALS_API_KEY manquant dans Netlify"}, 500);
  let body = {}; try { body = await req.json(); } catch {}
  const day = s => new Date(s*1000).toISOString().slice(0,10);
  const H = {authorization:"Basic "+Buffer.from("API_KEY:"+key).toString("base64"), "user-agent":"Mozilla/5.0", accept:"application/json"};
  try {
    const r = await fetch(`${API}/athlete/0/activities?oldest=${day(+body.after||0)}&newest=${day(Date.now()/1000+86400)}`, {headers:H});
    if (!r.ok) throw new Error("intervals.icu "+r.status);
    const out = [];
    /* Tours : seulement pour les courses dont l'appli n'a pas encore les tours (haveLaps = celles déjà lues), au plus 60 ;
       en parallèle par 4 et dans un budget de ~6 s. partial:true si tout n'a pas pu être chargé (l'appli relancera). */
    const have = new Set(Array.isArray(body.haveLaps) ? body.haveLaps.map(String) : []);
    const t0 = Date.now(); let partial = false;
    const list = (await r.json()).filter(a => a?.type && (a.distance>0 || (a.moving_time||a.elapsed_time||0)>=60));
    for (const a of list) {
      const st = String(a.start_date_local||"");
      out.push({id:a.id, name:a.name||a.type, type:a.type, date:a.start_date_local, start:st.length>=16?st.slice(11,16):null,
        dist:a.distance, time:a.moving_time||a.elapsed_time, elapsed:a.elapsed_time||null, dplus:a.total_elevation_gain||0,
        hr:a.average_heartrate||null, hrMax:a.max_heartrate||null, load:a.icu_training_load??null, laps:null,
        /* temps par zone cardiaque (secondes par zone) et bornes des zones (bpm), si intervals.icu les fournit */
        hrZoneTimes:Array.isArray(a.icu_hr_zone_times)?a.icu_hr_zone_times.map(x=>Math.round(+x||0)):null,
        hrZones:Array.isArray(a.icu_hr_zones)?a.icu_hr_zones.map(x=>+x||0):null});
    }
    const want = out.filter(o => RUN.has(o.type) && o.time>=900 && !have.has(String(o.id)))
      .sort((x,y) => String(y.date).localeCompare(String(x.date))).slice(0, 60);
    for (let i=0; i<want.length; i+=4) {
      if (Date.now()-t0 > 6000) { partial = true; break; }
      await Promise.all(want.slice(i,i+4).map(async o => {
        try {
          const d = await fetch(`${API}/activity/${o.id}?intervals=true`, {headers:H});
          if (d.ok) o.laps = ((await d.json()).icu_intervals||[]).map(l => ({dist:l.distance, time:l.moving_time||l.elapsed_time, hr:l.average_heartrate||null, work:l.type==="WORK"}));
        } catch {}
      }));
    }
    /* Données de forme (VFC, FC repos, sommeil, poids, charge) : 60 jours minimum pour les moyennes de référence */
    let wellness = [];
    try {
      const wOld = day(Math.min(+body.after||0, Date.now()/1000-60*86400));
      const w = await fetch(`${API}/athlete/0/wellness?oldest=${wOld}&newest=${day(Date.now()/1000+86400)}`, {headers:H});
      if (w.ok) wellness = (await w.json()).map(x => ({date:x.id, hrv:x.hrv??null, rhr:x.restingHR??null,
        sleepSecs:x.sleepSecs??(x.sleepTime!=null?(x.sleepTime>24?x.sleepTime:x.sleepTime*3600):null), sleepScore:x.sleepScore??null,
        weight:x.weight??null, ctl:x.ctl??null, atl:x.atl??null}));
    } catch {}
    /* Réponses du questionnaire de forme (appli ou widget) */
    let ans = {};
    try { ans = await answers(getStore("prepa"), day(Math.min(+body.after||0, Date.now()/1000-60*86400))); } catch {}
    return json({activities:out, wellness, answers:ans, partial});
  } catch (e) { return json({error:e.message}, 502); }
};
export const config = { path: "/api/sync" };
