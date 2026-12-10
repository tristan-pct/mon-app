/**
 * Parcours athlète complet (v100 → v105) : un cycliste s'entraîne en plaine,
 * importe massivement ses fichiers FIT (plaine + stage en altitude), se voit
 * proposer le stage détecté comme dates de planning, puis suit son
 * acclimatation jour par jour. Vérifie de bout en bout :
 *   - score d'acclimatation refusé hors altitude (gate) puis proposé en stage
 *   - pipeline FIT : parse binaire → séances → file → badges → intégration
 *   - détection de stage (≥ 3 jours à ≥ 1500 m) + application au planning
 *   - anti-doublons en réimport
 * Usage : node tests/athlete-journey.js (aucune dépendance)
 */
'use strict';
const { sandbox, run } = require('./harness.js');
const vm = require('vm');
const { FIT_EPOCH, fitCrc } = require('../fit.js');

let failures = 0;
function ok(cond, label) {
  if (cond) console.log('  ✓ ' + label);
  else { console.log('  ✗ ' + label); failures++; }
}
function section(t) { console.log('--- ' + t); }

/* ===== Fabrication de vrais fichiers .FIT (binaire, CRC) ===== */
/* records gm20 : ts / FC / altitude (u16, (alt+500)*5) / puissance ; session gm18 */
function buildFitFile(name, startMs, durMin, altAvg, altMax, hrAvg, hrMax, pwrAvg, hrMin) {
  const out = [];
  const push = (...bs) => bs.forEach(b => out.push(b & 0xFF));
  const u16 = v => push(v & 255, (v >> 8) & 255);
  const u32 = v => push(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255);
  const defMsg = (local, gm, fields) => {
    push(local | 0x40, 0, 0); u16(gm); push(fields.length);
    fields.forEach(f => push(f[0], f[1], f[2]));
  };
  const startSec = Math.floor(startMs / 1000) - FIT_EPOCH;
  const nRec = 8;
  defMsg(0, 0, [[4, 4, 134]]);
  push(0x00); u32(startSec + durMin * 60);
  defMsg(1, 20, [[253, 4, 134], [3, 1, 0], [2, 2, 132], [7, 2, 132]]);
  for (let i = 0; i < nRec; i++) {
    const frac = i / (nRec - 1);
    const alt = i === Math.floor(nRec / 2) ? altMax : altAvg;
    const hr = (hrMin != null && i < 2) ? hrMin : Math.round(hrAvg + (hrMax - hrAvg) * Math.pow(frac, 2));
    push(0x01); u32(startSec + Math.round(i * durMin * 60 / nRec));
    push(hr); u16(Math.round((alt + 500) * 5)); u16(pwrAvg);
  }
  defMsg(2, 18, [[2, 4, 134], [7, 4, 134], [16, 1, 0], [17, 1, 0], [20, 2, 132]]);
  push(0x02); u32(startSec); u32(durMin * 60000); push(hrAvg); push(hrMax); u16(pwrAvg);
  const file = new Uint8Array(14 + out.length + 2);
  file[0] = 14; file[1] = 0x10; file[2] = 0x58; file[3] = 0x08;
  const dsz = out.length;
  file[4] = dsz & 255; file[5] = (dsz >> 8) & 255; file[6] = (dsz >> 16) & 255; file[7] = (dsz >> 24) & 255;
  file[8] = 0x2E; file[9] = 0x46; file[10] = 0x49; file[11] = 0x54;
  file.set(out, 14);
  const hc = fitCrc(file, 0, 12);
  file[12] = hc & 255; file[13] = (hc >> 8) & 255;
  const fc = fitCrc(file, 14, 14 + dsz);
  file[14 + dsz] = fc & 255; file[15 + dsz] = (fc >> 8) & 255;
  return { name, u8: Array.from(file) };
}

/* ===== Chargement de l'app dans le mini-DOM ===== */
run('calc.js');
run('fit.js');
run('app.js');

const today = new Date(); today.setHours(0, 0, 0, 0);
const D = 86400000;
const at = n => today.getTime() + n * D;

