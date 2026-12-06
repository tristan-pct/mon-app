/**
 * Vérifie que toutes les cartes sont repliées par défaut (seuls les titres
 * s'affichent), que le clic sur le titre ou la flèche déplie/replie la carte,
 * et que l'état est mémorisé par profil — exécution :
 * node tests/collapsible-check.js
 */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8').replace(/\r\n/g, '\n');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').replace(/\r\n/g, '\n');

const assert = (cond, label) => {
  if (!cond) { console.error('ÉCHEC : ' + label); process.exit(1); }
  console.log('OK : ' + label);
};

function grabFn(name) {
  const re = new RegExp('    function ' + name + '\\([\\s\\S]*?\\n    }\\n');
  const m = src.match(re);
  if (!m) throw new Error('fonction introuvable : ' + name);
  return m[0].replace(/^    /gm, '');
}

const initUx = grabFn('initUx');

assert(initUx.includes("querySelectorAll('#swipeArea .card')"), "initUx cible toutes les cartes de #swipeArea");
assert(initUx.includes("className = 'card-chev'"), 'initUx ajoute une flèche de repli à chaque carte');
assert(initUx.includes("if (collapsed[i] !== false) card.classList.add('is-collapsed')"), 'les cartes sont repliées par défaut');
assert(initUx.includes("cur.uiCollapsed[i] = on"), "l'état replié/déplié est mémorisé dans le profil (uiCollapsed)");
assert(initUx.includes('saveDB()'), "la persistance passe par saveDB");
assert(/h2\.addEventListener\('click'[\s\S]*?closest\('\.info-dot'\)/.test(initUx), 'le clic sur le titre déplie la carte sans ouvrir la fiche info');
assert(initUx.includes("e.target.closest('.card-chev')"), 'le clic sur la flèche ne déclenche pas deux fois le repli');
assert(initUx.includes("card.classList.toggle('is-collapsed')"), 'le repli bascule la classe is-collapsed');

assert(css.includes('.card.is-collapsed > *:not(h2):not(.card-chev) { display: none !important; }'), 'CSS : une carte repliée ne montre que le titre');
assert(css.includes('.card.is-collapsed .card-chev svg { transform: rotate(-90deg); }'), 'CSS : la flèche indique l\u2019état replié');
assert(/\.card h2 \{[^}]*cursor: pointer;/.test(css), 'CSS : le titre est cliquable (cursor: pointer)');
assert(/\.card h2 \{[^}]*pointer-events: auto;/.test(css), 'CSS : le titre reçoit les clics (pointer-events: auto)');

assert(src.includes('initUx();'), 'initUx est appelée au démarrage');

assert(/const APP_VERSION = 'v\d+';/.test(src), 'APP_VERSION versionnée');
const appV = src.match(/const APP_VERSION = 'v(\d+)';/)[1];
const cacheV = sw.match(/passeport-altitude-v(\d+)/)[1];
assert(appV === cacheV, 'APP_VERSION et CACHE_NAME synchronisés (v' + appV + ')');
assert(src.includes("{ v: 'v" + appV + "', t: '") || src.includes("{ v: 'v" + appV + "', t: \""), 'CHANGELOG : entrée v' + appV + ' présente');
assert(src.includes("t: 'Cartes repliées"), 'CHANGELOG : entrée cartes repliables présente');

console.log('=== TOUS LES TESTS CARTES-REPLIABLES PASSENT ===');
