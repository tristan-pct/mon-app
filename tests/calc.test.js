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

/* ---------------- Score de suivi (aptitude) ---------------- */

console.log('\n--- Score de suivi : transparence et données manquantes ---');

const EMPTY_PROFILE = {};

const baseProfile = {
  athleteName: 'Test', sport: 'W', refPerf: 380, weight: 70,
  rhrBase: 48, lnRmssdBase: 4.4, checklist: { c1: true, c2: true, c3: true, c4: true, c5: true }
};

const mkLog = (day, over) => Object.assign({
  day, spo2: 95, rhr: 48, rmssd: 80, lnRmssd: +Math.log(80).toFixed(3), wt: 70,
  hypHours: 24, sleepAlt: 1850, modality: 'hypobaric', dur: 60, rpe: 3,
  srpe: 180, llsSymptoms: 0, llsHead: 0, llsSleep: 0, demo: false
}, over);

(function testEmptyLogs() {
  const r = Calc.computeAptitudeScore(baseProfile, []);
  eq(r.score, null, 'aucun relevé réel → score null');
  eq(r.coverage, 0, 'couverture 0 %');
  eq(r.missing.length, 5, '5 sous-scores listés comme manquants');
  assert(r.missing.every(m => typeof m.howToComplete === 'string' && m.howToComplete.length > 0),
    'chaque donnée manquante indique comment la compléter');
  assert(r.method && typeof r.method.weights === 'string', 'méthode documentée (pondérations)');
})();

(function testGoodData() {
  const logs = [1, 2, 3, 4, 5, 6, 7].map(d => mkLog(d, { spo2: 95, rhr: 48, llsSymptoms: 0 }));
  const r = Calc.computeAptitudeScore(baseProfile, logs);
  eq(r.score, 100, 'données favorables → score 100');
  eq(r.subscores.length, 5, '5 sous-scores présents');
  eq(r.missing.length, 0, 'aucun sous-score manquant');
  eq(r.coverage, 100, 'couverture 100 %');
  eq(r.verdict.label, 'Suivi solide', 'verdict non alarmiste « Suivi solide »');
  assert(r.factors.length >= 5, 'facteurs explicatifs listés pour chaque sous-score');
})();

(function testMissingProfileData() {
  const logs = [mkLog(1), mkLog(2), mkLog(3)];
  const r = Calc.computeAptitudeScore(EMPTY_PROFILE, logs);
  const ids = r.subscores.map(s => s.id);
  assert(!ids.includes('recovery'), 'sans base FCR/RMSSD → sous-score récupération exclu (pas de valeur fictive)');
  assert(!ids.includes('stability'), 'sans poids de base → sous-score stabilité exclu');
  assert(r.missing.some(m => m.id === 'recovery') && r.missing.some(m => m.id === 'stability'),
    'sous-scores exclus listés dans missing');
  assert(r.score !== null && r.coverage < 100, 'score calculé sur les sous-scores disponibles');
})();

(function testScreeningCapsSymptoms() {
  const logs = [mkLog(1), mkLog(2), mkLog(3, { llsSymptoms: 6, llsHead: 2 })];
  const r = Calc.computeAptitudeScore(baseProfile, logs);
  const sym = r.subscores.find(s => s.id === 'symptoms');
  assert(sym && sym.value <= 20, 'dépistage positif → sous-score symptômes plafonné à 20');
  assert(r.score <= 45, 'dépistage positif → score total plafonné à 45 (règle produit documentée)');
  assert(r.factors.some(f => /plafond/i.test(f)), 'le plafond apparaît dans les facteurs explicatifs');
  assert(/plafonné à 45/.test(r.method.capRule), 'règle de plafond documentée dans la méthode');
  assert(r.verdict.label !== 'Diagnostic', 'aucun verdict médical');
  assert(/suivi/i.test(r.method.disclaimer), 'score présenté comme indicateur de suivi');
})();

(function testHighSymptomsNotAlarming() {
  const logs = [mkLog(1), mkLog(2), mkLog(3, { llsSymptoms: 9, llsHead: 3, spo2: 89 })];
  const r = Calc.computeAptitudeScore(baseProfile, logs);
  assert(r.score < 50 && r.score >= 0, 'plusieurs signaux → score bas');
  assert(!/interdit|dangereux|interrompre impérativement/i.test(r.verdict.text),
    'verdict non alarmiste (pas d\u2019interdiction)');
  assert(/discus|allègement/i.test(r.verdict.text), 'verdict orienté discussion/allègement');
})();

(function testDemoExcluded() {
  const logs = [mkLog(1), mkLog(2, { demo: true }), mkLog(3, { demo: true })];
  const r = Calc.computeAptitudeScore(baseProfile, logs);
  const acclim = r.subscores.find(s => s.id === 'acclim');
  assert(acclim && /1 relevé/.test(acclim.detail), 'entrées de démonstration exclues du score');
})();

/* ---------------- Recommandations ---------------- */

console.log('\n--- Recommandations : déclencheurs, rôles, limites ---');

(function testInsufficientData() {
  const r = Calc.buildRecommendations(baseProfile, [mkLog(1)], 'athlete');
  assert(r.some(x => x.id === 'insufficient-data'), 'moins de 3 relevés → recommandation « données insuffisantes »');
  assert(!r.some(x => x.category === 'training' && /intensité|séance/i.test(x.title)),
    'aucune recommandation de tendance sans données suffisantes');
  assert(r.every(x => x.why && x.why.length > 0), 'chaque recommandation explique les données déclencheuses');
})();

