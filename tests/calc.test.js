/**
 * Tests du module Calc — exécution : node tests/calc.test.js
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

console.log('calcPiO2');
{
  const sea = Calc.calcPiO2(0);
  approx(sea.pb, 760, 1, 'pression barométrique à 0 m ≈ 760 mmHg');
  approx(sea.pio2, 149, 1, 'PiO2 à 0 m ≈ 149 mmHg');
  const f1850 = Calc.calcPiO2(1850);
  assert(f1850.pb < 615 && f1850.pb > 600, `pression barométrique à 1850 m entre 600 et 615 mmHg (${f1850.pb})`);
  assert(f1850.pio2 < sea.pio2, 'PiO2 diminue avec l\'altitude');
  const f3000 = Calc.calcPiO2(3000);
  assert(f3000.pio2 < f1850.pio2, 'PiO2 à 3000 m < PiO2 à 1850 m');
}

console.log('formatPace');
{
  assert(Calc.formatPace(0) === '--:--', 'allure invalide → --:--');
  assert(Calc.formatPace(12) === '5:00/km', '12 km/h → 5:00/km');
  assert(Calc.formatPace(20) === '3:00/km', '20 km/h → 3:00/km');
}

console.log('aerobicLossPct');
{
  assert(Calc.aerobicLossPct(800, 7.2, 1.0) === 0, '0 % sous 1000 m');
  approx(Calc.aerobicLossPct(1850, 7.2, 1.0), 6.12, 0.01, '1850 m, baseRate 7.2, recovery 1.0 ≈ 6.12 % (phase 1)');
  approx(Calc.aerobicLossPct(1850, 7.2, 0.82), 5.02, 0.01, '1850 m en phase 2 (recovery 0.82) ≈ 5.02 %');
  approx(Calc.aerobicLossPct(2320, 7.2, 1.0), 10.02, 0.01, '2320 m avec portion raide > 2200 m ≈ 10.02 %');
  assert(Calc.aerobicLossPct(2500, 7.2, 1.0) > Calc.aerobicLossPct(2000, 7.2, 1.0), 'monotone croissant avec l\'altitude');
  assert(Calc.aerobicLossPct(3000, 5.8, 0.68) < Calc.aerobicLossPct(3000, 7.2, 1.0), 'baseRate/recovery plus faibles → perte réduite');
}

console.log('clampCalDelta');
{
  assert(Calc.clampCalDelta(-10) === -4, '-10 borné à -4');
  assert(Calc.clampCalDelta(10) === 4, '+10 borné à +4');
  assert(Calc.clampCalDelta(2.5) === 2.5, 'valeur dans les bornes inchangée');
}

console.log('hypoxicDoseKmh');
{
  assert(Calc.hypoxicDoseKmh([], 1850) === 0, 'journal vide → 0 km·h');
  const fallback = Calc.hypoxicDoseKmh(
    [{ hypHours: 24 }, { hypHours: 12 }],
    2000
  );
  approx(fallback, 72, 0.01, 'sans alt par journée → fallback 2000 m : 24×2 + 12×2 = 72 km·h');
  const perDay = Calc.hypoxicDoseKmh(
    [{ alt: 2320, hypHours: 10 }, { alt: 1150, hypHours: 14 }],
    1850
  );
  approx(perDay, 39.3, 0.01, 'alt par journée : 23.2 + 16.1 = 39.3 km·h');
}

console.log('bloodAptitudeScore');
{
  const optimal = Calc.bloodAptitudeScore({
    sex: 'M', ferritin: 120, cst: 35, hb: 15, crpHigh: false
  });
  approx(optimal, 90, 0.1, 'profil optimal homme ≈ 90');
  const optimalF = Calc.bloodAptitudeScore({
    sex: 'F', ferritin: 90, cst: 30, hb: 13.5, crpHigh: false
  });
  approx(optimalF, 90, 0.1, 'profil optimal femme ≈ 90');
  const deficient = Calc.bloodAptitudeScore({
    sex: 'M', ferritin: 12, cst: 15, hb: 12.5, crpHigh: false
  });
  assert(deficient < 40, `carence martiale → score faible (${deficient} < 40)`);
  const inflamed = Calc.bloodAptitudeScore({
    sex: 'M', ferritin: 120, cst: 35, hb: 15, crpHigh: true
  });
  approx(inflamed, 80, 0.1, 'CRP élevée → -10 points');
  assert(Calc.bloodAptitudeScore({ sex: 'M', ferritin: 0, cst: 0, hb: 10, crpHigh: false }) >= 0, 'score borné bas ≥ 0');
}

console.log('dayAptitudeScore');
{
  assert(Calc.dayAptitudeScore({ spo2: 95, rhrDiff: 2, hrv: 4.5, hrvBase: 4.4, lls: 0, weightDiffPct: 0 }) === 100,
    'aucune alerte → 100');
  assert(Calc.dayAptitudeScore({ spo2: 88, rhrDiff: 0, hrv: 4.4, hrvBase: 4.4, lls: 5, weightDiffPct: 0 }) === 45,
    'SpO2 88 % + MAM 5/12 → 45');
  assert(Calc.dayAptitudeScore({ spo2: 95, rhrDiff: 9, hrv: 3.8, hrvBase: 4.4, lls: 0, weightDiffPct: -2 }) === 35,
    'FCR +9, VFC -0.6, poids -2 % → 35');
  assert(Calc.dayAptitudeScore({ spo2: 85, rhrDiff: 10, hrv: 3.5, hrvBase: 4.4, lls: 6, weightDiffPct: -3 }) === 0,
    'toutes alertes cumulées → 0');
  assert(Calc.dayAptitudeScore({ spo2: 90, rhrDiff: 7, hrv: null, hrvBase: 4.4, lls: 3, weightDiffPct: -1.4 }) === 100,
    'valeurs aux seuils non atteints → 100');
}

console.log('');
if (failures > 0) {
  console.error(`ÉCHEC : ${failures}/${count} tests en erreur`);
  process.exit(1);
} else {
  console.log(`OK : ${count} tests passés`);
}
