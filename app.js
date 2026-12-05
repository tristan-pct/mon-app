    const STORE_KEY = 'alt_passport_db_v10';
    const APP_VERSION = 'v69';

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
      { id: 'c2', icon: 'pill', text: 'J-14 : Démarrage supplémentation martiale + Vitamine C si besoin' },
      { id: 'c3', icon: 'stopwatch', text: 'J-2 : Validation aptitude & recalibrage des zones sur montre GPS' },
      { id: 'c4', icon: 'glass-full', text: 'J-1 : Hyperhydratation bicarbonatée/sodée (+750 mL) avant montée' },
      { id: 'c5', icon: 'gauge', text: 'J+2 : Réalisation du test terrain Z2 (10 min) pour individualiser les zones' }
    ];
    const RPE_DESC = [
      '', '1 — Très facile', '2 — Facile', '3 — Modéré léger', '4 — Modéré',
      '5 — Soutenu', '6 — Difficile', '7 — Très difficile', '8 — Intense', '9 — Quasi-max', '10 — Maximal'
    ];

    const SPORT_HEROES = {
      W: 'assets/heroes/cycling.png',
      kmh: 'assets/heroes/running.png'
    };

    const AVATARS = {
      sommet: { label: 'Sommet', svg: '<path d="M256.22 18.375c-132.32 0-239.783 107.43-239.783 239.75S123.9 497.905 256.22 497.905 496 390.446 496 258.126 388.54 18.375 256.22 18.375zm0 17.875c102.773 0 189.092 69.664 214.374 164.406l-79.313-81.47-6.967-7.155-6.688 7.47-77.22 86.438c-11.493-10.268-22.98-20.284-34.467-30.063l-6.563-5.625-6.125 6.156c-18.41 18.527-36.937 37.61-55.438 57.094l-76.437-83.375-6.875-7.5-6.875 7.5-71.188 77.313C51.364 119.34 143.983 36.25 256.22 36.25zm102.25 147.28l-3.845 35.376 21.563-32 10.75 16.688 9.968-8.47 27.188 26.814L417 187.344l19.5 5.062 39.188 40.25.843-.812c1.016 8.618 1.564 17.388 1.564 26.28 0 37.033-9.06 71.917-25.063 102.595-46.25-53.48-92.512-100.116-138.75-142.283l11-12.312 33.19-22.594zM138.31 206.28l26.438 18.782 20.22 22.032c-39.47 42.024-78.63 85.836-115.94 130.344-21.98-34.443-34.718-75.38-34.718-119.313v-.78l16.25-17.658 37.25-20.187-17.187 54.063 41.813-51.22 27.312 32.72-1.438-48.782zm141.375 61.657l53.157 60.938-7.688-54.563L386.312 315c18.918 19.863 37.83 40.733 56.75 62.78l.188-.186C403.853 439.216 334.868 480.03 256.22 480.03c-71.76 0-135.483-33.992-176.033-86.75 19.135-22.91 38.775-45.645 58.72-68.06l56.155-33.814-29.312 76.75 61.53-73.375 6.25 32.19 19.532-36.783 47.844 69.5-21.22-91.75z"/>' },
      cycliste: { label: 'Cycliste', svg: '<path d="M326.7 60.61c-3.4 0-6.9.76-10.7 2.4-7.4 3.25-15 9.88-20.3 19.2-5.2 9.33-6.9 19.29-5.8 27.39 1.1 8 4.7 13.8 10.3 17 5.5 3.1 12.4 3.2 19.8-.1 7.5-3.2 15.1-9.9 20.3-19.2 5.3-9.31 7-19.28 5.9-27.33-1.1-8.08-4.8-13.81-10.3-16.95-2.8-1.56-5.9-2.38-9.2-2.4zM271.6 102c-31 17.2-67.1 32.6-117.2 43.6-13.8 3-22.3 35-11.9 46.4h-14.9v18H157c4.3 5.6 8.6 11.2 12.6 17l-26.1 52.2c-9.8-3.7-20.4-5.8-31.5-5.8-49.05 0-89 40-89 89s39.95 89 89 89c46 0 84-35.2 88.5-80h15.8c-1.7-6.1-1.5-12.3 0-18h-15.8c-2.8-27.7-18.4-51.8-40.8-66.1l21.6-43.2c6.1 9.5 11.8 19.2 16.9 29-4.2 4.4-8.9 8.8-14.3 13.3 5.8 8.6 11.6 17 20.8 22.5 2.2-2 4.4-4.2 6.7-6.5 4.9 12.8 8.7 25.7 11.2 39 6.1-7.3 15.2-12 25.4-12 9.3 0 17.8 4 23.8 10.3l80-91.5c1.8 12.2 4.4 23.8 7.5 35.1-28.6 14.8-48.3 44.8-48.3 79.1 0 49 40 89 89 89s89-40 89-89-40-89-89-89c-8.2 0-16.2 1.1-23.8 3.3-4-14.9-6.9-30.2-8.3-46.8 4.7-5.7 8.4-12.9 10.6-20.4l.1-.2c8.3 1.2 19 6.4 21.1 13.6l17.4-4.4c-10.4-26-38.7-31-62.1-26.1-32.4-6.6-56.2-14.4-59.1-48-1.5-.6-3.1-1.3-4.6-2.2-11-6.2-17.5-17.7-19.2-30.2-.5-3.3-.6-6.6-.5-10zm-1.3 61.8c25.3 46.3 54.8 48.2 84.7 51.8-2.4 3.2-5.3 6.4-8.3 9.8h-75.9c2.6-4.5 4.3-8 4.8-10 1.1-5.2-10.6-13.4-24.2-21.6-11.7 5.4-26.4 9.9-42.4 11.7 8.9 5.7 17.1 12.3 24.6 19.9h-14.9c-3.1-6.5-6.4-13.1-9.7-19.9-2.5-5.1-5-10.3-7.5-15.7 19.8-2.7 47-8.2 68.8-26zm-11 79.6h72.9l-76.1 86.9c-3.1-22-9-41.2-16.7-60 7.3-9.2 14.1-18.6 19.9-26.9zm-147.3 48c8.2 0 16.1 1.4 23.4 4l-37.96 76H182.4c-4.4 35-34.2 62-70.4 62-39.32 0-71-31.7-71-71s31.68-71 71-71zm288 0c39.3 0 71 31.7 71 71s-31.7 71-71 71-71-31.7-71-71c0-26.4 14.3-49.4 35.6-61.6 7.3 21.6 16.6 42.7 27.2 65.4l16.4-7.6c-10.7-23-19.9-43.7-26.8-64.7 5.9-1.6 12.1-2.5 18.6-2.5zm-248.4 12c16.6 11.2 28.2 29.2 30.8 50h-55.8zm96.4 44c-8.4 0-15 6.6-15 15s6.6 15 15 15 15-6.6 15-15-6.6-15-15-15z"/>' },
      coureur: { label: 'Coureur', svg: '<path d="M372.97 24.938c-8.67.168-17.816 3.644-26.69 10.28-12.618 9.44-24.074 25.203-30.5 44.844-6.424 19.642-6.48 39.12-1.874 54.157 4.608 15.036 13.375 25.225 24.97 29 11.593 3.772 24.724.72 37.343-8.72 12.618-9.44 24.074-25.234 30.5-44.875 6.424-19.642 6.512-39.12 1.905-54.156-4.607-15.038-13.404-25.196-25-28.97-2.9-.944-5.88-1.465-8.938-1.563-.573-.018-1.14-.01-1.718 0zm-155.69 69.78c-21.696.024-43.394 2.203-65.093 7.094-24.91 29.824-43.848 60.255-52.875 98.47l37.376 17.812c8.273-30.735 21.485-53.817 43.375-77 22.706-7.844 45.418-6.237 68.125 1.5-74.24 65.137-51.17 120.676-80.344 226.47-42.653 17.867-85.098 20.53-123.25-.002L23 415.625c59.418 27.09 125.736 29.818 190.844 0 20.368-43.443 27.214-88.603 25-132.906C295.31 354.663 323.11 398.2 338.78 498.56h57.94c-3.12-14.706-6.21-28.394-9.345-41.218-22.522-92.133-47.263-139.63-100.22-198.406 9.695-36.13 22.143-59.665 52.44-74.282 11.167 19.767 29.982 36.682 51.092 48.906l97.375 1.563.47-41.03L402 191.968c-8.05-5.556-14.925-11.73-20.75-18.314-14.886 9.08-32.024 12.563-48.156 7.313-18.422-5.997-31.143-21.962-37.063-41.282-3.482-11.37-4.742-24.05-3.686-37.25-25.017-4.884-50.047-7.746-75.063-7.72z"/>' },
      nageur: { label: 'Nageur', svg: '<path d="M40 24v464h80v-32H80v-16h40v-48H80v-16h40v-48H80v-16h40v-48H80v-16h40v-48H80v-16h40v-48H80v-16h40V72H80V56h40V24H40zm152 8c-15.503 0-31.65 8.898-45.133 17.184A256.9 256.9 0 0 0 136 56.268V75.96c3.741-2.82 10.696-7.891 19.244-13.145C167.8 55.102 183.652 48 192 48c8.348 0 16.977 6.256 27.014 14.256C229.05 70.256 240.497 80 256 80c15.503 0 26.95-9.744 36.986-17.744C303.023 54.256 311.652 48 320 48c8.348 0 16.977 6.256 27.014 14.256C357.05 70.256 368.497 80 384 80c15.503 0 26.95-9.744 36.986-17.744C431.023 54.256 439.652 48 448 48c8.348 0 24.201 7.102 36.756 14.816A243.821 243.821 0 0 1 496 70.186V50.992c-.95-.603-1.88-1.202-2.867-1.808C479.65 40.898 463.503 32 448 32c-15.503 0-26.95 9.744-36.986 17.744C400.977 57.744 392.348 64 384 64c-8.348 0-16.977-6.256-27.014-14.256C346.95 41.744 335.503 32 320 32c-15.503 0-26.95 9.744-36.986 17.744C272.977 57.744 264.348 64 256 64c-8.348 0-16.977-6.256-27.014-14.256C218.95 41.744 207.503 32 192 32zm0 48c-15.503 0-31.65 8.898-45.133 17.184A256.9 256.9 0 0 0 136 104.268v19.693c3.741-2.82 10.696-7.891 19.244-13.145C167.8 103.102 183.652 96 192 96c8.348 0 16.977 6.256 27.014 14.256C229.05 118.256 240.497 128 256 128c15.503 0 26.95-9.744 36.986-17.744C303.023 102.256 311.652 96 320 96c8.348 0 16.977 6.256 27.014 14.256C357.05 118.256 368.497 128 384 128c15.503 0 26.95-9.744 36.986-17.744C431.023 102.256 439.652 96 448 96c8.348 0 24.201 7.102 36.756 14.816a243.821 243.821 0 0 1 11.244 7.37V98.992c-.95-.603-1.88-1.202-2.867-1.808C479.65 88.898 463.503 80 448 80c-15.503 0-26.95 9.744-36.986 17.744C400.977 105.744 392.348 112 384 112c-8.348 0-16.977-6.256-27.014-14.256C346.95 89.744 335.503 80 320 80c-15.503 0-26.95 9.744-36.986 17.744C272.977 105.744 264.348 112 256 112c-8.348 0-16.977-6.256-27.014-14.256C218.95 89.744 207.503 80 192 80z"/>' },
      coeur: { label: 'Coeur', svg: '<path d="M366.688 30.027c-1.01-.01-2.022-.01-3.034.004h.002c-41.495.563-83.634 22.155-110.844 69.282-41.912-117.77-236.49-76.29-232 64.5.64 20.068 5.132 38.987 12.454 56.917h76.45l21.22-74.126 26.375 90.134 18.46-64.312 17.238 48.303H328.1l21.222-74.126 26.375 90.13 18.46-64.308 17.238 48.303h72.517c7.097-18.183 10.927-37.136 10.307-56.917-2.61-83.04-63.874-133.082-127.533-133.786zM131.125 211.34l-7.842 27.39h-81.58c54.51 103.006 197.737 172.59 216.172 241.395 16.782-62.62 165.07-139.482 217.855-241.396h-77.023l-2.69-7.542-20.154 70.208-26.353-90.054-7.84 27.387H180.32l-2.69-7.54-20.15 70.206-26.355-90.056z"/>' },
      flocon: { label: 'Flocon', svg: '<path d="M308.375 15.094L242.937 36.53l-14.156 67.376 38.814 34.78c-12.68-1.094-25.17-.08-37.063 2.783l12.157 37.093c-6.177 1.23-12.12 3.2-17.75 5.843l-12.156-37.094c-11.5 4.83-22.173 11.465-31.56 19.657L191.937 116l-51.25-45.938L75.25 91.47l-14.156 67.374 51.25 45.937 49.594-16.218c-6.804 9.87-12.145 20.955-15.688 32.97l38.25 8.062c-.99 2.92-1.85 5.905-2.5 9-.652 3.102-1.105 6.2-1.375 9.28l-38.25-8.06c-1.646 12.762-1.132 25.392 1.28 37.467L104.5 242.157l-65.438 21.438-14.156 67.344 51.25 45.968 65.438-21.406 10.844-51.656c5.296 11.288 12.385 21.69 20.968 30.75L199.47 305.5c4.08 4.677 8.726 8.89 13.874 12.5l-26.03 29.063c9.615 7.326 20.49 13.246 32.374 17.343l-49.657 16.25-14.155 67.375 51.25 45.97 65.438-21.438 14.156-67.343-38.845-34.845c12.66 1.094 25.125.073 37-2.78L272.75 330.56c6.182-1.218 12.147-3.18 17.78-5.812l12.126 37.03c11.548-4.842 22.237-11.517 31.656-19.75l-10.75 51.064 51.282 45.937 65.406-21.405 14.156-67.375-51.25-45.938-49.72 16.282c6.843-9.905 12.23-21.002 15.783-33.063l-38.126-8.03c.99-2.92 1.85-5.938 2.5-9.03.65-3.1 1.074-6.175 1.344-9.25l38.125 8.03c1.64-12.78 1.107-25.415-1.313-37.5l39.28 35.188L476.44 245.5l14.187-67.344-51.28-45.97-65.408 21.408-10.875 51.687c-5.302-11.317-12.418-21.733-21.03-30.81l-26 29.03c-4.098-4.682-8.77-8.892-13.938-12.5l26.03-29.03c-9.6-7.307-20.46-13.188-32.312-17.282l49.657-16.25 14.155-67.375-51.25-45.97zm-64 189.375l49.906 13.374 13.376 49.906-36.53 36.53-49.907-13.374L207.843 241l36.53-36.53z"/>' },
      boussole: { label: 'Boussole', svg: '<path d="M203.97 23l-18.032 4.844 11.656 43.468c-25.837 8.076-50.32 21.653-71.594 40.75L94.53 80.594l-13.218 13.22 31.376 31.374c-19.467 21.125-33.414 45.53-41.813 71.343l-42.313-11.343-4.843 18.063 42.25 11.313c-6.057 27.3-6.157 55.656-.345 83L23.72 308.78l4.843 18.064 41.812-11.22c6.693 21.225 17.114 41.525 31.25 59.876l-29.97 52.688-16.81 29.593 29.56-16.842 52.657-29.97c18.41 14.216 38.784 24.69 60.094 31.407l-11.22 41.844 18.033 4.81 11.218-41.905c27.345 5.808 55.698 5.686 83-.375l11.312 42.28 18.063-4.81-11.344-42.376c25.812-8.4 50.217-22.315 71.342-41.78l31.375 31.373 13.22-13.218-31.47-31.47c19.09-21.266 32.643-45.738 40.72-71.563l43.53 11.657 4.813-18.063-43.625-11.686c5.68-27.044 5.576-55.06-.344-82.063l43.97-11.78-4.813-18.063L440.908 197c-6.73-20.866-17.08-40.79-31.032-58.844l29.97-52.656 16.842-29.563-29.593 16.844-52.656 29.97c-17.998-13.875-37.874-24.198-58.657-30.906l11.783-44L309.5 23l-11.78 43.97c-27-5.925-55.02-6.05-82.064-.376L203.97 23zm201.56 85L297.25 298.313l-.75.437-40.844-40.875-148.72 148.72-2.186 1.25 109.125-191.75 41.78 41.78L405.532 108zm-149.686 10.594c21.858 0 43.717 5.166 63.594 15.47l-116.625 66.342-2.22 1.28-1.28 2.22-66.25 116.406c-26.942-52.04-18.616-117.603 25.03-161.25 26.99-26.988 62.38-40.468 97.75-40.468zm122.72 74.594c26.994 52.054 18.67 117.672-25.002 161.343-43.66 43.662-109.263 52.005-161.312 25.033l116.438-66.282 2.25-1.25 1.25-2.25 66.375-116.592z"/>' },
      nuit: { label: 'Nuit', svg: '<path d="M128 55a73 73 0 0 0-38.64 11.113A64 64 0 0 1 105.5 64a64 64 0 0 1 64 64 64 64 0 0 1-64 64 64 64 0 0 1-16.09-2.137A73 73 0 0 0 128 201a73 73 0 0 0 73-73 73 73 0 0 0-73-73z"/>' }
    };

    function avatarKey(p) { return (p && p.avatar && AVATARS[p.avatar]) ? p.avatar : 'sommet'; }
    function avatarSvg(name) {
      return `<svg viewBox="0 0 512 512" fill="currentColor" style="width:100%;height:100%;">${AVATARS[name].svg}</svg>`;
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

    /* Icônes de titres de cartes : tuile arrondie en dégradé + glyph blanc — style premium uniforme. */
    const CICON_DEFS = {
      'person-check':  { c1: '#7dd3fc', c2: '#0369a1', g: '<circle cx="9.6" cy="7.6" r="3.4" fill="#fff"/><path d="M3.4 19.6c.6-3.4 3.2-5.4 6.2-5.4 1.4 0 2.7.4 3.8 1.1l-3.2 4.3H3.4Z" fill="#fff"/><circle cx="17.6" cy="16.4" r="4.4" fill="#10b981" stroke="#fff" stroke-width="1.4"/><path d="m15.7 16.5 1.3 1.3 2.5-2.7" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
      'sliders-c':     { c1: '#38bdf8', c2: '#0c4a6e', g: '<line x1="4" y1="8" x2="20" y2="8" stroke="#fff" stroke-width="2" stroke-linecap="round"/><line x1="4" y1="16" x2="20" y2="16" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="14.6" cy="8" r="2.7" fill="#f59e0b" stroke="#fff" stroke-width="1.2"/><circle cx="9.2" cy="16" r="2.7" fill="#10b981" stroke="#fff" stroke-width="1.2"/>' },
      'mountain-c':    { c1: '#7dd3fc', c2: '#0c4a6e', g: '<circle cx="18.6" cy="5.6" r="2.2" fill="#fbbf24"/><path d="M3 19 9.2 7.4l3.8 6.8 2-3.2L21 19Z" fill="#fff"/><path d="m9.2 7.4 1.9 3.4-1.2 1-1.1-1.2-1 1.1-.9-1Z" fill="#0c4a6e" opacity=".55"/>' },
      'drop-blood':    { c1: '#fda4af', c2: '#9f1239', g: '<path d="M10.4 3.6c3 3.9 5.4 7.2 5.4 10a5.4 5.4 0 1 1-10.8 0c0-2.8 2.4-6.1 5.4-10Z" fill="#fff"/><ellipse cx="8.6" cy="9.4" rx="1.8" ry="1.1" fill="#9f1239" opacity=".4"/><circle cx="17.8" cy="17.8" r="3" fill="#38bdf8" stroke="#fff" stroke-width="1.2"/><circle cx="19.8" cy="13.6" r="1.5" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>' },
      'gauge-c':       { c1: '#7dd3fc', c2: '#1e3a8a', g: '<path d="M4.6 16.6a7.8 7.8 0 1 1 14.8 0" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/><line x1="12" y1="16.6" x2="16.2" y2="10.8" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.8" fill="#fbbf24" stroke="#fff" stroke-width="1"/>' },
      'pen-c':         { c1: '#a5b4fc', c2: '#4338ca', g: '<path d="M14.2 4.8l5 5L8.8 20.2l-5.4 1.5 1.5-5.4Z" fill="#fff"/><path d="m12.4 6.6 5 5" stroke="#4338ca" stroke-width="1.3"/><path d="M4 22h16" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>' },
      'check-emerald': { c1: '#6ee7b7', c2: '#047857', g: '<path d="m7 12.6 3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' },
      'check-sky':     { c1: '#7dd3fc', c2: '#0369a1', g: '<path d="m7 12.6 3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' },
      'bars-c':        { c1: '#34d399', c2: '#065f46', g: '<rect x="4.6" y="12.4" width="3.6" height="7" rx="1.2" fill="#fff"/><rect x="10.2" y="8.4" width="3.6" height="11" rx="1.2" fill="#fff" opacity=".85"/><rect x="15.8" y="4.6" width="3.6" height="14.8" rx="1.2" fill="#fbbf24"/>' },
      'heart-red':     { c1: '#fda4af', c2: '#9f1239', g: '<path d="M12 20.2C7.6 17.4 3.6 14 3.6 9.8a4.4 4.4 0 0 1 8.4-1.8 4.4 4.4 0 0 1 8.4 1.8c0 4.2-4 7.6-8.4 10.4Z" fill="#fff"/><path d="M6.4 11.4h2.6l1.2-2.2 1.8 4.4 1.3-2.2h3.3" fill="none" stroke="#e11d48" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' },
      'zap-amber':     { c1: '#fcd34d', c2: '#b45309', g: '<polygon points="13,3.4 4.6,13.6 11.4,13.6 10.8,20.6 19.4,10.4 12.6,10.4" fill="#fff"/>' },
      'trophy-gold':   { c1: '#fde68a', c2: '#b45309', g: '<path d="M7.4 3.6h9.2v5.4a4.6 4.6 0 0 1-9.2 0Z" fill="#fff"/><path d="M7.4 5H4.8a.8.8 0 0 0-.8.8c0 2.3 1.5 3.7 3.4 4M16.6 5h2.6a.8.8 0 0 1 .8.8c0 2.3-1.5 3.7-3.4 4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M10.6 13.4h2.8l.4 2.8h-3.6Z" fill="#fff" opacity=".9"/><rect x="7" y="16.4" width="10" height="3" rx="1.1" fill="#fff"/>' },
      'pulse-indigo':  { c1: '#a5b4fc', c2: '#3730a3', g: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M6 12h2.6l1.5-3 2.4 6 1.5-3H18" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
      'watch-c':       { c1: '#7dd3fc', c2: '#0369a1', g: '<rect x="7.4" y="2.6" width="9.2" height="3" rx="1.4" fill="#fff" opacity=".8"/><rect x="7.4" y="18.4" width="9.2" height="3" rx="1.4" fill="#fff" opacity=".8"/><rect x="4.8" y="5" width="14.4" height="14" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M7.6 12.2h2l1.1-2.2 1.7 4.4 1.2-2.2h2.8" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
      'compare-c':     { c1: '#94a3b8', c2: '#334155', g: '<rect x="3.4" y="11.4" width="4.6" height="8.4" rx="1.4" fill="#fff" opacity=".75"/><rect x="9.7" y="5.6" width="4.6" height="14.2" rx="1.4" fill="#fff"/><path d="M19.4 19.6V7.4m0 0-2.4 2.4M19.4 7.4l2.4 2.4" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
      'cal-c':         { c1: '#7dd3fc', c2: '#0369a1', g: '<rect x="3.4" y="4.8" width="17.2" height="15.6" rx="2.8" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M3.4 9.4h17.2" stroke="#fff" stroke-width="1.8"/><rect x="7" y="2.6" width="2.2" height="3.8" rx="1.1" fill="#fff"/><rect x="14.8" y="2.6" width="2.2" height="3.8" rx="1.1" fill="#fff"/><rect x="6.6" y="12" width="2.6" height="2.4" rx=".7" fill="#fff"/><rect x="10.7" y="12" width="2.6" height="2.4" rx=".7" fill="#fbbf24"/><rect x="14.8" y="12" width="2.6" height="2.4" rx=".7" fill="#fff" opacity=".55"/><rect x="6.6" y="15.8" width="2.6" height="2.4" rx=".7" fill="#34d399"/><rect x="10.7" y="15.8" width="2.6" height="2.4" rx=".7" fill="#fff" opacity=".55"/>' },
      'trend-up':      { c1: '#6ee7b7', c2: '#047857', g: '<path d="M3.6 17.4 9 12l3.4 3.4 7-7.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.6 8h4.8v4.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' },
      'users':         { c1: '#a5b4fc', c2: '#4338ca', g: '<circle cx="9" cy="8" r="3.2" fill="#fff"/><path d="M3.2 19c.6-3.2 3-5 5.8-5s5.2 1.8 5.8 5Z" fill="#fff"/><circle cx="17" cy="9" r="2.5" fill="#fff" opacity=".75"/><path d="M15.4 13.8c2.4.2 4.3 1.8 4.8 4.4h-4" fill="#fff" opacity=".75"/>' }
    };
    const CICONS = {};
    Object.entries(CICON_DEFS).forEach(([k, v]) => {
      const gid = 'cic-' + k.replace(/[^a-z0-9]/gi, '');
      CICONS[k] = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">'
        + '<stop offset="0%" stop-color="' + v.c1 + '"/><stop offset="100%" stop-color="' + v.c2 + '"/></linearGradient></defs>'
        + '<rect x="1.4" y="1.4" width="21.2" height="21.2" rx="6.6" fill="url(#' + gid + ')"/>'
        + '<rect x="1.4" y="1.4" width="21.2" height="10.6" rx="6.6" fill="#ffffff" opacity="0.15"/>'
        + v.g;
    });

    /* Icônes de navigation premium : tuile en dégradé aux couleurs de l'onglet + glyph blanc. */
    const NAVICONS = {
      'profil':    { c1: '#7dd3fc', c2: '#0369a1', glyph: '<circle cx="12" cy="8" r="3.6" fill="#fff"/><path d="M5 20c.8-3.8 3.7-6 7-6s6.2 2.2 7 6Z" fill="#fff"/>' },
      'prestage':  { c1: '#a5b4fc', c2: '#4338ca', glyph: '<path d="M3 19 9.5 7l4 7 2.2-3.4L21 19Z" fill="#fff"/><circle cx="18.6" cy="5.4" r="2" fill="#fde68a"/>' },
      'journal':   { c1: '#6ee7b7', c2: '#047857', glyph: '<rect x="5" y="3.6" width="14" height="16.8" rx="2.6" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M8.6 8.4h6.8M8.6 12h6.8M8.6 15.6h4" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>' },
      'dashboard': { c1: '#fda4af', c2: '#9f1239', glyph: '<path d="M12 20.4C7.4 17.6 3.4 14.2 3.4 10a4.6 4.6 0 0 1 8.6-2.3A4.6 4.6 0 0 1 20.6 10c0 4.2-4 7.6-8.6 10.4Z" fill="#fff"/><path d="M7 12h2.4l1.2-2.2 1.8 4.4 1.3-2.2H17" fill="none" stroke="#e11d48" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' },
      'nutrition': { c1: '#fcd34d', c2: '#b45309', glyph: '<path d="M6.2 3.5v6a2.4 2.4 0 0 0 4.8 0v-6M8.6 3.5V20" stroke="#fff" stroke-width="1.9" stroke-linecap="round" fill="none"/><path d="M17.4 20.5v-8.2c-1.9.3-3.2 1.7-3.2 3.9v4.3a4 4 0 0 0 8 0V3.5h-4.8Z" fill="#fff"/>' },
      'reglages':  { c1: '#c4b5fd', c2: '#6d28d9', glyph: '<circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" stroke-width="1.9"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>' }
    };

    function renderIcons() {
      document.querySelectorAll('i[data-lucide]').forEach(el => {
        const name = el.getAttribute('data-lucide');
        const ic = ICONS[name];
        if (!ic) return;
        const isObj = typeof ic === 'object' && ic !== null;
        const body = isObj ? ic.body : ic;
        const vb = (isObj && ic.vb) ? ic.vb : '0 0 24 24';
        const attrs = (isObj && ic.fill)
          ? 'fill="currentColor"'
          : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
        const size = el.style.width || '19px';
        const sizeH = el.style.height || size;
        const extra = el.style.color ? 'color:' + el.style.color + ';' : '';
        const span = document.createElement('span');
        span.setAttribute('aria-hidden', 'true');
        span.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:' + size + ';height:' + sizeH + ';' + extra;
        span.innerHTML = '<svg viewBox="' + vb + '" ' + attrs + ' style="width:100%;height:100%;display:block;">' + body + '</svg>';
        el.replaceWith(span);
      });
      document.querySelectorAll('i[data-navicon]').forEach(el => {
        const ic = NAVICONS[el.getAttribute('data-navicon')];
        if (!ic) return;
        const gid = 'nvg-' + Math.random().toString(36).slice(2, 8);
        const span = document.createElement('span');
        span.setAttribute('aria-hidden', 'true');
        span.className = 'nav-ic';
        span.style.cssText = 'width:30px;height:30px;display:inline-flex;flex-shrink:0;';
        span.innerHTML = '<svg viewBox="0 0 24 24" style="width:100%;height:100%;display:block;">'
          + '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">'
          + '<stop offset="0%" stop-color="' + ic.c1 + '"/><stop offset="100%" stop-color="' + ic.c2 + '"/></linearGradient></defs>'
          + '<rect x="1.6" y="1.6" width="20.8" height="20.8" rx="6.4" fill="url(#' + gid + ')"/>'
          + '<rect x="1.6" y="1.6" width="20.8" height="10.4" rx="6.4" fill="#ffffff" opacity="0.14"/>'
          + ic.glyph + '</svg>';
        el.replaceWith(span);
      });
      document.querySelectorAll('i[data-cicon]').forEach(el => {
        const body = CICONS[el.getAttribute('data-cicon')];
        if (!body) return;
        const size = el.style.width || '19px';
        const sizeH = el.style.height || size;
        const span = document.createElement('span');
        span.setAttribute('aria-hidden', 'true');
        span.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:' + size + ';height:' + sizeH + ';';
        span.innerHTML = '<svg viewBox="0 0 24 24" style="width:100%;height:100%;display:block;">' + body + '</svg>';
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
      document.getElementById('logDay').value = (p.logs && p.logs.length > 0) ? (p.logs[p.logs.length - 1].day + 1) : 1;
      setPhase(p.phase || 1, false);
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
        return `<label class="check-item ${checked ? 'done' : ''}">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleCheck('${item.id}', this.checked)">
          ${iconSvg}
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
      const dur = parseInt(document.getElementById('logDur').value, 10) || 0;
      const rpe = parseInt(document.getElementById('logRpe').value, 10) || 0;
      const llsSleep = parseInt(document.getElementById('llsSleep').value, 10) || 0;
      const lls = (parseInt(document.getElementById('llsHead').value, 10) || 0)
                + (parseInt(document.getElementById('llsGi').value, 10) || 0)
                + (parseInt(document.getElementById('llsFatigue').value, 10) || 0)
                + (parseInt(document.getElementById('llsDizzy').value, 10) || 0);

      const prevLog = (p.logs || []).find(l => l.day === day);
      p.logs = (p.logs || []).filter(l => l.day !== day);
      const dateVal = document.getElementById('logDate') ? document.getElementById('logDate').value : '';
      const dateMs = dateVal ? new Date(dateVal + 'T12:00:00').getTime() : Date.now();
      p.logs.push({ day, spo2, rhr, hrv, wt, hypHours, alt: logAlt, dur, rpe, srpe: dur * rpe, lls, llsSleep, date: dateMs, env: logEnv || (((logAlt != null ? logAlt : (p.sleepAlt || 0)) >= 1200) ? 'alt' : 'plaine'), fit: prevLog && prevLog.fit ? prevLog.fit : undefined });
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

    let acclimScoreChartInstance = null;

    /* Courbe de progression du score d'acclimatation jour par jour :
       recalcule computeAcclimatationScore pour chaque préfixe de logs. */
    function renderAcclimScoreChart(profile, logs) {
      const canvas = document.getElementById('acclimScoreCanvas');
      const badge = document.getElementById('acclimTrendBadge');
      const summary = document.getElementById('acclimScoreSummary');
      if (!canvas) return;
      const real = (Array.isArray(logs) ? logs : []).filter(l => l && l.demo !== true);
      if (real.length < 2 || typeof Chart === 'undefined') {
        if (badge) badge.textContent = '--';
        if (summary) summary.textContent = real.length < 2
          ? 'Il faut au moins 2 relevés pour tracer la progression du score d\u2019acclimatation.'
          : '';
        if (acclimScoreChartInstance) { acclimScoreChartInstance.destroy(); acclimScoreChartInstance = null; }
        return;
      }

      /* Score d'acclimatation calculé cumulativement jour par jour */
      const points = [];
      for (let i = 2; i <= real.length; i++) {
        const sub = real.slice(0, i);
        const r = Calc.computeAcclimatationScore(profile, sub);
        if (r && r.score != null) points.push({ day: real[i - 1].day || i, score: r.score });
      }

      const isSun = document.documentElement.getAttribute('data-theme') === 'sun';
      const accentColor = isSun ? '#0284c7' : '#38bdf8';
      const okColor = isSun ? '#059669' : '#10b981';
      const textColor = isSun ? '#0f172a' : '#f8fafc';
      const gridColor = isSun ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.12)';

      const first = points[0], last = points[points.length - 1];
      const delta = last.score - first.score;
      if (badge) {
        badge.textContent = (delta >= 0 ? '+' : '') + delta + ' pts';
        badge.style.background = delta >= 0 ? 'var(--ok-soft)' : 'var(--danger-soft)';
        badge.style.color = delta >= 0 ? 'var(--ok)' : 'var(--danger)';
      }
      if (summary) {
        summary.textContent = `Score d'acclimatation : ${first.score}% (J${first.day}) → ${last.score}% (J${last.day}) — évolution sur ${points.length} relevés.`;
      }

      const ctx = canvas.getContext ? canvas.getContext('2d') : null;
      if (!ctx) return;
      const gradient = ctx.createLinearGradient(0, 0, 0, 150);
      gradient.addColorStop(0, isSun ? 'rgba(2, 132, 199, 0.22)' : 'rgba(56, 189, 248, 0.26)');
      gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

      if (acclimScoreChartInstance) acclimScoreChartInstance.destroy();

      acclimScoreChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: points.map(p => `J${p.day}`),
          datasets: [
            {
              /* Zone de confiance : bande ±8 pts autour du score */
              label: 'Zone de confiance',
              data: points.map(p => Math.min(100, p.score + 8)),
              borderColor: 'transparent',
              backgroundColor: isSun ? 'rgba(2,132,199,0.06)' : 'rgba(56,189,248,0.07)',
              borderWidth: 0,
              tension: 0.36,
              fill: '-1',
              pointRadius: 0,
              pointHoverRadius: 0,
              yAxisID: 'y'
            },
            {
              label: 'Borne basse',
              data: points.map(p => Math.max(0, p.score - 8)),
              borderColor: 'transparent',
              backgroundColor: 'transparent',
              borderWidth: 0,
              tension: 0.36,
              fill: false,
              pointRadius: 0,
              pointHoverRadius: 0,
              yAxisID: 'y'
            },
            {
              label: 'Score d\u2019acclimatation (%)',
              data: points.map(p => p.score),
              borderColor: accentColor,
              backgroundColor: gradient,
              borderWidth: 2.5,
              tension: 0.36,
              fill: 'origin',
              pointRadius: 5,
              pointHoverRadius: 8,
              pointBackgroundColor: points.map(p => p.score >= 75 ? okColor : (p.score >= 50 ? '#f59e0b' : '#ef4444')),
              pointBorderColor: isSun ? '#ffffff' : '#080d18',
              pointBorderWidth: 1.5,
              pointStyle: 'circle',
              yAxisID: 'y'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          scales: {
            y: { min: 0, max: 100, grid: { color: gridColor, drawTicks: false }, border: { display: false }, ticks: { color: textColor, font: { size: 10 }, callback: v => v + '%' } },
            x: { grid: { display: false }, border: { display: false }, ticks: { color: textColor, font: { size: 10 } } }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isSun ? 'rgba(255,255,255,0.96)' : 'rgba(13,20,36,0.96)',
              titleColor: textColor,
              bodyColor: textColor,
              filter: c => c.dataset.label === 'Score d\u2019acclimatation (%)',
              callbacks: { label: c => 'Score d\u2019acclimatation : ' + c.parsed.y + ' %' }
            }
          }
        }
      });
    }

    let lastComputedZones = [];
    let scoreBreakdowns = null;

    function saveAndCompute() {
      const p = getCur();
      FIELDS.forEach(f => {
        const el = document.getElementById(f);
        if (el) p[f] = (el.type === 'number' || el.type === 'range') ? (parseFloat(el.value) || 0) : el.value;
      });
      const hrvBaseMs = parseFloat(document.getElementById('hrvBase').value);
      if (hrvBaseMs > 0) p.hrvBase = msToLn(hrvBaseMs);
      p.calActive = document.getElementById('calActive').checked;
      saveDB();

      const displayName = p.athleteName || 'Sans nom';
      document.getElementById('currentProfileName').textContent = displayName;
      document.getElementById('currentProfileName').title = displayName;
      renderProfileAvatar();
      document.getElementById('heroAthleteTitle').textContent = displayName;

      const sport = p.sport;
      const refPerf = p.refPerf || 0;
      const weight = p.weight || 70;
      const sleepAlt = p.sleepAlt || 1850;
      const trainAlt = p.trainAlt || 1850;
      const phase = p.phase || 1;

      document.getElementById('sportHeroArt').innerHTML = '<img src="' + (SPORT_HEROES[sport] || SPORT_HEROES.W) + '" alt="" style="width:100%;height:100%;object-fit:contain;padding:5px;box-sizing:border-box;">';
      document.getElementById('heroBaseConsts').textContent = `Poids ${weight} kg • FC Repos ${p.rhrBase} bpm • VFC ${hrvMs(p.hrvBase) || '—'} ms`;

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

      // Zones recalibrées : mode principal (selon discipline) + FC + autre unité si renseignée
      const mainMode = sport === 'W' ? 'W' : 'kmh';
      const hrF = 1 - 0.01 * Math.max(0, trainAlt - 1000) / 1000 * phaseRecovery; // estimation
      lastComputedZones = [];
      const zv = p.zview === 'plaine' ? 'plaine' : 'alt';
      document.querySelectorAll('.zview-toggle .zview-btn').forEach(b => b.classList.toggle('active', b.dataset.zv === zv));
      document.getElementById('zonesList').innerHTML = ZN.map((name, i) => {
        const lines = [];
        [mainMode, 'fc'].forEach(m => {
          const r = plainRange(p, m, i); if (!r) return;
          const f = m === 'fc' ? hrF : factor, d = m === 'kmh' ? 1 : 0;
          lines.push({
            label: m === 'fc' ? 'FC' : (m === 'kmh' ? 'Vitesse' : 'Puissance'),
            alt: `${(r[0]*f).toFixed(d)} – ${(r[1]*f).toFixed(d)} ${ZU[m]}`,
            plain: `${r[0].toFixed(d)} – ${r[1].toFixed(d)} ${ZU[m]}`,
            pace: m === 'kmh' ? `${formatPace(r[0]*f)} – ${formatPace(r[1]*f)}` : ''
          });
        });
        const extra = lines.slice(1).map(l => `${l.label} : ${l.alt}`);
        if (lines[0] && lines[0].pace) extra.push(`Allure : ${lines[0].pace}`);
        const altStr = lines[0] ? lines[0].alt : '—';
        const plainStr = lines[0] ? lines[0].plain : '—';
        lastComputedZones.push({ code: 'z' + (i+1), color: ZC[i], name, desc: ZD[i], altStr, plainStr, paceStr: extra.join(' · ') });
        return `<div class="zone-row z${i+1}"><div><div class="zone-name">${name}</div><div class="zone-desc">${ZD[i]}</div></div>
          <div class="zone-vals"><div class="zone-alt">${zv === 'plaine' ? plainStr : altStr}</div>${extra.map(e => `<div class="zone-pace">${e}</div>`).join('')}
          <div class="zone-plain">${zv === 'plaine' ? 'Altitude' : 'Plaine'} : ${zv === 'plaine' ? lines.map(l => `${l.label} ${l.alt}`).join(' · ') : (lines.map(l => `${l.label} ${l.plain}`).join(' · ') || 'non renseignée')}</div></div></div>`;
      }).join('');

      const logs = p.logs || [];
      let totalKmh = 0, lastSpo2 = null, rhrDiff = null, lastHrv = null, weightDiffPct = null, lastLls = 0;
      const useStageBaseline = !!p.stageBaseline && logs.length >= 3;
      const rhrLogs = logs.filter(l => l.rhr != null);
      const hrvLogs = logs.filter(l => l.hrv != null);
      const baseRhrEff = useStageBaseline && rhrLogs.length ? Math.round(rhrLogs.slice(0, 3).reduce((s, l) => s + l.rhr, 0) / Math.min(3, rhrLogs.length)) : (p.rhrBase || 50);
      const baseHrvEff = useStageBaseline && hrvLogs.length ? +(hrvLogs.slice(0, 3).reduce((s, l) => s + l.hrv, 0) / Math.min(3, hrvLogs.length)).toFixed(2) : (p.hrvBase || 4.4);

      if (logs.length > 0) {
        totalKmh = Calc.hypoxicDoseKmh(logs, sleepAlt);
        const mSpo2 = logs.filter(l => l.spo2 != null);
        const avgSpo2 = mSpo2.length ? (mSpo2.reduce((s, l) => s + l.spo2, 0) / mSpo2.length).toFixed(1) : null;
        const totalSrpe = logs.reduce((s, l) => s + l.srpe, 0);
        const last = logs[logs.length - 1];
        const lastRhrLog = rhrLogs[rhrLogs.length - 1];
        const lastHrvLog = hrvLogs[hrvLogs.length - 1];
        const lastWtLog = logs.filter(l => l.wt != null).slice(-1)[0];
        lastSpo2 = last.spo2 != null ? last.spo2 : null;
        rhrDiff = lastRhrLog ? lastRhrLog.rhr - baseRhrEff : null;
        lastHrv = lastHrvLog ? lastHrvLog.hrv : null;
        lastLls = last.lls || 0;
        weightDiffPct = lastWtLog ? (((lastWtLog.wt - weight) / weight) * 100) : null;

        const kpiSet = (id, val, suffix) => {
          const el = document.getElementById(id);
          if (val == null) { el.textContent = '--'; delete el.dataset.cuVal; return; }
          animateCountUp(el, Math.round(val), suffix || '');
        };
        kpiSet('kpiSpo2', avgSpo2 !== null ? avgSpo2 : null, ' %');
        kpiSet('kpiRhr', rhrDiff !== null ? rhrDiff : null, ' bpm');
        kpiSet('kpiHrv', lastHrv != null ? hrvMs(lastHrv) : null, '');
        kpiSet('kpiWeight', weightDiffPct !== null ? weightDiffPct : null, '%');
        kpiSet('kpiLls', lastLls, '/12');
        kpiSet('kpiTrimp', totalSrpe, '');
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

      const bloodEnabled = p.bloodEnabled !== false;
      document.getElementById('bloodCardBody').style.display = bloodEnabled ? '' : 'none';
      document.getElementById('bloodDisabledNote').style.display = bloodEnabled ? 'none' : 'block';

      const crpHigh = (p.crp || 0) > 5;
      const effectiveFerritin = crpHigh ? (p.ferritin * 0.7) : p.ferritin;
      const minOp = p.sex === 'M' ? 50 : 40;

      const bioScore = bloodEnabled ? Calc.bloodAptitudeScore({
        sex: p.sex, ferritin: effectiveFerritin, cst: p.cst, hb: p.hb, crpHigh
      }) : null;
      const hasMorning = logs.some(l => l.spo2 != null || l.rhr != null || l.hrv != null || l.wt != null);
      const dayLoads = logs.map(l => l.srpe != null ? l.srpe : (l.dur != null && l.rpe != null ? l.dur * l.rpe : null));
      const acwrNow = Calc.acwr(dayLoads);
      const monoNow = Calc.fosterMonotony(dayLoads.slice(-7));
      const lastEntry = logs.length ? logs[logs.length - 1] : null;
      const lastSleepH = lastEntry && lastEntry.sleepH != null ? lastEntry.sleepH : null;
      const dayScore = hasMorning ? Calc.dayAptitudeScore({
        spo2: lastSpo2, rhrDiff, hrv: lastHrv, hrvBase: baseHrvEff,
        lls: lastLls, weightDiffPct, sleepH: lastSleepH, acwr: acwrNow, monotony: monoNow
      }) : null;

      function scoreColor(s) { return s >= 75 ? 'var(--ok)' : (s >= 50 ? 'var(--warn)' : 'var(--danger)'); }

      /* Animation count-up sur un élément texte. */
      const _countUpTimers = new WeakMap();
      function animateCountUp(el, target, suffix) {
        if (!el) return;
        suffix = suffix || '';
        const from = parseInt(el.dataset.cuVal || '0', 10) || 0;
        if (_countUpTimers.has(el)) clearTimeout(_countUpTimers.get(el));
        if (from === target) { el.textContent = target + suffix; el.dataset.cuVal = String(target); return; }
        const dur = 700;
        const t0 = performance.now();
        const step = now => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - k, 3);
          const v = Math.round(from + (target - from) * eased);
          el.textContent = v + suffix;
          if (k < 1) _countUpTimers.set(el, setTimeout(() => step(performance.now()), 16));
          else el.dataset.cuVal = String(target);
        };
        step(performance.now());
      }

      /* Anime le remplissage d'un cercle de score + count-up du label. */
      function animateScoreCircle(circleEl, labelEl, score) {
        if (!circleEl) return;
        if (score == null) {
          circleEl.style.setProperty('--score-pct', 0);
          if (labelEl) { labelEl.textContent = '--'; delete labelEl.dataset.cuVal; }
          return;
        }
        const from = parseInt(circleEl.dataset.cuPct || '0', 10) || 0;
        const dur = 800;
        const t0 = performance.now();
        const step = now => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - k, 3);
          const v = Math.round(from + (score - from) * eased);
          circleEl.style.setProperty('--score-pct', v);
          if (k < 1) requestAnimationFrame(step);
          else circleEl.dataset.cuPct = String(score);
        };
        requestAnimationFrame(step);
        if (labelEl) animateCountUp(labelEl, score, '%');
      }

      const bioCircle = document.getElementById('bioCircle');
      animateScoreCircle(bioCircle, document.getElementById('bioScore'), bioScore);
      if (bioScore !== null) bioCircle.style.setProperty('--score-color', scoreColor(bioScore)); else bioCircle.style.setProperty('--score-color', 'var(--muted)');

      const dayCircle = document.getElementById('dayCircle');
      animateScoreCircle(dayCircle, document.getElementById('dayScore'), hasMorning ? dayScore : null);
      dayCircle.style.setProperty('--score-color', hasMorning ? scoreColor(dayScore) : 'var(--muted)');

      const qAns = p.q || {}, qv = id => (qAns[id] === undefined || qAns[id] === '') ? null : +qAns[id];
      const hoopParts = ['h1', 'h2', 'h3', 'h4'].map(qv), pssParts = ['s1', 's2', 's3', 's4'].map(qv);
      const hoopQ = hoopParts.every(x => x !== null) ? hoopParts.reduce((a, b) => a + b, 0) : null;
      const pssQ = pssParts.every(x => x !== null) ? pssParts.reduce((a, x, i) => a + (i > 1 ? 4 - x : x), 0) : null;
      const questScore = Calc.questAptitudeScore({
        hoop: hoopQ, pss: pssQ,
        mamHistory: qv('a1') === 1, infection: qv('a2') === 1, sleepDebt: qv('a3') === 1
      });
      const questAnswered = hoopParts.some(x => x !== null) || pssParts.some(x => x !== null)
        || qv('a1') !== null || qv('a2') !== null || qv('a3') !== null;
      const questPenalty = 100 - questScore;

      /* Score d'acclimatation (tendances) et indice global unifié */
      const acclimResult = logs.length >= 2 ? Calc.computeAcclimatationScore(p, logs) : null;
      const acclimScore = acclimResult && acclimResult.score != null ? acclimResult.score : null;
      const globalResult = Calc.computeGlobalAptitude(p, logs);
      const globalScore = globalResult && globalResult.score != null ? globalResult.score : null;

      const questCircle = document.getElementById('questCircle');
      animateScoreCircle(questCircle, document.getElementById('questScore'), questAnswered ? questScore : null);
      questCircle.style.setProperty('--score-color', questAnswered ? scoreColor(questScore) : 'var(--muted)');

      /* Cercle Acclimatation (tendances) */
      const acclimCircle = document.getElementById('acclimCircle');
      if (acclimCircle) {
        animateScoreCircle(acclimCircle, document.getElementById('acclimScore'), acclimScore);
        acclimCircle.style.setProperty('--score-color', acclimScore !== null ? scoreColor(acclimScore) : 'var(--muted)');
      }

      /* Indice affiché = indice global unifié si disponible, sinon fallback sur l'ancien calcul */
      const aptScore = globalScore !== null ? globalScore : (!bloodEnabled
        ? (questAnswered ? Math.max(0, Math.min(100, questScore)) : null)
        : Math.max(0, Math.min(100, bioScore - questPenalty)));

      scoreBreakdowns = {
        bio: bloodEnabled ? Calc.bloodScoreBreakdown({ sex: p.sex, ferritin: effectiveFerritin, cst: p.cst, hb: p.hb, crpHigh: crpHigh }) : null,
        day: dayScore !== null ? Calc.dayScoreBreakdown({ spo2: lastSpo2, rhrDiff, hrv: lastHrv, hrvBase: baseHrvEff, lls: lastLls, weightDiffPct, sleepH: lastSleepH, acwr: acwrNow, monotony: monoNow }) : null,
        quest: Calc.questScoreBreakdown({ hoop: hoopQ, pss: pssQ, mamHistory: qv('a1') === 1, infection: qv('a2') === 1, sleepDebt: qv('a3') === 1 }),
        acclim: acclimResult,
        global: globalResult && globalResult.score != null ? globalResult : { aptitude: aptScore, bioScore: bioScore, questScore: questScore, questPenalty: questPenalty, bloodEnabled: bloodEnabled }
      };

      const headerScoreEl = document.getElementById('headerScoreVal');
      if (aptScore !== null) animateCountUp(headerScoreEl, aptScore, '%');
      else { headerScoreEl.textContent = '--'; delete headerScoreEl.dataset.cuVal; }
      headerScoreEl.style.color = aptScore !== null ? scoreColor(aptScore) : 'var(--muted)';
      const scoreChip = document.getElementById('headerScoreChip');
      if (scoreChip) {
        if (aptScore !== null) {
          const from = parseInt(scoreChip.dataset.cuPct || '0', 10) || 0;
          const dur = 800, t0 = performance.now();
          const step = now => {
            const k = Math.min(1, (now - t0) / dur);
            const e = 1 - Math.pow(1 - k, 3);
            scoreChip.style.setProperty('--score-pct', Math.round(from + (aptScore - from) * e));
            if (k < 1) requestAnimationFrame(step); else scoreChip.dataset.cuPct = String(aptScore);
          };
          requestAnimationFrame(step);
        } else {
          scoreChip.style.setProperty('--score-pct', 0);
        }
        scoreChip.style.setProperty('--score-color', aptScore !== null ? scoreColor(aptScore) : 'var(--muted)');
      }

      const questNote = questPenalty > 0
        ? ` Questionnaires pré-stage : −${questPenalty} pt(s).`
        : (questAnswered ? '' : ' Complétez les questionnaires pré-stage pour affiner l\'indice.');
      const globalVerdict = globalResult && globalResult.verdict ? globalResult.verdict : null;
      if (aptScore === null) {
        document.getElementById('aptitudeLabel').textContent = 'Indice Indisponible';
        document.getElementById('aptitudeSub').textContent = 'Renseignez le bilan sanguin, les questionnaires et au moins 2 relevés pour activer l\'indice global unifié.' + questNote;
      } else if (globalVerdict) {
        document.getElementById('aptitudeLabel').textContent = globalVerdict.label;
        const compLabels = (globalResult.components || []).filter(c => c.value != null)
          .map(c => `${c.label} ${c.value}%`).join(' · ');
        document.getElementById('aptitudeSub').textContent = (compLabels ? compLabels + '. ' : '') + globalVerdict.text + questNote;
      } else if (aptScore >= 75) {
        document.getElementById('aptitudeLabel').textContent = 'Aptitude Excellente';
        document.getElementById('aptitudeSub').textContent = 'Profil hématologique optimal pour partir en altitude.' + questNote;
      } else if (aptScore >= 50) {
        document.getElementById('aptitudeLabel').textContent = 'Aptitude Modérée';
        document.getElementById('aptitudeSub').textContent = 'Vigilance requise sur les réserves martiales avant le départ.' + questNote;
      } else {
        document.getElementById('aptitudeLabel').textContent = 'Risque Élevé / Carence';
        document.getElementById('aptitudeSub').textContent = 'Correction biologique requise avant toute exposition.' + questNote;
      }

      const advBox = document.getElementById('altAdviceBox');
      if (aptScore === null) {
        advBox.style.borderLeftColor = 'var(--muted)';
        advBox.innerHTML = `<strong>Indice d'aptitude indisponible :</strong> le bilan sanguin est désactivé. Activez la case « Bilan sanguin » et renseignez vos valeurs pour calibrer l'altitude recommandée.`;
      } else if (aptScore < 45) {
        advBox.style.borderLeftColor = 'var(--danger)';
        advBox.innerHTML = `<strong>Altitude Déconseillée (< 1200 m) :</strong> Indice de départ insuffisant (${aptScore}%). Traiter la carence martiale, l'inflammation ou la forme avant toute exposition.`;
      } else if (aptScore < 65) {
        advBox.style.borderLeftColor = 'var(--warn)';
        advBox.innerHTML = `<strong>Hypoxie Modérée Ciblée (1300 m – 1600 m) :</strong> Privilégier la moyenne altitude ou un protocole LHTL doux avec supplémentation en fer dès J-14.`;
      } else if (aptScore < 82) {
        advBox.style.borderLeftColor = 'var(--accent)';
        advBox.innerHTML = `<strong>Altitude Classique Optimale (1600 m – 1950 m) :</strong> Profil adapté pour des sites comme <strong>Font-Romeu (1850 m)</strong> avec 4–5 jours en Z1–Z2 à l'arrivée.`;
      } else {
        advBox.style.borderLeftColor = 'var(--ok)';
        advBox.innerHTML = `<strong>Haute Altitude ou LHTL Poussé (1850 m – 2400 m) :</strong> Profil optimal (${aptScore}%) permettant d'atteindre 600–1000 km·h (Font-Romeu, Tignes, Sierra Nevada).`;
      }

      let recs = [];
      const badge = document.getElementById('ferritinBadge');
      if (!bloodEnabled) { badge.className = 'badge badge-ok'; badge.textContent = '--'; }
      if (bloodEnabled) {
      const badge = document.getElementById('ferritinBadge');
      const gauge = document.getElementById('ferritinGauge');
      const summary = document.getElementById('ferritinSummary');
      const verdictBox = document.getElementById('bloodVerdictBox');
      gauge.style.width = Math.min(100, Math.round((effectiveFerritin / 120) * 100)) + '%';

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
      }

      if (lastLls >= 3) {
        recs.unshift({ title: `Alerte Mal Aigu des Montagnes (Lake Louise ${lastLls}/12)`, text: 'Symptômes d\'intolérance hypoxique : suspendre toute intensité, hydrater et surveiller la SpO2 toutes les 6h.' });
      }
      if (weightDiffPct <= -1.5) {
        recs.unshift({ title: `Alerte Perte de Poids (${weightDiffPct.toFixed(1)}%)`, text: 'Contraction plasmatique (déshydratation) ou déficit énergétique (RED-S) : l\'hypoxie augmente le métabolisme de repos de 10–15%. Augmenter l\'hydratation et les glucides.' });
      }
      if ((lastSpo2 !== null && lastSpo2 < 90) || rhrDiff >= 8 || (lastHrv && (p.hrvBase - lastHrv) >= 0.5)) {
        recs.unshift({ title: 'Fatigue Autonome / Acclimatation', text: 'Dérive cardiaque, baisse de VFC (RMSSD) ou SpO2 < 90% : basculer en Z1/repos complet pendant 24 à 48h.' });
      }

      if (dayScore !== null && dayScore < 60) {
        recs.unshift({ title: `Aptitude du Jour limitée (${dayScore}%)`, text: 'Cumul de marqueurs de fatigue : privilégier Z1 ou repos complet aujourd\'hui, et reporter les blocs qualitatifs.' });
      }
      if (questPenalty >= 15) {
        recs.unshift({ title: `Forme dégradée (questionnaires : −${questPenalty} pt(s))`, text: 'Hooper, PSS-4 ou antécédents défavorables : ils réduisent l\'indice d\'aptitude. Récupération, sommeil et avis médical avant le départ.' });
      }
      recs.push({ title: `Intensités Cibles (${trainAlt} m)`, text: `Appliquer une réduction calibrée de -${dropPct.toFixed(1)} % sur vos zones en phase ${phase}.` });
      const cross = Calc.crossInsights(p, logs);
      const crossCol = { bad: 'var(--danger)', warn: 'var(--warn)', info: 'var(--accent)', ok: 'var(--ok)' };
      document.getElementById('recommendationsList').innerHTML =
        cross.map(c => `<div class="rec-item" style="border-left-color:${crossCol[c.sev]};"><h3>Analyse croisée · ${c.title}</h3><p>${c.text}</p></div>`).join('')
        + recs.map(r => `<div class="rec-item"><h3>${r.title}</h3><p>${r.text}</p></div>`).join('');

      renderPreStage(p);
      renderNutrition(p);
      renderAcclimScoreChart(p, logs);
    }

    /* ==========================================================
       PRÉ-STAGE : zones de plaine, questionnaires, bilan, planning
       ========================================================== */
    const ZN = ['Z1 • Récupération','Z2 • Endurance (SV1)','Z3 • Tempo / Inter-seuils','Z4 • Seuil (SV2)','Z5 • VO2max'];
    const ZD = ['< 55% PMA/VMA','56–70% PMA/VMA','71–82% PMA/VMA','83–92% PMA/VMA','93–105% PMA/VMA'];
    const ZC = ['#64748b','#10b981','#38bdf8','#f59e0b','#ef4444'];
    const ZP = [[.45,.55],[.56,.70],[.71,.82],[.83,.92],[.93,1.05]];
    const ZU = { W: 'W', fc: 'bpm', kmh: 'km/h' };
    let pzMode = 'W';

    function plainRange(p, mode, i) {
      const v = p.pz && p.pz[mode] && p.pz[mode][i];
      if (v && v[0] > 0 && v[1] > 0) return v;
      if (mode === p.sport && p.refPerf) return [p.refPerf * ZP[i][0], p.refPerf * ZP[i][1]];
      return null;
    }

    function renderPzInputs() {
      const p = getCur(); p.pz = p.pz || {};
      const arr = p.pz[pzMode] || [];
      document.querySelectorAll('#pzModes .phase-btn').forEach(b => b.classList.toggle('active', b.dataset.m === pzMode));
      document.getElementById('pzInputs').innerHTML = ZN.map((n, i) => `
        <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:6px;align-items:center;margin-bottom:6px;">
          <span style="font-size:.74rem;font-weight:700;">${n.split(' • ')[0]}</span>
          <input type="number" step="any" data-i="${i}" data-k="0" value="${(arr[i]||[])[0]||''}" placeholder="min ${ZU[pzMode]}">
          <input type="number" step="any" data-i="${i}" data-k="1" value="${(arr[i]||[])[1]||''}" placeholder="max ${ZU[pzMode]}">
        </div>`).join('');
    }

    const QUEST = [
      { id:'h1', g:'Fatigue — indice de Hooper (1 = très bien · 7 = très mal)', t:'Qualité du sommeil', a:[1,7] },
      { id:'h2', t:'Niveau de stress', a:[1,7] },
      { id:'h3', t:'Fatigue générale', a:[1,7] },
      { id:'h4', t:'Douleurs musculaires', a:[1,7] },
      { id:'s1', g:'Stress perçu — PSS-4 (cette dernière semaine · 0 = jamais · 4 = très souvent)', t:'Vous êtes-vous senti dépassé par les difficultés ?', a:[0,4] },
      { id:'s2', t:'Incapable de contrôler les choses importantes ?', a:[0,4] },
      { id:'s3', t:'Confiant dans votre capacité à gérer vos problèmes ?', a:[0,4] },
      { id:'s4', t:'Le sentiment que les choses vont comme vous voulez ?', a:[0,4] },
      { id:'a1', g:'Antécédents & santé', t:'Mal aigu des montagnes lors d\'une précédente exposition ?', yn:1 },
      { id:'a2', t:'Infection / maladie dans les 14 derniers jours ?', yn:1 },
      { id:'a3', t:'Sommeil moyen < 6 h cette semaine ?', yn:1 }
    ];

    function renderQuest() {
      const q = getCur().q || {};
      document.getElementById('questContainer').innerHTML = QUEST.map(x => {
        let opts = '<option value="">—</option>';
        if (x.yn) opts += `<option value="0">Non</option><option value="1">Oui</option>`;
        else for (let v = x.a[0]; v <= x.a[1]; v++) opts += `<option value="${v}">${v}</option>`;
        return `${x.g ? `<div style="font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--accent);margin:12px 0 6px;">${x.g}</div>` : ''}
          <div class="field"><label>${x.t}</label><select data-q="${x.id}">${opts}</select></div>`;
      }).join('');
      document.querySelectorAll('#questContainer select').forEach(s => { if (q[s.dataset.q] !== undefined) s.value = q[s.dataset.q]; });
    }

    function loadPreFields() {
      const p = getCur();
      renderPzInputs(); renderQuest();
      document.getElementById('planStart').value = p.planStart || '';
      document.getElementById('planEnd').value = p.planEnd || '';
    }

    function initPreStage() {
      document.getElementById('bloodCard').addEventListener('input', e => {
        if (e.target.id === 'bloodEnabled') return;
        getCur().bloodDone = true;
      }, true);
      document.getElementById('pzModes').addEventListener('click', e => {
        const b = e.target.closest('[data-m]'); if (!b) return;
        pzMode = b.dataset.m; renderPzInputs();
      });
      document.getElementById('pzInputs').addEventListener('input', e => {
        const t = e.target; if (t.dataset.i === undefined) return;
        const p = getCur(); p.pz = p.pz || {}; p.pz[pzMode] = p.pz[pzMode] || [];
        const arr = p.pz[pzMode]; arr[t.dataset.i] = arr[t.dataset.i] || [0, 0];
        arr[t.dataset.i][t.dataset.k] = parseFloat(t.value) || 0;
        saveAndCompute();
      });
      document.getElementById('questContainer').addEventListener('change', e => {
        const id = e.target.dataset.q; if (!id) return;
        const p = getCur(); p.q = p.q || {}; p.q[id] = e.target.value;
        saveAndCompute();
      });
      ['planStart', 'planEnd'].forEach(id => document.getElementById(id).addEventListener('change', e => {
        getCur()[id] = e.target.value; saveAndCompute();
      }));
    }

    function toggleBloodEnabled(val) {
      getCur().bloodEnabled = val;
      saveAndCompute();
    }

    function renderPreStage(p) {
      const M = p.sex === 'M', done = !!p.bloodDone;
      const bloodEnabled = p.bloodEnabled !== false;
      const crpHigh = p.crp > 5, fer = crpHigh ? p.ferritin * 0.7 : p.ferritin;
      const minF = M ? 50 : 40, minHb = M ? 13 : 12;
      const fails = [];
      if (bloodEnabled) {
        if (fer < minF) fails.push(`ferritine ${Math.round(fer)} < ${minF} ng/mL`);
        if (p.cst < 20) fails.push(`saturation transferrine ${p.cst}% < 20%`);
        if (p.hb < minHb) fails.push(`hémoglobine ${p.hb} < ${minHb} g/dL`);
        if (p.stfr > 1.8) fails.push(`sTfR ${p.stfr} > 1,8 mg/L`);
        if (crpHigh) fails.push('CRP > 5 mg/L (inflammation : ferritine faussée)');
      }

      const note = document.getElementById('bloodNote'), miss = document.getElementById('bloodMissing');
      miss.style.display = (bloodEnabled && !done) ? 'flex' : 'none';
      if (!bloodEnabled) { note.style.color = 'var(--muted)'; note.textContent = 'Bilan sanguin désactivé : non pris en compte dans l\'indice d\'aptitude.'; }
      else if (!done) { note.textContent = ''; miss.textContent = '⚠ Bilan sanguin non renseigné : c\'est essentiel. Sans réserves de fer suffisantes, les gains en altitude sont fortement réduits.'; }
      else if (fails.length) { note.style.color = 'var(--warn)'; note.textContent = '⚠ Seuils non respectés : ' + fails.join(' · ') + '. À corriger (avis médical) pour maximiser les gains.'; }
      else { note.style.color = 'var(--ok)'; note.textContent = '✓ Tous les seuils sont respectés, aucune carence : conditions réunies pour maximiser les gains.'; }

      const q = p.q || {}, v = id => (q[id] === undefined || q[id] === '') ? null : +q[id];
      const H = ['h1','h2','h3','h4'].map(v), S = ['s1','s2','s3','s4'].map(v);
      const hoop = H.every(x => x !== null) ? H.reduce((a, b) => a + b, 0) : null;
      const pss = S.every(x => x !== null) ? S.reduce((a, x, i) => a + (i > 1 ? 4 - x : x), 0) : null;

      const items = [];
      if (!bloodEnabled) items.push(['neutral', 'Bilan sanguin désactivé', 'Bilan non réalisé ou masqué : il n\'est pas pris en compte dans l\'indice d\'aptitude.']);
      else if (!done) items.push(['bad', 'Bilan sanguin non renseigné', 'Étape prioritaire : ferritine, Hb, CST et CRP conditionnent vos gains.']);
      else if (fails.length) items.push(['bad', 'Réserves de fer / sang', fails.join(' · ')]);
      else items.push(['ok', 'Réserves de fer / sang', 'Aucune carence détectée.']);
      if (hoop === null) items.push(['warn', 'Fatigue (Hooper) non renseignée', 'Complétez les 4 items.']);
      else items.push([hoop >= 18 ? 'bad' : hoop >= 13 ? 'warn' : 'ok', `Fatigue — Hooper ${hoop}/28`, hoop >= 18 ? 'Fatigue élevée : arriver fatigué augmente le risque de mal aigu et de surcharge. Allégez la charge avant le départ.' : hoop >= 13 ? 'Fatigue modérée : soignez sommeil et récupération avant le départ.' : 'Bonne fraîcheur.']);
      if (pss === null) items.push(['warn', 'Stress perçu (PSS-4) non renseigné', 'Complétez les 4 items.']);
      else items.push([pss >= 10 ? 'bad' : pss >= 7 ? 'warn' : 'ok', `Stress perçu — PSS-4 ${pss}/16`, pss >= 10 ? 'Stress élevé : il pèse sur la récupération et le sommeil en altitude.' : pss >= 7 ? 'Stress modéré : à surveiller.' : 'Stress faible.']);
      if (v('a1') === 1) items.push(['warn', 'Antécédent de mal aigu des montagnes', 'Principal facteur de risque connu : montée progressive, première nuit plus basse, avis médical.']);
      if (v('a2') === 1) items.push(['bad', 'Infection récente', 'Une infection récente perturbe fer, inflammation et récupération : envisagez un report.']);
      if (v('a3') === 1) items.push(['warn', 'Dette de sommeil', 'Rétablissez 7–9 h de sommeil avant le départ.']);

      const bad = items.filter(i => i[0] === 'bad').length, warn = items.filter(i => i[0] === 'warn').length;
      const col = { ok: 'var(--ok)', warn: 'var(--warn)', bad: 'var(--danger)', neutral: 'var(--muted)' };
      const verdict = bad ? ['Corrections nécessaires avant le départ', 'bad'] : warn > 1 ? ['Départ possible avec vigilance', 'warn'] : ['Conditions favorables pour partir', 'ok'];
      const html = `<div class="rec-item" style="border-left-color:${col[verdict[1]]};"><h3 style="color:${col[verdict[1]]};">${verdict[0]}</h3>
        <p>${bad} point(s) bloquant(s) · ${warn} point(s) de vigilance. Estimation indicative, pas un avis médical.</p></div>`
        + items.map(i => `<div class="rec-item" style="border-left-color:${col[i[0]]};"><h3>${i[1]}</h3><p>${i[2]}</p></div>`).join('');
      document.getElementById('bilanBox').innerHTML = html;
      const dvCol = col[verdict[1]];
      document.getElementById('dashBilan').innerHTML =
        `<div class="rec-item" style="border-left-color:${dvCol};"><h3 style="color:${dvCol};">${verdict[0]}</h3><p>${bad} point(s) bloquant(s) · ${warn} point(s) de vigilance. Estimation indicative, pas un avis médical.</p></div>`
        + `<button type="button" class="btn-outline" style="margin-top:10px; display:block; width:100%;" onclick="switchTabByIndex(1)">Ouvrir le bilan complet (Pré-stage)</button>`;

      // Planning
      const plan = document.getElementById('planInfo'), d0 = p.planStart ? new Date(p.planStart) : null, d1 = p.planEnd ? new Date(p.planEnd) : null;
      const fmt = d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), DAY = 86400000;
      const add = (d, n) => new Date(d.getTime() + n * DAY);
      let t = 'Renseignez vos dates pour voir le compte à rebours.';
      if (d0) {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const diff = Math.round((d0 - today) / DAY);
        t = diff > 0 ? `Départ dans <strong>${diff} j</strong> (J-${diff}).` : `Jour de stage <strong>J${1 - diff}</strong>.`;
        if (d1) t += `<br>Fenêtre optimale de compétition (J+12 à J+21 après le retour) : <strong>${fmt(add(d1, 12))} → ${fmt(add(d1, 21))}</strong>.`;
      }
      plan.innerHTML = t;

      // Charge 7 jours
      const logs = p.logs || [], el = document.getElementById('loadInfo');
      if (!logs.length) { el.textContent = 'Aucune donnée : enregistrez vos journées dans le Journal.'; return; }
      const maxD = logs[logs.length - 1].day;
      const sum = (a, b) => logs.filter(l => l.day > a && l.day <= b).reduce((s, l) => s + (l.srpe || 0), 0);
      const cur = sum(maxD - 7, maxD), prev = sum(maxD - 14, maxD - 7);
      let msg = `<strong>${cur} UA</strong> sur J${Math.max(1, maxD - 6)}–J${maxD}.`;
      if (prev > 0) {
        const pct = Math.round((cur - prev) / prev * 100);
        msg += ` Semaine précédente : ${prev} UA (${pct >= 0 ? '+' : ''}${pct} %).` + (pct > 30 ? ' <span style="color:var(--warn);font-weight:700;">Hausse forte : attention à la surcharge en altitude.</span>' : '');
      }
      const days = [];
      for (let d = Math.max(1, maxD - 27); d <= maxD; d++) days.push(logs.filter(l => l.day === d).reduce((s, l) => s + (l.srpe || 0), 0));
      const mono = Calc.fosterMonotony(days);
      const ratio = Calc.acwr(days);
      const chip = (lbl, val, col) => `<span style="display:inline-flex; align-items:center; gap:6px; background:var(--input-bg); border:1px solid var(--border); border-radius:999px; padding:4px 11px; margin:8px 6px 0 0; font-size:0.74rem; font-weight:700;"><span style="color:var(--muted); font-weight:600;">${lbl}</span><span style="color:${col};">${val}</span></span>`;
      let chips = mono != null
        ? chip('Monotonie 7 j', mono.toFixed(2), mono >= 2 ? 'var(--warn)' : 'var(--ok)')
        : chip('Monotonie 7 j', '—', 'var(--muted)');
      chips += ratio != null
        ? chip('ACWR', ratio.toFixed(2), ratio > 1.5 ? 'var(--danger)' : (ratio < 0.8 ? 'var(--warn)' : 'var(--ok)'))
        : chip('ACWR', '— (10 j requis)', 'var(--muted)');
      el.innerHTML = msg + '<br>' + chips;
    }

    function setZoneView(v) {
      getCur().zview = (v === 'plaine') ? 'plaine' : 'alt';
      saveDB();
      saveAndCompute();
      if (document.getElementById('fieldModeOverlay').classList.contains('open')) openFieldMode();
    }

    let fieldWakeLock = null;

    async function openFieldMode() {
      const p = getCur();
      document.getElementById('fieldModeTitle').textContent = `Zones • ${p.athleteName || 'Athlète'}`;
      document.getElementById('fieldModeSub').textContent = `Entraînement ${p.trainAlt} m • Phase ${p.phase}`;
      const zv = p.zview === 'plaine' ? 'plaine' : 'alt';
      document.querySelectorAll('.zview-toggle .zview-btn').forEach(b => b.classList.toggle('active', b.dataset.zv === zv));
      document.getElementById('fieldZonesContainer').innerHTML = lastComputedZones.map(z => `
        <div class="field-zone-big" style="border-left-color:${z.color};">
          <div>
            <div style="font-weight:700; font-size:0.98rem;">${z.name}</div>
            <div style="font-size:0.76rem; color:var(--muted); margin-top:2px;">${z.desc}</div>
          </div>
          <div class="num" style="text-align:right;">
            <div style="font-size:1.22rem; font-weight:800; color:var(--text);">${zv === 'plaine' ? z.plainStr : z.altStr}</div>
            ${zv === 'plaine' ? `<div style="font-size:0.8rem; font-weight:700; color:var(--muted);">Altitude : ${z.altStr}</div>` : (z.paceStr ? `<div style="font-size:0.88rem; font-weight:700; color:var(--accent);">${z.paceStr}</div>` : '')}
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

    function updateMorningHints() {
      const p = getCur();
      const logs = p.logs || [];
      const day = parseInt(document.getElementById('logDay').value, 10) || 1;
      const hint = document.getElementById('yesterdayHint');
      if (hint) {
        const prev = [...logs].reverse().find(l => l.day < day);
        if (prev) {
          const segs = [
            prev.spo2 != null ? `SpO2 <strong style="color:var(--text-secondary);">${prev.spo2} %</strong>` : '',
            prev.rhr != null ? `FCR <strong style="color:var(--text-secondary);">${prev.rhr} bpm</strong>` : '',
            prev.hrv != null ? `VFC <strong style="color:var(--text-secondary);">${hrvMs(prev.hrv)} ms</strong>` : '',
            prev.wt != null ? `Poids <strong style="color:var(--text-secondary);">${prev.wt} kg</strong>` : ''
          ].filter(Boolean);
          if (segs.length) {
            hint.style.display = 'block';
            hint.innerHTML = `Veille J${prev.day} : ` + segs.join(' • ');
          } else {
            hint.style.display = 'none';
          }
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
      const avg = (a, k) => { const f = a.filter(l => l[k] != null); return f.length ? f.reduce((s, l) => s + l[k], 0) / f.length : null; };
      const arrow = (rv, pv, lowerBetter) => {
        if (rv == null || pv == null) return '<span style="color:var(--muted);">— n/d</span>';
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

    function copyShareUrl() {
      const p = getCur();
      const payload = {
        athleteName: p.athleteName, sex: p.sex, sport: p.sport, refPerf: p.refPerf, weight: p.weight,
        rhrBase: p.rhrBase, hrvBase: p.hrvBase, ferritin: p.ferritin, hb: p.hb, cst: p.cst,
        crp: p.crp, retic: p.retic, stfr: p.stfr, sleepAlt: p.sleepAlt, trainAlt: p.trainAlt, phase: p.phase,
        bloodDone: p.bloodDone, pz: p.pz
      };
      const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
      const url = `${window.location.origin}${window.location.pathname}?p=${encoded}`;
      if (navigator.share) {
        navigator.share({ title: 'Passeport Altitude — ' + (p.athleteName || 'Athlète'), url }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => showToast('Lien du passeport copié !'));
      }
    }

    // ===== Import FIT (lecture locale, aucun envoi réseau) =====

    function fitTimeInZones(recs, hasPwr, hasSpd) {
      const p = getCur();
      let mode = null;
      if (hasPwr) mode = 'W';
      else if (hasSpd) mode = 'kmh';
      else if (p.pz && p.pz.fc && p.pz.fc.length) mode = 'fc';
      if (!mode) return null;
      const ranges = [0, 1, 2, 3, 4].map(i => plainRange(p, mode, i));
      if (ranges.some(r => !r)) return null;
      const tz = [0, 0, 0, 0, 0];
      let prev = null;
      recs.forEach(r => {
        let v = null;
        if (mode === 'W') v = r.pwr;
        else if (mode === 'kmh') v = r.speed != null ? r.speed * 3.6 : null;
        else v = r.hr;
        if (v == null || v <= 0) { prev = null; return; }
        const dt = (prev && prev.ts != null && r.ts != null) ? Math.min(5, Math.max(1, Math.round((r.ts - prev.ts) / 1000))) : 1;
        for (let i = 4; i >= 0; i--) {
          if (v >= ranges[i][0]) { tz[i] += dt; break; }
        }
        prev = r;
      });
      return tz;
    }

    function fitBuildSessions(res, fname) {
      const recs = res.records.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0));
      const sessions = res.sessions.length ? res.sessions : [{ start: res.timeCreated, elapsed: null, timer: null, dist: null, kcal: null, avgHr: null, maxHr: null, avgPwr: null, maxPwr: null }];
      return sessions.map(s => {
        let inS = recs;
        if (s.start != null) {
          const end = s.start + (s.elapsed != null ? s.elapsed * 1000 : 24 * 3600 * 1000);
          inS = recs.filter(r => r.ts != null && r.ts >= s.start - 30000 && r.ts <= end + 300000);
        }
        const hrs = inS.map(r => r.hr).filter(v => v > 0);
        const pwrs = inS.map(r => r.pwr).filter(v => v > 0);
        const alts = inS.map(r => r.alt).filter(v => v != null);
        const spds = inS.map(r => r.speed).filter(v => v > 0);
        const durS = s.timer || s.elapsed || (inS.length > 1 && inS[inS.length - 1].ts && inS[0].ts ? (inS[inS.length - 1].ts - inS[0].ts) / 1000 : 0);
        const durMin = Math.max(1, Math.round((durS > 0 ? durS : 0) / 60));
        const date = s.start || res.timeCreated || Date.now();
        const avgHr = s.avgHr != null ? s.avgHr : (hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null);
        const maxHr = s.maxHr != null ? s.maxHr : (hrs.length ? Math.max.apply(null, hrs) : null);
        const avgPwr = s.avgPwr != null ? s.avgPwr : (pwrs.length ? Math.round(pwrs.reduce((a, b) => a + b, 0) / pwrs.length) : null);
        const avgAlt = alts.length ? Math.round(alts.reduce((a, b) => a + b, 0) / alts.length) : null;
        const tz = fitTimeInZones(inS, pwrs.length > 0, spds.length > 0);
        return { fname, date, durMin, avgHr, maxHr, avgPwr, avgAlt, kcal: s.kcal, dist: s.dist, tz, env: avgAlt != null ? (avgAlt >= 1200 ? 'alt' : 'plaine') : null };
      });
    }

    let FIT_QUEUE = [];

    function fitDefaultDay() {
      return (getCur().logs || []).reduce((m, l) => Math.max(m, l.day), 0) + 1;
    }

    function handleFitFiles(ev) {
      const files = Array.from(ev.target.files || []);
      if (!files.length) return;
      let pend = files.length;
      const ok = [];
      files.forEach(f => {
        const r = new FileReader();
        r.onload = e => {
          const res = fitParse(e.target.result);
          if (!res.ok) showToast(f.name + ' : lecture FIT impossible (' + res.error + ')', 'warn');
          else {
            const ss = fitBuildSessions(res, f.name);
            if (!ss.length) showToast(f.name + ' : aucune séance détectée', 'warn');
            else ok.push(...ss);
          }
          if (--pend === 0) {
            FIT_QUEUE = FIT_QUEUE.concat(ok);
            renderFitQueue();
            if (ok.length) showToast(ok.length + ' séance(s) FIT analysée(s)', 'ok');
          }
        };
        r.onerror = () => { if (--pend === 0) renderFitQueue(); showToast(f.name + ' : fichier illisible', 'warn'); };
        r.readAsArrayBuffer(f);
      });
      ev.target.value = '';
    }

    function fitMatchedDay(s) {
      if (!s || !s.date) return null;
      const key = ts => { const d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
      const hit = (getCur().logs || []).find(l => l.date && key(l.date) === key(s.date));
      return hit ? hit.day : null;
    }

    function renderFitQueue() {
      const box = document.getElementById('fitQueue');
      if (!box) return;
      if (!FIT_QUEUE.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
      box.innerHTML = FIT_QUEUE.map((s, i) => { const md = fitMatchedDay(s); return `
        <div style="background:var(--input-bg); border:1px solid var(--border); border-radius:11px; padding:10px 12px; margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div style="font-size:0.78rem; font-weight:700;">${fitDateStr(s.date)}</div>
            <div style="font-size:0.66rem; color:var(--muted); text-align:right;">${s.fname}</div>
            ${md ? `<div class="badge badge-ok" style="flex-basis:100%; text-align:center;">Relevé matinal existant ce jour — fusion avec J${md}</div>` : ''}
          </div>
          <div style="font-size:0.73rem; color:var(--text-secondary); margin:4px 0 8px; line-height:1.55;">
            ${s.durMin} min${s.avgHr ? ' • FC moy ' + s.avgHr + ' bpm' : ''}${s.maxHr ? ' (max ' + s.maxHr + ')' : ''}${s.avgPwr ? ' • ' + s.avgPwr + ' W moy' : ''}${s.dist ? ' • ' + (s.dist / 1000).toFixed(1) + ' km' : ''}${s.kcal ? ' • ' + s.kcal + ' kcal' : ''}${s.avgAlt != null ? ' • alt. moy ' + s.avgAlt + ' m' : ''}
            <br>${fitTzStr(s)}
          </div>
          <div style="display:grid; grid-template-columns:0.8fr 0.8fr 1.1fr 1.6fr; gap:6px; align-items:end;">
            <div class="field" style="margin:0;"><label>Jour</label><input type="number" id="fitDay${i}" value="${md || fitDefaultDay()}" min="1" max="60"></div>
            <div class="field" style="margin:0;"><label>RPE</label><input type="number" id="fitRpe${i}" value="${fitDefaultRpe(s)}" min="0" max="10"></div>
            <div class="field" style="margin:0;"><label>Milieu</label>
              <select id="fitEnv${i}">
                <option value="alt"${s.env !== 'plaine' ? ' selected' : ''}>Altitude</option>
                <option value="plaine"${s.env === 'plaine' ? ' selected' : ''}>Plaine</option>
              </select>
            </div>
            <button type="button" class="btn" style="padding:9px 10px; font-size:0.74rem;" onclick="addFitSession(${i})">+ Ajouter au journal</button>
          </div>
        </div>`; }).join('');
      box.style.display = 'block';
    }

    function addFitSession(i) {
      const s = FIT_QUEUE[i];
      if (!s) return;
      const p = getCur();
      const day = parseInt(document.getElementById('fitDay' + i).value, 10) || 1;
      const rpe = Math.min(10, Math.max(0, parseInt(document.getElementById('fitRpe' + i).value, 10) || 0));
      const env = document.getElementById('fitEnv' + i).value;
      p.logs = p.logs || [];
      const prev = p.logs.find(l => l.day === day);
      const entry = prev ? Object.assign({}, prev) : { day, hypHours: 0 };
      entry.dur = s.durMin;
      entry.rpe = rpe;
      entry.srpe = s.durMin * rpe;
      entry.env = env;
      entry.fit = { date: s.date, avgHr: s.avgHr, maxHr: s.maxHr, avgPwr: s.avgPwr, kcal: s.kcal, dist: s.dist, tz: s.tz, alt: s.avgAlt };
      if (!entry.date && s.date) entry.date = s.date;
      p.demoLogs = false;
      p.logs = p.logs.filter(l => l.day !== day);
      p.logs.push(entry);
      p.logs.sort((a, b) => a.day - b.day);
      FIT_QUEUE.splice(i, 1);
      saveDB();
      renderFitQueue();
      renderLogs();
      saveAndCompute();
      const hadMorning = !!(prev && (prev.spo2 != null || prev.rhr != null || prev.hrv != null || prev.wt != null));
      showToast(hadMorning
        ? 'Séance FIT associée au relevé matinal de J' + day + ' (' + s.durMin + ' min • ' + (s.durMin * rpe) + ' UA)'
        : 'Séance FIT ajoutée à J' + day + ' (' + s.durMin + ' min • ' + (s.durMin * rpe) + ' UA)', 'ok');
    }

    let logEnv = '';
    function setLogEnv(v) {
      logEnv = v;
      document.querySelectorAll('#envPills .phase-btn').forEach(b => b.classList.toggle('active', b.dataset.env === v));
    }

    function inferEnv(l) { return l.env || ((l.alt || 0) >= 1200 ? 'alt' : 'plaine'); }

    function envStats(sess) {
      const st = { n: sess.length, dur: 0, load: 0, hrSum: 0, hrW: 0, pwrSum: 0, pwrW: 0, tz45: 0, rprSum: 0, rprW: 0 };
      sess.forEach(l => {
        const d = l.dur || 1;
        st.dur += l.dur || 0;
        st.load += l.srpe || (l.dur || 0) * (l.rpe || 0);
        if (l.fit && l.fit.avgHr) {
          st.hrSum += l.fit.avgHr * d; st.hrW += d;
          if ((l.rpe || 0) > 0) { st.rprSum += (l.fit.avgHr / l.rpe) * d; st.rprW += d; }
        }
        if (l.fit && l.fit.avgPwr) { st.pwrSum += l.fit.avgPwr * d; st.pwrW += d; }
        if (l.fit && l.fit.tz) st.tz45 += l.fit.tz[3] + l.fit.tz[4];
      });
      st.avgHr = st.hrW ? Math.round(st.hrSum / st.hrW) : null;
      st.avgPwr = st.pwrW ? Math.round(st.pwrSum / st.pwrW) : null;
      st.hrPerRpe = st.rprW ? Math.round(st.rprSum / st.rprW * 10) / 10 : null;
      st.tz45 = Math.round(st.tz45 / 60);
      return st;
    }

    function renderCompare(logs) {
      const emptyEl = document.getElementById('cmpEmpty');
      const body = document.getElementById('cmpBody');
      if (!emptyEl || !body) return;
      const sess = (logs || []).filter(l => (l.dur || 0) > 0);
      const plaine = sess.filter(l => inferEnv(l) === 'plaine');
      const alt = sess.filter(l => inferEnv(l) === 'alt');
      if (!plaine.length || !alt.length) {
        emptyEl.style.display = 'block';
        body.style.display = 'none';
        return;
      }
      emptyEl.style.display = 'none';
      body.style.display = 'block';
      const A = envStats(plaine), B = envStats(alt);
      const fmt = v => v == null ? '—' : v;
      const row = (lbl, a, b) => '<div class="cmp-row"><span class="cmp-lbl">' + lbl + '</span><span class="cmp-val">' + a + '</span><span class="cmp-val">' + b + '</span></div>';
      let g = '';
      g += row('Séances', A.n, B.n);
      g += row('Durée totale', A.dur + ' min', B.dur + ' min');
      g += row('Charge sRPE', fmt(A.load) + ' UA', fmt(B.load) + ' UA');
      g += row('FC moyenne (FIT)', A.avgHr ? A.avgHr + ' bpm' : '—', B.avgHr ? B.avgHr + ' bpm' : '—');
      g += row('Puissance moyenne (FIT)', A.avgPwr ? A.avgPwr + ' W' : '—', B.avgPwr ? B.avgPwr + ' W' : '—');
      g += row('Temps Z4–Z5', A.tz45 + ' min', B.tz45 + ' min');
      document.getElementById('cmpGrid').innerHTML = g;

      let trend = '';
      if (A.hrPerRpe && B.hrPerRpe) {
        const d = Math.round((B.hrPerRpe - A.hrPerRpe) / A.hrPerRpe * 100);
        trend += '<strong>Coût cardiaque (FC moy ÷ RPE)</strong> : plaine ' + A.hrPerRpe + ' bpm/RPE vs altitude ' + B.hrPerRpe + ' bpm/RPE, soit <strong>' + (d >= 0 ? '+' : '') + d + ' %</strong> en altitude à effort perçu égal.';
      }
      const altFit = alt.filter(l => l.fit && l.fit.avgHr && (l.rpe || 0) > 0).sort((a, b) => a.day - b.day);
      if (altFit.length >= 4) {
        const half = Math.floor(altFit.length / 2);
        const early = envStats(altFit.slice(0, half)), late = envStats(altFit.slice(half));
        if (early.hrPerRpe && late.hrPerRpe) {
          const d = Math.round((late.hrPerRpe - early.hrPerRpe) / early.hrPerRpe * 100);
          trend += (trend ? '<br>' : '') + '<strong>Évolution dans le stage (altitude)</strong> : début ' + early.hrPerRpe + ' bpm/RPE → fin ' + late.hrPerRpe + ' bpm/RPE (<strong>' + (d >= 0 ? '+' : '') + d + ' %</strong>).';
        }
      }
      const spo2Logs = (logs || []).filter(l => l.spo2 > 0);
      if (spo2Logs.length >= 4) {
        const first2 = Math.round(spo2Logs.slice(0, 2).reduce((s, l) => s + l.spo2, 0) / 2);
        const last2 = Math.round(spo2Logs.slice(-2).reduce((s, l) => s + l.spo2, 0) / 2);
        trend += (trend ? '<br>' : '') + '<strong>SpO2 matinale</strong> : ' + first2 + ' % (J' + spo2Logs[0].day + '–J' + spo2Logs[1].day + ') → ' + last2 + ' % (J' + spo2Logs[spo2Logs.length - 2].day + '–J' + spo2Logs[spo2Logs.length - 1].day + ').';
      }
      document.getElementById('cmpTrend').innerHTML = trend || 'Importe des séances FIT (FC enregistrée) et renseigne le RPE pour activer l\'analyse du coût cardiaque.';

      const vEl = document.getElementById('cmpVerdict');
      let verdict = '', color = 'var(--accent)';
      if (A.hrPerRpe && B.hrPerRpe) {
        const dTot = (B.hrPerRpe - A.hrPerRpe) / A.hrPerRpe * 100;
        if (altFit.length >= 4) {
          const half = Math.floor(altFit.length / 2);
          const early = envStats(altFit.slice(0, half)), late = envStats(altFit.slice(half));
          if (early.hrPerRpe && late.hrPerRpe) {
            const dd = (late.hrPerRpe - early.hrPerRpe) / early.hrPerRpe * 100;
            if (dd <= -3) { verdict = '<strong>Acclimatation en cours :</strong> à effort perçu égal, ta FC en altitude baisse (' + dd.toFixed(0) + ' % entre début et fin). Poursuis le volume en Z1–Z2 et hydrate-toi.'; color = 'var(--ok)'; }
            else if (dd >= 3) { verdict = '<strong>Tension qui augmente :</strong> la FC à effort égal monte dans le stage (+' + dd.toFixed(0) + ' %). Vérifie hydratation, fer et sommeil ; allège en Z1–Z2.'; color = 'var(--warn)'; }
            else { verdict = '<strong>Stable :</strong> le coût cardiaque en altitude ne bouge pas encore — donne-lui quelques jours et compare à nouveau.'; }
          }
        } else if (Math.abs(dTot) <= 5) {
          verdict = '<strong>Profil homogène :</strong> ta FC à effort perçu égal est similaire en plaine et en altitude (' + (dTot >= 0 ? '+' : '') + dTot.toFixed(0) + ' %).';
        } else {
          verdict = '<strong>Surcoût hypoxique visible :</strong> à effort perçu égal, ta FC est ' + (dTot > 0 ? dTot.toFixed(0) + ' % plus élevée' : Math.abs(dTot).toFixed(0) + ' % plus basse') + ' en altitude qu\'en plaine.';
        }
      } else {
        verdict = '<strong>Données partielles :</strong> importe des fichiers FIT (FC enregistrée) et renseigne le RPE de chaque séance pour activer l\'analyse du coût cardiaque.';
      }
      vEl.style.borderLeftColor = color;
      vEl.innerHTML = verdict;
    }

    function renderNutrition(p) {
      const box = document.getElementById('nutriFerBox');
      if (!box) return;
      const bloodEnabled = p.bloodEnabled !== false;
      const crpHigh = (p.crp || 0) > 5;
      const effectiveFerritin = crpHigh ? (p.ferritin || 0) * 0.7 : (p.ferritin || 0);
      const minOp = p.sex === 'M' ? 50 : 40;
      const cst = p.cst || 0;
      const col = { ok: 'var(--ok)', warn: 'var(--warn)', bad: 'var(--danger)', muted: 'var(--muted)' };
      const items = [];
      if (!bloodEnabled) {
        items.push(['muted', 'Bilan sanguin désactivé', 'Statut martial indisponible. Socle générique raisonnable : 40–60 mg de bisglycinate de fer le matin à jeun avec vitamine C dès J-14, à valider avec votre médecin.']);
      } else if (crpHigh) {
        items.push(['warn', 'Inflammation détectée (CRP ' + p.crp + ' mg/L) : bilan à refaire', 'La CRP fausse la ferritine — votre valeur corrigée (' + Math.round(effectiveFerritin) + ' ng/mL) est peu fiable. Refaites la prise de sang 2–3 semaines après la fin de l\'épisode avant d\'ajuster la supplémentation.']);
      } else if (effectiveFerritin < 30 || cst < 20) {
        items.push(['bad', 'Carence martiale (ferritine corrigée ' + Math.round(effectiveFerritin) + ' ng/mL)', 'Protocole : 50–100 mg de fer élémentaire + vitamine C à jeun, un jour sur deux (l\'hépcidine limite l\'absorption des prises consécutives — Stoffel, Blood 2017), pendant 8–12 semaines. Jamais avec café, thé ou produits laitiers (délai 2 h). Contrôle à 4–6 semaines : indispensable, avec avis médical.']);
      } else if (effectiveFerritin < minOp) {
        items.push(['warn', 'Réserves limites (ferritine ' + Math.round(effectiveFerritin) + ' < ' + minOp + ' ng/mL)', '40–60 mg de bisglycinate de fer le matin à jeun avec vitamine C : à démarrer dès J-14 avant le départ et à tenir tout le stage. Éviter café, thé et calcium dans les 2 h autour de la prise.']);
      } else {
        items.push(['ok', 'Réserves optimales (ferritine ' + p.ferritin + ' ng/mL)', 'Maintenir : fer héminique (viande rouge maigre, boudin, foie, poisson) + vitamine C aux repas. Si le stage dépasse 14 jours au-dessus de 2000 m, un soutien léger de 30–40 mg/j se discute avec votre médecin.']);
      }
      if (bloodEnabled && !p.bloodDone && !crpHigh && effectiveFerritin >= 30 && cst >= 20) {
        items.push(['muted', 'Bilan non renseigné', 'Statut calculé sur des valeurs indicatives — saisissez votre prise de sang dans l\'onglet Pré-stage pour un conseil réellement adapté.']);
      }
      box.innerHTML = items.map(i => '<div class="rec-item" style="border-left-color:' + col[i[0]] + ';"><h3>' + i[1] + '</h3><p>' + i[2] + '</p></div>').join('');
      renderCarbCalc();
      renderGutPlan();
    }

    let carbIntensity = 'mod';

    function setCarbIntensity(v) {
      carbIntensity = v;
      document.querySelectorAll('#carbIntPills .phase-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-int') === v));
      renderCarbCalc();
    }

    function renderCarbCalc() {
      const box = document.getElementById('carbResult');
      if (!box) return;
      const p = getCur() || {};
      const durEl = document.getElementById('carbDur');
      const wEl = document.getElementById('carbWeight');
      const hotEl = document.getElementById('carbHot');
      const dur = parseFloat(durEl ? durEl.value : '');
      const wRaw = parseFloat(wEl ? wEl.value : '');
      const weight = isFinite(wRaw) && wRaw > 0 ? wRaw : (p.weight || null);
      const hot = !!(hotEl && hotEl.checked);
      if (!isFinite(dur) || dur <= 0) {
        box.innerHTML = '<div class="empty-state"><p>Indiquez la durée prévue de l\'effort : la cible de glucides s\'affiche automatiquement. Tout est facultatif — laissez le poids vide pour utiliser celui du profil.</p></div>';
        return;
      }
      const r = Calc.carbsDuringEffort({ durationMin: dur, intensity: carbIntensity, weightKg: weight, hot: hot });
      if (!r) {
        box.innerHTML = '<div class="empty-state"><p>Durée invalide — entrez un nombre de minutes positif.</p></div>';
        return;
      }
      const fmt = (arr, unit) => arr[0] === arr[1] ? arr[0] + unit : arr[0] + '–' + arr[1] + unit;
      const kpi = (v, l) => '<div class="kpi-box"><div class="kpi-val accent">' + v + '</div><div class="kpi-lbl">' + l + '</div></div>';
      const mixTxt = r.mix === 'none'
        ? 'Séance courte : pas de glucides indispensable à l\'effort — l\'eau suffit. Une boisson légère reste utile en altitude ou par forte chaleur.'
        : r.mix === 'multi'
          ? 'Mix recommandé : <strong>glucose + fructose (2:1)</strong> — au-delà de 60 g/h, un seul sucre sature son transporteur intestinal ; la combinaison maltodextrine (ou glucose) + fructose permet d\'absorber jusqu\'à ~90 g/h (Jeukendrup 2014).'
          : 'Mix recommandé : <strong>glucose seul</strong> — boisson de l\'effort, gel ou barre suffisent à ce niveau d\'apport.';
      const notes = [];
      if (r.ultra) notes.push('Effort de plus de 4 h : visez le haut de la plage, alternez les textures (boisson + solide) et ne testez rien de nouveau le jour J.');
      if (p.sport === 'kmh') notes.push('Course à pied : tolérance digestive plus limitée qu\'à vélo — démarrez au bas de la plage et fractionnez les prises toutes les 15–20 min.');
      if (hot) notes.push('Chaleur : majorer boisson et sodium ; le besoin en glucides ne baisse pas pour autant.');
      if (weight == null) notes.push('Poids non renseigné : calcul sur la base de référence 70 kg — saisissez votre poids (profil ou champ ci-dessus) pour affiner.');
      box.innerHTML =
        '<div class="grid-2">' +
        kpi(fmt(r.gPerHour, ' g/h'), 'Glucides / heure') +
        kpi(fmt(r.totalG, ' g'), 'Total séance') +
        kpi(fmt(r.fluidsMlH, ' mL/h'), 'Boisson') +
        kpi(fmt(r.sodiumMgH, ' mg/h'), 'Sodium') +
        '</div>' +
        '<div class="rec-item" style="border-left-color:var(--accent); margin-top:10px;"><h3>' + (r.mix === 'none' ? 'Glucides facultatifs' : 'Stratégie d\'apport') + '</h3><p>' + mixTxt + '</p></div>' +
        (notes.length ? '<div class="rec-item" style="border-left-color:var(--warn); margin-top:8px;"><h3>À ajuster</h3><p>' + notes.join(' ') + '</p></div>' : '');
    }

    function gutPlanFromInputs() {
      const gv = id => { const el = document.getElementById(id); return el ? el.value : ''; };
      return Calc.gutTrainingPlan({
        startGh: parseFloat(gv('gutStart')),
        goalGh: parseFloat(gv('gutGoal')),
        sessionsPerWeek: parseInt(gv('gutSpw'), 10)
      });
    }

    function startGutPlan() {
      const p = getCur();
      const plan = gutPlanFromInputs();
      if (!plan) {
        showToast('Plan non calculable : départ ≥ 10 g/h, objectif entre 10 et 120 g/h et ≥ au départ', 'warn');
        return;
      }
      p.gutPlan = { startGh: plan.startGh, goalGh: plan.goalGh, sessionsPerWeek: plan.sessionsPerWeek, startedAt: Date.now() };
      saveDB();
      renderGutPlan();
      showToast('Protocole gut training démarré', 'ok');
    }

    function stopGutPlan() {
      const p = getCur();
      p.gutPlan = null;
      saveDB();
      renderGutPlan();
      showToast('Protocole gut training arrêté');
    }

    function renderGutPlan() {
      const box = document.getElementById('gutPlanBox');
      if (!box) return;
      const gp = (getCur() || {}).gutPlan;
      if (!gp) { box.innerHTML = ''; return; }
      const plan = Calc.gutTrainingPlan({ startGh: gp.startGh, goalGh: gp.goalGh, sessionsPerWeek: gp.sessionsPerWeek });
      if (!plan) { box.innerHTML = ''; return; }
      const currentWeek = Math.floor((Date.now() - (gp.startedAt || Date.now())) / 604800000) + 1;
      const focusTxt = { adaptation: 'Adaptation', progression: 'Progression', simulation: 'Simulation (allure course)' };
      const rows = plan.weeks.map(w => {
        const isNow = w.week === currentWeek;
        const badge = isNow ? ' <span class="badge badge-accent">en cours</span>' : (w.week < currentWeek ? ' <span class="badge badge-ok">fait</span>' : '');
        return '<div class="log-item"' + (isNow ? ' style="border-color:var(--accent); background:var(--accent-soft);"' : '') + '>' +
          '<div><strong>S' + w.week + '</strong> • ' + focusTxt[w.focus] + badge + '</div>' +
          '<div style="color:var(--text); font-weight:700;">' + w.targetGh + ' g/h</div></div>';
      }).join('');
      box.innerHTML =
        '<div class="rec-item" style="border-left-color:var(--ok);"><h3>Protocole actif : ' + plan.startGh + ' → ' + plan.goalGh + ' g/h, ' + plan.sessionsPerWeek + ' séance(s)/sem.</h3><p>Semaine courante : S' + Math.min(currentWeek, plan.weeks.length) + '. Utilisez les produits exacts de course à l\'allure prévue ; des symptômes digestifs légers font partie de l\'entraînement, réduisez d\'un cran s\'ils deviennent invalidants.</p></div>' +
        '<div style="margin-top:8px;">' + rows + '</div>' +
        '<button class="btn btn-danger" type="button" style="margin-top:10px;" onclick="stopGutPlan()">Arrêter le protocole</button>';
    }

    const SECTION_INFO = {
      nutriCarbsCalc: { t: 'Calculateur — glucides à l\'effort', h: 'Les besoins en glucides pendant l\'effort dépendent de la durée, de l\'intensité et du poids : en dessous de 45 min, l\'eau suffit ; 45–60 min : 0–30 g/h ; 1–2,5 h : 30–60 g/h ; au-delà : 60–90 g/h. L\'intensité déplace la cible dans la plage (sortie facile = bas de plage, séance dure = haut) et le poids ajuste la valeur de ±15 % autour de 70 kg. Au-delà de 60 g/h, combinez glucose et fructose (2:1) : leurs transporteurs intestinaux sont différents et complémentaires (Jeukendrup 2014). Boisson et sodium indiqués sont des repères par heure, à majorer par chaleur. Contenu éducatif fondé sur la littérature, pas un avis médical.' },
      nutriGut: { t: 'Gut training (entraînement intestinal)', h: 'L\'intestin est entraînable : s\'exposer régulièrement à des apports élevés de glucides à l\'effort augmente la vidange gastrique et l\'absorption intestinale (transporteurs SGLT1 pour le glucose, GLUT5 pour le fructose). Cela réduit les symptômes digestifs (30–70 % des coureurs d\'endurance, première cause d\'abandon en course) et fait passer la tolérance de 30–45 g/h à 60–90 g/h. Méthode : 2 séances par semaine avec les produits exacts du jour J, +10 g/h par semaine, symptômes légers normaux au début (Costa et al. 2019 ; Jeukendrup 2014).' },
      nutriHydratation: { t: 'Hydratation en altitude', h: 'En altitude, l\'air est sec et vous respirez beaucoup plus : les pertes d\'eau par la respiration peuvent approcher 2 L/j, sans compter la diurèse des premiers jours. Objectif : 2 à 3 L/j, urines claires. La déshydratation concentre le plasma : FC plus élevée, performance réduite, maux de tête pris à tort pour du mal aigu, et KPI du dashboard faussés.' },
      nutriGlucides: { t: 'Glucides & énergie', h: 'En hypoxie, le corps puise davantage dans les glucides et dépense plus au repos, alors que l\'appétit baisse (dérégulation leptine/ghréline). Visez 6–8 g/kg/j (jusqu\'à 8–10 en grosse charge), une collation glucides + protéines dans l\'heure post-séance, et 30–60 g/h sur les sorties longues. Le déficit énergétique est le principal frein nutritionnel à l\'acclimatation (RED-S).' },
      nutriFer: { t: 'Fer & bilan sanguin', h: 'La carte « Fer » s\'adapte automatiquement à votre dernière prise de sang saisie dans l\'onglet Pré-stage : carence (ferritine < 30 ou CST < 20 %), réserves limites (< 50 H / 40 F), ou réserves optimales. Le fer conditionne la synthèse d\'hémoglobine : c\'est LE facteur limitant des gains d\'altitude. Vitamine C booste son absorption, café/thé/calcium la bloquent pendant ~2 h. Toute supplémentation forte se fait avec avis médical.' },
      nutriReperes: { t: 'Repères & précautions', h: 'Rappel des seuils utilisés par l\'app (ferritine, CST, CRP) et des précautions : jamais de supplémentation à forte dose sans bilan ni avis médical. Ces conseils sont éducatifs, basés sur la littérature (consensus Iron and the athlete, BJSM 2019 ; Stoffel et al., Blood 2017 ; ACSM), pas un avis médical personnalisé.' },
      identite: { t: 'Identité & Profil Aérobie', h: 'C\'est ta fiche d\'identité sportive : nom, discipline (vélo ou course), performances de référence en plaine (PMA en watts ou VMA en km/h), poids, FC de repos et VFC de référence. Ces valeurs servent de base à tous les calculs de l\'app : elles sont en plaine, au repos, en forme. Renseigne-les soigneusement, elles conditionnent les zones et le score d\'aptitude.' },
      zonesPlaine: { t: 'Mes zones en plaine', h: 'Ici tu peux saisir tes zones personnalisées en plaine : puissance (watts), vitesse (km/h) ou fréquence cardiaque (bpm) pour chaque zone Z1 à Z5. Si tu ne remplis rien, l\'app les estime automatiquement à partir de ta PMA ou VMA. Ces zones servent de référence pour les calculs en altitude et pour classer tes séances importées (FIT).' },
      sites: { t: 'Sites Références & Profil PiO2', h: 'Choisis ton site d\'altitude parmi les presets (Prémanon, Font-Romeu, Tignes, Sierra Nevada LHTL…) : l\'app calcule la pression d\'oxygène inspiré (PiO2) correspondante et détecte automatiquement ton protocole (LHTH : tout en altitude, ou LHTL : dormir haut, s\'entraîner bas). Le profil de montagne montre où se situent ton sommeil et tes séances.' },
      sang: { t: 'Bilan Sanguin & Réserves en Fer', h: 'Renseigne ta dernière prise de sang : ferritine (réserves de fer), hémoglobine, coefficient de saturation de la transferrine (CST), réticulocytes, sTfR et CRP (inflammation). L\'app calcule un statut martial : le fer est LA matière première des globules rouges qui transportent l\'O2. Des réserves insuffisantes = stage en altitude inefficace. Toute supplémentation se discute avec un médecin.' },
      zonesPhase: { t: 'Zones & Calibration terrain', h: 'En altitude, ton endurance diminue : ces zones sont tes zones de plaine recalibrées pour l\'altitude et la phase du stage (aiguë, transition, acclimatée). Elles existent en 3 unités : vitesse ou puissance selon ta discipline, et fréquence cardiaque. Utilise-les pour calibrer tes séances sur le terrain.' },
      calibration: { t: 'Calibration terrain (J2)', h: 'Le J2 du stage, fais 10 minutes à allure Z2 de plaine et note ta SpO2 à l\'effort et la dérive de ta FC par rapport à la plaine. Ces deux mesures personalisent le modèle : la perte aérobie devient la tienne, pas une moyenne théorique. Active la case pour appliquer la correction.' },
      questionnaires: { t: 'Questionnaires pré-stage', h: 'Trois questionnaires courts : l\'indice de Hooper (sommeil, stress, fatigue, douleurs — sur 7), le PSS-4 (stress perçu de la semaine) et tes antécédents (mal aigu des montagnes, maladie récente, sommeil court). Ils alimentent le score d\'aptitude : un stress ou une fatigue élevés avant le départ augmentent le risque de malologie en altitude.' },
      bilanDepart: { t: 'Bilan avant départ', h: 'Synthèse automatique de ta préparation : score d\'aptitude global, réserves de fer, questionnaires et conseils d\'altitude par paliers (déconseillée, modérée, classique, haute). C\'est la photo à regarder avant de réserver ton stage.' },
      releve: { t: 'Relevé Matinal & Charge', h: 'Le geste quotidien : chaque matin, note ta SpO2, ta FC de repos, ta VFC, ton poids, les heures d\'hypoxie et tes symptômes (Lake Louise). Le soir, ajoute la séance : durée, RPE (ressenti de l\'effort de 0 à 10) et le milieu (plaine ou altitude). La charge sRPE = durée × RPE. Ta série de suivi grandit d\'un jour à chaque relevé et retombe à zéro si tu sautes un jour.' },
      fit: { t: 'Import Séances FIT', h: 'Si ta montre ou ton compteur (Garmin, Wahoo, Polar, Coros…) exporte des fichiers .fit, importe-les ici : l\'app lit la durée, la FC moyenne et max, la puissance, la distance et l\'altitude, et calcule ton temps dans chaque zone. La séance se place sur le jour de ton choix avec son milieu (plaine ou altitude). Tout est lu localement sur ton téléphone, rien n\'est envoyé sur Internet. Astuce : dans Garmin Connect, activité → roue dentée → « Exporter au format FIT ».' },
      courbe: { t: 'Courbe Tactile d\'Acclimatation', h: 'Le graphique de ton acclimatation : SpO2 (qui monte), FC de repos (qui descend) et charge d\'entraînement jour par jour. Touche la courbe pour inspecter une journée, tape une légende pour masquer/afficher une série. Une SpO2 qui remonte et une FC qui se stabilise = ton corps s\'adapte.' },
      acclimProgress: { t: 'Progression du Score d\'Acclimatation', h: 'Cette courbe retrace le score d\'acclimatation (0–100) recalculé jour par jour à partir de toutes tes métriques croisées (SpO2, FC repos, VFC, Lake Louise, poids, dose hypoxique, régularité). Une courbe qui monte = ton corps s\'adapte progressivement à l\'altitude. La pastille indique la variation entre le premier et le dernier point.' },
      compareProfiles: { t: 'Comparaison Inter-Profils', h: 'Sélectionne deux athlètes pour comparer leurs scores unifiés côte à côte : indice global d\'aptitude (qui relie biologie, forme, signaux du jour et acclimatation), score d\'acclimatation, et chaque composante détaillée. Idéal pour un coach qui suit plusieurs sportifs.' },
      comparatif: { t: 'Comparatif Acclimatation — Plaine vs Altitude', h: 'Cette carte compare tes séances réalisées en plaine et en altitude. Le chiffre clé : le coût cardiaque (FC moyenne ÷ RPE). En début de stage, ta FC est plus élevée qu\'en plaine à effort égal : c\'est le surcoût hypoxique. Au fil des jours, s\'il redescend, c\'est le signe que tu acclimates. Il faut des séances des deux milieux (saisies ou importées en FIT) pour l\'activer.' },
      indicateurs: { t: 'Indicateurs Stage & Alertes Terrain', h: 'Tes KPI du stage : SpO2 moyenne, évolution de la FC de repos, VFC, poids et symptômes Lake Louise, avec des alertes automatiques (fatigue autonome, mal aigu, perte de poids, inflammation). Une alerte n\'est pas un diagnostic : c\'est un signal pour lever le pied ou en parler à un encadrant.' },
      dose: { t: 'Dose Hypoxique (Garvican-Lewis)', h: 'La dose hypoxique cumule tes heures passées en altitude (km·h). La littérature (Garvican-Lewis) montre que le gain d\'hémoglobine devient notable à partir d\'environ 400 km·h, avec une cible optimale de 600 à 1000 km·h sur un stage. Cette valeur reste une estimation.' },
      surcomp: { t: 'Surcompensation Retour Plaine', h: 'Le retour en plaine est la phase la plus intéressante : pendant ~14 jours, ta masse d\'hémoglobine reste élevée alors que le coût de l\'effort chute. C\'est la fenêtre pour viser tes performances (courses, records, compétitions). L\'app t\'indique les moments clés de cette fenêtre.' },
      bilanPre: { t: 'Bilan avant départ (résumé)', h: 'Résumé compact de ton bilan avant le départ : verdict global et points bloquants ou de vigilance. Le détail complet (sang, questionnaires, conseils par palier d\'altitude) est dans l\'onglet Pré-stage : le bouton de la carte y mène directement.' },
      planning: { t: 'Planning du stage', h: 'Le déroulé type de ton stage semaine par semaine : arrivée et acclimatation (Z1–Z2 uniquement), montée de charge, affûtage et retour. Un repère de structure, à adapter à ton plan d\'entraînement.' },
      charge7: { t: 'Charge & Risque (7–28 j)', h: 'La charge d\'entraînement (durée × RPE) des 7 derniers jours, compar\u00e9e \u00e0 la semaine pr\u00e9c\u00e9dente, avec deux indicateurs de risque : la monotonie de Foster (charges 7 j trop uniformes = risque de surcharge, vigilant au-dessus de 2) et l\'ACWR (charge aiguë 7 j / chronique 28 j, zone s\u00fbre 0,8\u20131,3 ; au-dessus de 1,5 le risque de blessure augmente). En altitude, r\u00e9duis la charge de 20 \u00e0 30 % les premiers jours.' },
      checklist: { t: 'Checklist Préparation Stage', h: 'Les tâches à ne pas oublier avant et pendant le stage : bilan sanguin, supplémentation en fer (J-14), hyperhydratation, test J2, etc. Coche au fur et à mesure — l\'état est sauvegardé par profil.' },
      calendrier: { t: 'Calendrier chronologique', h: 'Ton suivi mois par mois sur les vraies dates : chaque case montre un point vert (relev\u00e9 matinal fait) et une pastille par s\u00e9ance \u2014 verte en altitude, bleue en plaine, en pointill\u00e9s quand les donn\u00e9es viennent d\'un fichier FIT (pos\u00e9 automatiquement \u00e0 sa date de r\u00e9alisation). Touche un jour pour voir le d\u00e9tail et corriger le milieu (altitude/plaine) d\'une s\u00e9ance si n\u00e9cessaire : le comparatif plaine/altitude se met \u00e0 jour.' },
      archives: { t: 'Historique des stages', h: 'Quand un stage est termin\u00e9, archive-le : toutes ses journ\u00e9es sont sauvegard\u00e9es ici et le journal repart \u00e0 z\u00e9ro pour le stage suivant. L\'app compare automatiquement le stage en cours au pr\u00e9c\u00e9dent (jours relev\u00e9s, charge sRPE, SpO2 moyenne, dose hypoxique, sympt\u00f4mes) pour visualiser tes progr\u00e8s d\'un stage \u00e0 l\'autre. Les archives restent dans ce navigateur : pense \u00e0 la sauvegarde JSON.' },
      reglages: { t: 'Réglages & Données', h: 'Gestion des profils (créer, changer, supprimer), exports (CSV, sauvegarde JSON complète, lien de partage), thème clair/sombre et statut du service worker. En cas d\'affichage figé après une mise à jour, utilise « Réparer ici » : ça purge le cache et recharge l\'app. Pense à télécharger une sauvegarde JSON régulièrement : tes données ne vivent que dans ce navigateur.' },
      aPropos: { t: 'À propos & Limites', h: 'L\'app est un outil de suivi et de préparation, pas un dispositif médical : toutes les valeurs affichées (perte aérobie, gain d\'hémoglobine, score d\'aptitude…) sont des estimations issues de modèles publiés, recalculées sur ton appareil. Aucune donnée ne quitte ton téléphone. Pour toute décision de santé, parle-en à un médecin.' }
    };

    function showSectionInfo(key) {
      const s = SECTION_INFO[key];
      if (s) openInfoSheet(s.t, '<p style="margin:0 0 8px; line-height:1.6;">' + s.h + '</p>');
    }

    function openScoreSheet(key) {
      const b = scoreBreakdowns;
      if (!b) return;
      const colOf = pts => pts.indexOf('−') === 0 ? 'var(--danger)' : (pts === '100' || pts.indexOf('+') === 0 ? 'var(--ok)' : 'var(--accent)');
      const row = f => '<div class="rec-item" style="border-left-color:' + colOf(String(f.pts)) + ';"><h3>' + f.label + ' <span style="float:right; color:' + colOf(String(f.pts)) + ';">' + f.pts + '</span></h3><p>' + f.detail + '</p></div>';
      const intro = t => '<p style="margin:0 0 10px; line-height:1.6;">' + t + '</p>';
      const fin = (label, val) => '<div class="rec-item" style="border-left-color:var(--accent);"><h3>' + label + '</h3><p><strong>' + val + '</strong> — indicateur de suivi et d\'aide à la discussion, pas un avis médical.</p></div>';
      if (key === 'bio') {
        if (!b.bio) { openInfoSheet('Notation — Indice Départ (biologie)', intro('Active le bilan sanguin (onglet Pré-stage) et renseigne une prise de sang pour débloquer cette notation : ferritine, CST, hémoglobine et CRP alimentent un indice sur 100.')); return; }
        openInfoSheet('Notation — Indice Départ (biologie)',
          intro('Chaque ligne ajoute ou retire des points : socle +15, ferritine jusqu\'à +45, CST jusqu\'à +15, hémoglobine jusqu\'à +15, CRP élevée −10. Seuils usuels en médecine du sport (ferritine ≥ 50 H / 40 F, CST 25–50 %).') +
          b.bio.factors.map(row).join('') +
          fin('Score final', b.bio.score + ' %'));
      } else if (key === 'day') {
        const bareme = '<div class="rec-item" style="border-left-color:var(--muted);"><h3>Barème complet</h3><p>Socle 100 · SpO2 &lt; 90 % : −25 · FC repos ≥ +8 bpm : −25 · VFC ≥ −0,50 vs base : −20 · Lake Louise ≥ 4 : −30 · Lake Louise = 3 : −15 · Poids ≤ −1,5 % : −20 · Sommeil &lt; 5 h : −15 · &lt; 6,5 h : −10 · ACWR ≥ 1,50 : −20 · ACWR ≥ 1,30 : −12 · Monotonie ≥ 2 : −8.</p></div>';
        if (!b.day) { openInfoSheet('Notation — Aptitude du jour (acclimatation)', intro('Pas encore de relevé matinal : remplis au moins un champ du journal (SpO2, FC repos, VFC ou poids) pour activer ce score. Le sommeil, la charge récente (ACWR, monotonie) et les symptômes croisent ensuite ces données.') + bareme); return; }
        openInfoSheet('Notation — Aptitude du jour (acclimatation)',
          intro('Ce score croise toutes tes métriques du moment : oxygénation, système autonome, symptômes, poids, sommeil et charge d\'entraînement (ACWR, monotonie). Chaque signal négatif retire des points, et les pénalités s\'additionnent.') +
          b.day.factors.map(row).join('') +
          fin('Score du jour', b.day.score + ' %') +
          bareme);
      } else if (key === 'quest') {
        openInfoSheet('Notation — Forme (questionnaires pré-stage)',
          intro('Hooper (sommeil, stress, fatigue, douleurs sur 7) et PSS-4 (stress perçu) évaluent ta forme déclarée ; les antécédents (mal aigu, maladie récente, dette de sommeil) pèsent aussi. Rien n\'est pénalisé tant que ce n\'est pas renseigné.') +
          b.quest.factors.map(row).join('') +
          fin('Score final', b.quest.score + ' %'));
      } else if (key === 'acclim') {
        const bareme = '<div class="rec-item" style="border-left-color:var(--muted);"><h3>Barème complet</h3><p>7 composantes à poids égal : tendance SpO₂ (3 derniers vs 3 premiers), tendance FC repos, tendance VFC, tendance Lake Louise, stabilité du poids, dose hypoxique cumulée (cible 600–1000 km·h), régularité sur 7 jours. Chaque composante manquante est exclue et listée, jamais remplacée par une valeur fictive.</p></div>';
        if (!b.acclim || b.acclim.score == null) { openInfoSheet('Notation — Acclimatation (tendances)', intro('Il faut au moins 2 relevés pour calculer les tendances. Continue le rituel du matin : chaque relevé affine le score d\'acclimatation.') + bareme); return; }
        const subRows = b.acclim.subscores.map(s => row({ label: s.label, pts: s.value + '/100', detail: s.detail })).join('');
        const missRows = (b.acclim.missing || []).map(m => '<div class="rec-item" style="border-left-color:var(--muted);"><h3>' + m.label + ' : non disponible</h3><p>' + m.howToComplete + '</p></div>').join('');
        openInfoSheet('Notation — Acclimatation (tendances)',
          intro('Ce score mesure si ton corps s\'adapte à l\'altitude en croisant les <strong>tendances</strong> de toutes tes métriques (pas seulement le dernier jour) : SpO₂ qui monte, FC repos qui descend, VFC qui remonte, symptômes qui baissent, poids stable, dose hypoxique qui progresse.') +
          subRows + missRows +
          fin('Score d\'acclimatation', b.acclim.score + ' %') +
          bareme);
      } else if (key === 'global') {
        let html;
        if (b.global && b.global.components) {
          html = intro('L\'indice global unifié relie <strong>toutes les métriques</strong> de l\'app en 4 composantes pondérées : <strong>Biologie</strong> (départ, 25 %), <strong>Forme</strong> (questionnaires, 15 %), <strong>Signaux du jour</strong> (30 %) et <strong>Acclimatation</strong> (tendances, 30 %). Si une composante est manquante, les poids sont redistribués sur les autres.');
          b.global.components.forEach(c => {
            if (c.value != null) html += row({ label: c.label, pts: c.value + ' %', detail: 'poids appliqué : ' + (c.weightApplied || 0) + ' % — détail via la pastille correspondante' });
            else html += '<div class="rec-item" style="border-left-color:var(--muted);"><h3>' + c.label + ' : non disponible</h3><p>Composante exclue du calcul, poids redistribué sur les autres.</p></div>';
          });
          if (b.global.verdict) html += '<div class="rec-item" style="border-left-color:var(--accent);"><h3>' + b.global.verdict.label + '</h3><p>' + b.global.verdict.text + '</p></div>';
          html += fin('Indice global unifié', b.global.score + ' %');
        } else {
          html = intro('L\'indice global combine ton <strong>Indice Départ</strong> (biologie) et ta <strong>Forme</strong> (questionnaires) : indice global = Indice Départ − pénalité de forme. En parallèle, l\'aptitude du jour suit ton acclimatation en croisant SpO2, FC repos, VFC, poids, sommeil, symptômes et charge.');
          if (b.bio) html += row({ label: 'Indice Départ (biologie)', pts: b.bio.score + ' %', detail: 'détail via la pastille « Départ »' });
          else html += '<div class="rec-item" style="border-left-color:var(--muted);"><h3>Indice Départ : non calculé</h3><p>Bilan sanguin désactivé ou non renseigné — l\'app se base alors sur les questionnaires seuls.</p></div>';
          html += row({ label: 'Forme (questionnaires)', pts: b.quest.score + ' %', detail: 'Hooper + PSS-4 + antécédents — détail via la pastille « Forme »' });
          if (b.global.questPenalty > 0) html += row({ label: 'Pénalité de forme appliquée', pts: '−' + b.global.questPenalty, detail: 'soustraite de l\'Indice Départ pour donner l\'indice global' });
          if (b.day) html += row({ label: 'Aptitude du jour (acclimatation)', pts: b.day.score + ' %', detail: 'croisement quotidien des métriques — détail via la pastille « Jour »' });
          if (b.acclim && b.acclim.score != null) html += row({ label: 'Acclimatation (tendances)', pts: b.acclim.score + ' %', detail: 'progression sur la durée du stage — détail via la pastille « Acclim. »' });
          html += fin('Indice global actuel', (b.global.aptitude !== null && b.global.aptitude !== undefined ? b.global.aptitude + ' %' : '--'));
        }
        openInfoSheet('Notation — Indice global d\'Aptitude', html);
      }
    }
    // ===== v52 : validation des saisies =====
    const LOG_RANGES = [
      { id: 'logSpo2', label: 'SpO2', min: 75, max: 100 },
      { id: 'logRhr', label: 'FC repos', min: 30, max: 130 },
      { id: 'logHrv', label: 'VFC (RMSSD ms)', min: 15, max: 250 },
      { id: 'logWeight', label: 'Poids', min: 35, max: 150 }
    ];

    function updateInputWarnings() {
      const box = document.getElementById('logWarn');
      if (!box) return;
      const msgs = [];
      LOG_RANGES.forEach(r => {
        const el = document.getElementById(r.id);
        if (!el || el.value === '') return;
        const v = parseFloat(el.value);
        if (Number.isNaN(v)) return;
        if (v < r.min || v > r.max) msgs.push(r.label + ' à ' + v + ' : valeur hors de la plage attendue (' + r.min + '–' + r.max + '). Vérifie la saisie ou l’appareil de mesure.');
      });
      const spo2El = document.getElementById('logSpo2');
      const spo2 = parseFloat(spo2El && spo2El.value);
      if (!Number.isNaN(spo2) && spo2 > 0 && spo2 < 80) msgs.push('SpO2 < 80 % : repos complet, hydratation et surveillance toutes les 6 h ; avis médical si la valeur reste basse.');
      if (msgs.length) {
        box.innerHTML = '⚠️ ' + msgs.join('<br>⚠️ ');
        box.classList.add('show');
      } else {
        box.classList.remove('show');
        box.innerHTML = '';
      }
    }

    // ===== v52 : encodeur FIT (export séance) =====

    function exportLastFit() {
      const p = getCur();
      const logs = (p.logs || []).filter(l => (l.dur || 0) > 0);
      if (!logs.length) { showToast('Aucune séance à exporter', 'warn'); return; }
      const l = logs[logs.length - 1];
      const bytes = fitBuildSession(l, p);
      if (!bytes) { showToast('Séance vide', 'warn'); return; }
      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'seance-J' + l.day + '-' + (p.athleteName || 'athlete').replace(/\s+/g, '_') + '.fit';
      a.click();
      showToast('Fichier FIT de J' + l.day + ' téléchargé (' + l.dur + ' min)', 'ok');
    }

    // ===== v52 : rapport de stage =====
    function stageStats(logs) {
      const ls = logs || [];
      if (!ls.length) return null;
      const n = ls.length;
      const sSpo2 = ls.filter(l => l.spo2 != null);
      const rhrVals = ls.map(l => l.rhr).filter(v => v != null);
      const two = a => Math.round(a.reduce((s, v) => s + v, 0) / Math.min(2, a.length));
      return {
        days: n,
        load: ls.reduce((s, l) => s + (l.srpe || 0), 0),
        dur: ls.reduce((s, l) => s + (l.dur || 0), 0),
        avgSpo2: sSpo2.length ? Math.round(sSpo2.reduce((s, l) => s + l.spo2, 0) / sSpo2.length * 10) / 10 : null,
        spo2First: sSpo2.length ? two(sSpo2.slice(0, 2).map(l => l.spo2)) : null,
        spo2Last: sSpo2.length ? two(sSpo2.slice(-2).map(l => l.spo2)) : null,
        rhrFirst: rhrVals.length ? rhrVals[0] : null,
        rhrLast: rhrVals.length ? rhrVals[rhrVals.length - 1] : null,
        maxLls: Math.max.apply(null, ls.map(l => l.lls || 0)),
        kmh: Math.round(ls.reduce((s, l) => s + ((l.alt || 0) / 1000) * (l.hypHours != null ? l.hypHours : 24), 0))
      };
    }

    function buildReportHtml() {
      const p = getCur();
      const logs = p.logs || [];
      const st = stageStats(logs);
      let h = '<div class="report-doc">';
      h += '<h1>Rapport de stage — ' + (p.athleteName || 'Athlète') + '</h1>';
      h += '<div style="font-size:0.72rem; color:#475569;">Généré le ' + new Date().toLocaleDateString('fr-FR') + ' • Passeport Altitude Pro • ' + APP_VERSION + '</div>';
      h += '<h2>Contexte</h2>';
      h += '<table class="report-table"><tr><th>Site sommeil</th><th>Site séance</th><th>Protocole</th><th>Phase</th><th>Discipline</th></tr>';
      h += '<tr><td>' + (p.sleepAlt || '—') + ' m</td><td>' + (p.trainAlt || '—') + ' m</td><td>' + (((p.sleepAlt || 0) - (p.trainAlt || 0)) >= 400 ? 'LHTL' : 'LHTH') + '</td><td>Phase ' + (p.phase || 1) + '</td><td>' + (p.sport === 'kmh' ? 'Course à pied' : 'Cyclisme') + '</td></tr></table>';
      if (!st) {
        h += '<div class="report-verdict">Aucun relevé enregistré : le rapport sera complet une fois le journal rempli.</div>';
      } else {
        h += '<h2>Indicateurs clés</h2><div class="report-kpis">';
        const kpi = (v, lbl) => '<div class="report-kpi"><b>' + v + '</b><span>' + lbl + '</span></div>';
        h += kpi(st.days, 'Jours relevés');
        h += kpi(st.avgSpo2 != null ? st.avgSpo2 + ' %' : '—', 'SpO2 moyenne');
        h += kpi(st.spo2First != null && st.spo2Last != null ? ((st.spo2Last - st.spo2First >= 0 ? '+' : '') + (st.spo2Last - st.spo2First) + ' pts') : '—', 'SpO2 début → fin');
        h += kpi(st.rhrFirst != null && st.rhrLast != null ? ((st.rhrLast - st.rhrFirst >= 0 ? '+' : '') + (st.rhrLast - st.rhrFirst) + ' bpm') : '—', 'FC repos début → fin');
        h += kpi(st.load + ' UA', 'Charge sRPE');
        h += kpi(st.kmh + ' km·h', 'Dose hypoxique');
        h += kpi('+' + Math.min(6.5, (st.kmh || 0) * 0.005).toFixed(1) + ' %', 'Gain Hbmass estimé');
        h += kpi(st.dur + ' min', 'Durée totale');
        h += kpi(st.maxLls + '/12', 'Lake Louise max');
        h += '</div>';

        /* Scores unifiés : acclimatation (tendances) + indice global */
        const acclimR = Calc.computeAcclimatationScore(p, logs.filter(l => l && l.demo !== true));
        const globalR = Calc.computeGlobalAptitude(p, logs.filter(l => l && l.demo !== true));
        if (acclimR && acclimR.score != null) {
          h += '<h2>Score d\'Acclimatation (tendances)</h2><div class="report-kpis">';
          h += kpi(acclimR.score + ' %', 'Score global');
          h += kpi(acclimR.verdict ? acclimR.verdict.label : '—', 'Verdict');
          h += kpi(acclimR.coverage + ' %', 'Couverture données');
          acclimR.subscores.forEach(s => { h += kpi(s.value + '/100', s.label); });
          h += '</div>';
        }
        if (globalR && globalR.score != null) {
          h += '<h2>Indice Global d\'Aptitude (unifié)</h2><div class="report-kpis">';
          h += kpi(globalR.score + ' %', 'Indice global');
          h += kpi(globalR.verdict ? globalR.verdict.label : '—', 'Verdict');
          globalR.components.forEach(c => {
            h += kpi(c.value != null ? c.value + ' %' : '—', c.label + (c.value != null ? ' (' + (c.weightApplied || 0) + ' %)' : ' (non dispo)'));
          });
          h += '</div>';
        }
        h += '<h2>Suivi journalier</h2>';
        h += '<table class="report-table"><tr><th>Jour</th><th>SpO2 %</th><th>FC repos</th><th>VFC ms</th><th>Poids kg</th><th>Durée min</th><th>RPE</th><th>UA</th><th>LL</th><th>Milieu</th></tr>';
        logs.forEach(l => {
          h += '<tr><td>J' + l.day + '</td><td>' + (l.spo2 != null ? l.spo2 : '—') + '</td><td>' + (l.rhr != null ? l.rhr : '—') + '</td><td>' + (l.hrv != null ? hrvMs(l.hrv) : '—') + '</td><td>' + (l.wt != null ? l.wt : '—') + '</td><td>' + (l.dur || 0) + '</td><td>' + (l.rpe || 0) + '</td><td>' + (l.srpe || 0) + '</td><td>' + (l.lls || 0) + '</td><td>' + (l.env === 'plaine' ? 'plaine' : 'altitude') + '</td></tr>';
        });
        h += '</table>';
        const sess = logs.filter(l => (l.dur || 0) > 0);
        const plaine = sess.filter(l => inferEnv(l) === 'plaine');
        const alt = sess.filter(l => inferEnv(l) === 'alt');
        h += '<h2>Surcompensation retour plaine (J+1 → J+21)</h2>';
        h += '<table class="report-table"><tr><th>Période</th><th>État (estimation)</th><th>Recommandation</th></tr>'
          + '<tr><td>J+1 → J+3</td><td>Hbmass encore élevée, coût de l’effort en baisse</td><td>Reprise progressive, volume Z1–Z2</td></tr>'
          + '<tr><td>J+4 → J+10</td><td>Creux de surcompensation</td><td>Éviter les compétitions clés</td></tr>'
          + '<tr><td>J+12 → J+21</td><td>Fenêtre optimale</td><td>Objectifs de performance prioritaires</td></tr></table>';
        h += '<h2>Comparatif plaine / altitude</h2>';
        if (plaine.length && alt.length) {
          const A = envStats(plaine), B = envStats(alt);
          h += '<table class="report-table"><tr><th></th><th>Plaine</th><th>Altitude</th></tr>';
          h += '<tr><td>Séances</td><td>' + A.n + '</td><td>' + B.n + '</td></tr>';
          h += '<tr><td>Charge sRPE</td><td>' + A.load + ' UA</td><td>' + B.load + ' UA</td></tr>';
          h += '<tr><td>FC moyenne (FIT)</td><td>' + (A.avgHr ? A.avgHr + ' bpm' : '—') + '</td><td>' + (B.avgHr ? B.avgHr + ' bpm' : '—') + '</td></tr>';
          h += '<tr><td>Temps Z4–Z5</td><td>' + A.tz45 + ' min</td><td>' + B.tz45 + ' min</td></tr></table>';
          if (A.hrPerRpe && B.hrPerRpe) {
            const d = Math.round((B.hrPerRpe - A.hrPerRpe) / A.hrPerRpe * 100);
            h += '<div class="report-verdict">Coût cardiaque (FC moy ÷ RPE) : ' + A.hrPerRpe + ' bpm/RPE en plaine vs ' + B.hrPerRpe + ' bpm/RPE en altitude, soit ' + (d >= 0 ? '+' : '') + d + ' % à effort perçu égal.</div>';
          }
        } else {
          h += '<div class="report-verdict">Comparatif non activable : il faut des séances des deux milieux (plaine et altitude), saisies ou importées en FIT.</div>';
        }
      }
      h += '<div class="report-note">Document généré localement à partir des relevés saisis. Toutes les valeurs (dose hypoxique, coût cardiaque, gains estimés) restent des estimations issues de modèles publiés : ce rapport ne constitue pas un avis médical. Toute décision de santé ou de supplémentation se discute avec un médecin.</div>';
      h += '</div>';
      return h;
    }

    function openStageReport() {
      document.getElementById('reportContent').innerHTML = buildReportHtml();
      document.getElementById('reportOverlay').classList.add('open');
      document.body.classList.add('report-mode');
      closeSheets();
    }

    function closeStageReport() {
      document.getElementById('reportOverlay').classList.remove('open');
      document.body.classList.remove('report-mode');
    }

    // ===== v52 : historique multi-stages =====
    function archiveStage() {
      const p = getCur();
      const logs = p.logs || [];
      if (!logs.length) { showToast('Aucun stage à archiver (journal vide)', 'warn'); return; }
      p.archives = p.archives || [];
      p.archives.push({
        label: 'Stage du ' + new Date().toLocaleDateString('fr-FR'),
        closedAt: new Date().toISOString(),
        site: (p.sleepAlt || 0) + ' / ' + (p.trainAlt || 0) + ' m',
        logs: logs
      });
      p.logs = [];
      p.demoLogs = false;
      document.getElementById('logDay').value = 1;
      saveDB();
      renderLogs();
      renderArchives();
      saveAndCompute();
      showToast('Stage archivé (' + logs.length + ' jours) — journal remis à zéro', 'ok');
    }

    function deleteArchive(i) {
      const p = getCur();
      if (!p.archives || !p.archives[i]) return;
      if (!confirm('Supprimer définitivement ce stage archivé ?')) return;
      p.archives.splice(i, 1);
      saveDB();
      renderArchives();
    }

    function renderArchives() {
      const list = document.getElementById('archivesList');
      if (!list) return;
      const p = getCur();
      const arch = p.archives || [];
      if (!arch.length) {
        list.innerHTML = '<div class="empty-state"><p>Aucun stage archivé pour l’instant. À la fin d’un stage, archive-le ici : le journal repart à zéro et tu gardes toutes les données du stage.</p></div>';
      } else {
        list.innerHTML = arch.map((a, i) => {
          const st = stageStats(a.logs);
          return '<div class="arch-row"><div><b>' + a.label + '</b><div class="sub">' + st.days + ' jours • ' + st.load + ' UA • SpO2 moy ' + (st.avgSpo2 != null ? st.avgSpo2 + ' %' : '—') + ' • ' + st.kmh + ' km·h • ' + a.site + '</div></div><button class="log-del" onclick="deleteArchive(' + i + ')" aria-label="Supprimer ce stage archivé">×</button></div>';
        }).join('');
      }
      const cmp = document.getElementById('archiveCompare');
      if (!cmp) return;
      if (arch.length >= 1) {
        const cur = stageStats(p.logs || []);
        const prev = stageStats(arch[arch.length - 1].logs);
        const row = (lbl, a, b) => '<div class="cmp-row"><span class="cmp-lbl">' + lbl + '</span><span class="cmp-val">' + a + '</span><span class="cmp-val">' + b + '</span></div>';
        const fmt = (v, u) => v == null ? '—' : (v + (u || ''));
        let g = '<div style="font-size:0.82rem; font-weight:700; text-transform:uppercase; letter-spacing:0.6px; color:var(--text-secondary); margin-bottom:8px;">Comparaison : stage précédent vs stage en cours</div>';
        g += row('Jours relevés', fmt(prev.days), fmt(cur ? cur.days : null));
        g += row('Charge sRPE', fmt(prev.load, ' UA'), fmt(cur ? cur.load : null, ' UA'));
        g += row('SpO2 moyenne', fmt(prev.avgSpo2, ' %'), fmt(cur ? cur.avgSpo2 : null, ' %'));
        g += row('Dose hypoxique', fmt(prev.kmh, ' km·h'), fmt(cur ? cur.kmh : null, ' km·h'));
        g += row('Lake Louise max', fmt(prev.maxLls, '/12'), fmt(cur ? cur.maxLls : null, '/12'));
        cmp.innerHTML = g;
        cmp.style.display = 'block';
      } else {
        cmp.style.display = 'none';
        cmp.innerHTML = '';
      }
    }

    // ===== v53 : calendrier chronologique =====
    let calCursor = null;

    function logDateMs(l) {
      if (l.date) return l.date;
      if (l.fit && l.fit.date) return l.fit.date;
      return null;
    }

    function calKey(d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function calShift(n) {
      if (!calCursor) calCursor = new Date();
      calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + n, 1);
      renderCalendar();
    }

    function calToday() {
      calCursor = new Date();
      renderCalendar();
    }

    function renderCalendar() {
      const grid = document.getElementById('calGrid');
      const title = document.getElementById('calTitle');
      if (!grid || !title) return;
      const logs = getCur().logs || [];
      if (!calCursor) calCursor = new Date();
      const byKey = {};
      let undated = 0;
      logs.forEach(l => {
        const ms = logDateMs(l);
        if (!ms) { undated++; return; }
        const k = calKey(new Date(ms));
        (byKey[k] = byKey[k] || []).push(l);
      });
      const y = calCursor.getFullYear(), m = calCursor.getMonth();
      title.textContent = calCursor.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      const first = new Date(y, m, 1);
      const start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
      const todayK = calKey(new Date());
      let html = '';
      for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const k = calKey(d);
        const cls = 'cal-cell' + (d.getMonth() !== m ? ' out' : '') + (k === todayK ? ' today' : '');
        const dayLogs = byKey[k] || [];
        let marks = '';
        dayLogs.forEach(l => {
          if (l.spo2) marks += '<span class="cal-dot" title="Relev\u00e9 matinal"></span>';
          if ((l.dur || 0) > 0) {
            const env = inferEnv(l);
            marks += '<span class="cal-chip ' + (env === 'alt' ? 'c-alt' : 'c-plaine') + (l.fit ? ' c-fit' : '') + '" title="S\u00e9ance ' + (env === 'alt' ? 'altitude' : 'plaine') + ' \u2014 ' + l.dur + ' min">' + l.dur + '\u2032</span>';
          }
        });
        html += '<div class="' + cls + '" onclick="calOpen(\'' + k + '\')" role="button" aria-label="Journ\u00e9e du ' + d.toLocaleDateString('fr-FR') + '"><div class="cal-num">' + d.getDate() + '</div>' + (marks ? '<div style="display:flex; flex-wrap:wrap; gap:3px; align-items:center;">' + marks + '</div>' : '') + '</div>';
      }
      grid.innerHTML = html;
      const note = document.getElementById('calNote');
      if (note) {
        if (undated > 0) {
          note.style.display = 'block';
          note.innerHTML = '\u26a0\ufe0f ' + undated + ' relev\u00e9(s) sans date r\u00e9elle (saisis avant la v53). <button type="button" class="btn-outline" onclick="calDateAll()">Les dater automatiquement (dernier jour = aujourd\u2019hui)</button>';
        } else {
          note.style.display = 'none';
          note.innerHTML = '';
        }
      }
    }

    function calDateAll() {
      const p = getCur();
      const logs = p.logs || [];
      const need = logs.filter(l => !logDateMs(l));
      if (!need.length) { renderCalendar(); return; }
      const lastDay = Math.max.apply(null, logs.map(l => l.day || 1));
      const base = Date.now() - (lastDay - 1) * 86400000;
      logs.forEach(l => {
        if (!logDateMs(l)) l.date = base + ((l.day || 1) - 1) * 86400000;
      });
      saveDB();
      renderCalendar();
      renderLogs();
      showToast('Relev\u00e9s dat\u00e9s \u2014 J' + lastDay + ' = aujourd\u2019hui', 'ok');
    }

    function calOpen(k) {
      const p = getCur();
      const logs = (p.logs || []).filter(l => { const ms = logDateMs(l); return ms && calKey(new Date(ms)) === k; });
      const d = new Date(k + 'T12:00:00');
      const title = 'Journ\u00e9e du ' + d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      if (!logs.length) {
        openInfoSheet(title, '<p style="margin:0; line-height:1.6;">Aucune donn\u00e9e enregistr\u00e9e ce jour-l\u00e0.</p>');
        return;
      }
      let h = '';
      logs.forEach(l => {
        const idx = p.logs.indexOf(l);
        if (l.spo2) {
          h += '<div style="margin-bottom:12px;"><strong style="font-size:0.8rem; color:var(--text);">Relev\u00e9 matinal (J' + l.day + ')</strong><div style="font-size:0.76rem; color:var(--text-secondary); line-height:1.6;">SpO2 ' + l.spo2 + ' % \u2022 FC repos ' + l.rhr + ' bpm \u2022 VFC ' + hrvMs(l.hrv) + ' ms \u2022 Poids ' + l.wt + ' kg \u2022 Lake Louise ' + (l.lls || 0) + '/12' + (l.llsSleep != null ? ' (sommeil ' + l.llsSleep + '/3)' : '') + (l.sleepH != null ? ' • ' + l.sleepH + ' h de sommeil' : '') + ' \u2022 ' + (l.hypHours != null ? l.hypHours : 24) + ' h hypoxie \u00e0 ' + (l.alt || p.sleepAlt) + ' m</div></div>';
        }
        if ((l.dur || 0) > 0) {
          const env = inferEnv(l);
          h += '<div style="margin-bottom:12px;"><strong style="font-size:0.8rem; color:var(--text);">S\u00e9ance (J' + l.day + ')</strong><div style="font-size:0.76rem; color:var(--text-secondary); line-height:1.6;">' + l.dur + ' min \u2022 RPE ' + (l.rpe || 0) + ' \u2022 ' + (l.srpe || 0) + ' UA';
          if (l.fit) {
            h += '<br>Donn\u00e9es FIT : FC moy ' + (l.fit.avgHr || '\u2014') + ' bpm (max ' + (l.fit.maxHr || '\u2014') + ')' + (l.fit.avgPwr ? ' \u2022 ' + l.fit.avgPwr + ' W moy' : '') + (l.fit.kcal ? ' \u2022 ' + l.fit.kcal + ' kcal' : '') + (l.fit.dist ? ' \u2022 ' + (l.fit.dist / 1000).toFixed(1) + ' km' : '') + (l.fit.alt != null ? ' \u2022 altitude moyenne ' + l.fit.alt + ' m' : '');
          }
          h += '</div><div style="display:flex; align-items:center; gap:8px; margin-top:6px; flex-wrap:wrap;"><span class="badge ' + (env === 'alt' ? 'badge-ok' : 'badge-accent') + '">' + (env === 'alt' ? 'Altitude' : 'Plaine') + '</span><button type="button" class="btn-outline" onclick="calSetEnv(' + idx + ',\'' + (env === 'alt' ? 'plaine' : 'alt') + '\')">Corriger : s\u00e9ance en ' + (env === 'alt' ? 'plaine' : 'altitude') + '</button></div></div>';
        }
      });
      openInfoSheet(title, h);
    }

    function calSetEnv(idx, env) {
      const p = getCur();
      const l = (p.logs || [])[idx];
      if (!l) return;
      l.env = env;
      saveDB();
      renderCalendar();
      renderLogs();
      closeSheets();
      showToast('S\u00e9ance de J' + l.day + ' marqu\u00e9e en ' + (env === 'alt' ? 'altitude' : 'plaine'), 'ok');
    }

    function exportCSV() {
      const p = getCur();
      const logs = p.logs || [];
      if (logs.length === 0) { showToast('Aucune journée à exporter'); return; }
      const header = 'Athlete;Jour;Altitude_Sommeil_m;SpO2_pct;FC_Repos_bpm;VFC_ms;Poids_kg;Heures_Hypoxie;Duree_min;RPE;sRPE_UA;Score_Lake_Louise;Sommeil_Lake_Louise_0_3;Dose_hypoxique_kmh;Milieu;FC_Moy_bpm;FC_Max_bpm;Puissance_Moy_W\n';
      const rows = logs.map(l =>
        `"${p.athleteName}";${l.day};${l.alt || p.sleepAlt};${l.spo2 != null ? l.spo2 : ''};${l.rhr != null ? l.rhr : ''};${l.hrv != null ? hrvMs(l.hrv) : ''};${l.wt != null ? l.wt : ''};${l.hypHours != null ? l.hypHours : ''};${l.dur};${l.rpe};${l.srpe};${l.lls};${l.llsSleep != null ? l.llsSleep : ''};${(((l.alt || p.sleepAlt) / 1000) * (l.hypHours != null ? l.hypHours : 24)).toFixed(1)};${l.env === 'plaine' ? 'plaine' : (l.env || '')};${l.fit && l.fit.avgHr ? l.fit.avgHr : ''};${l.fit && l.fit.maxHr ? l.fit.maxHr : ''};${l.fit && l.fit.avgPwr ? l.fit.avgPwr : ''}`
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
      kpiHrv: ['VFC (RMSSD, ms)', 'Valeur brute du RMSSD en millisecondes (variabilité de la fréquence cardiaque), mesurée au réveil. Une baisse marquée vs votre baseline de plaine (≈ 5 % ou plus) indique un stress autonomique : alléger la charge.'],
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
          updateInputWarnings();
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
        openInfoSheet(z.name, `${z.desc}<br><br>Plage en altitude : <strong>${z.altStr}</strong>${z.paceStr ? '<br>Autres repères : ' + z.paceStr : ''}<br><br>Repère d'entraînement indicatif, ajusté par le modèle de perte aérobie (estimation). Ce n'est pas une prescription : validez vos intensités avec votre entraîneur.`);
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

      document.getElementById('logDay').addEventListener('input', () => { updateMorningHints(); quickLogRender(); });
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

      initPreStage();

      if (p.onboardVersion !== ONBOARD_VERSION) setTimeout(startOnboarding, 600);
    }

    window.addEventListener('DOMContentLoaded', () => {
      document.body.classList.add('booting');
      loadDB();
      updateInputWarnings();
      renderArchives();
      renderCalendar();
      fillCompareSelects();
      const ld = document.getElementById('logDate');
      if (ld && !ld.value) ld.value = new Date().toISOString().slice(0, 10);
      document.addEventListener('input', e => {
        if (e.target && LOG_RANGES.some(r => r.id === e.target.id)) updateInputWarnings();
      });
      document.addEventListener('click', e => {
        const b = e.target.closest('.info-dot');
        if (b) { if (b.dataset.scoresec) openScoreSheet(b.dataset.scoresec); else showSectionInfo(b.dataset.sec); }
      });
      const vEl = document.getElementById('appVersion');
      if (vEl) vEl.textContent = 'Version ' + APP_VERSION;
      const subEl = document.getElementById('brandSub');
      if (subEl) subEl.textContent = 'Hypoxic Telemetry Lab · ' + APP_VERSION;
      if (detectForceDark()) {
        document.getElementById('brandSub').textContent += ' ⚠';
        if (!sessionStorage.getItem('fdBannerDismissed')) {
          document.getElementById('fdBanner').classList.add('show');
        }
      }
      const swEl = document.getElementById('swStatus');
      if (swEl && 'serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(regs => {
          const c = regs.length && regs[0].active ? 'actif' : 'aucun';
          swEl.textContent = 'Service worker : ' + c;
        }).catch(() => { swEl.textContent = 'Service worker : inconnu'; });
      }
      initUx();
      requestAnimationFrame(() => setTimeout(() => {
        document.body.classList.remove('booting');
        const splash = document.getElementById('splashScreen');
        if (splash) splash.classList.add('hidden');
      }, 500));
      /* Ripple au clic sur les boutons .btn */
      document.addEventListener('click', e => {
        const btn = e.target.closest && e.target.closest('.btn');
        if (!btn) return;
        const r = btn.getBoundingClientRect();
        const d = Math.max(r.width, r.height);
        const s = document.createElement('span');
        s.className = 'ripple';
        s.style.width = s.style.height = d + 'px';
        s.style.left = (e.clientX - r.left - d / 2) + 'px';
        s.style.top = (e.clientY - r.top - d / 2) + 'px';
        btn.appendChild(s);
        setTimeout(() => s.remove(), 600);
      });
    });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      if (navigator.serviceWorker.controller) {
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (refreshing) return;
          refreshing = true;
          window.location.reload();
        });
      }
    }
