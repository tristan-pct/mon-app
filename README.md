# Passeport Altitude Pro

PWA (application web installable, hors-ligne) destinée aux athlètes d'endurance et à leur encadrement pour préparer et suivre un stage en altitude ou en hypoxie : suivi quotidien (SpO₂, FC repos, RMSSD, poids), questionnaire de Lake Louise 2018, dose d'exposition par modalité, repères de zones, observations de terrain.

**C'est un outil de suivi et de préparation, pas un dispositif médical : aucun diagnostic, aucune prescription, aucun score global d'« aptitude ».**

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
- **Bibliographie intégrée** (bouton livre en haut à droite) : chaque calcul est associé à sa source, avec ce qu'elle soutient et ce qu'elle ne permet pas de conclure.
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
                               de disposition, migration v1→v2
manifest.json                  manifeste PWA (icônes, thème, mode standalone)
sw.js                          service worker : précache des assets, réseau d'abord
                               puis cache (cache v16)
favicon.svg                    favicon navigateur (logo vectoriel)
icon-180/192/512.png           icônes PWA (apple-touch, any, maskable)
vendor/
  chart.umd-4.4.4.min.js         graphiques (bibliothèque embarquée, hors-ligne)
tests/
  calc.test.js                   106 tests du module Calc — node tests/calc.test.js
```

Icônes : jeu SVG personnalisé rempli/duotone (en-tête, cartes, navigation) — aucune dépendance d'icônes.

## Limites connues

- Les équivalences normobare/hypobare et la PiO₂ sont des modèles d'atmosphère moyenne ; la pression barométrique réelle varie (météo, latitude).
- La dose km·h est un descripteur d'exposition : aucune prédiction d'adaptation (Hbmass, performance) ni de « dose optimale ».
- Les zones affichées sont des repères de plaine : aucun coefficient générique de réduction en altitude n'est appliqué, car aucun n'est valide individuellement.
- Les indicateurs (SpO₂, FC repos, RMSSD, poids) sont des observations de terrain à discuter avec l'encadrement ; une valeur isolée n'a pas de valeur diagnostique.
- Dépendances externes : Google Fonts (Polices Plus Jakarta Sans) et Chart.js servi localement ; si les polices sont indisponibles, une police système est utilisée.

> Outil d'aide au suivi pour athlètes et coachs — ne remplace pas un avis médical.
