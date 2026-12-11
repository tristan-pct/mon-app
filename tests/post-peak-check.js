/**
 * Vérifie le suivi post-stage compact (pic de forme personnel) : saisie par
 * date précise + bouton Enregistrer, migration de l'ancien format par jour,
 * calcul du pic lissé sur 3 jours, garde-fous (≥ 3 jours), libellés textuels
 * des échelles, intégration dans la carte Surcompensation Retour Plaine (titre : Suivre ton retour en plaine) —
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
const statsSrc = 'const POST_PEAK_DAYS = 21;\n'
  + grabFn('postLogData') + '\n'
  + grabFn('postPeakOffsets') + '\n'
  + grabFn('postPeakStats');
const postPeakStats = vm.runInNewContext('(function(){' + statsSrc + ';\nreturn postPeakStats; })()');

let st = postPeakStats({ planEnd: '2026-07-10', postLog: { byDate: {
  '2026-07-11': { f: 2, j: 2 }, '2026-07-12': { f: 3, j: 3 }, '2026-07-13': { f: 5, j: 5 },
  '2026-07-14': { f: 5, j: 4 }, '2026-07-15': { f: 3, j: 3 }
} } });
assert(st.nDays === 5, '5 dates saisies comptées');
assert(st.peak === 3, 'pic détecté à J+3 (lissage 3 jours)');
assert(st.win[0] === 2 && st.win[1] === 4, 'fenêtre favorable J+2 → J+4');
assert(st.score === 10, 'score du pic = 10/10');

st = postPeakStats({ planEnd: '2026-07-10', postLog: { byDate: { '2026-07-11': { f: 5, j: 5 }, '2026-07-12': { f: 5, j: 5 } } } });
assert(st.peak === null && st.nDays === 2, 'moins de 3 jours : aucun pic estimé');

st = postPeakStats({ planEnd: '2026-07-10', postLog: { byDate: { '2026-07-11': { f: 4, j: 4 }, '2026-07-12': { f: 4 }, '2026-07-13': { j: 4 } } } });
assert(st.nDays === 1, 'saisie incomplète (forme seule ou jambes seule) non comptée');

st = postPeakStats({ planEnd: '2026-07-10', postLog: { byDate: { '2026-07-11': { f: 4, j: 4 }, '2026-07-12': { f: 4, j: 4 }, '2026-07-13': { f: 3, j: 3 } } } });
assert(st.peak === 1 && st.win[0] === 1 && st.win[1] === 2, 'fenêtre bornée à J+1 en début de suivi');

st = postPeakStats({ planEnd: '2026-07-10', postLog: { byDate: { '2026-08-15': { f: 5, j: 5 }, '2026-07-01': { f: 5, j: 5 }, '2026-07-05': { f: 5, j: 5 } } } });
assert(st.nDays === 0, 'dates hors fenêtre J+1 → J+21 exclues du calcul');

st = postPeakStats({});
assert(st.nDays === 0 && st.peak === null, 'profil sans postLog : aucun crash, aucun pic');

st = postPeakStats({ planEnd: '2026-07-10', postLog: { anchor: '2026-07-10', days: { 1: { f: 4, j: 4 }, 3: { f: 5, j: 5 } } } });
assert(st.nDays === 2, 'ancien format (jours) migré : jours comptés');

/* --- Migration de l'ancien format jours → dates --- */
const postLogData = vm.runInNewContext('(function(){ const POST_PEAK_DAYS = 21;\n' + grabFn('postLogData') + ';\nreturn postLogData; })()');
const mig = postLogData({ postLog: { anchor: '2026-07-10', days: { 1: { f: 4, j: 4 }, 3: { f: 5, j: 5 } } } });
assert(mig.byDate && mig.byDate['2026-07-11'] && mig.byDate['2026-07-13'], 'migration : J+1 → 2026-07-11 et J+3 → 2026-07-13');
assert(mig.days === undefined, 'migration : ancien format supprimé après conversion');
assert(!postLogData({}).byDate || Object.keys(postLogData({}).byDate).length === 0, 'profil vierge : structure byDate vide');