(function testPositiveScreening() {
  const logs = [mkLog(1), mkLog(2), mkLog(3, { llsSymptoms: 5, llsHead: 2 })];
  const r = Calc.buildRecommendations(baseProfile, logs, 'athlete');
  const ams = r.find(x => x.id === 'ams-screening');
  assert(!!ams && ams.category === 'health', 'dépistage positif → catégorie santé, jamais entraînement');
  assert(/pas un diagnostic/.test(ams.text), 'rappel « pas un diagnostic »');
  assert(!r.some(x => /poursuivre l[ae']?\s*s[ée]ance intense|maintenir l.intensit[ée]/i.test(x.text + x.title)),
    'aucune incitation à poursuivre malgré les symptômes');
  assert(/Roach/.test(ams.source), 'source Roach 2018 citée');
})();

(function testTrendOnlyWithEnoughData() {
  const logs3 = [mkLog(1, { spo2: 95 }), mkLog(2, { spo2: 95 }), mkLog(3, { spo2: 91 })];
  assert(!Calc.buildRecommendations(baseProfile, logs3, 'athlete').some(x => x.id === 'spo2-downtrend'),
    'baisse SpO₂ sur 3 relevés seulement → pas de règle de tendance (≥ 4 requis)');
  const logs5 = [mkLog(1, { spo2: 95 }), mkLog(2, { spo2: 95 }), mkLog(3, { spo2: 94 }), mkLog(4, { spo2: 93 }), mkLog(5, { spo2: 91 })];
  assert(Calc.buildRecommendations(baseProfile, logs5, 'athlete').some(x => x.id === 'spo2-downtrend'),
    'baisse SpO₂ sur ≥ 4 relevés → tendance signalée');
})();

(function testNoSupplementation() {
  const logs = [mkLog(1), mkLog(2), mkLog(3, { wt: 68 })];
  const all = [
    ...Calc.buildRecommendations({ ...baseProfile, crp: 2, ferritin: 20 }, logs, 'athlete'),
    ...Calc.buildRecommendations(baseProfile, logs, 'coach')
  ];
  assert(all.every(x => !/fer élémentaire|bisglycinate|vitamine C|complément|supplément|dosage|mg de fer/i.test(x.title + x.text)),
    'aucune recommandation de supplémentation ou de traitement');
  assert(all.every(x => ['preparation', 'observed', 'training', 'health'].includes(x.category)),
    'catégories limitées à preparation/observed/training/health');
})();

(function testAudienceFiltering() {
  const logs = [mkLog(1), mkLog(2), mkLog(3)];
  const athleteRecs = Calc.buildRecommendations(baseProfile, logs, 'athlete');
  const coachRecs = Calc.buildRecommendations(baseProfile, logs, 'coach');
  assert(!athleteRecs.some(x => x.id === 'coach-gaps'), 'vue sportif → pas de recommandations entraîneur');
  assert(coachRecs.some(x => x.audience === 'coach'), 'vue entraîneur → recommandations dédiées présentes');
})();

(function testMissingBasePrompted() {
  const r = Calc.buildRecommendations(EMPTY_PROFILE, [mkLog(1), mkLog(2), mkLog(3)], 'athlete');
  assert(r.some(x => x.id === 'profile-incomplete'), 'profil sans bases → recommandation de complétion');
})();

/* ---------------- Badges ---------------- */

console.log('\n--- Badges sans pression ---');

(function testBadges() {
  const b0 = Calc.computeBadges(EMPTY_PROFILE, [], {});
  assert(b0.every(x => x.earned === false), 'profil vide → aucun badge gagné');
  assert(b0.every(x => !/SpO2|altitude plus longue|tolérance/i.test(x.desc)), 'aucun badge lié à la tolérance aux symptômes');

  const b1 = Calc.computeBadges(baseProfile, [mkLog(1), mkLog(2), mkLog(3), mkLog(4), mkLog(5)], { biblioRead: true });
  const earned = b1.filter(x => x.earned).map(x => x.id);
  assert(earned.includes('checklist'), 'badge checklist gagné (5/5)');
  assert(earned.includes('first-log'), 'badge premier relevé gagné');
  assert(earned.includes('profile'), 'badge profil complet gagné');
  assert(earned.includes('biblio'), 'badge bibliographie consultée gagné');

  const demoLogs = [mkLog(1, { demo: true }), mkLog(2, { demo: true }), mkLog(3, { demo: true }), mkLog(4, { demo: true }), mkLog(5, { demo: true })];
  const b2 = Calc.computeBadges(baseProfile, demoLogs, {});
  assert(!b2.find(x => x.id === 'first-log').earned, 'les relevés de démonstration ne gagnent pas de badges');
})();

/* ---------------- Projection de stage ---------------- */

console.log('\n--- Projection de stage (simulation) ---');

(function testProjectionHypobaric() {
  const r = Calc.stageProjection({ sleepAlt: 1850, trainAlt: 1200, days: 7, modality: 'hypobaric', hoursPerDay: 24 });
  assert(r !== null, 'scénario hypobare valide → projection');
  eq(r.days.length, 7, '7 jours projetés');
  eq(r.days[6].cumDose, 1850 * 24 * 7 / 1000, 'dose cumulée J7 = alt × h × j ÷ 1000');
  eq(r.days[0].pio2Sleep, Calc.calcPiO2(1850).pio2, 'PiO₂ du jour = PiO₂(altitude)');
  eq(r.doseTotal.total, 1850 * 24 * 7 / 1000, 'total dose cohérent');
  assert(r.assumptions && /atmosph.re/i.test(r.assumptions.model), 'hypothèses du modèle incluses');
})();

(function testProjectionNormobaric() {
  const eqAlt = Calc.normobaricEquivalentAlt(15.4);
  const r = Calc.stageProjection({ sleepAlt: null, trainAlt: null, days: 5, modality: 'normobaric', fio2Norm: 15.4, hoursPerDay: 10 });
  assert(r !== null, 'scénario normobare valide avec FiO₂');
  eq(r.days[0].effSleepAlt, eqAlt, 'altitude effective = équivalent normobare de la FiO₂');
  assert(/hypoth.se/i.test(r.note), 'note d\u2019hypothèse affichée pour l\u2019équivalence');
})();

(function testProjectionInvalid() {
  eq(Calc.stageProjection({ sleepAlt: 1850, days: 0 }), null, '0 jour → null');
  eq(Calc.stageProjection({ sleepAlt: 1850, days: 400 }), null, '> 365 jours → null');
  eq(Calc.stageProjection({ days: 5, modality: 'normobaric', fio2Norm: 25 }), null, 'FiO₂ hors domaine → null');
  eq(Calc.stageProjection({ sleepAlt: 1850, days: 5, hoursPerDay: 30 }), null, 'heures/jour > 24 → null');
  assert(Calc.stageProjection({ sleepAlt: 1850, trainAlt: 1200, days: 3 }).days[0].effTrainAlt === 1200,
    'altitude d\u2019entraînement distincte conservée dans la projection');
})();


console.log('\n--- Préparation biologique : complétion, intervalles, prescriptions ---');
(function testBioReadinessEmpty() {
  const r = Calc.computeBioReadiness({});
  eq(r.presentCount, 0, 'profil vide → 0 marqueur renseigné');
  eq(r.missing.length, 6, '6 marqueurs listés comme manquants');
  eq(r.complete, false, 'bilan incomplet');
  eq(r.total, 6, 'total = 6 marqueurs');
  assert(r.missing.every(m => m.label && m.unit), 'chaque manquant a un label et une unité');
})();

(function testBioReadinessComplete() {
  const p = { sex: 'M', ferritin: 65, hb: 14.8, cst: 28, crp: 1.2, retic: 1.1, stfr: 1.4 };
  const r = Calc.computeBioReadiness(p);
  eq(r.presentCount, 6, 'bilan complet → 6/6');
  eq(r.flags.length, 0, 'aucun marqueur hors intervalle');
  eq(r.complete, true, 'complete = true');
  eq(r.suggestions.length, 1, 'une suggestion (statut fer)');
  eq(r.suggestions[0].key, 'fer-ok', 'suggestion fer-ok si réserves suffisantes');
  assert(/m.decision|médecin|professionnel/i.test(r.suggestions[0].text), 'la décision médicale reste mentionnée');
})();

(function testBioReadinessSexRanges() {
  const m = Calc.computeBioReadiness({ sex: 'M', hb: 16.8 });
  const f = Calc.computeBioReadiness({ sex: 'F', hb: 16.8 });
  assert(!m.flags.some(x => x.key === 'hb'), 'Hb 16,8 dans l\u2019intervalle usuel homme');
  assert(f.flags.some(x => x.key === 'hb'), 'Hb 16,8 hors intervalle usuel femme');
  assert(f.flags[0].text.includes('discuter') || /discuter|professionnel/.test(f.flags[0].text), 'hors intervalle → à discuter, pas un diagnostic');
})();

(function testBioReadinessFlags() {
  const r = Calc.computeBioReadiness({ sex: 'M', ferritin: 65, hb: 14.8, cst: 28, crp: 8, retic: 1.1, stfr: 1.4 });
  assert(r.flags.some(x => x.key === 'crp'), 'CRP 8 → hors intervalle signalé');
  assert(r.crpNote && /ferritine/i.test(r.crpNote), 'CRP élevée → note sur la ferritine potentiellement faussée');
  eq(r.suggestions[0].key, 'inflammation', 'CRP élevée → suggestion inflammation en tête');
})();

(function testBioPrescriptionsFer() {
  const severe = Calc.computeBioReadiness({ sex: 'M', ferritin: 15 });
  assert(severe.suggestions.some(s => s.key === 'fer-deficit-severe'), 'ferritine 15 → suggestion déficit sévère');
  const deficit = Calc.computeBioReadiness({ sex: 'M', ferritin: 25 });
  const s = deficit.suggestions.find(x => x.key === 'fer-deficit');
  assert(s, 'ferritine 25 → suggestion déficit martial');
  assert(/50\u2013100 mg/.test(s.text), 'dosage usuel 50\u2013100 mg décrit');
  assert(/vitamine C/i.test(s.text), 'vitamine C mentionnée');
  assert(/médecin|professionnel de santé/.test(s.text), 'confirmation médicale mentionnée');
  assert(s.source.includes('Clénin'), 'source Clénin citée');
  const low = Calc.computeBioReadiness({ sex: 'M', ferritin: 45 });
  const sl = low.suggestions.find(x => x.key === 'fer-low');
  assert(sl && /40\u201360 mg/.test(sl.text), 'ferritine 45 (M) → soutien 40\u201360 mg');
  const lowF = Calc.computeBioReadiness({ sex: 'F', ferritin: 45 });
  assert(!lowF.suggestions.some(x => x.key === 'fer-low'), 'seuil femme = 40 : 45 ng/mL → pas de suggestion fer-low');
  const none = Calc.computeBioReadiness({});
  assert(!none.suggestions.some(s => /fer-deficit|fer-low/.test(s.key)), 'sans donnée → aucune prescription de fer (pas d\u2019invention)');
})();

(function testBioPrescriptionsNeverAutoWithoutData() {
  const partial = Calc.computeBioReadiness({ sex: 'F', hb: 13 });
  assert(partial.suggestions.every(s => !/fer-deficit|fer-low/.test(s.key)), 'ferritine absente → aucune posologie de fer proposée');
})();

console.log('\n--- Repères de protocoles par altitude (descriptifs) ---');
(function testAltitudeProtocols() {
  assert(Calc.ALTITUDE_PROTOCOLS.length >= 3, 'au moins 3 plages décrites');
  let prevMax = -Infinity;
  let ordered = true;
  let overlap = false;
  for (const b of Calc.ALTITUDE_PROTOCOLS) {
    if (b.min >= b.max) ordered = false;
    if (b.min < prevMax) overlap = true;
    prevMax = b.max;
    assert(b.desc && b.desc.length > 40, 'chaque plage est décrite');
  }
  assert(ordered, 'plages ordonnées min < max');
  assert(!overlap, 'plages non chevauchantes');
  const p = Calc.altitudeProtocol(1850);
  assert(p && p.min === 1600 && p.max === 2000, '1850 m → plage classique 1600\u20132000');
  eq(Calc.altitudeProtocol(900), null, '900 m → hors repères (null)');
  eq(Calc.altitudeProtocol(3200), null, '3200 m → hors repères (null)');
  eq(Calc.altitudeProtocol('abc'), null, 'entrée invalide → null');
  eq(Calc.altitudeProtocol(), null, 'entrée absente → null');
})();

console.log('\n--- Test terrain : observation, jamais une correction automatique ---');
(function testTerrainObservation() {
  eq(Calc.terrainTestObservation({}), null, 'aucune valeur → null');
  eq(Calc.terrainTestObservation({ calSpo2: '', calHrDrift: null }), null, 'valeurs vides → null');
  const obs = Calc.terrainTestObservation({ calSpo2: 92, calHrDrift: 8 });
  assert(obs && !obs.spo2Flag && !obs.driftFlag, 'valeurs dans les repères → pas de signal');
  assert(/non validées|choix produit|repères.*indicatifs/i.test(obs.text), 'repères présentés comme indicatifs produit');
  const o2 = Calc.terrainTestObservation({ calSpo2: 85, calHrDrift: 12 });
  assert(o2.spo2Flag, 'SpO₂ 85 % → signal');
  assert(o2.driftFlag, 'dérive 12 bpm → signal');
  assert(/discuter/i.test(o2.text), 'signal orienté discussion');
  assert(!/diagnostic/i.test(o2.text.replace('ni un diagnostic', '').replace('ne constituent ni un diagnostic', '')), 'pas de formulation diagnostique directe');
  const bad = Calc.terrainTestObservation({ calSpo2: 'abc' });
  eq(bad, null, 'valeur non numérique → null');
})();

console.log('\n--- Ajustement manuel des zones (choix utilisateur, borné) ---');
(function testPersonalZoneOffset() {
  eq(Calc.personalZoneOffset(5, false), 0, 'non activé → 0');
  eq(Calc.personalZoneOffset(5, true), 5, 'activé + 5 % → 5');
  eq(Calc.personalZoneOffset(-3, true), 0, 'négatif → 0');
  eq(Calc.personalZoneOffset(0, true), 0, '0 → 0');
  eq(Calc.personalZoneOffset(30, true), 20, '> 20 → plafonné à 20');
  eq(Calc.personalZoneOffset('abc', true), 0, 'non numérique → 0');
  eq(Calc.personalZoneOffset(undefined, true), 0, 'absent → 0');
  eq(Calc.personalZoneOffset(7.5, true), 7.5, 'décimale conservée (pas de coefficient caché)');
})();


console.log('\n--- Indice d\u2019Aptitude (version d\u2019origine) ---');
(function testAptitudeIndexEmpty() {
  const r = Calc.computeAptitudeIndex({}, []);
  eq(r.score, 15, 'aucune donnée → socle 15');
  eq(r.label, 'Risque Élevé / Carence', 'verdict d\u2019origine à score bas');
  assert(/Bilan sanguin non renseigné/i.test(r.sub), 'précision quand le bilan est absent');
  assert(r.factors.some(f => /non renseignée/.test(f.label)), 'axes non renseignés listés');
})();

(function testAptitudeIndexOriginal() {
  const p = { sex: 'M', ferritin: 65, hb: 14.8, cst: 28, crp: 1.2, weight: 72, rhrBase: 48, lnRmssdBase: 4.4 };
  const r = Calc.computeAptitudeIndex(p, []);
  eq(r.score, 90, 'profil favorable (ferritine 65, Hb 14.8, CST 28) → 90 comme l\u2019original');
  eq(r.label, 'Aptitude Excellente', 'verdict Aptitude Excellente');
  eq(r.advice.title, 'Haute Altitude ou LHTL Poussé (1850\u20132400 m)', 'conseil haute altitude');
})();

(function testAptitudeIndexFatigue() {
  const p = { sex: 'M', ferritin: 65, hb: 14.8, cst: 28, crp: 1.2, weight: 72, rhrBase: 48, lnRmssdBase: 4.4 };
  const logs = [{ demo: false, spo2: 88, rhr: 58, lnRmssd: 3.8, weight: 70.5, llsSymptoms: 5, day: 3 }];
  const r = Calc.computeAptitudeIndex(p, logs);
  eq(r.score, 27, 'pénalités fatigue d\u2019origine : 90 − (14+14+10+15+10) = 27');
  eq(r.advice.title, 'Altitude Déconseillée (< 1200 m)', 'conseil altitude déconseillée < 45');
  assert(r.factors.some(f => /SpO₂ récente/.test(f.label)), 'facteur SpO₂ listé');
})();

(function testAptitudeIndexCrp() {
  const p = { sex: 'M', ferritin: 65, cst: 28, hb: 14.8, crp: 8 };
  const r = Calc.computeAptitudeIndex(p, []);
  eq(r.score, 76, 'CRP 8 → ferritine corrigée 45,5 → +41 pts, pénalité −10');
  assert(r.factors.some(f => /inflammation/.test(f.label)), 'facteur inflammation listé');
})();

(function testAptitudeIndexBands() {
  const base = { sex: 'M', ferritin: 50, hb: 14, cst: 25, crp: 1 };
  eq(Calc.computeAptitudeIndex(base, []).score, 90, 'aux seuils → contributions max');
  const mod = Calc.computeAptitudeIndex({ sex: 'M', ferritin: 32, cst: 20, hb: 12.5, crp: 1 }, []);
  assert(mod.score >= 50 && mod.score < 75, 'profil intermédiaire → band 50\u201374');
  eq(mod.label, 'Aptitude Modérée', 'verdict Aptitude Modérée');
  const adv65 = Calc.computeAptitudeIndex({ sex: 'M', ferritin: 30, cst: 25, hb: 13, crp: 1 }, []);
  assert(adv65.score >= 45 && adv65.score < 65, 'bande 45\u201364 pour conseil hypoxie modérée');
  eq(adv65.advice.title, 'Hypoxie Modérée Ciblée (1300\u20131600 m)', 'conseil moyenne altitude');
  const adv82 = Calc.computeAptitudeIndex({ sex: 'M', ferritin: 38, cst: 30, hb: 13.5, crp: 1 }, []);
  if (adv82.score >= 65 && adv82.score < 82) {
    eq(adv82.advice.title, 'Altitude Classique Optimale (1600\u20131950 m)', 'conseil altitude classique');
  }
})();

(function testAptitudeIndexDemoExcluded() {
  const p = { sex: 'M', ferritin: 65, hb: 14.8, cst: 28, crp: 1.2 };
  const demoLogs = [{ demo: true, spo2: 88, rhr: 58, lnRmssd: 3.8, weight: 70.5, llsSymptoms: 5 }];
  eq(Calc.computeAptitudeIndex(p, demoLogs).score, 90, 'les relevés de démonstration ne pénalisent pas l\u2019indice');
})();

console.log('\n--- Modèle de perte aérobie (phase + J2, version d\u2019origine) ---');
(function testDropOriginal() {
  const r = Calc.altitudeDropPct({ trainAlt: 1850, phase: 1, sport: 'W', refPerf: 380, weight: 72 });
  eq(r.modelDrop, (1850 - 1000) / 1000 * 7.2, 'modèle haut niveau : (1850−1000)/1000 × 7,2');
  eq(r.calDelta, 0, 'sans test J2 → correction nulle');
  eq(r.dropPct, r.modelDrop, 'dropPct = modelDrop');
  assert(r.isHighAero, '380 W / 72 kg = 5,28 W/kg → haut niveau (7,2)');
})();

(function testDropPhaseAndCal() {
  const r2 = Calc.altitudeDropPct({ trainAlt: 1850, phase: 2, sport: 'W', refPerf: 380, weight: 72 });
  eq(r2.phaseRecovery, 0.82, 'phase 2 → facteur 0,82');
  const r3 = Calc.altitudeDropPct({ trainAlt: 1850, phase: 3, sport: 'W', refPerf: 380, weight: 72 });
  eq(r3.phaseRecovery, 0.68, 'phase 3 → facteur 0,68');
  const cal = Calc.altitudeDropPct({ trainAlt: 1850, phase: 1, sport: 'W', refPerf: 380, weight: 72, calSpo2: 85, calHrDrift: 12 });
  eq(cal.calDelta, (88 - 85) * 0.6 + (12 - 10) * 0.25, 'correction J2 : +0,6/pt sous 88 %, +0,25/bpm au-delà de 10');
  const good = Calc.altitudeDropPct({ trainAlt: 1850, phase: 1, sport: 'W', refPerf: 380, weight: 72, calSpo2: 93, calHrDrift: 4 });
  eq(good.calDelta, -1.2, 'bonne réponse J2 → −1,2 %');
  const bad = Calc.altitudeDropPct({ trainAlt: 500, phase: 1, sport: 'W', refPerf: 380, weight: 72, calSpo2: 80 });
  eq(bad.dropPct, 0, 'drop jamais négatif (clamp à 0)');
  eq(Calc.altitudeDropPct({ trainAlt: 'abc' }), null, 'altitude invalide → null');
  eq(Calc.altitudeDropPct(null), null, 'options absentes → null');
})();

console.log('\n--- Gain Hbmass estimé (version d\u2019origine) ---');
(function testHbmassGain() {
  eq(Calc.hbmassGainPct(0), 0, 'dose nulle → 0');
  eq(Calc.hbmassGainPct(400), 2, '400 km·h → +2 %');
  eq(Calc.hbmassGainPct(1000), 5, '1000 km·h → +5 %');
  eq(Calc.hbmassGainPct(2000), 6.5, 'plafonné à +6,5 %');
  eq(Calc.hbmassGainPct(-5), 0, 'entrée négative → 0');
  eq(Calc.hbmassGainPct('abc'), 0, 'entrée invalide → 0');
})();

console.log('\n--- Indice « forme » questionnaires (Hooper, PSS-4, antécédents) ---');
(function testQuestAptitude() {
  eq(Calc.questAptitudeScore({ hoop: null, pss: null }), 100, 'rien de renseigné → 100');
  eq(Calc.questAptitudeScore({ hoop: 4, pss: 0 }), 100, 'Hooper 4/28 et PSS-4 0/16 → 100');
  eq(Calc.questAptitudeScore({ hoop: 14, pss: 8 }), 100 - 15 - 12, 'Hooper 14 + PSS-4 8 → −27');
  eq(Calc.questAptitudeScore({ hoop: 20, pss: 12 }), 100 - 30 - 25, 'Hooper 20 + PSS-4 12 → −55');
  eq(Calc.questAptitudeScore({ hoop: null, pss: null, infection: true, sleepDebt: true, mamHistory: true }), 60, 'antécédents tous Oui → −40');
  eq(Calc.questAptitudeScore({ hoop: 28, pss: 16, infection: true, sleepDebt: true, mamHistory: true }), 5, 'pire cas → 5');
})();

console.log('\n--- Dose hypoxique : hypHours optionnel (séances FIT sans relevé) ---');
(function testHypoxicDoseOptionalHours() {
  eq(Calc.hypoxicDoseKmh([{ alt: 2000, hypHours: 0 }], 1850), 0, 'hypHours 0 explicite → 0 km·h');
  eq(Calc.hypoxicDoseKmh([{ alt: 2000 }], 1850), 48, 'hypHours absent → fallback 24 h');
  eq(Calc.hypoxicDoseKmh([{ alt: 2000, hypHours: 2 }], 1850), 4, 'hypHours 2 → 4 km·h');
  eq(Calc.hypoxicDoseKmh([{ alt: 2000, hypHours: 0 }, { alt: 2000, hypHours: 12 }], 1850), 24, 'mixte 0 h + 12 h → 24 km·h');
  eq(Calc.hypoxicDoseKmh([{ hypHours: 0 }], 1850), 0, 'séance seule sans altitude → 0 km·h');
})();

console.log('\n--- Monotonie de Foster & ACWR (v59) ---');
(function testLoadRisk() {
  eq(Calc.fosterMonotony([100, 100, 100, 100]), null, 'charge constante (sd 0) \u2192 non calculable');
  eq(Calc.fosterMonotony([100, 100, 100]), null, 'moins de 4 jours \u2192 null');
  eq(Calc.fosterMonotony([100, 95, 105, 100, 98, 102, 97]) > 2, true, 'charges uniformes \u2192 monotonie > 2');
  eq(Calc.fosterMonotony([100, 20, 100, 20, 100, 20, 100]) < 2, true, 'charges altern\u00e9es (vari\u00e9es) \u2192 monotonie < 2');
  eq(Calc.fosterMonotony([80, 80, 80, 80, -5, null, undefined]), null, 'valeurs n\u00e9gatives/nulles filtr\u00e9es');
  eq(Calc.acwr(Array(10).fill(100)), 1, 'ACWR charge stable = 1,0');
  eq(Calc.acwr([50, 50, 50, 200, 200, 200, 200, 200, 200, 200]), 1.29, 'ACWR pic aigu\u00eb = 1,29');
  eq(Calc.acwr(Array(9).fill(100)), null, 'moins de 10 jours \u2192 null');
  eq(Calc.acwr(Array(10).fill(0)), null, 'chronique nulle \u2192 null');
})();

console.log('\n--- Glucides à l\'effort & gut training (v62) ---');
(function testCarbsDuringEffort() {
  eq(Calc.carbsDuringEffort({}), null, 'objet vide → null');
  eq(Calc.carbsDuringEffort({ durationMin: -10 }), null, 'durée négative → null');
  eq(Calc.carbsDuringEffort({ durationMin: 'abc' }), null, 'durée non numérique → null');
  const short = Calc.carbsDuringEffort({ durationMin: 30 });
  eq(short.gPerHour[0] === 0 && short.gPerHour[1] === 0 && short.mix === 'none', true, '< 45 min → 0 g/h, mix none');
  const m50 = Calc.carbsDuringEffort({ durationMin: 50 });
  eq(m50.gPerHour[0] === 0 && m50.gPerHour[1] === 30, true, '45–59 min → 0–30 g/h');
  const mod = Calc.carbsDuringEffort({ durationMin: 90, intensity: 'mod', weightKg: 70 });
  eq(mod.gPerHour[0] === 30 && mod.gPerHour[1] === 60, true, '90 min modérée 70 kg → 30–60 g/h');
  eq(mod.totalG[0] === 45 && mod.totalG[1] === 90, true, 'total séance 90 min → 45–90 g');
  eq(mod.weightFactor, 1, 'facteur poids 70 kg = 1');
  eq(mod.mix, 'single', '≤ 60 g/h → glucose seul');
  const low = Calc.carbsDuringEffort({ durationMin: 90, intensity: 'low', weightKg: 70 });
  eq(low.gPerHour[0] === 30 && low.gPerHour[1] === 45, true, '90 min faible → 30–45 g/h');
  const high = Calc.carbsDuringEffort({ durationMin: 90, intensity: 'high', weightKg: 70 });
  eq(high.gPerHour[0] === 45 && high.gPerHour[1] === 60, true, '90 min élevée → 45–60 g/h');
  const long = Calc.carbsDuringEffort({ durationMin: 180, intensity: 'mod', weightKg: 70 });
  eq(long.gPerHour[0] === 60 && long.gPerHour[1] === 90 && long.mix === 'multi', true, '180 min → 60–90 g/h, mix multi');
  eq(long.totalG[0] === 180 && long.totalG[1] === 270, true, 'total séance 180 min → 180–270 g');
  eq(Calc.carbsDuringEffort({ durationMin: 300 }).ultra, true, '> 240 min → flag ultra');
  eq(Calc.carbsDuringEffort({ durationMin: 240 }).ultra, false, '240 min pile → pas ultra');
  const light = Calc.carbsDuringEffort({ durationMin: 90, intensity: 'mod', weightKg: 49 });
  eq(light.gPerHour[0] === 25 && light.gPerHour[1] === 50, true, '49 kg (facteur borné à 0,8) → 25–50 g/h');
  eq(Calc.carbsDuringEffort({ durationMin: 90, weightKg: 250 }).gPerHour[1], 60, 'poids hors bornes → facteur 1');
  eq(Calc.carbsDuringEffort({ durationMin: 90, hot: true }).fluidsMlH[1], 900, 'chaleur → boisson majorée');
  eq(Calc.carbsDuringEffort({ durationMin: 90, hot: true }).sodiumMgH[0], 400, 'chaleur → sodium majoré');
  eq(Calc.carbsDuringEffort({ durationMin: 90 }).sodiumMgH[1], 600, 'sans chaleur → sodium usuel');
})();

(function testGutTrainingPlan() {
  eq(Calc.gutTrainingPlan({}), null, 'objet vide → null');
  eq(Calc.gutTrainingPlan({ startGh: 5, goalGh: 60 }), null, 'départ < 10 g/h → null');
  eq(Calc.gutTrainingPlan({ startGh: 30, goalGh: 20 }), null, 'objectif < départ → null');
  eq(Calc.gutTrainingPlan({ startGh: 30, goalGh: 150 }), null, 'objectif > 120 g/h → null');
  const plan = Calc.gutTrainingPlan({ startGh: 30, goalGh: 90, sessionsPerWeek: 2 });
  eq(plan.weeks.length, 7, '30 → 90 g/h = 7 semaines');
  eq(plan.weeks[0].targetGh === 30 && plan.weeks[6].targetGh === 90, true, 'paliers 30 → 90 g/h');
  let mono = true;
  for (let i = 1; i < plan.weeks.length; i++) if (plan.weeks[i].targetGh <= plan.weeks[i - 1].targetGh) mono = false;
  eq(mono, true, 'cibles hebdo croissantes');
  eq(plan.weeks[0].focus, 'adaptation', 'semaine 1 = adaptation');
  eq(plan.weeks[6].focus, 'simulation', 'dernière semaine = simulation');
  eq(plan.sessionsPerWeek, 2, '2 séances/semaine');
  eq(Calc.gutTrainingPlan({ startGh: 30, goalGh: 90, sessionsPerWeek: 12 }).sessionsPerWeek, 4, 'séances/sem bornées à 4');
  eq(Calc.gutTrainingPlan({ startGh: 60, goalGh: 60 }).weeks.length, 1, 'départ = objectif → 1 semaine');
})();

console.log('\n--- Analyse croisée des métriques (v65) ---');
(function testCrossInsightsBasics() {
  const low = Calc.crossInsights({}, [{ day: 1 }]);
  eq(low.length === 1 && low[0].sev === 'info', true, 'moins de 3 relevés → 1 conseil info');
  const none = Calc.crossInsights({}, []);
  eq(none.length === 1 && none[0].sev === 'info', true, 'aucun relevé → conseil info');
})();

(function testCrossSurcharge() {
  const p = { weight: 70, rhrBase: 50, hrvBase: 4.5, sex: 'M', bloodEnabled: false };
  const logs = [];
  for (let d = 1; d <= 3; d++) logs.push({ day: d, dur: 50, rpe: 1, srpe: 50 });
  for (let d = 4; d <= 10; d++) logs.push({ day: d, dur: 70, rpe: 5, srpe: 350 });
  logs[9].rhr = 56; logs[9].hrv = 3.8;
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'bad' && /Surcharge probable/.test(i.title) && /1,35/.test(i.title)), true, 'ACWR 1,35 + VFC basse → alerte surcharge (bad)');
  eq(out[0].sev === 'bad', true, 'alerte surcharge en tête de liste');
  eq(out.some(i => i.sev === 'bad' && /Déshydratation/.test(i.title)), false, 'pas de poids → pas de signal déshydratation');
})();

