/**
 * Vérifie les sous-onglets de l'Analyse (v144) :
 *  - 3 pills internes dans l'onglet Analyse : « Mon état », « Mon évolution », « Mon historique » ;
 *  - les 13 cartes (+ bannière d'aptitude) sont réparties dans 3 panneaux, chacune présente
 *    exactement une fois, dans le bon panneau ;
 *  - le moteur JS mémorise le sous-onglet choisi et l'applique au démarrage ;
 *  - une mission cliquée depuis la check-list bascule aussi le sous-onglet correspondant.
 * Exécution : node tests/analyse-subtabs-check.js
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

/* --- structure HTML : pills + 3 panneaux --- */
assert(html.includes('id="dashSubtabs"'), 'index.html : la barre de sous-onglets de l\'Analyse existe');
const seg = html.slice(html.indexOf('id="tab-dash"'), html.indexOf('id="tab-nutrition"'));
assert((seg.match(/class="subtab-btn/g) || []).length === 3,
  'index.html : 3 pills de sous-onglet (Mon état / Mon évolution / Mon historique)');
assert(seg.includes('data-sub="etat"') && seg.includes('data-sub="evo"') && seg.includes('data-sub="histo"'),
  'index.html : les 3 pills ciblent etat / evo / histo');
assert(seg.includes("onclick=\"switchDashSub('etat')\"")
  && seg.includes("onclick=\"switchDashSub('evo')\"")
  && seg.includes("onclick=\"switchDashSub('histo')\""),
  'index.html : chaque pill déclenche switchDashSub au clic');
assert(seg.includes('data-pane="etat"') && seg.includes('data-pane="evo"') && seg.includes('data-pane="histo"'),
  'index.html : les 3 panneaux de cartes sont présents');
assert((seg.match(/sub-hidden/g) || []).length === 2,
  'index.html : seuls les 2 panneaux non actifs sont masqués au chargement');

/* --- répartition des cartes dans les bons panneaux --- */
const panes = {};
['etat', 'evo', 'histo'].forEach(p => {
  const start = seg.indexOf('data-pane="' + p + '"');
  const next = ['etat', 'evo', 'histo'].map(x => seg.indexOf('data-pane="' + x + '"'))
    .filter(i => i > start).sort((a, b) => a - b)[0];
  panes[p] = seg.slice(start, next === undefined ? seg.length : next);
});
const ATTENDU = {
  etat: ['cardScores', 'cardAptitudeDepart', 'cardAcclimProgress', 'cardDose', 'cardCharge', 'cardSurcomp'],
  evo: ['cardFilStage', 'altProfileCard', 'cardCourbe', 'cardComparatif', 'cardZonesAlt', 'cardCalendrier'],
  histo: ['cardArchives', 'cardCompareProfils']
};
Object.keys(ATTENDU).forEach(p => {
  ATTENDU[p].forEach(id => {
    assert((seg.match(new RegExp('id="' + id + '"', 'g')) || []).length === 1,
      'index.html : la carte ' + id + ' apparaît exactement une fois');
    assert(panes[p].includes('id="' + id + '"'),
      'index.html : la carte ' + id + ' est dans le panneau « ' + p + ' »');
  });
});
assert((seg.match(/analyse-group-title/g) || []).length === 3,
  'index.html : les 3 titres de groupes v109 sont conservés (acclimatation, zones & charge, historique)');

/* --- les cartes restent bien dans tab-dash (scenario.js : positions entre tab-dash et tab-nutrition) --- */
assert(html.indexOf('id="cardArchives"') < html.indexOf('id="tab-nutrition"'),
  'index.html : toutes les cartes de l\'Analyse restent dans l\'onglet Analyse');

/* --- moteur JS --- */
const switchSub = grabFn('switchDashSub');
assert(src.includes('const DASH_SUBTABS') && src.includes('const CARD_DASH_SUB'),
  'app.js : les mappings DASH_SUBTABS et CARD_DASH_SUB existent');
assert(switchSub.includes('p.dashSub !== sub') && switchSub.includes('saveDB()'),
  'app.js : le sous-onglet choisi est mémorisé dans le profil');
assert(switchSub.includes("querySelectorAll('#dashSubtabs .subtab-btn')") && switchSub.includes("classList.toggle('active'"),
  'app.js : la pill active est mise en surbrillance');
assert(switchSub.includes("getElementById(id)") && switchSub.includes("style.display = shown.includes(id) ? '' : 'none'"),
  'app.js : les cartes hors sous-onglet sont masquées');
assert(src.includes("switchDashSub((getCur() || {}).dashSub || 'etat');"),
  'app.js : le sous-onglet mémorisé est appliqué au démarrage (état par défaut : Mon état)');

/* --- missions cliquables : bascule du sous-onglet --- */
const goTo = grabFn('goToMission');
assert(goTo.includes('CARD_DASH_SUB[cardId]') && goTo.includes('switchDashSub(CARD_DASH_SUB[cardId])'),
  'app.js : cliquer une mission de l\'Analyse bascule le bon sous-onglet');

/* --- styles --- */
assert(css.includes('.subtabs') && css.includes('.subtab-btn'), 'style.css : pills de sous-onglets stylées');
assert(css.includes('.subtab-btn.active'), 'style.css : la pill active est mise en évidence');
assert(css.includes('.dash-pane.sub-hidden'), 'style.css : le panneau inactif est masqué');

/* --- versions synchronisées --- */
const mv = src.match(/const APP_VERSION = '([^']+)'/);
const cv = sw.match(/const CACHE_NAME = 'passeport-altitude-([^']+)'/);
assert(mv && cv && mv[1] === cv[1], 'app.js/sw.js : versions synchronisées (' + (mv ? mv[1] : '?') + ')');
assert(src.includes("{ v: '" + mv[1] + "', t: \"Analyse : les 13 cartes"),
  'app.js : entrée CHANGELOG pour ' + mv[1] + ' (sous-onglets de l\'Analyse)');

console.log('=== TOUS LES TESTS DES SOUS-ONGLETS ANALYSE PASSENT ===');
