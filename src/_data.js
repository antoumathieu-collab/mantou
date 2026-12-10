const BASE=[
[1,"2026-10-19","Base + 10 km",7,800,"5 × 1 km à 4'20, récup 1'30","SL 1 h 45","1 h Z2"],
[2,"2026-10-26","Base + 10 km",7.5,900,"10 × 400 m à 3'50, récup 1'","SL 2 h","1 h Z2"],
[3,"2026-11-02","Base + 10 km",8,1000,"3 × 2 km à 4'15-4'20, récup 2'","SL 2 h","1 h 15 Z2"],
[4,"2026-11-09","Allégée",5.5,600,"8 × 300 m vifs, récup 1'","SL 1 h 30","45 min Z2"],
[5,"2026-11-16","Base + volume",5.5,500,"3 × 3 km à 4'20, récup 2'","SL 1 h 45","1 h Z2"],
[6,"2026-11-23","Base + volume",6,700,"8 × 2 min en côte, récup en descente","SL 2 h","1 h Z2"],
[7,"2026-11-30","Base (révisions)",5.5,800,"3 × 8 min seuil, récup 2'","SL 2 h 15","1 h 15 Z2"],
[8,"2026-12-07","Base (révisions)",5.5,900,"6 × 3 min en côte, récup en descente","SL 2 h 15 tôt le matin","1 h 15 Z2 tôt le matin"],
[9,"2026-12-14","Allégée (DS)",5,500,"8 × 30 s vifs en côte","SL 1 h 45","1 h 15 Z2"],
[10,"2026-12-21","Fondation",6.25,600,"6 × 3 min en côte, récup en descente","SL 2 h","1 h Z2","8 × 3 min en côte, récup en descente"],
[11,"2026-12-28","Fondation",6.75,700,"3 × 10 min seuil, récup 2'","SL 2 h 15","1 h Z2","4 × 10 min seuil, récup 2'"],
[12,"2027-01-04","Fondation",7.9,800,"5 × 1 km à 4'00, récup 1'30","SL 2 h 45","1 h 15 Z2","7 × 1 km à 4'00, récup 1'30"],
[13,"2027-01-11","Allégée + course",5.25,1000,"3 × 5 min à allure course","RACE:Trail des Lions Nocturne, Grande Nocturne 25 km|Checkpoint 1 · Plauzat (63), près de Clermont-Ferrand, samedi 16 janvier, départ vers 17 h 45 (horaire 2026) : 25 km, 900 m D+, de nuit. Course UTMB Index (20K). Objectif A 2 h 35, B 2 h 45. Frontale puissante + piles de rechange, couches chaudes. Départ en Z3, marche dans les raidards, dernier tiers à fond. 30-40 g de glucides par heure. Repas de midi riche en glucides, collation légère vers 15 h.","Repos"],
[14,"2027-01-18","Récup",5.75,700,"EASY:Footing 1 h Z2, pas de qualité","SL 2 h 15","1 h 30 Z2"],
[15,"2027-01-25","Volume",9.25,1100,"4 × 8 min seuil, récup 2'","SL 3 h","1 h 30 Z2","5 × 8 min seuil, récup 2'"],
[16,"2027-02-01","Volume",9.75,1200,"6 × 3 min en côte, récup en descente","SL 3 h 15","1 h 30 Z2","8 × 3 min en côte, récup en descente"],
[17,"2027-02-08","Volume",10,1300,"6 × 4 min en côte, récup en descente","SL 3 h 30","1 h 30 Z2","8 × 4 min en côte, récup en descente"],
[18,"2027-02-15","Volume",8.25,1200,"3 × 12 min seuil, récup 3'","Sortie 1 h 15 Z2","RACE:Hivernal Trail de Grand Brassac, 20 km|Course de préparation (non indexée) · Grand Brassac (24), 20 km, 495 m D+. À courir en contrôle, Z3 au maximum, comme une grosse sortie : pas d'objectif de temps, on garde les jambes pour la suite du bloc.","4 × 12 min seuil, récup 3'"],
[19,"2027-02-22","Côtes et montagne",7,1400,"5 × 5 min de marche rapide en côte raide, avec bâtons","SL 3 h en montagne avec bâtons, dont 4 × 5 min de marche rapide dans la plus longue montée","1 h 30 Z2"],
[20,"2027-03-01","Côtes et montagne",8.5,1600,"Côte test : 15-20 min à fond, régulier","SL 3 h 30 en montagne avec bâtons","1 h 45 Z2"],
[21,"2027-03-08","Côtes et montagne",9,1800,"4 × 10 min de marche rapide avec bâtons, pente 20-30 %","SL 3 h 45 en montagne, 30 min de descente technique à la fin","2 h Z2 (enchaînement)"],
[22,"2027-03-15","Côtes et montagne",9.25,2000,"Côte test (2e passage), puis 2 × 10 min seuil en montée","SL 4 h en montagne avec bâtons","2 h Z2 (enchaînement)"],
[23,"2027-03-22","Allégée + course",6.5,2000,"3 × 5 min à allure course","40 min Z1 + 4 lignes droites","RACE:Aquaterra, la Puydomoise 50 km|Checkpoint 2 · Bort-les-Orgues (19), dimanche 28 mars : la Puydomoise, 50 km, 2 000 m D+ (≈ 70 km-effort), heure de départ à confirmer. Course UTMB Index (50K) : valide le bloc développement et fait le palier vers les 69 km du RT100K. Objectif A 6 h 30, B 7 h 00. Départ prudent (Z2-Z3) jusqu'au km 30, marche dans les raidards, puis relance. 50-60 g de glucides par heure dès la 1re heure."],
[24,"2027-03-29","Récup",7,1000,"EASY:Footing 1 h Z2, pas de qualité","SL 3 h","2 h Z2"],
[25,"2027-04-05","Durée",11,1400,"5 × 6 min en côte","SL 3 h 30","2 h Z2","7 × 6 min en côte, récup en descente"],
[26,"2027-04-12","Durée",12,1600,"3 × 15 min seuil, récup 3'","SL 4 h 15","2 h 15 Z2 (enchaînement)","3 × 15 min seuil, récup 3', puis 6 × 30 s vifs"],
[27,"2027-04-19","Durée",12.75,1800,"8 × 3 min en côte + descente rapide contrôlée","SL 4 h 45","2 h 30 Z2 (enchaînement)","10 × 3 min en côte + descente rapide contrôlée"],
[28,"2027-04-26","Allégée",7.5,1200,"8 × 1 min en côte","SL 3 h","2 h 30 Z2"],
[29,"2027-05-03","Durée",13,1800,"4 × 10 min seuil, récup 3'","SL 5 h, départ à 4 h du matin à la frontale","2 h 30 Z2 (enchaînement)","4 × 12 min seuil, récup 3'"],
[30,"2027-05-10","Spécifique montagne",10.75,2600,"4 × 10 min seuil en montée","SL 5 h en montagne avec bâtons","2 h 30 Z2 (enchaînement)"],
[31,"2027-05-17","Spécifique (choc)",11.25,3000,"5 × 8 min de marche rapide avec bâtons, pente 20-30 %","SL 5 h 30 en montagne, 70 g de glucides par heure","2 h 30 Z2 (enchaînement)"],
[32,"2027-05-24","Allégée + course",7,3000,"3 × 4 min à allure course","RACE:Trail du Hautacam, 45 km|Checkpoint 3 · Course UTMB Index (50K) · Objectif A 7 h 15, B 7 h 30 · Beaucens (65), 45 km, environ 2 700 m D+. Répétition générale du RT100K : même sac, mêmes produits (60-70 g/h), bâtons. Valide le bloc montagne.","Repos"],
[33,"2027-05-31","Récup",7.5,1200,"EASY:Footing 1 h Z2, pas de qualité","SL 3 h","2 h Z2"],
[34,"2027-06-07","Spécifique (choc)",10.75,3000,"5 × 6 min en côte","SL 5 h en montagne avec tout le matériel et la nutrition de course (plan B : 4 h si le Hautacam a fait mal)","2 h 30 Z2 (enchaînement)"],
[35,"2027-06-14","Spécifique (choc)",10.75,3000,"3 × 15 min seuil en montée","SL 6 h de nuit, départ à 2 h comme au RT100K","1 h 30 Z1"],
[36,"2027-06-21","Affûtage",8,1500,"3 × 8 min seuil","SL 3 h, 1 000 m D+","1 h 30 Z2"],
[37,"2027-06-28","Affûtage",6,800,"4 × 4 min à allure course","SL 2 h","1 h Z2"],
[38,"2027-07-05","Course (samedi 10)",3,300,"3 × 3 min à allure course (rappel court)","RACE:Restonica Trail by UTMB (RT100K), 69 km|Objectif de la saison · Corte, 69 km, 3 950 m D+, départ samedi 10 juillet à 2 h. Visé en performance : départ maîtrisé, relances dans les descentes, 60-80 g de glucides par heure.","Repos"],
[39,"2027-07-12","Récup après le RT100K",2,0,"EASY:Marche ou vélo léger 45 min","Marche libre","Repos"],
[40,"2027-07-19","Reprise",3,200,"EASY:Footing 40 min Z1-Z2","Footing 1 h Z2","Repos"]
];
/* Prolongation après le RT100K jusqu'au X-Trail Corrèze Dordogne (plan avec courses uniquement) */
const EXT=[
[41,"2027-07-26","Reprise",6,800,"EASY:Footing 50 min Z2 + 6 lignes droites","SL 2 h Z2","1 h Z2"],
[42,"2027-08-02","Base été",8,1500,"5 × 3 min en côte","SL 3 h","1 h Z2"],
[43,"2027-08-09","Base été",8.5,1800,"3 × 10 min seuil en montée","SL 3 h 30","1 h 15 Z2"],
[44,"2027-08-16","Allégée + course",6,900,"6 × 2 min en côte","SL 1 h 45","1 h Z2"],
[45,"2027-08-23","Développement",9,2000,"6 × 4 min en côte","SL 4 h","1 h Z2"],
[46,"2027-08-30","Spécifique",9,2200,"3 × 12 min seuil en montée","SL 4 h 30","1 h 30 Z2"],
[47,"2027-09-06","Spécifique",8.5,2000,"2 × 15 min tempo en montée","SL 3 h 30","1 h Z2"],
[48,"2027-09-13","Affûtage",6.5,1200,"3 × 8 min seuil","SL 2 h 15","1 h Z2"],
[49,"2027-09-20","Course",3.5,400,"3 × 3 min de rappel (court)","RACE:X-Trail Corrèze Dordogne, Grand Trail des Tours 56 km|Argentat (19). 56 km, 2 800 m D+, UTMB Index. Nutrition à 80-90 g/h. Date estimée au samedi 25 septembre (26 sept. en 2026), à confirmer.","Repos"],
[50,"2027-09-27","Récup après X-Trail",2,0,"EASY:Marche ou vélo léger 45 min","Marche libre","Repos"],
[51,"2027-10-04","Reprise",3,200,"EASY:Footing 30-40 min Z1-Z2","Footing 40 min Z2","Repos"]
];
/* Courses du plan « avec courses » : date ISO, nom, détail, longue (>= 30 km), date estimée, lien d'inscription (ou futur lien), libellé du lien.
   Calendrier revu le 17 novembre 2026 (4 checkpoints + RT100K). */