(function testCrossDehydration() {
  const p = { weight: 70, rhrBase: 50, hrvBase: 4.5, bloodEnabled: false };
  const logs = [
    { day: 1, spo2: 95, wt: 70 },
    { day: 2, spo2: 93, wt: 69.5 },
    { day: 3, spo2: 92, wt: 69 },
    { day: 4, spo2: 91, wt: 68.8 }
  ];
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'bad' && /Déshydratation probable/.test(i.title)), true, 'poids −1,7 % + SpO2 en baisse → déshydratation plasmatique');
})();

(function testCrossReds() {
  const p = { weight: 70, rhrBase: 50, bloodEnabled: false };
  const logs = [
    { day: 1, wt: 70, dur: 70, rpe: 5, srpe: 350 },
    { day: 2, wt: 69, dur: 70, rpe: 5, srpe: 350 },
    { day: 3, wt: 68, dur: 70, rpe: 5, srpe: 350 },
    { day: 4, wt: 67.5, dur: 70, rpe: 5, srpe: 350 }
  ];
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'bad' && /RED-S/.test(i.title)), true, 'poids −3,6 % + charge élevée → déficit énergétique (RED-S)');
})();

(function testCrossAms() {
  const p = { weight: 70, rhrBase: 50, bloodEnabled: false };
  const logs = [
    { day: 1, spo2: 93, lls: 1 },
    { day: 2, spo2: 91, lls: 2 },
    { day: 3, spo2: 89, lls: 4 }
  ];
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'bad' && /Mal aigu confirmé/.test(i.title) && /4\/12/.test(i.title)), true, 'LLS 4/12 + SpO2 89 % → mal aigu confirmé par 2 marqueurs');
})();

