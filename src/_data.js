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
[10,"2026-12-21","Vacances · relance",6,600,"6 × 3 min en côte, récup en descente","SL 2 h","1 h Z2"],
[11,"2026-12-28","Vacances · relance",6.5,700,"3 × 10 min seuil, récup 2'","SL 2 h 15","1 h 15 Z2"],
[12,"2027-01-04","Consolidation",6.75,800,"5 × 1 km à 4'00, récup 1'30","SL 2 h 15","1 h Z2","6 × 1 km à 4'00, récup 1'30"],
[13,"2027-01-11","Consolidation",7.25,900,"4 × 8 min seuil, récup 2'","SL 2 h 30","1 h Z2","5 × 8 min seuil, récup 2'"],
[14,"2027-01-18","Consolidation",8.5,1000,"6 × 3 min en côte, récup en descente","SL 2 h 45","1 h 15 Z2","8 × 3 min en côte, récup en descente"],
[15,"2027-01-25","Allégée",6,700,"8 × 1 min en côte","SL 2 h 15","1 h 15 Z2"],
[16,"2027-02-01","Consolidation",9,1100,"3 × 12 min seuil, récup 3'","SL 3 h","1 h 15 Z2","4 × 12 min seuil, récup 3'"],
[17,"2027-02-08","Consolidation",9.5,1200,"6 × 4 min en côte, récup en descente","SL 3 h 15","1 h 30 Z2","8 × 4 min en côte, récup en descente"],
[18,"2027-02-15","Allégée + course",5,900,"3 × 5 min à allure course","40 min Z1 + 4 lignes droites","RACE:Hivernal Trail de Grand-Brassac, 20 km nocturne|Validation du bloc 1 · Grand-Brassac (24), dimanche 21 février (date 2027 à confirmer), 20 km de nuit, ~495 m D+. Course de préparation non indexée UTMB, en effort réel maîtrisé : départ en Z3, dernier tiers à fond. Frontale + piles. Objectif A 1 h 50, B 2 h 00."],
[19,"2027-02-22","Côtes et montagne",7,1200,"EASY:Footing 1 h Z1","SL 3 h en montagne avec bâtons, dont 4 × 5 min de marche rapide dans la plus longue montée","1 h 15 Z2"],
[20,"2027-03-01","Côtes et montagne",7.5,1500,"Côte test : 15-20 min à fond, régulier","SL 3 h 30 en montagne avec bâtons","1 h Z2"],
[21,"2027-03-08","Allégée + course",5,1300,"3 × 5 min à allure course","RACE:Trail des Écoliers, 25 km|Validation du bloc 2 · Capvern (65), samedi 13 mars, 25 km, ~750-950 m D+. Course de préparation non indexée UTMB, en effort réel : départ en Z3, marche dans les raidards, relance dans les descentes. Objectif A 2 h 40, B 2 h 55.","Repos"],
[22,"2027-03-15","Côtes et montagne",7.5,1500,"EASY:Footing 1 h Z1","SL 3 h 30 en montagne, 30 min de descente technique à la fin","1 h 15 Z2"],
[23,"2027-03-22","Côtes et montagne",8,1800,"4 × 10 min de marche rapide avec bâtons, pente 20-30 %","SL 3 h 45 en montagne avec bâtons","1 h Z2 (enchaînement)"],
[24,"2027-03-29","Allégée",5.5,900,"Côte test (2e passage) : 15-20 min à fond, régulier","SL 2 h 30 en montagne","1 h Z2"],
[25,"2027-04-05","Durée (avant La Réunion)",7.9,1400,"3 × 12 min seuil, récup 3'","SL 3 h 30","1 h Z2","4 × 12 min seuil, récup 3'"],
[26,"2027-04-12","Réunion · rando-trail",10.75,2500,"Footing de décalage 45 min","Grande randonnée 5 h, ~1 300 m D+","Randonnée de descente 1 h 30",null,[
 "TRAVEL:Vol vers La Réunion|—|Voyage. Bois beaucoup, marche dans l'avion. Pas de course.",
 "EASY:Footing de décalage|45 min|45 min Z1 sur terrain plat (bord de mer) pour dérouiller les jambes après le vol.",
 "RANDO:Randonnée|2 h 30|~600 m D+, rythme facile avec bâtons. Repère le terrain : roches, racines, marches.",
 "TRAIL:Trail facile|1 h|Z2 sur sentier vallonné, ~250 m D+. Marche dès que ça monte fort.",
 "REST:Repos|—|Repos ou marche, baignade.",
 "RANDO:Grande randonnée|5 h|~1 300 m D+ (ex. montée au Piton des Neiges depuis Cilaos), bâtons, 60-70 g de glucides par heure. Descente en pas courts sur terrain instable.",
 "RANDO:Randonnée de descente|1 h 30|~1 000 m D- en descente technique contrôlée, pas courts, regard 3 m devant. Quadriceps : c'est la séance qui prépare les 3 913 m D- de Corte."]],
