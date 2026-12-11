    const STORE_KEY = 'alt_passport_db_v10';
    const APP_VERSION = 'v144';
    /* v109 : changelog utilisateur, affiché dans Réglages → Données locales */
    const CHANGELOG = [
      { v: 'v144', t: "Analyse : les 13 cartes sont regroupées en 3 sous-onglets — « Mon état » (scores, aptitude, charge, surcompensation), « Mon évolution » (fil du stage, profil d'altitude, courbes, calendrier), « Mon historique » (archives, comparaison de profils) — le sous-onglet choisi est mémorisé" },
      { v: 'v142', t: "Première ouverture : une notice explique la routine des missions journalières (consulter la check-list chaque jour) — fermée par « J'ai compris », affichée une seule fois" },
      { v: 'v140', t: "Lisibilité : missions journalières cliquables (chaque donnée à remplir envoie sur la bonne carte), badges « n à faire » parlants, titres de cartes reformulés en verbes d'action — le message d'ouverture devient la check-list du jour" },
      { v: 'v138', t: "Message de phase à l'ouverture : objectif et données à remplir selon que tu es en pré-stage, pendant ou après le stage (+ bloc objectif permanent sur la Mission du jour)" },
      { v: 'v137', t: "Pré-stage passe de l'ambre à l'or doré : plus aucune confusion possible avec le corail de Nutrition, chaque page garde sa couleur dédiée" },
      { v: 'v136', t: "Une couleur dédiée par page : Analyse passe en framboise, chaque section (glacier, ambre, vert, framboise, corail, ardoise) est unique et reconnaissable d'un coup d'œil" },
      { v: 'v135', t: "Dernières touches : série Sommeil en corail dans les courbes d'acclimatation, pastilles colorées de famille derrière les icônes de cartes" },
      { v: 'v134', t: "Couleurs de famille pour identifier les sections en un clin d'œil : liseré ambre sur Pré-stage, vert sur Journal, glacier sur Analyse, corail sur Nutrition, ardoise sur Réglages — et l'onglet actif se teinte de sa couleur" },
      { v: 'v133', t: "Couleur sémantique : phase aiguë ambre / transition glacier / acclimatée vert (points de phase dans Mission et Planning, conseils teintés, bandes de courbes), étage haute altitude > 2500 m en corail (profil d'altitude et badges d'import)" },
      { v: 'v132', t: "Polish visuel : Mission du jour mise en avant (carte héros, bordure glacier), icônes 3D à la place des emojis-icônes, échelle typo unifiée, mode soleil plus contrasté" },
      { v: 'v131', t: "Correctif zip Garmin Connect : les archives contiennent des .fit.gz imbriqués, désormais décompressés en deux temps (zip puis gzip)" },
      { v: 'v130', t: "Import universel : GPX et TCX en plus du FIT, archives .zip et .gz décompressées dans le navigateur, glisser-déposer sur la zone d'import — tout reste 100 % local" },
      { v: 'v129', t: "Dates du stage affichées dans la Mission du jour et le Planning (fini le « pourquoi J7 ? »), bouton « ce n'est pas mon stage » pour effacer les dates en un clic et revenir au mode hors stage" },
      { v: 'v127', t: "Conseil du jour scientifique dans la Mission : séance + altitude de sommeil recommandées selon tes données (MAM Lake Louise → pas d'ascension, fatigue FCR/VFC/sommeil → repos, ACWR Gabbett 2016 → réduire, monotonie Foster → varier, règles d'ascension WMS 2019), avec justifications visibles" },
      { v: 'v125', t: "Badges « données manquantes » permanents aussi sur Zones en plaine et Sites de référence ; altitudes des sites à 0 par défaut (= non renseigné)" },
      { v: 'v123', t: "Le badge « données manquantes » du profil s'affiche en permanence (pré-stage, stage, post-stage, même sans stage planifié)" },
      { v: 'v121', t: "Correctif : pendant le stage, le badge « données manquantes » s'affiche bien sur Quick-Log matin et Relevé Matinal (les données de démonstration et les anciens stages ne masquent plus le manque du jour)" },
      { v: 'v119', t: "Badges aussi sur la barre d'onglets ; bilan sanguin vide par défaut (plus de valeurs indicatives) pour afficher le badge « données manquantes » tant que la prise de sang n'est pas saisie" },
      { v: 'v117', t: 'Guidage par phase : planning en rouge tant que les dates ne sont pas remplies, badges oranges sur les blocs incomplets selon la phase (pré-stage / stage / post-stage), signal vert ou rouge sur les alertes d\'analyse quand un seuil change' },
      { v: 'v115', t: 'Cartes repliées par défaut : seuls les titres s\'affichent, clic sur le titre ou la flèche pour déplier (état mémorisé)' },
      { v: 'v113', t: 'Suivi post-stage compact : saisie par date précise (comme pour les séances), échelles 1 à 5 avec libellés textuels (très mauvaise → très bonne)' },
      { v: 'v111', t: 'Suivi post-stage jour par jour (forme, jambes) dans Surcompensation Retour Plaine : pic de forme personnel détecté, mémorisé d\'un stage à l\'autre pour bien placer tes prochaines courses' },
      { v: 'v110', t: 'Import d\u2019une archive de stage (le pendant de l\u2019export), sommeil dans la courbe d\u2019acclimatation, tuto 11 étapes, alerte nuit courte dans la mission, saveDB robuste (stockage plein signalé), raccourcis PWA' },
      { v: 'v109', t: 'Mission du jour (copilote quotidien), lexique des sigles, récap de la journée dans le Journal, groupes thématiques dans Analyse, export d\u2019un stage archivé en JSON' },
      { v: 'v108', t: 'Courbes d\u2019acclimatation superposées entre stages + vitesse d\u2019acclimatation, FCR nocturne auto depuis les fichiers FIT, profil d\u2019altitude du stage' },
      { v: 'v107', t: 'Parcours athlète automatisé en tests, correction du sommet détecté' },
      { v: 'v106', t: 'Courbe d\u2019acclimatation plus lisible, score réservé aux phases en altitude' },
      { v: 'v102 à v105', t: 'Import FIT massif pilotable (barre de progression, anti-doublons), détection de stage à partir des séances' },
      { v: 'v100', t: 'Tuto guidé en 10 étapes avec Voltige' }
    ];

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
    let chartVis = [true, true, true, false];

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
        rhrBase: 48, hrvBase: 4.4, ferritin: '', hb: '', cst: '', crp: '', retic: '', stfr: '',
        sleepAlt: 0, trainAlt: 0, phase: 1, calActive: false, calSpo2: 90, calHrDrift: 8,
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

      /* v118 : plus de valeurs indicatives dans le bilan sanguin — les profils qui
         n'avaient jamais saisi leur bilan (bloodDone false + valeurs d'origine) passent en vide */
      const OLD_BLOOD_DEFAULTS = { ferritin: 65, hb: 14.8, cst: 28, crp: 1.2, retic: 1.1, stfr: 1.4 };
      Object.values(db.profiles).forEach(pr => {
        if (pr && typeof pr === 'object' && !pr.bloodDone
          && Object.keys(OLD_BLOOD_DEFAULTS).every(k => pr[k] === OLD_BLOOD_DEFAULTS[k])) {
          Object.keys(OLD_BLOOD_DEFAULTS).forEach(k => { pr[k] = ''; });
        }
        /* v124 : les anciens profils restés sur le site par défaut (1850 m) passent à 0 = non renseigné,
           sauf si l'utilisateur a déjà choisi son site (presets ou curseur) */
        if (pr && typeof pr === 'object' && !pr.altTouched && pr.sleepAlt === 1850 && pr.trainAlt === 1850) {
          pr.sleepAlt = 0; pr.trainAlt = 0;
        }
      });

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
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(db));
      } catch (e) {
        /* v110 : quota localStorage dépassé ou stockage bloqué — ne pas perdre silencieusement les données */
        try {
          errorLog.push({ t: new Date().toISOString(), msg: 'saveDB: ' + String(e && e.message || e) });
          showToast('Sauvegarde impossible (stockage plein ?) — exporte une sauvegarde JSON depuis Réglages', 'warn');
        } catch (_) {}
      }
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

    /* ===== Suivi post-stage — pic de forme personnel (saisie par date) ===== */
    const POST_PEAK_DAYS = 21;
    const POST_PEAK_LABELS = {
      f: ['Très mauvaise', 'Mauvaise', 'Moyenne', 'Bonne', 'Très bonne'],
      j: ['Très lourdes', 'Lourdes', 'Normales', 'Fraîches', 'Très fraîches']
    };
    function postLogData(p) {
      const pl = (p.postLog && (p.postLog.byDate || p.postLog.days)) ? p.postLog : { anchor: '', byDate: {} };
      if (!pl.byDate) {
        pl.byDate = {};
        const d1 = pl.anchor ? new Date(pl.anchor + 'T00:00:00') : null;
        if (d1 && !isNaN(d1.getTime()) && pl.days) {
          Object.keys(pl.days).forEach(k => {
            const off = parseInt(k, 10);
            if (off >= 1 && off <= POST_PEAK_DAYS) {
              pl.byDate[new Date(d1.getTime() + off * 86400000).toISOString().slice(0, 10)] = pl.days[k];
            }
          });
        }
        delete pl.days;
      }
      return pl;
    }
    function postPeakOffsets(p) {
      const pl = postLogData(p);
      const d1 = p.planEnd ? new Date(p.planEnd + 'T00:00:00') : null;
      const raw = [];
      if (d1 && !isNaN(d1.getTime())) {
        Object.keys(pl.byDate).forEach(iso => {
          const dt = new Date(iso + 'T00:00:00');
          const e = pl.byDate[iso];
          if (isNaN(dt.getTime()) || !e || e.f == null || e.j == null) return;
          const d = Math.round((dt - d1) / 86400000);
          if (d >= 1 && d <= POST_PEAK_DAYS) raw[d] = e.f + e.j;
        });
      }
      return raw;
    }
    function postPeakStats(p) {
      const raw = postPeakOffsets(p);
      const nDays = raw.filter(v => v != null).length;
      let peak = null, score = null, smooth = null, win = null;
      if (nDays >= 3) {
        const sm = [];
        for (let d = 1; d <= POST_PEAK_DAYS; d++) {
          const vals = [raw[d - 1], raw[d], raw[d + 1]].filter(v => v != null);
          sm[d] = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
        }
        smooth = sm;
        peak = 1;
        for (let d = 2; d <= POST_PEAK_DAYS; d++) {
          if (sm[d] != null && (sm[peak] == null || sm[d] > sm[peak] + 1e-9)) peak = d;
        }
        score = raw[peak];
        win = [Math.max(1, peak - 1), Math.min(POST_PEAK_DAYS, peak + 1)];
      }
      return { raw, smooth, nDays, peak, score, win };
    }
    function savePostSens() {
      const p = getCur();
      const date = document.getElementById('postDate').value;
      const f = parseInt(document.getElementById('postForme').value, 10);
      const j = parseInt(document.getElementById('postJambes').value, 10);
      if (!date) { showToast('Choisis d\'abord la date de la sensation', 'warn'); return; }
      if (!f || !j) { showToast('Renseigne ta forme et tes jambes (1 à 5)', 'warn'); return; }
      const pl = postLogData(p);
      pl.byDate[date] = { f: f, j: j };
      pl.anchor = p.planEnd || '';
      p.postLog = pl;
      saveDB();
      document.getElementById('postForme').value = '';
      document.getElementById('postJambes').value = '';
      renderPostPeak();
      showToast('Sensation enregistrée le ' + new Date(date + 'T00:00:00').toLocaleDateString('fr-FR'), 'ok');
    }
    function deletePostDay(iso) {
      const p = getCur();
      const pl = postLogData(p);
      if (!pl.byDate || !pl.byDate[iso]) return;
      delete pl.byDate[iso];
      p.postLog = pl;
      saveDB();
      renderPostPeak();
    }
    function memorizePostPeak() {
      const p = getCur();
      const st = postPeakStats(p);
      if (!st.peak) { showToast('Remplis au moins 3 jours de sensations (forme + jambes) pour mémoriser un pic', 'warn'); return; }
      p.peakHistory = p.peakHistory || [];
      p.peakHistory.push({
        label: p.planEnd ? 'Stage terminé le ' + new Date(p.planEnd + 'T00:00:00').toLocaleDateString('fr-FR') : 'Stage du ' + new Date().toLocaleDateString('fr-FR'),
        peakDay: st.peak, winA: st.win[0], winB: st.win[1], score: st.score, nDays: st.nDays,
        savedAt: new Date().toISOString()
      });
      saveDB();
      renderPostPeak();
      showToast('Pic mémorisé : J+' + st.peak + ' — il servira de repère pour tes prochains stages', 'ok');
    }
    function deletePostPeak(i) {
      const p = getCur();
      if (!p.peakHistory || !p.peakHistory[i]) return;
      if (!confirm('Supprimer ce pic de forme mémorisé ?')) return;
      p.peakHistory.splice(i, 1);
      saveDB();
      renderPostPeak();
    }
    function clearPostLog() {
      if (!confirm('Effacer les sensations post-stage saisies ?')) return;
      const p = getCur();
      p.postLog = { anchor: p.planEnd || '', byDate: {} };
      saveDB();
      renderPostPeak();
    }
    function renderPostPeak() {
      const box = document.getElementById('postPeakBox');
      if (!box) return;
      const p = getCur() || {};
      const pl = postLogData(p);
      const st = postPeakStats(p);
      const DAY = 86400000;
      const d1 = p.planEnd ? new Date(p.planEnd + 'T00:00:00') : null;
      const hasDates = d1 && !isNaN(d1.getTime());
      const offsetOf = iso => {
        if (!hasDates) return null;
        const dt = new Date(iso + 'T00:00:00');
        return isNaN(dt.getTime()) ? null : Math.round((dt - d1) / DAY);
      };
      const now = new Date();
      const todayISO = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      const dateEl = document.getElementById('postDate');
      if (dateEl && !dateEl.value) dateEl.value = todayISO;
      let h = '';
      const hist = p.peakHistory || [];
      if (hist.length) {
        const avg = Math.round(hist.reduce((a, x) => a + x.peakDay, 0) / hist.length);
        h += '<div class="rec-item" style="border-left-color:var(--ok); margin-bottom:8px;"><p style="margin:0; font-size:0.74rem; line-height:1.5;">';
        if (hist.length === 1) h += 'Ton stage précédent : pic de forme à <strong>J+' + hist[0].peakDay + '</strong>';
        else h += 'Tes ' + hist.length + ' derniers stages : pic de forme en moyenne à <strong>J+' + avg + '</strong>';
        h += ' — vise cette fenêtre pour placer tes prochaines courses clés.</p>';
        h += '<div style="margin-top:6px; display:flex; flex-direction:column; gap:4px;">';
        hist.forEach((x, i) => {
          h += '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:0.72rem;">'
            + '<span>' + x.label + ' : <strong>J+' + x.peakDay + '</strong> (fenêtre J+' + x.winA + ' → J+' + x.winB + ', sensations ' + x.score + '/10)</span>'
            + '<button type="button" class="btn-outline" style="padding:1px 8px; font-size:0.68rem;" onclick="deletePostPeak(' + i + ')">✕</button></div>';
        });
        h += '</div></div>';
      }
      if (st.peak) {
        h += '<div class="rec-item" style="border-left-color:var(--accent); margin-bottom:8px;"><p style="margin:0; font-size:0.74rem; line-height:1.5;">Pic de forme estimé ce stage : <strong>J+' + st.peak + '</strong> — fenêtre favorable <strong>J+' + st.win[0] + ' → J+' + st.win[1] + '</strong> (meilleures sensations ' + st.score + '/10, sur ' + st.nDays + ' jour(s) saisi(s)).</p></div>';
      } else if (st.nDays > 0) {
        h += '<p style="font-size:0.72rem; color:var(--muted); margin:0 0 8px; line-height:1.5;">Enregistre au moins <strong>3 jours</strong> (forme + jambes) pour que l\'app estime ton pic de forme.</p>';
      }
      if (st.nDays) {
        h += '<div style="display:flex; align-items:flex-end; gap:2px; height:44px; margin:4px 0 2px;">';
        for (let d = 1; d <= POST_PEAK_DAYS; d++) {
          const v = (st.smooth && st.smooth[d] != null) ? st.smooth[d] : st.raw[d];
          if (v == null) { h += '<div style="flex:1; height:3px; background:var(--border); border-radius:2px;"></div>'; continue; }
          const pct = Math.max(8, Math.round((v / 10) * 100));
          const isPeak = st.peak === d;
          h += '<div title="J+' + d + '"' + (isPeak ? ' style="flex:1; height:' + pct + '%; border-radius:2px 2px 0 0; background:var(--ok);"' : ' style="flex:1; height:' + pct + '%; border-radius:2px 2px 0 0; background:var(--accent); opacity:0.55;"') + '></div>';
        }
        h += '</div>';
        h += '<div style="display:flex; justify-content:space-between; font-size:0.62rem; color:var(--muted); margin-bottom:10px;"><span>J+1</span><span>J+10</span><span>J+21</span></div>';
      }
      const keys = Object.keys(pl.byDate || {}).sort();
      if (keys.length) {
        h += '<div style="display:flex; flex-direction:column; gap:4px; margin-top:2px;">';
        keys.forEach(iso => {
          const e = pl.byDate[iso];
          const off = offsetOf(iso);
          const inWin = off != null && off >= 1 && off <= POST_PEAK_DAYS;
          const lbl = new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
          h += '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:0.72rem;' + (iso === todayISO ? ' background:var(--accent-soft); border-radius:8px; padding:3px 6px; margin:0 -6px;' : '') + '">'
            + '<span><strong>' + lbl + '</strong>' + (inWin ? ' <span style="color:var(--accent); font-weight:700;">J+' + off + '</span>' : ' <span style="color:var(--muted);">(hors fenêtre J+1 → J+21)</span>')
            + ' · Forme ' + e.f + '/5' + (POST_PEAK_LABELS.f[e.f - 1] ? ' (' + POST_PEAK_LABELS.f[e.f - 1] + ')' : '')
            + ' · Jambes ' + e.j + '/5' + (POST_PEAK_LABELS.j[e.j - 1] ? ' (' + POST_PEAK_LABELS.j[e.j - 1] + ')' : '') + '</span>'
            + '<button type="button" class="btn-outline" style="padding:1px 8px; font-size:0.68rem;" onclick="deletePostDay(\'' + iso + '\')">✕</button></div>';
        });
        h += '</div>';
      }
      h += '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">';
      if (st.peak) h += '<button type="button" class="btn btn-secondary" style="padding:6px 12px; font-size:0.72rem;" onclick="memorizePostPeak()">📌 Mémoriser ce pic pour les prochains stages</button>';
      if (keys.length) h += '<button type="button" class="btn-outline" style="padding:6px 12px; font-size:0.72rem;" onclick="clearPostLog()">Effacer les saisies</button>';
      h += '</div>';
      if (!hasDates) h += '<p style="font-size:0.66rem; color:var(--muted); margin:8px 0 0;">Astuce : renseigne les dates du stage (onglet Profil) pour situer chaque sensation par rapport au retour (J+1 → J+21).</p>';
      box.innerHTML = h;
    }
    /* ===== v117 : guidage par phase — badges sur les cartes (données manquantes / corrections) ===== */
    let NUDGE_STATE = {};
    function setCardNudge(id, n, level, tip) {
      NUDGE_STATE[id] = (n && level) ? { n: n, level: level } : null;
      const card = document.getElementById(id);
      if (!card) return;
      const h2 = card.querySelector('h2');
      if (!h2) return;
      let b = h2.querySelector('.card-nudge');
      if (!n || !level) { if (b) b.remove(); return; }
      if (!b) {
        b = document.createElement('span');
        const dot = h2.querySelector('.info-dot');
        h2.insertBefore(b, dot);
      }
      b.className = 'card-nudge nudge-' + level;
      /* v140 : badge parlant — « 2 à faire » au lieu du chiffre seul ; vert = signal positif */
      b.textContent = (level === 'green') ? '✓' : n + ' à faire';
      if (tip) b.title = tip;
    }

    /* v118 : reporte les badges des cartes sur les boutons de la barre d'onglets.
       Un élément tableau imbriqué = un seul bloc (ex. Quick-Log et Relevé Matinal
       signalent la même donnée) ; l'onglet compte des blocs, pas des champs. */
    const TAB_NUDGE_CARDS = [
      [0, ['cardIdentite', 'cardZonesPlaine', 'cardSitesRef']],
      [1, ['cardPlanning', 'bloodCard', 'cardQuest']],
      [2, [['quickLogCard', 'cardMatin'], 'trainCard', 'cardIndicateurs']],
      [3, ['cardSurcomp']]
    ];
    function renderTabNudges(scSet) {
      document.querySelectorAll('nav button[data-tab]').forEach(btn => {
        const idx = parseInt(btn.dataset.tab, 10);
        const conf = TAB_NUDGE_CARDS.find(c => c[0] === idx);
        let b = btn.querySelector('.tab-nudge');
        if (!conf) { if (b) b.remove(); return; }
        let n = 0, red = false, orange = false, green = false;
        conf[1].forEach(item => {
          const ids = Array.isArray(item) ? item : [item];
          let sev = null;
          ids.forEach(id => {
            if (id === 'cardPlanning') { if (!scSet && !sev) sev = 'orange'; return; }
            const st = NUDGE_STATE[id];
            if (!st) return;
            if (st.level === 'red' || !sev || (st.level === 'orange' && sev === 'green')) sev = st.level;
          });
          if (sev) {
            n++;
            if (sev === 'red') red = true; else if (sev === 'orange') orange = true; else green = true;
          }
        });
        if (!n) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement('span'); btn.appendChild(b); }
        b.className = 'tab-nudge nudge-' + (red ? 'red' : orange ? 'orange' : 'green');
        b.textContent = String(n);
      });
    }

    function renderPhaseNudges() {
      const p = getCur() || {};
      const sc = stageCtx();
      const planning = document.getElementById('cardPlanning');
      if (planning) planning.classList.toggle('card-nudge-crit', !sc.set);
      ['cardIdentite', 'cardZonesPlaine', 'cardSitesRef', 'cardQuest', 'bloodCard', 'quickLogCard', 'cardMatin', 'trainCard', 'cardSurcomp', 'cardIndicateurs'].forEach(id => setCardNudge(id, 0));
      /* v123 : les données de profil guident quelle que soit la phase (pré, pendant, post, sans stage) */
      const nIdent = ['athleteName', 'sport', 'sex', 'refPerf', 'weight', 'rhrBase', 'hrvBase'].filter(f => !p[f]).length;
      if (nIdent) setCardNudge('cardIdentite', nIdent, 'orange', 'Données manquantes dans Identité & Profil');
      /* v124 : zones en plaine et sites de référence guident aussi quelle que soit la phase —
         les zones ne comptent comme calibrées que si elles sont saisies manuellement, et une
         altitude à 0 (position par défaut du curseur) compte comme non renseignée */
      const pzArr = (p.pz && p.pz[p.sport || 'W']) || [];
      const nz = [0, 1, 2, 3, 4].filter(i => !(pzArr[i] && pzArr[i][0] > 0 && pzArr[i][1] > 0)).length;
      if (nz) setCardNudge('cardZonesPlaine', nz, 'orange', 'Zones en plaine non calibrées (à saisir dans Zones & Allures)');
      const nSites = ['sleepAlt', 'trainAlt'].filter(f => !(p[f] > 0)).length;
      if (nSites) setCardNudge('cardSitesRef', nSites, 'orange', 'Sites de référence (altitudes) à renseigner');
      if (!sc.set) { renderTabNudges(false); return; }
      const logs = p.logs || [];
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const sameDay = t => {
        if (t == null) return false;
        const d = (typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t)) ? new Date(t + 'T12:00:00') : new Date(t);
        return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
      };
      /* v121 : le relevé « du jour » se juge sur la date — jamais sur les logs de démo
         ni sur ceux d'un ancien stage qui porteraient le même numéro de jour */
      const realLogs = logs.filter(l => l && l.demo !== true);
      const todayLog = realLogs.find(l => sameDay(logDateMs(l)))
        || (sc.phase === 'during' ? realLogs.find(l => !logDateMs(l) && l.day === sc.day) : null);
      if (sc.phase === 'pre') {
        if (p.bloodEnabled !== false && !p.bloodDone && !(p.ferritin && p.hb && p.cst)) setCardNudge('bloodCard', 1, 'orange', 'Bilan sanguin à renseigner (ou à désactiver si non fait)');
        const q = p.q || {};
        const qDone = ['h1', 'h2', 'h3', 'h4', 's1', 's2', 's3', 's4', 'a1', 'a2', 'a3'].some(k => q[k] !== undefined && q[k] !== '');
        if (!qDone) setCardNudge('cardQuest', 1, 'orange', 'Questionnaires pré-stage à remplir');
      } else if (sc.phase === 'during') {
        const morningDone = !!(todayLog && (todayLog.spo2 != null || todayLog.rhr != null || todayLog.hrv != null || todayLog.wt != null));
        if (!morningDone) setCardNudge('quickLogCard', 1, 'orange', 'Relevé matinal du jour à saisir (SpO2, FCR, VFC, poids, sommeil)');
        if (!morningDone) setCardNudge('cardMatin', 1, 'orange', 'Relevé matinal du jour à saisir (SpO2, FCR, VFC, poids)');
        const sessionDone = !!(todayLog && (todayLog.dur || (todayLog.sessions && todayLog.sessions.length)));
        if (!sessionDone) setCardNudge('trainCard', 1, 'orange', 'Séance du jour à enregistrer (ou import FIT)');
        const cross = (typeof Calc !== 'undefined' && Calc.crossInsights ? Calc.crossInsights(p, logs) : []) || [];
        const worst = cross.some(c => c.sev === 'bad') ? 'bad' : cross.some(c => c.sev === 'warn') ? 'warn' : 'ok';
        if (worst === 'bad') setCardNudge('cardIndicateurs', 1, 'red', 'Correction nécessaire : signal négatif dans les analyses');
        else if (worst === 'warn') setCardNudge('cardIndicateurs', 1, 'orange', 'Vigilance : signal à surveiller dans les analyses');
        else if (p.nudgeSev && p.nudgeSev !== 'ok') setCardNudge('cardIndicateurs', 1, 'green', 'Amélioration : retour au bon zone (seuil repassé en positif)');
        if (p.nudgeSev !== worst) { p.nudgeSev = worst; saveDB(); }
      } else if (sc.phase === 'post') {
        const pl = postLogData(p);
        if (!pl.byDate || !Object.keys(pl.byDate).length) setCardNudge('cardSurcomp', 1, 'orange', 'Saisis tes sensations post-stage pour détecter ton pic de forme');
      }
      renderTabNudges(sc.set);
    }

    function updateStageBadge() {
      const b = document.getElementById('stageDayBadge');
      if (!b) return;
      renderDailyMissions();
      renderDailyMission();
      renderPhaseNudges();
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
      if (idx === 3) renderPostPeak();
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
      /* v141 : la notice de première ouverture est considérée comme lue quelle que soit la façon de la fermer */
      const notice = document.getElementById('noticeSheet');
      if (notice && notice.classList.contains('open')) {
        const cur = getCur();
        if (cur && !cur.missionsNoticeOk) { cur.missionsNoticeOk = true; saveDB(); }
      }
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
              <div style="font-size:0.72rem; color:var(--muted);">${p.sport === 'W' ? p.refPerf + ' W' : p.refPerf + ' km/h'} • Stage ${p.sleepAlt > 0 ? p.sleepAlt + ' m' : 'à renseigner'}</div>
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
      document.getElementById('logAlt').value = p.sleepAlt > 0 ? p.sleepAlt : '';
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
        : { day, hypHours: (parseInt(document.getElementById('logHypHours').value, 10) || null), alt: p.sleepAlt > 0 ? p.sleepAlt : 0 };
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
        renderDayRecap();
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
      renderDayRecap();
      updateTrendSummary(logs);
      renderCompare(logs);
      renderChart(logs);
      renderAltProfile();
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
      const spo2Vals = logs.map(l => l.spo2).filter(v => v != null);
      const spo2Min = spo2Vals.length ? Math.min.apply(null, spo2Vals) : null;
      const spo2Max = spo2Vals.length ? Math.max.apply(null, spo2Vals) : null;
      const summaryEl = document.getElementById('chartSummary');
      if (summaryEl) {
        summaryEl.textContent = `Tendance depuis J${firstL.day} : SpO2 ${dSpo2 >= 0 ? '+' : ''}${dSpo2} pt(s)` + (spo2Min != null ? ` (min ${spo2Min} % • max ${spo2Max} %)` : '') + `, FC repos ${dRhr >= 0 ? '+' : ''}${dRhr} bpm, sur ${logs.length} jour(s) enregistrés.`;
      }

      const isSun = document.documentElement.getAttribute('data-theme') === 'sun';
      const accentColor = isSun ? '#0284c7' : '#38bdf8';
      const rhrColor = isSun ? '#d97706' : '#f59e0b';
      const textColor = isSun ? '#0f172a' : '#f8fafc';
      const mutedColor = isSun ? '#475569' : '#c6d2e6';
      const gridColor = isSun ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.12)';

      const ctx = canvas.getContext ? canvas.getContext('2d') : null;
      if (!ctx) return;
      const gradient = ctx.createLinearGradient(0, 0, 0, 185);
      gradient.addColorStop(0, isSun ? 'rgba(2, 132, 199, 0.24)' : 'rgba(56, 189, 248, 0.28)');
      gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

      /* v103 : lisibilité — échelle SpO2 adaptée aux données réelles au lieu d'un 84-100 fixe
         (avant, une SpO2 stable à 94-96 se lisait comme une ligne plate au milieu du graphe) */
      let yMin = 84, yMax = 100;
      if (spo2Vals.length) {
        const pad = Math.max(2, (spo2Max - spo2Min) * 0.5);
        yMin = Math.max(70, Math.floor(spo2Min - pad));
        yMax = Math.min(100, Math.ceil(spo2Max + pad));
        if (yMax - yMin < 4) yMax = Math.min(100, yMin + 4);
      }

      /* v103 : bandes de phase en arrière-plan — aiguë (J1-5), transition (J6-12), acclimatée (J13+) */
      const phaseColor = d => d == null ? null : (d <= 5 ? 'rgba(245,158,11,0.07)' : d <= 12 ? 'rgba(56,189,248,0.05)' : 'rgba(16,185,129,0.07)');
      const phaseBands = {
        id: 'phaseBands',
        beforeDraw(chart) {
          try {
            const area = chart.chartArea, xs = chart.scales && chart.scales.x;
            if (!area || !xs) return;
            const c2 = chart.ctx;
            logs.forEach((l, i) => {
              const col = phaseColor(l.day);
              if (!col) return;
              const x0 = xs.getPixelForValue(Math.max(0, i - 0.5));
              const x1 = xs.getPixelForValue(Math.min(logs.length - 1, i + 0.5));
              if (x1 <= x0) return;
              c2.save();
              c2.fillStyle = col;
              c2.fillRect(x0, area.top, x1 - x0, area.bottom - area.top);
              c2.restore();
            });
          } catch (e) {}
        }
      };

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
              borderWidth: 3,
              tension: 0.36,
              fill: true,
              pointRadius: 4.5,
              pointHoverRadius: 7,
              pointBackgroundColor: accentColor,
              pointBorderColor: isSun ? '#ffffff' : '#080d18',
              pointBorderWidth: 1.5,
              yAxisID: 'y',
              hidden: !chartVis[0]
            },
            {
              label: 'FC Repos (bpm)',
              data: logs.map(l => (l.rhr == null ? null : l.rhr)),
              borderColor: rhrColor,
              backgroundColor: isSun ? 'rgba(217,119,6,0.10)' : 'rgba(245,158,11,0.10)',
              borderWidth: 2.4,
              borderDash: [5, 4],
              tension: 0.32,
              fill: true,
              pointRadius: 3.4,
              pointHoverRadius: 5.5,
              pointBackgroundColor: rhrColor,
              pointBorderColor: isSun ? '#ffffff' : '#080d18',
              yAxisID: 'y1',
              hidden: !chartVis[1]
            },
            {
              type: 'bar',
              label: 'Charge sRPE (UA)',
              data: logs.map(l => l.srpe),
              backgroundColor: isSun ? 'rgba(2, 132, 199, 0.22)' : 'rgba(56, 189, 248, 0.24)',
              borderRadius: 5,
              barPercentage: 0.5,
              yAxisID: 'y2',
              hidden: !chartVis[2]
            },
            {
              label: 'Sommeil (h)',
              data: logs.map(l => (l.sleepH == null ? null : l.sleepH)),
              borderColor: isSun ? '#ea580c' : '#fb9238',
              backgroundColor: 'transparent',
              borderWidth: 1.8,
              borderDash: [2, 3],
              tension: 0.25,
              pointRadius: 2,
              pointHoverRadius: 4,
              pointBackgroundColor: isSun ? '#ea580c' : '#fb9238',
              yAxisID: 'y3',
              hidden: !chartVis[3]
            }
          ]
        },
        plugins: [phaseBands],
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
                    l.sleepH != null ? `Sommeil <strong>${l.sleepH} h</strong>` : '',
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
              ticks: { color: mutedColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' }, maxTicksLimit: 12, autoSkip: true }
            },
            y: {
              position: 'left',
              min: yMin,
              max: yMax,
              grid: { color: gridColor },
              ticks: { color: accentColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: '700' }, callback: v => v + '%' }
            },
            y1: {
              position: 'right',
              suggestedMin: 38,
              suggestedMax: 75,
              grid: { drawOnChartArea: false },
              ticks: { color: rhrColor, font: { family: 'Plus Jakarta Sans', size: 10, weight: '700' } }
            },
            y2: {
              display: false,
              min: 0,
              suggestedMax: Math.max(400, Math.round((logs.reduce((m, l) => Math.max(m, l.srpe || 0), 0)) * 1.25))
            },
            y3: {
              display: false,
              suggestedMin: 4,
              suggestedMax: 11
            }
          }
        }
      });
      document.querySelectorAll('.lg-chip').forEach(chip => {
        const cIdx = { 'lg-spo2': 0, 'lg-rhr': 1, 'lg-srpe': 2, 'lg-sleep': 3 }[chip.id];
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

      /* v103 : score d'acclimatation réservé aux phases en altitude — message explicite sinon */
      const gateProbe = Calc.computeAcclimatationScore(profile, real);
      if (gateProbe && gateProbe.gated) {
        if (badge) badge.textContent = '--';
        if (summary) summary.textContent = 'Score proposé uniquement pendant une phase en altitude : tes relevés ne montrent aucune exposition (milieu « Altitude », séance FIT en altitude, ou altitude de sommeil ≥ 1500 m dans Pré-stage).';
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
      const _countUpTimers = new WeakMap();
      FIELDS.forEach(f => {
        const el = document.getElementById(f);
        if (el) p[f] = (el.type === 'number' || el.type === 'range') ? (parseFloat(el.value) || 0) : el.value;
      });
      /* v118 : bilan sanguin — champ vide = valeur absente (pas 0), pour garder le badge « données manquantes */
      ['ferritin', 'hb', 'cst', 'crp', 'retic', 'stfr'].forEach(f => {
        const el = document.getElementById(f);
        if (el && el.value === '') p[f] = null;
      });
      /* v124 : site choisi volontairement (preset ou curseur > 0) — ne plus le considérer comme non renseigné */
      if (p.sleepAlt > 0 || p.trainAlt > 0) p.altTouched = true;
      const hrvBaseMs = parseFloat(document.getElementById('hrvBase').value);
      if (hrvBaseMs > 0) p.hrvBase = msToLn(hrvBaseMs);
      p.calActive = document.getElementById('calActive').checked;
      saveDB();

      const displayName = p.athleteName || 'Sans nom';
      document.getElementById('currentProfileName').textContent = displayName;
      document.getElementById('currentProfileName').title = displayName;
      renderProfileAvatar();
      updateStageBadge();
      renderPostPeak();
      applyPhaseFromStage(false);
      document.getElementById('heroAthleteTitle').textContent = displayName;

      const sport = p.sport;
      const refPerf = p.refPerf || 0;
      const weight = p.weight || 70;
      const sleepAlt = p.sleepAlt || 0;
      const trainAlt = p.trainAlt || 0;
      const phase = p.phase || 1;

      const heroSex = (p.sex === 'F') ? 'f' : 'h';
      const heroImg = (sport === 'kmh') ? ('assets/heroes3d/course-' + heroSex + '.png') : ('assets/heroes3d/cyclisme-' + heroSex + '.png');
      document.getElementById('sportHeroArt').innerHTML = '<img src="' + heroImg + '" alt="Illustration sport" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:12px;">';
      document.getElementById('heroBaseConsts').textContent = `Poids ${weight} kg • FC Repos ${p.rhrBase} bpm • VFC ${hrvMs(p.hrvBase) || '—'} ms`;

      document.getElementById('refLabel').textContent = sport === 'W' ? 'PMA Plaine (W)' : 'VMA Plaine (km/h)';
      document.getElementById('sleepAltVal').textContent = sleepAlt > 0 ? `${sleepAlt} m` : '—';
      document.getElementById('trainAltVal').textContent = trainAlt > 0 ? `${trainAlt} m` : '—';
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

      /* v118 : bilan sanguin vide = pas de note fabriquée sur des valeurs à 0 */
      const bloodFilled = bloodEnabled && p.ferritin > 0 && p.hb > 0 && p.cst > 0;
      const bioScore = bloodFilled ? Calc.bloodAptitudeScore({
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
      const aptScore = globalScore !== null ? globalScore : (!bloodEnabled || !bloodFilled
        ? (questAnswered ? Math.max(0, Math.min(100, questScore)) : null)
        : Math.max(0, Math.min(100, bioScore - questPenalty)));

      scoreBreakdowns = {
        bio: bloodFilled ? Calc.bloodScoreBreakdown({ sex: p.sex, ferritin: effectiveFerritin, cst: p.cst, hb: p.hb, crpHigh: crpHigh }) : null,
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
      gauge.style.width = bloodFilled ? Math.min(100, Math.round((effectiveFerritin / 120) * 100)) + '%' : '0%';

      if (!bloodFilled) {
        badge.className = 'badge badge-warn'; badge.textContent = 'À compléter';
        verdictBox.style.borderLeftColor = 'var(--muted)';
        summary.innerHTML = 'Bilan sanguin non renseigné : saisissez vos valeurs (ferritine, Hb, CST, CRP) pour adapter les conseils fer — ou désactivez le bilan si non réalisé.';
      } else {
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
      }

      if (lastLls >= 3) {
        recs.unshift({ title: `Alerte Mal Aigu des Montagnes (Lake Louise ${lastLls}/12)`, text: 'Symptômes d\'intolérance hypoxique : suspendre toute intensité, hydrater et surveiller la SpO2 toutes les 6h.' });
      } else if (lastLls === 2) {
        recs.unshift({ title: `Symptômes MAM naissants (Lake Louise ${lastLls}/12)`, text: 'Premiers signes dès maintenant, sans attendre une série de relevés : hydratation sérieuse aujourd\'hui, aucune intensité, redescendre dormir plus bas si possible ce soir. Si le score atteint 3/12 ou plus, c\'est l\'alerte Mal Aigu ci-dessus.' });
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
      const scR = stageCtx();
      if (scR.set && scR.phase === 'during' && [5, 12, 21].includes(scR.day) && logs.length >= 3) {
        const sp = logs.filter(l => l.spo2 != null), rh = logs.filter(l => l.rhr != null);
        const avg = (arr, k) => arr.length ? arr.reduce((s, l) => s + l[k], 0) / arr.length : null;
        const dSpo2 = (sp.length >= 4) ? +(avg(sp.slice(-3), 'spo2') - avg(sp.slice(0, 3), 'spo2')).toFixed(1) : null;
        const dRhr = (rh.length >= 4) ? +(avg(rh.slice(-3), 'rhr') - avg(rh.slice(0, 3), 'rhr')).toFixed(1) : null;
        const parts = [];
        if (dSpo2 !== null) parts.push(`SpO2 ${dSpo2 > 0 ? '+' : ''}${dSpo2} pt depuis le début`);
        if (dRhr !== null) parts.push(`FC de repos ${dRhr > 0 ? '+' : ''}${dRhr} bpm`);
        parts.push(`dose hypoxique ${Math.round(totalKmh)} km·h`);
        recs.unshift({
          title: `Bilan de phase — ${scR.label} (${scR.phaseShort})`,
          text: `Ton stage en chiffres : ${parts.join(' · ')}. ` + (scR.day === 5
            ? 'La phase aiguë se referme : si les symptômes ont disparu et que la SpO2 remonte, tu peux commencer à monter la charge.'
            : scR.day === 12 ? 'Fin de la transition : place aux séances intensives — les gains d\'Hbmass se consolident maintenant.'
            : 'Fin de stage : compare avec le précédent dans Historique des stages, puis archive-le.')
        });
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
        applyPhaseFromStage(false);
        updateStageBadge();
        renderNutrition(getCur());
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
        if (fer != null && fer < minF) fails.push(`ferritine ${Math.round(fer)} < ${minF} ng/mL`);
        if (p.cst != null && p.cst < 20) fails.push(`saturation transferrine ${p.cst}% < 20%`);
        if (p.hb != null && p.hb < minHb) fails.push(`hémoglobine ${p.hb} < ${minHb} g/dL`);
        if (p.stfr != null && p.stfr > 1.8) fails.push(`sTfR ${p.stfr} > 1,8 mg/L`);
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
      const sc = stageCtx();
      let dTitle = verdict[0];
      let dSub = `${bad} point(s) bloquant(s) · ${warn} point(s) de vigilance. Estimation indicative, pas un avis médical.`;
      let dBtn = 'Ouvrir le bilan complet (Pré-stage)';
      let dTab = 1;
      if (sc.set && sc.phase === 'during') {
        dTitle = bad ? 'Point(s) bloquant(s) à traiter pendant le stage' : warn > 1 ? 'Vigilance à suivre pendant le stage' : `Conditions favorables — stage en cours (${sc.label}${sc.total ? '/' + sc.total : ''})`;
        dSub = `${bad} point(s) bloquant(s) · ${warn} point(s) de vigilance` + (bad ? ' — un point bloquant non résolu (ex. carence en fer) plafonne les gains d\'altitude : traitez-le dès cette semaine.' : ' — estimation indicative, pas un avis médical.');
      } else if (sc.set && sc.phase === 'post') {
        dTitle = 'Stage terminé — pense à archiver';
        dSub = `${bad} point(s) bloquant(s) · ${warn} point(s) de vigilance sur ce stage. Archive-le (Réglages → Historique des stages) pour le comparer au suivant.`;
        dBtn = 'Archiver le stage (Réglages)';
        dTab = 5;
      }
      document.getElementById('dashBilan').innerHTML =
        `<div class="rec-item" style="border-left-color:${dvCol};"><h3 style="color:${dvCol};">${dTitle}</h3><p>${dSub}</p></div>`
        + `<button type="button" class="btn-outline" style="margin-top:10px; display:block; width:100%;" onclick="switchTabByIndex(${dTab})">${dBtn}</button>`;

      // Planning
      const plan = document.getElementById('planInfo'), d0 = p.planStart ? new Date(p.planStart) : null, d1 = p.planEnd ? new Date(p.planEnd) : null;
      const fmt = d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), DAY = 86400000;
      const add = (d, n) => new Date(d.getTime() + n * DAY);
      let t = 'Renseignez vos dates pour voir le compte à rebours.';
      if (sc.set) {
        if (sc.phase === 'pre') t = `Départ dans <strong>${sc.day} j</strong> (J-${sc.day}) — phase aiguë (J1–J5) dès l'arrivée.<br>Avant de partir : importe tes séances FIT de plaine (Journal → Entraînement) pour activer le comparatif Acclimatation.`;
        else if (sc.phase === 'post') t = `Stage terminé. <strong>Fenêtre optimale de compétition : ${fmt(add(d1, 12))} → ${fmt(add(d1, 21))}</strong> (J+12 à J+21 après le retour).`;
        else {
          t = `Jour de stage <strong>${sc.label}${sc.total ? ' / ' + sc.total : ''}</strong> — <span class="phase-dot phase-${sc.phaseNum}"></span>${sc.phaseName}.<br>Dates : <strong>${fmt(d0)}${d1 ? ' → ' + fmt(d1) : ''}</strong>.`;
          if (sc.daysLeft != null) t += ` <strong>${sc.daysLeft} j</strong> restant(s).`;
          if (d1) t += `<br>Fenêtre optimale de compétition (J+12 à J+21 après le retour) : <strong>${fmt(add(d1, 12))} → ${fmt(add(d1, 21))}</strong>`;
        }
      }
      plan.innerHTML = t;
      renderStageDetectHint();
      renderStageTimeline();
      updateCalBanner();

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
      document.getElementById('fieldModeSub').textContent = `Entraînement ${p.trainAlt > 0 ? p.trainAlt + ' m' : '—'} • Phase ${p.phase}`;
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
        /* v107 : FC la plus basse de la séance (5e percentile) ≈ FC de repos nocturne
           quand le fichier couvre aussi le repos/échauffement très léger. */
        const hrsSorted = hrs.slice().sort((a, b) => a - b);
        const minHr = hrsSorted.length ? hrsSorted[Math.floor(hrsSorted.length * 0.05)] : null;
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
        const maxAlt = alts.length ? Math.round(Math.max.apply(null, alts)) : null;
        const tz = fitTimeInZones(inS, pwrs.length > 0, spds.length > 0);
        return { fname, date, durMin, avgHr, maxHr, minHr, avgPwr, avgAlt, maxAlt, kcal: s.kcal, dist: s.dist, tz, env: avgAlt != null ? (avgAlt >= 1200 ? 'alt' : 'plaine') : null };
      });
    }

    let FIT_QUEUE = [];
    let FIT_VISIBLE = 8;
    let FIT_IMPORT = { active: false, cancel: false, total: 0, done: 0, okCount: 0, errCount: 0 };

    function fitDefaultDay() {
      return (getCur().logs || []).reduce((m, l) => Math.max(m, l.day), 0) + 1;
    }

    /* Jour suggéré pour une séance importée : fusion si un relevé existe déjà à cette date,
       sinon position dans le stage si les dates de planning sont connues, sinon prochain jour libre. */
    function fitSuggestDay(s) {
      const md = fitMatchedDay(s);
      if (md) return md;
      const p = getCur();
      if (p.planStart) {
        const DAY = 86400000;
        const d0 = new Date(p.planStart + 'T00:00:00').getTime();
        const d1 = p.planEnd ? new Date(p.planEnd + 'T00:00:00').getTime() : d0 + 59 * DAY;
        const t = s && s.date;
        if (t != null && t >= d0 && t <= d1) return Math.min(60, Math.max(1, Math.round((t - d0) / DAY) + 1));
      }
      return fitDefaultDay();
    }

    /* Séance probablement déjà importée ? (même jour + même durée à ±2 min) — utile en réimport massif. */
    function fitAlreadyImported(s) {
      if (!s || s.date == null) return false;
      const key = ts => { const d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
      return (getCur().logs || []).some(l => l.fit && l.fit.date != null && key(l.fit.date) === key(s.date) && l.dur != null && Math.abs(l.dur - s.durMin) <= 2);
    }

    /* ===== v102 : progression d'import (compteur fichier par fichier, annulation possible) ===== */
    function renderFitImportProgress(fname) {
      const box = document.getElementById('fitQueue');
      if (!box) return;
      const n = FIT_IMPORT.total, done = FIT_IMPORT.done;
      const pct = n ? Math.round(done * 100 / n) : 0;
      box.style.display = 'block';
      box.innerHTML =
        '<div style="background:var(--input-bg); border:1px solid var(--border); border-radius:11px; padding:12px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<div style="font-size:0.78rem; font-weight:700;">Analyse des fichiers FIT… ' + done + '/' + n + '</div>' +
            '<button type="button" class="btn-outline" style="padding:5px 10px; font-size:0.7rem;" onclick="fitCancelImport()">Annuler</button>' +
          '</div>' +
          '<div style="font-size:0.68rem; color:var(--muted); margin:6px 0 8px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + (fname || '…') + '</div>' +
          '<div class="fit-progress"><div class="fit-progress-fill" style="width:' + pct + '%;"></div></div>' +
          '<div style="font-size:0.66rem; color:var(--muted); margin-top:6px;">' + FIT_IMPORT.okCount + ' séance(s) analysée(s) • ' + FIT_IMPORT.errCount + ' fichier(s) en erreur</div>' +
        '</div>';
    }

    function fitCancelImport() {
      if (FIT_IMPORT.active) {
        FIT_IMPORT.cancel = true;
        showToast('Import interrompu — les fichiers déjà analysés sont conservés', 'warn');
      }
    }

    /* ===== v130 : import FIT / GPX / TCX (+ archives .zip/.gz), glisser-d\u00e9poser accept\u00e9 ===== */
    function fitExtOf(n) {
      const m = String(n).match(/\.([a-z0-9]+)$/i);
      return m ? m[1].toLowerCase() : '';
    }

    function fitProcessFiles(files, input) {
      files = Array.from(files || []).filter(f => f);
      if (!files.length || FIT_IMPORT.active) return;
      if (input) input.disabled = true;
      FIT_IMPORT = { active: true, cancel: false, total: files.length, done: 0, okCount: 0, errCount: 0 };
      const ok = [];
      let idx = 0;
      renderFitImportProgress(files[0] ? files[0].name : '');
      const finish = () => {
        FIT_IMPORT.active = false;
        if (input) input.disabled = false;
        ok.sort((a, b) => (a.date || 0) - (b.date || 0));
        FIT_QUEUE = FIT_QUEUE.concat(ok);
        FIT_VISIBLE = 8;
        renderFitQueue();
        if (ok.length) showToast(ok.length + ' s\u00e9ance(s) analys\u00e9e(s)' + (FIT_IMPORT.cancel ? ' (import interrompu)' : ''), 'ok');
        else if (FIT_IMPORT.cancel) showToast('Import annul\u00e9 : aucune s\u00e9ance r\u00e9cup\u00e9r\u00e9e', 'warn');
        else showToast('Aucune s\u00e9ance r\u00e9cup\u00e9r\u00e9e \u2014 formats accept\u00e9s : .fit, .gpx, .tcx, .zip, .gz', 'warn');
      };
      /* analyse un contenu d\u00e9j\u00e0 extrait (binaire fit ou texte gpx/tcx) */
      const analyze = (res, fname) => {
        if (!res) return 0;
        if (!res.ok) { FIT_IMPORT.errCount++; showToast(fname + ' : lecture impossible (' + res.error + ')', 'warn'); return 0; }
        const ss = fitBuildSessions(res, fname);
        if (!ss.length) { FIT_IMPORT.errCount++; showToast(fname + ' : aucune s\u00e9ance d\u00e9tect\u00e9e', 'warn'); return 0; }
        ok.push(...ss);
        FIT_IMPORT.okCount += ss.length;
        return ss.length;
      };
      const step = () => {
        if (FIT_IMPORT.cancel || idx >= files.length) { finish(); return; }
        const f = files[idx++];
        renderFitImportProgress(f.name);
        const r = new FileReader();
        r.onload = e => {
          const buf = e.target.result;
          setTimeout(async () => {
            try {
              const ext = fitExtOf(f.name);
              if (ext === 'gpx' || ext === 'tcx') {
                analyze((ext === 'gpx' ? gpxParse : tcxParse)(new TextDecoder().decode(buf)), f.name);
              } else if (ext === 'gz') {
                const u8 = await fitGunzip(new Uint8Array(buf));
                if (!u8) { FIT_IMPORT.errCount++; showToast(f.name + ' : d\u00e9compression impossible (navigateur trop ancien ?)', 'warn'); }
                else {
                  const inner = fitExtOf(f.name.slice(0, -3));
                  if (inner === 'gpx' || inner === 'tcx') analyze((inner === 'gpx' ? gpxParse : tcxParse)(new TextDecoder().decode(u8)), f.name);
                  else analyze(fitParse(fitU8ToBuf(u8)), f.name);
                }
              } else if (ext === 'zip') {
                const entries = await fitZipEntries(new Uint8Array(buf));
                if (!entries) { FIT_IMPORT.errCount++; showToast(f.name + ' : archive zip illisible', 'warn'); }
                else {
                  let cnt = 0, skipped = [];
                  for (const en of entries) {
                    const e2 = fitExtOf(en.name);
                    const label = f.name + ' \u203a ' + en.name;
                    if (e2 === 'fit') cnt += analyze(fitParse(fitU8ToBuf(en.u8)), label);
                    else if (e2 === 'gpx' || e2 === 'tcx') cnt += analyze((e2 === 'gpx' ? gpxParse : tcxParse)(new TextDecoder().decode(en.u8)), label);
                    else if (e2 === 'gz') {
                      /* v131 : Garmin Connect exporte ses archives en .fit.gz imbriqu\u00e9s \u2014 d\u00e9gonfler les deux couches */
                      const u8 = await fitGunzip(en.u8);
                      if (!u8) { skipped.push(en.name); continue; }
                      const inner = fitExtOf(en.name.slice(0, -3));
                      if (inner === 'gpx' || inner === 'tcx') cnt += analyze((inner === 'gpx' ? gpxParse : tcxParse)(new TextDecoder().decode(u8)), label);
                      else cnt += analyze(fitParse(fitU8ToBuf(u8)), label);
                    }
                  }
                  if (!cnt) { FIT_IMPORT.errCount++; showToast(f.name + ' : aucune s\u00e9ance exploitable dans l\u2019archive' + (skipped.length ? ' (' + skipped.length + ' fichier(s) illisible(s))' : ''), 'warn'); }
                }
              } else {
                analyze(fitParse(buf), f.name);
              }
            } catch (err) {
              FIT_IMPORT.errCount++;
              try { errorLog.push({ t: new Date().toISOString(), msg: 'import: ' + String(err && err.message || err) }); } catch (_) {}
            }
            FIT_IMPORT.done++;
            renderFitImportProgress(f.name);
            setTimeout(step, 0);
          }, 0);
        };
        r.onerror = () => {
          FIT_IMPORT.errCount++;
          FIT_IMPORT.done++;
          renderFitImportProgress(f.name);
          showToast(f.name + ' : fichier illisible', 'warn');
          setTimeout(step, 0);
        };
        r.readAsArrayBuffer(f);
      };
      step();
    }

    function handleFitFiles(ev) {
      const files = Array.from(ev.target.files || []);
      ev.target.value = '';
      fitProcessFiles(files, ev.target);
    }

    /* v130 : glisser-d\u00e9poser sur la zone d'import */
    function handleFitDrop(ev) {
      if (ev) ev.preventDefault();
      const dz = document.getElementById('fitDrop');
      if (dz) dz.classList.remove('over');
      const files = Array.from((ev && ev.dataTransfer && ev.dataTransfer.files) || []);
      if (files.length) fitProcessFiles(files, null);
    }

    function fitDropOver(ev) { if (ev) ev.preventDefault(); const dz = document.getElementById('fitDrop'); if (dz) dz.classList.add('over'); }
    function fitDropOut(ev) { if (ev) ev.preventDefault(); const dz = document.getElementById('fitDrop'); if (dz) dz.classList.remove('over'); }

    function fitMatchedDay(s) {
      if (!s || !s.date) return null;
      const key = ts => { const d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
      const hit = (getCur().logs || []).find(l => l.date && key(l.date) === key(s.date));
      return hit ? hit.day : null;
    }

    function fitRemoveItem(i) {
      if (FIT_IMPORT.active) return;
      FIT_QUEUE.splice(i, 1);
      renderFitQueue();
    }

    function fitShowMore() {
      FIT_VISIBLE = FIT_QUEUE.length;
      renderFitQueue();
    }

    function fitClearQueue() {
      if (FIT_IMPORT.active) return;
      FIT_QUEUE = [];
      FIT_VISIBLE = 8;
      renderFitQueue();
    }

    function renderFitQueue() {
      const box = document.getElementById('fitQueue');
      if (!box) return;
      renderFitAltHints();
      if (FIT_IMPORT.active) return;
      if (!FIT_QUEUE.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
      const vis = Math.min(FIT_VISIBLE, FIT_QUEUE.length);
      const rest = FIT_QUEUE.length - vis;
      const head =
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">' +
          '<div style="font-size:0.76rem; font-weight:700;">File d\'intégration : ' + FIT_QUEUE.length + ' séance(s)</div>' +
          '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
            '<button type="button" class="btn" style="padding:6px 10px; font-size:0.7rem;" onclick="addAllFitSessions()">Tout intégrer (' + FIT_QUEUE.length + ')</button>' +
            '<button type="button" class="btn-outline" style="padding:6px 10px; font-size:0.7rem;" onclick="fitClearQueue()">Vider la file</button>' +
          '</div>' +
        '</div>';
      const items = FIT_QUEUE.slice(0, vis).map((s, i) => { const md = fitMatchedDay(s); const dup = fitAlreadyImported(s); return `
        <div style="background:var(--input-bg); border:1px solid var(--border); border-radius:11px; padding:10px 12px; margin-bottom:8px; position:relative;">
          <button type="button" class="fit-rm" onclick="fitRemoveItem(${i})" aria-label="Retirer de la file" title="Retirer de la file">✕</button>
          <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <div style="font-size:0.78rem; font-weight:700;">${fitDateStr(s.date)}</div>
            <div style="font-size:0.66rem; color:var(--muted); text-align:right; max-width:45%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${s.fname}</div>
            ${md ? `<div class="badge badge-ok" style="flex-basis:100%; text-align:center;">Relevé matinal existant ce jour — fusion avec J${md}</div>` : ''}
            ${dup ? `<div class="badge badge-warn" style="flex-basis:100%; text-align:center;">Probablement déjà importée ce jour-là — vérifie avant d'ajouter</div>` : ''}
            ${s.avgAlt != null && s.avgAlt >= 1200 ? `<div class="badge" style="flex-basis:100%; text-align:center; background:${s.avgAlt >= 2500 ? 'rgba(251,146,56,0.16)' : 'rgba(125,211,252,0.14)'}; color:${s.avgAlt >= 2500 ? 'var(--alt-high)' : 'var(--accent)'};">Altitude détectée : ${s.avgAlt} m moyen${s.maxAlt ? ' (max ' + s.maxAlt + ' m)' : ''}</div>` : ''}
          </div>
          <div style="font-size:0.73rem; color:var(--text-secondary); margin:4px 0 8px; line-height:1.55;">
            ${s.durMin} min${s.avgHr ? ' • FC moy ' + s.avgHr + ' bpm' : ''}${s.maxHr ? ' (max ' + s.maxHr + ')' : ''}${s.minHr && s.minHr < s.avgHr ? ' • FC mini ' + s.minHr + ' bpm' : ''}${s.avgPwr ? ' • ' + s.avgPwr + ' W moy' : ''}${s.dist ? ' • ' + (s.dist / 1000).toFixed(1) + ' km' : ''}${s.kcal ? ' • ' + s.kcal + ' kcal' : ''}${s.avgAlt != null ? ' • alt. moy ' + s.avgAlt + ' m' : ''}
            <br>${fitTzStr(s)}
          </div>
          <div style="display:grid; grid-template-columns:0.8fr 0.8fr 1.1fr 1.6fr; gap:6px; align-items:end;">
            <div class="field" style="margin:0;"><label>Jour</label><input type="number" id="fitDay${i}" value="${fitSuggestDay(s)}" min="1" max="60"></div>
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
      box.innerHTML = head + items +
        (rest > 0 ? '<button type="button" class="btn-outline" style="width:100%; padding:8px; font-size:0.72rem;" onclick="fitShowMore()">Afficher les ' + rest + ' autre(s) séance(s)</button>' : '');
      box.style.display = 'block';
    }

    /* Ajoute une séance FIT au journal (cœur partagé entre ajout unitaire et « Tout intégrer »).
       defer = true : pas de sauvegarde/rendu (mode batch, appelant qui finit le travail). */
    function fitAddOne(s, day, rpe, env, defer) {
      const p = getCur();
      p.logs = p.logs || [];
      const prev = p.logs.find(l => l.day === day);
      const entry = prev ? Object.assign({}, prev) : { day, hypHours: 0 };
      entry.dur = s.durMin;
      entry.rpe = rpe;
      entry.srpe = s.durMin * rpe;
      entry.env = env;
      entry.fit = { date: s.date, avgHr: s.avgHr, maxHr: s.maxHr, minHr: s.minHr, avgPwr: s.avgPwr, kcal: s.kcal, dist: s.dist, tz: s.tz, alt: s.avgAlt };
      /* v107 : FCR auto — si le fichier contient une FC vraiment basse (40-90 bpm, pas un échauffement
         à 120) et que la journée n'a pas encore de FC de repos, on la pré-remplit. */
      const rhrAuto = !!(s.minHr != null && s.minHr >= 40 && s.minHr <= 90 && entry.rhr == null);
      const fitSessions = (prev && prev.sessions && prev.sessions.length) ? prev.sessions.slice() : legacySessionsOf(prev);
      const fitIdx = fitSessions.findIndex(x => x.fit);
      const fitSession = { dur: s.durMin, rpe, srpe: s.durMin * rpe, env, fit: true };
      if (fitIdx >= 0 && prev && prev.fit && prev.fit.date === s.date) fitSessions[fitIdx] = fitSession;
      else fitSessions.push(fitSession);
      entry.sessions = fitSessions;
      if (rhrAuto) entry.rhr = s.minHr;
      recalcAggregates(entry);
      if (!entry.date && s.date) entry.date = s.date;
      p.demoLogs = false;
      p.logs = p.logs.filter(l => l.day !== day);
      p.logs.push(entry);
      p.logs.sort((a, b) => a.day - b.day);
      if (defer) return true;
      saveDB();
      renderLogs();
      saveAndCompute();
      const hadMorning = !!(prev && (prev.spo2 != null || prev.rhr != null || prev.hrv != null || prev.wt != null));
      showToast(hadMorning
        ? 'Séance FIT associée au relevé matinal de J' + day + ' (' + s.durMin + ' min • ' + (s.durMin * rpe) + ' UA)'
        : 'Séance FIT ajoutée à J' + day + ' (' + s.durMin + ' min • ' + (s.durMin * rpe) + ' UA)' + (rhrAuto ? ' • FCR auto ' + s.minHr + ' bpm' : ''), 'ok');
      return true;
    }

    function addFitSession(i) {
      const s = FIT_QUEUE[i];
      if (!s) return;
      const day = parseInt(document.getElementById('fitDay' + i).value, 10) || 1;
      const rpe = Math.min(10, Math.max(0, parseInt(document.getElementById('fitRpe' + i).value, 10) || 0));
      const env = document.getElementById('fitEnv' + i).value;
      fitAddOne(s, day, rpe, env, false);
      FIT_QUEUE.splice(i, 1);
      renderFitQueue();
    }

    function addAllFitSessions() {
      if (FIT_IMPORT.active || !FIT_QUEUE.length) return;
      const list = FIT_QUEUE.slice();
      let added = 0, skipped = 0;
      list.forEach(s => {
        if (fitAlreadyImported(s)) { skipped++; return; }
        fitAddOne(s, fitSuggestDay(s), fitDefaultRpe(s), s.env === 'plaine' ? 'plaine' : 'alt', true);
        added++;
      });
      FIT_QUEUE = [];
      FIT_VISIBLE = 8;
      saveDB();
      renderLogs();
      saveAndCompute();
      renderFitQueue();
      showToast(added + ' séance(s) intégrée(s) au journal' + (skipped ? ' • ' + skipped + ' doublon(s) ignoré(s)' : ''), 'ok');
    }

    /* ===== v102 : détection de stages en altitude à partir des activités ===== */
    function fitCollectAltSessions() {
      const out = [];
      (getCur().logs || []).forEach(l => {
        if (l.fit && l.fit.date != null && l.fit.alt != null) out.push({ date: l.fit.date, avgAlt: l.fit.alt, durMin: l.dur || 60 });
        else if (l.env === 'alt' && l.date != null) out.push({ date: l.date, durMin: l.dur || 60, atAlt: true });
        else if (l.alt != null && l.date != null && l.alt >= 1200) out.push({ date: l.date, avgAlt: l.alt, durMin: l.dur || 60 });
      });
      FIT_QUEUE.forEach(s => { if (s.avgAlt != null) out.push({ date: s.date, avgAlt: s.avgAlt, durMin: s.durMin || 60, maxAlt: s.maxAlt }); });
      return out;
    }

    function renderFitAltHints() {
      const box = document.getElementById('fitAltHint');
      if (!box) return;
      const stages = fitDetectStages(fitCollectAltSessions());
      if (!stages.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
      const p = getCur();
      const fmtD = ts => { try { return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
      box.innerHTML = stages.map((st, i) => {
        const aligned = !!(p.planStart && Math.abs(new Date(p.planStart + 'T00:00:00').getTime() - st.startTs) <= 2 * 86400000);
        return '<div style="background:rgba(125,211,252,0.07); border:1px solid rgba(125,211,252,0.25); border-left:3px solid var(--accent); border-radius:11px; padding:10px 12px; margin-bottom:8px;">' +
          '<div style="font-size:0.78rem; font-weight:700;">Stage en altitude détecté : ' + fmtD(st.startTs) + ' → ' + fmtD(st.endTs) + '</div>' +
          '<div style="font-size:0.72rem; color:var(--text-secondary); margin:4px 0 0; line-height:1.5;">' + st.days + ' jour(s) d\'altitude ' + (st.avgAlt != null ? 'à ~' + st.avgAlt + ' m moyen ' : '(milieu « Altitude ») ') + '(' + st.sessions + ' activité(s)' + (st.maxAlt != null ? ', sommet ' + st.maxAlt + ' m' : '') + '). Seuil : 3 jours ou plus à ≥ 1500 m, un jour de repos toléré.</div>' +
          (aligned
            ? '<div class="badge badge-ok" style="margin-top:8px;">Conforme à ton planning actuel</div>'
            : '<button type="button" class="btn" style="padding:7px 10px; font-size:0.72rem; margin-top:8px;" onclick="fitApplyDetectedStage(' + i + ')">Utiliser comme dates de stage</button>') +
          '</div>';
      }).join('');
      box.style.display = 'block';
    }

    function fitApplyDetectedStage(i) {
      const stages = fitDetectStages(fitCollectAltSessions());
      const st = stages[i];
      if (!st) return;
      const p = getCur();
      const iso = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      p.planStart = iso(st.startTs);
      p.planEnd = iso(st.endTs);
      loadPreFields();
      saveAndCompute();
      applyPhaseFromStage(false);
      updateStageBadge();
      renderNutrition(getCur());
      renderFitQueue();
      showToast('Stage appliqué : ' + p.planStart + ' → ' + p.planEnd + ' (' + st.days + ' j' + (st.avgAlt != null ? ' à ~' + st.avgAlt + ' m' : '') + ')', 'ok');
    }

    /* v103 : proposition proactive dans Pré-stage → Planning, dès que des jours d'altitude
       apparaissent dans les données (relevés « Altitude », séances FIT, altitude du jour). */
    function renderStageDetectHint() {
      const box = document.getElementById('planDetectHint');
      if (!box) return;
      const stages = fitDetectStages(fitCollectAltSessions());
      if (!stages.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
      const p = getCur();
      const st = stages[stages.length - 1];
      const aligned = !!(p.planStart && Math.abs(new Date(p.planStart + 'T00:00:00').getTime() - st.startTs) <= 2 * 86400000);
      if (aligned) { box.style.display = 'none'; box.innerHTML = ''; return; }
      const fmtD = ts => { try { return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
      box.innerHTML = '<div style="background:rgba(125,211,252,0.07); border:1px solid rgba(125,211,252,0.25); border-left:3px solid var(--accent); border-radius:11px; padding:10px 12px;">' +
        '<div style="font-size:0.76rem; font-weight:700;">Stage en altitude détecté dans tes données : ' + fmtD(st.startTs) + ' → ' + fmtD(st.endTs) + '</div>' +
        '<div style="font-size:0.71rem; color:var(--text-secondary); margin:4px 0 0; line-height:1.5;">' + st.days + ' jour(s) d\'altitude ' + (st.avgAlt != null ? '(~' + st.avgAlt + ' m moyen) ' : '') + '— je peux régler ton planning sur ces dates pour aligner les phases, le compte à rebours et la nutrition.</div>' +
        '<button type="button" class="btn" style="padding:7px 10px; font-size:0.72rem; margin-top:8px;" onclick="fitApplyDetectedStage(' + (stages.length - 1) + ')">Utiliser comme dates de stage</button>' +
        '</div>';
      box.style.display = 'block';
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
      } else if (p.ferritin == null || p.ferritin === '' || p.cst == null || p.cst === '' || p.hb == null || p.hb === '') {
        items.push(['muted', 'Bilan sanguin non renseigné', 'Le conseil fer ci-dessous reste générique tant que la prise de sang n\'est pas saisie dans l\'onglet Pré-stage (ferritine, Hb, CST, CRP) — à ajuster avec votre médecin.']);
      } else if (crpHigh) {
        items.push(['warn', 'Inflammation détectée (CRP ' + p.crp + ' mg/L) : bilan à refaire', 'La CRP fausse la ferritine — votre valeur corrigée (' + Math.round(effectiveFerritin) + ' ng/mL) est peu fiable. Refaites la prise de sang 2–3 semaines après la fin de l\'épisode avant d\'ajuster la supplémentation.']);
      } else if (effectiveFerritin < 30 || cst < 20) {
        items.push(['bad', 'Carence martiale (ferritine corrigée ' + Math.round(effectiveFerritin) + ' ng/mL)', 'Protocole : 50–100 mg de fer élémentaire + vitamine C à jeun, un jour sur deux (l\'hépcidine limite l\'absorption des prises consécutives — Stoffel, Blood 2017), pendant 8–12 semaines. Jamais avec café, thé ou produits laitiers (délai 2 h). Contrôle à 4–6 semaines : indispensable, avec avis médical.']);
      } else if (effectiveFerritin < minOp) {
        items.push(['warn', 'Réserves limites (ferritine ' + Math.round(effectiveFerritin) + ' < ' + minOp + ' ng/mL)', '40–60 mg de bisglycinate de fer le matin à jeun avec vitamine C : à démarrer dès J-14 avant le départ et à tenir tout le stage. Éviter café, thé et calcium dans les 2 h autour de la prise.']);
      } else {
        items.push(['ok', 'Réserves optimales (ferritine ' + p.ferritin + ' ng/mL)', 'Maintenir : fer héminique (viande rouge maigre, boudin, foie, poisson) + vitamine C aux repas. Si le stage dépasse 14 jours au-dessus de 2000 m, un soutien léger de 30–40 mg/j se discute avec votre médecin.']);
      }
      box.innerHTML = items.map(i => '<div class="rec-item" style="border-left-color:' + col[i[0]] + ';"><h3>' + i[1] + '</h3><p>' + i[2] + '</p></div>').join('');
      renderCarbCalc();
      renderGutPlan();
      renderNutriPlan();
      restoreNutriHabits();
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
        box.innerHTML = '<div class="empty-state"><p>Indique la durée de ta séance type : la cible de glucides, la boisson et le sodium s\'affichent automatiquement (calcul sur ton poids de profil, chaleur en option).</p></div>';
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
      if (weight == null) notes.push('Poids non renseigné : calcul sur la base de référence 70 kg — saisis ton poids dans le profil pour affiner.');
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
      const p = getCur() || {};
      const gp = p.gutPlan;
      if (!gp) { box.innerHTML = ''; return; }
      const plan = Calc.gutTrainingPlan({ startGh: gp.startGh, goalGh: gp.goalGh, sessionsPerWeek: gp.sessionsPerWeek });
      if (!plan) { box.innerHTML = ''; return; }
      let startRef = gp.startedAt || Date.now();
      const sc = stageCtx();
      let stageAligned = false;
      if (sc.set && sc.phase === 'during' && p.planStart) {
        const ps = new Date(p.planStart + 'T00:00:00').getTime();
        if (startRef < ps) { startRef = ps; stageAligned = true; }
      }
      const currentWeek = Math.max(1, Math.min(plan.weeks.length, Math.floor((Date.now() - startRef) / 604800000) + 1));
      const weekStart = startRef + (currentWeek - 1) * 604800000;
      const gutSessions = (p.logs || []).reduce((n, l) => n + ((l.sessions || []).filter(s => s.gut).length), 0);
      const gutThisWeek = (p.logs || []).reduce((n, l) => n + ((l.sessions || []).filter(s => s.gut && (l.date || 0) >= weekStart && (l.date || 0) < weekStart + 604800000).length), 0);
      const gutTxt = gutThisWeek >= gp.sessionsPerWeek
        ? gutThisWeek + '/' + gp.sessionsPerWeek + ' séance(s) validée(s) cette semaine ✓'
        : gutThisWeek + '/' + gp.sessionsPerWeek + ' séance(s) validée(s) cette semaine — coche « Séance gut training » quand tu la réalises (' + gutSessions + ' au total)';
      const focusTxt = { adaptation: 'Adaptation', progression: 'Progression', simulation: 'Simulation (allure course)' };
      const rows = plan.weeks.map(w => {
        const isNow = w.week === currentWeek;
        const badge = isNow ? ' <span class="badge badge-accent">en cours</span>' : (w.week < currentWeek ? ' <span class="badge badge-ok">fait</span>' : '');
        return '<div class="log-item"' + (isNow ? ' style="border-color:var(--accent); background:var(--accent-soft);"' : '') + '>' +
          '<div><strong>S' + w.week + '</strong> • ' + focusTxt[w.focus] + badge + '</div>' +
          '<div style="color:var(--text); font-weight:700;">' + w.targetGh + ' g/h</div></div>';
      }).join('');
      box.innerHTML =
        '<div class="rec-item" style="border-left-color:var(--ok);"><h3>Protocole actif : ' + plan.startGh + ' → ' + plan.goalGh + ' g/h, ' + plan.sessionsPerWeek + ' séance(s)/sem.</h3><p>Semaine courante : S' + currentWeek + (stageAligned ? ' (progression alignée sur le calendrier du stage, démarrée à J1)' : '') + ' · ' + gutTxt + '. Utilise tes produits exacts du jour J à l\'allure prévue ; des symptômes digestifs légers font partie de l\'entraînement, réduis d\'un cran s\'ils deviennent invalidants.</p></div>' +
        '<div style="margin-top:8px;">' + rows + '</div>' +
        '<button class="btn btn-danger" type="button" style="margin-top:10px;" onclick="stopGutPlan()">Arrêter le protocole</button>';
    }

    const SECTION_INFO = {
      nutriCarbsCalc: { t: 'Calculateur — glucides à l\'effort', h: 'Les besoins en glucides pendant l\'effort dépendent de la durée, de l\'intensité et du poids : en dessous de 45 min, l\'eau suffit ; 45–60 min : 0–30 g/h ; 1–2,5 h : 30–60 g/h ; au-delà : 60–90 g/h. L\'intensité déplace la cible dans la plage (sortie facile = bas de plage, séance dure = haut) et le poids ajuste la valeur de ±15 % autour de 70 kg. Au-delà de 60 g/h, combinez glucose et fructose (2:1) : leurs transporteurs intestinaux sont différents et complémentaires (Jeukendrup 2014). Boisson et sodium indiqués sont des repères par heure, à majorer par chaleur. Contenu éducatif fondé sur la littérature, pas un avis médical.' },
      nutriGut: { t: 'Gut training (entraînement intestinal)', h: 'L\'intestin est entraînable : s\'exposer régulièrement à des apports élevés de glucides à l\'effort augmente la vidange gastrique et l\'absorption intestinale (transporteurs SGLT1 pour le glucose, GLUT5 pour le fructose). Cela réduit les symptômes digestifs (30–70 % des coureurs d\'endurance, première cause d\'abandon en course) et fait passer la tolérance de 30–45 g/h à 60–90 g/h. Méthode : 2 séances par semaine avec les produits exacts du jour J, +10 g/h par semaine, symptômes légers normaux au début (Costa et al. 2019 ; Jeukendrup 2014).' },
      nutriPlan: { t: 'Plan du Jour personnalisé', h: 'Le Plan recalcule eau, glucides, sodium et protéines à partir de ton poids, ton sexe, ton altitude de sommeil et ta ferritine. Base 35 ml/kg, bonus altitude jusqu\'à +800 ml au-dessus de 2500 m, glucides/jour adaptés à ta séance (de 3,5 g/kg un jour de repos à 7,5–9,5 g/kg pour une grosse sortie, +1 g/kg au-dessus de 2000 m), protéines 0.3 g/kg post-séance. Estimations éducatives recalculées sur ton appareil, pas des prescriptions.' },
      nutriHabits: { t: 'Habitudes vs idéal', h: 'Le questionnaire compare ton état habituel à la cible idéale en altitude : tes réponses persistent dans le profil, alimentent le gut training (départ = ton g/h actuel) et les priorités classées par impact. Tout reste local à ton appareil.' },
      hbEau: { t: 'Eau : ta cible', h: 'Base 35 ml/kg + bonus altitude (jusqu\'à +800 ml au-dessus de 2500 m), convertie en verres de 250 ml. En altitude les pertes respiratoires approchent 2 L/j et la soif est un mauvais indicateur : bois par rythme (gorgées régulières), pas par envie. Urines paille claire = bon signal.' },
      hbGh: { t: 'Glucides à l\'effort : ta cible', h: 'Repères : 0–30 g/h de 45 min à 1 h, 30–60 g/h de 1 à 2,5 h, 60–90 g/h au-delà. La cible affichée (75 g/h à vélo, 60 en course) est celle que le gut training doit te permettre d\'atteindre sans troubles digestifs : d\'où le lien direct avec le protocole.' },
      hbGluJour: { t: 'Glucides du jour : ta cible', h: 'Repère moyen 6 g/kg/j (+1 au-dessus de 2000 m, jusqu\'à 8–10 en grosse charge), mais la vraie cible varie avec la séance : de 3,5 g/kg un jour de repos à 7,5–9,5 g/kg après une grosse sortie — c\'est ce que le Plan du Jour calcule. L\'estimation « Toi » se base sur ton nombre de prises ; le Plan du Jour chiffre la même cible avec ton poids réel. Le déficit énergétique est le premier frein à l\'acclimatation (RED-S).' },
      hbPrises: { t: 'Fractionnement : ta cible', h: 'Au-dessus de 2000 m, l\'appétit chute (dérégulation leptine/ghréline) alors que le métabolisme de repos monte de 5 à 10 % : 5–6 prises valent mieux que 3 gros repas, même sans faim. En dessous, 4–5 prises suffisent.' },
      hbPdj: { t: 'Petit-déjeuner : la base', h: 'Le petit-déjeuner porte la ration glucidique de la journée et protège la masse maigre en hypoxie. Le sauter compromet la séance du matin et la récupération de la veille : c\'est le premier réflexe à corriger en stage.' },
      hbBoisson: { t: 'Boisson d\'effort : la cible', h: 'Au-delà de 60–75 min, l\'eau seule ne couvre ni les glucides ni le sodium. Cible : glucides 30–60 g/h et sodium 300–600 mg/L dans la boisson. Teste ton mix en entraînement, jamais le jour J — c\'est l\'objet du gut training.' },
      hbProt: { t: 'Protéines récupération', h: '~0,3 g/kg (soit 20–25 g) de protéines dans l\'heure qui suit la séance pour relancer la synthèse protéique musculaire, d\'autant plus importante en hypoxie où la dégradation est accrue.' },
      hbFer: { t: 'Fer : ta cible', h: 'Cible ferritine ≥ 50 ng/mL (homme) / 40 (femme) avant un bloc hypoxique. Vitamine C aux repas (absorption ×2–3), thé/café/calcium à distance (~2 h). Supplémentation uniquement sur bilan et avis médical.' },
      stageDay: { t: 'Chronologie du stage', h: 'Dès que les dates sont renseignées (Pré-stage), l\'app sait où tu en es chaque jour : compte à rebours J-x avant le départ, puis J1, J2, J3… et la phase correspondante — aiguë J1–J5 (acclimatation, diurèse, appétit en baisse), transition J6–J12, acclimatée J13+. Le badge dans l\'en-tête affiche le jour courant sur toutes les pages, la phase des zones (bouton « Auto (dates) ») suit le calendrier, et le Plan Nutrition adapte ses conseils au jour : hydratation prioritaire en phase aiguë, montée du fueling en transition, intensité possible une fois acclimaté.' },
      hbAlcool: { t: 'Alcool en stage', h: 'L\'alcool double le frein à l\'acclimatation : diurèse (déshydratation, surtout le soir en altitude sèche) et sommeil dégradé (moins d\'EPO nocturne, récupération amoindrie). À suspendre pendant le stage.' },
      nutriAltitude: { t: 'Nutrition en altitude', h: 'Au-dessus de 2000 m : appétit en chute (dérégulation leptine/ghréline), métabolisme de repos +5 à 10 %, pertes respiratoires jusqu\'à ~2 L/j et diurèse des premiers jours. D\'où le fractionnement en 5–6 prises, les cibles majorées et la surveillance de la couleur des urines.' },
      nutriHydratation: { t: 'Hydratation en altitude', h: 'En altitude, l\'air est sec et vous respirez beaucoup plus : les pertes d\'eau par la respiration peuvent approcher 2 L/j, sans compter la diurèse des premiers jours. Objectif : 2 à 3 L/j, urines claires. La déshydratation concentre le plasma : FC plus élevée, performance réduite, maux de tête pris à tort pour du mal aigu, et KPI du dashboard faussés.' },
      nutriGlucides: { t: 'Glucides & énergie', h: 'En hypoxie, le corps puise davantage dans les glucides et dépense plus au repos, alors que l\'appétit baisse (dérégulation leptine/ghréline). Visez 6–8 g/kg/j (jusqu\'à 8–10 en grosse charge), une collation glucides + protéines dans l\'heure post-séance, et 30–60 g/h sur les sorties longues. Le déficit énergétique est le principal frein nutritionnel à l\'acclimatation (RED-S).' },
      nutriFer: { t: 'Fer & bilan sanguin', h: 'La carte « Fer » s\'adapte automatiquement à votre dernière prise de sang saisie dans l\'onglet Pré-stage : carence (ferritine < 30 ou CST < 20 %), réserves limites (< 50 H / 40 F), ou réserves optimales. Le fer conditionne la synthèse d\'hémoglobine : c\'est LE facteur limitant des gains d\'altitude. Vitamine C booste son absorption, café/thé/calcium la bloquent pendant ~2 h. Toute supplémentation forte se fait avec avis médical.' },
      nutriReperes: { t: 'Connaître les repères & précautions', h: 'Rappel des seuils utilisés par l\'app (ferritine, CST, CRP) et des précautions : jamais de supplémentation à forte dose sans bilan ni avis médical. Ces conseils sont éducatifs, basés sur la littérature (consensus Iron and the athlete, BJSM 2019 ; Stoffel et al., Blood 2017 ; ACSM), pas un avis médical personnalisé.' },
      identite: { t: 'Compléter ton profil', h: 'C\'est ta fiche d\'identité sportive : nom, discipline (vélo ou course), performances de référence en plaine (PMA en watts ou VMA en km/h), poids, FC de repos et VFC de référence. Ces valeurs servent de base à tous les calculs de l\'app : elles sont en plaine, au repos, en forme. Renseigne-les soigneusement, elles conditionnent les zones et le score d\'aptitude.' },
      zonesPlaine: { t: 'Calibrer tes zones en plaine', h: 'Ici tu peux saisir tes zones personnalisées en plaine : puissance (watts), vitesse (km/h) ou fréquence cardiaque (bpm) pour chaque zone Z1 à Z5. Si tu ne remplis rien, l\'app les estime automatiquement à partir de ta PMA ou VMA. Ces zones servent de référence pour les calculs en altitude et pour classer tes séances importées (FIT).' },
      sites: { t: 'Choisir ton site d\'altitude', h: 'Choisis ton site d\'altitude parmi les presets (Prémanon, Font-Romeu, Tignes, Sierra Nevada LHTL…) : l\'app calcule la pression d\'oxygène inspiré (PiO2) correspondante et détecte automatiquement ton protocole (LHTH : tout en altitude, ou LHTL : dormir haut, s\'entraîner bas). Le profil de montagne montre où se situent ton sommeil et tes séances.' },
      sang: { t: 'Remplir ton bilan sanguin', h: 'Renseigne ta dernière prise de sang : ferritine (réserves de fer), hémoglobine, coefficient de saturation de la transferrine (CST), réticulocytes, sTfR et CRP (inflammation). L\'app calcule un statut martial : le fer est LA matière première des globules rouges qui transportent l\'O2. Des réserves insuffisantes = stage en altitude inefficace. Toute supplémentation se discute avec un médecin.' },
      zonesPhase: { t: 'Ajuster tes zones en altitude', h: 'En altitude, ton endurance diminue : ces zones sont tes zones de plaine recalibrées pour l\'altitude et la phase du stage (aiguë, transition, acclimatée). Elles existent en 3 unités : vitesse ou puissance selon ta discipline, et fréquence cardiaque. Utilise-les pour calibrer tes séances sur le terrain.' },
      calibration: { t: 'Calibration terrain (J2)', h: 'Le J2 du stage, fais 10 minutes à allure Z2 de plaine et note ta SpO2 à l\'effort et la dérive de ta FC par rapport à la plaine. Ces deux mesures personalisent le modèle : la perte aérobie devient la tienne, pas une moyenne théorique. Active la case pour appliquer la correction.' },
      questionnaires: { t: 'Répondre aux questionnaires', h: 'Trois questionnaires courts : l\'indice de Hooper (sommeil, stress, fatigue, douleurs — sur 7), le PSS-4 (stress perçu de la semaine) et tes antécédents (mal aigu des montagnes, maladie récente, sommeil court). Ils alimentent le score d\'aptitude : un stress ou une fatigue élevés avant le départ augmentent le risque de malologie en altitude.' },
      bilanDepart: { t: 'Vérifier ton aptitude au départ', h: 'Synthèse automatique de ta préparation : score d\'aptitude global, réserves de fer, questionnaires et conseils d\'altitude par paliers (déconseillée, modérée, classique, haute). C\'est la photo à regarder avant de réserver ton stage.' },
      releve: { t: 'Faire ton relevé matinal', h: 'Le geste quotidien : chaque matin, note ta SpO2, ta FC de repos, ta VFC, ton poids, les heures d\'hypoxie, l\'altitude de sommeil et tes symptômes (Lake Louise). Ta série de suivi grandit d\'un jour à chaque relevé et retombe à zéro si tu sautes un jour. La séance du jour se saisit dans la carte Entraînement.' },
      entrainement: { t: 'Saisir ta séance du jour', h: 'Choisis d\'abord la date de la séance, puis la durée en minutes, le RPE (ressenti de l\'effort de 0 à 10) et le milieu réel (plaine ou altitude ; Auto le déduit de ton altitude de sommeil). Touche « Ajouter la séance » : tu peux ajouter plusieurs séances le même jour (elles s\'additionnent dans la charge du jour) et les retirer depuis la liste. La charge sRPE = durée × RPE (Foster) alimente le suivi de charge et les alertes de surmenage.' },
      fit: { t: 'Importer une séance (FIT / GPX / TCX)', h: 'Si ta montre ou ton compteur (Garmin, Wahoo, Polar, Coros…) exporte des fichiers .fit, .gpx ou .tcx (ou une archive .zip/.gz), importe-les ici : l\'app lit la durée, la FC moyenne et max, la puissance, la distance et l\'altitude, et calcule ton temps dans chaque zone. En import massif, une barre de progression suit l\'analyse fichier par fichier (annulable à tout moment), la file reste pilotable (tout intégrer, replier, vider, retirer une séance) et les doublons sont signalés. Chaque séance place le jour suggéré selon ton planning. Si au moins 3 jours d\'activité à ≥ 1500 m sont détectés, l\'app te propose même ces dates comme stage. Tout est lu localement sur ton téléphone, rien n\'est envoyé sur Internet. Astuce : dans Garmin Connect, activité → roue dentée → « Exporter au format FIT ».' },
      missions: { t: 'Missions journalières', h: 'Ta check-list du moment : chaque ligne est une donnée à remplir selon ta phase (pré-stage, stage, post-stage). Touche une ligne non cochée : l\'app ouvre le bon onglet, déplie la carte concernée et te place dessus. Une ligne cochée = donnée à jour.' },
      mission: { t: 'Mission du jour', h: 'Ton copilote quotidien. En tête, le conseil du jour : la séance recommandée et l\u2019altitude de sommeil à viser ce soir, calculées sur TES données du moment (sympt\u00f4mes Lake Louise, SpO2, fatigue FCR/VFC, sommeil, charge) et ancrées dans la littérature (consensus WMS 2019 sur l\u2019ascension et le MAM, ACWR de Gabbett 2016, monotonie de Foster). Tape « Pourquoi cette recommandation ? » pour voir les signaux qui ont déclenché le conseil. Dessous : les cases à cocher du jour et les accès rapides.' },
      lexique: { t: 'Lexique', h: 'Tous les sigles de l\u2019app traduits en langage courant : mesures du matin (SpO2, VFC, FCR), charge (RPE, sRPE), santé (Lake Louise, ferritine, CST) et protocoles (LHTL, PiO2, RED-S). À garder sous la main pour relire tes rapports sans dictionnaire.' },
      altProfile: { t: 'Voir ton profil d\'altitude', h: 'Jour après jour, l\'altitude réelle de tes séances : celle des fichiers FIT importés ou celle saisie dans le relevé matinal. Les bandes de fond repèrent les étages (plaine, 1500-2500 m, au-delà de 2500 m) : tu vois d\'un coup d\'œil si tu respectes le protocole LHTL prévu — dormir haut, t\'entraîner bas — et comment tu montes progressivement.' },
      courbe: { t: 'Suivre ta courbe d\'acclimatation', h: 'Le graphique de ton acclimatation : SpO2 (qui monte), FC de repos (qui descend) et charge d\'entraînement jour par jour. L\'échelle SpO2 s\'adapte à tes valeurs pour rendre chaque variation visible, et les bandes de fond repèrent les phases (aiguë J1-5, transition J6-12, acclimatée J13+). Touche la courbe pour inspecter une journée, tape une légende pour masquer/afficher une série. Une SpO2 qui remonte et une FC qui se stabilise = ton corps s\'adapte.' },
      acclimProgress: { t: 'Suivre ton acclimatation', h: 'Cette courbe retrace le score d\'acclimatation (0–100) recalculé jour par jour à partir de toutes tes métriques croisées (SpO2, FC repos, VFC, Lake Louise, poids, dose hypoxique, régularité). Une courbe qui monte = ton corps s\'adapte progressivement à l\'altitude. La pastille indique la variation entre le premier et le dernier point.' },
      compareProfiles: { t: 'Comparer tes profils', h: 'Sélectionne deux athlètes pour comparer leurs scores unifiés côte à côte : indice global d\'aptitude (qui relie biologie, forme, signaux du jour et acclimatation), score d\'acclimatation, et chaque composante détaillée. Idéal pour un coach qui suit plusieurs sportifs.' },
      comparatif: { t: 'Comparer plaine et altitude', h: 'Cette carte compare tes séances réalisées en plaine et en altitude. Le chiffre clé : le coût cardiaque (FC moyenne ÷ RPE). En début de stage, ta FC est plus élevée qu\'en plaine à effort égal : c\'est le surcoût hypoxique. Au fil des jours, s\'il redescend, c\'est le signe que tu acclimates. Il faut des séances des deux milieux (saisies ou importées en FIT) pour l\'activer.' },
      indicateurs: { t: 'Surveiller tes alertes terrain', h: 'Tes KPI du stage : SpO2 moyenne, évolution de la FC de repos, VFC, poids et symptômes Lake Louise, avec des alertes automatiques (fatigue autonome, mal aigu, perte de poids, inflammation). Une alerte n\'est pas un diagnostic : c\'est un signal pour lever le pied ou en parler à un encadrant.' },
      dose: { t: 'Accumuler ta dose hypoxique', h: 'La dose hypoxique cumule tes heures passées en altitude (km·h). La littérature (Garvican-Lewis) montre que le gain d\'hémoglobine devient notable à partir d\'environ 400 km·h, avec une cible optimale de 600 à 1000 km·h sur un stage. Cette valeur reste une estimation.' },
      surcomp: { t: 'Suivre ton retour en plaine', h: 'Le retour en plaine est la phase la plus intéressante : pendant ~14 jours, ta masse d\'hémoglobine reste élevée alors que le coût de l\'effort chute. C\'est la fenêtre pour viser tes performances (courses, records, compétitions). L\'app t\'indique les moments clés de cette fenêtre. En dessous, le suivi post-stage te laisse noter tes sensations chaque jour après le retour : l\'app en déduit ton pic de forme personnel et le mémorise pour tes prochains stages.' },
      postPeak: { t: 'Suivi post-stage — pic de forme', h: 'La surcompensation après l\'altitude varie beaucoup d\'un athlète à l\'autre (en général entre J+7 et J+21 après le retour). Chaque jour, note ta forme et tes jambes de 1 à 5 : l\'app lisse ces sensations sur 3 jours, repère ta meilleure période et l\'estime comme ton pic de forme personnel. Mémorise-le à la fin du suivi : il ressortira lors de tes prochains stages pour t\'aider à placer tes courses clés. C\'est un ressenti subjectif, pas une mesure physiologique — croise-le avec tes performances réelles.' },
      bilanPre: { t: 'Bilan avant départ (résumé)', h: 'Résumé compact de ton bilan avant le départ : verdict global et points bloquants ou de vigilance. Le détail complet (sang, questionnaires, conseils par palier d\'altitude) est dans l\'onglet Pré-stage : le bouton de la carte y mène directement.' },
      planning: { t: 'Planifier ton stage', h: 'Le déroulé type de ton stage semaine par semaine : arrivée et acclimatation (Z1–Z2 uniquement), montée de charge, affûtage et retour. Un repère de structure, à adapter à ton plan d\'entraînement.' },
      charge7: { t: 'Surveiller ta charge (7–28 j)', h: 'La charge d\'entraînement (durée × RPE) des 7 derniers jours, compar\u00e9e \u00e0 la semaine pr\u00e9c\u00e9dente, avec deux indicateurs de risque : la monotonie de Foster (charges 7 j trop uniformes = risque de surcharge, vigilant au-dessus de 2) et l\'ACWR (charge aiguë 7 j / chronique 28 j, zone s\u00fbre 0,8\u20131,3 ; au-dessus de 1,5 le risque de blessure augmente). En altitude, r\u00e9duis la charge de 20 \u00e0 30 % les premiers jours.' },
      checklist: { t: 'Suivre ta checklist de préparation', h: 'Les tâches à ne pas oublier avant et pendant le stage : bilan sanguin, hyperhydratation, test J2, etc. Coche au fur et à mesure — l\'état est sauvegardé par profil. Les items marqués « Avis médical » (supplémentation J-14, hyperhydratation J-1) dépendent de ton bilan et de ton médecin : le bouton ⓘ détaille pourquoi et renvoie vers l\'onglet Nutrition.' },
      chkComplements: { t: 'J-14 : supplémentation martiale + Vitamine C', h: 'Item soumis à avis médical : il ne concerne que les athlètes dont la ferritine est basse ou limite, après avis médical. Le point de départ est ta prise de sang (J-21). Pour comprendre l\'intérêt du fer et de la vitamine C en altitude, ouvrez la section <button type="button" class="btn-outline" style="padding:2px 10px; font-size:0.72rem; vertical-align:middle;" onclick="goToNutrition(\'nutriComplementsCard\')">Intérêt des compléments en altitude</button> de l\'onglet Nutrition.' },
      chkHyperhydratation: { t: 'J-1 : Hyperhydratation bicarbonatée/sodée', h: 'Item soumis à avis médical : boire environ 750 mL d\'une boisson sodée la veille du départ aide à stocker de l\'eau (le sodium retient l\'eau, contrairement à l\'eau pure). Les preuves d\'un effet direct sur le mal aigu des montagnes sont limitées. Pour le détail, ouvrez la section <button type="button" class="btn-outline" style="padding:2px 10px; font-size:0.72rem; vertical-align:middle;" onclick="goToNutrition(\'nutriHydraCard\')">Hydratation & sodium</button> de l\'onglet Nutrition.' },
      nutriComplements: { t: 'Choisir tes compléments', h: 'Fer, vitamine C et sodium : ce que dit la littérature, quand c\'est utile, et pourquoi tout cela se décide avec ton médecin à partir de ta prise de sang.' },
      calendrier: { t: 'Voir ton calendrier', h: 'Ton suivi mois par mois sur les vraies dates : chaque case montre un point vert (relev\u00e9 matinal fait) et une pastille par s\u00e9ance \u2014 verte en altitude, bleue en plaine, en pointill\u00e9s quand les donn\u00e9es viennent d\'un fichier FIT (pos\u00e9 automatiquement \u00e0 sa date de r\u00e9alisation). Touche un jour pour voir le d\u00e9tail et corriger le milieu (altitude/plaine) d\'une s\u00e9ance si n\u00e9cessaire : le comparatif plaine/altitude se met \u00e0 jour.' },
      archives: { t: 'Revoir tes stages archivés', h: 'Quand un stage est termin\u00e9, archive-le : toutes ses journ\u00e9es sont sauvegard\u00e9es ici et le journal repart \u00e0 z\u00e9ro pour le stage suivant. L\'app compare automatiquement le stage en cours au pr\u00e9c\u00e9dent (jours relev\u00e9s, charge sRPE, SpO2 moyenne, dose hypoxique, sympt\u00f4mes) pour visualiser tes progr\u00e8s d\'un stage \u00e0 l\'autre. Les archives restent dans ce navigateur : pense \u00e0 la sauvegarde JSON.' },
      reglages: { t: 'Réglages & Données', h: 'Gestion des profils (créer, changer, supprimer), exports (CSV, sauvegarde JSON complète, lien de partage), thème clair/sombre et statut du service worker. En cas d\'affichage figé après une mise à jour, utilise « Réparer ici » : ça purge le cache et recharge l\'app. Pense à télécharger une sauvegarde JSON régulièrement : tes données ne vivent que dans ce navigateur.' },
      aPropos: { t: 'À propos & Limites', h: 'L\'app est un outil de suivi et de préparation, pas un dispositif médical : toutes les valeurs affichées (perte aérobie, gain d\'hémoglobine, score d\'aptitude…) sont des estimations issues de modèles publiés, recalculées sur ton appareil. Aucune donnée ne quitte ton téléphone. Pour toute décision de santé, parle-en à un médecin.' }
    };

    function goToNutrition(anchorId) {
      closeSheets();
      switchTabByIndex(4);
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
    }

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
      { id: 'logHrv', label: 'VFC (ms)', min: 15, max: 250 },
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

    /* ===== v109 : mission du jour — le copilote quotidien ===== */
    /* ===== v140 : missions journalières — check-list cliquable des données à remplir =====
       Remplace le message d'ouverture (v138) : la check-list se met à jour selon la phase
       et chaque mission non faite envoie directement sur la carte à remplir. */
    function dailyMissions() {
      const p = getCur() || {};
      const sc = stageCtx();
      const logs = p.logs || [];
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const sameDay = t => {
        if (t == null) return false;
        const d = new Date(t);
        return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
      };
      const realLogs = logs.filter(l => l && l.demo !== true);
      const todayLog = realLogs.find(l => sameDay(logDateMs(l)))
        || (sc.set && sc.phase === 'during' ? realLogs.find(l => !logDateMs(l) && l.day === sc.day) : null);
      const morningDone = !!(todayLog && (todayLog.spo2 != null || todayLog.rhr != null || todayLog.hrv != null || todayLog.wt != null));
      const sessionDone = !!(todayLog && (todayLog.dur || (todayLog.sessions && todayLog.sessions.length)));
      const nIdent = ['athleteName', 'sport', 'sex', 'refPerf', 'weight', 'rhrBase', 'hrvBase'].filter(f => !p[f]).length;
      const pzArr = (p.pz && p.pz[p.sport || 'W']) || [];
      const pzOk = [0, 1, 2, 3, 4].every(i => pzArr[i] && pzArr[i][0] > 0 && pzArr[i][1] > 0);
      const sitesOk = p.sleepAlt > 0 && p.trainAlt > 0;
      const bloodOk = p.bloodEnabled === false || p.bloodDone || (p.ferritin && p.hb && p.cst);
      const q = p.q || {};
      const qDone = ['h1', 'h2', 'h3', 'h4', 's1', 's2', 's3', 's4', 'a1', 'a2', 'a3'].some(k => q[k] !== undefined && q[k] !== '');
      const pl = postLogData(p);
      const postToday = !!(pl.byDate && pl.byDate[new Date().toISOString().slice(0, 10)] !== undefined);
      const m = [
        { done: !nIdent, label: 'Compléter ton profil', tab: 0, card: 'cardIdentite' },
        { done: sc.set, label: 'Planifier ton stage', tab: 1, card: 'cardPlanning' },
        { done: sitesOk, label: 'Choisir ton site d\'altitude', tab: 0, card: 'cardSitesRef' },
        { done: pzOk, label: 'Calibrer tes zones en plaine', tab: 0, card: 'cardZonesPlaine' }
      ];
      if (sc.set && sc.phase === 'pre') {
        m.push({ done: !!bloodOk, label: 'Remplir ton bilan sanguin', tab: 1, card: 'bloodCard' });
        m.push({ done: qDone, label: 'Répondre aux questionnaires', tab: 1, card: 'cardQuest' });
        m.push({ done: false, label: 'Cocher la checklist avant départ', tab: 1, card: 'cardChecklist' });
      }
      if (sc.set && sc.phase === 'during') {
        m.push({ done: morningDone, label: 'Faire ton relevé matinal', tab: 2, card: 'quickLogCard' });
        m.push({ done: sessionDone, label: 'Saisir ta séance du jour', tab: 2, card: 'trainCard' });
      }
      if (sc.set && sc.phase === 'post') {
        m.push({ done: postToday, label: 'Noter tes sensations du jour', tab: 3, card: 'cardSurcomp' });
        m.push({ done: morningDone, label: 'Faire ton relevé matinal', tab: 2, card: 'quickLogCard' });
      }
      return m;
    }

    function renderDailyMissions() {
      const box = document.getElementById('missionsBox');
      if (!box) return;
      const ms = dailyMissions();
      const remaining = ms.filter(x => !x.done).length;
      let html = remaining
        ? '<div class="missions-count">' + remaining + ' mission' + (remaining > 1 ? 's' : '') + ' à accomplir — touche une ligne pour y aller</div>'
        : '<div class="missions-count ok">Tout est à jour — bravo !</div>';
      html += '<div class="missions-list">' + ms.map(x =>
        '<div class="mission-item' + (x.done ? ' done' : '') + '" role="button" tabindex="0" onclick="goToMission(' + x.tab + ',\'' + x.card + '\')">'
        + '<span class="mission-check">' + (x.done ? '✓' : '') + '</span>'
        + '<span class="mission-label">' + x.label + '</span>'
        + '<span class="mission-go">→</span></div>').join('') + '</div>';
      box.innerHTML = html;
    }

    /* ===== v141 : notice de première ouverture — la routine des missions journalières ===== */
    function showMissionsNotice() {
      const p = getCur();
      if (!p || p.missionsNoticeOk || p.onboardVersion !== ONBOARD_VERSION || !tutoDone()) return;
      openSheet('noticeSheet');
    }

    function dismissMissionsNotice() {
      const p = getCur();
      if (p && !p.missionsNoticeOk) { p.missionsNoticeOk = true; saveDB(); }
      closeSheets();
    }

    /* ===== v144 : sous-onglets de l'Analyse — Mon état / Mon évolution / Mon historique ===== */
    const DASH_SUBTABS = {
      etat: ['cardScores', 'cardAptitudeDepart', 'cardAcclimProgress', 'cardDose', 'cardCharge', 'cardSurcomp'],
      evo: ['cardFilStage', 'altProfileCard', 'cardCourbe', 'cardComparatif', 'cardZonesAlt', 'cardCalendrier'],
      histo: ['cardArchives', 'cardCompareProfils']
    };
    const CARD_DASH_SUB = { cardScores: 'etat', cardAptitudeDepart: 'etat', cardAcclimProgress: 'etat', cardDose: 'etat', cardCharge: 'etat', cardSurcomp: 'etat', cardFilStage: 'evo', altProfileCard: 'evo', cardCourbe: 'evo', cardComparatif: 'evo', cardZonesAlt: 'evo', cardCalendrier: 'evo', cardArchives: 'histo', cardCompareProfils: 'histo' };

    function switchDashSub(sub) {
      const p = getCur();
      if (p && p.dashSub !== sub) { p.dashSub = sub; saveDB(); }
      const shown = DASH_SUBTABS[sub] || DASH_SUBTABS.etat;
      [].concat(DASH_SUBTABS.etat, DASH_SUBTABS.evo, DASH_SUBTABS.histo).forEach(id => {
        const c = document.getElementById(id);
        if (c) c.style.display = shown.includes(id) ? '' : 'none';
      });
      document.querySelectorAll('#dashSubtabs .subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === sub));
    }

    function goToMission(tab, cardId) {
      switchTabByIndex(tab);
      if (CARD_DASH_SUB[cardId]) switchDashSub(CARD_DASH_SUB[cardId]);
      const card = document.getElementById(cardId);
      if (!card) return;
      if (card.classList.contains('is-collapsed')) {
        const cards = Array.from(document.querySelectorAll('#swipeArea .card')).filter(c => !c.classList.contains('keep-open'));
        const i = cards.indexOf(card);
        card.classList.remove('is-collapsed');
        if (i >= 0) {
          const cur = getCur();
          if (!Array.isArray(cur.uiCollapsed)) cur.uiCollapsed = [];
          cur.uiCollapsed[i] = false;
          saveDB();
        }
      }
      setTimeout(() => { try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 150);
    }

    function renderDailyMission() {
      const box = document.getElementById('dailyMission');
      if (!box) return;
      const p = getCur();
      const sc = stageCtx();
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const logs = p.logs || [];
      const DAYMS = 86400000;
      /* v110 : correspondance sur le jour calendaire (les séances FIT à 8 h du matin
         débordent d'une fenêtre ±24 h et attrapaient la veille) */
      const sameDay = t => {
        if (t == null) return false;
        const d = new Date(t);
        return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
      };
      const todayLog = logs.find(l => sameDay(logDateMs(l)))
        || (sc.set && sc.phase === 'during' ? logs.find(l => l.day === sc.day) : null);
      const morningDone = !!(todayLog && (todayLog.spo2 != null || todayLog.rhr != null || todayLog.hrv != null || todayLog.wt != null));
      const sessionDone = !!(todayLog && (todayLog.dur || (todayLog.sessions && todayLog.sessions.length)));
      const row = (ok, txt) => '<div class="mission-row"><span class="mission-' + (ok ? 'ok' : 'todo') + '">' + (ok ? '✓' : '○') + '</span><span>' + txt + '</span></div>';
      /* v127 : plan du jour — séance + altitude de sommeil recommandées (moteur Calc, ancré littérature) */
      const plan = Calc.computeDailyPlan(p, logs, sc);
      let planHtml = '<div class="daily-plan' + (plan.urgent ? ' plan-urgent' : '') + '">';
      planHtml += '<div class="plan-kicker">Conseil du jour — séance &amp; altitude</div>';
      planHtml += '<div class="plan-action">' + plan.label + '</div>';
      if (plan.detail) planHtml += '<div class="plan-detail">' + plan.detail + '</div>';
      if (plan.sleepNote) planHtml += '<div class="plan-sleep">🛏 ' + plan.sleepNote + '</div>';
      if (plan.reasons && plan.reasons.length) {
        planHtml += '<details class="plan-why"><summary>Pourquoi cette recommandation ?</summary>'
          + plan.reasons.map(r => '<div class="plan-ref"><b>' + r.t + '</b> — ' + r.ref + '</div>').join('')
          + '</details>';
      }
      planHtml += '</div>';
      let head;
      if (!sc.set) head = 'Aucun stage planifié. Prochaine étape : renseigner les dates dans Pré-stage → Planning.';
      else if (sc.phase === 'pre') head = 'Départ dans ' + sc.day + ' jour' + (sc.day > 1 ? 's' : '') + ' — bonne préparation !';
      else if (sc.phase === 'post') head = 'Stage terminé — pense à archiver ton journal dans Analyse → Historique des stages.';
      else {
        const fmtPD = iso => { try { return new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
        head = sc.label + (sc.total ? '/' + sc.total : '') + ' · <span class="phase-dot phase-' + sc.phaseNum + '"></span>' + sc.phaseName
          + (p.planStart ? ' (' + fmtPD(p.planStart) + (p.planEnd ? ' → ' + fmtPD(p.planEnd) : '') + ')' : '')
          + ' — ton programme aujourd\u2019hui :';
      }
      let html = planHtml + '<div class="mission-head">' + head + '</div>';
      /* v129 : dates du stage visibles sous le jour J + sortie en 1 clic (relance minify) */
      if (sc.set) html += '<div style="margin:-6px 0 8px;"><button type="button" class="plan-clear" onclick="clearStageDates()">✕ Ce n\u2019est pas mon stage — effacer ces dates</button></div>';
      html += row(morningDone, 'Relevé matinal' + (morningDone ? ' : fait' : ' (SpO2, FCR, VFC, poids) — 2 minutes dans Journal'));
      html += row(sessionDone, sessionDone ? 'Séance du jour saisie' : 'Séance du jour à saisir (ou import FIT)');
      if (FIT_QUEUE.length) html += row(false, FIT_QUEUE.length + ' séance(s) FIT en attente (Journal → Import FIT)');
      if (todayLog && todayLog.sleepH != null && todayLog.sleepH < 6.5) {
        html += '<div class="mission-advice" style="border-left-color:var(--warn); background:rgba(245,158,11,0.10); color:var(--text-secondary);">Nuit courte (' + todayLog.sleepH + ' h) : privilégie Z1 ou repos aujourd\u2019hui — l\u2019altitude fait payer le manque de sommeil.</div>';
      }
      if (sc.set && sc.phase === 'during') {
        const advice = sc.phaseNum === 1
          ? 'Phase aiguë : hydratation prioritaire (2,5 à 3 L/j), intensité modérée, surveille tes symptômes Lake Louise.'
          : sc.phaseNum === 2
            ? 'Phase transition : le fueling monte (glucides 6 à 8 g/kg/j), tu peux remettre de l\u2019intensité en séance.'
            : 'Phase acclimatée : ton corps a assimilé l\u2019altitude, profite des séances de qualité avant le retour.';
        html += '<div class="mission-advice p' + sc.phaseNum + '">' + advice + '</div>';
      }
      const arch = p.archives || [];
      html += '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">'
        + '<button class="btn btn-secondary" onclick="switchTabByIndex(2)">Ouvrir le Journal</button>'
        + (arch.length ? '<button class="btn btn-secondary" onclick="switchTabByIndex(3)">' + arch.length + ' stage(s) archivé(s) — revoir l\u2019historique</button>' : '')
        + '</div>';
      box.innerHTML = html;
    }

    /* ===== v129 : effacer les dates de stage depuis la Mission (bouton « ce n'est pas mon stage ») ===== */
    function clearStageDates() {
      const p = getCur(); if (!p) return;
      p.planStart = ''; p.planEnd = '';
      loadPreFields();
      saveAndCompute();
      renderDailyMission();
      showToast('Dates de stage effacées — retour au mode « hors stage »', 'ok');
    }

    /* ===== v109 : récap de la journée sélectionnée dans le Journal ===== */
    function renderDayRecap() {
      const el = document.getElementById('dayRecap');
      if (!el) return;
      const day = parseInt((document.getElementById('logDay') || {}).value, 10) || 1;
      const l = (getCur().logs || []).find(x => x.day === day);
      if (!l) { el.style.display = 'none'; el.innerHTML = ''; return; }
      const bits = [];
      if (l.spo2 != null) bits.push('SpO2 ' + l.spo2 + ' %');
      if (l.rhr != null) bits.push('FCR ' + l.rhr + ' bpm');
      if (l.hrv != null) bits.push('VFC ' + hrvMs(l.hrv) + ' ms');
      if (l.dur) bits.push(l.dur + ' min • ' + (l.srpe || 0) + ' UA');
      if (l.fit) bits.push('FIT');
      el.style.display = '';
      el.innerHTML = '<b>J' + day + ' — déjà enregistré :</b> ' + (bits.length ? bits.join(' · ') : 'relevé vide');
    }

    /* ===== v110 : import d'une archive de stage (JSON) — le pendant de l'export ===== */
    function importArchiveData(obj) {
      const p = getCur();
      const a = obj && (obj.archive || obj);
      if (!a || !Array.isArray(a.logs) || !a.logs.length) return { ok: false, err: 'Structure inconnue : pas de stage dans ce fichier' };
      p.archives = p.archives || [];
      const dup = p.archives.some(x => x.label === a.label && x.closedAt === a.closedAt && (x.logs || []).length === a.logs.length);
      if (dup) return { ok: false, err: 'Ce stage est d\u00e9j\u00e0 dans l\u2019historique (doublon)' };
      p.archives.push({
        label: a.label || 'Stage import\u00e9',
        closedAt: a.closedAt || new Date().toISOString(),
        site: a.site || '',
        logs: a.logs
      });
      saveDB();
      renderArchives();
      renderDailyMission();
      return { ok: true, n: a.logs.length };
    }

    function importArchiveBackup(event) {
      const file = event && event.target && event.target.files && event.target.files[0];
      if (!file) return;
      if (typeof FileReader === 'undefined') { showToast('Import indisponible sur cet appareil', 'warn'); return; }
      const reader = new FileReader();
      reader.onload = e => {
        let obj = null;
        try { obj = JSON.parse(e.target.result); } catch (err) { showToast('Fichier illisible (JSON invalide)', 'warn'); return; }
        const res = importArchiveData(obj);
        if (!res.ok) { showToast(res.err, 'warn'); return; }
        showToast('Stage archiv\u00e9 import\u00e9 (' + res.n + ' jours)', 'ok');
      };
      reader.readAsText(file);
      event.target.value = '';
    }

    /* ===== v109 : export d'un stage archivé en JSON ===== */
    function exportArchive(i) {
      const p = getCur();
      const a = p.archives && p.archives[i];
      if (!a) return;
      const payload = JSON.stringify({ app: 'Passeport Altitude Pro', version: APP_VERSION, archive: a }, null, 2);
      if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
        showToast('Export indisponible sur cet appareil', 'warn');
        return;
      }
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const aEl = document.createElement('a');
      aEl.href = url;
      aEl.download = 'passeport-stage-' + String(a.closedAt || '').slice(0, 10) + '.json';
      document.body.appendChild(aEl);
      aEl.click();
      setTimeout(() => { try { URL.revokeObjectURL(url); aEl.remove(); } catch (e) {} }, 800);
      showToast('Stage archivé exporté en JSON', 'ok');
    }

    /* ===== v107 : profil d'altitude du stage ===== */
    let altProfileChartInstance = null;
    const ALT_PROFILE_PLUGIN = {
      id: 'altBands',
      beforeDatasetsDraw(chart, args, opts) {
        const bands = (opts && opts.bands) || [];
        const y = chart.scales && chart.scales.y;
        if (!y || !chart.chartArea) return;
        bands.forEach(b => {
          if (b.to == null) return;
          const y1 = y.getPixelForValue(b.from == null ? y.min : b.from);
          const y2 = y.getPixelForValue(b.to);
          const ctx = chart.ctx;
          ctx.save();
          ctx.fillStyle = b.color;
          ctx.fillRect(chart.chartArea.left, Math.min(y1, y2), chart.chartArea.width, Math.abs(y2 - y1));
          ctx.restore();
        });
      }
    };

    function renderAltProfile() {
      const card = document.getElementById('altProfileCard');
      if (!card) return;
      const cv = document.getElementById('altProfileCanvas');
      const sumEl = document.getElementById('altProfileSummary');
      const empty = document.getElementById('altProfileEmpty');
      const p = getCur();
      const pts = (p.logs || [])
        .filter(l => (l.fit && l.fit.alt != null) || l.alt != null)
        .map(l => ({ day: l.day, alt: l.fit && l.fit.alt != null ? l.fit.alt : l.alt }))
        .sort((a, b) => a.day - b.day);
      if (!pts.length) {
        if (empty) empty.style.display = '';
        if (sumEl) sumEl.textContent = '';
        if (cv && cv.parentElement) cv.parentElement.style.display = 'none';
        if (altProfileChartInstance) { try { altProfileChartInstance.destroy(); } catch (e) {} altProfileChartInstance = null; }
        return;
      }
      if (empty) empty.style.display = 'none';
      if (cv && cv.parentElement) cv.parentElement.style.display = '';
      const maxA = Math.max.apply(null, pts.map(x => x.alt));
      const minA = Math.min.apply(null, pts.map(x => x.alt));
      const avgA = Math.round(pts.reduce((a, b) => a + b.alt, 0) / pts.length);
      const nAlt = pts.filter(x => x.alt >= 1500).length;
      if (sumEl) sumEl.textContent = 'Altitude des séances : ' + minA + ' à ' + maxA + ' m (moyenne ' + avgA + ' m) • ' + nAlt + ' séance' + (nAlt > 1 ? 's' : '') + ' à 1500 m ou plus.';
      if (typeof Chart === 'undefined') return;
      if (altProfileChartInstance) { try { altProfileChartInstance.destroy(); } catch (e) {} altProfileChartInstance = null; }
      altProfileChartInstance = new Chart(cv, {
        type: 'line',
        data: {
          labels: pts.map(x => 'J' + x.day),
          datasets: [{
            label: 'Altitude (m)',
            data: pts.map(x => x.alt),
            borderColor: '#7dd3fc',
            backgroundColor: 'rgba(125, 211, 252, 0.18)',
            fill: true,
            tension: 0.25,
            pointRadius: 3,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: {
            legend: { display: false },
            altBands: { bands: [
              { from: 0, to: 1500, color: 'rgba(148, 163, 184, 0.10)' },
              { from: 1500, to: 2500, color: 'rgba(125, 211, 252, 0.10)' },
              { from: 2500, to: 4200, color: 'rgba(251, 146, 56, 0.17)' }
            ] }
          },
          scales: {
            y: { suggestedMin: 0, suggestedMax: Math.max(3000, maxA + 400), ticks: { callback: v => v + ' m' } }
          }
        },
        plugins: [ALT_PROFILE_PLUGIN]
      });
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
        logs: logs,
        postLog: p.postLog || null
      });
      p.logs = [];
      p.demoLogs = false;
      document.getElementById('logDay').value = 1;
      saveDB();
      renderLogs();
      renderArchives();
      saveAndCompute();
      showToast('Stage archivé (' + logs.length + ' jours) — journal remis à zéro', 'ok');
      setTimeout(() => showToast('Pense à télécharger une sauvegarde JSON (Réglages → Partage & Exports)', 'warn'), 2600);
      updateBackupReminder();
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
          return '<div class="arch-row"><div><b>' + a.label + '</b><div class="sub">' + st.days + ' jours • ' + st.load + ' UA • SpO2 moy ' + (st.avgSpo2 != null ? st.avgSpo2 + ' %' : '—') + ' • ' + st.kmh + ' km·h • ' + a.site + '</div></div><button class="log-del" style="color:var(--accent);" onclick="exportArchive(' + i + ')" aria-label="Exporter ce stage en JSON" title="Exporter en JSON">⤓</button><button class="log-del" onclick="deleteArchive(' + i + ')" aria-label="Supprimer ce stage archivé">×</button></div>';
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
      renderArchiveCurve(p, arch);
    }

    /* ===== v107 : courbes d'acclimatation superposées (archives + stage en cours) ===== */
    let archiveCurveChartInstance = null;
    function renderArchiveCurve(p, arch) {
      const curve = document.getElementById('archiveCurve');
      if (!curve) return;
      const cv = document.getElementById('archiveCurveCanvas');
      const sumEl = document.getElementById('archiveCurveSummary');
      const grays = ['rgba(100, 116, 139, 0.55)', 'rgba(148, 163, 184, 0.55)', 'rgba(203, 213, 225, 0.55)'];
      const spo2Series = day => (day.logs || []).filter(l => l.spo2 != null).sort((a, b) => a.day - b.day).map(l => ({ d: l.day, v: l.spo2 }));
      const series = [];
      (arch || []).slice(-3).forEach((a, i) => {
        const pts = spo2Series(a);
        if (pts.length >= 2) series.push({ label: a.label, pts, cur: false, gray: grays[Math.min(i, 2)] });
      });
      const curPts = spo2Series({ logs: p.logs || [] });
      if (curPts.length >= 2) series.push({ label: 'Stage en cours', pts: curPts, cur: true });
      if (!series.length) { curve.style.display = 'none'; return; }
      curve.style.display = 'block';
      /* vitesse d'acclimatation : SpO2 du stage en cours vs précédent au même jour de stage */
      let speedTxt = '';
      if (series.length >= 2) {
        const curS = series[series.length - 1];
        const prevS = series[series.length - 2];
        const common = curS.pts.filter(x => prevS.pts.some(y => y.d === x.d)).map(x => x.d);
        if (common.length) {
          const D = common.indexOf(5) >= 0 ? 5 : common[common.length - 1];
          const cvv = curS.pts.find(x => x.d === D).v;
          const pvv = prevS.pts.find(x => x.d === D).v;
          const delta = Math.round((cvv - pvv) * 10) / 10;
          speedTxt = 'Vitesse d\u2019acclimatation : à J' + D + ', SpO2 ' + cvv + ' % contre ' + pvv + ' % au stage précédent (' + (delta >= 0 ? '+' : '') + delta + ' pts' + (delta > 0 ? ' — tu t\u2019acclimates plus vite' : delta < 0 ? ' — acclimatation plus lente, garde la patience' : ' — rythme identique') + ').';
        }
      }
      if (!speedTxt) speedTxt = 'Courbe du stage en cours : dès que tu auras archivé un premier stage, les courbes se superposeront pour comparer les acclimations.';
      if (sumEl) sumEl.textContent = speedTxt;
      if (typeof Chart === 'undefined') return;
      if (archiveCurveChartInstance) { try { archiveCurveChartInstance.destroy(); } catch (e) {} archiveCurveChartInstance = null; }
      const maxDay = series.reduce((m, s) => Math.max(m, s.pts[s.pts.length - 1].d), 0);
      const labels = [];
      for (let d = 1; d <= maxDay; d++) labels.push('J' + d);
      archiveCurveChartInstance = new Chart(cv, {
        type: 'line',
        data: {
          labels,
          datasets: series.map(s => ({
            label: s.label,
            data: labels.map((_, di) => { const pt = s.pts.find(x => x.d === di + 1); return pt ? pt.v : null; }),
            borderColor: s.cur ? '#7dd3fc' : s.gray,
            backgroundColor: s.cur ? 'rgba(125, 211, 252, 0.12)' : 'transparent',
            borderWidth: s.cur ? 2.5 : 1.5,
            tension: 0.25,
            pointRadius: s.cur ? 3 : 2,
            spanGaps: true,
            fill: s.cur
          }))
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          plugins: { legend: { labels: { boxWidth: 10, font: { size: 10 } } } },
          scales: { y: { suggestedMin: 82, suggestedMax: 100, ticks: { callback: v => v + ' %' } } }
        }
      });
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
        setTimeout(() => window.startTour(false), 900);
      }
    }

    const KPI_INFO = {
      kpiSpo2: ['SpO2 moyenne', "Saturation pulsée en oxygène mesurée au doigt (oxymètre), moyennée sur les jours enregistrés. Repère : ≥ 92 % en altitude est confortable ; < 90 % = vigilance et allègement. Mesure d'estimation, non un diagnostic."],
      kpiRhr: ['FC Repos — dérive', 'Différence entre la FC de repos du dernier jour et votre FC de repos de plaine. Une dérive ≥ +8 bpm signale une fatigue autonome : passer en Z1 ou repos 24–48 h.'],
      kpiHrv: ['VFC (ms)', 'Valeur brute du RMSSD en millisecondes (variabilité de la fréquence cardiaque), mesurée au réveil. Une baisse marquée vs votre baseline de plaine (≈ 5 % ou plus) indique un stress autonomique : alléger la charge.'],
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

      const cards = Array.from(document.querySelectorAll('#swipeArea .card')).filter(c => !c.classList.contains('keep-open'));
      const collapsed = Array.isArray(p.uiCollapsed) ? p.uiCollapsed : [];
      cards.forEach((card, i) => {
        const h2 = card.querySelector('h2');
        if (!h2 || h2.querySelector('.card-chev')) return;
        const chev = document.createElement('button');
        chev.type = 'button';
        chev.className = 'card-chev';
        chev.setAttribute('aria-label', 'Replier ou déplier cette carte');
        chev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="m6 9 6 6 6-6"/></svg>';
        const persist = on => {
          const cur = getCur();
          if (!Array.isArray(cur.uiCollapsed)) cur.uiCollapsed = [];
          cur.uiCollapsed[i] = on;
          saveDB();
        };
        chev.addEventListener('click', e => {
          e.stopPropagation();
          persist(card.classList.toggle('is-collapsed'));
        });
        h2.addEventListener('click', e => {
          if (e.target.closest('.info-dot') || e.target.closest('.card-chev')) return;
          persist(card.classList.toggle('is-collapsed'));
        });
        h2.appendChild(chev);
        /* v115 : repliées par défaut — seules les cartes dépliées explicitement restent ouvertes */
        if (collapsed[i] !== false) card.classList.add('is-collapsed');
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
        const cIdx = { 'lg-spo2': 0, 'lg-rhr': 1, 'lg-srpe': 2, 'lg-sleep': 3 }[chip.id];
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

      document.getElementById('logDay').addEventListener('input', () => { updateMorningHints(); quickLogRender(); renderDayRecap(); });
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
      try {
        loadDB();
        updateInputWarnings();
        renderArchives();
        renderCalendar();
        fillCompareSelects();
        const ld = document.getElementById('logDate');
        if (ld && !ld.value) ld.value = new Date().toISOString().slice(0, 10);
        const sd = document.getElementById('logSeanceDate');
        if (ld && sd) {
          if (!sd.value) sd.value = ld.value;
          ld.addEventListener('input', () => { sd.value = ld.value; renderSessions(); });
          sd.addEventListener('input', renderSessions);
        }
        document.addEventListener('input', e => {
          if (e.target && LOG_RANGES.some(r => r.id === e.target.id)) updateInputWarnings();
        });
        document.addEventListener('click', e => {
          const b = e.target.closest('.info-dot');
          if (b) { if (b.dataset.scoresec) openScoreSheet(b.dataset.scoresec); else showSectionInfo(b.dataset.sec); }
        });
        const vEl = document.getElementById('appVersion');
        if (vEl) vEl.textContent = 'Version ' + APP_VERSION;
        const clEl = document.getElementById('changelogList');
        if (clEl) clEl.innerHTML = CHANGELOG.map(e => '<div style="margin-bottom:6px;"><b style="color:var(--accent);">' + e.v + '</b> — ' + e.t + '</div>').join('');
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
        switchDashSub((getCur() || {}).dashSub || 'etat');
        updateStageBadge();
        /* v110 : raccourcis PWA — #t0..#t5 ouvre directement l'onglet correspondant */
        const hMatch = (location.hash || '').match(/^#t([0-5])$/);
        if (hMatch) switchTabByIndex(parseInt(hMatch[1], 10));
        let __dayKey = new Date().toDateString();
        setInterval(() => {
          const k = new Date().toDateString();
          if (k !== __dayKey) {
            __dayKey = k;
            updateStageBadge();
            applyPhaseFromStage(false);
            saveAndCompute();
          }
        }, 60000);
      } catch (bootErr) {
        errorLog.push({ t: new Date().toISOString(), msg: 'boot: ' + String(bootErr && bootErr.message || bootErr || 'erreur inconnue'), src: 'app.js' });
        if (errorLog.length > 50) errorLog.shift();
        try { console.error('Erreur au démarrage', bootErr); } catch (_) {}
      } finally {
        requestAnimationFrame(() => setTimeout(() => {
          document.body.classList.remove('booting');
          const splash = document.getElementById('splashScreen');
          if (splash) splash.classList.add('hidden');
        }, 500));
        if (!tutoDone()) setTimeout(() => window.startTour(false), 1600);
        /* v141 : première ouverture — expliquer la routine des missions journalières (une seule fois) */
        else setTimeout(showMissionsNotice, 1600);
      }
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

    /* ===== Plan Nutrition du Jour — personnalisé altitude & athlète ===== */
    let npIntensity = 'mod';

    function setNpIntensity(v) {
      npIntensity = v;
      document.querySelectorAll('#npIntPills .phase-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-np') === v));
      renderNutriPlan();
    }

    function renderNutriPlan() {
      const box = document.getElementById('npResult');
      if (!box) return;
      const p = getCur() || {};
      const weight = (p.weight && p.weight > 0) ? p.weight : 70;
      const sleepAlt = (p.sleepAlt && p.sleepAlt > 0) ? p.sleepAlt : 0;
      const hot = !!(document.getElementById('npHot') && document.getElementById('npHot').checked);
      const durRaw = parseFloat(document.getElementById('npDur') ? document.getElementById('npDur').value : '');
      const dur = isFinite(durRaw) && durRaw > 0 ? Math.min(600, durRaw) : 0;
      const altBadge = document.getElementById('npAltBadge');
      const sc = stageCtx();
      const atAltitude = !sc.set || sc.phase === 'during';
      if (altBadge) altBadge.textContent = sleepAlt
        ? (Math.round(sleepAlt) + ' m · ' + (sc.set && sc.phase === 'pre' ? 'dès le J1' : sc.set && sc.phase === 'post' ? 'retour plaine' : (sleepAlt >= 2000 ? 'réponse hypoxique forte' : sleepAlt >= 1500 ? 'stimulus EPO actif' : 'altitude modérée')))
        : 'Altitude non définie';

      const base = 35 * weight;
      const altBonus = atAltitude ? (sleepAlt >= 2500 ? 800 : sleepAlt >= 2000 ? 650 : sleepAlt >= 1500 ? 350 : sleepAlt >= 1150 ? 200 : 0) : 0;
      const effMl = dur > 0 ? dur / 60 * (hot ? 800 : 650) : 0;
      const hotBonus = hot && dur > 0 ? 250 : 0;
      const totalMl = base + altBonus + effMl + hotBonus;
      const liters = (totalMl / 1000).toFixed(1).replace('.', ',');

      const carbF = dur <= 0 ? 3.5
        : dur <= 60 ? ({ low: 4.5, mod: 5.5, high: 6.5 }[npIntensity] || 5.5)
        : dur <= 120 ? ({ low: 5.5, mod: 6.5, high: 7.5 }[npIntensity] || 6.5)
        : dur <= 180 ? ({ low: 6.5, mod: 7.5, high: 8.5 }[npIntensity] || 7.5)
        : ({ low: 7.5, mod: 8.5, high: 9.5 }[npIntensity] || 8.5);
      const fr = x => String(x).replace('.', ',');
      const altCarbBonus = (atAltitude && sleepAlt >= 2000) ? 1 : 0;
      const dailyG = Math.round(((carbF + altCarbBonus) * weight) / 5) * 5;
      const protRecovery = Math.round(0.3 * weight);

      const fer = (p.bloodEnabled && isFinite(parseFloat(p.ferritin))) ? parseFloat(p.ferritin) : null;
      const ferTarget = p.sex === 'F' ? 40 : 50;
      const ferTxt = fer === null
        ? '<div class="rec-item" style="border-left-color:var(--warn);"><h3>Ferritine non renseignée' + nutriDot('nutriFer') + '</h3><p>Renseignez votre bilan sanguin dans l\'onglet Pré-stage pour personnaliser les conseils fer (priorité n°1 en altitude).</p></div>'
        : fer < 30
          ? '<div class="rec-item" style="border-left-color:var(--danger);"><h3>Ferritine ' + fer + ' ng/mL — carence probable' + nutriDot('nutriFer') + '</h3><p>Vos réserves de fer plafonnent les gains d\'altitude : priorité absolue à une stratégie fer (via votre médecin). Vitamine C aux repas, pas de thé/café dans les 2 h.</p></div>'
          : fer < ferTarget
            ? '<div class="rec-item" style="border-left-color:var(--warn);"><h3>Ferritine ' + fer + ' ng/mL — un peu juste' + nutriDot('nutriFer') + '</h3><p>Cible avant départ : ≥ ' + ferTarget + ' ng/mL. Privilégiez les sources de fer héminique et l\'association vitamine C aux repas.</p></div>'
            : '<div class="rec-item" style="border-left-color:var(--ok);"><h3>Ferritine ' + fer + ' ng/mL — optimal' + nutriDot('nutriFer') + '</h3><p>Réserves compatibles avec un bloc hypoxique : maintenez les apports (fer + vitamine C).</p></div>';

      let altAdvice = '';
      if (sc.set && sc.phase === 'pre') {
        altAdvice = '<div class="rec-item" style="border-left-color:var(--muted);"><h3>Avant le départ — cibles de plaine' + nutriDot('stageDay') + '</h3><p>Tant que tu es en plaine, aucun bonus d\'altitude n\'est appliqué. Dès J1 à ' + Math.round(sleepAlt) + ' m, l\'app ajoutera automatiquement le bonus d\'hydratation et +1 g/kg de glucides (au-dessus de 2000 m), et le conseil altitude prendra le relais.</p></div>';
      } else if (sc.set && sc.phase === 'post') {
        altAdvice = '<div class="rec-item" style="border-left-color:var(--muted);"><h3>Retour en plaine — cibles de base' + nutriDot('stageDay') + '</h3><p>Les bonus d\'altitude sont retirés automatiquement depuis la fin du stage. Fenêtre optimale de compétition : J+12 à J+21 après le retour.</p></div>';
      } else if (sleepAlt >= 2000) altAdvice = '<div class="rec-item" style="border-left-color:var(--accent);"><h3>Conseil altitude (' + Math.round(sleepAlt) + ' m)' + nutriDot('nutriAltitude') + '</h3><p>Appétit en chute et métabolisme +5 à 10 % : fractionnez en 5–6 prises, ne sautez jamais le petit-déjeuner, visez ~' + dailyG + ' g de glucides/jour (' + Math.round(weight) + ' kg × ' + fr(carbF + altCarbBonus) + ' g, séance-dépendant) et surveillez la couleur des urines.</p></div>';
      else if (sleepAlt >= 1500) altAdvice = '<div class="rec-item" style="border-left-color:var(--accent);"><h3>Conseil altitude (' + Math.round(sleepAlt) + ' m)' + nutriDot('nutriAltitude') + '</h3><p>Diurèse d\'altitude les premiers jours : les ' + liters + ' L d\'eau incluent déjà le bonus d\'altitude. Buvez par petites gorgées, ajoutez du sodium dans les sorties longues.</p></div>';
      else altAdvice = '<div class="rec-item" style="border-left-color:var(--accent);"><h3>Altitude de sommeil non définie' + nutriDot('nutriAltitude') + '</h3><p>Réglez le curseur « Altitude de Sommeil » dans Pré-stage : le plan s\'adaptera automatiquement (hydratation, glucides, conseils).</p></div>';

      const fr2 = x => String(x).replace('.', ',');
      let phaseTxt = '';
      if (sc.set && sc.phase === 'pre') {
        phaseTxt = '<div class="rec-item" style="border-left-color:var(--warn);"><h3>J-' + sc.day + ' avant le départ' + nutriDot('stageDay') + '</h3><p>Derniers jours de préparation : charge réduite, fer et questionnaires bouclés, hyperhydratation la veille (J-1). La checklist Pré-stage pilote ces ' + sc.day + ' jour(s) restant(s).</p></div>';
      } else if (sc.set && sc.phase === 'post') {
        phaseTxt = '<div class="rec-item" style="border-left-color:var(--accent);"><h3>Stage terminé' + nutriDot('stageDay') + '</h3><p>Fenêtre optimale de compétition : J+12 à J+21 après le retour. Maintiens hydratation et ration glucidique normale sur cette période pour capitaliser sur l\'Hbmass gagnée.</p></div>';
      } else if (sc.set) {
        const phaseAdvice = {
          1: 'Phase aiguë : diurèse et appétit en baisse. Priorité absolue à l\'hydratation (' + liters + ' L aujourd\'hui) et au fractionnement en 5–6 prises. Séances Z1–Z2 uniquement, pas de recherche de performance ces premiers jours.',
          2: 'Phase transition : l\'appétit revient, remonte la ration glucidique (' + dailyG + ' g visés) et l\'intensité. C\'est le bon moment pour les séances gut training avec tes produits réels du jour J.',
          3: 'Phase acclimatée : fueling complet et intensité possible (' + dailyG + ' g de glucides, ' + liters + ' L). Continue la surveillance SpO2/sommeil pour consolider les gains.'
        }[sc.phaseNum];
        phaseTxt = '<div class="rec-item" style="border-left-color:var(--accent);"><h3>' + sc.label + (sc.total ? ' / ' + sc.total : '') + ' — ' + sc.phaseName + nutriDot('stageDay') + '</h3><p>' + phaseAdvice + '</p></div>';
      }

      const kpi = (v, l, acc) => '<div class="kpi-box"><div class="kpi-val ' + (acc ? 'accent' : '') + ' num">' + v + '</div><div class="kpi-lbl">' + l + '</div></div>';
      box.innerHTML =
        '<div class="grid-3" style="margin-bottom:10px;">' +
          kpi(liters + ' L', 'Eau du jour (≈)', true) +
          kpi(dailyG + ' g', 'Glucides/jour (' + (dur > 0 ? 'selon séance' : 'jour de repos') + ')', true) +
          kpi(Math.round(2 * weight) + ' g', 'Avant séance (2 g/kg, 3 h avant)', false) +
        '</div>' +
        '<div class="grid-3" style="margin-bottom:10px;">' +
          kpi(protRecovery + ' g', 'Protéines récupération', false) +
          kpi('300–600 mg/L', 'Sodium boisson longue', false) +
          kpi((atAltitude && sleepAlt >= 2000) ? '5–6' : '4–5', 'Prises / jour', false) +
        '</div>' +
        '<div class="gauge-bar"><div class="gauge-fill" style="width:' + Math.min(100, Math.round(totalMl / 40)) + '%; background:var(--accent);"></div></div>' +
        '<div style="font-size:0.66rem; color:var(--muted); margin:4px 0 10px;">Eau : base 35 ml/kg (' + Math.round(base) + ' ml)' + (altBonus ? ' + altitude ' + altBonus + ' ml' : '') + (effMl ? ' + effort ' + Math.round(effMl) + ' ml' : '') + (hotBonus ? ' + chaleur ' + hotBonus + ' ml' : '') + '</div>' +
        '<div style="font-size:0.66rem; color:var(--muted); margin:0 0 10px;">Glucides/jour : ' + fr2(carbF) + ' g/kg (' + (dur > 0 ? 'séance de ' + dur + ' min, ' + ({ low: 'intensité faible', mod: 'intensité modérée', high: 'intensité élevée' }[npIntensity]) : 'jour sans séance') + ')' + (altCarbBonus ? ' + 1 g/kg (altitude)' : '') + ' × ' + Math.round(weight) + ' kg.</div>' +
        altAdvice +
        phaseTxt +
        '<div class="rec-item" style="border-left-color:var(--accent);"><h3>Pendant la séance' + nutriDot('nutriCarbsCalc') + '</h3><p>Glucides g/h, boisson et sodium pour ta séance type : c\'est la carte <strong>« Glucides à l\'effort &amp; gut training »</strong> ci-dessous, qui t\'entraîne aussi à tolérer ces apports. Ta séance prévue (' + (dur > 0 ? dur + ' min' : 'durée à renseigner') + ') alimente déjà le calcul d\'eau du jour.</p></div>' +
        ferTxt;
    }

    /* ===== Habitudes alimentaires : état actuel vs idéal ===== */
    function nhVal(id) { const el = document.getElementById(id); return el ? el.value : ''; }
    function nhNum(id) { const v = parseFloat(nhVal(id)); return isFinite(v) ? v : null; }

    function saveNutriHabits() {
      const p = getCur(); if (!p) return;
      p.nutriHabits = {
        eau: nhNum('nhEau'), gh: nhNum('nhGh'), repas: nhVal('nhRepas'), pdj: nhVal('nhPdj'),
        boisson: nhVal('nhBoisson'), prot: nhVal('nhProt'), fer: nhVal('nhFer'),
        cafe: nhVal('nhCafe'), alcool: nhVal('nhAlcool')
      };
      saveDB();
      renderNutriHabits();
      renderNutriPlan();
      applyHabitsToGut(true);
    }

    function restoreNutriHabits() {
      const p = getCur() || {}; const h = p.nutriHabits || {};
      const set = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null && v !== '') el.value = v; };
      set('nhEau', h.eau); set('nhGh', h.gh); set('nhRepas', h.repas); set('nhPdj', h.pdj);
      set('nhBoisson', h.boisson); set('nhProt', h.prot); set('nhFer', h.fer); set('nhCafe', h.cafe); set('nhAlcool', h.alcool);
      renderNutriHabits();
    }

    function applyHabitsToGut(silent) {
      const p = getCur() || {}; const h = p.nutriHabits || {};
      const gutStart = document.getElementById('gutStart');
      const gutGoal = document.getElementById('gutGoal');
      if (!gutStart || !gutGoal) return;
      const curGh = isFinite(parseFloat(h.gh)) ? parseFloat(h.gh) : 30;
      gutStart.value = curGh;
      gutGoal.value = (p.sport === 'kmh') ? 70 : 90;
      if (typeof renderGutPlan === 'function') renderGutPlan();
      if (!silent) showToast('Gut training réglé : ' + curGh + ' g/h → ' + gutGoal.value + ' g/h');
    }

    function renderNutriHabits() {
      const box = document.getElementById('nhResult'); if (!box) return;
      const p = getCur() || {}; const h = p.nutriHabits;
      const weight = (p.weight && p.weight > 0) ? p.weight : 70;
      const sleepAlt = (p.sleepAlt && p.sleepAlt > 0) ? p.sleepAlt : 0;
      const altBonus = sleepAlt >= 2500 ? 800 : sleepAlt >= 2000 ? 650 : sleepAlt >= 1500 ? 350 : 0;
      const idealGlasses = Math.round((35 * weight + altBonus) / 250);
      const idealDailyG = Math.round(((6 * weight) + (sleepAlt >= 2000 ? weight : 0)) / 5) * 5;
      const idealGh = (p.sport === 'kmh') ? 60 : 75;
      const idealProt = Math.round(0.3 * weight);
      const fer = (p.bloodEnabled && isFinite(parseFloat(p.ferritin))) ? parseFloat(p.ferritin) : null;

      if (!h) {
        box.innerHTML = '<div class="empty-state"><p>Réponds aux questions ci-dessus : l\'app comparera tes habitudes actuelles à la cible idéale et priorisera les écarts à combler.</p></div>';
        return;
      }

      const OK = 'var(--ok)', WARN = 'var(--warn)', DANGER = 'var(--danger)';
      const rows = [];
      const cmp = (label, moi, ideal, level, sec) => rows.push(
        '<div class="cmp-row"><span class="cmp-lbl">' + label + (sec ? nutriDot(sec) : '') + '</span>' +
        '<span class="cmp-val" style="color:' + level + ';">' + moi + '</span>' +
        '<span class="cmp-val" style="color:var(--text);">' + ideal + '</span></div>'
      );

      // Eau
      const eauOk = h.eau !== null && h.eau >= idealGlasses * 0.9;
      cmp('Eau / jour', h.eau !== null ? h.eau + ' verres' : '—', idealGlasses + ' verres', h.eau === null ? WARN : (eauOk ? OK : (h.eau >= idealGlasses * 0.7 ? WARN : DANGER)), 'hbEau');
      // Glucides à l'effort
      const ghRatio = h.gh !== null ? h.gh / idealGh : 0;
      cmp('Glucides à l\'effort', h.gh !== null ? h.gh + ' g/h' : '—', idealGh + '–90 g/h', h.gh === null ? WARN : (ghRatio >= 0.85 ? OK : ghRatio >= 0.6 ? WARN : DANGER), 'hbGh');
      // Glucides du jour
      const repasG = { '2': 4, '3': 5, '4-5': 6, '5-6': 7 }[h.repas] || 5;
      cmp('Glucides / jour (estim.)', Math.round(repasG * weight) + ' g', idealDailyG + ' g', repasG * weight >= idealDailyG * 0.9 ? OK : WARN, 'hbGluJour');
      // Fractionnement
      const idealRepas = sleepAlt >= 2000 ? '5–6' : '4–5';
      cmp('Prises / jour', h.repas, idealRepas, (h.repas === '5-6' || (h.repas === '4-5' && sleepAlt < 2000)) ? OK : WARN, 'hbPrises');
      // Petit-déj
      cmp('Petit-déjeuner', { complet: 'Complet', rapide: 'Rapide', saute: 'Sauté' }[h.pdj] || '—', 'Complet', h.pdj === 'complet' ? OK : (h.pdj === 'rapide' ? WARN : DANGER), 'hbPdj');
      // Boisson effort
      cmp('Boisson d\'effort', { eau: 'Eau seule', glucidique: 'Glucidique', mix: 'Mix maison' }[h.boisson] || '—', 'Mix glucides + sodium', h.boisson === 'mix' ? OK : (h.boisson === 'glucidique' ? WARN : DANGER), 'hbBoisson');
      // Protéines récup
      cmp('Protéines récup.', { non: 'Non', parfois: 'Parfois', oui: 'Systématique' }[h.prot] || '—', idealProt + ' g post-séance', h.prot === 'oui' ? OK : (h.prot === 'parfois' ? WARN : DANGER), 'hbProt');
      // Fer
      const ferLevel = (h.fer === 'quotidien' && h.cafe !== 'auxRepas') ? OK : (fer !== null && fer < 30) ? DANGER : WARN;
      cmp('Apports en fer', { rare: 'Rare', '23x': '2–3/sem.', quotidien: 'Quotidien' }[h.fer] || '—', 'Quotidien + vit. C' + (fer !== null ? ' (ferritine ' + fer + ')' : ''), ferLevel, 'hbFer');
      // Alcool
      cmp('Alcool en stage', { jamais: 'Jamais', occasionnel: 'Occasionnel', frequent: 'Fréquent' }[h.alcool] || '—', 'Jamais / très occasionnel', h.alcool === 'jamais' ? OK : (h.alcool === 'occasionnel' ? WARN : DANGER), 'hbAlcool');

      // Priorités
      const prio = [];
      if (fer !== null && fer < 30) prio.push({ w: 0, c: DANGER, t: 'Fer : ferritine ' + fer + ' ng/mL — stratégie fer prioritaire (voir bilan sanguin), vitamine C aux repas' + (h.cafe === 'auxRepas' ? ', thé/café hors des repas' : '') + '.' });
      if (h.pdj === 'saute') prio.push({ w: 1, c: DANGER, t: 'Petit-déjeuner souvent sauté : c\'est la base de la ration glucidique en stage — objectif : jamais le sauter dès demain.' });
      if (h.gh !== null && h.gh < idealGh * 0.6) prio.push({ w: 2, c: WARN, t: 'Glucides à l\'effort : ' + h.gh + ' g/h vs ' + idealGh + '–90 g/h visés — le gut training ci-dessous part de ton niveau actuel, monte par paliers de +10 g/h.' });
      if (h.eau !== null && h.eau < idealGlasses * 0.8) prio.push({ w: 3, c: WARN, t: 'Hydratation : ' + h.eau + ' verres vs ' + idealGlasses + ' en altitude — prévois une gourde visible sur le bureau et les sorties.' });
      if (h.prot === 'non') prio.push({ w: 4, c: WARN, t: 'Récupération : 0.3 g/kg de protéines (≈ ' + idealProt + ' g) dans l\'heure après chaque séance.' });
      if (h.boisson === 'eau') prio.push({ w: 5, c: WARN, t: 'Boisson d\'effort : eau seule ne couvre ni glucides ni sodium au-delà de 60–75 min — teste le mix maison en entraînement.' });
      if (sleepAlt >= 2000 && (h.repas === '2' || h.repas === '3')) prio.push({ w: 6, c: WARN, t: 'Au-dessus de 2000 m, l\'appétit chute et le métabolisme monte : passe à 5–6 prises/jour même sans faim.' });
      if (h.alcool === 'frequent') prio.push({ w: 7, c: DANGER, t: 'Alcool fréquent : double frein à l\'acclimatation (diurèse + sommeil dégradé) — à suspendre pendant le stage.' });

      const prioHtml = prio.length
        ? prio.sort((a, b) => a.w - b.w).slice(0, 4).map(x => '<div class="rec-item" style="border-left-color:' + x.c + ';"><h3>Priorité ' + (x.w + 1) + ' ' + nutriDot('nutriHabits') + '</h3><p>' + x.t + '</p></div>').join('')
        : '<div class="rec-item" style="border-left-color:var(--ok);"><h3>Aucun écart majeur 🎉</h3><p>Tes habitudes sont proches des cibles : affine avec le Plan du Jour et le gut training.</p></div>';

      box.innerHTML =
        '<div class="cmp-row cmp-head"><span>Habitude vs Idéal</span><span style="text-align:right;">Toi</span><span style="text-align:right;">Cible (altitude)</span></div>' +
        rows.join('') +
        '<div style="font-size:0.66rem; color:var(--muted); margin:8px 0 10px;">Vert = conforme · ambre = à améliorer · rouge = priorité. La cible se recalcule avec ton poids, ton altitude de sommeil et ta ferritine.</div>' +
        prioHtml;
    }


    function nutriDot(sec) {
      return '<button class="info-dot" data-sec="' + sec + '" aria-label="Explications" style="width:20px;height:20px;vertical-align:middle;margin-left:5px;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:12px;height:12px;" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><line x1="12" y1="11" x2="12" y2="16.2"></line><circle cx="12" cy="7.9" r="0.4" fill="currentColor"></circle></svg></button>';
    }


    /* ===== v98 : FAB d'ajout rapide ===== */
    function fabClose() {
      const m = document.getElementById('fabMenu');
      const b = document.getElementById('fabMain');
      if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
      if (b) { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }
    }
    function fabToggle() {
      const m = document.getElementById('fabMenu');
      const b = document.getElementById('fabMain');
      if (!m || !b) return;
      const open = m.classList.toggle('open');
      b.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      m.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    function fabGo(kind) {
      fabClose();
      closeSheets();
      switchTabByIndex(2);
      setTimeout(() => {
        const el = document.getElementById(kind === 'quick' ? 'quickLogCard' : 'trainCard');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 320);
    }
    document.addEventListener('click', e => {
      const w = document.getElementById('fabWrap');
      if (w && !w.contains(e.target)) fabClose();
    });

    /* ===== v100 : tuto guidé mascotte (visite guidée rejouable) ===== */
    const TUTO_KEY = 'pap_tuto_v1';
    const TUTO_STEPS = [
      { center: true, title: 'Bienvenue !', text: "Je suis Voltige, ta mascotte altitude. Je te fais visiter l'app en 2 minutes, une section à la fois. Tu pourras rejouer cette visite quand tu veux depuis Réglages. C'est parti ?" },
      { tab: 0, el: 'dailyMissionCard', title: '1/11 \u00b7 Mission du jour', text: "Ta premi\u00e8re carte, chaque matin : l'app regarde o\u00f9 tu en es (jour de stage, phase, relev\u00e9s d\u00e9j\u00e0 faits, s\u00e9ances FIT en attente) et te dit quoi faire maintenant. C'est ton copilote, commence toujours ici." },
      { tab: 0, el: 'cardIdentite', title: '2/11 \u00b7 Profil', text: "Ensuite ton identit\u00e9, ton sport, tes zones de plaine et les sites r\u00e9f\u00e9rences qui calibrent les altitudes sommeil/s\u00e9ance. C'est la base de tous les calculs." },
      { tab: 1, el: 'cardPlanning', title: '3/11 \u00b7 Pr\u00e9-stage : le planning', text: "Renseigne les dates de ton stage : l'app en d\u00e9duit chaque jour o\u00f9 tu en es (J-x, J1, J2\u2026) et la phase correspondante. Tout le reste s'adapte automatiquement." },
      { tab: 1, el: 'bloodCard', title: '4/11 \u00b7 Pr\u00e9-stage : ta pr\u00e9paration', text: "Bilan sanguin (fer, ferritine), questionnaires de sant\u00e9 et checklist de d\u00e9part : c'est ici que tu pr\u00e9pares ton corps avant l'altitude." },
      { tab: 2, el: 'quickLogCard', title: '5/11 \u00b7 Journal : le geste quotidien', text: "Chaque matin, 2 minutes : SpO2, FC de repos, VFC, poids, sommeil. La s\u00e9rie quotidienne est le c\u0153ur du suivi \u2014 un jour saut\u00e9 et elle repart \u00e0 z\u00e9ro. L'encadr\u00e9 pointill\u00e9 te rappelle ce qui est d\u00e9j\u00e0 saisi pour la journ\u00e9e choisie." },
      { tab: 2, el: 'trainCard', title: '6/11 \u00b7 Journal : tes s\u00e9ances', text: "Note tes s\u00e9ances avec le ressenti RPE, coche le gut training, importe tes fichiers de montre. Les alertes terrain (MAM, surcharge) s'affichent juste en dessous." },
      { tab: 3, el: 'cardScores', title: '7/11 \u00b7 Analyse : tes scores', text: "Les indices d'aptitude (d\u00e9part, jour, forme, acclimatation) se mettent \u00e0 jour en direct. C'est ta page du soir pour comprendre l'effet du stage." },
      { tab: 3, el: 'stageTimelineBox', title: '8/11 \u00b7 Analyse : le recul', text: "Fil du stage, profil d'altitude de tes s\u00e9ances, courbe d'acclimatation (sommeil en pointill\u00e9s gris, tape la l\u00e9gende pour l'afficher), comparatif plaine/altitude, calendrier et historique des stages avec courbes compar\u00e9es entre stages." },
      { tab: 4, el: 'nutriHabitsCard', title: '9/11 \u00b7 Nutrition', text: "Un plan alimentaire personnalis\u00e9 : hydratation, glucides \u00e0 l'effort, fer adapt\u00e9 \u00e0 ta prise de sang. Les conseils suivent le jour de ton stage." },
      { tab: 5, el: 'btnReplayTuto', title: '10/11 \u00b7 R\u00e9glages & lexique', text: "Profils, exports et sauvegardes\u2026 et un lexique qui traduit tous les sigles (SpO2, VFC, LHTL\u2026) en langage courant. C'est aussi ici que tu retrouves \u00ab Rejouer le tuto de d\u00e9couverte \u00bb. \u00c0 bient\u00f4t !" },
      { center: true, title: 'Pr\u00eat pour l\u2019altitude !', text: "Un dernier r\u00e9flexe : chaque soir, t\u00e9l\u00e9charge une sauvegarde JSON depuis R\u00e9glages \u2192 Partage & Exports. Tes donn\u00e9es ne vivent que dans ce navigateur. Bon stage, et \u00e0 bient\u00f4t dans la mission du jour !" }
    ];
    let tutoIdx = 0, tutoIsForced = false, tutoOpen = false;
    function tutoDone() { try { return !!localStorage.getItem(TUTO_KEY); } catch (_) { return true; } }
    function tutoSetDone() { try { localStorage.setItem(TUTO_KEY, '1'); } catch (_) {} }
    function tutoBuild() {
      if (document.getElementById('tutoOverlay')) return;
      const ov = document.createElement('div');
      ov.id = 'tutoOverlay';
      ov.innerHTML =
        '<div id="tutoSpot"></div>' +
        '<div id="tutoBubble" role="dialog" aria-modal="true" aria-label="Tuto de découverte">' +
        '  <img class="tuto-mascot" src="assets/mascot-3d.png" alt="Mascotte">' +
        '  <div class="tuto-body">' +
        '    <div id="tutoTitle"></div>' +
        '    <div id="tutoText"></div>' +
        '    <div class="tuto-row">' +
        '      <div id="tutoDots"></div>' +
        '      <div class="tuto-btns">' +
        '        <button type="button" class="tuto-skip" onclick="tutoEnd(false)">Passer</button>' +
        '        <button type="button" class="tuto-prev" id="tutoPrevBtn" onclick="tutoPrev()" aria-label="Étape précédente">Précédent</button>' +
        '        <button type="button" class="tuto-next" id="tutoNextBtn" onclick="tutoNext()">Suivant</button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(ov);
      window.addEventListener('resize', () => { if (tutoOpen) tutoPosition(); });
      window.addEventListener('scroll', () => { if (tutoOpen) tutoPosition(); }, true);
      document.addEventListener('keydown', e => { if (tutoOpen && e.key === 'Escape') tutoEnd(false); });
    }
    function tutoPosition() {
      const step = TUTO_STEPS[tutoIdx];
      const spot = document.getElementById('tutoSpot');
      const ov = document.getElementById('tutoOverlay');
      if (!spot || !ov || !step) return;
      if (step.center || !step.el) { ov.classList.add('tuto-full'); spot.style.display = 'none'; return; }
      ov.classList.remove('tuto-full');
      const el = document.getElementById(step.el);
      if (!el || !el.getBoundingClientRect) { ov.classList.add('tuto-full'); spot.style.display = 'none'; return; }
      const r = el.getBoundingClientRect();
      const pad = 10;
      spot.style.display = 'block';
      spot.style.left = Math.max(6, r.left - pad) + 'px';
      spot.style.top = Math.max(6, r.top - pad) + 'px';
      spot.style.width = Math.min(window.innerWidth - 12, r.width + pad * 2) + 'px';
      spot.style.height = (r.height + pad * 2) + 'px';
    }
    function tutoShow(i) {
      const step = TUTO_STEPS[i];
      if (!step) { tutoEnd(true); return; }
      tutoIdx = i;
      const apply = () => {
        const el = step.el ? document.getElementById(step.el) : null;
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(tutoPosition, 260);
      };
      if (step.tab != null && typeof switchTabByIndex === 'function') switchTabByIndex(step.tab);
      setTimeout(apply, step.tab != null ? 320 : 40);
      const bubble = document.getElementById('tutoBubble');
      document.getElementById('tutoTitle').textContent = step.title || '';
      document.getElementById('tutoText').textContent = step.text || '';
      const prev = document.getElementById('tutoPrevBtn');
      if (prev) prev.style.display = i === 0 ? 'none' : '';
      const next = document.getElementById('tutoNextBtn');
      if (next) next.textContent = i === TUTO_STEPS.length - 1 ? 'Terminer' : 'Suivant';
      const dots = document.getElementById('tutoDots');
      if (dots) dots.innerHTML = TUTO_STEPS.map((_, k) => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('');
      if (bubble && bubble.classList) bubble.classList.remove('pop'); void (bubble && bubble.offsetWidth); if (bubble && bubble.classList) bubble.classList.add('pop');
    }
    function tutoNext() {
      if (tutoIdx >= TUTO_STEPS.length - 1) { tutoEnd(true); return; }
      tutoShow(tutoIdx + 1);
    }
    function tutoPrev() { if (tutoIdx > 0) tutoShow(tutoIdx - 1); }
    function tutoEnd() {
      tutoOpen = false;
      const ov = document.getElementById('tutoOverlay');
      if (ov) ov.style.display = 'none';
      tutoSetDone();
    }
    function startTour(force) {
      try {
        tutoIsForced = !!force;
        closeSheets();
        tutoBuild();
        const ov = document.getElementById('tutoOverlay');
        ov.style.display = 'block';
        tutoOpen = true;
        tutoShow(0);
      } catch (e) {
        try { errorLog.push({ t: new Date().toISOString(), msg: 'tuto: ' + String(e && e.message || e) }); } catch (_) {}
      }
    }
    /* Exposition globale : les onclick du HTML (Rejouer le tuto, boutons de la bulle) et les hooks */
    window.startTour = startTour;
    window.tutoEnd = tutoEnd;
    window.tutoPrev = tutoPrev;
    window.tutoNext = tutoNext;
