/**
 * Vérifie que les items facultatifs de la checklist Pré-stage (J-14 compléments,
 * J-1 hyperhydratation sodée) affichent la mention « Facultatif » + bouton info,
 * et que le bouton renvoie vers les cartes de l'onglet Nutrition — exécution :
 * node tests/checklist-optional-check.js
 */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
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

const itemsSrc = src.slice(src.indexOf('const CHECKLIST_ITEMS'), src.indexOf('];', src.indexOf('const CHECKLIST_ITEMS')));
assert(/id:\s*'c2'[^]*optional:\s*true,\s*infoSec:\s*'chkComplements'/.test(itemsSrc), "item c2 (J-14 compléments) marqué facultatif + infoSec chkComplements");
assert(/id:\s*'c4'[^]*optional:\s*true,\s*infoSec:\s*'chkHyperhydratation'/.test(itemsSrc), "item c4 (J-1 hyperhydratation) marqué facultatif + infoSec chkHyperhydratation");

const renderChecklist = grabFn('renderChecklist');
assert(renderChecklist.includes('Facultatif'), 'renderChecklist affiche la mention « Facultatif »');
assert(renderChecklist.includes("class=\"info-dot\" data-sec=\"${item.infoSec}\""), 'renderChecklist ajoute le bouton info-dot avec data-sec');
assert(renderChecklist.includes('event.preventDefault()'), 'le bouton info-dot ne déclenche pas la case à cocher');

const goToNutrition = grabFn('goToNutrition');
assert(!!goToNutrition, 'goToNutrition est définie globalement');
assert(goToNutrition.includes("closeSheets()"), 'goToNutrition ferme les feuilles ouvertes');
assert(goToNutrition.includes('switchTabByIndex(4)'), 'goToNutrition bascule vers l\'onglet Nutrition');
assert(goToNutrition.includes('scrollIntoView'), 'goToNutrition fait défiler jusqu\'à la carte ciblée');

assert(src.includes("chkComplements: { t:"), 'SECTION_INFO contient chkComplements');
assert(src.includes("chkHyperhydratation: { t:"), 'SECTION_INFO contient chkHyperhydratation');
assert(src.includes("nutriComplements: { t:"), 'SECTION_INFO contient nutriComplements');
assert(!src.includes('dtaille'), 'aucune coquille « dtaille » dans les fiches info');

assert(html.includes('id="nutriHydraCard"'), 'index.html : carte hydratation #nutriHydraCard présente');
assert(html.includes('id="nutriComplementsCard"'), 'index.html : carte compléments #nutriComplementsCard présente');
assert(html.includes('data-sec="nutriComplements"'), 'index.html : pastille info sur la carte compléments');
assert(/goToNutrition\(.{1,2}nutriComplementsCard/.test(src), 'la fiche chkComplements renvoie vers #nutriComplementsCard');
assert(/goToNutrition\(.{1,2}nutriHydraCard/.test(src), 'la fiche chkHyperhydratation renvoie vers #nutriHydraCard');
assert((html.match(/id="nutriComplementsCard"/g) || []).length === 1, 'ancre #nutriComplementsCard unique');
assert((html.match(/id="nutriHydraCard"/g) || []).length === 1, 'ancre #nutriHydraCard unique');

assert(sw.includes("const CACHE_NAME = 'passeport-altitude-v90';"), 'cache service worker bumpé en v90');

console.log('=== TOUS LES TESTS CHECKLIST-OPTIONNEL PASSENT ===');
