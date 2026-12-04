/**
 * Tests du module Calc — exécution : node tests/calc.test.js
 * Couvre : PiO2 + hypothèses, équivalent normobare, Lake Louise 2018,
 * dépistage AMS, validation stricte du journal, dose par modalité,
 * zones de référence, allure, préférences de disposition, migration v2.
 */
const Calc = require('../calc.js');

let failures = 0;
let count = 0;

function assert(cond, label) {
  count++;
  if (cond) {
    console.log('  ✓ ' + label);
  } else {
    failures++;
    console.error('  ✗ ' + label);
  }
}

function approx(actual, expected, tolerance, label) {
  assert(Math.abs(actual - expected) <= tolerance, `${label} (reçu ${actual}, attendu ≈ ${expected})`);
}

function eq(actual, expected, label) {
  assert(actual === expected, `${label} (reçu ${JSON.stringify(actual)}, attendu ${JSON.stringify(expected)})`);
}

/* ---------------- PiO2 & hypothèses ---------------- */
console.log('calcPiO2 + hypothèses');
{
  const sea = Calc.calcPiO2(0);
  approx(sea.pb, 760, 1, 'PB à 0 m ≈ 760 mmHg');
  approx(sea.pio2, 149, 1, 'PiO2 à 0 m ≈ 149 mmHg');
  const f1850 = Calc.calcPiO2(1850);
  assert(f1850.pb > 600 && f1850.pb < 620, `PB à 1850 m entre 600 et 620 mmHg (${f1850.pb})`);
  assert(f1850.pio2 < sea.pio2, 'PiO2 diminue avec l’altitude');
  const f3000 = Calc.calcPiO2(3000);
  assert(f3000.pio2 < f1850.pio2, 'PiO2 à 3000 m < PiO2 à 1850 m');
  eq(Calc.calcPiO2(-5), null, 'altitude négative → null');
  eq(Calc.calcPiO2(20000), null, 'altitude hors domaine → null');
  eq(Calc.calcPiO2('abc'), null, 'entrée non numérique → null');
  assert(Calc.PIO2_ASSUMPTIONS.ph2o === 47, 'PH2O = 47 mmHg documenté');
  assert(Calc.PIO2_ASSUMPTIONS.fio2Pct === 20.93, 'FiO2 = 20,93 % documentée');
  assert(typeof Calc.PIO2_ASSUMPTIONS.source === 'string' && Calc.PIO2_ASSUMPTIONS.source.length > 10, 'source citée dans les hypothèses');
  assert(typeof Calc.PIO2_ASSUMPTIONS.limits === 'string' && Calc.PIO2_ASSUMPTIONS.limits.length > 10, 'limites documentées');
}

console.log('normobaricEquivalentAlt');
{
  const fio = 15.3;
  const alt = Calc.normobaricEquivalentAlt(fio);
  assert(alt > 2000 && alt < 3500, `FiO2 15,3 % → altitude équivalente plausible (${alt} m)`);
  const check = Calc.calcPiO2(alt);
  const pio2Normobaric = (760 - 47) * (fio / 100);
  approx(check.pio2, pio2Normobaric, 2, 'équivalence PiO2 cohérente dans les deux sens');
  eq(Calc.normobaricEquivalentAlt(20.93), 0, 'FiO2 ambiante → 0 m');
  eq(Calc.normobaricEquivalentAlt(0), null, 'FiO2 nulle → null');
  eq(Calc.normobaricEquivalentAlt(25), null, 'FiO2 > 20,93 % → null');
  eq(Calc.normobaricEquivalentAlt('x'), null, 'entrée invalide → null');
}

/* ---------------- Lake Louise 2018 ---------------- */
console.log('lakeLouiseTotal (Roach 2018, 4 symptômes 0–3, sommeil exclu)');
{
  eq(Calc.lakeLouiseTotal(0, 0, 0, 0), 0, 'aucun symptôme → 0');
  eq(Calc.lakeLouiseTotal(3, 3, 3, 3), 12, 'symptômes max → 12');
  eq(Calc.lakeLouiseTotal(2, 1, 0, 0), 3, '2+1+0+0 → 3');
  eq(Calc.lakeLouiseTotal(1, 1, 1, 1), 4, '1+1+1+1 → 4');
  eq(Calc.lakeLouiseTotal(null, 1, 1, 1), null, 'symptôme manquant → null (pas de valeur inventée)');
  eq(Calc.lakeLouiseTotal(4, 0, 0, 0), null, 'valeur hors échelle → null');
  eq(Calc.lakeLouiseTotal('2', '1', '0', '0'), 3, 'chaînes numériques acceptées');
}