(function testCrossIron() {
  const p = { weight: 70, sex: 'F', ferritin: 35, bloodEnabled: true, sleepAlt: 2000 };
  const logs = [];
  for (let d = 1; d <= 10; d++) logs.push({ day: d, alt: 2000, hypHours: 24 });
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'warn' && /fer limites/.test(i.title) && /km·h/.test(i.title)), true, 'ferritine 35 (F) + dose 480 km·h → fer limite vs dose hypoxique');
})();

(function testCrossMonotonySleep() {
  const p = { weight: 70, rhrBase: 50, bloodEnabled: false };
  const loads = [340, 350, 340, 350, 345, 355, 350];
  const logs = loads.map((s, i) => ({ day: i + 1, srpe: s, sleepH: 6 }));
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'warn' && /Monotonie élevée/.test(i.title)), true, 'monotonie > 2 + sommeil 6 h → alerte uniformité/sommeil');
})();

(function testCrossStress() {
  const p = { weight: 70, rhrBase: 50, hrvBase: 4.5, bloodEnabled: false, q: { s1: 2, s2: 1, s3: 2, s4: 1 } };
  const logs = [
    { day: 1, hrv: 4.4, sleepH: 6.5 },
    { day: 2, hrv: 4.2, sleepH: 6.5 },
    { day: 3, hrv: 3.9, sleepH: 6.5 }
  ];
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'warn' && /PSS-4 8\/16/.test(i.title)), true, 'PSS-4 8/16 + VFC en baisse → stress corroboré par le corps');
})();