/* 2 sorties en plaine (J-12, J-11) + 11 jours consécutifs en altitude (~1850 m) */
const fitFiles = [
  buildFitFile('plaine-velo-1.fit', at(-12) + 8 * 3600000, 120, 300, 340, 140, 165, 210),
  buildFitFile('plaine-velo-2.fit', at(-11) + 8 * 3600000, 90, 280, 320, 138, 160, 200)
];
for (let i = 10; i >= 0; i--) {
  const alt = i % 3 === 0 ? 1750 : 1880;
  fitFiles.push(buildFitFile('stage-j' + (11 - i) + '.fit', at(-i) + 8 * 3600000, 120, alt, 2200, 132 + i, 158, 230));
}
sandbox.__FITFILES = fitFiles;
/* v107 : un fichier "récup" du surlendemain — 2 records à 48 bpm (repos nocturne)
   puis la montée en charge : la FC mini doit être détectée, pas la FC moyenne. */
sandbox.__RECUP = buildFitFile('recup-j12.fit', at(1) + 8 * 3600000, 60, 1850, 2000, 132, 148, 120, 48);

const driver = `
  const el = id => document.getElementById(id);
  function set(f, v) { const e = el(f); e.value = v; if (/^(weight|refPerf|ferritin|hb|cst|crp|sleepAlt|trainAlt|rhrBase|logSpo2|logRhr|logHrv|logWeight|logHypHours|logAlt|logDur|logRpe|llsHead|llsSleep|llsGi|llsFatigue|llsDizzy)$/.test(f)) e.type = 'number'; }
  const pad = n => String(n).padStart(2, '0');
  const isoL = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const D = 86400000;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const at = n => new Date(today.getTime() + n * D);
  const S = window.__J = {};

  /* ---- 1. Profil : cycliste en plaine, stage pas encore planifié ---- */
  loadDB();
  const p = getCur();
  set('athleteName', 'Tristan'); set('sex', 'M'); set('sport', 'W');
  set('refPerf', '250'); set('weight', '70'); set('rhrBase', '50');
  set('ferritin', '60'); set('hb', '14.8'); set('cst', '18'); set('crp', '1');
  p.bloodEnabled = true;
  set('sleepAlt', '1000'); /* curseur au minimum : domicile en plaine (< 1500 m) */
  p.planStart = ''; p.planEnd = '';
  saveAndCompute();

  /* ---- 2. Trois relevés matinaux en plaine (J-13 → J-11) ---- */
  for (let d = 1; d <= 3; d++) {
    const dd = at(-14 + d);
    set('logDay', String(d)); el('logDate').value = isoL(dd);
    set('logSpo2', '95'); set('logRhr', '50'); set('logHrv', '70'); set('logWeight', '70');
    set('logHypHours', '0'); set('logAlt', '300'); set('logDur', '0'); set('logRpe', '0');
    set('llsHead', '0'); set('llsSleep', '0'); set('llsGi', '0'); set('llsFatigue', '0'); set('llsDizzy', '0');
    addLog();
  }
  saveAndCompute();

  /* Score d'acclimatation : refusé, on est en plaine */
  const gated = Calc.computeAcclimatationScore(getCur(), getCur().logs);
  S.gatedPlaine = !!(gated && gated.score == null && gated.gated === true);
  /* Le planning ne propose rien : pas d'altitude dans les données */
  S.planHintHiddenBefore = el('planDetectHint').style.display === 'none';

  /* ---- 3. Import FIT massif (13 fichiers, sans FileReader : cœur du pipeline) ---- */
  const okS = [];
  for (const f of window.__FITFILES) {
    const res = fitParse(new Uint8Array(f.u8).buffer);
    if (res.ok) { const ss = fitBuildSessions(res, f.name); okS.push(...ss); }
  }
  okS.sort((a, b) => (a.date || 0) - (b.date || 0));
  FIT_QUEUE = FIT_QUEUE.concat(okS);
  renderFitQueue();

  S.queueLen = FIT_QUEUE.length;
  S.queueHtml = el('fitQueue').innerHTML;
  S.altCount = FIT_QUEUE.filter(s => s.env === 'alt').length;
  S.plaineCount = FIT_QUEUE.filter(s => s.env === 'plaine').length;
  S.tzOk = FIT_QUEUE.every(s => Array.isArray(s.tz) && s.tz.length === 5);
  S.fusionBadges = (S.queueHtml.match(/fusion avec J/g) || []).length;
  S.altBadges = (S.queueHtml.match(/Altitude détectée/g) || []).length;
  S.collapsed = S.queueHtml.indexOf('Afficher les 5 autre(s) séance(s)') >= 0;
  const plaineSess = FIT_QUEUE.filter(s => s.env === 'plaine');
  const altSess = FIT_QUEUE.filter(s => s.env === 'alt');
  S.suggestPlaineFusion = plaineSess.map(s => fitSuggestDay(s)).join(',') === '2,3';
  S.suggestAltNextFree = altSess.every(s => fitSuggestDay(s) === 4);

  /* ---- 4. Détection de stage ---- */
  S.hintAfterImport = el('fitAltHint').style.display === 'block' && el('fitAltHint').innerHTML.indexOf('Stage en altitude détecté') >= 0;
  const stages = fitDetectStages(fitCollectAltSessions());
  S.stageFound = stages.length === 1 && stages[0].days === 11 && stages[0].sessions === 11;
  S.stageAvgAlt = stages.length ? stages[0].avgAlt : null;
  S.stageMaxAlt = stages.length ? stages[0].maxAlt : null;
  saveAndCompute();
  S.planHintProposed = el('planDetectHint').style.display === 'block' && el('planDetectHint').innerHTML.indexOf('Utiliser comme dates de stage') >= 0;

  /* ---- 5. Application du stage détecté ---- */
  fitApplyDetectedStage(0);
  const applied = getCur();
  S.planStart = applied.planStart; S.planEnd = applied.planEnd;
  S.planStartOk = applied.planStart === isoL(at(-10));
  S.planEndOk = applied.planEnd === isoL(at(0));
  const sc = stageCtx();
  S.duringStage = !!(sc.set && sc.phase === 'during' && sc.day === 11 && sc.phaseNum === 2);
  S.j1Suggest = fitSuggestDay(FIT_QUEUE.find(s => s.date >= at(-10) - 3600000 && s.date <= at(-9)) === undefined ? {} : FIT_QUEUE.find(s => s.date >= at(-10) - 3600000 && s.date <= at(-9)));
  S.hintAligned = el('fitAltHint').innerHTML.indexOf('Conforme à ton planning') >= 0;
  saveAndCompute();
  S.planHintHiddenAfter = el('planDetectHint').style.display === 'none';

  /* ---- 6. Tout intégrer au journal ---- */
  addAllFitSessions();
  const p2 = getCur();
  S.queueEmptyAfter = FIT_QUEUE.length === 0;
  S.logsCount = p2.logs.length;
  S.days1to11 = p2.logs.map(l => l.day).join(',') === '1,2,3,4,5,6,7,8,9,10,11';
  S.fitDays = p2.logs.filter(l => l.fit && l.fit.date != null).length;

  /* ---- 7. Relevés matinaux du stage (J1 → J11) : acclimatation en cours ---- */
  for (let d = 1; d <= 11; d++) {
    const l = p2.logs.find(x => x.day === d);
    if (!l) continue;
    l.spo2 = Math.round((88 + d * 0.5) * 10) / 10;
    l.rhr = Math.round((58 - d * 0.9) * 10) / 10;
    l.hrv = msToLn(50 + d * 3);
    l.wt = Math.round((70 - d * 0.05) * 10) / 10;
    l.hypHours = 12;
    l.alt = 1850;
  }
  saveAndCompute();

  const acclim = Calc.computeAcclimatationScore(getCur(), getCur().logs);
  S.acclimScore = acclim && acclim.score != null ? acclim.score : null;
  S.acclimNotGated = !!(acclim && !acclim.gated);
  S.acclimVerdict = acclim && acclim.verdict ? acclim.verdict.label : null;

  const global = Calc.computeGlobalAptitude(getCur(), getCur().logs);
  const acclimComp = global && global.components ? global.components.find(c => c.id === 'acclim') : null;
  S.globalAcclimComp = !!(acclimComp && acclimComp.value != null);

  /* ---- 7b. Mission du jour (v109) : phase, relevé, boutons, sommeil court ---- */
  const l11 = p2.logs.find(x => x.day === 11);
  if (l11) l11.sleepH = 5;
  saveAndCompute();
  S.missionDuring = el('dailyMission').innerHTML || '';
  S.missionOk = S.missionDuring.indexOf('Phase transition') >= 0 && S.missionDuring.indexOf('Relevé matinal') >= 0 && S.missionDuring.indexOf('fait') >= 0;
  S.missionJournalBtn = S.missionDuring.indexOf('Ouvrir le Journal') >= 0;
  S.missionSleep = S.missionDuring.indexOf('Nuit courte') >= 0;
  S.planBlock = S.missionDuring.indexOf('Conseil du jour') >= 0 && S.missionDuring.indexOf('Séance légère en Z1') >= 0;
  S.planWhy = S.missionDuring.indexOf('Pourquoi cette recommandation ?') >= 0;
  S.planSleepNote = S.missionDuring.indexOf('Altitude de sommeil') >= 0;
  S.planDot = S.missionDuring.indexOf('phase-dot phase-2') >= 0;

  /* ---- 8. Réimport du même fichier : anti-doublons ---- */
  const dupFile = window.__FITFILES[window.__FITFILES.length - 1]; /* stage-j1.fit = aujourd'hui */
  const res2 = fitParse(new Uint8Array(dupFile.u8).buffer);
  FIT_QUEUE = fitBuildSessions(res2, dupFile.name);
  renderFitQueue();
  S.dupDetected = FIT_QUEUE.length === 1 && fitAlreadyImported(FIT_QUEUE[0]) === true;
  S.dupBadge = el('fitQueue').innerHTML.indexOf('déjà importée') >= 0;
  addAllFitSessions();
  S.dupSkipped = FIT_QUEUE.length === 0 && getCur().logs.length === 11;

  /* ---- 9. FCR auto : un fichier "récup" avec des records à FC basse (48 bpm) ---- */
  const resR = fitParse(new Uint8Array(window.__RECUP.u8).buffer);
  const sR = fitBuildSessions(resR, window.__RECUP.name)[0];
  S.recupMinHr = sR && sR.minHr;
  S.recupGateOk = !!(sR && sR.avgHr === 132 && sR.minHr === 48); /* FC moyenne d'effort, FC mini de repos */
  fitAddOne(sR, 12, 2, 'alt', false);
  const p3 = getCur();
  const l12 = p3.logs.find(x => x.day === 12);
  S.recupDayAdded = p3.logs.length === 12 && !!l12 && !!l12.fit && l12.fit.alt != null;
  S.recupRhrAuto = !!(l12 && l12.rhr === 48); /* FCR pré-remplie depuis le FIT */
  S.recupToast = ((el('toast').textContent || '').indexOf('FCR auto') >= 0) || (toastQueue || []).some(t => (t[0] || '').indexOf('FCR auto') >= 0);

  /* ---- 10. Archives : on archive ce stage, puis un mini-stage plus rapide ---- */
  archiveStage();
  const pA = getCur();
  S.archived = pA.archives.length === 1 && pA.logs.length === 0;
  S.archiveLabel = pA.archives[0] ? pA.archives[0].label : '';
  S.archiveSite = pA.archives[0] ? pA.archives[0].site : '';
  [[1, 94], [2, 95], [3, 96]].forEach(([d, s]) => pA.logs.push({ day: d, spo2: s, rhr: 52, alt: 1850, hypHours: 12 }));
  saveAndCompute();
  renderLogs();
  renderArchives();
  S.cmpShown = el('archiveCompare').style.display === 'block';
  S.curveShown = el('archiveCurve').style.display === 'block';
  S.curveSpeed = el('archiveCurveSummary').textContent || '';
  S.curveSpeedOk = S.curveSpeed.indexOf('Vitesse d') >= 0 && S.curveSpeed.indexOf('plus vite') >= 0;
  S.archListHtml = el('archivesList').innerHTML || '';
  S.archListOk = S.archListHtml.indexOf(S.archiveLabel) >= 0 && S.archListHtml.indexOf('SpO2 moy') >= 0;
  S.exportBtn = S.archListHtml.indexOf('exportArchive') >= 0;
  S.missionArchived = (el('dailyMission').innerHTML || '').indexOf('stage(s) archivé(s)') >= 0;
  S.dayRecapShown = (el('dayRecap').innerHTML || '').indexOf('déjà enregistré') >= 0;

  /* ---- 11. Import d'une archive (v110) : le pendant de l'export ---- */
  const archN = getCur().archives.length;
  const exportedArch = JSON.parse(JSON.stringify(getCur().archives[archN - 1]));
  /* simulation d'un fichier venu d'un autre appareil : autre stage, autres dates */
  exportedArch.label = 'Stage de juillet';
  exportedArch.closedAt = '2025-07-15T08:00:00.000Z';
  const impRes = importArchiveData({ app: 'Passeport Altitude Pro', archive: exportedArch });
  S.importOk = !!(impRes && impRes.ok === true && getCur().archives.length === archN + 1);
  S.importDup = !!(importArchiveData({ archive: exportedArch }).ok === false);
  S.importBad = !!(importArchiveData({ foo: 1 }).ok === false);

  /* ---- 12. v129 : dates visibles dans la Mission + sortie en un clic ---- */
  const pX = getCur();
  const isoX = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  pX.planStart = isoX(Date.now() - 6 * 86400000);
  pX.planEnd = isoX(Date.now() + 7 * 86400000);
  saveAndCompute();
  const mBefore = el('dailyMission').innerHTML || '';
  S.datesShown = mBefore.indexOf('J7') >= 0 && mBefore.indexOf('→') >= 0;
  S.clearBtn = mBefore.indexOf('Ce n') >= 0 && mBefore.indexOf('clearStageDates') >= 0;
  clearStageDates();
  const mAfter = el('dailyMission').innerHTML || '';
  S.cleared = mAfter.indexOf('Aucun stage planifié') >= 0;
  S.ctxOff = stageCtx().set === false && !getCur().planStart;
`;
vm.runInContext(driver, sandbox, { filename: 'athlete-journey-driver.js' });

