/**
 * Vérifie que les séances importées en FIT sans relevé matinal ne reçoivent
 * plus de valeurs fictives (SpO2, FCR, LnRMSSD, poids) — exécution :
 * node tests/session-optional-check.js
 */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const calcSrc = fs.readFileSync(path.join(__dirname, '..', 'calc.js'), 'utf8').replace(/\r\n/g, '\n');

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

const addFitSession = grabFn('addFitSession');

assert(!addFitSession.includes('spo2: 95'), 'aucune SpO2 fictive dans addFitSession');
assert(!addFitSession.includes('rhr: p.rhrBase'), 'aucun FCR fictif dans addFitSession');
assert(!addFitSession.includes('hrv: p.hrvBase'), 'aucune LnRMSSD fictive dans addFitSession');
assert(!addFitSession.includes('wt: p.weight'), 'aucun poids fictif dans addFitSession');
assert(!addFitSession.includes('lls: 0, llsSleep: 0'), 'aucun Lake Louise fictif dans addFitSession');
assert(addFitSession.includes('{ day, hypHours: 0 }'), 'entrée session-seule minimale { day, hypHours: 0 }');
assert(addFitSession.includes('entry.dur = s.durMin'), 'la séance (durée/RPE/milieu/FIT) reste enregistrée');

assert(calcSrc.includes('l.hypHours != null ? l.hypHours : 24'), 'dose hypoxique : hypHours 0 honoré, fallback 24 h seulement si champ absent');
assert(!/l\.hypHours \|\| 24/.test(calcSrc), 'plus de || 24 qui écraserait hypHours 0');

const saveAndCompute = grabFn('saveAndCompute');
assert(saveAndCompute.includes('l.spo2 != null'), 'KPI : moyennes calculées sur les valeurs mesurées uniquement');
assert(saveAndCompute.includes('hasMorning'), 'score du jour basé sur les marqueurs matinaux réels');

console.log('=== TOUS LES TESTS SESSION-OPTIONNEL PASSENT ===');
