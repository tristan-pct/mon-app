# Passeport Altitude Pro

PWA (application web installable, hors-ligne) destinée aux athlètes d'endurance et à leur encadrement pour préparer et suivre un stage en altitude ou en hypoxie : bilan de préparation, choix du site et du protocole, zones recalibrées, journal quotidien et dose hypoxique.

**C'est un outil de suivi et de préparation, pas un dispositif médical : les valeurs affichées ne constituent ni un diagnostic, ni une prescription, ni une prédiction individuelle validée.**

## Fonctions

- **Profil aérobie** : identité sportive illustrée (cyclisme / course), PMA/VMA, poids, FC repos, LnRMSSD de référence.
- **Bilan sanguin & réserves en fer** : ferritine (pondérée par la CRP), hémoglobine, CST, réticulocytes, sTfR, avec jauge et statut érythropoïétique ; rappels usuels de supplémentation martiale à discuter avec un médecin.
- **Checklist de préparation** J-21 → J+2 (bilan, supplémentation de départ, hyperhydratation, test terrain J2).
- **Sites de référence & profil PiO₂** : presets (Prémanon, Font-Romeu, Tignes, LHTL Sierra), profil de montagne SVG avec lecture PiO₂ (pression barométrique standard, FiO₂ 20,93 %, vapeur d'eau 47 mmHg), protocole LHTL/LHTH détecté automatiquement.
- **Baseline adaptative (option)** : alertes fatigue calculées sur les 3 premiers jours de stage au lieu des valeurs de plaine.
- **Calibration terrain J2** : SpO₂ effort et dérive FC individualisent la perte aérobie.
- **Zones recalibrées par phase** : modèle `(alt − 1000 m)/1000 × taux de base (7,2/5,8 %) × facteur de phase (1,00/0,82/0,68)` + correction J2 ; repères de plaine affichés en référence (barrés).
- **Saisie 100 % facultative** : aucun champ n'est obligatoire ni pré-rempli — une donnée laissée vide reste vide (—), aucune valeur par défaut n'est inventée ; l'intensité RPE est désélectionnable (re-toucher le niveau actif).
- **Journal matinal** : SpO₂, FC repos, LnRMSSD, poids, heures d'hypoxie, durée/RPE (charge sRPE), questionnaire Lake Louise (consensus 2018 : total des 4 symptômes 0–12, sommeil suivi à part). Journal groupé par semaine avec sous-total de charge, suppression confirmée en deux touches.
- **Rituel du matin** : rappel quotidien configurable (Notification locale, heure au choix dans Réglages), aperçu du relevé de la veille sous le formulaire, tendance 3 jours (SpO2 / FCR / VFC), encart « Test terrain J2 » au bon moment.
- **Série de suivi** : badge dans le journal (« Série : X jours » en vert, « Série à reprendre » en ambre après un jour sans relevé) et bloc « Série » dans la Synthèse (plage J1 → Jn, jour de reprise après un trou) ; la série repart de zéro dès qu'une journée manque.
- **Quick-Log matinal** : relevé express en tête de Journal (SpO₂, FC repos, LnRMSSD, poids, sommeil en heures) en quelques secondes, avec badge de complétion du jour.
- **Fusion séance FIT ↔ relevé** : un fichier `.fit` dont la date correspond à un relevé matinal existant est associé à cette journée (présélection + badge), sans doublon.
- **Cibles Plaine / Altitude** : basculeur dans « Zones & Calibration terrain » et dans la Vue Séance pour alterner cibles recalibrées altitude et repères de plaine.
- **Charge & Risque (7–28 j)** : monotonie de Foster et ratio aiguë/chronique (ACWR) calculés sur les charges sRPE, avec alertes dans la carte dédiée du Journal.
- **Rapport enrichi** : gain estimé d'Hbmass et fenêtres de surcompensation (J+1 → J+21) ajoutés au rapport de stage imprimable.
- **Courbe d'acclimatation** : graphique SpO₂ / FC repos / charge, légende interactive (tap = masquer/afficher une série), résumé texte de tendance, inspectable au toucher.
- **Relevés optionnels** : les séances importées en FIT sans relevé matinal n'ajoutent plus de valeurs fictives (SpO2, FCR, LnRMSSD, poids) — seules les mesures réelles alimentent journal, KPI, graphique, calendrier, rapport et CSV (les champs non mesurés apparaissent vides ou « — »).
- **Import FIT** : lecture locale de fichiers `.fit` (Garmin, Wahoo, Polar, Coros…) — durée, FC moyenne/max, puissance, distance, calories, altitude moyenne et temps dans les zones (référence zones plaine) ; la séance est ajoutée au journal avec son milieu (Plaine/Altitude).
- **Comparatif Acclimatation Plaine vs Altitude** : coût cardiaque (FC ÷ RPE) à effort perçu égal, puissance moyenne, temps Z4–Z5, évolution début vs fin de stage et SpO2 matinale — estimations locales, repère de discussion.
- **Rapport de stage (PDF)** : document imprimable / enregistrable en PDF depuis « Partage & Exports » — contexte du stage, indicateurs clés, tableau journalier, comparatif plaine/altitude et rappel des limites ; généré 100 % localement.
- **Historique des stages** : archivage du stage terminé (Réglages) avec remise à zéro du journal, liste des stages passés et comparaison automatique stage en cours vs précédent (jours, charge sRPE, SpO2 moyenne, dose hypoxique, Lake Louise max).
- **Calendrier chronologique** : suivi mois par mois sur les vraies dates — chaque relevé matinal et chaque séance est placé à sa date réelle (les séances FIT le sont automatiquement à leur date d'enregistrement) ; pastille verte = altitude, bleue = plaine, pointillés = FIT ; détail du jour au toucher avec correction du milieu (altitude/plaine), le comparatif se met à jour.
- **Export FIT** : génération d'un fichier `.fit` de la dernière séance (FC, puissance, calories, records 1 pt/min, CRC conformes) — validateur d'aller-retour encodeur/décodeur dans `tests/fit-roundtrip.js`.
- **Validation des saisies** : avertissement doux sous le relevé matinal si une valeur sort de sa plage attendue (SpO₂, FC repos, LnRMSSD, poids) avec conseils adaptés.
- **Indice d'Aptitude 0–100** : synthèse biologie + forme (questionnaires) + signaux récents croisés (SpO2, FC repos, VFC, poids, **sommeil, charge ACWR/monotonie, Lake Louise**), avec conseil d'altitude par paliers. **Pastilles de notation ℹ** sur chaque indice (Départ, Jour, Forme, global) : feuille détaillant socle, pénalités ligne par ligne et barème complet. Indicateur de suivi et d'aide à la discussion, pas une autorisation médicale.
- **Score d'Acclimatation 0–100 (tendances)** : mesure la progression de l'adaptation à l'altitude en croisant les *tendances* des métriques sur la durée du stage — SpO₂ qui monte, FC repos qui descend, VFC qui remonte, Lake Louise qui baisse, poids stable, dose hypoxique qui progresse vers la cible 600–1000 km·h, régularité du suivi. Pastille ℹ dédiée avec détail ligne par ligne.
- **Indice global unifié** : relie **toutes** les métriques en 4 composantes pondérées — Biologie (départ, 25 %), Forme (questionnaires, 15 %), Signaux du jour (30 %), Acclimatation (tendances, 30 %). Les composantes manquantes sont exclues et les poids redistribués. Affiché dans le header et le Dashboard avec verdict et détail des poids appliqués.
- **Courbe de progression du score d'acclimatation** : graphique jour par jour du score d'acclimatation recalculé cumulativement, avec pastille de variation (Jdébut → Jfin) dans le Dashboard.
- **Comparaison inter-profils** : dans Réglages, compare deux athlètes côte à côte sur leurs scores unifiés (indice global, acclimatation, et chaque composante) — utile pour un coach.
- **Rapport PDF enrichi** : le rapport de stage inclut désormais le score d'acclimatation (tendances, avec verdict et couverture) et l'indice global unifié (avec détail des 4 composantes et poids appliqués).
- **Gestionnaire d'erreurs global** : les erreurs JS non capturées sont bufferisées (50 dernières) pour faciliter le diagnostic.
- **Dose hypoxique** : cumul km·h (altitude sommeil × heures), jauge vers la cible usuelle 600–1000 km·h, gain estimé d'Hbmass (estimation empirique de groupe).
- **Surcompensation retour plaine** : fenêtres J+1→J+3, creux J+4→J+10, fenêtre optimale J+12→J+21.
- **Suivi post-stage — pic de forme personnel** : dans la carte Surcompensation Retour Plaine, saisie compacte par date (comme pour les séances) — forme et jambes notées de 1 à 5 avec libellés textuels (très mauvaise → très bonne) sur J+1 → J+21 ; l'app lisse sur 3 jours, estime ton pic de forme et le mémorise d'un stage à l'autre (historique consultable, moyenne des pics) pour bien placer tes prochaines courses clés.
- **Cartes repliables** : toutes les cartes sont repliées par défaut (seuls les titres s'affichent) pour une lecture plus claire ; un clic sur le titre ou la flèche déplie la carte, l'état est mémorisé par profil.
- **Missions journalières** : à la place du message d'ouverture, une check-list interactive des données à remplir selon la phase (pré-stage : profil, planning, site, zones, bilan sanguin, questionnaires, checklist — stage : relevé matinal, séance du jour — post-stage : sensations du jour). Un clic sur une mission non faite ouvre le bon onglet, déplie la carte concernée et y amène directement ; le compteur de missions restantes s'affiche en tête. Une notice affichée uniquement à la première ouverture explique cette routine (consulter la check-list chaque jour) et se ferme par « J'ai compris ».
- **Analyse en 3 sous-onglets** : les 13 cartes de l'Analyse sont regroupées en pills internes — « Mon état » (scores, aptitude au départ, acclimatisation, dose hypoxique, charge, surcompensation), « Mon évolution » (fil du stage, profil d'altitude, courbes, comparatif, zones, calendrier), « Mon historique » (archives, comparaison de profils). Le sous-onglet choisi est mémorisé d'une session à l'autre, et une mission cliquée depuis la check-list bascule automatiquement le bon sous-onglet.
- **Badges parlants et titres-action** : les badges « données manquantes » affichent « n à faire » (✓ pour le signal positif) au lieu du chiffre seul ; les titres de cartes sont des verbes d'action (Choisir ton site d'altitude, Saisir ta séance du jour, Remplir ton bilan sanguin…), repris dans les fiches info.
- **Guidage par phase** : planning en rouge tant que les dates du stage ne sont pas remplies ; badges permanents sur le profil, les zones en plaine et les sites de référence tant qu'ils sont incomplets (pré, pendant, post-stage) ; badges oranges sur les blocs incomplets selon la phase (pré-stage : bilan, questionnaires — stage : Quick-Log matin, relevé matinal, séance — post-stage : pic de forme) ; signal vert/rouge sur les alertes d'analyse quand un seuil change pendant le stage ; les mêmes badges sont reportés sur la barre d'onglets ; le bilan sanguin est vide par défaut (le badge reste affiché tant que la prise de sang n'est pas saisie) ; les altitudes des sites démarrent à 0 (= non renseigné, le badge reste affiché jusqu'au choix du site).
- **Multi-profils**, partage par lien (partage natif sur mobile), exports CSV (dose hypoxique incluse)/JSON, installation en 1 tap depuis Réglages, sauvegarde/restauration, mode Nuit / Plein Soleil, vue Séance plein écran (inversion de couleurs, Wake Lock), navigation par balayage et au clavier (← →).
- **5 pages** : Profil, Pré-stage, Journal, Dashboard, Réglages (dossiers athlètes, exports, thème, à propos & limites), chacune avec sa teinte d'accent dans la navigation.
- **Aide contextuelle** : zones et KPI explicables au tap (unité, mode de calcul, limite), perte aérobie affichée par phase, écran d'accueil en 4 étapes au premier lancement avec saisie du nom en première étape (revisitable depuis Réglages), bandeau hors-ligne, retour-haut, menu « ⋯ » sous 380 px.
- **Analyse croisée des métriques** : chaque jour, l'app croise SpO2, FC repos, VFC, poids, sommeil, charge sRPE (ACWR, monotonie), Lake Louise, dose hypoxique, bilan en fer et questionnaires (Hooper, PSS-4) pour détecter les convergences (surcharge, déshydratation, RED-S, mal aigu, fer limite, stress) et placer en tête des recommandations des alertes hiérarchisées citant les métriques déclencheuses.
- **Onglet Nutrition** : hydratation, glucides au quotidien et fer adapté au bilan sanguin ; **calculateur de glucides à l'effort** (durée × intensité × poids → g/h et total de séance, mix glucose seul ou glucose + fructose 2:1 au-delà de 60 g/h, boisson et sodium selon la chaleur) et **protocole de gut training** expliqué pas à pas avec plan hebdomadaire démarrable (+10 g/h/semaine) et suivi de la semaine en cours.
- **Icônes** : SVG inline (aucune dépendance CDN, l'app est 100 % hors-ligne dès la première visite).

## Identité graphique

Typographie d'affichage **Sora** sur les titres et valeurs, fond « aurore » à dégradés multiples (indigo / sky / émeraude), cartes à liseré dégradé avec survol et grain de surface, boutons et indicateurs actifs en dégradé, zones d'entraînement teintées par intervalle, navigation à indicateur lumineux, roche en fond de Vue Séance (thème nuit) et ciel étoilé à l'onboarding. Thème clair adapté.

## Fichiers

- `index.html` — structure HTML seule (liens vers `style.css`, `calc.js`, `chart.js`, `fit.js`, `app.js`), sans build
- `style.css` — styles et tokens de design (LF)
- `app.js` — logique UI et métier (LF)
- `fit.js` — parseur/encodeur binaire `.fit` pur, testé en Node (LF)
- `assets/` — textures locales hors-ligne : `grain.png` (grain des cartes), `rock.webp` (fond Vue Séance, thème nuit), `stars.webp` (fond de l'onboarding), `heroes/cycling.png` + `heroes/running.png` (héros carte profil) — **144 Ko au total**
- `assets/pictos/` — pack de 9 pictogrammes sport duotone (CC BY 3.0, game-icons.net — Lorc, Delapouite, Carl Olsen, Caro Asercion ; crédits détaillés dans `SOURCES.md`) prêts pour de futures disciplines, + emblème sommet intégré au bloc Série de la Synthèse
- `assets/icon-variants/` — 3 variantes d'icône d'app intégrées au manifest (sommet-duo maskable, nuit, soleil, 512 px) avec aperçu
- `manifest.json` — manifeste PWA
- `sw.js` — service worker : précache des assets, réseau d'abord puis cache (**v67**)
- `favicon.svg`, `icon-180/192/512.png` — icônes
- `vendor/chart.umd-4.4.4.min.js` — Chart.js embarqué (hors-ligne)
- `calc.js`, `tests/calc.test.js` — module de calculs physiologiques (monotonie de Foster, ACWR…) chargé par l'interface et ses tests (352 tests Node)

## Lancer

- En ligne : https://tristan-pct.github.io/mon-app/
- En local : `python3 -m http.server 8000` puis http://localhost:8000 (ne pas ouvrir le fichier directement, le service worker requiert http).

## Limites

- Textures de `assets/` : `rock.webp` dérivée de Rock030 (ambientCG, licence CC0), `stars.webp` dérivée de la photo NASA KSC-20191031-PH-GEB01_0002 (domaine public NASA), `grain.png` généré. Libre réutilisation.
- Lake Louise (consensus 2018) : total des 4 symptômes 0–12 (tête, gastro-intestinaux, fatigue, vertiges), sommeil suivi à part ; l'indicateur reste un outil de suivi, pas un diagnostic.
- Les pondérations de l'indice d'aptitude, du modèle de zones et du gain d'Hbmass sont des choix produit empiriques, non validés individuellement.