const J = sandbox.__J;
console.log('Parcours athlète : cycliste en plaine → stage 11 j à ~1850 m (v100-v105)\n');

section('Phase plaine — le score d\'acclimatation reste muet');
ok(J.gatedPlaine, 'relevés plaine : score refusé (gated), pas de faux indice');
ok(J.planHintHiddenBefore, 'planning : aucune proposition tant qu\'il n\'y a pas d\'altitude');

section('Import FIT massif (13 fichiers d\'un coup)');
ok(J.queueLen === 13, '13 séances parsées et mises en file (' + J.queueLen + ')');
ok(J.altCount === 11 && J.plaineCount === 2, 'milieu auto : 11 altitude + 2 plaine');
ok(J.tzOk, 'temps dans les zones calculé pour chaque séance');
ok(J.fusionBadges >= 2, 'badges « fusion » sur les jours avec relevé existant (' + J.fusionBadges + ')');
ok(J.altBadges === 6 && J.collapsed, 'file repliée à 8 cartes : 6 badges ⛰ visibles + bouton « Afficher les 5 autres » (anti-file interminable)');
ok(J.suggestPlaineFusion, 'séances plaine suggérées sur les jours de leurs relevés (fusion J2/J3)');
ok(J.suggestAltNextFree, 'séances d\'altitude suggérées sur le prochain jour libre tant que le stage est inconnu');