/* --- Saisie compacte type séance --- */
const savePostSens = grabFn('savePostSens');
assert(savePostSens.includes("'postDate'") && savePostSens.includes("'postForme'") && savePostSens.includes("'postJambes'"), 'enregistrement lit date, forme et jambes');
assert(savePostSens.includes('saveDB()'), 'chaque sensation est sauvegardée immédiatement');
assert(savePostSens.includes('Choisis d\\\'abord la date'), 'date manquante signalée');
assert(savePostSens.includes('Renseigne ta forme et tes jambes'), 'échelles incomplètes signalées');
assert(savePostSens.includes('pl.byDate[date]'), 'stockage par date précise');
assert(grabFn('deletePostDay').includes('renderPostPeak()'), 'suppression d\'une saisie par date possible');

const memorize = grabFn('memorizePostPeak');
assert(memorize.includes('au moins 3 jours'), 'mémorisation refusée sans au moins 3 jours');
assert(memorize.includes('peakHistory'), 'le pic est mémorisé dans peakHistory (inter-stages)');

const renderPostPeak = grabFn('renderPostPeak');
assert(renderPostPeak.includes("getElementById('postPeakBox')"), 'rendu dans postPeakBox');
assert(renderPostPeak.includes('hors fenêtre'), 'les saisies hors fenêtre sont signalées');
assert(renderPostPeak.includes('todayISO'), 'la saisie du jour est mise en évidence');

assert(/if \(idx === 3\) renderPostPeak\(\);/.test(src), 'renderPostPeak appelé à l\'ouverture du Dashboard');
assert(/updateStageBadge\(\);\n      renderPostPeak\(\);/.test(src), 'renderPostPeak appelé après chaque calcul (saveAndCompute)');
assert(src.includes('postLog: p.postLog || null'), 'le suivi post-stage est joint à l\'archive du stage');

/* --- HTML : section compacte dans la carte Surcompensation --- */
const iCard = html.indexOf('Suivre ton retour en plaine');
const iBox = html.indexOf('id="postPeakBox"');
/* v144 : l'Analyse est découpée en sous-onglets — la carte Surcompensation clôt « Mon état »,
   on borne donc le contenant par la fin de l'onglet Analyse (tab-nutrition). */
const iNext = html.indexOf('id="tab-nutrition"');
assert(iCard !== -1 && iBox !== -1 && iNext !== -1, 'index.html : ancrages présents');
assert(iBox > iCard && iBox < iNext, 'postPeakBox est dans la carte Suivre ton retour en plaine (Surcompensation)');
assert(html.includes('saisis la date du jour'), 'texte d\'introduction du suivi compact');
assert(html.includes('id="postDate"'), 'champ date de la sensation');
assert(html.includes('id="postForme"') && html.includes('id="postJambes"'), 'échelles forme et jambes');
assert(html.includes('onclick="savePostSens()"'), 'bouton + Enregistrer la sensation');
assert(html.includes('1 — Très mauvaise') && html.includes('5 — Très bonne'), 'libellés textuels de l\'échelle forme');
assert(html.includes('1 — Très lourdes') && html.includes('5 — Très fraîches'), 'libellés textuels de l\'échelle jambes');
assert(html.includes('data-sec="postPeak"'), 'pastille info ℹ dédiée au suivi post-stage');

assert(src.includes("postPeak: { t: 'Suivi post-stage"), 'fiche d\'explication postPeak enregistrée (SECTION_INFO)');
assert(src.includes("En dessous, le suivi post-stage te laisse noter tes sensations"), 'fiche surcompensation renvoie vers le suivi');

/* --- Version & cache --- */
const appV = (src.match(/const APP_VERSION = 'v(\d+)';/) || [])[1];
const cacheV = (sw.match(/passeport-altitude-v(\d+)/) || [])[1];
assert(!!appV, 'APP_VERSION versionnée');
assert(appV === cacheV, 'APP_VERSION et CACHE_NAME synchronisés (v' + appV + ')');
assert(src.includes("{ v: 'v113', t: 'Suivi post-stage compact"), 'changelog v113 renseigné');

console.log('=== TOUS LES TESTS POST-PEAK PASSENT ===');
