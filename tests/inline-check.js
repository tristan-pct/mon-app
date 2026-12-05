/** Vérifie la syntaxe : scripts inline d'index.html + fichiers JS applicatifs. */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const re = /<script(?![^>]*\bsrc\b)[^>]*>([\s\S]*?)<\/script>/g;
let m;
let i = 0;
let failures = 0;
const checkCode = (code, label) => {
  const tmp = path.join(os.tmpdir(), 'passeport-check-' + (i++) + '.js');
  fs.writeFileSync(tmp, code);
  try {
    execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
    console.log(label + ' : syntaxe OK');
  } catch (e) {
    failures++;
    console.error(label + ' : ERREUR de syntaxe');
    console.error(e.stderr ? e.stderr.toString() : e.message);
  }
};

while ((m = re.exec(html)) !== null) {
  if (!m[1].trim()) continue;
  checkCode(m[1], 'script inline #' + i);
}
['app.js', 'fit.js', 'calc.js', 'sw.js'].forEach(f => {
  checkCode(fs.readFileSync(path.join(root, f), 'utf8'), f);
});

// Structure HTML : les <div> de chaque onglet doivent être équilibrés
// (scripts exclus ; le dernier segment inclut la fermeture du conteneur global).
const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
const tabRe = /<div id="tab-[a-z]+" class="tab-content/g;
const starts = [];
let tm;
while ((tm = tabRe.exec(body)) !== null) starts.push(tm.index);
starts.push(body.length);
for (let s = 0; s < starts.length - 1; s++) {
  const seg = body.slice(starts[s], starts[s + 1]);
  const open = (seg.match(/<div\b/g) || []).length;
  const close = (seg.match(/<\/div>/g) || []).length;
  const expected = s === starts.length - 2 ? open + 1 : open;
  const label = body.slice(starts[s], starts[s] + 60).match(/id="(tab-[a-z]+)"/)[1];
  if (close !== expected) {
    failures++;
    console.error(label + ' : structure div déséquilibrée (' + open + ' ouvrantes / ' + close + ' fermantes)');
  } else {
    console.log(label + ' : structure div OK (' + open + ')');
  }
}

if (failures) {
  console.error(failures + ' fichier(s) en erreur');
  process.exit(1);
}
console.log('OK : syntaxe valide (inline + fichiers externes)');
