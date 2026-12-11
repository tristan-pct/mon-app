/**
 * Vérifie les missions journalières et la lisibilité (v140) :
 *  - une carte « Missions journalières » : check-list des données à remplir selon la phase,
 *    chaque ligne non faite envoyant sur la bonne carte (bon onglet, dépliée, scroll) ;
 *  - badges de cartes parlants : « n à faire » au lieu du chiffre seul, ✓ pour le vert ;
 *  - titres de cartes = verbes d'action ;
 *  - le message d'ouverture v138 (panneau) est retiré.
 * Exécution : node tests/daily-missions-check.js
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

const missions = grabFn('dailyMissions');
const renderMissions = grabFn('renderDailyMissions');
const goTo = grabFn('goToMission');
const setNudge = grabFn('setCardNudge');

/* --- structure HTML --- */
assert(html.includes('id="cardMissions"') && html.includes('id="missionsBox"'),
  'index.html : carte Missions journalières présente sur le Tableau de bord');
assert(!html.includes('phaseSheet') && !html.includes('phaseGoalBox'),
  'index.html : le panneau du message d\u2019ouverture v138 est retiré');
assert(html.includes('id="cardChecklist"'), 'index.html : la carte checklist a une ancre pour la navigation');

/* --- check-list selon la phase --- */
assert(missions.includes("label: 'Compléter ton profil'") && missions.includes("card: 'cardIdentite'"),
  'missions : compléter le profil (toujours proposé, avec sa carte)');
assert(missions.includes("label: 'Planifier ton stage'") && missions.includes("card: 'cardPlanning'"),
  'missions : planifier le stage (dates, lieu)');
assert(missions.includes("label: 'Choisir ton site d\\'altitude'") && missions.includes("card: 'cardSitesRef'"),
  'missions : choisir le site d\u2019altitude');
assert(missions.includes("label: 'Calibrer tes zones en plaine'") && missions.includes("card: 'cardZonesPlaine'"),
  'missions : calibrer les zones en plaine');
assert(missions.includes("phase === 'pre'") && missions.includes("label: 'Remplir ton bilan sanguin'")
  && missions.includes("card: 'bloodCard'"),
  'missions pré-stage : bilan sanguin — le clic renvoie dans la partie bilan sanguin');
assert(missions.includes("card: 'cardQuest'") && missions.includes("card: 'cardChecklist'"),
  'missions pré-stage : questionnaires et checklist avant départ');
assert(missions.includes("phase === 'during'") && missions.includes("label: 'Faire ton relevé matinal'")
  && missions.includes("card: 'quickLogCard'") && missions.includes("label: 'Saisir ta séance du jour'")
  && missions.includes("card: 'trainCard'"),
  'missions stage : relevé matinal et séance du jour');
assert(missions.includes("phase === 'post'") && missions.includes("label: 'Noter tes sensations du jour'")
  && missions.includes("card: 'cardSurcomp'"),
  'missions post-stage : sensations du jour (pic de forme)');
assert(missions.includes("l.demo !== true"), 'missions : les logs de démonstration ne masquent pas le manque du jour');

/* --- rendu et navigation --- */
assert(renderMissions.includes("getElementById('missionsBox'") && renderMissions.includes('mission-item'),
  'la check-list est rendue dans la carte Missions journalières');
assert(renderMissions.includes('à accomplir') && renderMissions.includes('Tout est à jour'),
  'compteur de missions restantes (et message quand tout est fait)');
assert(/updateStageBadge\(\) \{[\s\S]*?renderDailyMissions\(\)/.test(src),
  'la check-list se rafraîchit avec le badge de stage (changement de phase inclus)');
assert(goTo.includes('switchTabByIndex') && goTo.includes("classList.remove('is-collapsed')")
  && goTo.includes('scrollIntoView') && goTo.includes('uiCollapsed'),
  'clic mission : bon onglet, carte dépliée (état mémorisé), scroll jusqu\u2019à elle');

/* --- badges parlants --- */
assert(setNudge.includes("' à faire'") && setNudge.includes("(level === 'green') ? '✓'"),
  'badges de cartes : « n à faire » au lieu du chiffre seul, ✓ pour le signal positif');

/* --- titres = verbes d'action --- */
[["Choisir ton site d'altitude", 'Sites Références & Profil PiO2'],
 ['Saisir ta séance du jour', 'Entraînement du jour'],
 ['Remplir ton bilan sanguin', 'Bilan Sanguin & Réserves en Fer'],
 ['Planifier ton stage', 'Planning du stage'],
 ['Compléter ton profil', 'Identité & Profil Aérobie'],
 ['Suivre ton retour en plaine', 'Surcompensation Retour Plaine'],
 ['Faire ton relevé matinal', 'Relevé Matinal'],
 ['Répondre aux questionnaires', 'Questionnaires pré-stage']].forEach(([nouv, ancien]) => {
  assert(html.includes(nouv) && !html.includes(ancien), 'titre de carte : « ' + nouv + ' » (ancien : « ' + ancien + ' »)');
});
assert(src.includes("sites: { t: 'Choisir ton site d\\'altitude'") && src.includes("surcomp: { t: 'Suivre ton retour en plaine'"),
  'les fiches info (SECTION_INFO) reprennent les nouveaux titres');

/* --- v141 : notice de première ouverture --- */
assert(html.includes('id="noticeSheet"') && html.includes('dismissMissionsNotice()') && html.includes("J'ai compris"),
  'index.html : notice de première ouverture avec bouton « J\'ai compris »');
assert(html.includes('Missions journalières') && html.includes('chaque jour'),
  'index.html : la notice explique de consulter la check-list chaque jour');
const notice = grabFn('showMissionsNotice');
const dismiss = grabFn('dismissMissionsNotice');
assert(notice.includes('missionsNoticeOk') && notice.includes('openSheet(\'noticeSheet\')'),
  'la notice ne s\'affiche qu\'une seule fois (drapeau mémorisé) puis s\'ouvre en panneau');
assert(dismiss.includes('missionsNoticeOk = true') && dismiss.includes('saveDB()') && dismiss.includes('closeSheets()'),
  '« J\'ai compris » ferme la notice et mémorise définitivement l\'acquittement');
assert(/closeSheets\(\) \{[\s\S]*?noticeSheet[\s\S]*?missionsNoticeOk = true/.test(src),
  'la notice est acquittée même si elle est fermée autrement (fond tactile)');
assert(/else setTimeout\(showMissionsNotice, 1600\);/.test(src),
  'la notice est proposée au démarrage (après le splash, si le tuto ne prend pas la main)');

/* --- CSS --- */
assert(css.includes('.mission-item') && css.includes('.missions-count') && css.includes('.mission-go'),
  'CSS : check-list des missions stylée');

/* --- version --- */
const appV = (src.match(/const APP_VERSION = 'v(\d+)';/) || [])[1];
const cacheV = (sw.match(/passeport-altitude-v(\d+)/) || [])[1];
assert(!!appV && appV === cacheV, 'APP_VERSION et CACHE_NAME synchronisés (v' + appV + ')');
assert(src.includes("{ v: 'v142', t: \"Première ouverture : une notice explique la routine"), 'CHANGELOG : entrée v142 présente');

console.log('=== TOUS LES TESTS MISSIONS JOURNALIERES PASSENT ===');