console.log('amsScreening (total ≥ 3 ET céphalées ≥ 1)');
{
  eq(Calc.amsScreening(3, 1), true, 'total 3 + céphalées 1 → dépistage positif');
  eq(Calc.amsScreening(5, 2), true, 'total 5 + céphalées 2 → positif');
  eq(Calc.amsScreening(3, 0), false, 'total 3 sans céphalées → non positif (critère céphalées)');
  eq(Calc.amsScreening(2, 2), false, 'total 2 avec céphalées → non positif (seuil 3)');
  eq(Calc.amsScreening(12, 3), true, 'total 12 → positif');
  eq(Calc.amsScreening(null, 1), null, 'total inconnu → null (pas de diagnostic inventé)');
  eq(Calc.amsScreening(3, 4), null, 'céphalées hors échelle → null');
}

/* ---------------- Validation stricte du journal ---------------- */
console.log('validateLog (validation stricte, jamais de valeur || défaut)');
{
  const valid = Calc.validateLog({
    day: 1, spo2: 94, rhr: 53, rmssd: 75, weight: 72.0, hypHours: 24, sleepAlt: 1850,
    dur: 90, rpe: 4, modality: 'hypobaric'
  });
  assert(valid.ok, 'journée complète valide → ok');
  eq(valid.data.modality, 'hypobaric', 'modalité explicite conservée');

  const missing = Calc.validateLog({ day: 1 });
  assert(!missing.ok, 'champs requis manquants → refus');
  const missingFields = missing.errors.map(e => e.field);
  ['spo2', 'rhr', 'rmssd', 'weight', 'hypHours', 'sleepAlt'].forEach(f =>
    assert(missingFields.includes(f), `champ requis signalé : ${f}`));

  const empty = Calc.validateLog({ day: '', spo2: '  ', rhr: null, rmssd: undefined, weight: 72, hypHours: 24, sleepAlt: 1850 });
  assert(!empty.ok, 'valeurs vides/nulles → refus');
  assert(empty.errors.length >= 3, `une erreur par champ vide (${empty.errors.length} erreurs)`);

  const nan = Calc.validateLog({ day: 'abc', spo2: 'quatre-vingt', rhr: NaN, rmssd: 75, weight: 72, hypHours: 24, sleepAlt: 1850 });
  assert(!nan.ok && nan.errors.some(e => e.field === 'day'), 'non numérique → refus explicite');

  const oob = Calc.validateLog({ day: 1, spo2: 120, rhr: 15, rmssd: 900, weight: 400, hypHours: 30, sleepAlt: 9000 });
  assert(!oob.ok, 'hors limites → refus');
  const oobFields = oob.errors.map(e => e.field);
  ['spo2', 'rhr', 'rmssd', 'weight', 'hypHours', 'sleepAlt'].forEach(f =>
    assert(oobFields.includes(f), `hors limites signalé : ${f}`));

  const int = Calc.validateLog({ day: 1.5, spo2: 94.5, rhr: 53, rmssd: 75, weight: 72, hypHours: 24, sleepAlt: 1850.5 });
  assert(!int.ok, 'entiers requis (day, spo2, sleepAlt) → refus si décimal');

  const badMod = Calc.validateLog({ day: 1, spo2: 94, rhr: 53, rmssd: 75, weight: 72, hypHours: 24, sleepAlt: 1850, modality: 'chambre' });
  assert(!badMod.ok && badMod.errors.some(e => e.field === 'modality'), 'modalité inconnue → refus');

  const defMod = Calc.validateLog({ day: 2, spo2: 93, rhr: 52, rmssd: 80, weight: 71.5, hypHours: 24, sleepAlt: 2000 });
  eq(defMod.data.modality, 'hypobaric', 'modalité absente → hypobaric par défaut (documenté)');

  const incoherent = Calc.validateLog({ day: 1, spo2: 94, rhr: 53, rmssd: 75, lnRmssd: 3.0, weight: 72, hypHours: 24, sleepAlt: 1850 });
  assert(!incoherent.ok && incoherent.errors.some(e => e.field === 'lnRmssd'), 'lnRmssd incohérent avec RMSSD (ms) → refus');

  const coherent = Calc.validateLog({ day: 1, spo2: 94, rhr: 53, rmssd: 75, lnRmssd: Math.log(75).toFixed(3), weight: 72, hypHours: 24, sleepAlt: 1850 });
  assert(coherent.ok, 'lnRmssd = ln(RMSSD) → ok');
  assert(typeof coherent.errors === 'object' && Array.isArray(coherent.errors), 'erreurs sous forme de liste exploitable (affichage sans effacement)');
}