section('Détection de stage en altitude');
ok(J.hintAfterImport, 'encart « Stage en altitude détecté » après l\'import');
ok(J.stageFound, '1 stage : 11 jours, 11 activités, un jour sans séance toléré');
ok(J.stageAvgAlt >= 1700 && J.stageAvgAlt <= 1900, 'altitude moyenne du stage plausible (~' + J.stageAvgAlt + ' m)');
ok(J.stageMaxAlt === 2200, 'sommet détecté : ' + J.stageMaxAlt + ' m');
ok(J.planHintProposed, 'proposition active dans Pré-stage → Planning');

section('Application du stage détecté');
ok(J.planStartOk, 'planStart = ' + J.planStart + ' (premier jour d\'altitude)');
ok(J.planEndOk, 'planEnd = ' + J.planEnd + ' (dernier jour d\'altitude)');
ok(J.duringStage, 'phase recalculée : J11 en cours, phase transition');
ok(J.j1Suggest === 1, 'première séance du stage suggérée sur J1');
ok(J.hintAligned, 'encart FIT : « Conforme à ton planning actuel »');
ok(J.planHintHiddenAfter, 'la proposition disparaît du planning une fois alignée');

section('Intégration au journal + acclimatation');
ok(J.queueEmptyAfter, 'file vidée après « Tout intégrer »');
ok(J.logsCount === 11 && J.days1to11, 'journal : 11 jours J1→J11, plaine fusionnée, pas de collision');
ok(J.fitDays >= 11, 'données FIT (FC/puissance/altitude) rattachées aux journaux');
ok(J.acclimNotGated && J.acclimScore != null && J.acclimScore >= 70, 'score d\'acclimatation proposé en stage : ' + (J.acclimScore != null ? J.acclimScore + ' %' : '—'));
ok(J.acclimVerdict != null, 'verdict : ' + J.acclimVerdict);
ok(J.globalAcclimComp, 'indice global : composante acclimatation réintégrée (pondération rééquilibrée)');

