/**
 * Vérifie le suivi post-stage (pic de forme personnel) : calcul du pic lissé
 * sur 3 jours, garde-fous (≥ 3 jours), fenêtre bornée, intégration dans la
 * carte Surcompensation Retour Plaine et mémorisation inter-stages —
 * exécution : node tests/post-peak-check.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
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

/* --- postPeakStats exécuté isolément (pur, sans DOM) --- */
const statsSrc = 'const POST_PEAK_DAYS = 21;\n' + grabFn('postLogData') + '\n' + grabFn('postPeakStats');
const postPeakStats = vm.runInNewContext('(function(){' + statsSrc + ';\nreturn postPeakStats; })()');

let st = postPeakStats({ postLog: { anchor: '', days: {
  1: { f: 2, j: 2 }, 2: { f: 3, j: 3 }, 3: { f: 5, j: 5 }, 4: { f: 5, j: 4 }, 5: { f: 3, j: 3 }
} } });
assert(st.nDays === 5, '5 jours saisis comptés');
assert(st.peak === 3, 'pic détecté à J+3 (lissage 3 jours)');
assert(st.win[0] === 2 && st.win[1] === 4, 'fenêtre favorable J+2 → J+4');
assert(st.score === 10, 'score du pic = 10/10');

st = postPeakStats({ postLog: { anchor: '', days: { 1: { f: 5, j: 5 }, 2: { f: 5, j: 5 } } } });
assert(st.peak === null && st.nDays === 2, 'moins de 3 jours : aucun pic estimé');

st = postPeakStats({ postLog: { anchor: '', days: { 1: { f: 4, j: 4 }, 2: { f: 4 }, 3: { j: 4 } } } });
assert(st.nDays === 1, 'jour incomplet (forme seule ou jambes seule) non compté');

st = postPeakStats({ postLog: { anchor: '', days: { 1: { f: 4, j: 4 }, 2: { f: 4, j: 4 }, 3: { f: 3, j: 3 } } } });
assert(st.peak === 1 && st.win[0] === 1 && st.win[1] === 2, 'fenêtre bornée à J+1 en début de suivi');

st = postPeakStats({});
assert(st.nDays === 0 && st.peak === null, 'profil sans postLog : aucun crash, aucun pic');

/* --- Garde-fous et intégration --- */
const setPostSens = grabFn('setPostSens');
assert(setPostSens.includes('saveDB()'), 'chaque sensation est sauvegardée immédiatement');
assert(setPostSens.includes("pl.anchor = p.planEnd"), 'le suivi est ancré à la date de fin du stage');

const memorize = grabFn('memorizePostPeak');
assert(memorize.includes('au moins 3 jours'), 'mémorisation refusée sans au moins 3 jours');
assert(memorize.includes('peakHistory'), 'le pic est mémorisé dans peakHistory (inter-stages)');

const renderPostPeak = grabFn('renderPostPeak');
assert(renderPostPeak.includes("getElementById('postPeakBox')"), 'rendu dans postPeakBox');
assert(renderPostPeak.includes("phase === 'post' && sc.day === d"), 'le jour courant post-stage est mis en évidence');

assert(/if \(idx === 3\) renderPostPeak\(\);/.test(src), 'renderPostPeak appelé à l\'ouverture du Dashboard');
assert(/updateStageBadge\(\);\n      renderPostPeak\(\);/.test(src), 'renderPostPeak appelé après chaque calcul (saveAndCompute)');
assert(src.includes("Les dates du stage ont changé : effacer les sensations post-stage saisies ?"), 'changement de dates de stage : demande avant d\'effacer le suivi');
assert(src.includes('postLog: p.postLog || null'), 'le suivi post-stage est joint à l\'archive du stage');

/* --- HTML : section dans la carte Surcompensation --- */
const iCard = html.indexOf('Surcompensation Retour Plaine');
const iBox = html.indexOf('id="postPeakBox"');
const iNext = html.indexOf('id="dashBilan"');
assert(iCard !== -1 && iBox !== -1 && iNext !== -1, 'index.html : ancrages présents');
assert(iBox > iCard && iBox < iNext, 'postPeakBox est dans la carte Surcompensation Retour Plaine');
assert(html.includes('Détermine ton pic de forme personnel pour les prochains stages'), 'texte d\'introduction du suivi post-stage');
assert(html.includes('data-sec="postPeak"'), 'pastille info ℹ dédiée au suivi post-stage');

assert(src.includes("postPeak: { t: 'Suivi post-stage"), 'fiche d\'explication postPeak enregistrée (SECTION_INFO)');
assert(src.includes("En dessous, le suivi post-stage te laisse noter tes sensations"), 'fiche surcompensation renvoie vers le suivi');

/* --- Version & cache --- */
assert(src.includes("const APP_VERSION = 'v111';"), 'APP_VERSION bumpé en v111');
assert(src.includes("{ v: 'v111', t: 'Suivi post-stage"), 'changelog v111 renseigné');
assert(sw.includes("const CACHE_NAME = 'passeport-altitude-v111';"), 'cache service worker bumpé en v111');

console.log('=== TOUS LES TESTS POST-PEAK PASSENT ===');
