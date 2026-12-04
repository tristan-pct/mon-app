    const STORE_KEY = 'alt_passport_db_v10';
    const TAB_IDS = ['tab-profil', 'tab-zones', 'tab-suivi', 'tab-dash', 'tab-reglages'];
    const TAB_ACCENTS = ['var(--tab-0)', 'var(--tab-1)', 'var(--tab-2)', 'var(--tab-3)', 'var(--tab-4)'];
    const FIELDS = [
      'athleteName', 'sex', 'sport', 'refPerf', 'weight', 'rhrBase', 'hrvBase',
      'ferritin', 'hb', 'cst', 'crp', 'retic', 'stfr',
      'sleepAlt', 'trainAlt', 'calSpo2', 'calHrDrift'
    ];
    const CHECKLIST_ITEMS = [
      { id: 'c1', text: 'J-21 : Bilan sanguin complet (Ferritine, Hb, CST, CRP)' },
      { id: 'c2', text: 'J-14 : Démarrage supplémentation martiale + Vitamine C si besoin' },
      { id: 'c3', text: 'J-2 : Validation aptitude & recalibrage des zones sur montre GPS' },
      { id: 'c4', text: 'J-1 : Hyperhydratation bicarbonatée/sodée (+750 mL) avant montée' },
      { id: 'c5', text: 'J+2 : Réalisation du test terrain Z2 (10 min) pour individualiser les zones' }
    ];
    const RPE_DESC = [
      '', '1 — Très facile', '2 — Facile', '3 — Modéré léger', '4 — Modéré',
      '5 — Soutenu', '6 — Difficile', '7 — Très difficile', '8 — Intense', '9 — Quasi-max', '10 — Maximal'
    ];

    const SPORT_SVGS = {
      W: `<svg viewBox="0 0 120 84" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="cycSky" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#0284c7"/>
                </linearGradient>
                <linearGradient id="cycJersey" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#10b981"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#e0f2fe"/>
                </linearGradient>
                <linearGradient id="cycFrame" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/>
                </linearGradient>
                <linearGradient id="cycHelmet" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#94a3b8"/><stop offset="60%" stop-color="#ffffff"/><stop offset="100%" stop-color="#38bdf8"/>
                </linearGradient>
              </defs>
              <rect width="120" height="84" fill="url(#cycSky)"/>
              <circle cx="96" cy="16" r="14" fill="#38bdf8" opacity="0.14"/>
              <circle cx="96" cy="16" r="6.5" fill="#bae6fd" opacity="0.5"/>
              <polygon points="0,74 30,34 54,58 78,28 118,74" fill="#091526" opacity="0.55"/>
              <polygon points="78,28 70,39 76,37 80,41 85,37" fill="#bae6fd" opacity="0.6"/>
              <path d="M8,22 H30 M4,32 H24 M10,42 H27" stroke="#7dd3fc" stroke-opacity="0.4" stroke-width="1.8" stroke-linecap="round"/>
              <rect x="0" y="72" width="120" height="12" fill="#060a13"/>
              <line x1="0" y1="72" x2="120" y2="72" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.2"/>
            
              <circle cx="30" cy="58" r="14" fill="#060a13"/>
              <g stroke="#64748b" stroke-width="0.9" stroke-opacity="0.85">
                <line x1="30" y1="58" x2="41" y2="58"/><line x1="30" y1="58" x2="35.5" y2="67.5"/><line x1="30" y1="58" x2="24.5" y2="67.5"/>
                <line x1="30" y1="58" x2="19" y2="58"/><line x1="30" y1="58" x2="24.5" y2="48.5"/><line x1="30" y1="58" x2="35.5" y2="48.5"/>
              </g>
              <circle cx="30" cy="58" r="13" fill="none" stroke="#1e293b" stroke-width="2.8"/>
              <circle cx="30" cy="58" r="10.8" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-opacity="0.85"/>
            
              <circle cx="90" cy="58" r="14" fill="#060a13"/>
              <g stroke="#64748b" stroke-width="0.9" stroke-opacity="0.85">
                <line x1="90" y1="58" x2="101" y2="58"/><line x1="90" y1="58" x2="95.5" y2="67.5"/><line x1="90" y1="58" x2="84.5" y2="67.5"/>
                <line x1="90" y1="58" x2="79" y2="58"/><line x1="90" y1="58" x2="84.5" y2="48.5"/><line x1="90" y1="58" x2="95.5" y2="48.5"/>
              </g>
              <circle cx="90" cy="58" r="13" fill="none" stroke="#1e293b" stroke-width="2.8"/>
              <circle cx="90" cy="58" r="10.8" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-opacity="0.85"/>
            
              <g fill="none" stroke="url(#cycFrame)" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">
                <path d="M30,58 L57,58"/><path d="M45,37 L57,58"/><path d="M45,37 L76,36"/>
                <path d="M57,58 L76,36"/><path d="M45,37 L30,58"/><path d="M76,36 Q83,44 90,58"/>
              </g>
              <path d="M55,48 L60,53" stroke="#10b981" stroke-width="3.4" stroke-linecap="round" opacity="0.9"/>
              <path d="M45,37 L45,34.5" stroke="#64748b" stroke-width="2.2"/>
              <path d="M40,34.5 L50,34.5" stroke="#0b1220" stroke-width="3.2" stroke-linecap="round"/>
              <path d="M76,36 L78,33" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M78,33 C82,33 83,38 78,39.5" fill="none" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/>
            
              <path d="M45,35 L52,49" stroke="#1e293b" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
              <path d="M52,49 L51,54" stroke="#94a3b8" stroke-width="4.2" stroke-linecap="round" opacity="0.85"/>
              <ellipse cx="51" cy="54.5" rx="3" ry="1.8" fill="#94a3b8" transform="rotate(-18 51 54.5)"/>
            
              <path d="M45,35 C52,29 61,27 68,27" fill="none" stroke="url(#cycJersey)" stroke-width="9" stroke-linecap="round"/>
              <path d="M45,36 L57,47" stroke="#0f172a" stroke-width="6.4" stroke-linecap="round"/>
              <path d="M57,47 L63,63" stroke="#cbd5e1" stroke-width="4.6" stroke-linecap="round"/>
              <ellipse cx="63.5" cy="63.5" rx="3.4" ry="2" fill="#ffffff" transform="rotate(-35 63.5 63.5)"/>
            
              <path d="M68,28 L74,33 L79,38" fill="none" stroke="#e2e8f0" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="79" cy="38" r="2" fill="#cbd5e1"/>
              <circle cx="73" cy="21.5" r="4.6" fill="#f8fafc"/>
              <path d="M66.5,21.5 C67.5,15 78,13.5 83,19 C79.5,21 71,22.5 66.5,21.5 Z" fill="url(#cycHelmet)"/>
              <path d="M70,16.8 Q75,15 79.5,18.5" fill="none" stroke="#0284c7" stroke-width="1.5" stroke-linecap="round"/>
            
              <circle cx="57" cy="58" r="3.2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
              <path d="M57,58 L63,63" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M57,58 L51,53" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
            </svg>`,

      kmh: `<svg viewBox="0 0 120 84" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="runSky" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#064e3b"/><stop offset="100%" stop-color="#0284c7"/>
                </linearGradient>
                <linearGradient id="runSinglet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#10b981"/>
                </linearGradient>
                <linearGradient id="runTrail" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#10b981" stop-opacity="0"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.75"/>
                </linearGradient>
              </defs>
              <rect width="120" height="84" fill="url(#runSky)"/>
              <circle cx="26" cy="17" r="13" fill="#10b981" opacity="0.18"/>
              <circle cx="26" cy="17" r="6" fill="#d1fae5" opacity="0.55"/>
              <polygon points="0,74 34,30 62,56 92,24 122,74" fill="#07131e" opacity="0.52"/>
              <polygon points="92,24 84,35 90,33 94,37 99,33" fill="#d1fae5" opacity="0.6"/>
              <path d="M8,52 Q28,48 44,52" fill="none" stroke="url(#runTrail)" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M4,60 Q26,56 42,60" fill="none" stroke="url(#runTrail)" stroke-width="1.8" stroke-linecap="round"/>
              <rect x="0" y="72" width="120" height="12" fill="#060a13"/>
              <line x1="0" y1="72" x2="120" y2="72" stroke="#10b981" stroke-opacity="0.5" stroke-width="1.3"/>
            
              <path d="M14,28 h9 M10,36 h12 M14,44 h8" stroke="#7dd3fc" stroke-opacity="0.35" stroke-width="1.8" stroke-linecap="round"/>
              <ellipse cx="55" cy="72.3" rx="19" ry="2.2" fill="#000000" opacity="0.35"/>
            
              <path d="M57,24.5 L49,32.5 L40,27.5" fill="none" stroke="#cbd5e1" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="40" cy="27.5" r="1.9" fill="#cbd5e1"/>
              <path d="M53,44 L42,49 L31,56" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>
              <path d="M26.5,56.5 L34,53.5 L35.5,57.5 L28,60.5 Z" fill="#38bdf8"/>
            
              <path d="M55,21.5 L67,24.5 L63.5,44 L51.5,41 Z" fill="url(#runSinglet)"/>
              <path d="M51.5,41 L63.5,44 L65.5,50 L49.5,47 Z" fill="#0f172a"/>
            
              <circle cx="64" cy="15.5" r="5.2" fill="#f8fafc"/>
              <path d="M58.5,13.5 Q64,11.5 69.5,13.5" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>
            
              <path d="M65,25 L72,33 L67,41" fill="none" stroke="#f8fafc" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="67" cy="41" r="2.1" fill="#f8fafc"/>
              <path d="M60,46 L73,51 L70,64" fill="none" stroke="#f8fafc" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M66.5,65.5 L74.5,62.5 L76,66.5 L68,69.5 Z" fill="#ffffff"/>
              <path d="M67,68.8 L75.5,65.9" stroke="#10b981" stroke-width="1.6" stroke-linecap="round"/>
            </svg>`
    };

    let db = { theme: 'dark', currentId: null, profiles: {} };
    let currentTabIndex = 0;
    let toastTimer = null;
    let deleteConfirmTimer = null;
    let deleteArmed = false;
    let acclimChartInstance = null;
    let chartVis = [true, true, true];

    const ICONS = {
      'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      'user-check': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
      'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
      'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
      'share': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
      'droplet': '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
      'check-circle-2': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
      'mountain': '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
      'gauge': '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
      'sliders-horizontal': '<line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/>',
      'pen-line': '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      'bar-chart-3': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      'heart-pulse': '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
      'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      'activity': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'
    };

    function renderIcons() {
      document.querySelectorAll('i[data-lucide]').forEach(el => {
        const name = el.getAttribute('data-lucide');
        const path = ICONS[name];
        if (!path) return;
        const size = el.style.width || '19px';
        const sizeH = el.style.height || size;
        const extra = el.style.color ? 'color:' + el.style.color + ';' : '';
        const span = document.createElement('span');
        span.setAttribute('aria-hidden', 'true');
        span.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:' + size + ';height:' + sizeH + ';' + extra;
        span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:100%;height:100%;display:block;">' + path + '</svg>';
        el.replaceWith(span);
      });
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
        checklist: {}, logs: []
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
        return `<div class="profile-row ${isCur ? 'selected' : ''}" onclick="selectProfileFromSheet('${id}')">
          <div>
            <div style="font-weight:700; font-size:0.87rem;">${p.athleteName || 'Sans nom'}</div>
            <div style="font-size:0.72rem; color:var(--muted);">${p.sport === 'W' ? p.refPerf + ' W' : p.refPerf + ' km/h'} • Stage ${p.sleepAlt} m</div>
          </div>
          <span style="font-weight:700; font-size:0.78rem; color:var(--accent);">${isCur ? 'Actif' : 'Ouvrir'}</span>
        </div>`;
      }).join('');
    }

    function selectProfileFromSheet(id) {
      db.currentId = id;
      saveDB();
      populateFields();
      closeSheets();
      showToast(`Profil chargé : ${getCur().athleteName || 'Athlète'}`);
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
      selectRpe(4);
    }

    function selectRpe(n) {
      document.getElementById('logRpe').value = n;
      document.getElementById('rpeLabelText').textContent = RPE_DESC[n];
      for (let i = 1; i <= 10; i++) {
        document.getElementById('rpe-b-' + i).classList.toggle('active', i === n);
      }
    }

    function updateLlsPreview() {
      const total = (parseInt(document.getElementById('llsHead').value, 10) || 0)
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
      document.getElementById('calActive').checked = !!p.calActive;
      const sbEl = document.getElementById('stageBaseline');
      if (sbEl) sbEl.checked = !!p.stageBaseline;
      document.getElementById('logWeight').value = p.weight || 72;
      document.getElementById('logAlt').value = p.sleepAlt || 1850;
      document.getElementById('logDay').value = (p.logs && p.logs.length > 0) ? (p.logs[p.logs.length - 1].day + 1) : 1;
      setPhase(p.phase || 1, false);
      renderChecklist();
      renderLogs();
      saveAndCompute();
    }

    function renderChecklist() {
      const p = getCur();
      if (!p.checklist) p.checklist = {};
      document.getElementById('checklistContainer').innerHTML = CHECKLIST_ITEMS.map(item => {
        const checked = !!p.checklist[item.id];
        return `<label class="check-item ${checked ? 'done' : ''}">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleCheck('${item.id}', this.checked)">
          <span>${item.text}</span>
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

    function setPhase(phaseNum, recompute = true) {
      getCur().phase = phaseNum;
      [1, 2, 3].forEach(n => document.getElementById('phase-' + n).classList.toggle('active', n === phaseNum));
      if (recompute) saveAndCompute();
    }

    const { formatPace, calcPiO2 } = Calc;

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

    function addLog() {
      const p = getCur();
      const day = parseInt(document.getElementById('logDay').value, 10) || 1;
      const spo2 = parseInt(document.getElementById('logSpo2').value, 10) || 95;
      const rhr = parseInt(document.getElementById('logRhr').value, 10) || 50;
      const hrv = parseFloat(document.getElementById('logHrv').value) || p.hrvBase || 4.4;
      const wt = parseFloat(document.getElementById('logWeight').value) || p.weight || 72;
      const hypHours = parseInt(document.getElementById('logHypHours').value, 10) || 24;
      const logAlt = Math.min(3000, Math.max(0, parseFloat(document.getElementById('logAlt').value) || (p.sleepAlt || 1850)));
      const dur = parseInt(document.getElementById('logDur').value, 10) || 0;
      const rpe = parseInt(document.getElementById('logRpe').value, 10) || 0;
      const llsSleep = parseInt(document.getElementById('llsSleep').value, 10) || 0;
      const lls = (parseInt(document.getElementById('llsHead').value, 10) || 0)
                + (parseInt(document.getElementById('llsFatigue').value, 10) || 0)
                + (parseInt(document.getElementById('llsDizzy').value, 10) || 0);

      p.logs = (p.logs || []).filter(l => l.day !== day);
      p.logs.push({ day, spo2, rhr, hrv, wt, hypHours, alt: logAlt, dur, rpe, srpe: dur * rpe, lls, llsSleep });
      p.demoLogs = false;
      p.logs.sort((a, b) => a.day - b.day);
      document.getElementById('logDay').value = day + 1;
      renderLogs();
      saveAndCompute();
      showToast(`Journée J${day} enregistrée (${dur * rpe} UA) • série de ${computeStreak(getCur().logs)} jour${computeStreak(getCur().logs) > 1 ? 's' : ''}`, 'ok');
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

    function renderLogs() {
      const logs = getCur().logs || [];
      const emptyEl = document.getElementById('emptyLogsState');
      const filledEl = document.getElementById('filledLogsState');

      if (logs.length === 0) {
        emptyEl.style.display = 'block';
        filledEl.style.display = 'none';
        if (acclimChartInstance) { acclimChartInstance.destroy(); acclimChartInstance = null; }
        updateStreakBadge(logs);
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
          <div><strong>J${l.day}</strong> • SpO2 <span style="color:var(--accent); font-weight:700;">${l.spo2}%</span> • FCR ${l.rhr} • LnRMSSD ${l.hrv} • Alt ${l.alt != null ? l.alt : '—'} m • LL ${l.lls}/12</div>
          <div style="display:flex; align-items:center; gap:10px;">
            <div style="color:var(--text); font-weight:700;">${l.srpe} UA</div>
            <button class="log-del" data-day="${l.day}" onclick="deleteLog(${l.day})" aria-label="Supprimer la journée J${l.day} (toucher deux fois pour confirmer)">✕</button>
          </div>
        </div>
      `).join('');
      });
      document.getElementById('logsList').innerHTML = html;
      updateMorningHints();
      updateTrendSummary(logs);
      renderChart(logs);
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

    function updateMorningHints() {
      const p = getCur();
      const logs = p.logs || [];
      const day = parseInt(document.getElementById('logDay').value, 10) || 1;
      const hint = document.getElementById('yesterdayHint');
      if (hint) {
        const prev = [...logs].reverse().find(l => l.day < day);
        if (prev) {
          hint.style.display = 'block';
          hint.innerHTML = `Veille J${prev.day} : SpO2 <strong style="color:var(--text-secondary);">${prev.spo2} %</strong> • FCR <strong style="color:var(--text-secondary);">${prev.rhr} bpm</strong> • VFC <strong style="color:var(--text-secondary);">${prev.hrv}</strong> • Poids <strong style="color:var(--text-secondary);">${prev.wt} kg</strong>`;
        } else {
          hint.style.display = 'none';
        }
      }
      const j2 = document.getElementById('j2Prompt');
      if (j2) {
        const lastDay = logs.length ? logs[logs.length - 1].day : 0;
        j2.style.display = (day >= 2 && day <= 3 && lastDay < 2 && !p.calActive) ? 'block' : 'none';
      }
    }

    function updateTrendSummary(logs) {
      const el = document.getElementById('trendSummary');
      if (!el) return;
      if (!logs || logs.length < 2) { el.textContent = ''; return; }
      const n = Math.min(3, Math.floor(logs.length / 2));
      const recent = logs.slice(logs.length - n);
      const prev = logs.slice(Math.max(0, logs.length - 2 * n), logs.length - n);
      const avg = (a, k) => a.reduce((s, l) => s + l[k], 0) / a.length;
      const arrow = (rv, pv, lowerBetter) => {
        const d = rv - pv;
        if (Math.abs(d) < 0.6) return '<span style="color:var(--muted);">→ stable</span>';
        const up = d > 0;
        const good = lowerBetter ? !up : up;
        return `<span style="color:${good ? 'var(--ok)' : 'var(--warn)'}; font-weight:700;">${up ? '↗' : '↘'}</span>`;
      };
      el.innerHTML = `Tendance (${recent.length} vs ${prev.length} dernier${prev.length > 1 ? 's' : ''} jour${prev.length > 1 ? 's' : ''}) : SpO2 ${arrow(avg(recent, 'spo2'), avg(prev, 'spo2'), false)} • FCR ${arrow(avg(recent, 'rhr'), avg(prev, 'rhr'), true)} • VFC ${arrow(avg(recent, 'hrv'), avg(prev, 'hrv'), false)}`;
    }

    function toggleStageBaseline(v) {
      getCur().stageBaseline = !!v;
      saveDB();
      saveAndCompute();
    }

    let installPromptEvent = null;
    function toggleReminder(on) {
      db.reminder = db.reminder || { time: '08:00' };
      db.reminder.on = !!on;
      saveDB();
      if (on && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(syncReminderStatus).catch(syncReminderStatus);
      } else {
        syncReminderStatus();
      }
    }
    function setReminderTime(t) {
      db.reminder = db.reminder || { on: false };
      db.reminder.time = t || '08:00';
      saveDB();
      syncReminderStatus();
    }
    function syncReminderStatus() {
      const tog = document.getElementById('reminderToggle');
      const tm = document.getElementById('reminderTime');
      const st = document.getElementById('reminderStatus');
      if (!tog || !tm) return;
      const r = db.reminder || {};
      tog.checked = !!r.on;
      tm.value = r.time || '08:00';
      let txt = '';
      if (r.on) {
        if (!('Notification' in window)) {
          txt = 'Notifications non prises en charge par ce navigateur : le rappel ne pourra pas s\'afficher.';
        } else if (Notification.permission === 'granted') {
          txt = `Rappel actif à ${r.time || '08:00'} — l'application installée ou ouverte en arrière-plan vous alertera.`;
        } else if (Notification.permission === 'denied') {
          txt = 'Autorisation de notification refusée : réactivez-la dans les réglages du navigateur.';
        }
      }
      if (st) st.textContent = txt;
    }
    function checkReminder() {
      const r = db.reminder;
      if (!r || !r.on || !('Notification' in window) || Notification.permission !== 'granted') return;
      const now = new Date();
      const parts = (r.time || '08:00').split(':');
      const due = new Date(now);
      due.setHours(parseInt(parts[0], 10) || 8, parseInt(parts[1], 10) || 0, 0, 0);
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (now < due || r.lastNotified === today) return;
      r.lastNotified = today;
      saveDB();
      try {
        const n = new Notification('Passeport Altitude', { body: 'Moment de noter votre relevé du matin — votre série vous attend !', tag: 'daily-reminder' });
        n.onclick = () => { window.focus(); n.close(); };
      } catch (e) {}
    }
    function installApp() {
      if (!installPromptEvent) return;
      installPromptEvent.prompt();
      installPromptEvent.userChoice.then(() => {
        installPromptEvent = null;
        const b = document.getElementById('installBtn');
        if (b) b.style.display = 'none';
      }).catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      installPromptEvent = e;
      const b = document.getElementById('installBtn');
      if (b) b.style.display = 'block';
    });
    window.addEventListener('appinstalled', () => {
      installPromptEvent = null;
      const b = document.getElementById('installBtn');
      if (b) b.style.display = 'none';
      showToast('Application installée !', 'ok');
    });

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
      const mutedColor = isSun ? '#475569' : '#8b9bb4';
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
              data: logs.map(l => l.spo2),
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
              data: logs.map(l => l.rhr),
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
                  document.getElementById('chartTooltip').innerHTML =
                    `<strong>Jour ${l.day} :</strong> SpO2 <strong>${l.spo2}%</strong> • FCR <strong>${l.rhr} bpm</strong> • LnRMSSD <strong>${l.hrv}</strong> • Poids <strong>${l.wt} kg</strong> • MAM <strong>${l.lls}/12</strong> • Charge <strong>${l.srpe} UA</strong>`;
                  return `LnRMSSD : ${l.hrv} ms | Poids : ${l.wt} kg | MAM : ${l.lls}/12`;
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
              position: 'left',
              min: 84,
              max: 100,
              grid: { color: gridColor },
              ticks: { color: accentColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: '700' }, callback: v => v + '%' }
            },
            y1: {
              position: 'right',
              suggestedMin: 38,
              suggestedMax: 75,
              grid: { drawOnChartArea: false },
              ticks: { color: mutedColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' } }
            },
            y2: {
              display: false,
              min: 0,
              suggestedMax: 950
            }
          }
        }
      });
      document.querySelectorAll('.lg-chip').forEach(chip => {
        const cIdx = { 'lg-spo2': 0, 'lg-rhr': 1, 'lg-srpe': 2 }[chip.id];
        if (cIdx !== undefined) chip.classList.toggle('off', !chartVis[cIdx]);
      });
    }

    let lastComputedZones = [];

    function saveAndCompute() {
      const p = getCur();
      FIELDS.forEach(f => {
        const el = document.getElementById(f);
        if (el) p[f] = (el.type === 'number' || el.type === 'range') ? (parseFloat(el.value) || 0) : el.value;
      });
      p.calActive = document.getElementById('calActive').checked;
      saveDB();

      const displayName = p.athleteName || 'Sans nom';
      document.getElementById('currentProfileName').textContent = displayName;
      document.getElementById('currentProfileName').title = displayName;
      document.getElementById('heroAthleteTitle').textContent = displayName;

      const sport = p.sport;
      const refPerf = p.refPerf || 0;
      const weight = p.weight || 70;
      const sleepAlt = p.sleepAlt || 1850;
      const trainAlt = p.trainAlt || 1850;
      const phase = p.phase || 1;

      document.getElementById('sportHeroArt').innerHTML = SPORT_SVGS[sport] || SPORT_SVGS.W;
      document.getElementById('heroBaseConsts').textContent = `Poids ${weight} kg • FC Repos ${p.rhrBase} bpm • LnRMSSD ${p.hrvBase} (log)`;

      document.getElementById('refLabel').textContent = sport === 'W' ? 'PMA Plaine (W)' : 'VMA Plaine (km/h)';
      document.getElementById('sleepAltVal').textContent = `${sleepAlt} m`;
      document.getElementById('trainAltVal').textContent = `${trainAlt} m`;
      markPresets(sleepAlt, trainAlt);
      renderMountainProfile(sleepAlt, trainAlt);

      const isLHTL = (sleepAlt - trainAlt) >= 400;
      document.getElementById('protocolModeTag').innerHTML = isLHTL
        ? `<span class="badge badge-ok">Protocole LHTL</span> Sommeil hypoxique (${sleepAlt} m) & séances basses (${trainAlt} m) : puissance mécanique préservée.`
        : `<span class="badge badge-accent">Protocole LHTH</span> Vie et entraînement en altitude (${trainAlt} m).`;

      const wPerKg = sport === 'W' ? (refPerf / weight) : 0;
      const isHighAero = sport === 'W'
        ? wPerKg >= 5.2
        : refPerf >= (p.sex === 'M' ? 19.5 : 17.0);
      document.getElementById('aeroLevelBadge').textContent = sport === 'W'
        ? `${refPerf} W • ${wPerKg.toFixed(2)} W/kg (${isHighAero ? 'Haut niveau' : 'Standard'})`
        : `${refPerf} km/h • Allure ${formatPace(refPerf)} (${isHighAero ? 'Haut niveau' : 'Standard'})`;

      const baseRate = isHighAero ? 7.2 : 5.8;
      const phaseRecovery = phase === 1 ? 1.0 : (phase === 2 ? 0.82 : 0.68);
      let dropPct = Calc.aerobicLossPct(trainAlt, baseRate, phaseRecovery);

      let calDelta = 0;
      if (p.calActive && trainAlt > 1000) {
        if (p.calSpo2 < 88) calDelta += (88 - p.calSpo2) * 0.6;
        if (p.calHrDrift > 10) calDelta += (p.calHrDrift - 10) * 0.25;
        if (p.calSpo2 >= 92 && p.calHrDrift <= 5) calDelta -= 1.2;
        calDelta = Calc.clampCalDelta(calDelta);
        dropPct = Math.max(0, dropPct + calDelta);
        document.getElementById('calSummary').textContent =
          `Correction J2 appliquée : ${calDelta >= 0 ? '+' : ''}${calDelta.toFixed(1)} % (SpO2 effort ${p.calSpo2}%, dérive +${p.calHrDrift} bpm).`;
      } else {
        document.getElementById('calSummary').textContent = 'Modèle théorique standard actif.';
      }

      const factor = 1 - (dropPct / 100);
      document.getElementById('altDropInfo').textContent = `Perte aérobie calibrée à ${trainAlt} m (Phase ${phase}) : -${dropPct.toFixed(1)} % · estimation`;
      const dropRow = document.getElementById('phaseDropRow');
      if (dropRow) {
        [1, 2, 3].forEach(n => {
          const rec = n === 1 ? 1.0 : (n === 2 ? 0.82 : 0.68);
          const d = Math.max(0, (Math.max(0, trainAlt - 1000) / 1000) * baseRate * rec + (p.calActive && trainAlt > 1000 ? calDelta : 0));
          const cell = dropRow.children[n - 1];
          if (cell) cell.textContent = `Phase ${n} : -${d.toFixed(1)} %`;
        });
      }

      const zones = [
        { code: 'z1', color: '#64748b', name: 'Z1 • Récupération', desc: '< 55% PMA/VMA', min: 0.45, max: 0.55 },
        { code: 'z2', color: '#10b981', name: 'Z2 • Endurance (SV1)', desc: '56–70% PMA/VMA', min: 0.56, max: 0.70 },
        { code: 'z3', color: '#38bdf8', name: 'Z3 • Tempo / Inter-seuils', desc: '71–82% PMA/VMA', min: 0.71, max: 0.82 },
        { code: 'z4', color: '#f59e0b', name: 'Z4 • Seuil (SV2)', desc: '83–92% PMA/VMA', min: 0.83, max: 0.92 },
        { code: 'z5', color: '#ef4444', name: 'Z5 • VO2max', desc: '93–105% PMA/VMA', min: 0.93, max: 1.05 }
      ];

      const unit = sport === 'W' ? 'W' : 'km/h';
      const dec = sport === 'W' ? 0 : 1;
      lastComputedZones = [];

      document.getElementById('zonesList').innerHTML = zones.map(z => {
        const pMin = refPerf * z.min, pMax = refPerf * z.max;
        const aMin = pMin * factor, aMax = pMax * factor;
        const altStr = `${aMin.toFixed(dec)} – ${aMax.toFixed(dec)} ${unit}`;
        const paceStr = sport === 'kmh' ? `${formatPace(aMin)} – ${formatPace(aMax)}` : '';
        lastComputedZones.push({ ...z, altStr, paceStr });
        return `<div class="zone-row ${z.code}">
          <div><div class="zone-name">${z.name}</div><div class="zone-desc">${z.desc}</div></div>
          <div class="zone-vals">
            <div class="zone-alt">${altStr}</div>
            ${paceStr ? `<div class="zone-pace">${paceStr}</div>` : ''}
            <div class="zone-plain">Plaine : ${pMin.toFixed(dec)} – ${pMax.toFixed(dec)} ${unit}</div>
          </div>
        </div>`;
      }).join('');

      const logs = p.logs || [];
      let totalKmh = 0, lastSpo2 = null, rhrDiff = 0, lastHrv = null, weightDiffPct = 0, lastLls = 0;
      const useStageBaseline = !!p.stageBaseline && logs.length >= 3;
      const baseRhrEff = useStageBaseline ? Math.round(logs.slice(0, 3).reduce((s, l) => s + l.rhr, 0) / 3) : (p.rhrBase || 50);
      const baseHrvEff = useStageBaseline ? +(logs.slice(0, 3).reduce((s, l) => s + l.hrv, 0) / 3).toFixed(2) : (p.hrvBase || 4.4);

      if (logs.length > 0) {
        totalKmh = Calc.hypoxicDoseKmh(logs, sleepAlt);
        const avgSpo2 = (logs.reduce((s, l) => s + l.spo2, 0) / logs.length).toFixed(1);
        const totalSrpe = logs.reduce((s, l) => s + l.srpe, 0);
        const last = logs[logs.length - 1];
        lastSpo2 = last.spo2;
        rhrDiff = last.rhr - baseRhrEff;
        lastHrv = last.hrv;
        lastLls = last.lls || 0;
        weightDiffPct = (((last.wt - weight) / weight) * 100);

        document.getElementById('kpiSpo2').textContent = `${avgSpo2} %`;
        document.getElementById('kpiRhr').textContent = (rhrDiff >= 0 ? `+${rhrDiff}` : rhrDiff) + ' bpm';
        document.getElementById('kpiHrv').textContent = lastHrv ? `${lastHrv}` : '--';
        document.getElementById('kpiWeight').textContent = (weightDiffPct >= 0 ? `+${weightDiffPct.toFixed(1)}` : weightDiffPct.toFixed(1)) + '%';
        document.getElementById('kpiLls').textContent = `${lastLls}/12`;
        document.getElementById('kpiTrimp').textContent = totalSrpe;
        document.getElementById('dashEmptyAction').style.display = 'none';
        updateStreakStrip(logs);

      } else {
        ['kpiSpo2', 'kpiRhr', 'kpiHrv', 'kpiWeight', 'kpiLls'].forEach(id => document.getElementById(id).textContent = '--');
        document.getElementById('kpiTrimp').textContent = '0';
        updateStreakStrip([]);
        document.getElementById('dashEmptyAction').style.display = 'block';
      }

      const expectedHbGain = Math.min(6.5, totalKmh * 0.005);
      document.getElementById('kmhBadge').textContent = `${Math.round(totalKmh)} km·h`;
      document.getElementById('kmhGauge').style.width = Math.min(100, Math.round((totalKmh / 1000) * 100)) + '%';
      document.getElementById('kmhSummary').textContent = totalKmh > 0
        ? `Cumul : ${Math.round(totalKmh)} km·h (cible optimale : 600–1000 km·h). Gain estimé en masse d'hémoglobine (Hbmass) : +${expectedHbGain.toFixed(1)} %.`
        : `Enregistrez vos journées dans l'onglet Journal ou simulez un stage pour suivre la dose hypoxique cumulée.`;

      const crpHigh = (p.crp || 0) > 5;
      const effectiveFerritin = crpHigh ? (p.ferritin * 0.7) : p.ferritin;
      const minOp = p.sex === 'M' ? 50 : 40;

      const bioScore = Calc.bloodAptitudeScore({
        sex: p.sex, ferritin: effectiveFerritin, cst: p.cst, hb: p.hb, crpHigh
      });
      const hasLogs = logs.length > 0;
      const dayScore = hasLogs ? Calc.dayAptitudeScore({
        spo2: lastSpo2, rhrDiff, hrv: lastHrv, hrvBase: baseHrvEff,
        lls: lastLls, weightDiffPct
      }) : null;

      function scoreColor(s) { return s >= 75 ? 'var(--ok)' : (s >= 50 ? 'var(--warn)' : 'var(--danger)'); }

      const bioCircle = document.getElementById('bioCircle');
      document.getElementById('bioScore').textContent = `${bioScore}%`;
      bioCircle.style.setProperty('--score-pct', bioScore);
      bioCircle.style.setProperty('--score-color', scoreColor(bioScore));

      const dayCircle = document.getElementById('dayCircle');
      document.getElementById('dayScore').textContent = hasLogs ? `${dayScore}%` : '--';
      dayCircle.style.setProperty('--score-pct', hasLogs ? dayScore : 0);
      dayCircle.style.setProperty('--score-color', hasLogs ? scoreColor(dayScore) : 'var(--muted)');

      document.getElementById('headerScoreVal').textContent = `${bioScore}%`;
      document.getElementById('headerScoreVal').style.color = scoreColor(bioScore);
      const scoreChip = document.getElementById('headerScoreChip');
      if (scoreChip) {
        scoreChip.style.setProperty('--score-pct', bioScore);
        scoreChip.style.setProperty('--score-color', scoreColor(bioScore));
      }

      if (bioScore >= 75) {
        document.getElementById('aptitudeLabel').textContent = 'Aptitude Excellente';
        document.getElementById('aptitudeSub').textContent = 'Profil hématologique optimal pour partir en altitude.';
      } else if (bioScore >= 50) {
        document.getElementById('aptitudeLabel').textContent = 'Aptitude Modérée';
        document.getElementById('aptitudeSub').textContent = 'Vigilance requise sur les réserves martiales avant le départ.';
      } else {
        document.getElementById('aptitudeLabel').textContent = 'Risque Élevé / Carence';
        document.getElementById('aptitudeSub').textContent = 'Correction biologique requise avant toute exposition.';
      }

      const advBox = document.getElementById('altAdviceBox');
      if (bioScore < 45) {
        advBox.style.borderLeftColor = 'var(--danger)';
        advBox.innerHTML = `<strong>Altitude Déconseillée (< 1200 m) :</strong> Indice de départ insuffisant (${bioScore}%). Traiter la carence martiale ou l'inflammation avant toute exposition.`;
      } else if (bioScore < 65) {
        advBox.style.borderLeftColor = 'var(--warn)';
        advBox.innerHTML = `<strong>Hypoxie Modérée Ciblée (1300 m – 1600 m) :</strong> Privilégier la moyenne altitude ou un protocole LHTL doux avec supplémentation en fer dès J-14.`;
      } else if (bioScore < 82) {
        advBox.style.borderLeftColor = 'var(--accent)';
        advBox.innerHTML = `<strong>Altitude Classique Optimale (1600 m – 1950 m) :</strong> Profil adapté pour des sites comme <strong>Font-Romeu (1850 m)</strong> avec 4–5 jours en Z1–Z2 à l'arrivée.`;
      } else {
        advBox.style.borderLeftColor = 'var(--ok)';
        advBox.innerHTML = `<strong>Haute Altitude ou LHTL Poussé (1850 m – 2400 m) :</strong> Réserves optimales (${bioScore}%) permettant d'atteindre 600–1000 km·h (Font-Romeu, Tignes, Sierra Nevada).`;
      }

      const badge = document.getElementById('ferritinBadge');
      const gauge = document.getElementById('ferritinGauge');
      const summary = document.getElementById('ferritinSummary');
      const verdictBox = document.getElementById('bloodVerdictBox');
      gauge.style.width = Math.min(100, Math.round((effectiveFerritin / 120) * 100)) + '%';

      let recs = [];
      if (crpHigh) {
        recs.push({ title: 'Inflammation Détectée (CRP > 5 mg/L)', text: `CRP à ${p.crp} mg/L : la ferritine (${p.ferritin} ng/mL) est faussement élevée par la phase aiguë inflammatoire.` });
      }
      if (effectiveFerritin < 30 || p.cst < 20 || p.stfr > 1.8) {
        badge.className = 'badge badge-danger'; badge.textContent = 'Carence Fer'; gauge.style.background = 'var(--danger)';
        verdictBox.style.borderLeftColor = 'var(--danger)';
        summary.innerHTML = `Ferritine corrigée <strong>${Math.round(effectiveFerritin)} ng/mL</strong> (Rétic. ${p.retic}%, sTfR ${p.stfr} mg/L) : déficit martial fonctionnel. 50–100 mg de fer élémentaire + Vitamine C à jeun (1 jour sur 2) requis avant exposition.`;
        recs.push({ title: 'Urgence Martiale', text: 'Avis médical requis : 50–100 mg de fer élémentaire + Vitamine C à jeun (1 jour sur 2 pour éviter le blocage par l\'hepcidine).' });
      } else if (effectiveFerritin < minOp) {
        badge.className = 'badge badge-warn'; badge.textContent = 'Réserves Limites'; gauge.style.background = 'var(--warn)';
        verdictBox.style.borderLeftColor = 'var(--warn)';
        summary.innerHTML = `Ferritine à <strong>${p.ferritin} ng/mL</strong> (cible ≥ ${minOp} ng/mL), Réticulocytes ${p.retic}%. Démarrer 40–60 mg de bisglycinate de fer le matin à jeun avec vitamine C dès J-14.`;
        recs.push({ title: 'Soutien Pré-Stage', text: '40–60 mg de bisglycinate de fer le matin à jeun avec vitamine C dès J-14 et durant tout le stage.' });
      } else {
        badge.className = 'badge badge-ok'; badge.textContent = 'Optimal'; gauge.style.background = 'var(--ok)';
        verdictBox.style.borderLeftColor = 'var(--ok)';
        summary.innerHTML = `Ferritine <strong>${p.ferritin} ng/mL</strong>, Hb ${p.hb} g/dL, CST ${p.cst}%, Réticulocytes ${p.retic}% : réserves optimales pour l'érythropoïèse en altitude.`;
        recs.push({ title: 'Feu Vert Hématologique', text: 'Maintenir les apports en fer héminique (soutien léger 30–40 mg/j uniquement si exposition > 14 jours au-dessus de 2000 m).' });
      }

      if (lastLls >= 3) {
        recs.unshift({ title: `Alerte Mal Aigu des Montagnes (Lake Louise ${lastLls}/12)`, text: 'Symptômes d\'intolérance hypoxique : suspendre toute intensité, hydrater et surveiller la SpO2 toutes les 6h.' });
      }
      if (weightDiffPct <= -1.5) {
        recs.unshift({ title: `Alerte Perte de Poids (${weightDiffPct.toFixed(1)}%)`, text: 'Contraction plasmatique (déshydratation) ou déficit énergétique (RED-S) : l\'hypoxie augmente le métabolisme de repos de 10–15%. Augmenter l\'hydratation et les glucides.' });
      }
      if ((lastSpo2 !== null && lastSpo2 < 90) || rhrDiff >= 8 || (lastHrv && (baseHrvEff - lastHrv) >= 0.5)) {
        recs.unshift({ title: 'Fatigue Autonome / Acclimatation', text: 'Dérive cardiaque, baisse de LnRMSSD ou SpO2 < 90% : basculer en Z1/repos complet pendant 24 à 48h.' });
      }

      if (dayScore !== null && dayScore < 60) {
        recs.unshift({ title: `Aptitude du Jour limitée (${dayScore}%)`, text: 'Cumul de marqueurs de fatigue : privilégier Z1 ou repos complet aujourd\'hui, et reporter les blocs qualitatifs.' });
      }
      recs.push({ title: `Intensités Cibles (${trainAlt} m)`, text: `Appliquer une réduction calibrée de -${dropPct.toFixed(1)} % sur vos zones en phase ${phase}.` });
      document.getElementById('recommendationsList').innerHTML = recs.map(r => `<div class="rec-item"><h3>${r.title}</h3><p>${r.text}</p></div>`).join('');
    }

    let fieldWakeLock = null;

    async function openFieldMode() {
      const p = getCur();
      document.getElementById('fieldModeTitle').textContent = `Zones • ${p.athleteName || 'Athlète'}`;
      document.getElementById('fieldModeSub').textContent = `Entraînement ${p.trainAlt} m • Phase ${p.phase}`;
      document.getElementById('fieldZonesContainer').innerHTML = lastComputedZones.map(z => `
        <div class="field-zone-big" style="border-left-color:${z.color};">
          <div>
            <div style="font-weight:700; font-size:0.98rem;">${z.name}</div>
            <div style="font-size:0.76rem; color:var(--muted); margin-top:2px;">${z.desc}</div>
          </div>
          <div class="num" style="text-align:right;">
            <div style="font-size:1.22rem; font-weight:800; color:var(--text);">${z.altStr}</div>
            ${z.paceStr ? `<div style="font-size:0.88rem; font-weight:700; color:var(--accent);">${z.paceStr}</div>` : ''}
          </div>
        </div>
      `).join('');
      document.getElementById('fieldModeOverlay').classList.add('open');
      try {
        fieldWakeLock = await navigator.wakeLock?.request('screen');
      } catch (e) { fieldWakeLock = null; }
    }

    function closeFieldMode() {
      document.getElementById('fieldModeOverlay').classList.remove('open');
      try { if (fieldWakeLock) fieldWakeLock.release(); } catch (e) {}
      fieldWakeLock = null;
    }

    function toggleFieldInvert() {
      document.getElementById('fieldModeOverlay').classList.toggle('invert');
    }

    function copyShareUrl() {
      const p = getCur();
      const payload = {
        athleteName: p.athleteName, sex: p.sex, sport: p.sport, refPerf: p.refPerf, weight: p.weight,
        rhrBase: p.rhrBase, hrvBase: p.hrvBase, ferritin: p.ferritin, hb: p.hb, cst: p.cst,
        crp: p.crp, retic: p.retic, stfr: p.stfr, sleepAlt: p.sleepAlt, trainAlt: p.trainAlt, phase: p.phase
      };
      const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
      const url = `${window.location.origin}${window.location.pathname}?p=${encoded}`;
      if (navigator.share) {
        navigator.share({ title: 'Passeport Altitude — ' + (p.athleteName || 'Athlète'), url }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => showToast('Lien du passeport copié !'));
      }
    }

    function exportCSV() {
      const p = getCur();
      const logs = p.logs || [];
      if (logs.length === 0) { showToast('Aucune journée à exporter'); return; }
      const header = 'Athlete;Jour;Altitude_Sommeil_m;SpO2_pct;FC_Repos_bpm;LnRMSSD;Poids_kg;Heures_Hypoxie;Duree_min;RPE;sRPE_UA;Score_Lake_Louise;Sommeil_Lake_Louise_0_3;Dose_hypoxique_kmh\n';
      const rows = logs.map(l =>
        `"${p.athleteName}";${l.day};${l.alt || p.sleepAlt};${l.spo2};${l.rhr};${l.hrv};${l.wt};${l.hypHours};${l.dur};${l.rpe};${l.srpe};${l.lls};${l.llsSleep != null ? l.llsSleep : ''};${(((l.alt || p.sleepAlt) / 1000) * (l.hypHours || 24)).toFixed(1)}`
      ).join('\n');
      const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `suivi-altitude-${(p.athleteName || 'athlete').replace(/\s+/g, '_')}.csv`;
      a.click();
      showToast('Fichier CSV téléchargé');
    }

    function exportBackup() {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `passeport-altitude-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      db.lastBackup = new Date().toISOString();
      saveDB();
      showToast('Sauvegarde JSON téléchargée');
    }

    function updateBackupReminder() {
      const el = document.getElementById('backupReminder');
      if (!el) return;
      const last = db.lastBackup ? new Date(db.lastBackup) : null;
      const days = last ? Math.floor((Date.now() - last.getTime()) / 86400000) : null;
      if (days === null) {
        el.textContent = '⚠ Aucune sauvegarde enregistrée — les données ne vivent que dans ce navigateur.';
        el.style.color = 'var(--warn)';
      } else if (days >= 7) {
        el.textContent = `⚠ Dernière sauvegarde il y a ${days} jours — pensez à en télécharger une.`;
        el.style.color = 'var(--warn)';
      } else {
        el.textContent = `✓ Dernière sauvegarde il y a ${days} jour${days > 1 ? 's' : ''}.`;
        el.style.color = 'var(--ok)';
      }
    }

    function importBackup(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        let imported = null;
        try {
          imported = JSON.parse(e.target.result);
        } catch {
          showToast('Fichier illisible (JSON invalide)', 'warn');
          return;
        }
        if (!imported || !imported.profiles || Object.keys(imported.profiles).length === 0) {
          showToast('Structure inconnue (aucun profil trouvé)', 'warn');
          return;
        }
        if (!confirm('Écraser les données actuelles par cette sauvegarde ?')) return;
        db = imported;
        if (!db.profiles[db.currentId]) db.currentId = Object.keys(db.profiles)[0];
        db.lastBackup = new Date().toISOString();
        saveDB();
        populateFields();
        closeSheets();
        showToast('Sauvegarde restaurée', 'ok');
      };
      reader.readAsText(file);
    }

    function openInfoSheet(title, html) {
      document.getElementById('infoSheetTitle').textContent = title;
      document.getElementById('infoSheetBody').innerHTML = html;
      openSheet('infoSheet');
    }

    const ONBOARD_VERSION = 2;

    function showOnboardStep(n) {
      document.querySelectorAll('.onboard-step').forEach((s, i) => s.classList.toggle('active', i === n));
      document.querySelectorAll('.onboard-dots i').forEach((d, i) => d.classList.toggle('on', i <= n));
    }

    function startOnboarding() {
      document.getElementById('onboardBackdrop').classList.add('open');
      document.getElementById('onboardCard').classList.add('open');
      showOnboardStep(0);
      const inp = document.getElementById('onboardNameInput');
      if (inp && !inp.value) inp.value = getCur().athleteName || '';
    }

    function saveOnboardName() {
      const inp = document.getElementById('onboardNameInput');
      const name = inp ? inp.value.trim() : '';
      if (name) {
        getCur().athleteName = name;
        const formName = document.getElementById('athleteName');
        if (formName) formName.value = name;
        saveDB();
        saveAndCompute();
        showToast(`Bienvenue, ${name} !`, 'ok');
      }
      endOnboarding(true);
      openSheet('profileSheet');
    }

    function endOnboarding(finished) {
      document.getElementById('onboardBackdrop').classList.remove('open');
      document.getElementById('onboardCard').classList.remove('open');
      if (finished) {
        getCur().onboarded = true;
        getCur().onboardVersion = ONBOARD_VERSION;
        saveDB();
      }
    }

    const KPI_INFO = {
      kpiSpo2: ['SpO2 moyenne', "Saturation pulsée en oxygène mesurée au doigt (oxymètre), moyennée sur les jours enregistrés. Repère : ≥ 92 % en altitude est confortable ; < 90 % = vigilance et allègement. Mesure d'estimation, non un diagnostic."],
      kpiRhr: ['FC Repos — dérive', 'Différence entre la FC de repos du dernier jour et votre FC de repos de plaine. Une dérive ≥ +8 bpm signale une fatigue autonome : passer en Z1 ou repos 24–48 h.'],
      kpiHrv: ['LnRMSSD', 'Logarithme du RMSSD (variabilité de la fréquence cardiaque), valeur sans unité — ne pas comparer à un RMSSD en ms. Une baisse ≥ 0,5 vs votre baseline de plaine indique un stress autonomiche.'],
      kpiWeight: ['Poids — variation', 'Variation en % par rapport à votre poids de base. Une perte > 1,5 % évoque une déshydratation (contraction plasmatique) ou un déficit énergétique : boire plus et augmenter les glucides.'],
      kpiLls: ['Lake Louise (2018)', "Somme des 4 symptômes (céphalée, digestif, fatigue, vertige), de 0 à 12 — le sommeil est suivi à part (consensus 2018). ≥ 3 = mal aigu des montagnes : stopper l'intensité, hydrater, surveiller la SpO2. Avis médical si aggravation."],
      kpiTrimp: ['Charge cumulée (sRPE)', "Somme des charges de séance : durée (min) × RPE, en unités arbitraires (UA). Méthode subjective validée de suivi de charge, à interpréter avec votre entraîneur."],
      kpiStreak: ['Série de jours de suivi', "Où vous en êtes dans votre série : nombre de jours consécutifs avec un relevé, calculé sur les numéros de journée saisis (J1, J2, …). Un seul jour sans relevé remet la série à zéro — le bloc passe alors en « Série à reprendre » et indique le jour de reprise. La régularité quotidienne est le meilleur levier d'acclimatation : notez votre journée chaque matin, même brièvement."]
    };

    function initUx() {
      const p = getCur();

      document.querySelectorAll('.stepper button[data-step]').forEach(btn => {
        const parts = btn.dataset.step.split('|');
        const sid = parts[0], delta = parseFloat(parts[1]), mn = parseFloat(parts[2]), mx = parseFloat(parts[3]);
        let iv = null;
        const stepOnce = () => {
          stepInput(sid, delta, mn, mx);
          if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) {} }
        };
        const stop = () => { if (iv) { clearInterval(iv); iv = null; } };
        btn.addEventListener('pointerdown', e => {
          e.preventDefault();
          stepOnce();
          stop();
          iv = setInterval(stepOnce, 120);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
      });

      const cards = Array.from(document.querySelectorAll('#swipeArea .card'));
      const collapsed = Array.isArray(p.uiCollapsed) ? p.uiCollapsed : [];
      cards.forEach((card, i) => {
        const h2 = card.querySelector('h2');
        if (!h2 || h2.querySelector('.card-chev')) return;
        const chev = document.createElement('button');
        chev.type = 'button';
        chev.className = 'card-chev';
        chev.setAttribute('aria-label', 'Replier ou déplier cette carte');
        chev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="m6 9 6 6 6-6"/></svg>';
        chev.addEventListener('click', e => {
          e.stopPropagation();
          const cur = getCur();
          if (!Array.isArray(cur.uiCollapsed)) cur.uiCollapsed = [];
          cur.uiCollapsed[i] = card.classList.toggle('is-collapsed');
          saveDB();
        });
        h2.appendChild(chev);
        if (collapsed[i]) card.classList.add('is-collapsed');
      });

      document.querySelectorAll('.kpi-box').forEach(box => {
        const val = box.querySelector('.kpi-val');
        const info = val && KPI_INFO[val.id];
        if (!info) return;
        box.setAttribute('role', 'button');
        box.setAttribute('tabindex', '0');
        box.setAttribute('aria-label', 'Explication : ' + info[0]);
        const open = () => openInfoSheet(info[0], info[1]);
        box.addEventListener('click', open);
        box.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
      });

      const zonesList = document.getElementById('zonesList');
      zonesList.addEventListener('click', e => {
        const row = e.target.closest('.zone-row');
        if (!row) return;
        const z = lastComputedZones[Array.from(zonesList.children).indexOf(row)];
        if (!z) return;
        row.style.background = 'var(--accent-soft)';
        setTimeout(() => { row.style.background = ''; }, 300);
        openInfoSheet(z.name, `${z.desc}<br><br>Plage en altitude : <strong>${z.altStr}</strong>${z.paceStr ? ' — allure ' + z.paceStr : ''}<br><br>Répère d'entraînement indicatif, ajusté par le modèle de perte aérobie (estimation). Ce n'est pas une prescription : validez vos intensités avec votre entraîneur.`);
      });

      document.querySelectorAll('.lg-chip').forEach(chip => {
        const cIdx = { 'lg-spo2': 0, 'lg-rhr': 1, 'lg-srpe': 2 }[chip.id];
        if (cIdx === undefined) return;
        chip.addEventListener('click', () => {
          chartVis[cIdx] = !chartVis[cIdx];
          chip.classList.toggle('off', !chartVis[cIdx]);
          chip.setAttribute('aria-pressed', String(chartVis[cIdx]));
          if (acclimChartInstance) {
            acclimChartInstance.setDatasetVisibility(cIdx, chartVis[cIdx]);
            acclimChartInstance.update();
          }
        });
      });

      document.querySelectorAll('.bottom-sheet').forEach(sheet => {
        let startY = null;
        sheet.addEventListener('touchstart', e => { startY = e.touches[0].clientY; }, { passive: true });
        sheet.addEventListener('touchend', e => {
          if (startY === null) return;
          if (e.changedTouches[0].clientY - startY > 70 && sheet.scrollTop < 10) closeSheets();
          startY = null;
        }, { passive: true });
      });

      document.addEventListener('keydown', e => {
        const openSheetEl = document.querySelector('.bottom-sheet.open');
        if (e.key === 'Escape') {
          if (openSheetEl) { closeSheets(); return; }
          if (document.getElementById('fieldModeOverlay').classList.contains('open')) { closeFieldMode(); return; }
          const menu = document.getElementById('headerMenu');
          if (menu && menu.classList.contains('open')) { menu.classList.remove('open'); return; }
          return;
        }
        if (e.key === 'Tab' && openSheetEl) {
          const focusables = openSheetEl.querySelectorAll('button, input, select, a[href], [tabindex]:not([tabindex="-1"])');
          if (!focusables.length) return;
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          return;
        }
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
        if (openSheetEl || document.getElementById('fieldModeOverlay').classList.contains('open')) return;
        if (e.key === 'ArrowRight' && currentTabIndex < TAB_IDS.length - 1) switchTabByIndex(currentTabIndex + 1);
        else if (e.key === 'ArrowLeft' && currentTabIndex > 0) switchTabByIndex(currentTabIndex - 1);
      });

      const offlineBar = document.getElementById('offlineBar');
      const syncOnline = () => offlineBar.classList.toggle('show', !navigator.onLine);
      window.addEventListener('online', syncOnline);
      window.addEventListener('offline', syncOnline);
      syncOnline();

      window.addEventListener('scroll', () => {
        document.getElementById('toTop').classList.toggle('show', window.scrollY > 400);
      }, { passive: true });

      const moreBtn = document.getElementById('moreBtn');
      const headerMenu = document.getElementById('headerMenu');
      if (moreBtn && headerMenu) {
        moreBtn.addEventListener('click', e => {
          e.stopPropagation();
          const opened = headerMenu.classList.toggle('open');
          moreBtn.setAttribute('aria-expanded', String(opened));
        });
        document.addEventListener('click', e => {
          if (!headerMenu.contains(e.target)) headerMenu.classList.remove('open');
        });
      }

      document.getElementById('logDay').addEventListener('input', updateMorningHints);
      const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
      const ib = document.getElementById('installBtn');
      if (ib && !standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) {
        ib.style.display = 'block';
        ib.textContent = 'Sur iPhone : menu Partager → « Sur l\'écran d\'accueil » pour installer';
        ib.onclick = () => showToast('Partager → Sur l\'écran d\'accueil', 'info');
      }
      syncReminderStatus();
      setInterval(checkReminder, 30000);
      setTimeout(checkReminder, 5000);

      if (p.onboardVersion !== ONBOARD_VERSION) setTimeout(startOnboarding, 600);
    }

    window.addEventListener('DOMContentLoaded', () => {
      document.body.classList.add('booting');
      loadDB();
      initUx();
      requestAnimationFrame(() => setTimeout(() => document.body.classList.remove('booting'), 400));
    });
    if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js'); }
  