section('Anti-doublons en réimport');
ok(J.dupDetected, 'le même fichier réimporté est reconnu comme déjà en journal');
ok(J.dupBadge, 'badge « déjà importée » affiché dans la file');
ok(J.dupSkipped, '« Tout intégrer » ignore le doublon, le journal reste à 11 jours');

section('FCR nocturne auto depuis FIT (v107)');
ok(J.recupMinHr === 48, 'FC mini de la séance = 5e percentile des records (' + J.recupMinHr + ' bpm)');
ok(J.recupGateOk, 'FC moyenne d\u2019effort préservée (132 bpm), seule la FC mini est exploitée');
ok(J.recupDayAdded, 'séance récup ajoutée sur J12 avec son altitude');
ok(J.recupRhrAuto, 'FC de repos de J12 pré-remplie automatiquement (48 bpm) sans relevé matinal');
ok(J.recupToast, 'toast « FCR auto » affiché à l\u2019intégration');

section('Archives & comparaison inter-stages (v107)');
ok(J.archived, 'stage archivé : 1 entrée dans l\u2019historique, journal remis à zéro');
ok(J.archiveLabel && J.archiveLabel.indexOf('Stage du') === 0, 'label : ' + J.archiveLabel);
ok(J.archiveSite && J.archiveSite.indexOf('m') >= 0, 'site mémorisé : ' + J.archiveSite);
ok(J.archListOk, 'liste des archives avec statistiques (jours, charge, SpO2 moy)');
ok(J.cmpShown, 'tableau de comparaison précédent vs en cours affiché');
ok(J.curveShown, 'courbes d\u2019acclimatation superposées affichées');
ok(J.curveSpeedOk, 'vitesse d\u2019acclimatation chiffrée (SpO2 J3 +6.5 pts → plus vite)');