const RACES=[
["2027-01-16","Trail des Lions Nocturne, Grande Nocturne 25 km","Checkpoint 1 · Plauzat (63), près de Clermont-Ferrand, samedi 16 janvier, course de nuit (départ vers 17 h 45) : 25 km, 900 m D+. Course UTMB Index (20K). Objectif A 2 h 35, B 2 h 45 ; Index visé ≈ 600-650. Répétition de nuit pour le RT100K (frontale, froid).",false,false,"https://finishers.com/course/trail-des-lions-nocturne","Fiche et inscription"],
["2027-02-21","Hivernal Trail de Grand Brassac, 20 km","Course de préparation · Grand Brassac (24), 20 km, 495 m D+ (date probable, à confirmer). Non indexée UTMB : en contrôle, sans objectif de temps.",false,true,"https://fr.milesrepublic.com/event/hivernal-trail-grand-brassac-htgb-15725","Fiche Miles Republic"],
["2027-03-28","Aquaterra, la Puydomoise 50 km","Checkpoint 2 · Bort-les-Orgues (19), dimanche 28 mars : 50 km, 2 000 m D+ (≈ 70 km-effort). Course UTMB Index (50K). Objectif A 6 h 30, B 7 h 00 ; Index visé ≈ 530-580. Palier vers les 69 km du RT100K, 50-60 g/h. Vérifie la date sur le site officiel (l'édition 2026 avait lieu en juillet).",true,false,"https://www.finishers.com/en/event/trail-aquaterra","Fiche et inscription"],
["2027-05-29","Trail du Hautacam, 45 km","Checkpoint 3 · Beaucens (65), samedi 29 mai : 45 km, environ 2 700 m D+. Course UTMB Index (50K). Objectif A 7 h 15, B 7 h 30 ; Index visé ≈ 520-570. Répétition générale du RT100K : même sac, mêmes produits (60-70 g/h), bâtons.",true,false,"https://www.trails-hautacam.com/inscriptions/trail-du-hautacam","Inscriptions"],
["2027-07-10","Restonica Trail by UTMB (RT100K), 69 km","Objectif de la saison · Corte (Corse), 69 km, 3 950 m D+, départ samedi 10 juillet à 2 h, cours Paoli, limite 19 h. Course by UTMB : UTMB Index (100K) et Running Stones. Objectif A 12 h 30, B 13 h 30, C finir fort sous 15 h ; Index visé ≈ 500-550.",true,false,"https://restonica.utmb.world/races/RT100K","Page de la course"],
["2027-08-22","Trail de Peyrignac, 21,8 km","Peyrignac (24), 21,8 km, 530 m D+. Reprise en douceur après le RT100K, sans objectif de temps. Date à confirmer (23 août en 2026).",false,true,"https://fr.milesrepublic.com/event/trail-de-peyrignac-7394","Fiche Miles Republic"],
["2027-09-25","X-Trail Corrèze Dordogne, Grand Trail des Tours 56 km","Argentat (19). 56 km, 2 800 m D+, UTMB Index. Le 81 km si l'été s'est bien passé, le 29 km sinon : à décider en août. Date estimée (26 sept. en 2026).",true,true,"https://www.xtrail-correze-dordogne.com/x-trail-correze-dordogne/","Site officiel"]
];

const CHECK=[["Dossard + épingles ou porte-dossard","toutes"],["Puce de chronométrage si fournie à part","toutes"],["Chaussures de course rodées","toutes"],["Chaussettes testées","toutes"],["Crème anti-frottements","toutes"],["Montre chargée + trace GPS","toutes"],["Flasques remplies","toutes"],["Nutrition comptée pour la course","toutes"],["Téléphone chargé","toutes"],["Pièce d'identité + carte bancaire","toutes"],["Sac de trail réglé","ultra"],["Frontale + batterie de secours","ultra"],["Veste imperméable","ultra"],["Couche chaude","ultra"],["Bonnet + gants","ultra"],["Couverture de survie","ultra"],["Gobelet souple","ultra"],["Sifflet","ultra"],["Bâtons","ultra"],["Pansements ampoules","ultra"],["Pastilles de sel","ultra"],["Vêtements secs pour l'arrivée","ultra"],["Plan de course écrit (sections, temps, nutrition)","ultra"]];
