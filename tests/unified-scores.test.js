/**
 * Tests pour le score d'acclimatation (tendances) et l'indice global unifié.
 * Lancer avec : node tests/unified-scores.test.js
 */
const Calc = require('../calc.js');

let passed = 0, failed = 0;
function ok(cond, name) {
  if (cond) { passed++; }
  else { failed++; console.error('  ✗ ' + name); }
}
function section(t) { console.log('\n== ' + t + ' =='); }

/* ---------- Fixtures ---------- */
const profile = {
  sex: 'M', weight: 70, rhrBase: 50, hrvBase: 4.0, lnRmssdBase: 4.0,
  bloodEnabled: true, ferritin: 80, cst: 35, hb: 15, crp: 1,
  q: { h1: 2, h2: 2, h3: 2, h4: 2, s1: 1, s2: 1, s3: 3, s4: 3, a1: 0, a2: 0, a3: 0 },
  sleepAlt: 2000
};

// Stage de 5 jours avec acclimatation progressive (SpO2 monte, FC descend, etc.)
const goodLogs = [
  { day: 1, spo2: 88, rhr: 58, hrv: 3.2, wt: 70.5, lls: 4, sleepH: 6, srpe: 300, alt: 2000, hypHours: 8 },
  { day: 2, spo2: 89, rhr: 56, hrv: 3.4, wt: 70.2, lls: 3, sleepH: 6.5, srpe: 350, alt: 2000, hypHours: 8 },
  { day: 3, spo2: 91, rhr: 54, hrv: 3.6, wt: 70.0, lls: 2, sleepH: 7, srpe: 400, alt: 2000, hypHours: 9 },
  { day: 4, spo2: 92, rhr: 52, hrv: 3.8, wt: 69.8, lls: 1, sleepH: 7.5, srpe: 380, alt: 2000, hypHours: 9 },
  { day: 5, spo2: 93, rhr: 51, hrv: 3.9, wt: 69.9, lls: 0, sleepH: 8, srpe: 420, alt: 2000, hypHours: 10 }
];

// Stage avec signaux négatifs (pas d'acclimatation)
const badLogs = [
  { day: 1, spo2: 92, rhr: 51, hrv: 3.9, wt: 70.0, lls: 0, sleepH: 8, srpe: 200, alt: 2000, hypHours: 8 },
  { day: 2, spo2: 90, rhr: 55, hrv: 3.5, wt: 69.5, lls: 3, sleepH: 6, srpe: 500, alt: 2000, hypHours: 8 },
  { day: 3, spo2: 88, rhr: 60, hrv: 3.0, wt: 68.8, lls: 6, sleepH: 5, srpe: 600, alt: 2000, hypHours: 10 }
];

/* ---------- Score d'acclimatation ---------- */
section('computeAcclimatationScore — stage favorable');
const acclimGood = Calc.computeAcclimatationScore(profile, goodLogs);
ok(acclimGood.score != null, 'score non null');
ok(acclimGood.score >= 60, 'score >= 60 pour un stage qui acclimate (reçu: ' + acclimGood.score + ')');
ok(acclimGood.subscores.length >= 5, 'au moins 5 sous-scores calculés (reçu: ' + acclimGood.subscores.length + ')');
ok(acclimGood.verdict && acclimGood.verdict.label, 'verdict présent');
ok(acclimGood.method === Calc.ACCLIM_METHOD, 'méthode exposée');

section('computeAcclimatationScore — stage défavorable');
const acclimBad = Calc.computeAcclimatationScore(profile, badLogs);
ok(acclimBad.score != null, 'score non null');
ok(acclimBad.score < acclimGood.score, 'score défavorable < score favorable (' + acclimBad.score + ' < ' + acclimGood.score + ')');

section('computeAcclimatationScore — données insuffisantes');
const acclimEmpty = Calc.computeAcclimatationScore(profile, []);
ok(acclimEmpty.score === null, 'score null sans relevés');
ok(acclimEmpty.missing.length === 7, '7 composantes manquantes listées');
const acclim1 = Calc.computeAcclimatationScore(profile, [goodLogs[0]]);
ok(acclim1.score != null, 'score calculé avec 1 seul relevé (composantes disponibles)');

/* ---------- Indice global unifié ---------- */
section('computeGlobalAptitude — profil complet + stage favorable');
const gGood = Calc.computeGlobalAptitude(profile, goodLogs);
ok(gGood.score != null, 'score non null');
ok(gGood.components.length === 4, '4 composantes (bio, quest, day, acclim)');
ok(gGood.components.every(c => c.value != null), 'toutes les composantes disponibles');
const totalW = gGood.components.reduce((s, c) => s + c.weightApplied, 0);
ok(Math.abs(totalW - 100) < 0.5, 'poids appliqués somment à 100% (reçu: ' + totalW + ')');
ok(gGood.verdict && gGood.verdict.label, 'verdict présent');

section('computeGlobalAptitude — sans bilan sanguin');
const pNoBlood = { ...profile, bloodEnabled: false };
const gNoBlood = Calc.computeGlobalAptitude(pNoBlood, goodLogs);
ok(gNoBlood.score != null, 'score calculé sans bilan sanguin');
const bioComp = gNoBlood.components.find(c => c.id === 'bio');
ok(bioComp.value === null, 'composante bio null');
const wNoBio = gNoBlood.components.filter(c => c.value != null).reduce((s, c) => s + c.weightApplied, 0);
ok(Math.abs(wNoBio - 100) < 0.5, 'poids rééquilibrés à 100% sans bio (reçu: ' + wNoBio + ')');

section('computeGlobalAptitude — sans aucun relevé');
const gEmpty = Calc.computeGlobalAptitude(profile, []);
ok(gEmpty.score != null, 'score calculé même sans relevés (bio + quest seuls)');
ok(gEmpty.coverage < 100, 'coverage < 100% (' + gEmpty.coverage + '%)');

section('computeGlobalAptitude — aucune donnée');
const gNothing = Calc.computeGlobalAptitude({}, []);
ok(gNothing.score === null, 'score null sans aucune donnée');

/* ---------- Exports ---------- */
section('Exports API');
ok(typeof Calc.computeAcclimatationScore === 'function', 'computeAcclimatationScore exporté');
ok(typeof Calc.acclimScoreBreakdown === 'function', 'acclimScoreBreakdown exporté');
ok(typeof Calc.computeGlobalAptitude === 'function', 'computeGlobalAptitude exporté');
ok(Calc.ACCLIM_METHOD && Array.isArray(Calc.ACCLIM_METHOD.subscores), 'ACCLIM_METHOD exporté');
ok(Calc.GLOBAL_APTITUDE_METHOD && Calc.GLOBAL_APTITUDE_METHOD.weights, 'GLOBAL_APTITUDE_METHOD exporté');

console.log('\n========================================');
console.log('  ' + passed + ' tests réussis, ' + failed + ' échoués');
console.log('========================================');
process.exit(failed > 0 ? 1 : 0);
