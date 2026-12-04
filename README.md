# Passeport Altitude Pro

PWA (application web installable, hors-ligne) destinée aux athlètes d'endurance qui préparent un stage en altitude : vérifier l'aptitude à partir du bilan sanguin, choisir l'altitude de sommeil, et recalibrer les zones d'entraînement selon la phase d'acclimatation.

## Fonctionnalités

- **Profil athlète multi-comptes** : discipline (cyclisme en watts / course en km·h), PMA/VMA, poids, FC repos et VFC de référence en plaine.
- **Bilan sanguin & réserves en fer** : ferritine (corrigée par la CRP), hémoglobine, coefficient de saturation de la transferrine, réticulocytes, sTfR — avec seuils sexués et verdict érythropoïétique.
- **Double indice d'aptitude** (0–100 %) : un indice de **départ** purement biologique (fer, transport d'O2, inflammation) qui pilote le choix du site, et un indice du **jour** (SpO2, dérive FCR, LnRMSSD, Lake Louise, variation de poids) qui pilote la charge quotidienne.
- **Choix du site** : presets Prémanon (1150 m), Font-Romeu (1850 m), Tignes (2100 m), LHTL Sierra (2320/1000 m) — ou sliders libres sommeil / entraînement, avec profil de PiO2 calculé.
- **Zones recalibrées par phase** (J1–J5 aigu, J6–J12 transition, J13+ acclimaté), avec correction individuelle optionnelle issue du test terrain J2 (SpO2 de fin de bloc Z2 + dérive FC).
- **Journal matinal** : SpO2, FC repos, LnRMSSD, poids, altitude de sommeil du jour (protocoles LHTL avec paliers), heures d'hypoxie, RPE (charge sRPE), questionnaire de Lake Louise, courbe d'acclimatation — chaque journée est supprimable individuellement.
- **Dose hypoxique cumulée** en km·h (cible 600–1000 km·h) avec gain d'hémoglobine totale estimé.
- **Fenêtre de surcompensation** au retour en plaine (J+1–J+3, creux J+4–J+10, optimum J+12–J+21).
- **Vue Séance** plein écran pour le terrain, thème sombre / soleil, exports CSV / JSON / PDF, partage du passeport par lien, rappel de sauvegarde JSON périodique.
- **Limites d'inputs** : bornes min/max sur les champs du bilan sanguin pour éviter les erreurs de saisie.

## Utilisation

L'app fonctionne entièrement côté navigateur, données stockées dans le `localStorage` du téléphone (aucun serveur, aucune donnée envoyée).

En ligne : https://tristan-pct.github.io/mon-app/

En local : servir le dossier racine avec n'importe quel serveur statique, par exemple `python3 -m http.server 8000`, puis ouvrir http://localhost:8000.

Installation sur téléphone : ouvrir l'URL dans Chrome/Safari → « Ajouter à l'écran d'accueil ».

## Base scientifique

- **PiO2** : pression barométrique `PB = 760 × (1 − 2,25577e−5 × z)^5,25588` mmHg, puis `PiO2 = (PB − 47) × 0,2093`.
- **Dose hypoxique** (Garvican-Lewis et al.) : cumul `altitude (km) × heures d'exposition/jour`, cible 600–1000 km·h pour un gain d'Hbmass de l'ordre de 3–5 %.
- **Réduction des zones en altitude** : taux de base dépendant du niveau aérobie, modulé par la phase d'acclimatation, corrigé par la réponse individuelle mesurée à J2 (SpO2 < 88 % ou dérive FC > 10 bpm → correction supplémentaire).
- **Lake Louise Score** (version simplifiée 4 items, /12) : ≥ 3 = mal aigu des montagnes, suspendre l'intensité.
- **Seuils martiaux** : ferritine opérationnelle ≥ 50 ng/mL (homme) / 40 ng/mL (femme), carence < 30 ng/mL, ferritine corrigée × 0,7 si CRP > 5 mg/L.

> Outil d'aide à la décision pour athlètes et coachs — ne remplace pas un avis médical.

## Structure

```
index.html                     application complète (HTML + CSS + JavaScript)
calc.js                        module de calculs physiologiques purs (Calc)
manifest.json                  manifeste PWA (icônes, thème, mode standalone)
sw.js                          service worker : précache des assets, réseau d'abord puis cache
favicon.svg                    favicon navigateur (logo vectoriel)
icon-180/192/512.png           icônes PWA (apple-touch, any, maskable)
vendor/
  chart.umd-4.4.4.min.js         graphiques (bibliothèque embarquée, hors-ligne)

Icônes : jeu SVG personnalisé rempli/duotone (en-tête, cartes, navigation) — aucune dépendance d'icônes.
tests/
  calc.test.js                   tests du module Calc — exécution : node tests/calc.test.js
```
