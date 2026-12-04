# Passeport Altitude Pro

PWA (application web installable, hors-ligne) destinée aux athlètes d'endurance et à leur encadrement pour préparer et suivre un stage en altitude ou en hypoxie : suivi quotidien (SpO₂, FC repos, RMSSD, poids), questionnaire de Lake Louise 2018, dose d'exposition par modalité, repères de zones, observations de terrain.

**C'est un outil de suivi et de préparation, pas un dispositif médical : aucun diagnostic, aucune prescription.**

## Navigation en 6 pages

L'interface est répartie en **6 pages** accessibles depuis la barre de navigation basse (et par balayage horizontal) :

1. **Profil** — identité sportive, bilan sanguin, préparation biologique, checklist de préparation.
2. **Altitude** — site/protocole (LHTL/LHTH), simulations, PiO₂, repères de protocoles par altitude.
3. **Séances** — zones recalibrées avec test terrain J2 et ajustement manuel, jauge de dose hypoxique, retour en plaine.
4. **Journal** — relevé matinal validé, courbe d'acclimatation, carnet de stage.
5. **Analyse** — Indice d'Aptitude, score de suivi, indicateurs, recommandations par rôle, badges.
6. **Réglages** — dossiers athlètes, partage coach & exports, vue séance plein écran, thème, bibliographie.

La disposition personnalisable (mode « Personnaliser », vues Sportif/Entraîneur, ordre, repli, masquage) s'applique au sein de chaque page et reste enregistrée par profil.

## Indice d'Aptitude & calibration des zones (modèle d'origine)

- **Indice d'Aptitude 0–100** : combine le bilan hématologique (ferritine pondérée par la CRP, CST, hémoglobine — repères usuels 50/40 ng/mL selon le sexe, CST 25–50 %, Hb 14/12 g/dL) et les signaux récents du journal (SpO₂ < 90 %, FC repos +8 bpm, LnRMSSD −0,5, Lake Louise ≥ 4, poids −1,5 % → pénalités). Affiché avec pastille d'en-tête, verdict (Excellente / Modérée / Risque Élevé), **conseil d'altitude** (< 45 : < 1200 m ; 45–64 : 1300–1600 m ; 65–81 : 1600–1950 m ; ≥ 82 : 1850–2400 m) et détail du calcul. Aide à la préparation, ne remplace pas un avis médical.
- **Zones recalibrées par phase** : modèle de perte aérobie `(altitude − 1000 m)/1000 × taux de base (7,2 % /k·1000 si ≥ 5,2 W/kg, sinon 5,8) × facteur de phase (1,00 / 0,82 / 0,68)`, avec correction issue du test terrain J2 (SpO₂ < 88 % et dérive FC > 10 bpm majorent ; SpO₂ ≥ 92 % et dérive ≤ 5 minorent de 1,2 %). Les repères de plaine restent affichés (barrés) en référence, et l'ajustement manuel optionnel s'ajoute.
- **Dose hypoxique** : jauge vers la cible usuelle 600–1000 km·h et gain estimé de masse d'hémoglobine `min(6,5 % ; 0,005 × km·h)` — estimation empirique de groupe, pas une prédiction individuelle.

## Score de suivi (transparent, non médical)

Un **score de suivi 0–100** synthétise la tendance récente de l'athlète via 5 sous-scores à parts égales : acclimatation (SpO₂), récupération (FC repos + RMSSD vs références personnelles), symptômes (Lake Louise), stabilité du poids, régularité du suivi.

- Les sous-scores sans données sont **exclus et listés** avec la façon de les compléter — jamais de valeur inventée.
- Chaque facteur est explicatif (accordéon « Détail des facteurs ») et la méthode (seuils, pondérations, plafond) est documentée dans l'interface.
- **Règle de plafond :** si le dernier dépistage Lake Louise est positif (total ≥ 3 et céphalées ≥ 1), le score total est plafonné à 45.
- Les pondérations égales et le plafond sont des **choix produit non validés scientifiquement** ; le score est un indicateur de suivi et d'aide à la discussion, ni un diagnostic, ni une autorisation médicale, ni une garantie de performance. La biologie (ferritine, etc.) n'entre pas dans le score.

