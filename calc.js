/**
 * Passeport Altitude Pro — calculs et règles scientifiques purs (sans DOM).
 * Utilisable côté navigateur (window.Calc) et côté Node (module.exports) pour les tests.
 *
 * Principes :
 *  - Aucune fonction ici ne produit un diagnostic, une prescription ou une prédiction validée.
 *  - Toutes les règles renvoient des observations à interpréter (athlète + encadrement + professionnels de santé).
 *  - Toute donnée manquante reste manquante : jamais de valeur fictive.
 */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  PiO2 — atmosphère standard (U.S. Standard Atmosphere 1976,         *
   *  NOAA/NASA/USAF), FiO2 20,93 %, PH2O 47 mmHg à 37 °C.               *
   *  Estimation du gaz inspiré humifié : ne préjuge en rien de la       *
   *  réponse physiologique individuelle (ventilation, Hb, acclimatation).*
   * ------------------------------------------------------------------ */
  const PIO2_ASSUMPTIONS = {
    model: 'Atmosphère standard internationale (U.S. Standard Atmosphere 1976, NOAA/NASA/USAF)',
    fio2: 0.2093,
    fio2Pct: 20.93,
    ph2o: 47,
    ph2oUnit: 'mmHg',
    ph2oNote: 'pression de vapeur d’eau à 37 °C (air pleinement humidifié)',
    pbFormula: 'PB(h) = 760 × (1 − 2,25577×10⁻⁵ × h)^5,25588 (h en m, PB en mmHg)',
    pio2Formula: 'PiO2 = (PB − PH2O) × FiO2',
    source: 'U.S. Standard Atmosphere 1976, NOAA/NASA/USAF (ntrs.nasa.gov) ; Imray et al. 2010, Prog Cardiovasc Dis 52(6):467-84, DOI 10.1016/j.pcad.2010.02.003',
    limits: 'La pression barométrique réelle varie avec la météo et la latitude (jusqu’à ±15 mmHg). PiO2 décrit l’air inspiré, pas la réponse individuelle (ventilation, saturation, adaptation de l’hémoglobine).'
  };

  function calcPiO2(altMeters) {
    const h = Number(altMeters);
    if (!isFinite(h) || h < 0 || h > 12000) return null;
    const pb = 760 * Math.pow(1 - 2.25577e-5 * h, 5.25588);
    const pio2 = (pb - PIO2_ASSUMPTIONS.ph2o) * PIO2_ASSUMPTIONS.fio2;
    return { pb: Math.round(pb), pio2: Math.round(pio2) };
  }

  /**
   * Altitude équivalente (hypobare estimée) d'une exposition normobare
   * en fonction de la FiO2 du mélange respiré. Inverse de la relation PiO2,
   * mêmes hypothèses et mêmes limites (pas une équivalence validée individuellement).
   */
  function normobaricEquivalentAlt(fio2Pct) {
    const f = Number(fio2Pct);
    if (!isFinite(f) || f <= 0 || f > 20.93) return null;
    const pio2 = (760 - PIO2_ASSUMPTIONS.ph2o) * (f / 100);
    let lo = 0, hi = 12000;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const pb = 760 * Math.pow(1 - 2.25577e-5 * mid, 5.25588);
      if ((pb - PIO2_ASSUMPTIONS.ph2o) * PIO2_ASSUMPTIONS.fio2 > pio2) lo = mid;
      else hi = mid;
    }
    return Math.round((lo + hi) / 2);
  }

  /* ------------------------------------------------------------------ *
   *  Lake Louise 2018 (Roach et al., High Alt Med Biol 19(1):4-6,       *
   *  DOI 10.1089/ham.2017.0164).                                        *
   *  Score AMS = céphalées + gastro-intestinal + fatigue + vertiges,    *
   *  chacun 0–3, total 0–12. La qualité du sommeil est cotée            *
   *  séparément (0–3) et n'entre PAS dans le total.                     *
   *  Outil de suivi/recherche, pas un diagnostic.                       *
   * ------------------------------------------------------------------ */
  const LL_SCALE = [0, 1, 2, 3];

  function llScore(v) {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    if (!isFinite(n) || !LL_SCALE.includes(n)) return null;
    return n;
  }

  /**
   * Total AMS (4 symptômes, 0–12). Retourne null si un symptôme est
   * manquant ou hors échelle : aucune valeur n'est inventée.
   */
  function lakeLouiseTotal(headache, gi, fatigue, dizziness) {
    const items = [headache, gi, fatigue, dizziness].map(llScore);
    if (items.some(v => v === null)) return null;
    return items.reduce((a, b) => a + b, 0);
  }

  /**
   * Dépistage positif au sens LLS 2018 : total ≥ 3 ET céphalées ≥ 1,
   * à interpréter uniquement dans un contexte d'ascension/exposition récente.
   * Retourne null si les données sont incomplètes (suivi inchangé).
   */
  function amsScreening(total, headache) {
    if (total === undefined || total === null || String(total).trim() === '') return null;
    const t = Number(total);
    const h = llScore(headache);
    if (!isFinite(t) || h === null) return null;
    return t >= 3 && h >= 1;
  }

  /* ------------------------------------------------------------------ *
   *  Validation stricte du journal.                                     *
   *  Aucun champ requis n'est remplacé par une valeur par défaut ;      *
   *  chaque erreur est explicite et les valeurs valides sont conservées.*
   * ------------------------------------------------------------------ */
  const LOG_RANGES = {
    day:      { min: 1, max: 365, unit: 'jour de stage', int: true, required: true },
    spo2:     { min: 50, max: 100, unit: '%', int: true, required: true },
    rhr:      { min: 20, max: 220, unit: 'bpm', int: true, required: true },
    rmssd:    { min: 10, max: 300, unit: 'ms', int: false, required: true },
    weight:   { min: 30, max: 200, unit: 'kg', int: false, required: true },
    hypHours: { min: 0, max: 24, unit: 'h', int: false, required: true },
    sleepAlt: { min: 0, max: 6000, unit: 'm', int: true, required: true },
    dur:      { min: 0, max: 1440, unit: 'min', int: true, required: false },
    rpe:      { min: 0, max: 10, unit: 'RPE', int: true, required: false },
    lnRmssd:  { min: 2, max: 6.5, unit: '', int: false, required: false }
  };

  function parseStrict(raw, { int = false } = {}) {
    if (raw === undefined || raw === null) return { err: 'champ requis' };
    const s = String(raw).trim();
    if (s === '') return { err: 'champ requis' };
    const n = Number(s.replace(',', '.'));
    if (!isFinite(n)) return { err: 'valeur non numérique' };
    if (int && !Number.isInteger(n)) return { err: 'doit être un nombre entier' };
    return { val: n };
  }

  /**
   * Valide une journée de journal. Champs requis : day, spo2, rhr, rmssd (ms),
   * weight, hypHours, sleepAlt. dur/rpe/lnRmssd optionnels.
   * modality : 'hypobaric' | 'normobaric' | 'mixed' (défaut hypobaric).
   * Retourne { ok, errors:[{field,message}], data } — jamais de valeur fictive.
   */
  function validateLog(raw) {
    const errors = [];
    const data = {};
    const r = (raw && typeof raw === 'object') ? raw : {};

    for (const field of Object.keys(LOG_RANGES)) {
      const cfg = LOG_RANGES[field];
      const has = Object.prototype.hasOwnProperty.call(r, field)
        && r[field] !== undefined && r[field] !== null && String(r[field]).trim() !== '';
      if (!has) {
        if (cfg.required) errors.push({ field, message: `« ${field} » est requis (aucune valeur inventée).` });
        continue;
      }
      const parsed = parseStrict(r[field], { int: cfg.int });
      if (parsed.err) {
        errors.push({ field, message: `« ${field} » : ${parsed.err}.` });
        continue;
      }
      const v = parsed.val;
      if (v < cfg.min || v > cfg.max) {
        errors.push({ field, message: `« ${field} » = ${v} hors limites (${cfg.min}–${cfg.max} ${cfg.unit}).` });
        continue;
      }
      data[field] = v;
    }

    if (data.rmssd !== undefined && data.lnRmssd !== undefined) {
      const ln = Math.log(data.rmssd);
      if (Math.abs(ln - data.lnRmssd) > 0.05) {
        errors.push({ field: 'lnRmssd', message: `« lnRmssd » incohérent avec RMSSD ${data.rmssd} ms (attendu ≈ ${ln.toFixed(2)}).` });
      }
    }

    const modality = (r.modality === undefined || r.modality === null || r.modality === '') ? 'hypobaric' : r.modality;
    if (!EXPOSURE_MODALITIES_LIST.includes(modality)) {
      errors.push({ field: 'modality', message: `« modality » = ${modality} invalide (hypobaric | normobaric | mixed).` });
    } else {
      data.modality = modality;
    }

    return { ok: errors.length === 0, errors, data };
  }

  /* ------------------------------------------------------------------ *
   *  Dose d'exposition hypoxique : altitude × durée, séparée par        *
   *  modalité. Unités : km·h (alt m × h ÷ 1000). Simple descripteur     *
   *  d'exposition, sans prédiction d'adaptation (Hbmass, performance)   *
   *  ni de « dose optimale » universelle.                               *
   * ------------------------------------------------------------------ */
  const EXPOSURE_MODALITIES_LIST = ['hypobaric', 'normobaric', 'mixed'];
  const EXPOSURE_MODALITIES = EXPOSURE_MODALITIES_LIST;

  function exposureDoseKmh(logs) {
    const out = { hypobaric: 0, normobaric: 0, mixed: 0, total: 0 };
    for (const l of (logs || [])) {
      if (!l || typeof l !== 'object') continue;
      const mod = EXPOSURE_MODALITIES_LIST.includes(l.modality) ? l.modality : 'hypobaric';
      const alt = (l.sleepAlt != null) ? Number(l.sleepAlt) : (l.alt != null ? Number(l.alt) : null);
      const hours = Number(l.hypHours);
      if (!isFinite(alt) || alt < 0 || !isFinite(hours) || hours < 0) continue;
      const dose = (alt / 1000) * hours;
      out[mod] += dose;
      out.total += dose;
    }
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  Zones d'entraînement : pourcentages de référence en plaine          *
   *  (% PMA / % VMA). Aucune recalibration automatique en altitude :     *
   *  ce sont des repères de plaine dont l'origine et les limites         *
   *  doivent être affichées ; les mesures de terrain sont des            *
   *  observations, pas des prescriptions.                                *
   * ------------------------------------------------------------------ */
  const ZONE_DEFS = [
    { code: 'z1', color: '#64748b', name: 'Z1 • Récupération', desc: '≤ 55 % de la référence plaine', min: 0.45, max: 0.55 },
    { code: 'z2', color: '#10b981', name: 'Z2 • Endurance (SV1)', desc: '56–70 %', min: 0.56, max: 0.70 },
    { code: 'z3', color: '#38bdf8', name: 'Z3 • Tempo / Inter-seuils', desc: '71–82 %', min: 0.71, max: 0.82 },
    { code: 'z4', color: '#f59e0b', name: 'Z4 • Seuil (SV2)', desc: '83–92 %', min: 0.83, max: 0.92 },
    { code: 'z5', color: '#ef4444', name: 'Z5 • VO2max', desc: '93–105 %', min: 0.93, max: 1.05 }
  ];

  function referenceZones(refPerf) {
    const ref = Number(refPerf);
    if (!isFinite(ref) || ref <= 0) return null;
    return ZONE_DEFS.map(z => ({
      ...z,
      min: +(ref * z.min).toFixed(1),
      max: +(ref * z.max).toFixed(1)
    }));
  }

  /* ------------------------------------------------------------------ *
   *  Allure (course)                                                     *
   * ------------------------------------------------------------------ */
  function formatPace(kmh) {
    const v = Number(kmh);
    if (!isFinite(v) || v <= 0) return '--:--';
    const minPerKm = 60 / v;
    let mins = Math.floor(minPerKm);
    let secs = Math.round((minPerKm - mins) * 60);
    if (secs === 60) { mins += 1; secs = 0; }
    return `${mins}:${secs < 10 ? '0' : ''}${secs}/km`;
  }

  /* ------------------------------------------------------------------ *
   *  Personnalisation de la disposition (préférences par profil).        *
   *  normalizeLayout(prefs, defaultOrder) : ordre sans doublon ni bloc   *
   *  inconnu, blocs manquants réajoutés, visibilité/repli invalides      *
   *  retombent sur les défauts, `null` → disposition d'origine.          *
   * ------------------------------------------------------------------ */
  function normalizeLayout(prefs, defaultOrder) {
    const order = Array.isArray(defaultOrder) ? defaultOrder : [];
    if (!prefs || typeof prefs !== 'object') {
      return { order: [...order], hidden: [], collapsed: [], customize: false, view: 'athlete' };
    }
    const seen = new Set();
    let ord = [];
    if (Array.isArray(prefs.order)) {
      for (const id of prefs.order) {
        if (order.includes(id) && !seen.has(id)) { seen.add(id); ord.push(id); }
      }
    }
    for (const id of order) if (!seen.has(id)) { seen.add(id); ord.push(id); }

    const validHidden = Array.isArray(prefs.hidden) ? [...new Set(prefs.hidden.filter(id => order.includes(id)))] : [];
    const validCollapsed = Array.isArray(prefs.collapsed) ? [...new Set(prefs.collapsed.filter(id => order.includes(id)))] : [];

    return {
      order: ord,
      hidden: validHidden,
      collapsed: validCollapsed,
      customize: prefs.customize === true,
      view: prefs.view === 'coach' ? 'coach' : 'athlete'
    };
  }

  const LAYOUT_PRESETS = {
    athlete: {
      order: ['cardProfile', 'cardChecklist', 'cardJournal', 'cardChart', 'cardZones', 'cardHypoxia', 'cardIndicators', 'cardDose', 'cardBlood'],
      hidden: ['cardBlood'],
      collapsed: [],
      customize: false,
      view: 'athlete'
    },
    coach: {
      order: ['cardIndicators', 'cardDose', 'cardBlood', 'cardJournal', 'cardChart', 'cardZones', 'cardHypoxia', 'cardProfile', 'cardChecklist'],
      hidden: [],
      collapsed: ['cardChecklist'],
      customize: false,
      view: 'coach'
    }
  };

  /* ------------------------------------------------------------------ *
   *  Migration du profil : v1 → v2, additive et réversible.             *
   *  - lls (total historique incluant le sommeil) → llsSymptoms          *
   *    (approximation documentée) + llsSleep séparé quand possible ;     *
   *    l'ancien total est conservé (llsLegacy) pour la réversibilité ;   *
   *  - hrv (log RMSSD) → rmssd (ms) + lnRmssd sans unité ;               *
   *  - modality par défaut 'hypobaric' ; sleepAlt dédoublé de alt.       *
   *  Aucune donnée n'est supprimée ; schemaVersion = 2.                  *
   * ------------------------------------------------------------------ */
  function migrateProfile(profile) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const out = { ...p };

    if (Array.isArray(out.logs)) {
      out.logs = out.logs.map(l => {
        if (!l || typeof l !== 'object') return l;
        const n = { ...l };
        if (n.lls !== undefined && n.llsLegacy === undefined) {
          n.llsLegacy = n.lls;
          const legacyTotal = Number(n.lls) || 0;
          const legacySleep = Number(n.llsSleep);
          const sleep = (isFinite(legacySleep) && legacySleep >= 0 && legacySleep <= 3) ? legacySleep : 0;
          n.llsSymptoms = Math.max(0, Math.min(12, legacyTotal - sleep));
          n.llsSleep = sleep;
        }
        if (n.rmssd === undefined && n.hrv !== undefined) {
          const hrv = Number(n.hrv);
          if (isFinite(hrv) && hrv > 0) {
            n.rmssd = Math.round(Math.exp(hrv) * 10) / 10;
            n.lnRmssd = hrv;
          }
        }
        if (n.modality === undefined) n.modality = 'hypobaric';
        if (n.sleepAlt === undefined && n.alt !== undefined) n.sleepAlt = n.alt;
        return n;
      });
    }

    if (out.schemaVersion === undefined || out.schemaVersion < 2) out.schemaVersion = 2;
    return out;
  }

  const api = {
    PIO2_ASSUMPTIONS,
    calcPiO2,
    normobaricEquivalentAlt,
    LL_SCALE,
    lakeLouiseTotal,
    amsScreening,
    LOG_RANGES,
    validateLog,
    EXPOSURE_MODALITIES,
    exposureDoseKmh,
    ZONE_DEFS,
    referenceZones,
    formatPace,
    normalizeLayout,
    LAYOUT_PRESETS,
    migrateProfile
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
