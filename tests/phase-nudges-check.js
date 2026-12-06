/**
 * Vérifie le guidage par phase (v117) :
 *  - planning du stage en rouge tant que les dates ne sont pas renseignées ;
 *  - badges oranges sur les blocs incomplets selon la phase (pré-stage :
 *    profil/zones/sites/bilan/questionnaires — stage : relevé matinal et
 *    séance — post-stage : suivi pic de forme) ;
 *  - signal vert (positif) ou rouge (négatif) sur les alertes d'analyse
 *    quand un seuil change pendant le stage — exécution :
 * node tests/phase-nudges-check.js
 */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8').replace(/\r\n/g, '\n');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').replace(/\r\n/g, '\n');

const assert = (cond, label) => {
  if (!cond) { console.error('ÉCHEC : ' + label); process.exit(1); }
  console.log('OK : ' + label);
};

function grabFn(name) {
  const re = new RegExp('    function ' + name + '\\([\\s\\S]*?\\n    }\\n');
  const m = src.match(re);
  if (!m) throw new Error('fonction introuvable : ' + name);
  return m[0].replace(/^    /gm, '');
}

const nudge = grabFn('renderPhaseNudges');
const setNudge = grabFn('setCardNudge');
const badge = grabFn('updateStageBadge');

assert(setNudge.includes("querySelector('.card-nudge')") && setNudge.includes("b.remove()"), 'setCardNudge supprime le badge quand il n\u2019y a plus rien à signaler');
assert(setNudge.includes("insertBefore(b, dot)") && setNudge.includes("querySelector('.info-dot')"), 'le badge s\u2019insère entre le titre et la pastille info');

assert(nudge.includes("planning.classList.toggle('card-nudge-crit', !sc.set)"), 'planning du stage en rouge tant que les dates ne sont pas renseignées');
assert(nudge.includes("sc.phase === 'pre'") && nudge.includes("'bloodCard'") && nudge.includes("'cardQuest'"), 'phase pré-stage : badges sur bilan sanguin et questionnaires');

/* v124 : zones en plaine et sites de référence, comme le profil, guident quelle que soit la phase */
assert(nudge.indexOf("setCardNudge('cardZonesPlaine'") < nudge.indexOf("if (!sc.set)") && nudge.indexOf("setCardNudge('cardSitesRef'") < nudge.indexOf("if (!sc.set)"), 'badges zones en plaine et sites de référence posés avant les branches de phase (permanents)');
assert(nudge.includes("!(pzArr[i] && pzArr[i][0] > 0 && pzArr[i][1] > 0)"), 'zones en plaine : badge tant que les zones ne sont pas saisies manuellement (pas de zones fabriquées depuis la perf de référence)');
assert(nudge.includes("['sleepAlt', 'trainAlt'].filter(f => !(p[f] > 0))"), 'sites de référence : altitude à 0 ou absente = non renseignée');
assert(src.includes('sleepAlt: 0, trainAlt: 0'), 'defaultProfile : altitudes de sommeil et d’entraînement à 0 (non renseignées)');
assert(src.includes('altTouched'), 'migration : anciens profils restés sur le site par défaut (1850 m) remis à 0, sauf site déjà choisi volontairement');
assert(/id="sleepAlt"[^>]*min="0"[^>]*value="0"/.test(html), 'curseur altitude de sommeil : position 0 par défaut (= non renseigné)');
assert(/id="trainAlt"[^>]*value="0"/.test(html), 'curseur altitude d’entraînement : position 0 par défaut (= non renseigné)');