/* ---------------- Dose par modalité ---------------- */
console.log('exposureDoseKmh (altitude × durée, par modalité, sans prédiction)');
{
  const empty = Calc.exposureDoseKmh([]);
  approx(empty.total, 0, 0.001, 'journal vide → 0 km·h');

  const d = Calc.exposureDoseKmh([
    { sleepAlt: 2000, hypHours: 24, modality: 'hypobaric' },
    { sleepAlt: 1500, hypHours: 10, modality: 'normobaric' },
    { sleepAlt: 1850, hypHours: 12, modality: 'mixed' }
  ]);
  approx(d.hypobaric, 48, 0.01, 'hypobare : 2000 m × 24 h = 48 km·h');
  approx(d.normobaric, 15, 0.01, 'normobare : 1500 m × 10 h = 15 km·h');
  approx(d.mixed, 22.2, 0.01, 'mixte : 1850 m × 12 h = 22,2 km·h');
  approx(d.total, 85.2, 0.01, 'total = somme des modalités');

  const compat = Calc.exposureDoseKmh([{ alt: 2320, hypHours: 10 }]);
  approx(compat.total, 23.2, 0.01, 'format v1 (alt) compatibilité : 2320 m × 10 h = 23,2 km·h');

  const def = Calc.exposureDoseKmh([{ sleepAlt: 1000, hypHours: 5 }]);
  approx(def.hypobaric, 5, 0.01, 'modalité absente → comptée en hypobare (documenté)');

  const invalid = Calc.exposureDoseKmh([{ sleepAlt: -100, hypHours: 5 }, { sleepAlt: 1000, hypHours: 'x' }]);
  approx(invalid.total, 0, 0.001, 'entrées invalides ignorées (pas d’invention)');
}

/* ---------------- Zones de référence ---------------- */
console.log('referenceZones (zones de plaine, sans recalibration altitude)');
{
  const zones = Calc.referenceZones(380);
  eq(zones.length, 5, '5 zones');
  approx(zones[3].min, 380 * 0.83, 0.05, 'Z4 min = 83 % PMA');
  approx(zones[3].max, 380 * 0.92, 0.05, 'Z4 max = 92 % PMA');
  eq(Calc.referenceZones(0), null, 'référence invalide → null');
  eq(Calc.referenceZones(-5), null, 'référence négative → null');
  const z2 = Calc.referenceZones(20)[1];
  approx(z2.min, 11.2, 0.05, 'VMA 20 km/h → Z2 min 11,2 km/h');
}

console.log('formatPace');
{
  eq(Calc.formatPace(0), '--:--', 'allure invalide → --:--');
  eq(Calc.formatPace(-3), '--:--', 'allure négative → --:--');
  eq(Calc.formatPace('x'), '--:--', 'allure non numérique → --:--');
  eq(Calc.formatPace(12), '5:00/km', '12 km/h → 5:00/km');
  eq(Calc.formatPace(20), '3:00/km', '20 km/h → 3:00/km');
  eq(Calc.formatPace(12.51), '4:48/km', '12,51 km/h → 4:48/km (47,77 s arrondi à 48)');
  eq(Calc.formatPace(6.01), '9:59/km', '6,01 km/h → 9:59/km (pas de 60 s)');
}

