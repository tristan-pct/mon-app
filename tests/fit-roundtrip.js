const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

function grabFn(name) {
  const re = new RegExp('    function ' + name + '\\([\\s\\S]*?\\n    }\\n');
  const m = src.match(re);
  if (!m) throw new Error('fonction introuvable : ' + name);
  return m[0].replace(/^    /gm, '');
}
function grabConst(name) {
  const re = new RegExp('    const ' + name + ' = ([^;]+);');
  const m = src.match(re);
  if (!m) throw new Error('constante introuvable : ' + name);
  return 'globalThis.' + name + ' = ' + m[1] + ';';
}

eval(grabConst('FIT_EPOCH'));
eval(grabConst('FIT_BASE_SIZE'));
eval(grabFn('fitCrc'));
eval(grabFn('fitReadNum'));
eval(grabFn('fitInvalid'));
eval(grabFn('fitParse'));
eval(grabFn('fitReadData'));
eval(grabFn('fitCollect'));
eval(grabFn('fitBuildSession'));

const log = { day: 3, dur: 92, rpe: 6, fit: { avgHr: 148, maxHr: 172, avgPwr: 210, kcal: 812 } };
const profile = { sport: 'W', rhrBase: 48, pz: { W: [[100, 150], [151, 200], [201, 250], [251, 300], [301, 400]] } };

const bytes = fitBuildSession(log, profile);
if (!bytes || bytes.length < 20) { console.error('ÉCHEC : fichier FIT non généré'); process.exit(1); }

const res = fitParse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const assert = (cond, label) => {
  if (!cond) { console.error('ÉCHEC : ' + label); process.exit(1); }
  console.log('OK : ' + label);
};

assert(res.ok === true, 'fichier FIT parsé par le décodeur de l\'app');
assert(res.sessions.length === 1, '1 session détectée');
assert(res.records.length === 92, '92 records (1 par minute)');
const s = res.sessions[0];
assert(s.elapsed === 92 * 60, 'durée aller-retour 92 min (reçue ' + s.elapsed + ' s)');
assert(s.avgHr === 148, 'FC moyenne 148 bpm');
assert(s.maxHr === 172, 'FC max 172 bpm');
assert(s.avgPwr === 210, 'puissance moyenne 210 W');
assert(s.kcal === 812, 'calories 812 kcal');
assert(res.timeCreated != null, 'time_created lisible');

const logSans = { day: 4, dur: 60, rpe: 3, fit: null };
const bytes2 = fitBuildSession(logSans, profile);
const res2 = fitParse(bytes2.buffer.slice(bytes2.byteOffset, bytes2.byteOffset + bytes2.byteLength));
assert(res2.ok === true, 'séance sans données FIT parsée');
assert(res2.sessions.length === 1 && res2.sessions[0].elapsed === 60 * 60, 'durée 60 min sans données FIT');
assert(res2.records.length === 60 && res2.records[0].hr != null, 'FC estimée présente dans les records');

const header = bytes.slice(0, 14);
assert(header[8] === 0x2E && header[9] === 0x46 && header[10] === 0x49 && header[11] === 0x54, 'signature .FIT');
assert(fitCrc(bytes, 14, bytes.length - 2) === bytes[bytes.length - 2] + 256 * bytes[bytes.length - 1], 'CRC de fin valide');

console.log('=== TOUS LES TESTS FIT ALLER-RETOUR PASSENT ===');