(function testCrossPositive() {
  const p = { weight: 70, rhrBase: 50, hrvBase: 4.5, bloodEnabled: false };
  const logs = [
    { day: 1, spo2: 91, rhr: 50, lls: 0 },
    { day: 2, spo2: 92, rhr: 50, lls: 0 },
    { day: 3, spo2: 93, rhr: 51, lls: 0 },
    { day: 4, spo2: 94, rhr: 51, lls: 0 }
  ];
  const out = Calc.crossInsights(p, logs);
  eq(out.some(i => i.sev === 'ok' && /bonne voie/.test(i.title) && /\+1,0 pt/.test(i.title)), true, 'SpO2 +2 pt, FCR stable, LLS 0 → acclimatation en bonne voie');
})();

(function testCrossFallback() {
  const p = { weight: 70, bloodEnabled: false };
  const logs = [{ day: 1 }, { day: 2 }, { day: 3 }];
  const out = Calc.crossInsights(p, logs);
  eq(out.length === 1 && out[0].sev === 'ok' && /Aucune contre-indication croisée/.test(out[0].title), true, 'données neutres → message vert par défaut');
  const rank = { bad: 0, warn: 1, info: 2, ok: 3 };
  let sorted = true;
  for (let i = 1; i < out.length; i++) if (rank[out[i].sev] < rank[out[i - 1].sev]) sorted = false;
  eq(sorted, true, 'insights triés par gravité');
})();