## Préparation biologique & prescriptions usuelles

- **Préparation biologique** : complétion du bilan (6 marqueurs : ferritine, Hb, CST, CRP, réticulocytes, sTfR) et position de chaque valeur par rapport à des **intervalles usuels indicatifs** selon le sexe (Clénin et al. 2015) ; les valeurs manquantes sont listées, jamais inventées ; les intervalles du laboratoire priment.
- **Prescriptions usuelles** (repères de la littérature, à confirmer par un professionnel de santé) : pour un déficit martial confirmé, 50–100 mg de fer élémentaire le matin à jeun, un jour sur deux, avec vitamine C, pendant 4 à 6 semaines puis contrôle ; en soutien pré-stage (réserves limites), 40–60 mg de bisglycinate dès J-14 ; si CRP > 5 mg/L, attendre la résolution de l'inflammation avant d'interpréter la ferritine. La posologie définitive relève d'un professionnel de santé.

## Repères de protocoles & ajustement des zones

- **Repères de protocoles par altitude** : 4 plages descriptives (1200–1600, 1600–2000, 2000–2500, 2500–3000 m) indiquant l'usage courant dans la littérature ; la plage du réglage actuel est mise en évidence. Descriptions, pas des prescriptions.
- **Test terrain (ex. J2)** : enregistrement de SpO₂ fin d'effort et de dérive FC comme **observations individuelles**, avec des repères indicatifs du produit (88 %, +10 bpm) explicitement non validés scientifiquement — aucune correction automatique n'en découle.
- **Ajustement manuel des zones** : l'athlète ou l'entraîneur peut activer un ajustement personnel (0 à −20 %) affiché à côté des repères de plaine. Aucun coefficient générique automatique : le réglage est un choix explicite, révisable, et les valeurs de plaine restent affichées en référence.

## Recommandations, badges et suivi d'engagement

- **Recommandations contextuelles** par rôle (sportif / entraîneur) : prochaine étape de checklist, données à compléter, tendances à observer (SpO₂, FC repos, RMSSD, poids — sur moyennes, jamais sur une mesure isolée), sujets à discuter avec l'encadrement ou un professionnel de santé. Chaque recommandation indique les **données déclencheuses**, un **niveau de confiance** et une **source** quand elle repose sur une règle scientifique ; catégories séparées (préparation / observations / entraînement / santé) ; **ignorable** (réversible). Aucune supplémentation, aucun traitement, jamais de conseil de poursuivre malgré des symptômes.
- **Badges sans pression** : récompensent la préparation (checklist complète), la régularité du suivi, le premier relevé, le profil complété et la consultation de la bibliographie. Aucun badge lié à la tolérance aux symptômes, à une SpO₂ basse ou à une exposition plus longue ; pas de séries punitives.
- **Comparateur de scénarios** : deux simulations côte à côte (A/B) d'altitude de sommeil/vie et d'entraînement, durée, modalité (hypobare / normobare avec FiO₂ / mixte), avec PiO₂, altitude équivalente et dose cumulée projetée — présentées comme des **simulations**, hypothèses affichées.
- **Carnet de stage** : notes libres par profil, copie du résumé de stage dans le presse-papiers (export texte, sans partage automatique).
- **Explications au toucher** : chaque indicateur (SpO₂, RMSSD, Lake Louise, dose, zones, PiO₂, score) ouvre une fiche avec définition, unité, méthode, limites et source.

## Fonctionnalités

