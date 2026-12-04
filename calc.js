/**
 * Passeport Altitude Pro — module de calculs physiologiques purs.
 * Utilisable côté navigateur (window.Calc) et côté Node (module.exports) pour les tests.
 */
(function (root) {
  'use strict';

  function calcPiO2(altMeters) {
    const pb = 760 * Math.pow(1 - 2.25577e-5 * altMeters, 5.25588);
    const pio2 = (pb - 47) * 0.2093;
    return { pb: Math.round(pb), pio2: Math.round(pio2) };
  }

  function formatPace(kmh) {
    if (!kmh || kmh <= 0) return '--:--';
    const minPerKm = 60 / kmh;
    const mins = Math.floor(minPerKm);
    const secs = Math.round((minPerKm - mins) * 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}/km`;
  }

  /**
   * Perte aérobie en % à une altitude d'entraînement donnée.
   * Linéaire de 1000 m à 2200 m, puis 1,6× plus raide au-delà de 2200 m
   * (l'hypoxie sévère dégrade la puissance de façon disproportionnée).
   */
  function aerobicLossPct(alt, baseRate, phaseRecovery) {
    if (!alt || alt <= 1000) return 0;
    const linearPart = Math.max(0, Math.min(alt, 2200) - 1000);
    const steepPart = Math.max(0, alt - 2200);
    return ((linearPart / 1000) * baseRate + (steepPart / 1000) * baseRate * 1.6) * phaseRecovery;
  }

  /** Borne la correction individuelle J2 à ±4 % pour éviter les surcorrections. */
  function clampCalDelta(delta) {
    return Math.max(-4, Math.min(4, delta));
  }

  /** Dose hypoxique cumulée en km·h, avec altitude de sommeil stockée par journée (fallback : altitude courante). */
  function hypoxicDoseKmh(logs, fallbackAlt) {
    return (logs || []).reduce((sum, l) => {
      const alt = (l.alt != null) ? l.alt : fallbackAlt;
      return sum + ((alt / 1000) * (l.hypHours || 24));
    }, 0);
  }

  /** Indice d'aptitude au DÉPART (biologique uniquement : fer, transport O2, inflammation). 0–100. */
  function bloodAptitudeScore(v) {
    const minOp = v.sex === 'F' ? 40 : 50;
    let score = 15;

    if (v.ferritin >= minOp) score += 45;
    else if (v.ferritin >= 30) score += 25 + ((v.ferritin - 30) / (minOp - 30)) * 20;
    else score += (v.ferritin / 30) * 25;

    if (v.cst >= 25 && v.cst <= 50) score += 15;
    else if (v.cst >= 20) score += 8;
    else score += (v.cst / 20) * 5;

    const targetHb = v.sex === 'F' ? 12 : 14;
    if (v.hb >= targetHb) score += 15;
    else if (v.hb >= targetHb - 2) score += 8;
    else score += 3;

    if (v.crpHigh) score -= 10;
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /** Indice d'aptitude du JOUR (fatigue/aiguë : SpO2, dérive FCR, VFC, MAM, poids). 0–100. */
  function dayAptitudeScore(v) {
    let penalty = 0;
    if (v.spo2 != null && v.spo2 < 90) penalty += 25;
    if (v.rhrDiff >= 8) penalty += 25;
    if (v.hrv != null && (v.hrvBase - v.hrv) >= 0.5) penalty += 20;
    if (v.lls >= 4) penalty += 30;
    if (v.weightDiffPct <= -1.5) penalty += 20;
    return Math.max(0, 100 - penalty);
  }

  const api = {
    calcPiO2,
    formatPace,
    aerobicLossPct,
    clampCalDelta,
    hypoxicDoseKmh,
    bloodAptitudeScore,
    dayAptitudeScore
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
