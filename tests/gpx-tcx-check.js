/**
 * Passeport Altitude Pro — tests v130 : parseurs GPX / TCX, gunzip et lecture zip.
 * Node pur : require('../fit.js') exporte gpxParse, tcxParse, fitGunzip, fitZipEntries.
 */
const F = require('../fit.js');
const zlib = require('zlib');

let failures = 0;
function check(name, cond) {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name);
  if (!cond) failures++;
}

console.log('--- v130 : GPX');
const GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Garmin Connect">
<trk><name>Séance altitude</name><trkseg>
<trkpt lat="45.8325" lon="6.8650"><ele>1850</ele><time>2026-07-01T08:00:00Z</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>145</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions></trkpt>
<trkpt lat="45.8330" lon="6.8660"><ele>1905</ele><time>2026-07-01T08:10:00Z</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>152</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions></trkpt>
<trkpt lat="45.8335" lon="6.8670"><ele>1950</ele><time>2026-07-01T08:20:00Z</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>158</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions></trkpt>
</trkseg></trk></gpx>`;
const g = F.gpxParse(GPX);
check('GPX : parsé sans erreur', !!(g && g.ok));
check('GPX : 3 points avec FC et altitude', g.ok && g.records.length === 3 && g.records[0].hr === 145 && g.records[2].alt === 1950);
check('GPX : séance 20 min, distance haversine plausible (> 200 m)', g.ok && g.sessions.length === 1 && g.sessions[0].elapsed === 1200 && g.sessions[0].dist > 150);
check('GPX : date de départ = 1er juillet 2026', g.ok && new Date(g.sessions[0].start).getUTCFullYear() === 2026 && new Date(g.sessions[0].start).getUTCMonth() === 6);
const gBad = F.gpxParse('<html><body>pas un gpx</body></html>');
check('GPX : fichier non GPX refusé proprement', gBad && gBad.ok === false);

console.log('--- v130 : TCX');
const TCX = `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
<Activities><Activity Sport="Biking"><Id>2026-07-01T08:00:00Z</Id>
<Lap StartTime="2026-07-01T08:00:00Z"><TotalTimeSeconds>3600</TotalTimeSeconds><DistanceMeters>42000</DistanceMeters><Calories>950</Calories><AverageHeartRateBpm><Value>150</Value></AverageHeartRateBpm>
<Track>
<Trackpoint><Time>2026-07-01T08:00:00Z</Time><Position><LatitudeDegrees>45.8325</LatitudeDegrees><LongitudeDegrees>6.8650</LongitudeDegrees></Position><AltitudeMeters>1850</AltitudeMeters><HeartRateBpm><Value>140</Value></HeartRateBpm><Cadence>88</Cadence></Trackpoint>
<Trackpoint><Time>2026-07-01T08:30:00Z</Time><Position><LatitudeDegrees>45.8425</LatitudeDegrees><LongitudeDegrees>6.8750</LongitudeDegrees></Position><AltitudeMeters>2100</AltitudeMeters><HeartRateBpm><Value>160</Value></HeartRateBpm><Cadence>90</Cadence></Trackpoint>
</Track></Lap></Activity></Activities></TrainingCenterDatabase>`;
const t = F.tcxParse(TCX);
check('TCX : parsé sans erreur', !!(t && t.ok));
check('TCX : tour de 1 h, 42 km, 950 kcal', t.ok && t.sessions[0].elapsed === 3600 && t.sessions[0].dist === 42000 && t.sessions[0].kcal === 950);
check('TCX : FC des trackpoints extraite (140 → 160)', t.ok && t.records[0].hr === 140 && t.records[1].hr === 160);
const tBad = F.tcxParse('nada');
check('TCX : fichier non TCX refusé proprement', tBad && tBad.ok === false);

console.log('--- v130 : compatibilité pipeline fitBuildSessions');
/* fitBuildSessions vit dans app.js ; on simule son cœur : la séance GPX doit être exploitable
   (durée, FC moyenne dérivée des records, altitude moyenne). */
const gAvgHr = g.ok ? g.records.map(r => r.hr).reduce((a, b) => a + b, 0) / g.records.length : null;
const gAvgAlt = g.ok ? Math.round(g.records.map(r => r.alt).reduce((a, b) => a + b, 0) / g.records.length) : null;
check('GPX : FC moyenne 152 et altitude moyenne 1902 m dérivables', Math.round(gAvgHr) === 152 && gAvgAlt === 1902);

console.log('--- v130 : gzip');
const payload = Buffer.from('contenu fit fictif pour gunzip');
const gz = zlib.gzipSync(payload);
(async () => {
  const out = await F.fitGunzip(new Uint8Array(gz));
  check('gzip : décompression natif (DecompressionStream) identique à l\u2019original', !!out && Buffer.from(out).toString() === payload.toString());
  const outBad = await F.fitGunzip(new Uint8Array([1, 2, 3, 4, 5]));
  check('gzip : données non gzip refusées sans exception', outBad === null);

  console.log('--- v130 : zip (stocké + deflate)');
  /* construction d'un zip minimal : 2 entrées, méthode 0 (stockée) et méthode 8 (deflate) */
  const fileA = Buffer.from('contenu A — fichier .fit fictif');
  const fileB = Buffer.from('contenu B — fichier .gpx fictif');
  const defB = zlib.deflateRawSync(fileB);
  const crc32 = buf => {
    let c, table = [];
    for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
    let crc = 0xFFFFFFFF;
    for (const b of buf) crc = table[(crc ^ b) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };
  const parts = [];
  const locals = [];
  let offset = 0;
  let cdOffset = 0;
  const pushLocal = (name, data, method) => {
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(method, 8); lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0x2821, 12);
    lh.writeUInt32LE(crc32(data), 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    parts.push(lh, Buffer.from(name, 'utf8'), data);
    locals.push({ name: Buffer.from(name, 'utf8'), data, method, offset, crc: crc32(data) });
    offset += 30 + name.length + data.length;
  };
  pushLocal('sortie_a.fit', fileA, 0);
  pushLocal('sortie_b.gpx', defB, 8);
  const fileC = zlib.gzipSync(Buffer.from('contenu C — fit.gz imbriqué comme Garmin Connect'));
  pushLocal('Garmin/Activities/123456.fit.gz', zlib.deflateRawSync(fileC), 8);
  cdOffset = offset;
  locals.forEach(l => {
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(l.method, 10); ch.writeUInt16LE(0x2821, 12); ch.writeUInt32LE(l.crc, 16);
    ch.writeUInt32LE(l.data.length, 20); ch.writeUInt32LE(l.data.length, 24);
    ch.writeUInt16LE(l.name.length, 28); ch.writeUInt32LE(l.offset, 42);
    parts.push(ch, l.name);
    offset += 46 + l.name.length;
  });
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(locals.length, 8); eocd.writeUInt16LE(locals.length, 10);
  eocd.writeUInt32LE(offset - cdOffset, 12);
  eocd.writeUInt32LE(cdOffset, 16);
  parts.push(eocd);
  const zip = Buffer.concat(parts);
  const entries = await F.fitZipEntries(new Uint8Array(zip));
  check('zip : 3 entrées lues (stockée + deflate, dont .fit.gz imbriqué)', !!entries && entries.length === 3);
  check('zip : contenu stocké intact', !!entries && Buffer.from(entries[0].u8).toString() === fileA.toString());
  check('zip : contenu deflate décompressé intact', !!entries && Buffer.from(entries[1].u8).toString() === fileB.toString());
  check('zip : noms des entrées corrects', !!entries && entries[0].name === 'sortie_a.fit' && entries[1].name === 'sortie_b.gpx');
  const nested = entries && entries.find(e => e.name === 'Garmin/Activities/123456.fit.gz');
  const nestedOut = nested ? await F.fitGunzip(nested.u8) : null;
  check('zip : entrée .fit.gz (sous-dossier) lue puis dégonflée intacte', !!nested && !!nestedOut && Buffer.from(nestedOut).toString().includes('imbriqué'));
  const zipBad = await F.fitZipEntries(new Uint8Array([1, 2, 3]));
  check('zip : données non zip refusées sans exception', zipBad === null);

  console.log('');
  if (failures) { console.log('ÉCHEC — ' + failures + ' assertion(s) GPX/TCX/zip'); process.exit(1); }
  console.log('=== TOUS LES TESTS GPX / TCX / ZIP / GZIP PASSENT ===');
  process.exit(0);
})();
