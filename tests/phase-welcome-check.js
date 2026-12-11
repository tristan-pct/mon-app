/**
 * Vérifie le message de phase (v138) :
 *  - à l'ouverture de l'app, un message affiche l'objectif et les données à remplir
 *    selon la phase détectée (pré-stage, stage, post-stage, ou sans stage planifié) ;
 *  - le même objectif reste visible en permanence en haut de la Mission du jour ;
 *  - chaque phase a son bouton d'action vers le bon onglet.
 * Exécution : node tests/phase-welcome-check.js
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

const goal = grabFn('phaseGoalData');
const renderGoal = grabFn('renderPhaseGoal');
const welcome = grabFn('showPhaseWelcome');
const go = grabFn('phaseSheetGo');

/* --- structure HTML --- */
assert(html.includes('id="phaseSheet"') && html.includes('id="phaseSheetTitle"')
  && html.includes('id="phaseSheetBody"') && html.includes('id="phaseSheetCta"'),
  'index.html : panneau du message de phase présent (titre, contenu, bouton)');
assert(html.includes('id="phaseGoalBox"'), 'index.html : bloc objectif permanent présent dans la Mission du jour');
assert(html.includes('onclick="phaseSheetGo()"') && html.includes('onclick="closeSheets()"'),
  'index.html : boutons « Y aller » et « Plus tard » câblés');

/* --- les 4 cas de phase, avec objectif et données à remplir --- */
assert(goal.includes("!sc.set") && goal.includes("Objectif : planifier ton stage")
  && goal.includes('Planifie ton stage') && goal.includes("cta: 'Planifier mon stage'"),
  'sans stage : objectif planifier (dates, lieu, profil, repères)');
assert(goal.includes("sc.phase === 'pre'") && goal.includes("Objectif : arriver au départ aussi prêt que possible")
  && goal.includes('Remplis ton profil') && goal.includes('Planifie ton stage')
  && goal.includes('données pré-stage') && goal.includes('zones en plaine, bilan sanguin, questionnaires')
  && goal.includes('checklist') && goal.includes("cta: 'Ouvrir le pré-stage'"),
  'pré-stage : objectif préparer le départ (profil, planning, données pré-stage, checklist)');
assert(goal.includes("sc.phase === 'during'") && goal.includes("Objectif : maximiser les gains du stage sans te fatiguer")
  && goal.includes('relevé matinal') && goal.includes('saisis tes séances')
  && goal.includes('Lake Louise') && goal.includes('Indicateurs & Alertes')
  && goal.includes("cta: 'Ouvrir le Journal'"),
  'stage : suivre chaque jour (relevé, séances, hydratation, analyse pour décider)');
assert(goal.includes('Objectif : transformer les gains du stage')
  && goal.includes('Surcompensation Retour Plaine') && goal.includes('pic de forme')
  && goal.includes('relevé matinal') && goal.includes('Historique des stages')
  && goal.includes("cta: 'Voir mon pic de forme'"),
  'post-stage : suivi des sensations et pic de forme (mémorisé pour les prochains stages)');

/* --- rendu permanent sur la Mission du jour --- */
assert(renderGoal.includes("getElementById('phaseGoalBox')") && renderGoal.includes('pg-list'),
  'bloc objectif permanent rendu dans la Mission du jour');
assert(/updateStageBadge\(\) \{[\s\S]*?renderPhaseGoal\(\)/.test(src),
  'le bloc objectif se rafraîchit avec le badge de stage (changement de phase inclus)');

/* --- message à l'ouverture --- */
assert(welcome.includes('ONBOARD_VERSION') && welcome.includes('tutoDone()'),
  'le message à l\u2019ouverture ne passe pas sur l\u2019onboarding ou le tuto');
assert(welcome.includes("openSheet('phaseSheet')"), 'le message s\u2019affiche dans un panneau à l\u2019ouverture');
assert(/else setTimeout\(showPhaseWelcome, 1600\);/.test(src),
  'le message est déclenché au démarrage (après le splash, si le tuto ne prend pas la main)');
assert(go.includes('switchTabByIndex'), 'le bouton du message mène au bon onglet');

/* --- styles --- */
assert(css.includes('.phase-goal') && css.includes('.pg-kicker') && css.includes('.pg-title') && css.includes('.pg-list'),
  'CSS : bloc objectif stylé');
assert(css.includes('.pg-pre') && css.includes('.pg-during1') && css.includes('.pg-during3') && css.includes('.pg-post'),
  'CSS : chaque phase a sa couleur (pré, aiguë, transition, acclimatée, post)');

/* --- version --- */
const appV = (src.match(/const APP_VERSION = 'v(\d+)';/) || [])[1];
const cacheV = (sw.match(/passeport-altitude-v(\d+)/) || [])[1];
assert(!!appV && appV === cacheV, 'APP_VERSION et CACHE_NAME synchronisés (v' + appV + ')');
assert(src.includes("{ v: 'v138', t: \"Message de phase à l'ouverture"), 'CHANGELOG : entrée v138 présente');

console.log('=== TOUS LES TESTS MESSAGE-PHASE PASSENT ===');
