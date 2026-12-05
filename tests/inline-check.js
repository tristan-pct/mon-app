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

if (failures) {
  console.error(failures + ' fichier(s) en erreur');
  process.exit(1);
}
console.log('OK : syntaxe valide (inline + fichiers externes)');