/* ---------------- Préférences de disposition ---------------- */
console.log('normalizeLayout (réorganisation, masquage, presets, reset)');
{
  const order = ['a', 'b', 'c', 'd'];
  const def = Calc.normalizeLayout(null, order);
  eq(def.order.join(','), 'a,b,c,d', 'null → ordre par défaut');
  eq(def.hidden.length, 0, 'null → rien de masqué');
  eq(def.view, 'athlete', 'null → vue sportif');

  const custom = Calc.normalizeLayout({ order: ['c', 'a'], hidden: ['b'], collapsed: ['d'], customize: true, view: 'coach' }, order);
  eq(custom.order.join(','), 'c,a,b,d', 'blocs inconnus ignorés, manquants réajoutés à la fin');
  eq(custom.hidden.join(','), 'b', 'masquage conservé');
  eq(custom.collapsed.join(','), 'd', 'repli conservé');
  eq(custom.view, 'coach', 'vue entraîneur conservée');

  const dirty = Calc.normalizeLayout({ order: ['x', 'a', 'a', 'c'], hidden: ['zz', 'b'], collapsed: 'b' }, order);
  eq(dirty.order.join(','), 'a,c,b,d', 'doublons et inconnus purgés');
  eq(dirty.hidden.join(','), 'b', 'masquage d’ids inconnus purgé');
  eq(dirty.collapsed.length, 0, 'repli de type invalide → défaut vide');

  const preset = Calc.LAYOUT_PRESETS.coach;
  const norm = Calc.normalizeLayout(preset, Calc.LAYOUT_PRESETS.athlete.order);
  eq(norm.view, 'coach', 'preset entraîneur normalisé');
  assert(norm.order.length === Calc.LAYOUT_PRESETS.athlete.order.length, 'preset : tous les blocs présents');
  assert(norm.hidden.includes('cardBlood') === false, 'preset coach : biologie visible');
}

/* ---------------- Migration v2 ---------------- */
console.log('migrateProfile (v1 → v2, additive et réversible)');
{
  const v1 = {
    athleteName: 'Test', sleepAlt: 1850,
    logs: [
      { day: 1, spo2: 91, rhr: 55, hrv: 4.2, wt: 72, hypHours: 24, alt: 1850, dur: 60, rpe: 3, srpe: 180, lls: 2 },
      { day: 2, spo2: 92, rhr: 54, hrv: 4.3, wt: 71.8, hypHours: 24, alt: 1850, dur: 75, rpe: 4, srpe: 300, lls: 5, llsSleep: 2 }
    ]
  };
  const v2 = Calc.migrateProfile(v1);
  eq(v2.schemaVersion, 2, 'schemaVersion = 2');

  eq(v2.logs[0].llsLegacy, 2, 'ancien total conservé (llsLegacy) pour réversibilité');
  eq(v2.logs[0].llsSymptoms, 2, 'lls 2 sans sommeil connu → llsSymptoms = 2 (approximation documentée)');
  eq(v2.logs[1].llsSymptoms, 3, 'total 5 avec sommeil 2 → llsSymptoms = 3');
  eq(v2.logs[1].llsSleep, 2, 'sommeil séparé conservé');
  assert(v2.logs[0].lls === 2, 'champ historique lls intact (aucune donnée supprimée)');

  assert(Math.abs(v2.logs[0].rmssd - Math.exp(4.2)) < 0.1, 'hrv (log) → rmssd = exp(4,2) ms');
  eq(v2.logs[0].lnRmssd, 4.2, 'lnRmssd sans unité conservé');
  eq(v2.logs[0].modality, 'hypobaric', 'modalité par défaut hypobare');
  eq(v2.logs[0].sleepAlt, 1850, 'sleepAlt dédoublé de alt');
  eq(v2.logs[0].alt, 1850, 'champ alt d’origine conservé');

  const again = Calc.migrateProfile(v2);
  approx(again.logs[0].rmssd, v2.logs[0].rmssd, 0.001, 'migration idempotente (pas de double application)');
  eq(again.schemaVersion, 2, 're-migration stable');

  eq(Calc.migrateProfile(null).schemaVersion, 2, 'profil null → défaut v2 sans crash');
  eq(Calc.migrateProfile({}).schemaVersion, 2, 'profil vide → défaut v2 sans crash');
}

console.log('');
if (failures > 0) {
  console.error(`ÉCHEC : ${failures}/${count} tests en erreur`);
  process.exit(1);
} else {
  console.log(`OK : ${count} tests passés`);
}