// ===== Détails de notation des scores (v66) =====

(function testDayScoreBreakdownCumul() {
  const d = Calc.dayScoreBreakdown({ spo2: 88, rhrDiff: 9, hrv: 3.8, hrvBase: 4.5, lls: 4, weightDiffPct: -2, sleepH: 4.5, acwr: 1.6, monotony: 2.5 });
  eq(d.score, 0, 'tous les signaux négatifs → score 0 (pénalités plafonnées)');
  eq(d.factors.length, 9, '9 facteurs : socle + 8 pénalités (SpO2, FCR, VFC, LLS, poids, sommeil, ACWR, monotonie)');
  const labels = d.factors.map(f => f.label).join(' | ');
  eq(/Sommeil/.test(labels) && /ACWR|Charge/.test(labels) && /Monotonie/.test(labels), true, 'les nouvelles métriques (sommeil, ACWR, monotonie) apparaissent dans le détail');
  eq(d.factors[0].label, 'Socle', 'premier facteur = socle');
})();

(function testDayScoreBreakdownEmpty() {
  const d = Calc.dayScoreBreakdown({});
  eq(d.score, 100, 'aucun signal négatif → socle 100');
  eq(d.factors.length, 1, 'un seul facteur (socle) à vide');
})();

(function testDayScoreSleep() {
  eq(Calc.dayScoreBreakdown({ sleepH: 6 }).score, 90, 'sommeil 6 h (< 6,5 h) → −10 → 90');
  eq(Calc.dayScoreBreakdown({ sleepH: 4 }).score, 85, 'sommeil 4 h (< 5 h) → −15 → 85');
  eq(Calc.dayScoreBreakdown({ sleepH: 7 }).score, 100, 'sommeil 7 h → aucune pénalité');
  eq(Calc.dayScoreBreakdown({ sleepH: null }).score, 100, 'sommeil non renseigné → aucune pénalité');
})();

