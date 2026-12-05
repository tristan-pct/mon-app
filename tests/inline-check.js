const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const re = /<script(?![^>]*\bsrc\b)[^>]*>([\s\S]*?)<\/script>/g;
let m;
let i = 0;
let failures = 0;
while ((m = re.exec(html)) !== null) {
  const code = m[1];
  if (!code.trim()) continue;
  i++;
  const tmp = path.join(os.tmpdir(), 'passeport-inline-' + i + '.js');
  fs.writeFileSync(tmp, code);
  try {
    execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
    console.log('script inline #' + i + ' : syntaxe OK');
  } catch (e) {
    failures++;
    console.error('script inline #' + i + ' : ERREUR de syntaxe');
    console.error(e.stderr ? e.stderr.toString() : e.message);
  }
}
if (failures) {
  console.error(failures + ' script(s) inline en erreur');
  process.exit(1);
}
if (!i) {
  console.error('aucun script inline trouvé : extraction en échec ?');
  process.exit(1);
}
console.log('OK : ' + i + ' script(s) inline syntaxiquement valides');