/* v123 : le badge profil s'affiche quelle que soit la phase */
assert(nudge.indexOf("nIdent") < nudge.indexOf("if (!sc.set)"), 'badge profil posé avant les branches de phase (permanent)');
assert(/const nIdent = \['athleteName'[\s\S]*?setCardNudge\('cardIdentite', nIdent, 'orange'/.test(nudge), 'badge profil : champs manquants comptés et signalés en orange');

/* v121 : Quick-Log matin badge lui aussi, et le relevé du jour se juge sur la date */
assert(nudge.includes("'quickLogCard'") && /setCardNudge\('quickLogCard', 1, 'orange'/.test(nudge), 'phase stage : badge aussi sur Quick-Log matin');
assert(nudge.includes("l.demo !== true"), 'les données de démonstration ne masquent plus le manque du jour');
assert(nudge.includes("!logDateMs(l) && l.day === sc.day"), 'le numéro de jour ne sert de repli que pour les relevés sans date (pas les anciens stages)');
assert(nudge.includes("T12:00:00"), 'les dates au format texte sont comparées sans décalage de fuseau');
assert(nudge.includes("'bloodCard'") && nudge.includes("p.bloodEnabled !== false"), 'phase pré-stage : badge sur le bilan sanguin (seulement s\u2019il est activé et vide)');
assert(nudge.includes("'cardQuest'"), 'phase pré-stage : badge sur les questionnaires non remplis');
assert(nudge.includes("'cardMatin'") && nudge.includes("'trainCard'"), 'phase stage : badges sur relevé matinal et entraînement du jour');
assert(nudge.includes("'cardSurcomp'") && nudge.includes("postLogData(p)"), 'phase post-stage : badge sur le suivi pic de forme (Surcompensation)');
assert(nudge.includes('Calc.crossInsights') && nudge.includes("'cardIndicateurs'") && nudge.includes("nudgeSev"), 'phase stage : alertes d\u2019analyse croisées surveillées sur Indicateurs & Alertes Terrain');
assert(/worst === 'bad'[\s\S]*?'red'[\s\S]*worst === 'warn'[\s\S]*?'orange'[\s\S]*'green'/.test(nudge), 'signal rouge si négatif, orange si vigilance, vert si retour au bon zone');
assert(nudge.includes("p.nudgeSev = worst") && nudge.includes('saveDB()'), 'le dernier état d\u2019alerte est mémorisé pour détecter le changement de seuil');

assert(badge.includes('renderPhaseNudges()'), 'les badges se rafraîchissent à chaque mise à jour du badge de stage');
assert(/initUx\(\);[\s\S]{0,80}updateStageBadge\(\);/.test(src), 'les badges sont posés dès le chargement de l\u2019appli');

['cardZonesPlaine', 'cardSitesRef', 'cardQuest', 'cardMatin', 'cardIndicateurs'].forEach(id => {
  assert((html.match(new RegExp('id="' + id + '"')) || []).length === 1, 'index.html : ancre #' + id + ' unique');
});

assert(css.includes('.card-nudge') && css.includes('.nudge-orange') && css.includes('.nudge-red') && css.includes('.nudge-green'), 'CSS : badge orange / rouge / vert stylé');
assert(css.includes('.card-nudge-crit') && css.includes('var(--danger)'), 'CSS : cadre rouge du planning non renseigné');

/* v118 : badges reportés sur la barre d'onglets */
assert(src.includes('function renderTabNudges') && src.includes('TAB_NUDGE_CARDS'), 'les badges sont reportés sur la barre d\'onglets (renderTabNudges)');
assert(src.includes("[0, ['cardIdentite', 'cardZonesPlaine', 'cardSitesRef']") && src.includes("[['quickLogCard', 'cardMatin'], 'trainCard', 'cardIndicateurs']"), 'association onglets → cartes couvre Profil, Pré-stage, Journal et Analyse (Quick-Log et Relevé comptent pour un seul bloc)');
assert(/renderTabNudges\(sc\.set\)/.test(nudge), 'les badges d\'onglets se rafraîchissent avec les badges de cartes');
assert(css.includes('.tab-nudge') && css.includes('position: absolute'), 'CSS : badge d\'onglet positionné sur le bouton');

/* v118 : bilan sanguin vide par défaut (plus de valeurs indicatives) */
assert(src.includes("ferritin: '', hb: '', cst: '', crp: '', retic: '', stfr: ''"), 'defaultProfile : bilan sanguin vide par défaut');
assert(/\['ferritin', 'hb', 'cst', 'crp', 'retic', 'stfr'\]\.forEach\(f => \{[\s\S]*?el\.value === ''[\s\S]*?p\[f\] = null/.test(src), 'saisie : champ du bilan vide enregistré comme valeur absente (pas 0)');
assert(src.includes('const bloodFilled = bloodEnabled && p.ferritin > 0 && p.hb > 0 && p.cst > 0'), 'bilan vide : indice de départ non fabriqué sur des valeurs à 0 (bloodFilled)');
assert(src.includes("!bloodEnabled || !bloodFilled"), 'bilan vide : indice global basé sur les questionnaires comme quand le bilan est désactivé');
assert(src.includes("OLD_BLOOD_DEFAULTS") && src.includes("!pr.bloodDone"), 'migration : les anciens profils avec les valeurs indicatives d\'origine passent en vide');
assert(src.includes("badge.textContent = 'À compléter'"), 'bilan vide : jauge ferritine affiche « À compléter » au lieu d\'une carence');
assert(src.includes("'Bilan sanguin non renseigné', 'Le conseil fer"), 'nutrition : conseil fer générique + rappel de saisie quand le bilan est vide');
assert(/if \(fer != null && fer < minF\)/.test(src), 'pré-stage : pas d\'alerte de carence calculée sur des valeurs vides');

const appV = (src.match(/const APP_VERSION = 'v(\d+)';/) || [])[1];
const cacheV = (sw.match(/passeport-altitude-v(\d+)/) || [])[1];
assert(!!appV && appV === cacheV, 'APP_VERSION et CACHE_NAME synchronisés (v' + appV + ')');
assert(src.includes("{ v: 'v117', t: 'Guidage par phase"), 'CHANGELOG : entrée v117 présente');

console.log('=== TOUS LES TESTS GUIDAGE-PHASES PASSENT ===');
