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
assert(nudge.includes("sc.phase === 'pre'") && nudge.includes("'cardIdentite'") && nudge.includes("'cardZonesPlaine'") && nudge.includes("'cardSitesRef'"), 'phase pré-stage : badges sur profil, zones en plaine et sites de référence');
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

const appV = (src.match(/const APP_VERSION = 'v(\d+)';/) || [])[1];
const cacheV = (sw.match(/passeport-altitude-v(\d+)/) || [])[1];
assert(!!appV && appV === cacheV, 'APP_VERSION et CACHE_NAME synchronisés (v' + appV + ')');
assert(src.includes("{ v: 'v117', t: 'Guidage par phase"), 'CHANGELOG : entrée v117 présente');

console.log('=== TOUS LES TESTS GUIDAGE-PHASES PASSENT ===');