- **Profil athlète multi-comptes** : discipline (cyclisme en watts / course en km·h), référence de plaine (PMA/VMA), poids, FC repos, LnRMSSD de base — valeurs laissées vides par défaut, jamais préremplies.
- **Bilan biologique contextualisé** : ferritine, hémoglobine, CST, CRP, réticulocytes, sTfR présentés comme des résultats à interpréter selon les intervalles du laboratoire, l'inflammation et l'avis d'un professionnel de santé. Aucune supplémentation n'est prescrite, aucun diagnostic de carence n'est posé sur un seuil isolé.
- **Questionnaire Lake Louise 2018** : 4 symptômes (céphalées, gastro-intestinaux, fatigue/faiblesse, vertiges) cotés 0–3, total 0–12 ; le sommeil est coté séparément, hors du total. Dépistage = total ≥ 3 **et** céphalées ≥ 1 (outil de suivi, pas un diagnostic).
- **Journal matinal à validation stricte** : refus d'enregistrement si un champ requis est vide, non numérique ou hors limites (`validateLog`) ; les valeurs saisies sont conservées et les erreurs affichées ; jamais de `valeur || défaut` ; les données de démonstration sont marquées `demo: true`, signalées à l'écran, exclues des calculs/exports et non enregistrables comme mesures réelles.
- **Exposition hypoxique** : modalité par journée (hypobare / normobare / mixte), dose cumulée `Σ (altitude_m × heures) ÷ 1000` en km·h, séparée par modalité, avec formule et limites affichées. Aucune prédiction de gain d'Hbmass ni de « dose optimale ».
- **PiO₂ et équivalences** : calcul `PiO₂ = (PB − 47) × 0,2093` avec le modèle d'atmosphère standard, hypothèses affichées dans l'interface ; champ FiO₂ normobare avec équivalence d'altitude présentée comme une hypothèse de modèle.
- **VFC : RMSSD (ms) et LnRMSSD (sans unité)** distingués partout (libellés, graphique, exports).
- **Zones de référence plaine** : pourcentages de la référence (PMA/VMA), sans aucune recalibration automatique en altitude ; origine et limites affichées ; le terrain prime.
- **Disposition personnalisable** : mode « Personnaliser » explicite (réordonner avec boutons ↑/↓, replier ▾, masquer ×, alternative tactile au glisser-déposer), vues « Sportif » / « Entraîneur », préférences persistées par profil, réinitialisation.
- **Bibliographie intégrée** (bouton livre en haut à droite) : chaque calcul est associé à sa source, avec ce qu'elle soutient et ce qu'elle ne permet pas de conclure ; sa consultation est valorisée par un badge.
- **Vue Séance** plein écran, thème sombre / soleil, exports CSV / JSON / PDF, partage par lien (profil de base uniquement), rappel de sauvegarde.
- **Accessibilité** : focus visible, navigation clavier (Échap ferme les volets), cibles tactiles ≥ 44 px, libellés de champs, contrastes renforcés, `prefers-reduced-motion`.

## Utilisation

L'app fonctionne entièrement côté navigateur, données stockées dans le `localStorage` du téléphone (aucun serveur, aucune donnée envoyée).

En ligne : https://tristan-pct.github.io/mon-app/

En local : servir le dossier racine avec n'importe quel serveur statique, par exemple `python3 -m http.server 8000`, puis ouvrir http://localhost:8000.

Installation sur téléphone : ouvrir l'URL dans Chrome/Safari → « Ajouter à l'écran d'accueil ».

## Base scientifique (sources vérifiées, consultables dans l'app)

- **Lake Louise 2018** : Roach RC, Bärtsch P, Oelz O, Hackett PH. High Alt Med Biol. 2018;19(1):4-6. DOI 10.1089/ham.2017.0164.
- **Physiopathologie du MAM / PiO₂** : Imray C et al. Prog Cardiovasc Dis. 2010;52(6):467-84. DOI 10.1016/j.pcad.2010.02.003.
- **Marqueurs du fer** : Clénin G et al. Swiss Med Wkly. 2015;145:w14196. DOI 10.4414/smw.2015.14196.
- **VFC — définitions** : Task Force (Malik M et al.). Eur Heart J. 1996;17(3):354-381. DOI 10.1093/oxfordjournals.eurheartj.a014868.
- **Suivi HRV sportif (moyennes 7 j)** : Plews DJ et al. Sports Med. 2013;43(9):773-781. DOI 10.1007/s40279-013-0071-8.
- **RED-S** : Mountjoy M et al. Br J Sports Med. 2014;48(7):491-497. DOI 10.1136/bjsports-2014-093502.
- **Modèle atmosphérique** : U.S. Standard Atmosphere 1976, NOAA/NASA/USAF (ntrs.nasa.gov).