[27,"2027-04-19","Réunion · rando-trail",11.5,3000,"Trail en côte 1 h 15","Grande journée 6 h 30, ~1 800 m D+","Vol retour",null,[
 "REST:Repos|—|Repos complet après la semaine de randonnée.",
 "TRAIL:Trail en côte|1 h 15|Z2, sentier qui monte, ~400 m D+, bâtons. Marche rapide dans les raidards.",
 "RANDO:Randonnée technique|3 h|~900 m D+ et autant en descente, sentier technique (ex. sentier Scout ou Mafate), bâtons.",
 "EASY:Footing|45 min|45 min Z1-Z2, terrain plat.",
 "REST:Repos|—|Repos avant la grande journée.",
 "RANDO:Grande journée|6 h 30|~1 800 m D+ (ex. traversée de Mafate), 70 g de glucides par heure, tout le matériel du RT100K. La sortie la plus spécifique du séjour.",
 "TRAVEL:Vol retour|—|Vol de nuit vers la métropole. Pas de course aujourd'hui, marche et hydratation."]],
[28,"2027-04-26","Récup (retour de La Réunion)",5,600,"EASY:Footing 45 min Z1","SL 2 h","1 h Z2"],
[29,"2027-05-03","Allégée + course",4,1800,"3 × 5 min à allure course","RACE:Périgord Grand Trail – Trail des Bastides, 46 km|Checkpoint ~45 km · Lalinde (24), samedi 8 mai, 46 km, ~1 400 m D+, 12 jours après le retour de La Réunion. UTMB Index 50K en bonus. En contrôle, à l'allure du RT100K (Z2-Z3, marche dans les montées) : l'effort réel est pour le Hautacam. Test nutrition à 70 g/h. Objectif B 5 h 30 (A 5 h 10 seulement si tout va bien au km 30). Provisoire : remplacé par l'Ultra Trail Causses et Vallées 42 km (Cahors) si sa date tombe après le 26 avril.","Repos"],
[30,"2027-05-10","Récup",6,1000,"EASY:Footing 1 h Z1","SL 3 h en montagne","1 h 30 Z2"],
[31,"2027-05-17","Spécifique montagne",10.5,2800,"5 × 8 min de marche rapide avec bâtons, pente 20-30 %","SL 5 h de nuit, départ à 3 h à la frontale, 70 g de glucides par heure","1 h 30 Z2 (enchaînement)"],
[32,"2027-05-24","Allégée + course",4,3200,"3 × 4 min à allure course","RACE:Trail du Hautacam, 45 km|Jalon de décision · Beaucens (65), samedi 29 mai, 45 km, ~2 700 m D+. Seule course UTMB Index (50K) du plan, en effort réel. Répétition générale du RT100K : même sac, mêmes produits (70 g/h), bâtons. Objectif A 7 h 00, B 7 h 30. Le résultat fixe le mode du RT100K : performance ou finish solide.","Repos"],
[33,"2027-05-31","Récup",6,1000,"EASY:Footing 1 h Z1","SL 2 h 30","1 h 30 Z2"],
[34,"2027-06-07","Spécifique montagne",9,2400,"5 × 6 min en côte","RACE:Trail du Marquisat, 25 km|Sortie contrôlée · Louey (65), ~samedi 12 juin (date à confirmer), 25 km, 800 m D+. PAS à fond : sous 170 bpm, marche dans les raidards, finis en réserve. Séance de qualité avant l'affûtage, pas un chrono. Le lendemain : 2 h 30 Z2 en enchaînement.","2 h 30 Z2 (enchaînement)"],
[35,"2027-06-14","Spécifique (pic)",11.5,3000,"3 × 15 min seuil en montée","SL 6 h de nuit, départ à 2 h comme au RT100K","1 h 30 Z1"],
[36,"2027-06-21","Affûtage",6.75,1500,"3 × 8 min seuil","SL 3 h, 1 000 m D+","1 h Z2"],
[37,"2027-06-28","Affûtage",6,800,"4 × 4 min à allure course","SL 2 h","1 h Z2"],
[38,"2027-07-05","Course (samedi 10)",3,300,"3 × 3 min à allure course (rappel court)","RACE:Restonica Trail by UTMB (RT100K), 69 km|Objectif de la saison · Corte (Corse), samedi 10 juillet, départ à 2 h, 69 km, 3 950 m D+ / 3 913 m D-, limite 19 h. Chaleur 26-31 °C l'après-midi, pierrier d'Alzu. Arrivée en Corse le 7 juillet. Mode fixé au Hautacam : performance (A 12 h 30, B 13 h 30) ou finish solide (A 13 h 30, B 14 h 30).","Repos"],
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
["2027-02-21","Hivernal Trail de Grand-Brassac, 20 km nocturne","Validation du bloc 1 · Grand-Brassac (24), dimanche 21 février (date 2027 à confirmer), 20 km de nuit, ~495 m D+. Course de préparation non indexée UTMB, en effort réel maîtrisé : départ en Z3, dernier tiers à fond. Frontale + piles. Objectif A 1 h 50, B 2 h 00.",false,true,"https://fr.milesrepublic.com/event/hivernal-trail-grand-brassac-htgb-15725","Fiche Miles Republic","checkpoint"],
["2027-03-13","Trail des Écoliers, 25 km","Validation du bloc 2 · Capvern (65), samedi 13 mars, 25 km, ~750-950 m D+. Course de préparation non indexée UTMB, en effort réel : départ en Z3, marche dans les raidards, relance dans les descentes. Objectif A 2 h 40, B 2 h 55.",false,false,"","","checkpoint"],
["2027-05-08","Périgord Grand Trail – Trail des Bastides, 46 km","Checkpoint ~45 km · Lalinde (24), samedi 8 mai, 46 km, ~1 400 m D+, 12 jours après le retour de La Réunion. UTMB Index 50K en bonus. En contrôle, à l'allure du RT100K (Z2-Z3, marche dans les montées) : l'effort réel est pour le Hautacam. Test nutrition à 70 g/h. Objectif B 5 h 30 (A 5 h 10 seulement si tout va bien au km 30). Provisoire : remplacé par l'Ultra Trail Causses et Vallées 42 km (Cahors) si sa date tombe après le 26 avril.",true,false,"","","checkpoint"],
["2027-05-29","Trail du Hautacam, 45 km","Jalon de décision · Beaucens (65), samedi 29 mai, 45 km, ~2 700 m D+. Seule course UTMB Index (50K) du plan, en effort réel. Répétition générale du RT100K : même sac, mêmes produits (70 g/h), bâtons. Objectif A 7 h 00, B 7 h 30. Le résultat fixe le mode du RT100K : performance ou finish solide.",true,false,"https://www.trails-hautacam.com/inscriptions/trail-du-hautacam","Inscriptions","jalon"],
["2027-06-12","Trail du Marquisat, 25 km","Sortie contrôlée · Louey (65), ~samedi 12 juin (date à confirmer), 25 km, 800 m D+. PAS à fond : sous 170 bpm, marche dans les raidards, finis en réserve. Séance de qualité avant l'affûtage, pas un chrono. Le lendemain : 2 h 30 Z2 en enchaînement.",false,true,"","","ctrl"],
["2027-07-10","Restonica Trail by UTMB (RT100K), 69 km","Objectif de la saison · Corte (Corse), samedi 10 juillet, départ à 2 h, 69 km, 3 950 m D+ / 3 913 m D-, limite 19 h. Chaleur 26-31 °C l'après-midi, pierrier d'Alzu. Arrivée en Corse le 7 juillet. Mode fixé au Hautacam : performance (A 12 h 30, B 13 h 30) ou finish solide (A 13 h 30, B 14 h 30).",true,false,"https://restonica.utmb.world/races/RT100K","Page de la course","objectif"],
["2027-08-22","Trail de Peyrignac, 21,8 km","Peyrignac (24), 21,8 km, 530 m D+. Reprise en douceur après le RT100K, sans objectif de temps. Date à confirmer (23 août en 2026).",false,true,"https://fr.milesrepublic.com/event/trail-de-peyrignac-7394","Fiche Miles Republic","checkpoint"],
["2027-09-25","X-Trail Corrèze Dordogne, Grand Trail des Tours 56 km","Argentat (19). 56 km, 2 800 m D+, UTMB Index. Le 81 km si l'été s'est bien passé, le 29 km sinon : à décider en août. Date estimée (26 sept. en 2026).",true,true,"https://www.xtrail-correze-dordogne.com/x-trail-correze-dordogne/","Site officiel","objectif"]
];

const CHECK=[["Dossard + épingles ou porte-dossard","toutes"],["Puce de chronométrage si fournie à part","toutes"],["Chaussures de course rodées","toutes"],["Chaussettes testées","toutes"],["Crème anti-frottements","toutes"],["Montre chargée + trace GPS","toutes"],["Flasques remplies","toutes"],["Nutrition comptée pour la course","toutes"],["Téléphone chargé","toutes"],["Pièce d'identité + carte bancaire","toutes"],["Sac de trail réglé","ultra"],["Frontale + batterie de secours","ultra"],["Veste imperméable","ultra"],["Couche chaude","ultra"],["Bonnet + gants","ultra"],["Couverture de survie","ultra"],["Gobelet souple","ultra"],["Sifflet","ultra"],["Bâtons","ultra"],["Pansements ampoules","ultra"],["Pastilles de sel","ultra"],["Vêtements secs pour l'arrivée","ultra"],["Plan de course écrit (sections, temps, nutrition)","ultra"]];
