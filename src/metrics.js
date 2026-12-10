/* ---------- Indicateurs de Progrès (repris de refonte/scripts/metrics.js, fonctions pures) ----------
   Allure à 150 bpm (pente fixe + correction terrain, tours de 1 km si dispo), part des footings faciles, régularité,
   sortie longue vs palier, D+, indice « écart au plan » RT100K, phrases d'interprétation. */
const METRICS=(function(){
const DAY = 864e5;
const toD = s => new Date(s + "T00:00:00Z");
const iso = d => d.toISOString().slice(0, 10);
const shift = (s, n) => iso(new Date(toD(s).getTime() + n * DAY));
const mondayOf = s => { const d = toD(s); return shift(s, -((d.getUTCDay() + 6) % 7)); };
const median = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? (n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2) : null; };
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fmtPace = s => s == null ? "—" : Math.floor(s / 60) + "'" + String(Math.round(s % 60)).padStart(2, "0");
const fmtH = sec => { const m = Math.round(sec / 60); return Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0"); };

/* ---------- Constantes (à mettre dans Réglages quand FC max / LTHR seront connues) ---------- */
const CFG = {
  hrEasy: 155,          // plafond « facile » (≈ 0,83 × LTHR estimée 187 ; charge ≈ 55/h dans intervals.icu)
  hrRef: 150,           // FC de référence pour l'allure d'endurance
  slope: 0.020,         // m/s gagnés par bpm (ajusté sur ses footings : 0,019-0,025 ; 0,020 ≈ méthode proportionnelle)
  dpCoef: 0.02,         // m/s rendus par m de D+ par km (correction terrain douce ; ≈ +6 s/km pour 10 m/km)
  maxDpKm: 10,          // au-delà : sortie vallonnée, exclue de l'allure d'endurance
  aeroWindow: 6,        // médiane des 6 derniers footings valides
  ctlDays: 42, atlDays: 7,
};

/* ---------- 1. Nettoyage ---------- */
const isRun = v => v && (v.sport === "route" || v.sport === "trail");
/* Tours automatiques de 1 km (footing) vs vraies répétitions : une vraie séance a des tours
   nettement plus rapides que les autres (≥ 12 % plus rapides que la médiane) OU un repKey saisi. */
function lapProfile(reps) {
  if (!Array.isArray(reps) || reps.length < 3) return null;
  const P = reps.filter(x => x.d > 150 && x.t > 0).map(x => x.t / x.d * 1000);
  const med = median(P), fast = P.filter(p => p <= med * 0.88).length;
  const autoKm = reps.filter(x => Math.abs(x.d - 1000) < 15).length >= Math.max(3, reps.length - 2);
  return { med, fast, autoKm };
}
function isRealIntervals(v) {
  if (!v) return false;
  if (v.repKey) return true;
  const p = lapProfile(v.reps);
  if (!p) return /répétitions/.test(v.paceHow || "");
  return p.fast >= 3;                     // ≥ 3 tours vraiment rapides = fractionné
}
const isRace = (k, v) => /^Course\b|COURSE/.test(v.title || "") || !!v.race || !!(typeof GOALS_DATES !== "undefined" && GOALS_DATES.includes(k.slice(0, 10)));
let GOALS_DATES = [];

/* Renvoie la liste des sorties de course dédoublonnées, triées. */
function cleanRuns(logs) {
  const all = Object.entries(logs).filter(([k, v]) => v && v.done && isRun(v))
    .map(([k, v]) => ({ k, d: k.slice(0, 10), v, sec: v.time || (v.pace && v.dist ? v.pace * v.dist : 0), km: v.dist || 0, dp: v.dplus || 0, hr: v.hr || null, watch: !!v.garmin }));
  const watch = all.filter(r => r.watch);
  const dropped = [];
  const keep = all.filter(r => {
    if (!r.sec) { dropped.push([r.k, "vide"]); return false; }
    if (r.watch) return true;
    const twin = watch.find(w => Math.abs(w.km - r.km) <= 0.03 * r.km && Math.abs(toD(w.d) - toD(r.d)) <= 7 * DAY);
    if (twin) { dropped.push([r.k, "doublon de " + twin.k]); return false; }
    return true;
  });
  keep.forEach(r => { r.intervals = isRealIntervals(r.v); r.race = isRace(r.k, r.v); r.kind = r.race ? "race" : r.intervals ? "int" : "easy"; });
  keep.sort((a, b) => a.k < b.k ? -1 : 1);
  keep.dropped = dropped;
  return keep;
}

/* ---------- 2. Charge, forme, fatigue (Banister, comme intervals.icu) ---------- */
function estLoad(v) {                     // si la montre n'a pas donné de charge
  const min = (v.time || (v.pace && v.dist ? v.pace * v.dist : 0)) / 60 || 45;
  const IF = isRun(v) ? 0.72 : 0.6;
  return Math.round(min / 60 * IF * IF * 100);
}
function dailyLoads(logs, dropped = []) {
  const skip = new Set(dropped.map(x => x[0])), L = {};
  for (const [k, v] of Object.entries(logs)) {
    if (!v || !v.done || skip.has(k)) continue;
    if (isRun(v) && !v.time && !(v.pace && v.dist)) continue;
    const l = v.load > 0 ? v.load : estLoad(v);
    L[k.slice(0, 10)] = (L[k.slice(0, 10)] || 0) + l;
  }
  return L;
}
/* PMC : CTL 42 j (forme), ATL 7 j (fatigue), TSB = CTL − ATL de la veille (fraîcheur). seed = {ctl, atl} au jour avant `from`. */
function pmc(loads, from, to, seed) {
  const kC = 1 - Math.exp(-1 / CFG.ctlDays), kA = 1 - Math.exp(-1 / CFG.atlDays);
  let ctl = seed ? seed.ctl : 0, atl = seed ? seed.atl : 0; const out = [];
  for (let d = from; d <= to; d = shift(d, 1)) {
    const L = loads[d] || 0, tsb = ctl - atl;
    ctl += (L - ctl) * kC; atl += (L - atl) * kA;
    out.push({ d, load: L, ctl, atl, tsb });
  }
  return out;
}
function seedFrom(loads, from) { let s = 0; for (let i = 0; i < 28; i++) s += loads[shift(from, i)] || 0; return { ctl: s / 28, atl: s / 28 }; }

/* ---------- 3. Semaines ---------- */
function weeks(runs, from, to, plan = []) {
  const out = [];
  for (let m = mondayOf(from); m <= to; m = shift(m, 7)) {
    const R = runs.filter(r => r.d >= m && r.d <= shift(m, 6));
    const p = plan.find(w => w.mon === m);
    out.push({
      mon: m, sec: R.reduce((a, r) => a + r.sec, 0), km: R.reduce((a, r) => a + r.km, 0), dp: R.reduce((a, r) => a + r.dp, 0),
      sorties: new Set(R.filter(r => r.sec >= 1200).map(r => r.d)).size,
      longSec: R.reduce((a, r) => Math.max(a, r.sec), 0),
      planH: p ? p.h : null, planDp: p ? p.dplus : null, complete: shift(m, 6) < to
    });
  }
  return out;
}

/* ---------- 4. Intensité ---------- */
/* Part du temps de footing « facile ». Méthode A (dès que la sync fournit icu_hr_zone_times) :
   somme des secondes en Z1-Z2 / total. Méthode B (aujourd'hui, approximative) : séances entières classées
   par FC moyenne ≤ hrEasy. B surestime la part facile d'une séance mixte et sous-estime celle d'une sortie
   montagne à FC moyenne haute : à remplacer par A. */
/* Secondes sous un seuil de FC à partir du temps par zone (bornes = FC haute de chaque zone ; la zone à cheval est répartie au prorata) */
function secBelow(hrZ, thr) {
  if (!hrZ || !Array.isArray(hrZ.t)) return null;
  const T = hrZ.t, B = Array.isArray(hrZ.b) && hrZ.b.length ? hrZ.b : [140, 155, 170, 182, 999];
  let s = 0, lo = 0;
  for (let i = 0; i < T.length; i++) { const hi = B[i] != null ? B[i] : 999; if (hi <= thr) s += T[i]; else if (lo < thr) s += T[i] * (thr - lo) / Math.max(1, hi - lo); lo = hi; }
  return s;
}
/* Part du temps « facile » : temps en zone pour les sorties qui l'ont, sinon FC moyenne de la sortie (repli) */
function easyOf(R, thr = CFG.hrEasy) {
  let T = 0, z = 0, zones = 0;
  R.forEach(r => { const b = r.v && r.v.hrZ ? secBelow(r.v.hrZ, thr) : null; const tot = r.v && r.v.hrZ ? r.v.hrZ.t.reduce((a, x) => a + x, 0) : 0;
    if (b != null && tot > 0) { T += r.sec; z += r.sec * b / tot; zones++; } else if (r.hr) { T += r.sec; if (r.hr <= thr) z += r.sec; } });
  return { share: T ? z / T : null, zones, n: R.length };
}
function easyShare(runs, day, days = 28, thr = CFG.hrEasy) {
  const R = runs.filter(r => r.kind === "easy" && r.d > shift(day, -days) && r.d <= day && r.sec >= 600 && (r.hr || (r.v && r.v.hrZ)));
  const e = easyOf(R, thr); if (e.share == null) return null;
  return { share: e.share, method: e.zones ? (e.zones === R.length ? "zones" : "zones+fc") : "fc-moyenne", n: R.length };
}
/* Charge par heure sur les footings : 100 × IF². Facile ≈ 45-58 /h ; 70+ = footing en tempo. */
function loadPerHour(runs, day, days = 28) {
  const R = runs.filter(r => r.kind === "easy" && r.v.load > 0 && r.sec >= 1200 && r.d > shift(day, -days) && r.d <= day);
  const s = R.reduce((a, r) => a + r.sec, 0); return s ? R.reduce((a, r) => a + r.v.load, 0) / (s / 3600) : null;
}

/* ---------- 5. Allure d'endurance à 150 bpm ---------- */
/* Par footing : vitesse ramenée à 150 bpm avec une pente fixe (pas un rapport) puis corrigée du terrain.
   v150 = v + slope × (150 − FC) + dpCoef × D+/km ; allure150 = 1000 / v150.
   Filtres : ≥ 30 min, FC 130-178, D+ ≤ 10 m/km, ni fractionné réel ni course. */
function aeroOfRun(r, cfg = CFG) {
  const v = r.v; if (!v.time || !v.dist || !v.hr) return null;
  if (v.time < 1800 || v.hr < 130 || v.hr > 178 || r.kind !== "easy") return null;
  const dpkm = (v.dplus || 0) / v.dist; if (dpkm > cfg.maxDpKm) return null;
  const pace = v.time / v.dist; if (pace < 200 || pace > 450) return null;
  const v150 = 1000 / pace + cfg.slope * (cfg.hrRef - v.hr) + cfg.dpCoef * dpkm;
  return { d: r.d, k: r.k, a: 1000 / v150, pace, hr: v.hr, dpkm, src: "séance" };
}
/* Mieux : les tours de 1 km d'un footing pris entre 140 et 160 bpm (hors 1er tour = mise en route). */
function aeroOfLaps(r, cfg = CFG) {
  const laps = Array.isArray(r.v.laps) ? r.v.laps : r.v.reps;
  if (r.kind !== "easy" || !Array.isArray(laps)) return null;
  const L = laps.slice(1).filter(x => x.d >= 800 && x.hr >= 140 && x.hr <= 160 && x.t / x.d * 1000 < 450);
  if (L.length < 3 || (r.v.dplus || 0) / (r.v.dist || 1) > cfg.maxDpKm) return null;
  const a = median(L.map(x => 1000 / (x.d / x.t + cfg.slope * (cfg.hrRef - x.hr))));
  return { d: r.d, k: r.k, a, pace: r.sec / r.km, hr: r.hr, dpkm: (r.v.dplus || 0) / r.km, src: "tours", n: L.length };
}
function aeroSeries(runs, cfg = CFG) {
  return runs.map(r => aeroOfLaps(r, cfg) || aeroOfRun(r, cfg)).filter(Boolean);
}
/* Valeur affichée : médiane des N derniers points ≤ day + intervalle d'incertitude (± 1,25 × MAD / √n). */
function aeroAt(series, day, n = CFG.aeroWindow) {
  const P = series.filter(p => p.d <= day).slice(-n); if (P.length < 3) return null;
  const m = median(P.map(p => p.a)), mad = median(P.map(p => Math.abs(p.a - m)));
  return { value: m, pm: 1.25 * 1.4826 * mad / Math.sqrt(P.length), n: P.length, from: P[0].d };
}

/* ---------- 6. Sortie longue, dénivelé, régularité ---------- */
const longest = (runs, day, days) => runs.filter(r => r.d <= day && (!days || r.d > shift(day, -days))).reduce((a, r) => r.sec > (a ? a.sec : 0) ? r : a, null);
function dplus4w(W) { const C = W.filter(w => w.complete).slice(-4); return { real: mean(C.map(w => w.dp)), plan: C.every(w => w.planDp != null) ? mean(C.map(w => w.planDp)) : null }; }
/* Semaine « tenue » : ≥ 3 sorties de 20 min ET (si plan) ≥ 80 % des heures prévues. Série = semaines tenues consécutives. */
function regularity(W) {
  const C = W.filter(w => w.complete);
  const held = C.map(w => w.sorties >= 3 && (w.planH == null || w.sec / 3600 >= 0.8 * w.planH));
  let streak = 0; for (let i = held.length - 1; i >= 0 && held[i]; i--) streak++;
  const last8 = C.slice(-8).map(w => w.sec / 3600), m = mean(last8);
  const cv = last8.length > 2 ? Math.sqrt(mean(last8.map(x => (x - m) ** 2))) / m : null;
  return { streak, held4: held.slice(-4).filter(Boolean).length, cv8: cv, hours4: mean(C.slice(-4).map(w => w.sec / 3600)), plan4: mean(C.slice(-4).map(w => w.planH || 0)) };
}

/* ---------- 7. Plan attendu à une date ---------- */
/* Palier de sortie longue attendu = plus longue SL prévue dans les 3 semaines de plan précédentes. */
function planLongMin(plan, day) {
  const p = plan.filter(w => w.mon <= day && w.mon > shift(day, -21));
  const mins = p.map(w => { const m = String(w.sl || "").match(/SL (\d+) h(?: (\d+))?/); return m ? (+m[1]) * 60 + (+m[2] || 0) : 0; });
  return Math.max(0, ...mins) || null;
}
/* CTL prévue : charge planifiée = heures × charge/h cible (55 = footings vraiment faciles + 1 qualité). */
function planCtl(plan, from, to, seed, perHour = 55) {
  const L = {}; plan.forEach(w => { for (let i = 0; i < 7; i++) L[shift(w.mon, i)] = w.h * perHour / 7; });
  return pmc(L, from, to, seed);
}

/* ---------- 8. Indice de trajectoire RT100K ---------- */
/* Ce n'est PAS une prédiction de chrono : c'est « où tu en es par rapport à où le plan voulait que tu sois ».
   4 piliers, chacun = réel / attendu borné à [0 ; 1], moyenne pondérée → 0-100. */
function trajectoryIndex({ ctl, ctlPlan, longMin, longPlanMin, dp4, dp4Plan, held4 }) {
  const pillars = [
    { id: "forme", label: "Forme", w: 0.3, r: ctlPlan ? clamp(ctl / ctlPlan, 0, 1) : null },
    { id: "long", label: "Sortie longue", w: 0.3, r: longPlanMin ? clamp(longMin / longPlanMin, 0, 1) : null },
    { id: "dplus", label: "Dénivelé", w: 0.2, r: dp4Plan ? clamp(dp4 / dp4Plan, 0, 1) : null },
    { id: "regul", label: "Régularité", w: 0.2, r: held4 / 4 },
  ].filter(p => p.r != null);
  const W = pillars.reduce((a, p) => a + p.w, 0);
  const score = Math.round(pillars.reduce((a, p) => a + p.w * p.r, 0) / W * 100);
  const weakest = [...pillars].sort((a, b) => a.r - b.r)[0];
  return { score, pillars, weakest };
}

/* ---------- 9. Phrases d'interprétation (règles) ---------- */
function sentences(M) {
  const S = [];
  const a = M.aero, a4 = M.aero4wAgo;
  if (a && a4) {
    const dlt = a.value - a4.value, noise = Math.max(8, a.pm + a4.pm);
    if (dlt <= -noise) S.push({ id: "aero", tone: "good", text: `Ton endurance progresse : ${Math.round(-dlt)} s/km plus vite à 150 bpm en 4 semaines.` });
    else if (dlt >= noise) S.push({ id: "aero", tone: "warn", text: `Allure à 150 bpm en recul de ${Math.round(dlt)} s/km : fatigue, chaleur ou manque de sommeil ? Une semaine plus calme aide souvent.` });
    else S.push({ id: "aero", tone: "neutral", text: `Allure à 150 bpm stable (${fmtPace(a.value)}/km). Normal : elle bouge par paliers de 4 à 8 semaines.` });
  }
  if (M.easy) {
    const p = Math.round(M.easy.share * 100);
    if (p < 60) S.push({ id: "easy", tone: "warn", text: `Seulement ${p} % de tes footings sous ${CFG.hrEasy} bpm (objectif 80 %). Ralentis jusqu'à pouvoir parler : c'est là que se construit le RT100K.` });
    else if (p < 80) S.push({ id: "easy", tone: "neutral", text: `${p} % de tes footings sous ${CFG.hrEasy} bpm : encore un effort pour atteindre 80 %.` });
    else S.push({ id: "easy", tone: "good", text: `${p} % de tes footings vraiment faciles : parfait.` });
  }
  if (M.ramp != null) {
    if (M.ramp > 7) S.push({ id: "ramp", tone: "warn", text: `Ta forme monte vite (+${Math.round(M.ramp)} en 7 jours) : garde la semaine prochaine au même niveau.` });
    else if (M.ramp < -5 && !M.taper) S.push({ id: "ramp", tone: "neutral", text: `Forme en baisse (${Math.round(M.ramp)} en 7 jours) : normal en semaine allégée, sinon reprends la régularité.` });
  }
  if (M.tsb != null && M.tsb < -25) S.push({ id: "tsb", tone: "warn", text: "Fatigue élevée : priorité au sommeil, footings très lents cette semaine." });
  if (M.long && M.longPlan) {
    const gap = M.longPlan - M.long;
    if (gap > 20) S.push({ id: "long", tone: "warn", text: `Sortie longue : ${fmtH(M.long * 60)} sur 21 jours, le plan vise ${fmtH(M.longPlan * 60)}. C'est elle qui compte le plus pour Corte.` });
    else if (gap > 0) S.push({ id: "long", tone: "neutral", text: `Sortie longue à ${gap} min du palier (${fmtH(M.long * 60)} sur ${fmtH(M.longPlan * 60)}). Ajoute-les dimanche.` });
    else S.push({ id: "long", tone: "good", text: `Sortie longue au palier (${fmtH(M.long * 60)}). Prochain : +15 min.` });
  }
  if (M.dp4 && M.dp4.plan && M.dp4.real < 0.7 * M.dp4.plan) S.push({ id: "dp", tone: "warn", text: `${Math.round(M.dp4.real)} m de D+ par semaine (plan ${Math.round(M.dp4.plan)} m). Le RT100K, c'est 57 m par km : ajoute une côte par sortie.` });
  if (M.reg) {
    if (M.reg.streak >= 3) S.push({ id: "reg", tone: "good", text: `${M.reg.streak} semaines tenues d'affilée. La régularité bat l'intensité.` });
    if (M.reg.cv8 > 0.35) S.push({ id: "yoyo", tone: "warn", text: "Volume en yo-yo d'une semaine à l'autre : vise des semaines qui ne varient pas de plus de 20 %." });
  }
  return S;
}

/* ---------- 10. Tout calculer pour une date ---------- */
function computeAll(logs, plan, day) {
  const runs = cleanRuns(logs);
  const loads = dailyLoads(logs, runs.dropped);
  const start = "2026-09-01";
  const P = pmc(loads, start, day, seedFrom(loads, start));
  const today = P.at(-1) || {ctl:0,atl:0,tsb:0}, wk = P.at(-8) || P[0] || today;
  const pSeed = P.find(x => x.d === shift("2026-11-16", -1));
  const PP = planCtl(plan, "2026-11-16", day, pSeed && { ctl: pSeed.ctl, atl: pSeed.atl });
  const W = weeks(runs, start, day, plan);
  const AS = aeroSeries(runs);
  const lg = longest(runs, day, 21);
  const M = {
    day, runs: runs.length, dropped: runs.dropped,
    ctl: today.ctl, atl: today.atl, tsb: today.tsb, ramp: today.ctl - wk.ctl, ctlPlan: PP.at(-1).ctl,
    easy: easyShare(runs, day), loadPerHourEasy: loadPerHour(runs, day),
    aero: aeroAt(AS, day), aero4wAgo: aeroAt(AS, shift(day, -28)), aeroFirst: median(AS.slice(0, 4).map(p => p.a)), aeroPoints: AS,
    long: lg ? Math.round(lg.sec / 60) : 0, longRun: lg && { d: lg.d, km: lg.km, dp: lg.dp }, longPlan: planLongMin(plan, day), longestEver: (()=>{const l=longest(runs, day);return l?Math.round(l.sec / 60):0})(),
    dp4: dplus4w(W), reg: regularity(W), weeks: W,
  };
  M.index = trajectoryIndex({ ctl: M.ctl, ctlPlan: M.ctlPlan, longMin: M.long, longPlanMin: M.longPlan, dp4: M.dp4.real, dp4Plan: M.dp4.plan, held4: M.reg.held4 });
  M.sentences = sentences(M);
  return M;
}


  return { CFG, secBelow, easyOf, cleanRuns, isRealIntervals, dailyLoads, pmc, seedFrom, weeks, easyShare, loadPerHour, aeroOfRun, aeroOfLaps, aeroSeries, aeroAt, longest, dplus4w, regularity, planLongMin, planCtl, trajectoryIndex, sentences, computeAll, fmtPace, fmtH, setRaceDates: d => { GOALS_DATES = d; } };
})();
if(typeof module!=="undefined"&&module.exports)module.exports=METRICS;
