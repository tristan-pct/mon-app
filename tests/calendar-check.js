const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

function grabFn(name) {
  const re = new RegExp('    function ' + name + '\\([\\s\\S]*?\\n    }\\n');
  const m = src.match(re);
  if (!m) throw new Error('fonction introuvable : ' + name);
  return m[0].replace(/^    /gm, '');
}

eval('globalThis.calCursor = null;');
eval(grabFn('inferEnv'));
eval(grabFn('logDateMs'));
eval(grabFn('calKey'));
eval(grabFn('calShift'));
eval(grabFn('calToday'));
eval(grabFn('renderCalendar'));

const captured = {};
globalThis.document = {
  getElementById: id => captured[id] || (captured[id] = { innerHTML: '', textContent: '', style: {} })
};
globalThis.getCur = () => ({
  sleepAlt: 1850,
  logs: [
    { day: 1, spo2: 92, rhr: 52, dur: 60, rpe: 4, env: 'alt', date: Date.now() - 3 * 86400000 },
    { day: 2, spo2: 93, rhr: 51, dur: 75, rpe: 5, env: 'plaine', fit: { date: Date.now() - 2 * 86400000, avgHr: 150 } },
    { day: 3, spo2: 94, rhr: 50, dur: 0, rpe: 0 }
  ]
});
eval(grabFn('inferEnv'));

const assert = (cond, label) => {
  if (!cond) { console.error('ÉCHEC : ' + label); process.exit(1); }
  console.log('OK : ' + label);
};

assert(calKey(new Date(2026, 0, 5)) === '2026-01-05', 'calKey au format YYYY-MM-DD');
assert(logDateMs({ date: 123 }) === 123, 'date de saisie prioritaire');
assert(logDateMs({ fit: { date: 456 } }) === 456, 'date FIT en secours');
assert(logDateMs({}) === null, 'relevé sans date détecté');

renderCalendar();
const grid = captured.calGrid.innerHTML;
assert((grid.match(/class="cal-cell/g) || []).length === 42, 'grille de 42 cellules');
assert((grid.match(/cal-chip c-alt/g) || []).length === 1, 'séance altitude marquée en vert');
assert((grid.match(/cal-chip c-plaine/g) || []).length === 1, 'séance plaine marquée en bleu');
assert((grid.match(/c-fit/g) || []).length === 1, 'séance FIT marquée en pointillés');
assert((grid.match(/cal-dot/g) || []).length === 2, 'relevés matinaux datés marqués (2/3)');
assert(captured.calNote.innerHTML.includes('1 relev'), 'relevé sans date signalé');
assert(captured.calTitle.textContent.length > 0, 'titre du mois affiché');
assert(grid.includes('cal-cell out'), 'jours hors mois estompés');

calShift(-1);
calToday();
assert((captured.calGrid.innerHTML.match(/class="cal-cell/g) || []).length === 42, 'navigation mois/augourd\'hui');

console.log('=== TOUS LES TESTS CALENDRIER PASSENT ===');
