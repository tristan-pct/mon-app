    const STORE_KEY = 'alt_passport_db_v10';
    const APP_VERSION = 'v97';

    /* Buffer d'erreurs global : facilite le diagnostic utilisateur (Réglages → À propos). */
    const errorLog = [];
    window.addEventListener('error', e => {
      try {
        errorLog.push({ t: new Date().toISOString(), msg: String(e.message || e.error || 'erreur inconnue'), src: e.filename ? String(e.filename).split('/').pop() + ':' + e.lineno : '' });
        if (errorLog.length > 50) errorLog.shift();
      } catch (_) {}
    });
    window.addEventListener('unhandledrejection', e => {
      try {
        errorLog.push({ t: new Date().toISOString(), msg: 'promise: ' + String(e.reason && e.reason.message || e.reason || 'rejet inconnu'), src: '' });
        if (errorLog.length > 50) errorLog.shift();
      } catch (_) {}
    });
    const TAB_IDS = ['tab-profil', 'tab-zones', 'tab-suivi', 'tab-dash', 'tab-nutrition', 'tab-reglages'];
    const TAB_ACCENTS = ['var(--tab-0)', 'var(--tab-1)', 'var(--tab-2)', 'var(--tab-3)', 'var(--tab-5)', 'var(--tab-4)'];
    const FIELDS = [
      'athleteName', 'sex', 'sport', 'refPerf', 'weight', 'rhrBase',
      'ferritin', 'hb', 'cst', 'crp', 'retic', 'stfr',
      'sleepAlt', 'trainAlt', 'calSpo2', 'calHrDrift'
    ];
    const CHECKLIST_ITEMS = [
      { id: 'c1', icon: 'test-pipe', text: 'J-21 : Bilan sanguin complet (Ferritine, Hb, CST, CRP)' },
      { id: 'c2', icon: 'pill', text: 'J-14 : Démarrage supplémentation martiale + Vitamine C si besoin', optional: true, infoSec: 'chkComplements' },
      { id: 'c3', icon: 'stopwatch', text: 'J-2 : Validation aptitude & recalibrage des zones sur montre GPS' },
      { id: 'c4', icon: 'glass-full', text: 'J-1 : Hyperhydratation bicarbonatée/sodée (+750 mL) avant montée', optional: true, infoSec: 'chkHyperhydratation' },
      { id: 'c5', icon: 'gauge', text: 'J+2 : Réalisation du test terrain Z2 (10 min) pour individualiser les zones' }
    ];
    const RPE_DESC = [
      '', '1 — Très facile', '2 — Facile', '3 — Modéré léger', '4 — Modéré',
      '5 — Soutenu', '6 — Difficile', '7 — Très difficile', '8 — Intense', '9 — Quasi-max', '10 — Maximal'
    ];

    const AVATARS = {
      sommet:    { label: 'Sommet',    ini: 'S',  g: 'linear-gradient(135deg,#0e7490,#155e75)' },
      cycliste:  { label: 'Cycliste',  ini: 'C',  g: 'linear-gradient(135deg,#0ea5e9,#0369a1)' },
      coureur:   { label: 'Coureur',   ini: 'R',  g: 'linear-gradient(135deg,#10b981,#047857)' },
      nageur:    { label: 'Nageur',    ini: 'N',  g: 'linear-gradient(135deg,#38bdf8,#0284c7)' },
      coeur:     { label: 'Coeur',     ini: '♥',  g: 'linear-gradient(135deg,#f43f5e,#be123c)' },
      flocon:    { label: 'Flocon',    ini: '❄',  g: 'linear-gradient(135deg,#7dd3fc,#0284c7)' },
      boussole:  { label: 'Boussole',  ini: '◈',  g: 'linear-gradient(135deg,#475569,#1e293b)' },
      nuit:      { label: 'Nuit',      ini: '☾',  g: 'linear-gradient(135deg,#475569,#0f172a)' }
    };

    function avatarKey(p) { return (p && p.avatar && AVATARS[p.avatar]) ? p.avatar : 'sommet'; }
    function avatarSvg(name) {
      const a = AVATARS[name] || AVATARS.sommet;
      return '<span style="display:flex;width:100%;height:100%;border-radius:22%;background:' + a.g + ';overflow:hidden;align-items:center;justify-content:center;"><img src="assets/avatars3d/' + name + '.png" alt="' + a.label + '" style="width:100%;height:100%;object-fit:cover;display:block;"></span>';
    }
    function renderProfileAvatar() {
      const el = document.getElementById('profileAvatar');
      if (!el) return;
      const p = getCur();
      const key = avatarKey(p);
      el.innerHTML = avatarSvg(key);
      const title = `Avatar : ${AVATARS[key].label} (personnalisable dans Dossiers Athlètes)`;
      el.title = title;
      el.parentElement.title = title;
    }
    function renderAvatarPicker() {
      const picker = document.getElementById('avatarPicker');
      if (!picker) return;
      const cur = avatarKey(getCur());
      picker.innerHTML = Object.entries(AVATARS).map(([name, a]) => `
        <button type="button" class="avatar-btn ${name === cur ? 'active' : ''}" onclick="selectAvatar('${name}')"
          title="${a.label}" aria-label="Avatar ${a.label}" aria-pressed="${name === cur}">${avatarSvg(name)}</button>
      `).join('');
    }
    function selectAvatar(name) {
      if (!AVATARS[name]) return;
      getCur().avatar = name;
      saveDB();
      renderAvatarPicker();
      renderProfileAvatar();
      renderProfileSheetList();
      showToast(`Avatar : ${AVATARS[name].label}`);
    }

    let db = { theme: 'dark', currentId: null, profiles: {} };
    let currentTabIndex = 0;
    let toastTimer = null;
    let deleteConfirmTimer = null;
    let deleteArmed = false;
    let acclimChartInstance = null;
    let chartVis = [true, true, true];

    const ICONS = {
      'utensils': '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
      'user': { vb: '0 0 256 256', fill: true, body: '<path d="M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z"/>' },
      'user-check': { vb: '0 0 256 256', fill: true, body: '<path d="M253.66,133.66l-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L216,148.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM144,157.68a68,68,0,1,0-71.9,0c-20.65,6.76-39.23,19.39-54.17,37.17A8,8,0,0,0,24,208H192a8,8,0,0,0,6.13-13.15C183.18,177.07,164.6,164.44,144,157.68Z"/>' },
      'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
      'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
      'droplet': { vb: '0 0 256 256', fill: true, body: '<path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75Zm9.85,105.59a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/>' },
      'check-circle-2': { vb: '0 0 256 256', fill: true, body: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/>' },
      'mountain': { vb: '0 0 256 256', fill: true, body: '<path d="M254.88,195.92l-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84l-15.64,26.39a4,4,0,0,0,0,4.07l26.8,45.47a8.13,8.13,0,0,1-1.89,10.55,8,8,0,0,1-11.8-2.26L101.79,71.88a16,16,0,0,0-27.58,0L1.11,195.94a8,8,0,0,0,1,9.52A8.23,8.23,0,0,0,8.23,208H247.77a8.29,8.29,0,0,0,6.09-2.55A8,8,0,0,0,254.88,195.92ZM64.43,120,88,80l23.57,40ZM140,52a24,24,0,1,1,24,24A24,24,0,0,1,140,52Z"/>' },
      'gauge': '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
      'sliders-horizontal': { vb: '0 0 256 256', fill: true, body: '<path d="M32,80a8,8,0,0,1,8-8H77.17a28,28,0,0,1,53.66,0H216a8,8,0,0,1,0,16H130.83a28,28,0,0,1-53.66,0H40A8,8,0,0,1,32,80Zm184,88H194.83a28,28,0,0,0-53.66,0H40a8,8,0,0,0,0,16H141.17a28,28,0,0,0,53.66,0H216a8,8,0,0,0,0-16Z"/>' },
      'pen-line': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      'test-pipe': '<path d="M20 8.04l-12.122 12.124a2.857 2.857 0 1 1 -4.041 -4.04l12.122 -12.124"/><path d="M7 13h8"/><path d="M19 15l1.5 1.6a2 2 0 1 1 -3 0l1.5 -1.6"/><path d="M15 3l6 6"/>',
      'pill': '<path d="M4.5 12.5l8 -8a4.94 4.94 0 0 1 7 7l-8 8a4.94 4.94 0 0 1 -7 -7"/><path d="M8.5 8.5l7 7"/>',
      'stopwatch': '<path d="M5 13a7 7 0 1 0 14 0a7 7 0 0 0 -14 0"/><path d="M14.5 10.5l-2.5 2.5"/><path d="M17 8l1 -1"/><path d="M14 3h-4"/>',
      'glass-full': '<path d="M8 21l8 0"/><path d="M12 15l0 6"/><path d="M17 3l1 7c0 3.012 -2.686 5 -6 5s-6 -1.988 -6 -5l1 -7h10"/><path d="M6 10a5 5 0 0 1 6 0a5 5 0 0 0 6 0"/>',
      'bar-chart-3': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      'heart-pulse': { vb: '0 0 256 256', fill: true, body: '<path d="M240,102c0,70-103.79,126.66-108.21,129a8,8,0,0,1-7.58,0c-3.35-1.8-63.55-34.69-92.68-80.89A4,4,0,0,1,34.92,144H72a8,8,0,0,0,6.66-3.56l9.34-14,25.34,38a8,8,0,0,0,9.16,3.16,8.23,8.23,0,0,0,4.28-3.34L140.28,144H160a8,8,0,0,0,8-8.53,8.18,8.18,0,0,0-8.25-7.47H136a8,8,0,0,0-6.66,3.56l-9.34,14-25.34-38a8,8,0,0,0-9.17-3.16,8.25,8.25,0,0,0-4.27,3.34L67.72,128H23.53a4,4,0,0,1-3.83-2.81A76.93,76.93,0,0,1,16,102,62.07,62.07,0,0,1,78,40c20.65,0,38.73,8.88,50,23.89C139.27,48.88,157.35,40,178,40A62.07,62.07,0,0,1,240,102Z"/>' },
      'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      'activity': { vb: '0 0 256 256', fill: true, body: '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-8,96H188.64L159,188a8,8,0,0,1-6.95,4h-.46a8,8,0,0,1-6.89-4.84L103,89.92,79,132a8,8,0,0,1-7,4H48a8,8,0,0,1,0-16H67.36L97.05,68a8,8,0,0,1,14.3.82L153,166.08l24-42.05a8,8,0,0,1,6.95-4h24a8,8,0,0,1,0,16Z"/>' },
    };

    function renderIcons() {
      if (window.lucide) window.lucide.createIcons();
    }

    function refreshIcons() { renderIcons(); }

    let toastQueue = [];
    function showToast(msg, type = 'info') {
      const el = document.getElementById('toast');
      if (el.classList.contains('show')) { toastQueue.push([msg, type]); return; }
      el.textContent = msg;
      el.classList.toggle('toast-ok', type === 'ok');
      el.classList.toggle('toast-warn', type === 'warn');
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.remove('show');
        if (toastQueue.length) {
          const [m, t] = toastQueue.shift();
          setTimeout(() => showToast(m, t), 260);
        }
      }, 2400);
    }

    function defaultProfile(name = 'Athlète 1') {
      return {
        athleteName: name, sex: 'M', sport: 'W', refPerf: 380, weight: 72,
        rhrBase: 48, hrvBase: 4.4, ferritin: 65, hb: 14.8, cst: 28, crp: 1.2, retic: 1.1, stfr: 1.4,
        sleepAlt: 1850, trainAlt: 1850, phase: 1, calActive: false, calSpo2: 90, calHrDrift: 8,
        checklist: {}, logs: [], pz: {}, q: {}, bloodEnabled: true, bloodDone: false, planStart: '', planEnd: '', avatar: 'sommet'
      };
    }

    function loadDB() {
      try {
        const raw = localStorage.getItem(STORE_KEY)
                 || localStorage.getItem('alt_passport_db_v9')
                 || localStorage.getItem('alt_passport_db_v8')
                 || localStorage.getItem('alt_passport_db_v7')
                 || localStorage.getItem('alt_passport_db_v6');
        if (raw) db = JSON.parse(raw);
      } catch (e) {}

      if (!db.profiles || Object.keys(db.profiles).length === 0) {
        const id = 'p_' + Date.now();
        db = { theme: 'dark', currentId: id, profiles: { [id]: defaultProfile('Tristan P.') } };
      }
      if (!db.profiles[db.currentId]) db.currentId = Object.keys(db.profiles)[0];

      const params = new URLSearchParams(window.location.search);
      const shared = params.get('p');
      if (shared) {
        try {
          const decoded = JSON.parse(decodeURIComponent(atob(shared)));
          if (decoded && decoded.athleteName) {
            const newId = 'p_' + Date.now();
            db.profiles[newId] = Object.assign(defaultProfile(decoded.athleteName), decoded);
            db.currentId = newId;
            window.history.replaceState({}, document.title, window.location.pathname);
            setTimeout(() => showToast(`Passeport importé : ${decoded.athleteName}`), 400);
          }
        } catch (e) {}
      }

      refreshIcons();
      applyTheme(db.theme || 'dark');
      buildRpeButtons();
      initSwipeNavigation();
      populateFields();
    }

    function saveDB() {
      localStorage.setItem(STORE_KEY, JSON.stringify(db));
    }

    function getCur() {
      return db.profiles[db.currentId];
    }

    /* ===== Chronologie du stage : jour courant, phase, compte à rebours ===== */
    function stageCtx() {
      const p = getCur() || {};
      const DAY = 86400000;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const d0 = p.planStart ? new Date(p.planStart + 'T00:00:00') : null;
      const d1 = p.planEnd ? new Date(p.planEnd + 'T00:00:00') : null;
      if (!d0 || isNaN(d0.getTime())) return { set: false };
      const diff = Math.round((today - d0) / DAY);
      if (diff < 0) return { set: true, phase: 'pre', day: -diff, label: 'J-' + (-diff) };
      const total = (d1 && !isNaN(d1.getTime())) ? Math.max(1, Math.round((d1 - d0) / DAY) + 1) : null;
      if (d1 && !isNaN(d1.getTime()) && today > d1) return { set: true, phase: 'post', day: diff - total + 1, total, label: 'Terminé' };
      const day = diff + 1;
      const phaseNum = day <= 5 ? 1 : day <= 12 ? 2 : 3;
      const phaseName = ({ 1: 'Phase aiguë (J1–J5)', 2: 'Phase transition (J6–J12)', 3: 'Phase acclimatée (J13+)' })[phaseNum];
      const phaseShort = ({ 1: 'Aiguë', 2: 'Transition', 3: 'Acclimatée' })[phaseNum];
      return { set: true, phase: 'during', phaseNum, phaseName, phaseShort, day, total, daysLeft: total ? total - day + 1 : null, label: 'J' + day };
    }

    function updateStageBadge() {
      const b = document.getElementById('stageDayBadge');
      if (!b) return;
      const c = stageCtx();
      const txt = document.getElementById('stageDayBadgeTxt');
      if (!c.set) { b.style.display = 'none'; return; }
      b.style.display = '';
      if (!txt) return;
      if (c.phase === 'pre') txt.textContent = 'J-' + c.day + ' · avant départ';
      else if (c.phase === 'post') txt.textContent = 'Stage terminé';
      else txt.textContent = 'J' + c.day + (c.total ? '/' + c.total : '') + ' · ' + c.phaseShort;
    }

    function renderStageTimeline() {
      const box = document.getElementById('stageTimelineBox');
      if (!box) return;
      const p = getCur() || {};
      const sc = stageCtx();
      if (!sc.set || sc.phase === 'pre' || !sc.total) {
        box.innerHTML = sc.set && sc.phase === 'pre'
          ? '<div style="font-size:.72rem;color:var(--muted);line-height:1.5;">Stage dans ' + sc.day + ' j — la timeline s\'affichera dès J1.</div>'
          : '<div style="font-size:.72rem;color:var(--muted);line-height:1.5;">Renseigne les dates du stage ci-dessus pour afficher la timeline J1 → Jn avec les phases et tes relevés.</div>';
        return;
      }
      const logs = p.logs || [];
      const phaseOf = d => d <= 5 ? 1 : d <= 12 ? 2 : 3;
      const cells = [];
      for (let d = 1; d <= sc.total; d++) {
        const l = logs.find(x => x.day === d);
        const isNow = sc.phase === 'during' && d === sc.day;
        const marks = [];
        if (l && (l.lls || 0) >= 2) marks.push('<i class="stl-dot stl-alert"></i>');
        if (l && l.sessions && l.sessions.some(s => s.gut)) marks.push('<i class="stl-dot stl-gut"></i>');
        if (l && l.dur) marks.push('<i class="stl-dot stl-ses"></i>');
        cells.push('<div class="stl-cell stl-p' + phaseOf(d) + (isNow ? ' stl-now' : '') + (l ? ' stl-logged' : '') + '" title="J' + d + (l ? ' — relevé fait' : ' — pas de relevé') + '"><span class="stl-n">' + (isNow ? 'J' + d : '') + '</span><span class="stl-marks">' + marks.join('') + '</span></div>');
      }
      const legend = '<div class="stl-legend"><span><i class="stl-dot stl-ses"></i> séance</span><span><i class="stl-dot stl-gut"></i> gut training</span><span><i class="stl-dot stl-alert"></i> symptômes (LLS ≥ 2)</span><span> nuances = phases 1 · 2 · 3</span></div>';
      box.innerHTML = '<div class="stl">' + cells.join('') + '</div>' + legend +
        '<div style="font-size:.66rem;color:var(--muted);margin-top:5px;">Phase aiguë J1–J5 · transition J6–J12 · acclimatée J13+ · jour courant encadré, cellules pleines = relevé saisi.</div>';
    }

    function updateCalBanner() {
      const b = document.getElementById('calJ2Banner');
      if (!b) return;
      const sc = stageCtx();
      const p = getCur() || {};
      b.style.display = (sc.set && sc.phase === 'during' && sc.day === 2 && !p.calActive) ? '' : 'none';
    }

    function toggleTheme() {
      db.theme = db.theme === 'sun' ? 'dark' : 'sun';
      applyTheme(db.theme);
      saveDB();
      renderChart(getCur().logs || []);
      showToast(db.theme === 'sun' ? 'Mode Plein Soleil activé' : 'Mode Nuit activé');
    }

    function applyTheme(t) {
      document.documentElement.setAttribute('data-theme', t);
      document.getElementById('metaThemeColor').setAttribute('content', t === 'sun' ? '#eef2f7' : '#04070f');
      const btn = document.getElementById('themeBtn');
      btn.innerHTML = `<span aria-hidden="true" style="display:inline-flex;width:17px;height:17px;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:100%;height:100%;">${t === 'sun' ? ICONS.moon : ICONS.sun}</svg></span>`;
    }

    function detectForceDark() {
      try {
        const el = document.createElement('div');
        el.style.cssText = 'position:absolute;visibility:hidden;background-color:canvas;color-scheme:light;';
        document.body.appendChild(el);
        const bg = getComputedStyle(el).backgroundColor || '';
        el.remove();
        return bg !== '' && bg !== 'rgba(0, 0, 0, 0)' && !/255,\s*255,\s*255/.test(bg);
      } catch (e) { return false; }
    }

    function dismissFdBanner() {
      const b = document.getElementById('fdBanner');
      if (b) b.classList.remove('show');
      try { sessionStorage.setItem('fdBannerDismissed', '1'); } catch (e) {}
    }

    async function repairAppCache() {
      showToast('Réparation : nettoyage du cache…');
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
      } catch (e) { /* rechargement quand même */ }
      setTimeout(() => window.location.reload(), 500);
    }

    function switchTabByIndex(idx) {
      if (idx < 0 || idx >= TAB_IDS.length || idx === currentTabIndex) return;
      currentTabIndex = idx;
      TAB_IDS.forEach((id, i) => {
        document.getElementById(id).classList.toggle('active', i === idx);
      });
      document.querySelectorAll('nav button').forEach((b, i) => {
        b.classList.toggle('active', i === idx);
        b.style.color = i === idx ? TAB_ACCENTS[idx] : '';
      });
      const indicator = document.getElementById('navIndicator');
      indicator.style.transform = `translateX(${idx * 100}%)`;
      indicator.style.background = TAB_ACCENTS[idx];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (idx === 2) renderChart(getCur().logs || []);
    }

    function initSwipeNavigation() {
      let startX = 0, startY = 0;
      const area = document.getElementById('swipeArea');
      area.addEventListener('touchstart', e => {
        if (e.target.closest('input[type="range"], svg, canvas')) { startX = null; return; }
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });

      area.addEventListener('touchend', e => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          if (dx < 0 && currentTabIndex < TAB_IDS.length - 1) switchTabByIndex(currentTabIndex + 1);
          else if (dx > 0 && currentTabIndex > 0) switchTabByIndex(currentTabIndex - 1);
        }
        startX = null;
      }, { passive: true });
    }

    let lastFocusedElement = null;
    function openSheet(id) {
      endOnboarding(false);
      closeSheets();
      if (id === 'profileSheet') renderProfileSheetList();
      if (id === 'exportSheet') updateBackupReminder();
      document.getElementById('profileSheetBackdrop').classList.add('open');
      const sheet = document.getElementById(id);
      sheet.classList.add('open');
      lastFocusedElement = document.activeElement;
      const firstField = sheet.querySelector('input, button, select');
      if (firstField) setTimeout(() => firstField.focus(), 80);
    }

    function closeSheets() {
      document.getElementById('profileSheetBackdrop').classList.remove('open');
      document.querySelectorAll('.bottom-sheet').forEach(s => s.classList.remove('open'));
      resetDeleteBtn();
      if (lastFocusedElement && document.contains(lastFocusedElement)) {
        try { lastFocusedElement.focus(); } catch (e) {}
      }
      lastFocusedElement = null;
    }

    function renderProfileSheetList() {
      const container = document.getElementById('profileListContainer');
      container.innerHTML = Object.entries(db.profiles).map(([id, p]) => {
        const isCur = id === db.currentId;
        const key = avatarKey(p);
        return `<div class="profile-row ${isCur ? 'selected' : ''}" onclick="selectProfileFromSheet('${id}')">
          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
            <span style="display:inline-flex; width:30px; height:30px; border-radius:9px; background:var(--accent-soft); color:var(--accent); padding:5px; flex-shrink:0;" aria-hidden="true">${avatarSvg(key)}</span>
            <div style="min-width:0;">
              <div style="font-weight:700; font-size:0.87rem;">${p.athleteName || 'Sans nom'}</div>
              <div style="font-size:0.72rem; color:var(--muted);">${p.sport === 'W' ? p.refPerf + ' W' : p.refPerf + ' km/h'} • Stage ${p.sleepAlt} m</div>
            </div>
          </div>
          <span style="font-weight:700; font-size:0.78rem; color:var(--accent);">${isCur ? 'Actif' : 'Ouvrir'}</span>
        </div>`;
      }).join('');
      renderAvatarPicker();
    }

    function selectProfileFromSheet(id) {
      db.currentId = id;
      saveDB();
      populateFields();
      closeSheets();
      showToast(`Profil chargé : ${getCur().athleteName || 'Athlète'}`);
    }

    /* Comparaison inter-profils : sélectionne deux athlètes et affiche leurs scores unifiés côte à côte. */
    function fillCompareSelects() {
      const selA = document.getElementById('compareSelA');
      const selB = document.getElementById('compareSelB');
      if (!selA || !selB) return;
      const entries = Object.entries(db.profiles || {});
      const opts = entries.map(([id, p]) => `<option value="${id}">${p.athleteName || 'Sans nom'}</option>`).join('');
      selA.innerHTML = opts;
      selB.innerHTML = opts;
      if (entries.length > 1) selB.selectedIndex = 1;
      if (db.currentId) selA.value = db.currentId;
    }

    function renderProfileCompare() {
      const selA = document.getElementById('compareSelA');
      const selB = document.getElementById('compareSelB');
      const out = document.getElementById('profileCompareResult');
      if (!selA || !selB || !out) return;
      const pa = db.profiles[selA.value], pb = db.profiles[selB.value];
      if (!pa || !pb) { out.innerHTML = '<p style="color:var(--muted); font-size:0.8rem;">Sélectionne deux profils valides.</p>'; return; }
      const ga = Calc.computeGlobalAptitude(pa, (pa.logs || []).filter(l => l && l.demo !== true));
      const gb = Calc.computeGlobalAptitude(pb, (pb.logs || []).filter(l => l && l.demo !== true));
      const aa = Calc.computeAcclimatationScore(pa, (pa.logs || []).filter(l => l && l.demo !== true));
      const ab = Calc.computeAcclimatationScore(pb, (pb.logs || []).filter(l => l && l.demo !== true));
      const nameA = pa.athleteName || 'Athlète A', nameB = pb.athleteName || 'Athlète B';
      const bar = (label, va, vb) => {
        const a = va != null ? va : null, b = vb != null ? vb : null;
        const max = 100;
        const wa = a != null ? (a / max * 100) : 0;
        const wb = b != null ? (b / max * 100) : 0;
        const col = v => v == null ? 'var(--muted)' : (v >= 75 ? 'var(--ok)' : (v >= 50 ? 'var(--warn)' : 'var(--danger)'));
        return `<div style="margin-bottom:10px;">
          <div style="font-size:0.72rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase; letter-spacing:0.4px;">${label}</div>
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:3px;">
            <span style="font-size:0.74rem; width:70px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${nameA}</span>
            <div style="flex:1; height:10px; background:var(--input-bg); border-radius:5px; overflow:hidden;"><div style="width:${wa}%; height:100%; background:${col(a)};"></div></div>
            <span style="font-size:0.74rem; font-weight:700; width:42px; text-align:right; color:${col(a)};">${a != null ? a + '%' : '—'}</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:0.74rem; width:70px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${nameB}</span>
            <div style="flex:1; height:10px; background:var(--input-bg); border-radius:5px; overflow:hidden;"><div style="width:${wb}%; height:100%; background:${col(b)};"></div></div>
            <span style="font-size:0.74rem; font-weight:700; width:42px; text-align:right; color:${col(b)};">${b != null ? b + '%' : '—'}</span>
          </div>
        </div>`;
      };
      const compRow = (label, ca, cb) => {
        const va = ca && ca.value != null ? ca.value : null;
        const vb = cb && cb.value != null ? cb.value : null;
        return bar(label, va, vb);
      };
      const compA = ga && ga.components ? ga.components : [];
      const compB = gb && gb.components ? gb.components : [];
      out.innerHTML = `
        <div style="font-size:0.78rem; color:var(--text-secondary); margin-bottom:10px; line-height:1.5;">
          Comparaison des scores unifiés — l'indice global relie biologie, forme, signaux du jour et acclimatation.
        </div>
        ${bar('Indice global d\u2019aptitude', ga && ga.score, gb && gb.score)}
        ${bar('Score d\u2019acclimatation', aa && aa.score, ab && ab.score)}
        ${compRow('Biologie (départ)', compA.find(c => c.id === 'bio'), compB.find(c => c.id === 'bio'))}
        ${compRow('Forme (questionnaires)', compA.find(c => c.id === 'quest'), compB.find(c => c.id === 'quest'))}
        ${compRow('Signaux du jour', compA.find(c => c.id === 'day'), compB.find(c => c.id === 'day'))}
        ${compRow('Acclimatation (tendance)', compA.find(c => c.id === 'acclim'), compB.find(c => c.id === 'acclim'))}
      `;
    }

    function createNewProfileFromSheet() {
      const input = document.getElementById('newProfileNameInput');
      const name = input.value.trim() || ('Athlète ' + (Object.keys(db.profiles).length + 1));
      const id = 'p_' + Date.now();
      db.profiles[id] = defaultProfile(name);
      db.currentId = id;
      input.value = '';
      saveDB();
      populateFields();
      closeSheets();
      showToast(`Profil créé : ${name}`);
    }

    function resetDeleteBtn() {
      deleteArmed = false;
      clearTimeout(deleteConfirmTimer);
      const btn = document.getElementById('deleteProfileBtn');
      if (btn) btn.textContent = 'Supprimer le profil actif';
    }

    function handleDeleteProfile() {
      if (Object.keys(db.profiles).length <= 1) {
        showToast('Impossible de supprimer le dernier profil');
        return;
      }
      const btn = document.getElementById('deleteProfileBtn');
      if (!deleteArmed) {
        deleteArmed = true;
        btn.textContent = 'Appuyez encore pour confirmer';
        deleteConfirmTimer = setTimeout(resetDeleteBtn, 3000);
        return;
      }
      const deletedName = getCur().athleteName || 'Profil';
      delete db.profiles[db.currentId];
      db.currentId = Object.keys(db.profiles)[0];
      saveDB();
      populateFields();
      closeSheets();
      showToast(`Profil supprimé : ${deletedName}`);
    }

    function buildRpeButtons() {
      const container = document.getElementById('rpeButtons');
      container.innerHTML = [1,2,3,4,5,6,7,8,9,10].map(n =>
        `<button type="button" class="rpe-btn rpe-${n <= 3 ? 'low' : (n <= 6 ? 'mid' : 'high')}" id="rpe-b-${n}" onclick="selectRpe(${n})">${n}</button>`
      ).join('');
      clearRpe();
    }

    function clearRpe() {
      document.getElementById('logRpe').value = '';
      document.getElementById('rpeLabelText').textContent = 'Aucune — facultatif';
      for (let i = 1; i <= 10; i++) document.getElementById('rpe-b-' + i).classList.remove('active');
    }

    function selectRpe(n) {
      if (parseInt(document.getElementById('logRpe').value, 10) === n) { clearRpe(); return; }
      document.getElementById('logRpe').value = n;
      document.getElementById('rpeLabelText').textContent = RPE_DESC[n];
      for (let i = 1; i <= 10; i++) {
        document.getElementById('rpe-b-' + i).classList.toggle('active', i === n);
      }
    }

    function updateLlsPreview() {
      const total = (parseInt(document.getElementById('llsHead').value, 10) || 0)
                  + (parseInt(document.getElementById('llsGi').value, 10) || 0)
                  + (parseInt(document.getElementById('llsFatigue').value, 10) || 0)
                  + (parseInt(document.getElementById('llsDizzy').value, 10) || 0);
      const sleep = parseInt(document.getElementById('llsSleep').value, 10) || 0;
      const badge = document.getElementById('llsLiveBadge');
      badge.textContent = `4 symptômes ${total}/12 • Sommeil ${sleep}/3`;
      badge.className = 'badge ' + (total >= 3 ? 'badge-danger' : (total > 0 ? 'badge-warn' : 'badge-ok'));
    }

    function stepInput(id, delta, min, max) {
      const el = document.getElementById(id);
      el.value = Math.min(max, Math.max(min, (parseFloat(el.value) || 0) + delta));
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function populateFields() {
      const p = getCur();
      FIELDS.forEach(f => {
        if (document.getElementById(f) && p[f] !== undefined) {
          document.getElementById(f).value = p[f];
        }
      });
      document.getElementById('hrvBase').value = p.hrvBase ? hrvMs(p.hrvBase) : '';
      document.getElementById('calActive').checked = !!p.calActive;
      document.getElementById('bloodEnabled').checked = p.bloodEnabled !== false;
      const sbEl = document.getElementById('stageBaseline');
      if (sbEl) sbEl.checked = !!p.stageBaseline;
      document.getElementById('logWeight').value = p.weight || 72;
      document.getElementById('logAlt').value = p.sleepAlt || 1850;
      document.getElementById('logDay').value = (stageCtx().phase === 'during') ? stageCtx().day : ((p.logs && p.logs.length > 0) ? (p.logs[p.logs.length - 1].day + 1) : 1);
      applyPhaseFromStage(false);
      updateStageBadge();
      renderChecklist();
      renderLogs();
      loadPreFields();
      saveAndCompute();
    }

    function renderChecklist() {
      const p = getCur();
      if (!p.checklist) p.checklist = {};
      document.getElementById('checklistContainer').innerHTML = CHECKLIST_ITEMS.map(item => {
        const checked = !!p.checklist[item.id];
        const iconSvg = (item.icon && ICONS[item.icon])
          ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;color:var(--accent);flex-shrink:0;" aria-hidden="true">${ICONS[item.icon]}</svg>`
          : '';
        const infoSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:13px;height:13px;" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><line x1="12" y1="11" x2="12" y2="16.2"></line><circle cx="12" cy="7.9" r="0.4" fill="currentColor"></circle></svg>';
        const infoBtn = item.infoSec
          ? `<button type="button" class="info-dot" data-sec="${item.infoSec}" aria-label="Explications : ${item.text.replace(/"/g, '')}" onclick="event.preventDefault()" style="margin-left:6px; flex-shrink:0;">${infoSvg}</button>`
          : '';
        const optBadge = item.optional
          ? '<span style="font-size:0.62rem; font-weight:700; padding:2px 8px; border-radius:999px; background:var(--accent-soft); color:var(--accent); flex-shrink:0;">Avis médical</span>'
          : '';
        return `<label class="check-item ${checked ? 'done' : ''}">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleCheck('${item.id}', this.checked)">
          ${iconSvg}
          <span style="flex:1;">${item.text}</span>
          ${optBadge}
          ${infoBtn}
        </label>`;
      }).join('');
    }

    function toggleCheck(id, val) {
      getCur().checklist[id] = val;
      saveDB();
      renderChecklist();
    }

    function applyPreset(sleepA, trainA) {
      document.getElementById('sleepAlt').value = sleepA;
      document.getElementById('trainAlt').value = trainA;
      saveAndCompute();
      showToast(`Site calibré : ${sleepA} m`);
    }

    function markPresets(sleepAlt, trainAlt) {
      document.querySelectorAll('.preset-btn').forEach(b => {
        b.classList.toggle('active', Number(b.dataset.sleep) === sleepAlt && Number(b.dataset.train) === trainAlt);
      });
    }

    function setPhaseUI(n) {
      [1, 2, 3].forEach(k => { const el = document.getElementById('phase-' + k); if (el) el.classList.toggle('active', k === n); });
      const ab = document.getElementById('phase-auto'); if (ab) ab.classList.toggle('active', (getCur() || {}).phaseAuto !== false);
    }

    function setPhase(phaseNum, recompute = true) {
      const p = getCur(); if (!p) return;
      p.phase = phaseNum; p.phaseAuto = false;
      setPhaseUI(phaseNum);
      if (recompute) saveAndCompute();
    }

    function setPhaseAutoMode() { applyPhaseFromStage(true); }

    function applyPhaseFromStage(save) {
      const p = getCur(); if (!p) return;
      if (p.phaseAuto === false) { setPhaseUI(p.phase || 1); return; }
      p.phaseAuto = true;
      const c = stageCtx();
      const n = c.set && c.phase === 'during' ? c.phaseNum : c.set && c.phase === 'pre' ? 1 : c.set && c.phase === 'post' ? 3 : (p.phase || 1);
      p.phase = n;
      setPhaseUI(n);
      if (save) saveAndCompute();
    }

    const { formatPace, calcPiO2 } = Calc;

    const hrvMs = v => (v == null || v === '' || isNaN(+v)) ? null : Math.round(Math.exp(+v));
    const msToLn = ms => (+ms > 0 ? +(Math.log(+ms)).toFixed(2) : null);

    function renderMountainProfile(sleepAlt, trainAlt) {
      const svg = document.getElementById('mountainSvg');
      const mapX = a => 18 + (Math.min(3000, Math.max(0, a)) / 3000) * 260;
      const mapY = a => 122 - (Math.min(3000, Math.max(0, a)) / 3000) * 94;

      const y1500 = mapY(1500), y2200 = mapY(2200);
      const sx = mapX(sleepAlt), sy = mapY(sleepAlt);
      const tx = mapX(trainAlt), ty = mapY(trainAlt);
      const sameAlt = Math.abs(sleepAlt - trainAlt) < 220;

      let markersHtml = '';
      if (sameAlt) {
        const anchor = sx > 225 ? 'end' : (sx < 75 ? 'start' : 'middle');
        const labelX = sx > 225 ? sx - 6 : (sx < 75 ? sx + 6 : sx);
        markersHtml = `
          <line x1="${sx}" y1="${sy}" x2="${sx}" y2="122" stroke="var(--accent)" stroke-opacity="0.6" stroke-dasharray="2,2" />
          <circle cx="${sx}" cy="${sy}" r="8.5" fill="var(--accent)" opacity="0.22" />
          <circle cx="${sx}" cy="${sy}" r="4.8" fill="var(--accent)" stroke="#ffffff" stroke-width="1.6" />
          <rect x="${anchor === 'middle' ? labelX - 54 : (anchor === 'end' ? labelX - 108 : labelX)}" y="${sy - 24}" width="108" height="16" rx="5" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1"/>
          <text x="${anchor === 'middle' ? labelX : (anchor === 'end' ? labelX - 54 : labelX + 54)}" y="${sy - 13}" fill="var(--accent)" font-size="8.2" font-weight="800" text-anchor="middle">Vie & Séance ${sleepAlt}m</text>
        `;
      } else {
        const sAnchor = sx > 235 ? 'end' : 'middle';
        const tAnchor = tx < 75 ? 'start' : 'middle';
        markersHtml = `
          <line x1="${sx}" y1="${sy}" x2="${sx}" y2="122" stroke="var(--accent)" stroke-opacity="0.55" stroke-dasharray="2,2" />
          <circle cx="${sx}" cy="${sy}" r="8" fill="var(--accent)" opacity="0.22" />
          <circle cx="${sx}" cy="${sy}" r="4.5" fill="var(--accent)" stroke="#ffffff" stroke-width="1.5" />
          <text x="${sx}" y="${sy - 10}" fill="var(--accent)" font-size="8.3" font-weight="800" text-anchor="${sAnchor}">Sommeil ${sleepAlt}m</text>

          <line x1="${tx}" y1="${ty}" x2="${tx}" y2="122" stroke="#10b981" stroke-opacity="0.5" stroke-dasharray="2,2" />
          <circle cx="${tx}" cy="${ty}" r="7" fill="#10b981" opacity="0.22" />
          <circle cx="${tx}" cy="${ty}" r="4.2" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
          <text x="${tx}" y="${ty + 15}" fill="var(--text)" font-size="8.3" font-weight="700" text-anchor="${tAnchor}">Séance ${trainAlt}m</text>
        `;
      }

      svg.innerHTML = `
        <defs>
          <linearGradient id="mtnSnow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.42" />
            <stop offset="30%" stop-color="#38bdf8" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#0284c7" stop-opacity="0.05" />
          </linearGradient>
          <linearGradient id="mtnBackRange" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e3a8a" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <polygon points="18,122 78,70 134,94 198,46 252,70 278,52 278,122" fill="url(#mtnBackRange)" />

        <rect x="18" y="${y2200}" width="260" height="${y1500 - y2200}" fill="rgba(16,185,129,0.1)" />
        <line x1="18" y1="${y2200}" x2="278" y2="${y2200}" stroke="#10b981" stroke-opacity="0.42" stroke-dasharray="3,3" />
        <line x1="18" y1="${y1500}" x2="278" y2="${y1500}" stroke="var(--muted)" stroke-opacity="0.32" stroke-dasharray="3,3" />
        <text x="282" y="${y2200 + 3}" fill="#10b981" font-size="7.2" font-weight="700">2200m</text>
        <text x="282" y="${y1500 + 3}" fill="var(--muted)" font-size="7.2">1500m</text>
        <text x="24" y="${y2200 + 11}" fill="#10b981" font-size="7.3" font-weight="700">Fenêtre hypoxique optimale</text>

        <path d="M18,122 L74,92 L126,72 L176,48 L232,29 L278,25 L278,122 Z" fill="url(#mtnSnow)" />
        <path d="M18,122 L74,92 L126,72 L176,48 L232,29 L278,25" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <line x1="18" y1="122" x2="278" y2="122" stroke="var(--border)" stroke-width="1" />

        ${markersHtml}
      `;

      const sGas = calcPiO2(sleepAlt);
      const tGas = calcPiO2(trainAlt);
      document.getElementById('pio2Readout').textContent =
        `Sommeil : PB ${sGas.pb} mmHg • PiO2 ${sGas.pio2} mmHg  |  Entraînement : PiO2 ${tGas.pio2} mmHg  (estimation)`;
    }

    function dateKeyOf(ms) {
      const d = new Date(ms);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function findLogByDate(p, dateStr) {
      return (p.logs || []).find(l => l.date && dateKeyOf(l.date) === dateStr);
    }

    function recalcAggregates(l) {
      if (!l.sessions || !l.sessions.length) return;
      l.dur = l.sessions.reduce((s, x) => s + (x.dur || 0), 0);
      l.srpe = l.sessions.reduce((s, x) => s + (x.srpe || 0), 0);
      l.rpe = l.dur ? +(l.srpe / l.dur).toFixed(1) : 0;
      l.env = l.sessions[0].env || l.env;
    }

    function legacySessionsOf(l) {
      if (!l || (l.dur || 0) <= 0) return [];
      return [{ dur: l.dur, rpe: l.rpe || 0, srpe: l.srpe || (l.dur * (l.rpe || 0)), env: l.env }];
    }

    function renderSessions() {
      const box = document.getElementById('sessionsList');
      if (!box) return;
      const p = getCur();
      const sd = document.getElementById('logSeanceDate');
      let dateStr = sd && sd.value;
      if (!dateStr) {
        const ld = document.getElementById('logDate');
        dateStr = (ld && ld.value) || dateKeyOf(Date.now());
      }
      const l = findLogByDate(p, dateStr);
      const rows = [];
      if (l && l.sessions && l.sessions.length) {
        l.sessions.forEach((s, i) => {
          rows.push('<div style="display:flex; align-items:center; gap:8px; padding:7px 10px; border:1px solid var(--border); border-radius:10px; margin-bottom:6px; font-size:0.78rem;">'
            + '<span style="font-weight:700; color:var(--accent);">Séance ' + (i + 1) + '</span>'
            + '<span style="color:var(--text);">' + s.dur + ' min • RPE ' + s.rpe + ' • ' + s.srpe + ' UA' + (s.fit ? ' • FIT' : '') + '</span>'
            + '<span style="color:var(--muted);">' + (s.env === 'plaine' ? 'plaine' : 'altitude') + '</span>'
            + '<button type="button" class="btn-outline" style="margin-left:auto; padding:3px 8px; font-size:0.68rem;" onclick="delSession(\'' + dateStr + '\', ' + i + ')">Retirer</button>'
            + '</div>');
        });
      } else if (l && (l.dur || 0) > 0) {
        rows.push('<div style="display:flex; align-items:center; gap:8px; padding:7px 10px; border:1px solid var(--border); border-radius:10px; margin-bottom:6px; font-size:0.78rem;">'
          + '<span style="font-weight:700; color:var(--accent);">Séance</span>'
          + '<span style="color:var(--text);">' + l.dur + ' min • RPE ' + (l.rpe || 0) + ' • ' + (l.srpe || 0) + ' UA</span>'
          + '<button type="button" class="btn-outline" style="margin-left:auto; padding:3px 8px; font-size:0.68rem;" onclick="delSession(\'' + dateStr + '\', -1)">Retirer</button>'
          + '</div>');
      }
      box.innerHTML = rows.length ? rows.join('') : '<p style="font-size:0.72rem; color:var(--muted); margin:0;">Aucune séance enregistrée pour cette date.</p>';
    }

    function addSession() {
      const p = getCur();
      const dateEl = document.getElementById('logSeanceDate');
      const dateStr = dateEl && dateEl.value;
      if (!dateStr) { showToast('Renseignez la date de la séance', 'warn'); return; }
      const dur = parseInt(document.getElementById('logDur').value, 10) || 0;
      if (dur <= 0) { showToast('Renseignez la durée de la séance', 'warn'); return; }
      const rpe = parseInt(document.getElementById('logRpe').value, 10) || 0;
      const env = logEnv || (((p.sleepAlt || 0) >= 1200) ? 'alt' : 'plaine');
      p.logs = p.logs || [];
      let l = findLogByDate(p, dateStr);
      if (!l) {
        const day = p.logs.reduce((m, x) => Math.max(m, x.day || 0), 0) + 1;
        l = { day, spo2: null, rhr: null, hrv: null, wt: null, hypHours: null, alt: null, lls: 0, llsSleep: 0, date: new Date(dateStr + 'T12:00:00').getTime() };
        p.logs.push(l);
        p.logs.sort((a, b) => a.day - b.day);
      }
      l.sessions = (l.sessions && l.sessions.length) ? l.sessions.slice() : legacySessionsOf(l);
      l.sessions.push({ dur, rpe, srpe: dur * rpe, env });
      recalcAggregates(l);
      p.demoLogs = false;
      document.getElementById('logDur').value = '';
      clearRpe();
      renderLogs();
      saveAndCompute();
      showToast(`Séance ajoutée (${dur * rpe} UA) • ${l.sessions.length} séance${l.sessions.length > 1 ? 's' : ''} ce jour`, 'ok');
    }

    function delSession(dateStr, idx) {
      const p = getCur();
      const l = findLogByDate(p, dateStr);
      if (!l) return;
      if (idx >= 0 && l.sessions && l.sessions[idx]) {
        l.sessions.splice(idx, 1);
      } else {
        l.dur = 0; l.rpe = 0; l.srpe = 0;
        l.sessions = [];
      }
      if (l.sessions) {
        if (l.sessions.length) {
          recalcAggregates(l);
        } else {
          const hasMorning = l.spo2 != null || l.rhr != null || l.hrv != null || l.wt != null;
          if (!hasMorning && !l.fit) {
            p.logs = p.logs.filter(x => x !== l);
          } else {
            l.dur = 0; l.rpe = 0; l.srpe = 0;
            delete l.sessions;
          }
        }
      }
      renderLogs();
      saveAndCompute();
      showToast('Séance retirée', 'info');
    }

    function addLog() {
      const p = getCur();
      const day = parseInt(document.getElementById('logDay').value, 10) || 1;
      const numOrNull = (id, min) => {
        const v = parseFloat(document.getElementById(id).value);
        return (Number.isFinite(v) && v > (min || 0)) ? v : null;
      };
      const spo2 = numOrNull('logSpo2');
      const rhr = numOrNull('logRhr');
      const hrvMsIn = parseFloat(document.getElementById('logHrv').value);
      const hrv = hrvMsIn > 0 ? msToLn(hrvMsIn) : null;
      const wt = numOrNull('logWeight');
      const hypHoursIn = parseInt(document.getElementById('logHypHours').value, 10);
      const hypHours = (Number.isFinite(hypHoursIn) && hypHoursIn >= 0) ? hypHoursIn : null;
      const altIn = parseFloat(document.getElementById('logAlt').value);
      const logAlt = (Number.isFinite(altIn) && altIn > 0) ? Math.min(3000, Math.max(0, altIn)) : null;
      const formDur = parseInt(document.getElementById('logDur').value, 10) || 0;
      const formRpe = parseInt(document.getElementById('logRpe').value, 10) || 0;
      const llsSleep = parseInt(document.getElementById('llsSleep').value, 10) || 0;
      const lls = (parseInt(document.getElementById('llsHead').value, 10) || 0)
                + (parseInt(document.getElementById('llsGi').value, 10) || 0)
                + (parseInt(document.getElementById('llsFatigue').value, 10) || 0)
                + (parseInt(document.getElementById('llsDizzy').value, 10) || 0);

      const prevLog = (p.logs || []).find(l => l.day === day);
      p.logs = (p.logs || []).filter(l => l.day !== day);
      const dateVal = document.getElementById('logDate') ? document.getElementById('logDate').value : '';
      const dateMs = dateVal ? new Date(dateVal + 'T12:00:00').getTime() : Date.now();
      const sessions = (prevLog && prevLog.sessions && prevLog.sessions.length) ? prevLog.sessions.slice() : legacySessionsOf(prevLog);
      const sameDate = (p.logs || []).find(l => l !== prevLog && l.date && dateKeyOf(l.date) === (dateVal || ''));
      const extraSessions = sameDate ? ((sameDate.sessions && sameDate.sessions.length) ? sameDate.sessions.slice() : legacySessionsOf(sameDate)) : [];
      if (extraSessions.length) { sessions.push(...extraSessions); p.logs = p.logs.filter(l => l !== sameDate); }
      const gutEl = document.getElementById('sesGut');
      const isGut = !!(gutEl && gutEl.checked);
      if (formDur > 0) sessions.push({ dur: formDur, rpe: formRpe, srpe: formDur * formRpe, env: logEnv || (((logAlt != null ? logAlt : (p.sleepAlt || 0)) >= 1200) ? 'alt' : 'plaine'), gut: isGut || undefined });
      const dur = sessions.reduce((s, x) => s + (x.dur || 0), 0);
      const srpe = sessions.reduce((s, x) => s + (x.srpe || 0), 0);
      const rpe = dur ? +(srpe / dur).toFixed(1) : 0;
      const env = sessions.length ? sessions[0].env : (logEnv || (((logAlt != null ? logAlt : (p.sleepAlt || 0)) >= 1200) ? 'alt' : 'plaine'));
      p.logs.push({ day, spo2, rhr, hrv, wt, hypHours, alt: logAlt, dur, rpe, srpe, lls, llsSleep, date: dateMs, env, sessions: sessions.length ? sessions : undefined, fit: (prevLog && prevLog.fit) || (sameDate && sameDate.fit) || undefined });
      p.demoLogs = false;
      p.logs.sort((a, b) => a.day - b.day);
      document.getElementById('logDay').value = day + 1;
      if (formDur > 0) { document.getElementById('logDur').value = ''; clearRpe(); }
      if (gutEl) gutEl.checked = false;
      renderLogs();
      saveAndCompute();
      showToast(`Journée J${day} enregistrée (${srpe} UA) • série de ${computeStreak(getCur().logs)} jour${computeStreak(getCur().logs) > 1 ? 's' : ''}`, 'ok');
    }

    function loadSampleStage() {
      const p = getCur();
      const baseRhr = p.rhrBase || 48;
      const baseHrv = p.hrvBase || 4.4;
      const baseWt = p.weight || 72;
      const baseAlt = p.sleepAlt || 1850;
      p.logs = [
        { day: 1, spo2: 91, rhr: baseRhr + 7, hrv: +(baseHrv - 0.4).toFixed(1), wt: +(baseWt - 0.3).toFixed(1), hypHours: 24, alt: baseAlt, dur: 60, rpe: 3, srpe: 180, lls: 2, llsSleep: 1 },
        { day: 2, spo2: 92, rhr: baseRhr + 6, hrv: +(baseHrv - 0.3).toFixed(1), wt: +(baseWt - 0.5).toFixed(1), hypHours: 24, alt: baseAlt, dur: 75, rpe: 4, srpe: 300, lls: 1, llsSleep: 1 },
        { day: 3, spo2: 93, rhr: baseRhr + 4, hrv: +(baseHrv - 0.2).toFixed(1), wt: +(baseWt - 0.4).toFixed(1), hypHours: 24, alt: baseAlt, dur: 90, rpe: 4, srpe: 360, lls: 0, llsSleep: 0 },
        { day: 4, spo2: 94, rhr: baseRhr + 3, hrv: baseHrv, wt: +(baseWt - 0.2).toFixed(1), hypHours: 24, alt: baseAlt, dur: 45, rpe: 2, srpe: 90, lls: 0, llsSleep: 0 },
        { day: 5, spo2: 94, rhr: baseRhr + 2, hrv: +(baseHrv + 0.1).toFixed(1), wt: baseWt, hypHours: 24, alt: baseAlt, dur: 110, rpe: 5, srpe: 550, lls: 0, llsSleep: 0 },
        { day: 6, spo2: 95, rhr: baseRhr + 2, hrv: +(baseHrv + 0.1).toFixed(1), wt: baseWt, hypHours: 24, alt: baseAlt, dur: 120, rpe: 6, srpe: 720, lls: 0, llsSleep: 0 },
        { day: 7, spo2: 95, rhr: baseRhr + 1, hrv: +(baseHrv + 0.2).toFixed(1), wt: baseWt, hypHours: 24, alt: baseAlt, dur: 60, rpe: 3, srpe: 180, lls: 0, llsSleep: 0 }
      ];
      p.demoLogs = true;
      p.logs.forEach(l => { l.date = Date.now() - (7 - l.day) * 86400000; });
      document.getElementById('logDay').value = 8;
      renderLogs();
      saveAndCompute();
      showToast('Stage exemple chargé — données de démonstration', 'warn');
    }

    function clearLogs() {
      const p = getCur();
      p.logs = [];
      p.demoLogs = false;
      document.getElementById('logDay').value = 1;
      renderLogs();
      saveAndCompute();
      showToast('Journal quotidien vidé');
    }

    function quickLogRender() {
      const p = getCur();
      const day = parseInt(document.getElementById('logDay').value, 10) || 1;
      const l = (p.logs || []).find(x => x.day === day);
      const set = (id, v, conv) => { const el = document.getElementById(id); if (el) el.value = (v == null) ? '' : (conv ? conv(v) : v); };
      set('qkSpo2', l && l.spo2);
      set('qkRhr', l && l.rhr);
      set('qkHrv', l && l.hrv, hrvMs);
      set('qkWeight', l && l.wt);
      set('qkSleep', l && l.sleepH);
      const lbl = document.getElementById('qkDayLbl');
      if (lbl) lbl.textContent = 'J' + day;
      const done = document.getElementById('qkDone');
      if (done) done.style.display = (l && (l.spo2 != null || l.rhr != null || l.hrv != null || l.wt != null)) ? 'inline-flex' : 'none';
    }

    function quickLogSave() {
      const p = getCur();
      const day = parseInt(document.getElementById('logDay').value, 10) || 1;
      const patch = {};
      const map = [['qkSpo2', 'spo2', v => Math.round(v)], ['qkRhr', 'rhr', v => Math.round(v)],
                   ['qkHrv', 'hrv', msToLn], ['qkWeight', 'wt', v => +v.toFixed(1)], ['qkSleep', 'sleepH', v => Math.round(v)]];
      let any = false;
      map.forEach(([id, key, conv]) => {
        const el = document.getElementById(id);
        if (!el || el.value === '') return;
        const v = parseFloat(el.value);
        if (isNaN(v) || v <= 0) return;
        patch[key] = conv(v); any = true;
      });
      if (!any) { showToast('Renseignez au moins une valeur', 'warn'); return; }
      p.logs = p.logs || [];
      const prev = p.logs.find(l => l.day === day);
      const entry = prev ? Object.assign({}, prev)
        : { day, hypHours: (parseInt(document.getElementById('logHypHours').value, 10) || null), alt: p.sleepAlt || 1850 };
      Object.assign(entry, patch);
      if (!entry.env) entry.env = (entry.alt || 0) >= 1200 ? 'alt' : 'plaine';
      p.demoLogs = false;
      p.logs = p.logs.filter(l => l.day !== day);
      p.logs.push(entry);
      p.logs.sort((a, b) => a.day - b.day);
      const mirror = [['logSpo2', 'spo2'], ['logRhr', 'rhr'], ['logWeight', 'wt']];
      mirror.forEach(([id, key]) => { const el = document.getElementById(id); if (el && patch[key] != null) el.value = patch[key]; });
      if (patch.hrv != null) document.getElementById('logHrv').value = hrvMs(patch.hrv);
      renderLogs();
      saveAndCompute();
      showToast(`Relevé rapide J${day} enregistré • série de ${computeStreak(p.logs)} j`, 'ok');
    }

    function renderLogs() {
      const logs = getCur().logs || [];
      quickLogRender();
      renderSessions();
      const emptyEl = document.getElementById('emptyLogsState');
      const filledEl = document.getElementById('filledLogsState');

      if (logs.length === 0) {
        emptyEl.style.display = 'block';
        filledEl.style.display = 'none';
        if (acclimChartInstance) { acclimChartInstance.destroy(); acclimChartInstance = null; }
        updateStreakBadge(logs);
        updateMorningHints();
        renderCompare(logs);
        updateTrendSummary(logs);
        renderCalendar();
        return;
      }

      emptyEl.style.display = 'none';
      filledEl.style.display = 'block';
      const pCur = getCur();
      const banner = document.getElementById('demoBanner');
      if (banner) banner.style.display = pCur.demoLogs ? 'flex' : 'none';
      updateStreakBadge(logs);

      const weeks = [];
      logs.forEach(l => {
        const w = Math.floor((l.day - 1) / 7);
        (weeks[w] = weeks[w] || []).push(l);
      });
      let html = '';
      weeks.forEach((wk, wi) => {
        if (!wk) return;
        const tot = wk.reduce((s, l) => s + (l.srpe || 0), 0);
        html += `<div class="week-head"><span>Semaine ${wi + 1} • J${wk[0].day}–J${wk[wk.length - 1].day}</span><span>${tot} UA</span></div>`;
        html += wk.map(l => `
        <div class="log-item num">
          <div><strong>J${l.day}</strong>${l.spo2 != null ? ` • SpO2 <span style="color:var(--accent); font-weight:700;">${l.spo2}%</span>` : ''}${l.rhr != null ? ` • FCR ${l.rhr}` : ''}${l.hrv != null ? ` • VFC ${hrvMs(l.hrv)} ms` : ''} • Alt ${l.alt != null ? l.alt : '—'} m • ${l.env === 'plaine' ? 'séance plaine' : 'séance altitude'}${l.dur ? ` • ${l.dur} min` : ''}${l.lls ? ` • LL ${l.lls}/12` : ''}</div>
          <div style="display:flex; align-items:center; gap:10px;">
            <div style="color:var(--text); font-weight:700;">${l.srpe || 0} UA</div>
            <button class="log-del" data-day="${l.day}" onclick="deleteLog(${l.day})" aria-label="Supprimer la journée J${l.day} (toucher deux fois pour confirmer)">✕</button>
          </div>
        </div>
      `).join('');
      });
      document.getElementById('logsList').innerHTML = html;
      updateMorningHints();
      updateTrendSummary(logs);
      renderCompare(logs);
      renderChart(logs);
      renderCalendar();
    }

    function computeStreak(logs) {
      if (!logs || logs.length === 0) return 0;
      let streak = 1;
      for (let i = logs.length - 1; i > 0; i--) {
        if (logs[i].day - logs[i - 1].day === 1) streak++;
        else break;
      }
      return streak;
    }

    function updateStreakBadge(logs) {
      const badge = document.getElementById('streakBadge');
      if (!badge) return;
      const streak = computeStreak(logs);
      if (streak === 0) { badge.style.display = 'none'; return; }
      badge.style.display = 'inline-block';
      if (streak >= 2) {
        badge.textContent = `Série : ${streak} jours`;
        badge.className = 'badge badge-ok';
      } else {
        const gap = logs.length > 1 && logs[logs.length - 1].day - logs[logs.length - 2].day > 1;
        badge.textContent = gap ? 'Série à reprendre' : 'Série : 1 jour';
        badge.className = 'badge ' + (gap ? 'badge-warn' : 'badge-accent');
      }
    }

    function updateStreakStrip(logs) {
      const val = document.getElementById('kpiStreak');
      const badge = document.getElementById('streakBadgeSynthese');
      if (!val || !badge) return;
      if (!logs || logs.length === 0) {
        val.textContent = 'Aucun relevé';
        badge.style.display = 'none';
        return;
      }
      const streak = computeStreak(logs);
      const last = logs[logs.length - 1];
      badge.style.display = 'inline-block';
      if (streak >= 2) {
        const start = logs[logs.length - streak].day;
        val.textContent = streak + ' jours consécutifs';
        badge.textContent = 'J' + start + ' → J' + last.day;
        badge.className = 'badge badge-ok';
      } else {
        const gap = logs.length > 1 && last.day - logs[logs.length - 2].day > 1;
        if (gap) {
          val.textContent = 'Série à reprendre';
          badge.textContent = 'Reprendre à J' + (last.day + 1);
          badge.className = 'badge badge-warn';
        } else {
          val.textContent = '1 jour de suivi';
          badge.textContent = 'J' + last.day;
          badge.className = 'badge badge-accent';
        }
      }
    }

    let logDelTimer = null;
    function deleteLog(day) {
      const btn = document.querySelector(`.log-del[data-day="${day}"]`);
      if (!btn || !btn.classList.contains('arm')) {
        document.querySelectorAll('.log-del.arm').forEach(b => b.classList.remove('arm'));
        if (btn) {
          btn.classList.add('arm');
          clearTimeout(logDelTimer);
          logDelTimer = setTimeout(() => btn.classList.remove('arm'), 3000);
          showToast('Touchez encore pour confirmer la suppression', 'warn');
        }
        return;
      }
      const p = getCur();
      p.logs = (p.logs || []).filter(l => l.day !== day);
      saveDB();
      renderLogs();
      saveAndCompute();
      showToast(`Journée J${day} supprimée`);
    }

    function renderChart(logs) {
      const canvas = document.getElementById('acclimCanvas');
      if (!canvas || typeof Chart === 'undefined' || logs.length === 0) return;

      const firstL = logs[0], lastL = logs[logs.length - 1];
      const dSpo2 = lastL.spo2 - firstL.spo2;
      const dRhr = lastL.rhr - firstL.rhr;
      const summaryEl = document.getElementById('chartSummary');
      if (summaryEl) {
        summaryEl.textContent = `Tendance depuis J${firstL.day} : SpO2 ${dSpo2 >= 0 ? '+' : ''}${dSpo2} pt(s), FC repos ${dRhr >= 0 ? '+' : ''}${dRhr} bpm, sur ${logs.length} jour(s) enregistrés.`;
      }

      const isSun = document.documentElement.getAttribute('data-theme') === 'sun';
      const accentColor = isSun ? '#0284c7' : '#38bdf8';
      const textColor = isSun ? '#0f172a' : '#f8fafc';
      const mutedColor = isSun ? '#475569' : '#c6d2e6';
      const gridColor = isSun ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.12)';

      const ctx = canvas.getContext ? canvas.getContext('2d') : null;
      if (!ctx) return;
      const gradient = ctx.createLinearGradient(0, 0, 0, 185);
      gradient.addColorStop(0, isSun ? 'rgba(2, 132, 199, 0.24)' : 'rgba(56, 189, 248, 0.28)');
      gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

      if (acclimChartInstance) acclimChartInstance.destroy();

      acclimChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: logs.map(l => `J${l.day}`),
          datasets: [
            {
              label: 'SpO2 (%)',
              data: logs.map(l => (l.spo2 == null ? null : l.spo2)),
              borderColor: accentColor,
              backgroundColor: gradient,
              borderWidth: 2.5,
              tension: 0.36,
              fill: true,
              pointRadius: 3.8,
              pointHoverRadius: 6,
              pointBackgroundColor: accentColor,
              pointBorderColor: isSun ? '#ffffff' : '#080d18',
              pointBorderWidth: 1.5,
              yAxisID: 'y',
              hidden: !chartVis[0]
            },
            {
              label: 'FC Repos (bpm)',
              data: logs.map(l => (l.rhr == null ? null : l.rhr)),
              borderColor: textColor,
              borderWidth: 1.8,
              borderDash: [4, 3],
              tension: 0.32,
              fill: false,
              pointRadius: 3,
              pointHoverRadius: 5,
              pointBackgroundColor: textColor,
              yAxisID: 'y1',
              hidden: !chartVis[1]
            },
            {
              type: 'bar',
              label: 'Charge sRPE (UA)',
              data: logs.map(l => l.srpe),
              backgroundColor: isSun ? 'rgba(2, 132, 199, 0.11)' : 'rgba(56, 189, 248, 0.13)',
              borderRadius: 4,
              barPercentage: 0.45,
              yAxisID: 'y2',
              hidden: !chartVis[2]
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isSun ? 'rgba(255,255,255,0.96)' : 'rgba(13,20,36,0.96)',
              titleColor: textColor,
              bodyColor: isSun ? '#334155' : '#cbd5e1',
              borderColor: gridColor,
              borderWidth: 1,
              padding: 10,
              cornerRadius: 10,
              titleFont: { family: 'Plus Jakarta Sans', weight: '700', size: 12 },
              bodyFont: { family: 'Plus Jakarta Sans', weight: '600', size: 11 },
              callbacks: {
                afterBody: items => {
                  const idx = items[0].dataIndex;
                  const l = logs[idx];
                  if (!l) return '';
                  const segs = [
                    l.spo2 != null ? `SpO2 <strong>${l.spo2}%</strong>` : '',
                    l.rhr != null ? `FCR <strong>${l.rhr} bpm</strong>` : '',
                    l.hrv != null ? `VFC <strong>${hrvMs(l.hrv)} ms</strong>` : '',
                    l.wt != null ? `Poids <strong>${l.wt} kg</strong>` : '',
                    `MAM <strong>${l.lls || 0}/12</strong>`,
                    l.srpe ? `Charge <strong>${l.srpe} UA</strong>` : ''
                  ].filter(Boolean).join(' • ');
                  document.getElementById('chartTooltip').innerHTML =
                    `<strong>Jour ${l.day} :</strong> ${segs}`;
                  return `VFC : ${l.hrv != null ? hrvMs(l.hrv) + ' ms' : '—'} | Poids : ${l.wt != null ? l.wt + ' kg' : '—'} | MAM : ${l.lls || 0}/12`;
                }
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: mutedColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' } }
            },
            y: {
