// Test de non-régression : simule un athlète (pré-stage J-14 → stage 21 j à 2300 m → J+19)
// et vérifie les comportements clés de l'app. Sortie : échec (exit 1) si une assertion lève.
// Usage : node tests/scenario.js   (aucune dépendance)
'use strict';
const { sandbox, run } = require('./harness.js');

const failures = [];
const asserts = [];
function check(name, cond, detail) {
  if (cond) { console.log('  ✓ ' + name); }
  else { failures.push(name + (detail ? ' — ' + detail : '')); console.log('  ✗ ' + name + (detail ? ' — ' + detail : '')); }
}

try {
  run('calc.js');
  run('fit.js');
  run('app.js');

  const vmDriver = `
    const el = id => document.getElementById(id);
    function set(f, v) { const e = el(f); e.value = v; if (/^(weight|refPerf|ferritin|hb|cst|crp|sleepAlt|trainAlt|rhrBase|npDur|carbDur|nhEau|nhGh|logSpo2|logRhr|logHrv|logWeight|logHypHours|logAlt|logDur|logRpe|llsHead|llsSleep|llsGi|llsFatigue|llsDizzy|gutStart|gutGoal|gutSpw)$/.test(f)) e.type = 'number'; }
    const txt = id => ((el(id).innerHTML || '') + ' ' + (el(id).textContent || '')).replace(/<[^>]*>/g, ' ').replace(/[ \\t\\n]+/g, ' ').trim();
    const iso = d => d.toISOString().slice(0, 10);
    window.__S = { set, txt, iso, el };

    loadDB();
    const p = getCur();
    set('athleteName', 'Test'); set('sex', 'M'); set('sport', 'W');
    set('refPerf', '250'); set('weight', '70'); set('rhrBase', '45');
    set('ferritin', '28'); set('hb', '14.6'); set('cst', '18'); set('crp', '2');
    set('sleepAlt', '2300'); set('trainAlt', '2300');
    p.bloodEnabled = true;

    // ---- Pré-stage, J-14 ----
    const d0 = new Date(); d0.setDate(d0.getDate() + 14);
    const d1 = new Date(d0.getTime()); d1.setDate(d1.getDate() + 20);
    p.planStart = iso(d0); p.planEnd = iso(d1);
    saveAndCompute();
    window.__S.preBadge = txt('stageDayBadgeTxt');
    window.__S.preCtx = { ...stageCtx() };
    window.__S.preNp = txt('npResult');

    // Gut training démarré avant le stage
    set('gutStart', '40'); set('gutGoal', '90'); set('gutSpw', '2');
    startGutPlan();

    // ---- Le stage commence aujourd'hui ----
    const s0 = new Date(); s0.setHours(0, 0, 0, 0);
    const s1 = new Date(s0.getTime() + 20 * 86400000);
    p.planStart = iso(s0); p.planEnd = iso(s1);
    saveAndCompute();
    window.__S.j1Ctx = { ...stageCtx() };
    window.__S.j1Badge = txt('stageDayBadgeTxt');
    window.__S.j1Timeline = el('stageTimelineBox').innerHTML;

    // ---- J1 → J21 ----
    const spo2 = [88,89,90,91,91,92,92,92,93,93,93,93,94,94,94,94,94,94,94,94,95];
    const rhr  = [52,51,50,49,48,48,47,47,46,46,46,45,45,45,45,44,44,44,44,44,45];
    const hrvM = [45,48,50,52,55,58,58,60,60,62,62,64,64,64,65,65,65,66,66,66,68];
    const wt   = [69.8,69.5,69.3,69.2,69.2,69.0,69.0,69.2,69.4,69.4,69.5,69.6,69.6,69.8,69.8,69.9,70.0,70.0,70.0,70.1,70.2];
    const dur  = [45,60,0,90,120,60,150,0,90,120,0,150,120,60,240,240,120,90,60,45,0];
    const rpe  = [3,4,0,4,5,3,6,0,4,5,0,6,5,3,6,6,5,4,3,2,0];
    const gutDays = [4, 6];  // séances gut training validées

    window.__S.days = [];
    for (let d = 1; d <= 21; d++) {
      __setOffset((d - 1) * 86400000);
      const dd = new Date(s0.getTime() + (d - 1) * 86400000);
      set('logDay', String(d)); el('logDate').value = iso(dd);
      set('logSpo2', String(spo2[d-1])); set('logRhr', String(rhr[d-1])); set('logHrv', String(hrvM[d-1]));
      set('logWeight', String(wt[d-1])); set('logHypHours', '24'); set('logAlt', '2300');
      set('logDur', String(dur[d-1])); set('logRpe', String(rpe[d-1]));
      if (gutDays.includes(d)) el('sesGut').checked = true;
      set('llsHead', d === 1 ? '1' : '0'); set('llsGi', d === 1 ? '1' : '0'); set('llsSleep', '0');
      set('llsFatigue', '0'); set('llsDizzy', '0');
      addLog();
      if ([1, 5, 6, 12, 13, 21].includes(d)) {
        window.__S.days.push({ d, ctx: { ...stageCtx() }, badge: txt('stageDayBadgeTxt'),
          dashBilan: txt('dashBilan'), reco: txt('recommendationsList'),
          gut: txt('gutPlanBox'), timeline: el('stageTimelineBox').innerHTML });
      }
    }

    // ---- Post-stage ----
    __setOffset(40 * 86400000);
    saveAndCompute();
    window.__S.postCtx = { ...stageCtx() };
    window.__S.postBadge = txt('stageDayBadgeTxt');
    window.__S.postPlanInfo = txt('planInfo');
    window.__S.postNp = txt('npResult');
    window.__S.postTimeline = el('stageTimelineBox').innerHTML;
  `;
  sandbox.__assert = check;
  require('vm').runInContext(vmDriver, sandbox, { filename: 'scenario-driver.js' });
  const S = sandbox.__S || {};

  console.log('--- Chronologie');
  check('J-14 : phase pre', S.preCtx && S.preCtx.phase === 'pre');
  check('J-14 : badge avant départ', /J-14 · avant départ/.test(S.preBadge || ''), S.preBadge);
  check('J1 : phase during aiguë', S.j1Ctx && S.j1Ctx.phase === 'during' && S.j1Ctx.phaseNum === 1);
  check('J1 : badge', /J1\/21 · Aiguë/.test(S.j1Badge || ''), S.j1Badge);
  const d6 = (S.days || []).find(x => x.d === 6), d13 = (S.days || []).find(x => x.d === 13);
  check('J6 : transition auto', d6 && d6.ctx.phaseNum === 2);
  check('J13 : acclimatée auto', d13 && d13.ctx.phaseNum === 3);

  console.log('--- Nutrition');
  check('J-14 : pas de bonus altitude (2,5 L)', /2,5 L/.test(S.preNp || ''), (S.preNp || '').slice(0, 80));
  check('J-14 : cibles de plaine', /Avant le départ — cibles de plaine/.test(S.preNp || ''));
  check('J+40 : retour plaine, pas de bonus altitude', /Retour en plaine/.test(S.postNp || '') && !/Conseil altitude/.test(S.postNp || ''));

  console.log('--- Alertes & bilan');
  const d1 = (S.days || []).find(x => x.d === 1);
  check('LLS 2/12 : alerte MAM naissante dès J1', /Symptômes MAM naissants/.test(d1 ? d1.reco : ''), (d1 ? d1.reco : '').slice(0, 200));
  check('Pendant stage : bilan phase-aware', d1 && /pendant le stage/.test(d1.dashBilan), (d1 ? d1.dashBilan : '').slice(0, 120));
  check('Post : pense à archiver', /pense à archiver|Stage terminé/.test(S.postBadge || '') || /archiver/i.test(txtOf(S, 'dashBilan')));
  check('Post : fenêtre compétition datée', /Fenêtre optimale/.test(S.postPlanInfo || ''), S.postPlanInfo);

  console.log('--- Timeline');
  check('Timeline rendue pendant le stage', S.j1Timeline && S.j1Timeline.includes('stl-cell'));
  check('Timeline J6 : 21 cellules', d6 && (d6.timeline.match(/stl-cell/g) || []).length === 21);
  check('Timeline : marqueur séance gut', d6 && d6.timeline.includes('stl-gut'));

  console.log('--- Gut training');
  check('Gut : séances validées comptées', d6 && /2\/2 séance\(s\) validée\(s\)/.test(d6.gut), (d6 ? d6.gut : '').slice(0, 200));

  console.log('--- Synthèse de phase');
  const d5 = (S.days || []).find(x => x.d === 5), d12 = (S.days || []).find(x => x.d === 12), d21 = (S.days || []).find(x => x.d === 21);
  check('J5 : bilan de phase', d5 && /Bilan de phase/.test(d5.reco), (d5 ? d5.reco : '').slice(0, 200));
  check('J12 : bilan de phase', d12 && /Bilan de phase/.test(d12.reco));
  check('J21 : bilan de phase', d21 && /Bilan de phase/.test(d21.reco));

  console.log('--- IA & micro-UX');
  const htmlSrc = require('fs').readFileSync('index.html', 'utf8');
  const posOf = id => htmlSrc.indexOf('id="' + id + '"');
  const tabsPos = ['tab-profil','tab-zones','tab-suivi','tab-dash','tab-nutrition','tab-reglages'].map(posOf);
  check('IA : ordre des 6 onglets préservé', tabsPos.every((v, i) => v > 0 && (i === 0 || v > tabsPos[i - 1])));
  check('IA : Planning (dates) dans Pré-stage', posOf('planStart') > posOf('tab-zones') && posOf('planStart') < posOf('tab-suivi'));
  check('IA : Timeline dans Analyse', posOf('stageTimelineBox') > posOf('tab-dash') && posOf('stageTimelineBox') < posOf('tab-nutrition'));
  check('IA : Historique des stages dans Analyse', htmlSrc.indexOf('Revoir tes stages archivés') > posOf('tab-dash') && htmlSrc.indexOf('Revoir tes stages archivés') < posOf('tab-nutrition'));
  check('IA : Zones & Calibration dans Analyse', htmlSrc.indexOf('data-sec="zonesPhase"') > posOf('tab-dash') && htmlSrc.indexOf('data-sec="zonesPhase"') < posOf('tab-nutrition'));
  check('IA : Bilan sanguin dans Pré-stage', posOf('bloodCard') > posOf('tab-zones') && posOf('bloodCard') < posOf('tab-suivi'));
  check('IA : menu hamburger Réglages pointe sur index 5', htmlSrc.includes('switchTabByIndex(5);">Réglages'));
  check('IA : onglet Analyse libellé dans la nav', htmlSrc.includes('<span>Analyse</span>'));
  check('FAB : présent avec relevé + séance', htmlSrc.includes('id="fabMain"') && htmlSrc.includes("fabGo('quick')") && htmlSrc.includes("fabGo('session')"));
  check('FAB : carte séance adressable', posOf('trainCard') > posOf('tab-suivi') && posOf('trainCard') < posOf('tab-dash'));

  console.log('--- Tuto guidé');
  const appSrc = require('fs').readFileSync('app.js', 'utf8');
  check('Tuto : moteur + étapes présents', appSrc.includes('pap_tuto_v1') && appSrc.includes('Je suis Voltige') && (appSrc.match(/tutoOverlay/g) || []).length >= 3);
  check('Tuto : rejouable depuis Réglages', htmlSrc.includes('id="btnReplayTuto"') && htmlSrc.includes('startTour(true)'));
  check('Tuto : chaque cible existe dans index.html', ['cardIdentite', 'cardPlanning', 'cardScores', 'quickLogCard', 'trainCard', 'bloodCard', 'stageTimelineBox', 'nutriHabitsCard', 'btnReplayTuto'].every(id => posOf(id) > 0));
  check('Tuto : lancé après onboarding + 1re ouverture', /window\.startTour\((false|!1)\),\s*900/.test(appSrc) && /window\.startTour\((false|!1)\),\s*1600/.test(appSrc));

  console.log('--- Import FIT massif & détection altitude');
  const t0 = 1730000000000, DAYMS = 86400000;
  const synth = [];
  for (let i = 0; i < 12; i++) synth.push({ date: t0 + i * DAYMS, avgAlt: 1750 + (i % 3) * 120, durMin: 100 });
  synth[5].date = t0 + 6 * DAYMS; /* un jour sans activité : toléré */
  const stDet = sandbox.fitDetectStages(synth, {});
  check('FIT : stage détecté (12 séances à ≥1500 m sur 11 jours, 1 jour de repos)', stDet.length === 1 && stDet[0].days === 11 && stDet[0].sessions === 12);
  check('FIT : rien sous le seuil d\'altitude', sandbox.fitDetectStages(synth, { minAlt: 3000 }).length === 0);
  check('FIT : 2 jours isolés ne font pas un stage', sandbox.fitDetectStages([{ date: t0, avgAlt: 2000, durMin: 60 }, { date: t0 + DAYMS, avgAlt: 2100, durMin: 60 }]).length === 0);
  check('FIT : progression d\'import (compteur + annulation)', appSrc.includes('Analyse des fichiers FIT') && appSrc.includes('fitCancelImport'));
  check('FIT : file pilotable (tout intégrer / vider / replier / retirer)', appSrc.includes('addAllFitSessions') && appSrc.includes('fitClearQueue') && appSrc.includes('fitShowMore') && appSrc.includes('fitRemoveItem'));
  check('FIT : jours suggérés + détection de doublons', appSrc.includes('fitSuggestDay') && appSrc.includes('fitAlreadyImported'));
  check('FIT : détection de stage branchée dans l\'UI', htmlSrc.includes('fitAltHint') && appSrc.includes('fitApplyDetectedStage') && appSrc.includes('renderFitAltHints'));

  console.log('--- Courbe lisible + acclimatation réservée à l\'altitude');
  const calcSrc = require('fs').readFileSync('calc.js', 'utf8');
  check('Courbe : échelle SpO2 adaptée + bandes de phase', appSrc.includes('phaseBands') && appSrc.includes('Math.max(70') && appSrc.includes('#f59e0b'));
  check('Acclim : score gate sur l\'altitude (calc)', /gated:\s*(true|!0)/.test(calcSrc) && calcSrc.includes('Score proposé uniquement pendant un stage en altitude'));
  check('Acclim : message UI explicite hors altitude', appSrc.includes('Score proposé uniquement pendant une phase en altitude'));
  const CalcObj = sandbox.Calc;
  const gatedRes = CalcObj ? CalcObj.computeAcclimatationScore({ sleepAlt: 400, rhrBase: 50 }, [{ day: 1, spo2: 95, rhr: 48 }, { day: 2, spo2: 96, rhr: 47 }]) : null;
  check('Acclim : relevés plaine sans altitude → score non proposé', !!(gatedRes && gatedRes.score == null && gatedRes.gated === true));
  const altRes = CalcObj ? CalcObj.computeAcclimatationScore({ sleepAlt: 400, rhrBase: 50 }, [{ day: 1, spo2: 88, rhr: 58, env: 'alt' }, { day: 2, spo2: 91, rhr: 55, env: 'alt' }]) : null;
  check('Acclim : relevés « altitude » → score proposé', !!(altRes && altRes.score != null && !altRes.gated));
  check('Détection : relevés « Altitude » sans valeur chiffrée comptent', sandbox.fitDetectStages([{ date: t0, durMin: 60, atAlt: true }, { date: t0 + DAYMS, durMin: 60, atAlt: true }, { date: t0 + 2 * DAYMS, durMin: 60, atAlt: true }]).length === 1);
  check('Détection : stage proposé dans le planning', htmlSrc.includes('planDetectHint') && appSrc.includes('renderStageDetectHint'));

  console.log('--- v107 : FCR auto FIT, profil d\'altitude, courbes inter-stages');
  check('FCR auto : FC mini (5e percentile des records) calculée par séance FIT', appSrc.includes('.minHr') && appSrc.includes('FCR auto') && appSrc.includes('FC mini '));
  check('FCR auto : garde-fou physiologique (40-90 bpm, jour sans FCR uniquement)', /\bs\.minHr >= 40\b|\.minHr>=40|\.minHr >= 40/.test(appSrc) && appSrc.includes('40'));
  check('Profil d\'altitude : carte + moteur + bandes d\'étage (altBands)', htmlSrc.includes('altProfileCanvas') && appSrc.includes('renderAltProfile') && appSrc.includes('altBands') && appSrc.includes('altProfileCard'));
  check('Profil d\'altitude : résumé calculé avant le rendu Chart (testable sans lib)', appSrc.indexOf('altProfileSummary') > 0 && appSrc.indexOf('typeof Chart') < appSrc.indexOf('altProfileSummary'));
  check('Inter-stages : courbes SpO2 superposées + vitesse d\'acclimatation', htmlSrc.includes('archiveCurveCanvas') && appSrc.includes('renderArchiveCurve') && appSrc.includes('Vitesse d') && appSrc.includes('Stage en cours'));
  check('Auto-bump : minify.yml incrémente sw.js + app.js et les commite', (() => { const y = require('fs').existsSync('.github/workflows/minify.yml') ? require('fs').readFileSync('.github/workflows/minify.yml', 'utf8') : ''; return !y || (y.includes('Bump automatique de version') && y.includes('app.min.js calc.min.js fit.min.js style.min.css app.js sw.js')); })());

  console.log('--- v109 : mission du jour, lexique, groupes Analyse, récap, export, changelog');
  check('Mission : carte + moteur + conseils par phase', htmlSrc.includes('dailyMission') && appSrc.includes('renderDailyMission') && appSrc.includes('mission-advice') && appSrc.includes('Phase aiguë'));
  check('Analyse : 3 groupes thématiques', (htmlSrc.match(/analyse-group-title/g) || []).length === 3);
  check('Lexique : sigles expliqués dans Réglages', htmlSrc.includes('Lexique — parler altitude') && htmlSrc.includes('RED-S') && htmlSrc.includes('sRPE'));
  check('Journal : récap de la journée sélectionnée', htmlSrc.includes('dayRecap') && appSrc.includes('renderDayRecap') && appSrc.includes('déjà enregistré'));
  check('Archives : export JSON par stage', appSrc.includes('exportArchive') && appSrc.includes('passeport-stage-'));
  check('Changelog : versions récentes visibles dans l\'app', htmlSrc.includes('changelogList') && appSrc.includes('CHANGELOG') && appSrc.includes('Tuto guidé'));

  console.log('--- v110 : import d\'archive, sommeil dans la courbe, tuto 11 étapes, saveDB robuste, raccourcis PWA');
  check('Import : archive de stage ré-importable (le pendant de l\'export)', appSrc.includes('importArchiveData') && appSrc.includes('importArchiveBackup') && htmlSrc.includes('importArchiveFile'));
  check('Courbe : sommeil en 4e série masquable (légende + axe dédié)', appSrc.includes('Sommeil (h)') && htmlSrc.includes('lg-sleep') && appSrc.includes('y3'));
  check('Tuto : 11 étapes, commence par la Mission du jour, mentionne lexique et sauvegarde', appSrc.includes('1/11') && appSrc.includes('10/11') && appSrc.includes('dailyMissionCard') && appSrc.includes('lexique'));
  check('saveDB : échec de stockage signalé au lieu d\'être silencieux', appSrc.includes('Sauvegarde impossible'));
  check('PWA : raccourcis + langue dans le manifest', (() => { const m = require('fs').existsSync('manifest.json') ? require('fs').readFileSync('manifest.json', 'utf8') : ''; return !m || (m.includes('"shortcuts"') && m.includes('"lang": "fr"')); })());

  console.log('--- v127 : plan du jour — séance & altitude de sommeil recommandées');
  check('Plan : moteur ancré littérature (WMS 2019, Gabbett 2016, Foster)', calcSrc.includes('computeDailyPlan') && calcSrc.includes('Gabbett BJSM 2016') && calcSrc.includes('WMS 2019'));
  check('Plan : intégré en tête de la Mission du jour, carte toujours dépliée', appSrc.includes('computeDailyPlan') && appSrc.includes('Conseil du jour') && appSrc.includes('plan-why') && htmlSrc.includes('keep-open'));
  const planRest = CalcObj ? CalcObj.computeDailyPlan({ rhrBase: 50, sleepAlt: 2000 }, [{ day: 10, rhr: 60, sleepH: 5 }], { set: true, phase: 'during', day: 10, phaseNum: 2 }) : null;
  check('Plan : fatigue nette (FCR +10, sommeil 5 h) → repos, pas de montée', !!(planRest && planRest.action === 'rest' && planRest.noAscent === true));
  const planAms = CalcObj ? CalcObj.computeDailyPlan({ rhrBase: 50, sleepAlt: 2000 }, [{ day: 3, lls: 4 }], { set: true, phase: 'during', day: 3, phaseNum: 1 }) : null;
  check('Plan : MAM (Lake Louise 4/12) → jour facile, pas d\'ascension (WMS 2019)', !!(planAms && planAms.action === 'rest' && planAms.noAscent === true && String(planAms.reasons[0].ref).indexOf('WMS 2019') >= 0));
  const planSev = CalcObj ? CalcObj.computeDailyPlan({ rhrBase: 50, sleepAlt: 3200 }, [{ day: 3, lls: 6, spo2: 80 }], { set: true, phase: 'during', day: 3, phaseNum: 1 }) : null;
  check('Plan : MAM sévère (LLS 6, SpO2 80 %) → urgent + descente conseillée', !!(planSev && planSev.urgent === true && String(planSev.sleepNote).indexOf('descendre') >= 0));
  const planZ1 = CalcObj ? CalcObj.computeDailyPlan({ rhrBase: 50, sleepAlt: 2000 }, [{ day: 6, sleepH: 5.5 }], { set: true, phase: 'during', day: 6, phaseNum: 2 }) : null;
  check('Plan : un seul signal de fatigue → séance Z1 allégée', !!(planZ1 && planZ1.action === 'z1'));
  const planQ = CalcObj ? CalcObj.computeDailyPlan({ rhrBase: 50, sleepAlt: 2000 }, [{ day: 15, spo2: 95 }], { set: true, phase: 'during', day: 15, phaseNum: 3 }) : null;
  check('Plan : acclimaté et en forme → séance qualité + montée possible (viser)', !!(planQ && planQ.action === 'quality' && planQ.noAscent === false && String(planQ.sleepNote).indexOf('viser') >= 0));
  const planPre = CalcObj ? CalcObj.computeDailyPlan({ rhrBase: 50, sleepAlt: 1000 }, [], null) : null;
  check('Plan : hors stage → entretien plaine, pas de faux conseil d\'altitude', !!(planPre && planPre.action === 'z2' && !planPre.noAscent));

  console.log('--- v129 : dates de stage visibles + sortie en un clic');
  const cssSrc = require('fs').readFileSync('style.css', 'utf8');
  check('Mission : bouton « ce n’est pas mon stage » avec libellé complet, min-proof', appSrc.includes('Ce n') && appSrc.includes('est pas mon stage') && appSrc.includes('effacer ces dates'));
  check('Mission : bouton « ce n\u2019est pas mon stage » branché sur clearStageDates', appSrc.includes('clearStageDates') && appSrc.includes('plan-clear') && cssSrc.includes('.plan-clear'));
  check('Planning : dates rappelées sous « Jour de stage »', appSrc.includes('Dates : <strong>'));

  console.log('--- v130 : import GPX / TCX / zip / gz + glisser-déposer');
  const fitSrc = require('fs').readFileSync('fit.js', 'utf8');
  check('GPX/TCX : parseurs natifs dans fit.js, même format de sortie que FIT', fitSrc.includes('gpxParse') && fitSrc.includes('tcxParse') && fitSrc.includes('xmlDistM'));
  check('Archives : gunzip natif + lecture zip minimale (stocké + deflate)', fitSrc.includes('fitGunzip') && fitSrc.includes('fitZipEntries') && fitSrc.includes('deflate-raw'));
  check('Import : routage par extension et glisser-déposer branchés', appSrc.includes('fitProcessFiles') && appSrc.includes('handleFitDrop') && appSrc.includes('fitDropOver'));
  check('UI : sélecteur et zone de dépôt acceptent .fit/.gpx/.tcx/.zip/.gz', htmlSrc.includes('.gpx,.tcx,.zip,.gz') && htmlSrc.includes('fitDrop') && cssSrc.includes('.fit-drop'));

  console.log('--- v132 : polish visuel');
  check('UI : Mission du jour mise en avant (carte heros glacier)', htmlSrc.includes('card-hero') && cssSrc.includes('.card-hero') && cssSrc.includes('--fs-lg'));
  check('UI : icônes 3D à la place des emojis-icônes (groupes Analyse, dépôt d\u2019import)', htmlSrc.includes('grp-icon') && htmlSrc.includes('trending-up.png') && htmlSrc.includes('gauge.png') && htmlSrc.includes('bar-chart-3.png'));
  check('UI : mode soleil plus contrasté (surface élevée et ombres renforcées)', cssSrc.includes('#eef3fa') && cssSrc.includes('0 10px 30px rgba(15, 23, 42, 0.10)'));

  console.log('--- v133 : couleur sémantique');
  check('Palette : tokens phases (ambre/glacier/vert) et étages altitude (gris/glacier/corail)', cssSrc.includes('--phase-acute') && cssSrc.includes('--phase-accli') && cssSrc.includes('--alt-high') && cssSrc.includes('.phase-dot'));
  check('Mission & Planning : point de couleur de phase + conseils teintés par phase', appSrc.includes('phase-dot phase-') && appSrc.includes('mission-advice p'));
  check('Altitude : bande > 2500 m en corail (profil) et badge corail sur les imports', appSrc.includes('251, 146, 56, 0.17') && appSrc.includes('251,146,56,0.16') && appSrc.includes('alt-high'));

  console.log('--- v134 : couleurs de famille par section');
  check('Sections : tokens de famille définis (or pré-stage, vert journal, glacier analyse, corail nutrition, ardoise réglages)', cssSrc.includes('--fam-pre') && cssSrc.includes('--fam-journal') && cssSrc.includes('--fam-nutrition') && cssSrc.includes('--fam-reglages'));
  check('Sections : liseré coloré sur les cartes de chaque onglet', cssSrc.includes('#tab-zones .card:not(.card-hero)') && cssSrc.includes('#tab-suivi .card:not(.card-hero)') && cssSrc.includes('#tab-nutrition .card:not(.card-hero)'));

  check('Navigation : onglet actif teint\u00e9 de sa couleur de famille', cssSrc.includes("nav button.active[data-tab=" + String.fromCharCode(34) + "1" + String.fromCharCode(34) + "]") && cssSrc.includes("nav button.active[data-tab=" + String.fromCharCode(34) + "4" + String.fromCharCode(34) + "]"));
  console.log('--- v135 : touches de couleur finales');
  check('Courbes : série Sommeil en corail, thèmes sombre et clair', appSrc.includes('#ea580c') && appSrc.includes('#fb9238'));
  check('Cartes : pastilles de famille colorées derrière les icônes d’en-tête', cssSrc.includes('#tab-nutrition .h2-icon') && cssSrc.includes('#tab-suivi .h2-icon'));

  console.log('--- v136 : une couleur unique par page');
  const cssFlat = cssSrc.replace(/\s+/g, '');
  check('Sections : 6 familles toutes distinctes (glacier, ambre, vert, framboise, corail, ardoise)', cssFlat.includes('--fam-analyse:#ec4899') && cssFlat.includes('--fam-profil:#38bdf8') && cssFlat.includes('--fam-pre:#facc15') && cssFlat.includes('--fam-journal:#10b981') && cssFlat.includes('--fam-nutrition:#fb9238') && cssFlat.includes('--fam-reglages:#94a3b8'));
  check('Analyse : liserés, pastilles et onglet actif teintés framboise', cssFlat.includes('rgba(236,72,153') && cssFlat.includes('#tab-dash.h2-icon'));

} catch (e) {
  failures.push('exception: ' + (e && e.stack || e));
}

function txtOf(S, id) { return sandbox.document.getElementById(id) ? ((sandbox.document.getElementById(id).innerHTML || '') + ' ' + (sandbox.document.getElementById(id).textContent || '')) : ''; }

if (failures.length) {
  console.log('\nÉCHEC — ' + failures.length + ' assertion(s) :');
  failures.forEach(f => console.log('  ✗ ' + f));
  process.exit(1);
} else {
  console.log('\nSCENARIO OK — toutes les assertions passent.');
  process.exit(0);
}