section('Organisation & compréhension (v109)');
ok(J.missionOk, 'mission du jour : phase courante + relevé du matin détectés automatiquement');
ok(J.missionJournalBtn, 'mission du jour : accès direct au Journal');
ok(J.missionArchived, 'mission du jour : rappel des stages archivés après archivage');
ok(J.missionSleep, 'mission du jour : alerte nuit courte (5 h) intégrée au conseil du jour');
ok(J.planBlock, 'plan du jour : « Séance légère en Z1 » affiché (sommeil 5 h = fatigue modérée)');
ok(J.planWhy, 'plan du jour : justifications « Pourquoi cette recommandation ? » visibles');
ok(J.planSleepNote, 'plan du jour : altitude de sommeil conseillée pour ce soir');
ok(J.planDot, 'mission du jour : point glacier de phase transition (J11)');
ok(J.datesShown, 'mission du jour : « J7 » accompagné des dates du stage (début → fin)');
ok(J.clearBtn, 'mission du jour : bouton « ce n’est pas mon stage » visible quand un stage est actif');
ok(J.cleared && J.ctxOff, 'bouton « ce n’est pas mon stage » : dates effacées, retour au mode hors stage');
ok(J.dayRecapShown, 'Journal : récap « déjà enregistré » sur la journée sélectionnée');
ok(J.exportBtn, 'archives : bouton d\u2019export JSON sur chaque stage archivé');

section('Import d\u2019archive & robustesse (v110)');
ok(J.importOk, 'archive exportée ré-importée dans l\u2019historique (boucle export → import fermée)');
ok(J.importDup, 'réimport du même fichier refusé (anti-doublon)');
ok(J.importBad, 'fichier invalide rejeté proprement');

console.log('');
if (failures) { console.log('ÉCHEC PARCOURS ATHLÈTE — ' + failures + ' assertion(s)'); process.exit(1); }
console.log('=== PARCOURS ATHLÈTE OK — toutes les étapes passent ===');