(function testDayScoreAcwr() {
  eq(Calc.dayScoreBreakdown({ acwr: 1.35 }).score, 88, 'ACWR 1,35 (≥ 1,30) → −12 → 88');
  eq(Calc.dayScoreBreakdown({ acwr: 1.6 }).score, 80, 'ACWR 1,60 (≥ 1,50) → −20 → 80');
  eq(Calc.dayScoreBreakdown({ acwr: 1.2 }).score, 100, 'ACWR 1,20 → aucune pénalité');
  eq(Calc.dayScoreBreakdown({ acwr: null }).score, 100, 'ACWR non calculable → aucune pénalité');
})();

(function testDayScoreMonotonyLlsWeight() {
  eq(Calc.dayScoreBreakdown({ monotony: 2.2 }).score, 92, 'monotonie 2,2 (≥ 2) → −8 → 92');
  eq(Calc.dayScoreBreakdown({ monotony: 1.8 }).score, 100, 'monotonie 1,8 → aucune pénalité');
  eq(Calc.dayScoreBreakdown({ lls: 3 }).score, 85, 'Lake Louise 3 (seuil MAM) → −15 → 85');
  eq(Calc.dayScoreBreakdown({ weightDiffPct: -1.8 }).score, 80, 'poids −1,8 % (≤ −1,5 %) → −20 → 80');
})();