## Migration des données (v1 → v2)

La clé de stockage est inchangée (`alt_passport_db_v10`) : aucune donnée n'est supprimée. Au chargement et à l'import d'une sauvegarde, `migrateProfile` convertit de façon **additive et réversible** :
- ancien score Lake Louise global (`lls`) → conservé sous `llsLegacy` + nouveaux champs `llsSymptoms` / `llsSleep` ;
- ancien champ `hrv` (LnRMSSD) → conservé tel quel + `rmssd` (ms, = exp(hrv)) et `lnRmssd` ;
- `modality` par défaut = `hypobaric`, `sleepAlt` déduit de `alt` ;
- `schemaVersion = 2`, migration idempotente (relancer ne change rien).

Les anciens champs d'affichage supprimés (recalibration J2, phases, scores d'aptitude, estimations Hbmass) ne servent plus à aucun calcul.

## Structure

```
index.html                     application complète (HTML + CSS + JavaScript)
calc.js                        module de calculs purs (Calc) : PiO₂, Lake Louise,
                               validateLog, dose d'exposition, zones, préférences
                               de disposition, migration v1→v2, score de suivi,
                               recommandations, badges, projection de stage
manifest.json                  manifeste PWA (icônes, thème, mode standalone)
sw.js                          service worker : précache des assets, réseau d'abord
                               puis cache (cache v20)
favicon.svg                    favicon navigateur (logo vectoriel)
icon-180/192/512.png           icônes PWA (apple-touch, any, maskable)
vendor/
  chart.umd-4.4.4.min.js         graphiques (bibliothèque embarquée, hors-ligne)
tests/
  calc.test.js                   258 tests du module Calc (PiO₂, Lake Louise,
                                 journal strict, dose, zones, disposition,
                                 migration, score de suivi, recommandations,
                                 badges, projection, bilan biologique,
                                 protocoles, test terrain, ajustement zones) —
                                 node tests/calc.test.js
```

Icônes : jeu SVG personnalisé rempli/duotone (en-tête, cartes, navigation) — aucune dépendance d'icônes.

## Limites connues

- Les intervalles « usuels » du bilan biologique et les repères du test terrain (88 %, +10 bpm) sont indicatifs : les valeurs du laboratoire priment et la posologie de toute supplémentation se décide avec un professionnel de santé.
- L'ajustement des zones est un choix manuel de l'utilisateur (0 à −20 %) : l'application n'applique aucun coefficient automatique, faute de validation individuelle.
- Le score de suivi repose sur des pondérations égales et un plafond MAM qui sont des **choix produit non validés scientifiquement** ; il décrit une tendance, il ne décide pas d'un départ en stage.
- Les recommandations sont des suggestions conditionnelles générées à partir des données saisies ; elles ne remplacent ni l'entraîneur ni le professionnel de santé.
- Les équivalences normobare/hypobare et la PiO₂ sont des modèles d'atmosphère moyenne ; la pression barométrique réelle varie (météo, latitude).
- La dose km·h est un descripteur d'exposition : aucune prédiction d'adaptation (Hbmass, performance) ni de « dose optimale ».
- Les zones affichées sont des repères de plaine : aucun coefficient générique de réduction en altitude n'est appliqué, car aucun n'est valide individuellement.
- Les indicateurs (SpO₂, FC repos, RMSSD, poids) sont des observations de terrain à discuter avec l'encadrement ; une valeur isolée n'a pas de valeur diagnostique.
- Dépendances externes : Google Fonts (Polices Plus Jakarta Sans) et Chart.js servi localement ; si les polices sont indisponibles, une police système est utilisée.

> Outil d'aide au suivi pour athlètes et coachs — ne remplace pas un avis médical.
