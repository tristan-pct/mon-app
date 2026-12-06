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


  /* ------------------------------------------------------------------ *
   *  Score de suivi (ex-« aptitude ») — indicateur de suivi UNIQUEMENT.  *
   *  - 5 sous-scores à parts égales (choix produit, non validé           *
   *    scientifiquement) ; chaque sous-score manquant est exclu du       *
   *    calcul et listé, jamais remplacé par une valeur fictive.          *
   *  - Les données biologiques n'y entrent pas (aucune fusion arbitraire)*
   *    ; elles apparaissent comme « complétude de préparation ».         *
   *  - Aucun verdict médical, aucune autorisation de départ.             *
   * ------------------------------------------------------------------ */
  const APTITUDE_METHOD = {
    weights: 'Les 5 sous-scores disponibles ont le même poids (1/5 chacun) : pondération choisie par le produit, non validée scientifiquement.',
    capRule: 'Si le dépistage du MAM est positif au dernier relevé (total ≥ 3 ET céphalées, Roach et al. 2018), le score total est plafonné à 45 : règle de prudence choisie par le produit, non validée scientifiquement.',
    subscores: [
      { id: 'acclim',    label: 'Acclimatation (SpO₂)',  window: 'moyenne des 3 derniers relevés' },
      { id: 'recovery',  label: 'Récupération (FCR/RMSSD)', window: 'dernier relevé vs base plaine' },
      { id: 'symptoms',  label: 'Symptômes (Lake Louise)',  window: 'dernier relevé' },
      { id: 'stability', label: 'Stabilité du poids',    window: 'dernier relevé vs poids de base' },
      { id: 'regularity',label: 'Régularité du suivi',   window: 'relevés présents sur les 7 derniers jours de stage' }
    ],
    thresholds: [
      { min: 75, label: 'Suivi solide', text: 'Indicateurs favorables. Poursuivre le suivi quotidien ; aucune conclusion médicale n\u2019en découle.' },
      { min: 50, label: 'Points à surveiller', text: 'Un ou plusieurs indicateurs méritent d\u2019être discutés avec l\u2019encadrement avant d\u2019augmenter la charge.' },
      { min: 0,  label: 'Plusieurs signaux à examiner', text: 'Plusieurs indicateurs s\u2019écartent de tes repères : privilégier l\u2019allègement et la discussion avec l\u2019encadrement. Ce score ne décide pas de la poursuite du stage.' }
    ],
    disclaimer: 'Indicateur de suivi et d\u2019aide à la discussion : ni un diagnostic, ni une autorisation médicale, ni une garantie de performance.'
  };

  function clamp100(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function avg(arr) {
    return arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null;
  }

  function computeAptitudeScore(profile, logs) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const real = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const subscores = [];
    const missing = [];
    const factors = [];
    const n = real.length;
    const last = n > 0 ? real[n - 1] : null;

    /* Acclimatation — SpO₂ moyenne des 3 derniers relevés */
    if (last && typeof last.spo2 === 'number') {
      const recent = real.slice(-3).map(l => l.spo2);
      const m = avg(recent);
      let v;
      if (m >= 95) v = 100;
      else if (m >= 88) v = 40 + (m - 88) * (60 / 7);
      else v = Math.max(0, (m - 82) * (40 / 6));
      v = clamp100(v);
      subscores.push({ id: 'acclim', label: APTITUDE_METHOD.subscores[0].label, value: v, detail: `SpO₂ moyenne ${m.toFixed(1)} % sur ${recent.length} relevé(s)` });
      factors.push(`SpO₂ moyenne ${m.toFixed(1)} % (3 derniers relevés) → sous-score ${v}/100.`);
    } else {
      missing.push({ id: 'acclim', label: APTITUDE_METHOD.subscores[0].label, howToComplete: 'Enregistre la SpO₂ du matin dans le journal (au moins un relevé).' });
    }

    /* Récupération — FCR et/ou RMSSD vs base plaine */
    const hasRhrBase = typeof p.rhrBase === 'number' && isFinite(p.rhrBase);
    const hasHrvBase = typeof p.lnRmssdBase === 'number' && isFinite(p.lnRmssdBase);
    let recoveryParts = [];
    if (last) {
      if (hasRhrBase && typeof last.rhr === 'number') {
        const drift = last.rhr - p.rhrBase;
        const v = drift <= 0 ? 100 : (drift >= 12 ? 25 : clamp100(100 - (drift / 12) * 75));
        recoveryParts.push(v);
        factors.push(`FC repos ${drift >= 0 ? '+' : ''}${drift} bpm vs base → volet FC ${v}/100.`);
      }
      if (hasHrvBase) {
        const lastLn = (typeof last.lnRmssd === 'number') ? last.lnRmssd : (typeof last.hrv === 'number' ? last.hrv : null);
        if (lastLn !== null) {
          const delta = lastLn - p.lnRmssdBase;
          let v;
          if (delta >= 0) v = 100;
          else if (delta >= -1) v = clamp100(100 + (delta + 1) * 80);
          else v = 20;
          recoveryParts.push(v);
          factors.push(`LnRMSSD ${delta >= 0 ? '+' : ''}${delta.toFixed(2)} vs base → volet VFC ${v}/100.`);
        }
      }
    }
    if (recoveryParts.length > 0) {
      const v = clamp100(avg(recoveryParts));
      subscores.push({ id: 'recovery', label: APTITUDE_METHOD.subscores[1].label, value: v, detail: `${recoveryParts.length} volet(s) disponible(s) sur FC repos / RMSSD` });
    } else {
      missing.push({ id: 'recovery', label: APTITUDE_METHOD.subscores[1].label, howToComplete: 'Renseigne une base plaine (FC repos et/ou LnRMSSD) dans le profil et enregistre un relevé.' });
    }

    /* Symptômes — Lake Louise 2018 du dernier relevé */
    if (last) {
      const llsSym = (last.llsSymptoms !== undefined && last.llsSymptoms !== null)
        ? last.llsSymptoms
        : (typeof last.lls === 'number' ? Math.max(0, Math.min(12, last.lls)) : null);
      if (llsSym !== null) {
        const head = (last.llsHead !== undefined && last.llsHead !== null) ? last.llsHead : null;
        const screening = amsScreening(llsSym, head);
        let v;
        if (llsSym === 0) v = 100;
        else if (llsSym <= 2) v = 70;
        else if (llsSym <= 4) v = 40;
        else v = 20;
        if (screening === true) v = Math.min(v, 20);
        v = clamp100(v);
        subscores.push({ id: 'symptoms', label: APTITUDE_METHOD.subscores[2].label, value: v, detail: `Lake Louise symptômes ${llsSym}/12` + (screening === true ? ' — dépistage positif (sommeil hors total)' : '') });
        factors.push(`Lake Louise symptômes ${llsSym}/12${screening === true ? ' avec céphalées : dépistage positif, à évaluer par l\u2019encadrement (Roach et al. 2018)' : ''} → sous-score ${v}/100.`);
      } else {
        missing.push({ id: 'symptoms', label: APTITUDE_METHOD.subscores[2].label, howToComplete: 'Complète le questionnaire Lake Louise dans le journal.' });
      }
    } else {
      missing.push({ id: 'symptoms', label: APTITUDE_METHOD.subscores[2].label, howToComplete: 'Enregistre une journée avec le questionnaire Lake Louise.' });
    }

    /* Stabilité du poids */
    if (last && typeof p.weight === 'number' && typeof last.wt === 'number' && p.weight > 0) {
      const diffPct = ((last.wt - p.weight) / p.weight) * 100;
      let v;
      if (Math.abs(diffPct) <= 0.5) v = 100;
      else if (diffPct < 0) v = diffPct <= -2.5 ? 30 : clamp100(100 + (diffPct + 0.5) * 28);
      else v = clamp100(100 - (diffPct - 0.5) * 20);
      subscores.push({ id: 'stability', label: APTITUDE_METHOD.subscores[3].label, value: v, detail: `Poids ${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)} % vs base` });
      factors.push(`Variation de poids ${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)} % vs base → sous-score ${v}/100.`);
    } else {
      missing.push({ id: 'stability', label: APTITUDE_METHOD.subscores[3].label, howToComplete: 'Renseigne le poids de base dans le profil et le poids du jour dans le journal.' });
    }

    /* Régularité du suivi — relevés sur les 7 derniers jours de stage */
    if (n > 0) {
      const lastDay = real[n - 1].day;
      const days = new Set(real.filter(l => l.day > lastDay - 7 && l.day <= lastDay).map(l => l.day));
      const v = clamp100((days.size / 7) * 100);
      subscores.push({ id: 'regularity', label: APTITUDE_METHOD.subscores[4].label, value: v, detail: `${days.size} jour(s) renseigné(s) sur les 7 derniers` });
      factors.push(`${days.size}/7 derniers jours renseignés → sous-score ${v}/100.`);
    } else {
      missing.push({ id: 'regularity', label: APTITUDE_METHOD.subscores[4].label, howToComplete: 'Enregistre tes relevés quotidiens pour suivre la régularité.' });
    }

    if (subscores.length === 0) {
      return { score: null, coverage: 0, subscores: [], missing, factors, verdict: null, method: APTITUDE_METHOD };
    }

    let score = clamp100(avg(subscores.map(s => s.value)));
    const coverage = clamp100((subscores.length / APTITUDE_METHOD.subscores.length) * 100);
    const screeningLast = (last && amsScreening(
      (last.llsSymptoms !== undefined && last.llsSymptoms !== null) ? last.llsSymptoms : (typeof last.lls === 'number' ? Math.max(0, Math.min(12, last.lls)) : null),
      (last.llsHead !== undefined && last.llsHead !== null) ? last.llsHead : null
    )) === true;
    if (screeningLast && score > 45) {
      score = 45;
      factors.push('Plafond appliqué : dépistage MAM positif au dernier relevé → score total limité à 45 (règle produit de prudence).');
    }
    const th = APTITUDE_METHOD.thresholds.find(t => score >= t.min);
    return {
      score,
      coverage,
      subscores,
      missing,
      factors,
      verdict: { label: th.label, text: th.text },
      method: APTITUDE_METHOD
    };
  }

  /* ------------------------------------------------------------------ *
   *  Recommandations actionnables (sportif / entraîneur).               *
   *  - Conditionnelles, révisables, jamais un ordre automatique.        *
   *  - Aucune supplémentation, aucun traitement, aucun diagnostic.      *
   *  - Ne conseille jamais de poursuivre une séance intense malgré      *
   *    des symptômes préoccupants.                                      *
   *  - Tendances uniquement (jamais une mesure isolée) ; si les données *
   *    sont insuffisantes, une recommandation de vérification est       *
   *    proposée au lieu d'une extrapolation.                            *
   * ------------------------------------------------------------------ */
  function buildRecommendations(profile, logs, view) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const audience = view === 'coach' ? 'coach' : 'athlete';
    const real = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const out = [];
    const add = (r) => out.push(Object.assign({
      audience: 'both', category: 'preparation', confidence: 'medium', source: null
    }, r));

    /* Préparation : prochaines étapes de la checklist */
    const doneCount = p.checklist ? Object.keys(p.checklist).filter(k => p.checklist[k]).length : 0;
    if (doneCount < 5) {
      add({
        id: 'checklist-next', audience: 'athlete', category: 'preparation', confidence: 'high',
        title: `Checklist de préparation : ${doneCount}/5 étapes validées`,
        text: 'Ouvre l\u2019onglet Profil et coche la prochaine étape. La checklist couvre le bilan, le matériel, l\u2019hydratation et les premières observations de terrain.',
        why: 'Champs de la checklist du profil non tous cochés.'
      });
    }

    /* Complétude du profil */
    const missingProfile = [];
    if (!p.refPerf) missingProfile.push('référence plaine (PMA/VMA)');
    if (!p.weight) missingProfile.push('poids de base');
    if (!p.rhrBase) missingProfile.push('FC repos de base');
    if (p.lnRmssdBase === undefined || p.lnRmssdBase === null) missingProfile.push('LnRMSSD de base');
    if (missingProfile.length > 0) {
      add({
        id: 'profile-incomplete', audience: 'both', category: 'preparation', confidence: 'high',
        title: 'Profil incomplet — les tendances ne peuvent pas être comparées à ta référence',
        text: `Renseigne : ${missingProfile.join(', ')}. Sans base de plaine, les variations en altitude restent impossibles à interpréter.`,
        why: `Champs absents du profil : ${missingProfile.join(', ')}.`
      });
    }

    /* Données insuffisantes : pas de tendances possibles */
    if (real.length < 3) {
      add({
        id: 'insufficient-data', audience: 'both', category: 'observed', confidence: 'high',
        title: real.length === 0 ? 'Aucun relevé enregistré' : 'Relevés insuffisants pour dégager une tendance',
        text: 'Les recommandations de tendance nécessitent au moins 3 relevés réels. En attendant : standardise tes mesures (moment, position, respiration pour la VFC) et vérifie le matériel.',
        why: `${real.length} relevé(s) réel(s) disponible(s).`
      });
      return out;
    }

    const last = real[real.length - 1];
    const llsSym = (last.llsSymptoms !== undefined && last.llsSymptoms !== null)
      ? last.llsSymptoms
      : (typeof last.lls === 'number' ? Math.max(0, Math.min(12, last.lls)) : null);
    const head = (last.llsHead !== undefined && last.llsHead !== null) ? last.llsHead : null;
    const screening = (llsSym !== null) ? amsScreening(llsSym, head) : null;

    /* Dépistage positif : sujet santé, jamais « continue l'entraînement » */
    if (screening === true) {
      add({
        id: 'ams-screening', audience: 'both', category: 'health', confidence: 'high',
        title: `Signalement compatible MAM (Lake Louise ${llsSym}/12, céphalées présentes)`,
        text: 'Outil de dépistage, pas un diagnostic. Suggéré : suspendre les intensités, hydrater, refaire le questionnaire dans quelques heures et en discuter avec l\u2019encadrement ou un professionnel de santé.',
        why: `Dernier relevé : total symptômes ${llsSym}/12 avec céphalées ≥ 1 (Roach et al. 2018, critère total ≥ 3 ET céphalées).`,
        source: 'Roach et al. 2018, DOI 10.1089/ham.2017.0164'
      });
    } else if (llsSym !== null && llsSym >= 1) {
      add({
        id: 'lls-mild', audience: 'both', category: 'observed', confidence: 'medium',
        title: `Symptômes légers signalés (Lake Louise ${llsSym}/12)`,
        text: 'Observation à suivre : refaire le questionnaire au prochain relevé et noter le contexte (montée, sommeil, hydratation). Ajuster la séance avec l\u2019encadrement si les symptômes persistent.',
        why: `Total symptômes ${llsSym}/12 au dernier relevé.`
      });
    }

    /* Tendance SpO₂ (≥ 4 relevés) */
    if (real.length >= 4) {
      const prev3 = avg(real.slice(-6, -3).map(l => l.spo2));
      const last3 = avg(real.slice(-3).map(l => l.spo2));
      if (prev3 !== null && last3 - prev3 <= -2) {
        add({
          id: 'spo2-downtrend', audience: 'both', category: 'training', confidence: 'medium',
          title: 'SpO₂ en baisse sur les derniers jours',
          text: 'Tendance observée sur tes propres relevés. Piste à discuter avec l\u2019entraîneur : privilégier des séances en bas de l\u2019intervalle des zones quelques jours et observer si la tendance se confirme.',
          why: `SpO₂ moyenne ${prev3.toFixed(1)} % (J-6→J-4) vs ${last3.toFixed(1)} % (3 derniers).`
        });
      } else if (last3 !== null && last3 < 90) {
        add({
          id: 'spo2-low', audience: 'both', category: 'observed', confidence: 'medium',
          title: `SpO₂ moyenne basse (${last3.toFixed(1)} %)`,
          text: 'Observation de terrain à mettre en regard du contexte (altitude, fatigue, mesure). À discuter avec l\u2019encadrement avant d\u2019augmenter la charge.',
          why: `Moyenne SpO₂ des 3 derniers relevés : ${last3.toFixed(1)} %.`
        });
      }
    }

    /* Tendance FC repos (≥ 4 relevés + base) */
    if (real.length >= 4 && typeof p.rhrBase === 'number') {
      const first2 = avg(real.slice(0, 2).map(l => l.rhr));
      const last2 = avg(real.slice(-2).map(l => l.rhr));
      if (first2 !== null && last2 - first2 >= 5) {
        add({
          id: 'rhr-uptrend', audience: 'both', category: 'training', confidence: 'medium',
          title: 'FC repos en hausse depuis le début du stage',
          text: 'Dérive possible (acclimatation, déshydratation, fatigue). Piste : vérifier l\u2019hydratation et les conditions de mesure, puis discuter la charge des prochaines séances avec l\u2019entraîneur.',
          why: `FC repos moyenne ${first2.toFixed(0)} bpm (2 premiers relevés) vs ${last2.toFixed(0)} bpm (2 derniers).`
        });
      }
    }

    /* Tendance RMSSD (≥ 3 relevés + base Ln) */
    if (real.length >= 3 && typeof p.lnRmssdBase === 'number') {
      const lastLn = (typeof last.lnRmssd === 'number') ? last.lnRmssd : (typeof last.hrv === 'number' ? last.hrv : null);
      if (lastLn !== null && (p.lnRmssdBase - lastLn) >= 0.5) {
        add({
          id: 'rmssd-downtrend', audience: 'both', category: 'training', confidence: 'medium',
          title: 'RMSSD en baisse marquée vs ta base',
          text: 'Une mesure ne suffit pas : cette piste s\u2019appuie sur la comparaison à ta base de plaine. Suggestion : observer la moyenne glissante sur 7 jours (Plews et al. 2013) et en parler avec l\u2019entraîneur avant d\u2019ajuster.',
          why: `LnRMSSD dernier relevé ${lastLn.toFixed(2)} vs base ${p.lnRmssdBase.toFixed(2)} (Δ ${(lastLn - p.lnRmssdBase).toFixed(2)}).`,
          source: 'Plews et al. 2013, DOI 10.1007/s40279-013-0071-8'
        });
      }
    }

    /* Poids : vigilance RED-S (≥ 3 relevés + base) */
    if (real.length >= 3 && typeof p.weight === 'number' && typeof last.wt === 'number' && p.weight > 0) {
      const diffPct = ((last.wt - p.weight) / p.weight) * 100;
      if (diffPct <= -1.5) {
        add({
          id: 'weight-loss', audience: 'both', category: 'health', confidence: 'medium',
          title: `Poids en baisse (${diffPct.toFixed(1)} % vs base)`,
          text: 'À contextualiser (hydratation, apports énergétiques). Une baisse prolongée fait évoquer un déficit énergétique relatif (RED-S) : sujet à soumettre à l\u2019encadrement ou à un professionnel de santé.',
          why: `Poids dernier relevé ${last.wt} kg vs base ${p.weight} kg.`,
          source: 'Mountjoy et al. 2014, DOI 10.1136/bjsports-2014-093502'
        });
      }
    }

    /* Spécifique entraîneur : complétude des journaux */
    if (audience === 'coach') {
      let gaps = 0;
      for (let i = 1; i < real.length; i++) if (real[i].day - real[i - 1].day > 2) gaps++;
      if (gaps > 0) {
        add({
          id: 'coach-gaps', audience: 'coach', category: 'preparation', confidence: 'high',
          title: `${gaps} trou(s) de suivi dans le journal`,
          text: 'Des journées sans relevé empêchent de distinguer un changement réel d\u2019une donnée manquante. Piste : relancer l\u2019athlète sur les jours manquants avant d\u2019ajuster les séances.',
          why: 'Écarts de plus de 2 jours entre relevés consécutifs.'
        });
      }
      add({
        id: 'coach-discussion', audience: 'coach', category: 'training', confidence: 'low',
        title: 'Points à passer en revue avec l\u2019athlète',
        text: 'Vérifier : conditions de mesure identiques, ressenti vs indicateurs, allures réellement tenues vs zones de référence. Les observations de terrain priment sur les repères calculés.',
        why: 'Rappel de méthode — applicable en continu.'
      });
    }

    return out;
  }

  /* ------------------------------------------------------------------ *
   *  Badges « sans pression » : préparation, régularité du suivi,       *
   *  curiosité. JAMAIS la tolérance aux symptômes, une SpO₂ basse,      *
   *  une exposition plus longue ou l'entraînement malgré des signaux.   *
   * ------------------------------------------------------------------ */
  function computeBadges(profile, logs, flags) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const f = (flags && typeof flags === 'object') ? flags : {};
    const real = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const badges = [];

    const doneCount = p.checklist ? Object.keys(p.checklist).filter(k => p.checklist[k]).length : 0;
    badges.push({
      id: 'checklist', label: 'Préparé', desc: 'Checklist de préparation complétée',
      earned: doneCount >= 5, progress: `${doneCount}/5`
    });

    badges.push({
      id: 'first-log', label: 'Premier relevé', desc: 'Première journée enregistrée dans le journal',
      earned: real.length >= 1, progress: `${Math.min(real.length, 1)}/1`
    });

    const lastDay = real.length ? real[real.length - 1].day : 0;
    const recentDays = new Set(real.filter(l => l.day > lastDay - 7 && l.day <= lastDay).map(l => l.day));
    badges.push({
      id: 'regular', label: 'Suivi régulier', desc: '5 journées renseignées sur les 7 derniers jours de stage',
      earned: recentDays.size >= 5, progress: `${Math.min(recentDays.size, 5)}/5`
    });

    const profileFields = ['athleteName', 'refPerf', 'weight', 'rhrBase', 'lnRmssdBase'];
    const filled = profileFields.filter(k => p[k] !== undefined && p[k] !== null && p[k] !== '').length;
    badges.push({
      id: 'profile', label: 'Profil complet', desc: 'Références de plaine renseignées',
      earned: filled >= profileFields.length, progress: `${filled}/${profileFields.length}`
    });

    badges.push({
      id: 'biblio', label: 'Curieux', desc: 'Bibliographie et limites des calculs consultées',
      earned: f.biblioRead === true, progress: f.biblioRead === true ? '1/1' : '0/1'
    });

    return badges;
  }

  /* ------------------------------------------------------------------ *
   *  Projection de stage (simulation, pas une prédiction individuelle). *
   *  scenario = { sleepAlt, trainAlt, days, modality, fio2Norm,         *
   *               hoursPerDay } ; renvoie jour par jour l'altitude      *
   *  effective utilisée, la PiO₂ associée et la dose cumulée km·h.      *
   * ------------------------------------------------------------------ */
  function stageProjection(scenario) {
    const sc = (scenario && typeof scenario === 'object') ? scenario : {};
    const days = Number(sc.days);
    if (!Number.isInteger(days) || days < 1 || days > 365) return null;
    const modality = ['hypobaric', 'normobaric', 'mixed'].includes(sc.modality) ? sc.modality : 'hypobaric';
    const hours = (sc.hoursPerDay === undefined || sc.hoursPerDay === null) ? 24 : Number(sc.hoursPerDay);
    if (!isFinite(hours) || hours < 0 || hours > 24) return null;

    let effSleep, effTrain = null, effNote = null;
    if (modality === 'normobaric') {
      const eq = normobaricEquivalentAlt(sc.fio2Norm);
      if (eq === null) return null;
      effSleep = eq;
      effNote = `Altitude équivalente estimée depuis FiO₂ ${sc.fio2Norm} % (modèle atmosphérique standard) — hypothèse, pas une mesure.`;
    } else {
      effSleep = Number(sc.sleepAlt);
      if (!isFinite(effSleep) || effSleep < 0 || effSleep > 6000) return null;
      if (modality === 'mixed' && sc.fio2Norm !== undefined && sc.fio2Norm !== null) {
        const eq = normobaricEquivalentAlt(sc.fio2Norm);
        if (eq !== null) effNote = `Scénario mixte : altitude naturelle ${sc.sleepAlt} m + fraction normobare (équivalent ≈ ${eq} m) — l'addition des deux expositions reste une simplification.`;
      }
    }
    const trainRaw = (sc.trainAlt === undefined || sc.trainAlt === null) ? effSleep : Number(sc.trainAlt);
    if (isFinite(trainRaw) && trainRaw >= 0 && trainRaw <= 6000) effTrain = trainRaw;

    const sleepGas = calcPiO2(Math.min(12000, effSleep));
    const list = [];
    let cum = 0;
    for (let d = 1; d <= days; d++) {
      cum += (effSleep / 1000) * hours;
      list.push({
        day: d,
        effSleepAlt: Math.round(effSleep),
        effTrainAlt: effTrain === null ? null : Math.round(effTrain),
        pio2Sleep: sleepGas ? sleepGas.pio2 : null,
        pio2Train: (effTrain !== null && calcPiO2(Math.min(12000, effTrain))) ? calcPiO2(Math.min(12000, effTrain)).pio2 : null,
        cumDose: +cum.toFixed(1)
      });
    }
    return {
      modality, days: list,
      doseTotal: { hypobaric: modality === 'hypobaric' ? +cum.toFixed(1) : (modality === 'mixed' ? +cum.toFixed(1) : 0), normobaric: modality === 'normobaric' ? +cum.toFixed(1) : 0, mixed: modality === 'mixed' ? +cum.toFixed(1) : 0, total: +cum.toFixed(1) },
      note: effNote,
      assumptions: PIO2_ASSUMPTIONS
    };
  }

  // ------------------------------------------------------------------
  // Préparation biologique : complétion du bilan + position vs intervalles
  // usuels indicatifs. Aucun score fusionné, aucun diagnostic : les
  // intervalles du laboratoire et l'avis d'un professionnel de santé
  // priment (Clénin et al. 2015).
  // ------------------------------------------------------------------
  const BIO_MARKERS = [
    { key: 'ferritin', label: 'Ferritine', unit: 'ng/mL', ranges: { M: [30, 300], F: [15, 200] },
      note: 'Les réserves en fer sont l\u2019un des éléments discutés avant une exposition en altitude ; les valeurs du laboratoire priment.' },
    { key: 'hb', label: 'Hémoglobine', unit: 'g/dL', ranges: { M: [13.5, 17.5], F: [12, 15.5] },
      note: 'Composante du transport de l\u2019oxygène, à interpréter avec l\u2019hydratation et l\u2019historique individuel.' },
    { key: 'cst', label: 'Coef. saturation transferrine', unit: '%', ranges: { M: [20, 50], F: [15, 50] },
      note: 'Reflet du transport du fer, à interpréter avec la ferritine et la CRP.' },
    { key: 'crp', label: 'CRP', unit: 'mg/L', ranges: { M: [0, 5], F: [0, 5] },
      note: 'Marqueur d\u2019inflammation : une CRP élevée peut modifier l\u2019interprétation des autres marqueurs, en particulier la ferritine.' },
    { key: 'retic', label: 'Réticulocytes', unit: '%', ranges: { M: [0.5, 2.5], F: [0.5, 2.5] },
      note: 'Régénération érythrocytaire, à interpréter sur plusieurs bilans.' },
    { key: 'stfr', label: 'sTfR', unit: 'mg/L', ranges: { M: [0.8, 2.0], F: [0.8, 2.0] },
      note: 'Marqueur du besoin en fer, sensible à l\u2019entraînement ; interprétation en ensemble avec la ferritine.' }
  ];

  function validMarkerValue(v) {
    if (v === undefined || v === null || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function computeBioReadiness(profile) {
    const p = profile || {};
    const sex = p.sex === 'F' ? 'F' : 'M';
    const present = [];
    const missing = [];
    const flags = [];
    BIO_MARKERS.forEach(m => {
      const v = validMarkerValue(p[m.key]);
      if (v === null) {
        missing.push({ key: m.key, label: m.label, unit: m.unit });
        return;
      }
      const range = m.ranges[sex];
      const inRange = v >= range[0] && v <= range[1];
      if (!inRange) {
        flags.push({
          key: m.key, label: m.label, value: v, unit: m.unit, range,
          text: `${m.label} à ${v} ${m.unit} — hors intervalle usuel indicatif ${range[0]}–${range[1]} ${m.unit} (sexe ${sex === 'F' ? 'F' : 'M'}). ${m.note} À discuter avec un professionnel de santé : ce repère ne pose aucun diagnostic.`
        });
      } else {
        present.push({ key: m.key, label: m.label, value: v, unit: m.unit, range });
      }
    });
    const crpValue = validMarkerValue(p.crp);
    const crpHigh = crpValue !== null && crpValue > 5;
    const crpNote = crpHigh
      ? 'CRP supérieure à 5 mg/L : phase inflammatoire possible — la ferritine peut être faussement élevée pendant une phase aiguë (Clénin et al. 2015). Interpréter l’ensemble avec un professionnel de santé.'
      : null;

    // Prescriptions usuelles : repères de la littérature, dont la
    // posologie est adaptée par un professionnel de santé.
    const suggestions = [];
    const ferMin = sex === 'F' ? 40 : 50;
    const fer = validMarkerValue(p.ferritin);
    if (crpHigh) {
      suggestions.push({
        key: 'inflammation', title: 'Inflammation détectée (CRP > 5 mg/L)',
        text: 'Attendre la résolution de la phase inflammatoire avant d’interpréter la ferritine et de débuter un protocole martial. Avis médical recommandé pour identifier la cause.',
        source: 'Clénin et al. 2015, Swiss Med Wkly 145:w14196'
      });
    }
    if (fer !== null && fer < 20) {
      suggestions.push({
        key: 'fer-deficit-severe', title: 'Réserves en fer très basses (ferritine < 20 ng/mL)',
        text: 'Pratique usuelle décrite pour l’athlète déficitaire : 100 mg de fer élémentaire le matin à jeun, un jour sur deux, avec vitamine C (200–500 mg) pour améliorer l’absorption, pendant 4 à 6 semaines, puis contrôle de la ferritine. Éviter la prise autour des séances intenses (pic d’hepcidine). Prescription et suivi par un médecin indispensables.',
        source: 'Clénin et al. 2015 ; pratique usuelle de médecine du sport'
      });
    } else if (fer !== null && fer < 30) {
      suggestions.push({
        key: 'fer-deficit', title: 'Ferritine basse (< 30 ng/mL) — déficit martial probable',
        text: 'Pratique usuelle : 50–100 mg de fer élémentaire le matin à jeun, un jour sur deux, avec vitamine C, à débuter 3 semaines avant le stage et poursuivre pendant l’exposition, puis contrôle de la ferritine après 4 à 6 semaines. Posologie à confirmer par un médecin (bilan complet : CST, CRP, réticulocytes, sTfR).',
        source: 'Clénin et al. 2015, Swiss Med Wkly 145:w14196'
      });
    } else if (fer !== null && fer < ferMin) {
      suggestions.push({
        key: 'fer-low', title: 'Réserves limites pour un stage en altitude (ferritine < ' + ferMin + ' ng/mL)',
        text: 'Pratique usuelle de soutien pré-stage : 40–60 mg de bisglycinate de fer le matin à jeun avec vitamine C, à débuter J-14 et maintenir durant le stage. Adaptation de la posologie par un professionnel de santé selon le bilan.',
        source: 'Clénin et al. 2015 ; recommandations usuelles de préparation en altitude'
      });
    }
    if (fer !== null && fer >= ferMin && !crpHigh) {
      suggestions.push({
        key: 'fer-ok', title: 'Réserves en fer compatibles avec une exposition en altitude',
        text: 'Ferritine à ' + fer + ' ng/mL (seuil usuel de discussion : ' + ferMin + ' ng/mL' + (sex === 'F' ? ' pour une femme' : ' pour un homme') + '). Un soutien en fer n’est pas systématique : la décision d’un éventuel soutien dès J-14 (> 14 jours au-dessus de 2000 m) se prend avec un médecin.',
        source: 'Clénin et al. 2015'
      });
    }

    return {
      sex,
      present,
      missing,
      flags,
      crpNote,
      suggestions,
      presentCount: present.length,
      total: BIO_MARKERS.length,
      complete: missing.length === 0,
      summary: missing.length === 0
        ? `Bilan renseigné : ${present.length}/${BIO_MARKERS.length} marqueurs disponibles pour la discussion avec l\u2019encadrement et un professionnel de santé.`
        : `Bilan incomplet : ${present.length}/${BIO_MARKERS.length} marqueurs renseignés. Les données manquantes ne sont jamais inventées — complète-les à partir de résultats de laboratoire réels.`
    };
  }

  // ------------------------------------------------------------------
  // Repères descriptifs de protocoles par altitude. Ce sont des
  // descriptions d'usage courant dans la littérature (Imray et al. 2010 ;
  // consensus d'entraînement en altitude), pas une prescription ni une
  // recommandation individuelle : le choix du site relève de l'athlète,
  // de l'entraîneur et, le cas échéant, d'un avis médical.
  // ------------------------------------------------------------------
  const ALTITUDE_PROTOCOLS = [
    { min: 1200, max: 1600, name: 'Altitude douce', desc: 'Stimulus d\u2019altitude généralement modéré ; souvent utilisée pour une première expérience ou un gain de globules rouges plus progressif. L\u2019adaptation individuelle reste très variable.' },
    { min: 1600, max: 2000, name: 'Altitude classique', desc: 'Plage d\u2019altitude usuelle des stages « vie et entraînement » (LHTH) et de nombreux sites européens (ex. Font-Romeu 1850 m). Équilibre fréquemment recherché entre stimulus et qualité d\u2019entraînement.' },
    { min: 2000, max: 2500, name: 'Haute altitude / protocoles LHTL', desc: 'Stimulus plus marqué ; souvent associée à des protocoles « dormir haut, s\u2019entraîner bas » (LHTL) pour préserver la qualité mécanique des séances. Surveillance renforcée des signaux de récupération.' },
    { min: 2500, max: 3000, name: 'Très haute altitude (encadrement renforcé)', desc: 'Expositions plus exigeantes, généralement plus courtes et très encadrées ; la réponse individuelle y est encore plus variable et l\u2019avis médical est d\u2019autant plus pertinent.' }
  ];

  function altitudeProtocol(alt) {
    const h = Number(alt);
    if (!Number.isFinite(h)) return null;
    for (const band of ALTITUDE_PROTOCOLS) {
      if (h >= band.min && h < band.max) return band;
    }
    return null;
  }

  // ------------------------------------------------------------------
  // Test terrain (observation individuelle, ex. J2) : valeurs mesurées
  // par l\u2019athlète, restituées telles quelles avec des repères
  // indicatifs du produit. Aucune correction automatique des zones n\u2019en
  // découle : l\u2019ajustement éventuel est un choix manuel du sportif ou
  // de l\u2019entraîneur.
  // ------------------------------------------------------------------
  function terrainTestObservation(profile) {
    const p = profile || {};
    const spo2 = validMarkerValue(p.calSpo2);
    const hrDrift = validMarkerValue(p.calHrDrift);
    if (spo2 === null && hrDrift === null) return null;
    const spo2Flag = spo2 !== null && spo2 < 88;
    const driftFlag = hrDrift !== null && hrDrift > 10;
    const parts = [];
    if (spo2 !== null) parts.push(`SpO₂ fin d\u2019effort ${spo2} %`);
    if (hrDrift !== null) parts.push(`dérive FC +${hrDrift} bpm vs plaine`);
    return {
      spo2,
      hrDrift,
      spo2Flag,
      driftFlag,
      text: `Observation enregistrée : ${parts.join(' • ')}.`
        + (spo2Flag ? ' SpO₂ d\u2019effort inférieure au repère indicatif de 88 % — signe d\u2019une réponse individuelle marquée à discuter avec l\u2019encadrement.' : '')
        + (driftFlag ? ' Dérive cardiaque supérieure au repère indicatif de +10 bpm — à considérer avec le ressenti et les allures réellement tenues.' : '')
        + ((!spo2Flag && !driftFlag) ? ' Valeurs dans les repères indicatifs du produit ; à confronter au ressenti et à la tendance des jours suivants.' : '')
        + ' Ces repères (88 %, +10 bpm) sont des choix produit indicatifs, non validés scientifiquement individuellement : ils ne constituent ni un diagnostic ni une consigne d\u2019entraînement.'
    };
  }

  // Ajustement manuel des zones : pourcentage choisi par l'utilisateur
  // (0 à 20 %), appliqué uniquement s'il est activé. Un coefficient
  // générique automatique n'est pas appliqué : ce réglage est une
  // décision explicite du sportif ou de l'entraîneur.
  function personalZoneOffset(pct, enabled) {
    if (!enabled) return 0;
    const n = Number(pct);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(20, Math.round(n * 10) / 10);
  }

  // ------------------------------------------------------------------
  // Indice d'Aptitude (version d'origine rétablie) : préparation
  // hématologique + signaux récents du journal. Aide à la préparation ;
  // ne remplace pas un avis médical.
  // ------------------------------------------------------------------
  function computeAptitudeIndex(profile, logs) {
    const p = profile || {};
    const realLogs = (logs || []).filter(l => l.demo !== true);
    const sex = p.sex === 'F' ? 'F' : 'M';
    const ferMin = sex === 'F' ? 40 : 50;
    const targetHb = sex === 'F' ? 12 : 14;
    const factors = [];
    const num = v => (v === undefined || v === null || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);

    const ferritin = num(p.ferritin);
    const cst = num(p.cst);
    const hb = num(p.hb);
    const crp = num(p.crp);
    const crpHigh = crp !== null && crp > 5;
    const effectiveFerritin = ferritin === null ? null : (crpHigh ? ferritin * 0.7 : ferritin);
    let bioPresent = false;

    let score = 15;
    factors.push({ label: 'Base', pts: '+15', detail: 'socle de départ de l\u2019indice' });

    if (effectiveFerritin !== null) {
      bioPresent = true;
      let pts;
      if (effectiveFerritin >= ferMin) pts = 45;
      else if (effectiveFerritin >= 30) pts = 25 + ((effectiveFerritin - 30) / (ferMin - 30)) * 20;
      else pts = (effectiveFerritin / 30) * 25;
      pts = Math.round(pts);
      score += pts;
      factors.push({ label: `Ferritine ${ferritin} ng/mL${crpHigh ? ' (corrigée CRP)' : ''}`, pts: `+${pts}`, detail: `seuil usuel de discussion : ${ferMin} ng/mL (sexe ${sex === 'F' ? 'F' : 'M'})` });
    } else {
      factors.push({ label: 'Ferritine non renseignée', pts: '+0', detail: 'renseigne le bilan sanguin pour cet axe (contribution maximale : +45)' });
    }

    if (cst !== null) {
      bioPresent = true;
      let pts;
      if (cst >= 25 && cst <= 50) pts = 15;
      else if (cst >= 20) pts = 8;
      else pts = (cst / 20) * 5;
      pts = Math.round(pts);
      score += pts;
      factors.push({ label: `CST ${cst} %`, pts: `+${pts}`, detail: 'plage usuelle 25–50 %' });
    } else {
      factors.push({ label: 'CST non renseigné', pts: '+0', detail: 'contribution maximale : +15' });
    }

    if (hb !== null) {
      bioPresent = true;
      let pts;
      if (hb >= targetHb) pts = 15;
      else if (hb >= targetHb - 2) pts = 8;
      else pts = 3;
      score += pts;
      factors.push({ label: `Hb ${hb} g/dL`, pts: `+${pts}`, detail: `cible usuelle ${targetHb} g/dL (sexe ${sex === 'F' ? 'F' : 'M'})` });
    } else {
      factors.push({ label: 'Hémoglobine non renseignée', pts: '+0', detail: 'contribution maximale : +15' });
    }

    if (crpHigh) {
      score -= 10;
      factors.push({ label: `CRP ${crp} mg/L (inflammation)`, pts: '-10', detail: 'ferritine potentiellement surestimée — avis médical recommandé' });
    }

    const last = realLogs.length > 0 ? realLogs[realLogs.length - 1] : null;
    let fatigue = 0;
    if (last) {
      const rhrBase = num(p.rhrBase);
      const hrvBase = num(p.lnRmssdBase);
      const weightBase = num(p.weight);
      if (last.spo2 !== undefined && last.spo2 < 90) {
        fatigue += 14;
        factors.push({ label: `SpO₂ récente ${last.spo2} % (< 90)`, pts: '-14', detail: 'signal d\u2019acclimatation du dernier relevé' });
      }
      if (rhrBase !== null && (last.rhr - rhrBase) >= 8) {
        fatigue += 14;
        factors.push({ label: `FC repos +${last.rhr - rhrBase} bpm vs base`, pts: '-14', detail: 'dérive cardiaque du dernier relevé' });
      }
      const ln = num(last.lnRmssd);
      if (hrvBase !== null && ln !== null && (hrvBase - ln) >= 0.5) {
        fatigue += 10;
        factors.push({ label: `LnRMSSD −${(hrvBase - ln).toFixed(2)} vs base`, pts: '-10', detail: 'baisse de variabilité cardiaque du dernier relevé' });
      }
      if ((last.llsSymptoms !== undefined ? last.llsSymptoms : last.lls) >= 4) {
        fatigue += 15;
        factors.push({ label: `Lake Louise élevé (${(last.llsSymptoms !== undefined ? last.llsSymptoms : last.lls)}/12)`, pts: '-15', detail: 'symptômes récents — allègement et discussion' });
      }
      if (weightBase !== null && last.weight !== undefined && weightBase > 0) {
        const wDiff = ((last.weight - weightBase) / weightBase) * 100;
        if (wDiff <= -1.5) {
          fatigue += 10;
          factors.push({ label: `Poids ${wDiff.toFixed(1)} % vs base`, pts: '-10', detail: 'perte de poids à contextualiser (hydratation, apports)' });
        }
      }
    } else {
      factors.push({ label: 'Aucun relevé journal', pts: '+0', detail: 'les signaux récents (SpO₂, FCR, RMSSD, poids, symptômes) ne peuvent pas être évalués' });
    }

    score = Math.max(0, Math.min(100, Math.round(score - fatigue)));

    let color, label, sub;
    if (score >= 75) {
      color = 'var(--ok)';
      label = 'Aptitude Excellente';
      sub = 'Profil hématologique et autonome optimal.';
    } else if (score >= 50) {
      color = 'var(--warn)';
      label = 'Aptitude Modérée';
      sub = 'Vigilance requise sur les réserves ou la récupération.';
    } else {
      color = 'var(--danger)';
      label = 'Risque Élevé / Carence';
      sub = 'Correction biologique ou allègement requis.';
      if (!bioPresent) sub = 'Bilan sanguin non renseigné : l\u2019indice reflète surtout les signaux du journal. Complète le bilan pour un indice exploitable.';
    }

    let advice;
    if (score < 45) {
      advice = { color: 'var(--danger)', title: 'Altitude Déconseillée (< 1200 m)', text: `Indice d'aptitude insuffisant (${score} %). Traiter les carences ou signaux identifiés, et discuter du calendrier avec un professionnel de santé avant toute exposition.` };
    } else if (score < 65) {
      advice = { color: 'var(--warn)', title: 'Hypoxie Modérée Ciblée (1300–1600 m)', text: 'Privilégier la moyenne altitude ou un protocole LHTL doux ; revoir l\u2019indice après correction des points identifiés.' };
    } else if (score < 82) {
      advice = { color: 'var(--accent)', title: 'Altitude Classique Optimale (1600–1950 m)', text: 'Profil adapté pour des sites comme Font-Romeu (1850 m), avec 4–5 jours en Z1–Z2 à l\u2019arrivée.' };
    } else {
      advice = { color: 'var(--ok)', title: 'Haute Altitude ou LHTL Poussé (1850–2400 m)', text: 'Réserves optimales permettant d\u2019atteindre 600–1000 km·h (Font-Romeu, Tignes, Sierra Nevada).' };
    }

    return { score, color, label, sub, factors, advice, bioPresent };
  }

  // ------------------------------------------------------------------
  // Modèle de perte aérobie en altitude (version d'origine rétablie) :
  // calibration par phase + correction issue du test terrain J2.
  // Modèle empirique du produit, ajustable manuellement par l'utilisateur.
  // ------------------------------------------------------------------
  function altitudeDropPct(opts) {
    const o = opts || {};
    const num = v => (v === undefined || v === null || v === '' || !Number.isFinite(Number(v))) ? null : Number(v);
    const trainAlt = num(o.trainAlt);
    if (trainAlt === null || trainAlt < 0) return null;
    const phase = [1, 2, 3].includes(o.phase) ? o.phase : 1;
    const refPerf = num(o.refPerf) || 0;
    const weight = num(o.weight) || 70;
    const sport = o.sport === 'kmh' ? 'kmh' : 'W';
    const wPerKg = sport === 'W' ? (refPerf / weight) : (refPerf / 3.4);
    const isHighAero = wPerKg >= 5.2;
    const baseRate = isHighAero ? 7.2 : 5.8;
    const phaseRecovery = phase === 1 ? 1.0 : (phase === 2 ? 0.82 : 0.68);
    const effectiveAlt = Math.max(0, trainAlt - 1000);
    const modelDrop = (effectiveAlt / 1000) * baseRate * phaseRecovery;

    const calSpo2 = num(o.calSpo2);
    const calHrDrift = num(o.calHrDrift);
    let calDelta = 0;
    let calApplied = false;
    if ((calSpo2 !== null || calHrDrift !== null) && trainAlt > 1000) {
      calApplied = true;
      if (calSpo2 !== null && calSpo2 < 88) calDelta += (88 - calSpo2) * 0.6;
      if (calHrDrift !== null && calHrDrift > 10) calDelta += (calHrDrift - 10) * 0.25;
      if (calSpo2 !== null && calHrDrift !== null && calSpo2 >= 92 && calHrDrift <= 5) calDelta -= 1.2;
    }

    const dropPct = Math.max(0, modelDrop + calDelta);
    return { dropPct, modelDrop, calDelta, calApplied, wPerKg, isHighAero, baseRate, phaseRecovery, phase };
  }

  function hbmassGainPct(totalKmh) {
    const k = Number(totalKmh);
    if (!Number.isFinite(k) || k <= 0) return 0;
    return Math.min(6.5, k * 0.005);
  }

  /**
   * Fonctions du modele V2 utilisees par l'interface (restaurees, cf. commit 54bbfcf).
   */

  /** Perte aerobie en % a une altitude d'entrainement donnee. Lineaire de 1000 m a 2200 m, puis 1,6x plus raide au-dela. */
  function aerobicLossPct(alt, baseRate, phaseRecovery) {
    if (!alt || alt <= 1000) return 0;
    const linearPart = Math.max(0, Math.min(alt, 2200) - 1000);
    const steepPart = Math.max(0, alt - 2200);
    return ((linearPart / 1000) * baseRate + (steepPart / 1000) * baseRate * 1.6) * phaseRecovery;
  }

  /** Borne la correction individuelle J2 a ±4 % pour eviter les surcorrections. */
  function clampCalDelta(delta) {
    return Math.max(-4, Math.min(4, delta));
  }

  /** Dose hypoxique cumulee en km-h, avec altitude de sommeil stockee par journee (fallback : altitude courante). */
  function hypoxicDoseKmh(logs, fallbackAlt) {
    return (logs || []).reduce((sum, l) => {
      const alt = (l.alt != null) ? l.alt : fallbackAlt;
      return sum + ((alt / 1000) * (l.hypHours != null ? l.hypHours : 24));
    }, 0);
  }

  /** Indice d'aptitude au DEPART (biologique uniquement : fer, transport O2, inflammation). 0-100. */
  /** Détail de notation de l'indice biologique (Départ). */
  function bloodScoreBreakdown(v) {
    const minOp = v.sex === 'F' ? 40 : 50;
    const targetHb = v.sex === 'F' ? 12 : 14;
    const factors = [{ label: 'Socle', pts: '+15', detail: 'socle de départ de l\'indice biologique' }];
    let score = 15;
    const add = (label, pts, detail) => { score += pts; factors.push({ label: label, pts: '+' + pts, detail: detail }); };
    const sub = (label, pts, detail) => { score += pts; factors.push({ label: label, pts: String(pts).replace('-', '−'), detail: detail }); };

    if (v.ferritin >= minOp) add('Ferritine ' + v.ferritin + ' ng/mL (≥ ' + minOp + ')', 45, 'réserves optimales (seuil usuel, sexe ' + (v.sex === 'F' ? 'F' : 'M') + ')');
    else if (v.ferritin >= 30) add('Ferritine ' + v.ferritin + ' ng/mL (30–' + minOp + ')', Math.round(25 + ((v.ferritin - 30) / (minOp - 30)) * 20), 'réserves à consolider avant le départ');
    else add('Ferritine ' + v.ferritin + ' ng/mL (< 30)', Math.round((v.ferritin / 30) * 25), 'carence probable : protocole fer + avis médical');

    if (v.cst >= 25 && v.cst <= 50) add('CST ' + v.cst + ' % (25–50)', 15, 'transport du fer efficace');
    else if (v.cst >= 20) add('CST ' + v.cst + ' % (20–25)', 8, 'transport du fer limite');
    else add('CST ' + v.cst + ' % (< 20)', Math.round((v.cst / 20) * 5), 'transport du fer insuffisant');

    if (v.hb >= targetHb) add('Hb ' + v.hb + ' g/dL (≥ ' + targetHb + ')', 15, 'capacité de transport de l\'O2 (cible sexe ' + (v.sex === 'F' ? 'F' : 'M') + ')');
    else if (v.hb >= targetHb - 2) add('Hb ' + v.hb + ' g/dL (' + (targetHb - 2) + '–' + targetHb + ')', 8, 'hémoglobine un peu basse');
    else add('Hb ' + v.hb + ' g/dL (< ' + (targetHb - 2) + ')', 3, 'hémoglobine basse : avis médical');

    if (v.crpHigh) sub('CRP > 5 mg/L (inflammation)', -10, 'ferritine potentiellement surestimée — bilan à refaire');
    return { score: Math.max(0, Math.min(100, Math.round(score))), factors: factors };
  }

  function bloodAptitudeScore(v) { return bloodScoreBreakdown(v).score; }

  /** Détail de notation de l'aptitude du JOUR (acclimatation) : socle 100 + pénalités croisées. */
  function dayScoreBreakdown(v) {
    const factors = [{ label: 'Socle', pts: '100', detail: 'point de départ : journée sans signal négatif' }];
    let penalty = 0;
    const fr = n => String(n).replace('.', ',');
    const add = (label, pts, detail) => { penalty += pts; factors.push({ label: label, pts: '−' + pts, detail: detail }); };
    if (v.spo2 != null && v.spo2 < 90) add('SpO2 ' + v.spo2 + ' % (< 90)', 25, 'oxygénation dégradée : alléger la journée, hydrater, surveiller');
    if (v.rhrDiff != null && v.rhrDiff >= 8) add('FC repos +' + v.rhrDiff + ' bpm vs base (≥ 8)', 25, 'dérive cardiaque : récupération insuffisante');
    if (v.hrv != null && (v.hrvBase - v.hrv) >= 0.5) add('VFC en baisse (−' + fr(+(v.hrvBase - v.hrv).toFixed(2)) + ' vs base, ≥ 0,50)', 20, 'système autonome sollicité');
    if (v.lls >= 4) add('Lake Louise ' + v.lls + '/12 (≥ 4)', 30, 'symptômes marqués d\'intolérance hypoxique : pas d\'intensité');
    else if (v.lls === 3) add('Lake Louise 3/12 (seuil MAM)', 15, 'symptômes au seuil : vigilance, Z1 uniquement');
    if (v.weightDiffPct != null && v.weightDiffPct <= -1.5) add('Poids ' + fr(+v.weightDiffPct.toFixed(1)) + ' % vs base (≤ −1,5 %)', 20, 'déshydratation ou déficit énergétique possible');
    if (v.sleepH != null && v.sleepH < 5) add('Sommeil ' + fr(v.sleepH) + ' h (< 5 h)', 15, 'nuit très courte : privilégier Z1 ou repos');
    else if (v.sleepH != null && v.sleepH < 6.5) add('Sommeil ' + fr(v.sleepH) + ' h (< 6,5 h)', 10, 'récupération nocturne limite');
    if (v.acwr != null && v.acwr >= 1.5) add('Charge aiguë/chronique ' + fr(v.acwr) + ' (≥ 1,50)', 20, 'pics de charge : risque de surcharge, réduire 30–50 %');
    else if (v.acwr != null && v.acwr >= 1.3) add('Charge aiguë/chronique ' + fr(v.acwr) + ' (≥ 1,30)', 12, 'charge aiguë élevée par rapport à la chronique');
    if (v.monotony != null && v.monotony >= 2) add('Monotonie de Foster ' + fr(v.monotony) + ' (≥ 2)', 8, 'entraînement trop uniforme : varier les intensités');
    return { score: Math.max(0, 100 - penalty), factors: factors };
  }

  /** Indice d'aptitude du JOUR (délégué au détail de notation). 0-100. */
  function dayAptitudeScore(v) { return dayScoreBreakdown(v).score; }

  /** Détail de notation de la forme (questionnaires pré-stage). */
  function questScoreBreakdown(v) {
    const factors = [{ label: 'Socle', pts: '100', detail: 'point de départ : questionnaires pré-stage' }];
    let penalty = 0;
    const add = (label, pts, detail) => { penalty += pts; factors.push({ label: label, pts: '−' + pts, detail: detail }); };
    if (v.hoop != null) { if (v.hoop >= 18) add('Hooper ' + v.hoop + '/28 (≥ 18)', 30, 'fatigue élevée déclarée'); else if (v.hoop >= 13) add('Hooper ' + v.hoop + '/28 (≥ 13)', 15, 'fatigue modérée déclarée'); }
    if (v.pss != null) { if (v.pss >= 10) add('PSS-4 ' + v.pss + '/16 (≥ 10)', 25, 'stress élevé : il pèse sur la récupération en altitude'); else if (v.pss >= 7) add('PSS-4 ' + v.pss + '/16 (≥ 7)', 12, 'stress modéré : à surveiller'); }
    if (v.infection) add('Maladie récente', 20, 'risque accru : avis médical avant le départ');
    if (v.sleepDebt) add('Dette de sommeil', 12, 'rétablir 7–9 h par nuit avant le départ');
    if (v.mamHistory) add('Antécédent de mal aigu des montagnes', 8, 'acclimatation à mener plus progressivement');
    return { score: Math.max(0, 100 - penalty), factors: factors };
  }

  /** Indice "forme" pre-stage (délégué au détail de notation). 0-100. */
  function questAptitudeScore(v) { return questScoreBreakdown(v).score; }

  function fosterMonotony(dailyLoads) {
    const L = (dailyLoads || []).filter(v => v != null && v >= 0);
    if (L.length < 4) return null;
    const mean = L.reduce((a, b) => a + b, 0) / L.length;
    if (mean <= 0) return null;
    const sd = Math.sqrt(L.reduce((s, x) => s + (x - mean) * (x - mean), 0) / L.length);
    if (sd <= 0) return null;
    return +(mean / sd).toFixed(2);
  }

  function acwr(dailyLoads) {
    const L = (dailyLoads || []).filter(v => v != null && v >= 0);
    if (L.length < 10) return null;
    const acute = L.slice(-7).reduce((a, b) => a + b, 0) / 7;
    const chronic = L.slice(-28).reduce((a, b) => a + b, 0) / Math.min(28, L.length);
    if (chronic <= 0) return null;
    return +(acute / chronic).toFixed(2);
  }

  function carbsDuringEffort(opts) {
    const o = opts || {};
    const dur = Number(o.durationMin);
    if (!isFinite(dur) || dur <= 0) return null;
    let lo = 0, hi = 0;
    if (dur < 45) { lo = 0; hi = 0; }
    else if (dur < 60) { lo = 0; hi = 30; }
    else if (dur <= 150) { lo = 30; hi = 60; }
    else { lo = 60; hi = 90; }
    if (hi > 0) {
      if (o.intensity === 'low') hi = (lo + hi) / 2;
      else if (o.intensity === 'high') lo = (lo + hi) / 2;
    }
    let wf = 1;
    const w = Number(o.weightKg);
    if (isFinite(w) && w >= 30 && w <= 200) wf = Math.min(1.15, Math.max(0.8, w / 70));
    const r5 = v => Math.round(v / 5) * 5;
    const hot = o.hot === true;
    const mix = hi === 0 ? 'none' : (hi > 60 ? 'multi' : 'single');
    return {
      durationMin: dur,
      gPerHour: [r5(lo * wf), r5(hi * wf)],
      totalG: [r5(lo * wf * (dur / 60)), r5(hi * wf * (dur / 60))],
      mix,
      fluidsMlH: hot ? [500, 900] : [400, 800],
      sodiumMgH: hot ? [400, 900] : [300, 600],
      weightFactor: +wf.toFixed(2),
      ultra: dur > 240
    };
  }

  function gutTrainingPlan(opts) {
    const o = opts || {};
    const start = Number(o.startGh);
    const goal = Number(o.goalGh);
    if (!isFinite(start) || !isFinite(goal)) return null;
    if (start < 10 || goal < 10 || start > goal || goal > 120) return null;
    const spw = Math.min(4, Math.max(1, Math.round(Number(o.sessionsPerWeek) || 2)));
    const weeks = [];
    let target = start;
    for (let week = 1; week <= 24; week++) {
      weeks.push({ week: week, targetGh: target, focus: week <= 2 ? 'adaptation' : 'progression' });
      if (target >= goal) break;
      target = Math.min(goal, target + 10);
    }
    weeks[weeks.length - 1].focus = 'simulation';
    return { startGh: start, goalGh: goal, sessionsPerWeek: spw, weeks: weeks };
  }

  function crossInsights(profile, logs) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const L = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const out = [];
    const add = (sev, title, text) => out.push({ sev: sev, title: title, text: text });
    const num = v => (v == null || v === '' || isNaN(+v)) ? null : +v;
    const f1 = v => v.toFixed(1).replace('.', ',');
    const f2 = v => v.toFixed(2).replace('.', ',');
    if (L.length < 3) {
      add('info', 'Analyse croisée : encore trop peu de données',
        'Croiser les métriques demande au moins 3 relevés. Continuez le rituel du matin (SpO2, FC repos, VFC, poids, sommeil, séance) : chaque donnée supplémentaire rend les recommandations plus justes — tout est facultatif, seules les valeurs mesurées comptent.');
      return out;
    }
    const last = L[L.length - 1];
    const first = L[0];
    const avg = arr => { const v = arr.filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const spo2 = num(last.spo2);
    const rhr = num(last.rhr);
    const hrv = num(last.hrv);
    const wt = num(last.wt);
    const sleepLast = num(last.sleepH);
    const lls = num(last.lls) || 0;
    const rhrBase = num(p.rhrBase);
    const hrvBase = num(p.hrvBase);
    const weight0 = num(p.weight) || num(first.wt);
    const rhrDiff = (rhr != null && rhrBase != null) ? rhr - rhrBase : null;
    const hrvDrop = (hrv != null && hrvBase != null) ? hrvBase - hrv : null;
    const wtPct = (wt != null && weight0 > 0) ? ((wt - weight0) / weight0) * 100 : null;
    const loads = L.map(l => {
      const s = num(l.srpe);
      if (s != null) return s;
      const d = num(l.dur), r = num(l.rpe);
      return (d != null && r != null) ? d * r : null;
    }).filter(v => v != null);
    const acwrV = acwr(loads);
    const monoV = fosterMonotony(loads.slice(-7));
    const sleepAvg = avg(L.slice(-3).map(l => num(l.sleepH)));
    const spo2Trend = (() => {
      const a = avg(L.slice(0, 3).map(l => num(l.spo2)));
      const b = avg(L.slice(-3).map(l => num(l.spo2)));
      return (a != null && b != null) ? b - a : null;
    })();
    const crpHigh = (num(p.crp) || 0) > 5;
    const ferr = (p.bloodEnabled === false) ? null : (crpHigh ? (num(p.ferritin) || 0) * 0.7 : num(p.ferritin));
    const minOp = p.sex === 'M' ? 50 : 40;
    const kmh = hypoxicDoseKmh(L, num(p.sleepAlt) || 0);
    const srpe7 = loads.slice(-7).reduce((a, b) => a + b, 0);
    const q = p.q || {};
    const hoop = ['h1', 'h2', 'h3', 'h4'].every(k => num(q[k]) != null) ? ['h1', 'h2', 'h3', 'h4'].reduce((a, k) => a + num(q[k]), 0) : null;
    const pss = ['s1', 's2', 's3', 's4'].every(k => num(q[k]) != null) ? (num(q.s1) + num(q.s2) + (4 - num(q.s3)) + (4 - num(q.s4))) : null;

    if (lls >= 3 && spo2 != null && spo2 < 91) {
      add('bad', 'Mal aigu confirmé par 2 marqueurs (Lake Louise ' + lls + '/12 + SpO2 ' + spo2 + ' %)',
        'Symptômes et oxygénation concordent : stoppez toute intensité, hydratez-vous (500–750 mL d\'abord), surveillez la SpO2 toutes les 6 h et le Lake Louise. Avis médical si aggravation ou SpO2 < 85 %.');
    } else if (lls >= 3) {
      add('bad', 'Mal aigu des montagnes (Lake Louise ' + lls + '/12)',
        'Le seuil de 3 est atteint : suspendre l\'intensité aujourd\'hui, hydrater, re-évaluer dans 6 h. Si le total monte ou que la SpO2 chute, avis médical.');
    }

    if (acwrV != null && acwrV >= 1.3 && ((hrvDrop != null && hrvDrop >= 0.5) || (rhrDiff != null && rhrDiff >= 5))) {
      const sig = (hrvDrop != null && hrvDrop >= 0.5)
        ? 'VFC en baisse (−' + f1(hrvDrop) + ' vs base)'
        : 'FC repos +' + rhrDiff + ' bpm vs base';
      add('bad', 'Surcharge probable : charge aiguë/chronique ' + f2(acwrV) + ' + ' + sig,
        'Deux familles de métriques convergent (charge et système autonome) : réduisez le volume de 30–50 %, uniquement Z1–Z2 pendant 48 h, et protégez le sommeil. Reprenez la progressivité seulement quand VFC et FC repos reviennent vers la base.');
    }

    if (wtPct != null && wtPct <= -1.5 && ((spo2Trend != null && spo2Trend <= -1) || (spo2 != null && spo2 < 91) || (rhrDiff != null && rhrDiff >= 5))) {
      add('bad', 'Déshydratation probable : poids ' + f1(wtPct) + ' % + ' + (spo2Trend != null && spo2Trend <= -1 ? 'SpO2 en baisse (' + f1(spo2Trend) + ' pt)' : (rhrDiff != null && rhrDiff >= 5 ? 'FC repos +' + rhrDiff + ' bpm' : 'SpO2 ' + spo2 + ' %')),
        'Une perte de poids rapide associée à une oxygénation ou une FC dégradées signe une contraction plasmatique : buvez 0,5 à 1 L de plus par jour (2–3 L/j en stage) avec du sodium, et re-pesez-vous au même moment demain. Si le poids remonte après réhydratation, c\'était de l\'eau ; sinon, pensez au déficit énergétique.');
    } else if (wtPct != null && wtPct <= -2 && srpe7 >= 350) {
      add('bad', 'Déficit énergétique probable (RED-S) : poids ' + f1(wtPct) + ' % malgré une charge élevée (' + Math.round(srpe7) + ' UA / 7 j)',
        'Poids qui s\'effrite sous une charge soutenue = apports insuffisants : montez à 6–8 g de glucides/kg/j, ajoutez une collation protégée post-séance et ne coupez jamais le petit-déjeuner. Un déficit prolongé freine l\'acclimatation et expose aux blessures.');
    }

    if (monoV != null && monoV >= 2 && sleepAvg != null && sleepAvg < 7) {
      add('warn', 'Monotonie élevée (' + f1(monoV) + ') + sommeil court (' + f1(sleepAvg) + ' h en moyenne)',
        'Un entraînement trop uniforme sous un sommeil insuffisant accumule la fatigue sans progrès : variez les intensités (une séance facile réelle, pas un « moyen » tous les jours) et repoussez toute séance dure après une nuit ≥ 7,5 h.');
    }

    if (sleepLast != null && sleepLast < 6.5 && srpe7 >= 300) {
      add('warn', 'Nuit courte (' + sleepLast + ' h) après une semaine chargée (' + Math.round(srpe7) + ' UA)',
        'Le sommeil est votre principal outil de récupération en altitude : aujourd\'hui, Z1 ou repos, coucher avancé, et pas de bloc qualitatif avant une nuit complète.');
    }

    if (ferr != null && ferr < minOp && kmh >= 400) {
      add('warn', 'Réserves en fer limites (' + Math.round(ferr) + ' ng/mL' + (crpHigh ? ' corrigés' : '') + ') alors que la dose hypoxique atteint déjà ' + Math.round(kmh) + ' km·h',
        'La fabrication d\'hémoglobine est déjà lancée : sans apport suffisant, le gain d\'acclimatation plafonne. Bisglycinate de fer le matin à jeun + vitamine C, loin du café/thé/calcium — et bilan de contrôle avec votre médecin.');
    }

    if (pss != null && pss >= 8 && ((sleepAvg != null && sleepAvg < 7) || (hrvDrop != null && hrvDrop >= 0.5))) {
      add('warn', 'Stress perçu élevé (PSS-4 ' + pss + '/16) qui se retrouve dans le corps (' + (sleepAvg != null && sleepAvg < 7 ? 'sommeil court' : 'VFC en baisse') + ')',
        'Le stress perçu et vos marqueurs autonomes racontent la même chose : allégez la semaine, gardez l\'activité légère (Z1, marche), et retrouvez un rythme de sommeil régulier avant de charger à nouveau.');
    }
    if (hoop != null && hoop >= 18 && (sleepAvg != null && sleepAvg < 7)) {
      add('warn', 'Fatigue déclarée élevée (Hooper ' + hoop + '/28) + sommeil court',
        'Votre ressenti et votre sommeil convergent : journée facile, hydratation, glucides, et si la fatigue persiste 3 jours, réduisez le volume de la semaine suivante d\'un tiers.');
    }

    if (acwrV != null && acwrV < 0.8 && kmh >= 200) {
      add('info', 'Charge d\'entraînement basse (' + f2(acwrV) + ') par rapport à votre exposition',
        'Vous êtes bien installé en altitude mais la charge récente est modérée : c\'est le bon moment pour ajouter progressivement du volume ou une séance Z3, tant que VFC et sommeil restent stables.');
    }

    if (spo2Trend != null && spo2Trend >= 1 && (rhrDiff == null || rhrDiff <= 2) && lls <= 1) {
      add('ok', 'Acclimatation en bonne voie : SpO2 ' + (spo2Trend > 0 ? '+' : '') + f1(spo2Trend) + ' pt depuis le début, FC repos stable',
        'La tendance croisée est verte : oxygénation qui monte sans coût cardiaque et symptômes absents. Maintenez le rythme et la charge actuels — c\'est exactement comme ça que se construit la surcompensation.');
    }

    if (out.length === 0) {
      add('ok', 'Aucune contre-indication croisée détectée',
        'Les métriques disponibles ne montrent pas de signal convergent inquiétant. Continuez le suivi quotidien : les croisements (charge × sommeil, poids × SpO2, fer × dose hypoxique…) se précisent à chaque relevé.');
    }
    const rank = { bad: 0, warn: 1, info: 2, ok: 3 };
    out.sort((a, b) => rank[a.sev] - rank[b.sev]);
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  Score d'ACCLIMATATION (tendances) — 0-100.                        *
   *  Mesure la progression de l'adaptation à l'altitude en croisant    *
   *  les tendances des métriques sur la durée du stage, pas seulement  *
   *  le dernier relevé. Chaque composante manquante est exclue et     *
   *  listée, jamais remplacée par une valeur fictive.                  *
   * ------------------------------------------------------------------ */
  const ACCLIM_METHOD = {
    weights: 'Les composantes disponibles ont le même poids (choix produit, non validé scientifiquement).',
    subscores: [
      { id: 'spo2Trend',  label: 'Tendance SpO₂',       window: '3 derniers relevés vs 3 premiers' },
      { id: 'rhrTrend',   label: 'Tendance FC repos',   window: 'dernier relevé vs moyenne des 3 premiers' },
      { id: 'hrvTrend',   label: 'Tendance VFC',        window: 'dernier relevé vs moyenne des 3 premiers' },
      { id: 'llsTrend',   label: 'Tendance symptômes',  window: 'dernier relevé vs moyenne des 3 premiers' },
      { id: 'weightStab', label: 'Stabilité du poids',  window: 'dernier relevé vs poids de base' },
      { id: 'dose',       label: 'Dose hypoxique',      window: 'cumul km·h vs cible 600–1000' },
      { id: 'regularity', label: 'Régularité',          window: 'relevés sur les 7 derniers jours de stage' }
    ],
    thresholds: [
      { min: 75, label: 'Acclimatation avancée', text: 'Les tendances convergent vers une bonne adaptation. Maintenir le rythme.' },
      { min: 50, label: 'Acclimatation en cours', text: 'Progression positive mais hétérogène : poursuivre et surveiller les composantes faibles.' },
      { min: 0,  label: 'Acclimatation lente',   text: 'Peu de signes d\u2019adaptation ou signaux contradictoires : envisager un avis avec l\u2019encadrement.' }
    ],
    disclaimer: 'Indicateur de suivi de tendance : ni un diagnostic, ni une prédiction individuelle validée.'
  };

  function computeAcclimatationScore(profile, logs) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const real = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const subscores = [];
    const missing = [];
    const factors = [];
    const num = v => (v == null || v === '' || isNaN(+v)) ? null : +v;
    const f1 = v => v.toFixed(1).replace('.', ',');
    const f2 = v => v.toFixed(2).replace('.', ',');
    const avgN = arr => { const v = arr.filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

    if (real.length === 0) {
      ACCLIM_METHOD.subscores.forEach(s => missing.push({ id: s.id, label: s.label, howToComplete: 'Enregistre des relevés quotidiens dans le journal.' }));
      return { score: null, coverage: 0, subscores: [], missing, factors, verdict: null, method: ACCLIM_METHOD };
    }

    /* v103 : le score d'acclimatation n'est proposé QUE pour une phase en altitude.
       Exposition = altitude de sommeil du profil ≥ 1500 m, ou relevés/séances marqués
       en altitude (milieu « Altitude », FIT ≥ 1200 m, altitude du jour ≥ 1200 m). */
    const inAlt = (num(p.sleepAlt) || 0) >= 1500
      || real.some(l => l && (l.env === 'alt'
        || (l.fit && l.fit.alt != null && l.fit.alt >= 1200)
        || (l.alt != null && l.alt >= 1200)
        || l.atAlt === true));
    if (!inAlt) {
      ACCLIM_METHOD.subscores.forEach(s => missing.push({ id: s.id, label: s.label, howToComplete: 'Score proposé uniquement pendant un stage en altitude : enregistre des relevés avec le milieu « Altitude » (ou des séances FIT en altitude), ou règle ton altitude de sommeil (≥ 1500 m) dans Pré-stage.' }));
      return { score: null, coverage: 0, subscores: [], missing, factors, verdict: null, gated: true, method: ACCLIM_METHOD };
    }

    const last = real[real.length - 1];
    const first3 = real.slice(0, 3);
    const last3 = real.slice(-3);

    /* Tendance SpO₂ — moyenne 3 derniers vs moyenne 3 premiers */
    const spo2First = avgN(first3.map(l => num(l.spo2)));
    const spo2Last = avgN(last3.map(l => num(l.spo2)));
    if (spo2First != null && spo2Last != null) {
      const trend = spo2Last - spo2First;
      let v;
      if (trend >= 2) v = 100;
      else if (trend >= 1) v = 85;
      else if (trend >= 0) v = 70;
      else if (trend >= -1) v = 50;
      else if (trend >= -2) v = 30;
      else v = 15;
      v = clamp100(v);
      subscores.push({ id: 'spo2Trend', label: ACCLIM_METHOD.subscores[0].label, value: v, detail: `SpO₂ ${f1(spo2First)}% → ${f1(spo2Last)}% (${trend >= 0 ? '+' : ''}${f1(trend)} pt)` });
      factors.push(`Tendance SpO₂ ${trend >= 0 ? '+' : ''}${f1(trend)} pt (${f1(spo2First)}% → ${f1(spo2Last)}%) → ${v}/100.`);
    } else {
      missing.push({ id: 'spo2Trend', label: ACCLIM_METHOD.subscores[0].label, howToComplete: 'Enregistre la SpO₂ du matin sur au moins 3 relevés.' });
    }

    /* Tendance FC repos — dernier vs moyenne 3 premiers */
    const rhrBase = num(p.rhrBase);
    const rhrFirst = avgN(first3.map(l => num(l.rhr)));
    const rhrLast = num(last.rhr);
    if (rhrFirst != null && rhrLast != null) {
      const trend = rhrLast - rhrFirst;
      let v;
      if (trend <= -3) v = 100;
      else if (trend <= -1) v = 85;
      else if (trend <= 1) v = 70;
      else if (trend <= 3) v = 50;
      else if (trend <= 6) v = 30;
      else v = 15;
      v = clamp100(v);
      subscores.push({ id: 'rhrTrend', label: ACCLIM_METHOD.subscores[1].label, value: v, detail: `FC repos ${f1(rhrFirst)} → ${rhrLast} bpm (${trend >= 0 ? '+' : ''}${trend})` });
      factors.push(`Tendance FC repos ${trend >= 0 ? '+' : ''}${trend} bpm → ${v}/100.`);
    } else if (rhrBase != null && rhrLast != null) {
      const drift = rhrLast - rhrBase;
      let v;
      if (drift <= 0) v = 90;
      else if (drift <= 3) v = 70;
      else if (drift <= 6) v = 50;
      else v = 30;
      v = clamp100(v);
      subscores.push({ id: 'rhrTrend', label: ACCLIM_METHOD.subscores[1].label, value: v, detail: `FC repos ${drift >= 0 ? '+' : ''}${drift} bpm vs base plaine` });
      factors.push(`FC repos ${drift >= 0 ? '+' : ''}${drift} bpm vs base plaine → ${v}/100.`);
    } else {
      missing.push({ id: 'rhrTrend', label: ACCLIM_METHOD.subscores[1].label, howToComplete: 'Renseigne la FC repos base dans le profil et enregistre des relevés.' });
    }

    /* Tendance VFC — dernier vs moyenne 3 premiers */
    const hrvBase = num(p.hrvBase) != null ? num(p.hrvBase) : num(p.lnRmssdBase);
    const hrvFirst = avgN(first3.map(l => num(l.hrv) != null ? num(l.hrv) : num(l.lnRmssd)));
    const hrvLastVal = num(last.hrv) != null ? num(last.hrv) : num(last.lnRmssd);
    if (hrvFirst != null && hrvLastVal != null) {
      const trend = hrvLastVal - hrvFirst;
      let v;
      if (trend >= 0.3) v = 100;
      else if (trend >= 0) v = 85;
      else if (trend >= -0.3) v = 65;
      else if (trend >= -0.6) v = 45;
      else v = 25;
      v = clamp100(v);
      subscores.push({ id: 'hrvTrend', label: ACCLIM_METHOD.subscores[2].label, value: v, detail: `VFC ${f2(hrvFirst)} → ${f2(hrvLastVal)} (${trend >= 0 ? '+' : ''}${f2(trend)})` });
      factors.push(`Tendance VFC ${trend >= 0 ? '+' : ''}${f2(trend)} → ${v}/100.`);
    } else if (hrvBase != null && hrvLastVal != null) {
      const delta = hrvLastVal - hrvBase;
      let v;
      if (delta >= 0) v = 90;
      else if (delta >= -0.3) v = 70;
      else if (delta >= -0.6) v = 50;
      else v = 30;
      v = clamp100(v);
      subscores.push({ id: 'hrvTrend', label: ACCLIM_METHOD.subscores[2].label, value: v, detail: `VFC ${delta >= 0 ? '+' : ''}${f2(delta)} vs base plaine` });
      factors.push(`VFC ${delta >= 0 ? '+' : ''}${f2(delta)} vs base plaine → ${v}/100.`);
    } else {
      missing.push({ id: 'hrvTrend', label: ACCLIM_METHOD.subscores[2].label, howToComplete: 'Renseigne la VFC base dans le profil et enregistre des relevés.' });
    }

    /* Tendance Lake Louise — dernier vs moyenne 3 premiers */
    const llsFirst = avgN(first3.map(l => num(l.llsSymptoms) != null ? num(l.llsSymptoms) : num(l.lls)));
    const llsLast = num(last.llsSymptoms) != null ? num(last.llsSymptoms) : num(last.lls);
    if (llsFirst != null && llsLast != null) {
      const trend = llsLast - llsFirst;
      let v;
      if (trend <= -2) v = 100;
      else if (trend <= -1) v = 85;
      else if (trend <= 0) v = 70;
      else if (trend === 1) v = 50;
      else v = 25;
      v = clamp100(v);
      subscores.push({ id: 'llsTrend', label: ACCLIM_METHOD.subscores[3].label, value: v, detail: `Lake Louise ${f1(llsFirst)} → ${llsLast}/12 (${trend >= 0 ? '+' : ''}${trend})` });
      factors.push(`Tendance Lake Louise ${trend >= 0 ? '+' : ''}${trend} → ${v}/100.`);
    } else if (llsLast != null) {
      let v;
      if (llsLast === 0) v = 90;
      else if (llsLast <= 2) v = 70;
      else if (llsLast <= 4) v = 45;
      else v = 20;
      v = clamp100(v);
      subscores.push({ id: 'llsTrend', label: ACCLIM_METHOD.subscores[3].label, value: v, detail: `Lake Louise ${llsLast}/12 (dernier relevé)` });
      factors.push(`Lake Louise ${llsLast}/12 (dernier relevé) → ${v}/100.`);
    } else {
      missing.push({ id: 'llsTrend', label: ACCLIM_METHOD.subscores[3].label, howToComplete: 'Complète le questionnaire Lake Louise dans le journal.' });
    }

    /* Stabilité du poids — dernier vs base */
    const weight0 = num(p.weight) || num(real[0] && real[0].wt);
    const wtLast = num(last.wt);
    if (weight0 != null && wtLast != null && weight0 > 0) {
      const diffPct = ((wtLast - weight0) / weight0) * 100;
      let v;
      if (Math.abs(diffPct) <= 0.5) v = 100;
      else if (Math.abs(diffPct) <= 1) v = 80;
      else if (Math.abs(diffPct) <= 1.5) v = 60;
      else if (Math.abs(diffPct) <= 2) v = 40;
      else v = 20;
      v = clamp100(v);
      subscores.push({ id: 'weightStab', label: ACCLIM_METHOD.subscores[4].label, value: v, detail: `Poids ${diffPct >= 0 ? '+' : ''}${f1(diffPct)} % vs base` });
      factors.push(`Poids ${diffPct >= 0 ? '+' : ''}${f1(diffPct)} % vs base → ${v}/100.`);
    } else {
      missing.push({ id: 'weightStab', label: ACCLIM_METHOD.subscores[4].label, howToComplete: 'Renseigne le poids de base dans le profil et le poids du jour.' });
    }

    /* Dose hypoxique — cumul vs cible 600–1000 km·h */
    const kmh = hypoxicDoseKmh(real, num(p.sleepAlt) || 0);
    if (real.length > 0) {
      let v;
      if (kmh >= 1000) v = 100;
      else if (kmh >= 600) v = 90;
      else if (kmh >= 400) v = 70;
      else if (kmh >= 200) v = 50;
      else if (kmh >= 100) v = 35;
      else v = 20;
      v = clamp100(v);
      subscores.push({ id: 'dose', label: ACCLIM_METHOD.subscores[5].label, value: v, detail: `${Math.round(kmh)} km·h cumulés (cible 600–1000)` });
      factors.push(`Dose hypoxique ${Math.round(kmh)} km·h → ${v}/100.`);
    } else {
      missing.push({ id: 'dose', label: ACCLIM_METHOD.subscores[5].label, howToComplete: 'Enregistre tes journées avec altitude et heures d\u2019hypoxie.' });
    }

    /* Régularité — relevés sur les 7 derniers jours de stage */
    const lastDay = real[real.length - 1].day || real.length;
    const days = new Set(real.filter(l => (l.day || 0) > lastDay - 7 && (l.day || 0) <= lastDay).map(l => l.day || 0));
    const vReg = clamp100((days.size / 7) * 100);
    subscores.push({ id: 'regularity', label: ACCLIM_METHOD.subscores[6].label, value: vReg, detail: `${days.size} jour(s) renseigné(s) sur les 7 derniers` });
    factors.push(`${days.size}/7 derniers jours renseignés → ${vReg}/100.`);

    if (subscores.length === 0) {
      return { score: null, coverage: 0, subscores: [], missing, factors, verdict: null, method: ACCLIM_METHOD };
    }

    const score = clamp100(avgN(subscores.map(s => s.value)));
    const coverage = clamp100((subscores.length / ACCLIM_METHOD.subscores.length) * 100);
    const th = ACCLIM_METHOD.thresholds.find(t => score >= t.min);
    return {
      score,
      coverage,
      subscores,
      missing,
      factors,
      verdict: { label: th.label, text: th.text },
      method: ACCLIM_METHOD
    };
  }

  function acclimScoreBreakdown(profile, logs) {
    return computeAcclimatationScore(profile, logs);
  }

  /* ------------------------------------------------------------------ *
   *  INDICE D'APTITUDE GLOBAL UNIFIÉ — relie toutes les métriques.     *
   *  Combine 4 composantes avec poids produit (non validés) :          *
   *    - Biologie (départ)     25 %                                    *
   *    - Forme (questionnaires) 15 %                                   *
   *    - Signaux du jour        30 %                                   *
   *    - Acclimatation (tendance) 30 %                                 *
   *  Les composantes manquantes sont exclues et les poids rééquilibrés.*
   * ------------------------------------------------------------------ */
  const GLOBAL_APTITUDE_METHOD = {
    weights: { bio: 25, quest: 15, day: 30, acclim: 30 },
    weightsNote: 'Poids choisis par le produit (25/15/30/30), non validés scientifiquement. Composante manquante = poids redistribué proportionnellement sur les autres.',
    thresholds: [
      { min: 75, label: 'Aptitude Excellente', text: 'Profil biologique, forme, signaux du jour et acclimatation convergent favorablement.' },
      { min: 50, label: 'Aptitude Modérée', text: 'Quelques signaux à surveiller : discuter avec l\u2019encadrement avant d\u2019augmenter la charge ou l\u2019altitude.' },
      { min: 0,  label: 'Aptitude Limitée', text: 'Plusieurs composantes dégradées : alléger, traiter les signaux identifiés et consulter avant toute exposition.' }
    ],
    disclaimer: 'Indice de suivi et d\u2019aide à la discussion : ni un diagnostic, ni une autorisation médicale, ni une garantie de performance.'
  };

  function computeGlobalAptitude(profile, logs) {
    const p = (profile && typeof profile === 'object') ? profile : {};
    const real = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const num = v => (v == null || v === '' || isNaN(+v)) ? null : +v;

    /* Composante Biologie (départ) */
    const bloodEnabled = p.bloodEnabled !== false;
    const crpHigh = (num(p.crp) || 0) > 5;
    const effectiveFerritin = crpHigh ? (num(p.ferritin) || 0) * 0.7 : num(p.ferritin);
    const hasBlood = bloodEnabled && ['ferritin', 'cst', 'hb'].some(k => num(p[k]) != null);
    const bio = hasBlood ? bloodScoreBreakdown({ sex: p.sex, ferritin: effectiveFerritin, cst: num(p.cst), hb: num(p.hb), crpHigh }) : null;

    /* Composante Forme (questionnaires) */
    const q = p.q || {};
    const qv = id => (q[id] === undefined || q[id] === '') ? null : +q[id];
    const hoopParts = ['h1', 'h2', 'h3', 'h4'].map(qv), pssParts = ['s1', 's2', 's3', 's4'].map(qv);
    const hoopQ = hoopParts.every(x => x !== null) ? hoopParts.reduce((a, b) => a + b, 0) : null;
    const pssQ = pssParts.every(x => x !== null) ? pssParts.reduce((a, x, i) => a + (i > 1 ? 4 - x : x), 0) : null;
    const questAnswered = hoopParts.some(x => x !== null) || pssParts.some(x => x !== null)
      || qv('a1') !== null || qv('a2') !== null || qv('a3') !== null;
    const quest = questAnswered ? questScoreBreakdown({ hoop: hoopQ, pss: pssQ, mamHistory: qv('a1') === 1, infection: qv('a2') === 1, sleepDebt: qv('a3') === 1 }) : null;

    /* Composante Signaux du jour */
    const hasMorning = real.some(l => l.spo2 != null || l.rhr != null || l.hrv != null || l.wt != null || l.lnRmssd != null);
    let day = null;
    if (hasMorning && real.length > 0) {
      const last = real[real.length - 1];
      const rhrLogs = real.filter(l => l.rhr != null);
      const hrvLogs = real.filter(l => l.hrv != null || l.lnRmssd != null);
      const wtLogs = real.filter(l => l.wt != null);
      const baseRhrEff = num(p.rhrBase);
      const baseHrvEff = num(p.hrvBase) != null ? num(p.hrvBase) : num(p.lnRmssdBase);
      const weight = num(p.weight);
      const lastRhrLog = rhrLogs[rhrLogs.length - 1];
      const lastHrvLog = hrvLogs[hrvLogs.length - 1];
      const lastWtLog = wtLogs[wtLogs.length - 1];
      const rhrDiff = lastRhrLog && baseRhrEff != null ? lastRhrLog.rhr - baseRhrEff : null;
      const lastHrv = lastHrvLog ? (lastHrvLog.hrv != null ? lastHrvLog.hrv : lastHrvLog.lnRmssd) : null;
      const lastLls = last.llsSymptoms != null ? last.llsSymptoms : (last.lls || 0);
      const weightDiffPct = lastWtLog && weight > 0 ? (((lastWtLog.wt - weight) / weight) * 100) : null;
      const dayLoads = real.map(l => l.srpe != null ? l.srpe : (l.dur != null && l.rpe != null ? l.dur * l.rpe : null));
      day = dayScoreBreakdown({
        spo2: num(last.spo2), rhrDiff, hrv: lastHrv, hrvBase: baseHrvEff,
        lls: lastLls, weightDiffPct, sleepH: num(last.sleepH),
        acwr: acwr(dayLoads), monotony: fosterMonotony(dayLoads.slice(-7))
      });
    }

    /* Composante Acclimatation (tendance) */
    const acclim = real.length >= 2 ? computeAcclimatationScore(p, real) : null;

    /* Pondération avec rééquilibrage si composante manquante */
    const comps = [
      { id: 'bio',    label: 'Biologie (départ)',      value: bio ? bio.score : null, w: GLOBAL_APTITUDE_METHOD.weights.bio,    detail: bio ? bio.factors : null },
      { id: 'quest',  label: 'Forme (questionnaires)', value: quest ? quest.score : null, w: GLOBAL_APTITUDE_METHOD.weights.quest, detail: quest ? quest.factors : null },
      { id: 'day',    label: 'Signaux du jour',        value: day ? day.score : null, w: GLOBAL_APTITUDE_METHOD.weights.day,    detail: day ? day.factors : null },
      { id: 'acclim', label: 'Acclimatation (tendance)', value: acclim && acclim.score != null ? acclim.score : null, w: GLOBAL_APTITUDE_METHOD.weights.acclim, detail: acclim ? acclim.factors : null }
    ];
    const avail = comps.filter(c => c.value != null);
    const totalW = avail.reduce((s, c) => s + c.w, 0);

    if (avail.length === 0) {
      return { score: null, coverage: 0, components: comps, method: GLOBAL_APTITUDE_METHOD };
    }

    const score = clamp100(avail.reduce((s, c) => s + c.value * (c.w / totalW), 0));
    const coverage = clamp100((avail.length / comps.length) * 100);
    const th = GLOBAL_APTITUDE_METHOD.thresholds.find(t => score >= t.min);

    return {
      score,
      coverage,
      components: comps.map(c => ({ ...c, weightApplied: totalW > 0 ? +(c.w / totalW * 100).toFixed(1) : 0 })),
      verdict: { label: th.label, text: th.text },
      method: GLOBAL_APTITUDE_METHOD
    };
  }

  /* ===== Plan du jour : séance + altitude de sommeil recommandées =====
     Hiérarchie : symptômes MAM (Lake Louise, SpO2) > signaux de fatigue (FCR, VFC, sommeil)
     > charge (ACWR, monotonie) > phase du stage.
     Ancrages scientifiques :
     - Consensus Wilderness Medical Society (Luks et al. 2019) : au-dessus de 3000 m, ne pas
       augmenter l'altitude de sommeil de plus de ~500 m/jour, nuit à la même altitude
       environ tous les 1000 m gagnés ; en cas de MAM (Lake Louise ≥ 3 avec céphalées),
       stopper l'ascension tant que les symptômes ne régressent pas.
     - Gabbett (BJSM 2016) : charge aiguë/chronique (ACWR) « sweet spot » 0,8-1,3 ; au-delà
       de 1,5, le risque de blessure augmente fortement → réduire la charge.
     - Foster (monotonie) : un ratio > 2,0 signale une charge trop uniforme → varier.
     - Dérive de FCR ≥ +8 bpm vs base de plaine : fatigue autonome → Z1 ou repos 24-48 h.
     - VFC < 80 % de la base de plaine : récupération incomplète → séance allégée.
     - Sommeil < 6,5 h : acclimatation et performance dégradées → privilégier Z1. */
  function computeDailyPlan(p, logs, sc) {
    const num = v => { const x = typeof v === 'string' ? parseFloat(v) : v; return (x != null && isFinite(x)) ? x : null; };
    const fr = v => String(Math.round(v * 10) / 10).replace('.', ',');
    const f2 = v => v.toFixed(2).replace('.', ',');
    const L = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
    const last = L.length ? L[L.length - 1] : null;
    /* contexte stage : fourni par l'app (stageCtx) ou déduit de planStart */
    let ctx = (sc && sc.set) ? sc : null;
    if (!ctx) {
      const DAY = 86400000;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const d0 = p && p.planStart ? new Date(p.planStart + 'T00:00:00') : null;
      if (d0 && !isNaN(d0.getTime())) {
        const diff = Math.round((today - d0) / DAY);
        if (diff >= 0) {
          const day = diff + 1;
          ctx = { set: true, phase: 'during', day, phaseNum: day <= 5 ? 1 : day <= 12 ? 2 : 3 };
        }
      }
    }
    const rhrBase = num(p && p.rhrBase);
    const hrvBase = num(p && p.hrvBase);
    const sleepAlt = num(p && p.sleepAlt) || null;
    const rhr = last ? num(last.rhr) : null;
    const hrv = last ? num(last.hrv) : null;
    const spo2 = last ? num(last.spo2) : null;
    const lls = last ? (num(last.lls) || 0) : 0;
    const sleepH = last ? num(last.sleepH) : null;
    const rhrDrift = (rhr != null && rhrBase) ? rhr - rhrBase : null;
    const hrvRatio = (hrv != null && hrvBase) ? Math.exp(hrv) / Math.exp(hrvBase) : null;
    const loads = L.map(l => {
      const s = num(l.srpe);
      if (s != null) return s;
      const d = num(l.dur), r = num(l.rpe);
      return (d != null && r != null) ? d * r : null;
    }).filter(v => v != null);
    const acwrV = acwr(loads);
    const monoV = fosterMonotony(loads.slice(-7));

    const markers = [];
    if (rhrDrift != null && rhrDrift >= 8) markers.push('FCR ' + (rhrDrift >= 0 ? '+' : '') + fr(rhrDrift) + ' bpm vs plaine');
    if (hrvRatio != null && hrvRatio < 0.8) markers.push('VFC à ' + Math.round(hrvRatio * 100) + ' % de la base');
    if (sleepH != null && sleepH < 6.5) markers.push('sommeil ' + fr(sleepH) + ' h (< 6,5 h)');

    const alt = sleepAlt != null ? sleepAlt + ' m' : 'l\u2019altitude actuelle';
    const reasons = [];
    let action, label = '', detail = '', sleepNote = '', noAscent = false, urgent = false;

    if (lls >= 5 || (spo2 != null && spo2 <= 82)) {
      action = 'rest'; urgent = true;
      label = 'Repos complet — surveille-toi aujourd\u2019hui';
      detail = 'Sympt\u00f4mes de mal aigu des montagnes marqu\u00e9s (Lake Louise ' + lls + '/12' + (spo2 != null && spo2 <= 82 ? ', SpO2 ' + fr(spo2) + ' % au repos' : '') + '). Pas de s\u00e9ance, hydratation, et si aucun sympt\u00f4me ne s\u2019am\u00e9liore (ou si un s\u2019aggrave) : descends de 500 m et consulte un m\u00e9decin.';
      sleepNote = 'Ce soir : rester \u00e0 ' + alt + ', voire descendre de 500 m si les sympt\u00f4mes persistent.';
      noAscent = true;
      reasons.push({ t: 'Lake Louise ' + lls + '/12' + (spo2 != null && spo2 <= 82 ? ' + SpO2 ' + fr(spo2) + ' %' : ''), ref: 'MAM : stopper l\u2019ascension tant que les sympt\u00f4mes persistent ; d\u00e9saturation s\u00e9v\u00e8re \u2192 descente et avis m\u00e9dical (consensus WMS 2019)' });
    } else if (lls >= 3 || (spo2 != null && spo2 <= 86 && ctx && ctx.phase === 'during')) {
      action = 'rest';
      label = 'Jour facile : repos ou Z1 tr\u00e8s l\u00e9ger';
      detail = 'Score Lake Louise ' + lls + '/12' + (lls < 3 && spo2 != null && spo2 <= 86 ? ' avec SpO2 ' + fr(spo2) + ' % au repos' : '') + '. Pas d\u2019ascension ni d\u2019intensit\u00e9 aujourd\u2019hui : hydrate-toi, attends la r\u00e9gression des sympt\u00f4mes, et remets la mont\u00e9e \u00e0 demain.';
      sleepNote = 'Ce soir : rester \u00e0 ' + alt + ' — pas de mont\u00e9e tant que les sympt\u00f4mes ne r\u00e9gressent pas.';
      noAscent = true;
      reasons.push({ t: lls >= 3 ? 'Lake Louise ' + lls + '/12' : 'SpO2 ' + fr(spo2) + ' % au repos', ref: 'MAM l\u00e9ger : pas d\u2019ascension tant que les sympt\u00f4mes ne r\u00e9gressent pas (WMS 2019)' });
    } else if (markers.length >= 2 || (markers.length === 1 && acwrV != null && acwrV >= 1.5)) {
      action = 'rest';
      label = 'Repos conseill\u00e9 aujourd\u2019hui';
      detail = markers.join(' \u2022 ') + '. Ton corps n\u2019a pas fini de s\u2019adapter : un jour de repos (ou 30 min en Z1 sur le plat) acc\u00e9l\u00e8re l\u2019acclimatation, il ne la retarde pas.';
      sleepNote = 'Altitude de sommeil : maintenir ' + alt + ' — la mont\u00e9e attend que la fatigue retombe.';
      noAscent = true;
      reasons.push({ t: markers.join(' + ') + (acwrV != null && acwrV >= 1.5 ? ' + ACWR ' + f2(acwrV) : ''), ref: 'FCR \u2265 +8 bpm ou VFC < 80 % de la base = fatigue \u2192 repos/Z1 ; ACWR > 1,5 = r\u00e9duire la charge (Gabbett BJSM 2016)' });
    } else if (markers.length === 1 || (acwrV != null && acwrV >= 1.5)) {
      action = 'z1';
      label = 'S\u00e9ance l\u00e9g\u00e8re en Z1 (endurance douce)';
      detail = (markers.length ? markers[0] + ' — reste ' : (acwrV != null && acwrV >= 1.5 ? 'Ta charge aigu\u00e9/chronique est \u00e0 ' + f2(acwrV) + ', au-del\u00e0 du sweet spot 0,8\u20131,3 : r\u00e9duis de 30 \u00e0 50 %. ' : '')) + 'endurance fondamentale au gaz : l\u2019hypoxie fait d\u00e9j\u00e0 le travail.';
      sleepNote = 'Altitude de sommeil : maintenir ' + alt + '.';
      noAscent = markers.length > 0;
      reasons.push({ t: markers.length ? markers[0] : 'ACWR ' + f2(acwrV), ref: 'Un signal de fatigue \u2192 all\u00e9ger ; ACWR sweet spot 0,8\u20131,3 (Gabbett BJSM 2016)' });
    } else if (monoV != null && monoV > 2) {
      action = 'z2';
      label = 'S\u00e9ance Z2 — mais varie le contenu';
      detail = 'Monotonie de charge \u00e0 ' + f2(monoV) + ' (> 2,0) : trop de jours identiques. Garde le volume, change le contenu (c\u00f4tes, fartlek, terrain roulant).';
      sleepNote = 'Altitude de sommeil : maintenir ' + alt + '.';
      reasons.push({ t: 'Monotonie ' + f2(monoV), ref: 'Monotonie de Foster > 2,0 = charge trop uniforme \u2192 varier l\u2019entra\u00eenement' });
    } else if (!ctx || ctx.phase !== 'during') {
      action = 'z2';
      label = ctx && ctx.phase === 'pre' ? 'S\u00e9ance normale en plaine — et remplis ton planning' : 'Pas de stage en cours : entretien en plaine';
      detail = ctx && ctx.phase === 'pre'
        ? 'D\u00e9part dans ' + (sc && sc.day || '?') + ' jour(s) : garde Z2 + une s\u00e9ance de qualit\u00e9 par semaine en plaine, et termine le bilan pr\u00e9-stage.'
        : 'Z2 majoritaire + une s\u00e9ance de qualit\u00e9 par semaine suffisent \u00e0 garder la base. D\u00e8s que tu planifies un stage, le conseil s\u2019adapte \u00e0 l\u2019altitude.';
      sleepNote = sleepAlt != null ? 'Altitude de sommeil habituelle : ' + alt + '.' : '';
      reasons.push({ t: 'Hors stage', ref: 'Entretien de base en plaine : la sp\u00e9cifique altitude se joue pendant le stage' });
    } else if (ctx.phaseNum === 1) {
      action = 'z2';
      label = 'S\u00e9ance Z2 mod\u00e9r\u00e9e — intensit\u00e9 basse';
      detail = 'Phase aigu\u00eb (J1\u2013J5) : ton corps construit son acclimatation. Volume raisonnable en Z2, pas d\u2019intensit\u00e9 : la performance reviendra en phase acclimat\u00e9e.';
      sleepNote = sleepAlt != null && sleepAlt < 3000
        ? 'Altitude de sommeil : stabiliser ' + alt + ' ces premiers jours avant d\u2019envisager de monter.'
        : 'Au-dessus de 3000 m : ne pas monter l\u2019altitude de sommeil de plus de ~500 m/j, et dormir \u00e0 la m\u00eame altitude environ tous les 1000 m gagn\u00e9s (WMS 2019).';
      noAscent = true;
      reasons.push({ t: 'Phase aigu\u00eb', ref: 'Le gros de l\u2019adaptation se joue en J1\u2013J5 : volume mod\u00e9r\u00e9, intensit\u00e9 basse ; progression de sommeil \u2264 500 m/j > 3000 m (WMS 2019)' });
    } else if (ctx.phaseNum === 2) {
      action = 'z3';
      label = 'Z2 + un peu d\u2019intensit\u00e9 (2 \u00d7 8 min en Z3)';
      detail = 'Phase transition (J6\u2013J12) : la VFC et la SpO2 remontent, tu peux remettre des acc\u00e9l\u00e9rations courtes. Garde 1 jour facile sur 2.';
      sleepNote = (sleepAlt != null && ctx.day >= 3)
        ? 'Acclimatation en cours : tu peux viser une nuit \u00e0 ~' + (sleepAlt < 3000 ? sleepAlt + 300 : sleepAlt + 500) + ' m si l\u2019h\u00e9bergement le permet, sinon maintenir ' + alt + ' (jamais plus de ~500 m/j au-dessus de 3000 m).'
        : 'Altitude de sommeil : maintenir ' + alt + '.';
      reasons.push({ t: 'Phase transition', ref: 'Apr\u00e8s J5\u2013J6, la tol\u00e9rance \u00e0 l\u2019intensit\u00e9 revient ; mont\u00e9e de sommeil progressive \u2264 500 m/j (WMS 2019)' });
    } else {
      action = 'quality';
      label = 'S\u00e9ance de qualit\u00e9 — la fen\u00eatre des gains';
      detail = 'Phase acclimat\u00e9e (J13+) : ton corps a assimil\u00e9 l\u2019altitude, c\u2019est le moment des intervalles courts en Z4\u2013Z5 et des tests de calibration terrain.';
      sleepNote = (sleepAlt != null && sleepAlt < 3000)
        ? 'Tu peux viser une nuit \u00e0 ~' + (sleepAlt + 300) + ' m si l\u2019h\u00e9bergement le permet, sinon maintenir ' + alt + '.'
        : 'Altitude de sommeil : maintenir ' + alt + ' (progression \u2264 500 m/j au-dessus de 3000 m, WMS 2019).';
      reasons.push({ t: 'Phase acclimat\u00e9e', ref: 'Apr\u00e8s J12\u2013J13, EPO et ventilation ont assimil\u00e9 l\u2019altitude : place \u00e0 la qualit\u00e9 avant le retour en plaine' });
    }
    return { action, label, detail, sleepNote, sleepTarget: sleepAlt, noAscent, urgent, reasons, markers, acwr: acwrV, monotony: monoV, phaseNum: ctx ? ctx.phaseNum : null, day: ctx ? ctx.day : null };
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
    migrateProfile,
    APTITUDE_METHOD,
    computeAptitudeScore,
    buildRecommendations,
    computeBadges,
    stageProjection,
    BIO_MARKERS,
    computeBioReadiness,
    ALTITUDE_PROTOCOLS,
    altitudeProtocol,
    terrainTestObservation,
    personalZoneOffset,
    computeAptitudeIndex,
    altitudeDropPct,
    hbmassGainPct,
    aerobicLossPct,
    clampCalDelta,
    hypoxicDoseKmh,
    bloodAptitudeScore,
    dayAptitudeScore,
    questAptitudeScore,
    fosterMonotony,
    acwr,
    computeDailyPlan,
    carbsDuringEffort,
    gutTrainingPlan,
    crossInsights,
    dayScoreBreakdown,
    bloodScoreBreakdown,
    questScoreBreakdown,
    ACCLIM_METHOD,
    computeAcclimatationScore,
    acclimScoreBreakdown,
    GLOBAL_APTITUDE_METHOD,
    computeGlobalAptitude
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