(function testDayScoreHistoricalUnchanged() {
  eq(Calc.dayScoreBreakdown({ spo2: 89, rhrDiff: 2, hrv: 4.6, hrvBase: 4.5, lls: 1, weightDiffPct: 0 }).score, 75, 'comportement historique conservé : SpO2 89 → −25 → 75');
})();

(function testDayScoreDelegation() {
  const v = { spo2: 88, rhrDiff: 3, hrv: 4.2, hrvBase: 4.5, lls: 3, weightDiffPct: -0.5, sleepH: 4.5, acwr: 1.6, monotony: 2.5 };
  eq(Calc.dayAptitudeScore(v), Calc.dayScoreBreakdown(v).score, 'dayAptitudeScore délègue à dayScoreBreakdown');
})();

(function testBloodScoreBreakdown() {
  const b = Calc.bloodScoreBreakdown({ sex: 'M', ferritin: 80, cst: 35, hb: 15, crpHigh: false });
  eq(b.score, 90, 'bilan optimal (H) : 15 + 45 + 15 + 15 = 90');
  eq(b.factors.length, 4, '4 facteurs : socle, ferritine, CST, Hb');
  const bF = Calc.bloodScoreBreakdown({ sex: 'F', ferritin: 20, cst: 15, hb: 10, crpHigh: true });
  eq(bF.score, 34, 'bilan dégradé (F) : 15 + 17 + 4 + 8 − 10 = 34');
  eq(Calc.bloodAptitudeScore({ sex: 'M', ferritin: 80, cst: 35, hb: 15, crpHigh: false }), 90, 'bloodAptitudeScore délègue à bloodScoreBreakdown');
})();

(function testQuestScoreBreakdown() {
  const q = Calc.questScoreBreakdown({ hoop: 20, pss: 12 });
  eq(q.score, 45, 'Hooper ≥ 18 (−30) + PSS-4 ≥ 10 (−25) → 45');
  eq(q.factors.length, 3, '3 facteurs : socle, Hooper, PSS-4');
  const q2 = Calc.questScoreBreakdown({ hoop: 20, pss: 12, infection: true, sleepDebt: true, mamHistory: true });
  eq(q2.score, 5, 'antécédents additionnels (−20 −12 −8) → 5');
  eq(Calc.questAptitudeScore({ hoop: 20, pss: 12 }), 45, 'questAptitudeScore délègue à questScoreBreakdown');
})();

if (failures > 0) {
  console.error(`ÉCHEC : ${failures}/${count} tests en erreur`);
  process.exit(1);
} else {
  console.log(`OK : ${count} tests passés`);
}
