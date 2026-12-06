/**
 * Passeport Altitude Pro — parseur/encodeur binaire FIT (pur, sans DOM).
 * Navigateur : déclarations globales partagées avec app.js.
 * Node : module.exports (tests fit-roundtrip).
 */

  const FIT_EPOCH = 631065600;

  const FIT_BASE_SIZE = { 0: 1, 1: 1, 2: 1, 131: 2, 132: 2, 133: 4, 134: 4, 135: 1, 136: 4, 137: 8, 138: 1, 139: 2, 140: 4, 141: 1 };

  function fitReadNum(dv, p, base, le) {
    switch (base) {
      case 0: case 2: case 138: return dv.getUint8(p);
      case 1: return dv.getInt8(p);
      case 131: return dv.getInt16(p, le);
      case 132: return dv.getUint16(p, le);
      case 133: return dv.getInt32(p, le);
      case 134: return dv.getUint32(p, le);
      case 136: return dv.getFloat32(p, true);
      case 137: return dv.getFloat64(p, true);
      case 139: return dv.getUint16(p, le);
      case 140: return dv.getUint32(p, le);
      default: return null;
    }
  }

  function fitInvalid(base, v) {
    if (v === null || v === undefined || Number.isNaN(v)) return true;
    switch (base) {
      case 1: return v === 127;
      case 131: return v === 32767;
      case 133: return v === 2147483647;
      case 134: return v === 4294967295;
      case 132: return v === 65535;
      case 0: case 2: return v === 255;
      case 138: case 139: case 140: return v === 0;
      default: return false;
    }
  }

  function fitParse(buffer) {
    try {
      const u8 = new Uint8Array(buffer);
      const dv = new DataView(buffer);
      if (u8.length < 16 || u8[8] !== 0x2E || u8[9] !== 0x46 || u8[10] !== 0x49 || u8[11] !== 0x54) {
        return { ok: false, error: 'en-tête .FIT introuvable' };
      }
      const headerLen = u8[0];
      const dataEnd = Math.min(u8.length - 2, headerLen + dv.getUint32(4, true));
      const defs = {};
      let lastTs = null;
      const out = { ok: true, sessions: [], records: [], timeCreated: null };
      let pos = headerLen;
      while (pos + 1 < dataEnd) {
        const h = u8[pos++];
        if (h & 0x80) {
          const d = defs[h & 0x1F];
          if (!d) continue;
          const off = (h >> 5) & 0x03;
          if (off && lastTs != null) lastTs += off;
          const m = fitReadData(dv, u8, pos, d, lastTs);
          if (m[253] != null) lastTs = m[253];
          fitCollect(m, d.gm, out);
          pos += d.len;
        } else if (h & 0x40) {
          const le = u8[pos + 1] === 0;
          const gm = dv.getUint16(pos + 2, le);
          const nf = u8[pos + 4];
          let p = pos + 5;
          const fields = [];
          let len = 0;
          for (let i = 0; i < nf; i++) {
            fields.push([u8[p], u8[p + 1], u8[p + 2]]);
            len += u8[p + 1];
            p += 3;
          }
          if (h & 0x20) {
            const nd = u8[p];
            p += 1;
            for (let i = 0; i < nd; i++) { len += u8[p + 2]; p += 3; }
          }
          defs[h & 0x0F] = { gm, fields, len, le };
          pos = p;
        } else {
          const d = defs[h & 0x0F];
          if (!d) continue;
          const m = fitReadData(dv, u8, pos, d, lastTs);
          if (m[253] != null) lastTs = m[253];
          fitCollect(m, d.gm, out);
          pos += d.len;
        }
      }
      return out;
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  function fitReadData(dv, u8, pos, d, ts) {
    const m = {};
    if (ts != null) m[253] = ts;
    let off = 0;
    for (let fi = 0; fi < d.fields.length; fi++) {
      const num = d.fields[fi][0], size = d.fields[fi][1], base = d.fields[fi][2];
      if (base === 135 || base === 7) {
        let s = '';
        for (let i = 0; i < size; i++) { const c = u8[pos + off + i]; if (!c) break; s += String.fromCharCode(c); }
        if (s) m[num] = s;
      } else if (base === 141) {
      } else {
        const bsz = FIT_BASE_SIZE[base] || 1;
        if (size >= bsz) {
          const v = fitReadNum(dv, pos + off, base, d.le);
          if (!fitInvalid(base, v)) m[num] = v;
        }
      }
      off += size;
    }
    return m;
  }

  function fitCollect(m, gm, out) {
    if (gm === 0) { if (m[4] != null) out.timeCreated = (m[4] + FIT_EPOCH) * 1000; return; }
    if (gm === 18) {
      out.sessions.push({
        start: m[2] != null ? (m[2] + FIT_EPOCH) * 1000 : null,
        elapsed: m[7] != null ? m[7] / 1000 : null,
        timer: m[8] != null ? m[8] / 1000 : null,
        dist: m[9] != null ? m[9] / 100 : null,
        kcal: m[11] != null ? m[11] : null,
        avgHr: m[16] != null ? m[16] : null,
        maxHr: m[17] != null ? m[17] : null,
        avgPwr: m[20] != null ? m[20] : null,
        maxPwr: m[21] != null ? m[21] : null
      });
    } else if (gm === 20) {
      out.records.push({
        ts: m[253] != null ? (m[253] + FIT_EPOCH) * 1000 : null,
        hr: m[3] != null ? m[3] : null,
        pwr: m[7] != null ? m[7] : null,
        speed: m[6] != null ? m[6] / 1000 : (m[73] != null ? m[73] / 1000 : null),
        alt: m[2] != null ? m[2] / 5 - 500 : (m[78] != null ? m[78] / 5 - 500 : null),
        dist: m[5] != null ? m[5] / 100 : null
      });
    }
  }

  function fitDefaultRpe(s) {
    if (s.tz) {
      const tot = s.tz.reduce((a, b) => a + b, 0);
      if (tot > 60) {
        const hard = (s.tz[3] + s.tz[4]) / tot;
        return Math.min(9, Math.max(2, Math.round(2.5 + hard * 10)));
      }
    }
    return 4;
  }

  function fitDateStr(ts) {
    try { return new Date(ts).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return ''; }
  }

  function fitTzStr(s) {
    if (!s.tz) return 'Répartition zones : non calculable (renseigne tes zones plaine dans l\'onglet Hypoxie)';
    const parts = s.tz.map((t, i) => t >= 60 ? 'Z' + (i + 1) + ' ' + Math.round(t / 60) + ' min' : '').filter(Boolean);
    return 'Répartition (zones plaine) : ' + (parts.join(' • ') || 'sous les seuils');
  }

  function fitCrc(bytes, start, end) {
    let crc = 0;
    for (let i = start; i < end; i++) {
      crc ^= bytes[i];
      for (let b = 0; b < 8; b++) crc = (crc & 1) ? (crc >> 1) ^ 0x8408 : (crc >> 1);
    }
    return crc;
  }

  function fitBuildSession(l, p) {
    if (!l || !(l.dur > 0)) return null;
    const durMin = Math.min(720, Math.max(1, Math.round(l.dur)));
    const nRec = Math.min(durMin, 720);
    const sport = (p && p.sport === 'kmh') ? 1 : 2;
    const avgHr = (l.fit && l.fit.avgHr) || Math.round((p && p.rhrBase ? p.rhrBase : 50) + 60 * Math.min(1, (l.rpe || 4) / 10));
    const maxHr = (l.fit && l.fit.maxHr) || Math.min(220, avgHr + 12);
    const avgPwr = (l.fit && l.fit.avgPwr) || 0;
    const kcal = (l.fit && l.fit.kcal) || Math.round(durMin * (4 + (l.rpe || 3) * 1.1));
    const startTs = Math.floor(Date.now() / 1000) - FIT_EPOCH - durMin * 60;
    const out = [];
    const push = (...bs) => bs.forEach(b => out.push(b & 0xFF));
    const u16 = v => push(v & 255, (v >> 8) & 255);
    const u32 = v => push(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255);
    const defMsg = (local, gm, fields) => {
      push(local | 0x40, 0, 0); u16(gm); push(fields.length);
      fields.forEach(f => push(f[0], f[1], f[2]));
    };
    defMsg(0, 0, [[0, 1, 0], [1, 2, 132], [4, 4, 134]]);
    push(0x00); push(4); u16(255); u32(startTs + durMin * 60);
    defMsg(1, 20, [[253, 4, 134], [3, 1, 0], [7, 2, 132]]);
    for (let i = 0; i < nRec; i++) {
      const frac = nRec === 1 ? 1 : i / (nRec - 1);
      const hr = Math.min(255, Math.max(30, Math.round(avgHr + (maxHr - avgHr) * Math.pow(frac, 3))));
      push(0x01); u32(startTs + Math.round(i * durMin * 60 / nRec)); push(hr); u16(avgPwr > 0 ? avgPwr : 65535);
    }
    defMsg(2, 19, [[253, 4, 134], [2, 4, 134], [7, 4, 134], [8, 4, 134], [11, 2, 132], [16, 1, 0], [17, 1, 0]]);
    push(0x02); u32(startTs + durMin * 60); u32(startTs); u32(durMin * 60000); u32(durMin * 60000); u16(kcal); push(avgHr); push(maxHr);
    defMsg(3, 18, [[2, 4, 134], [7, 4, 134], [8, 4, 134], [11, 2, 132], [16, 1, 0], [17, 1, 0], [20, 2, 132], [5, 1, 0], [254, 2, 132]]);
    push(0x03); u32(startTs); u32(durMin * 60000); u32(durMin * 60000); u16(kcal); push(avgHr); push(maxHr); u16(avgPwr > 0 ? avgPwr : 65535); push(sport); u16(0);
    const file = new Uint8Array(14 + out.length + 2);
    file[0] = 14; file[1] = 0x10; file[2] = 0x58; file[3] = 0x08;
    const dsz = out.length;
    file[4] = dsz & 255; file[5] = (dsz >> 8) & 255; file[6] = (dsz >> 16) & 255; file[7] = (dsz >> 24) & 255;
    file[8] = 0x2E; file[9] = 0x46; file[10] = 0x49; file[11] = 0x54;
    file.set(out, 14);
    const hc = fitCrc(file, 0, 12);
    file[12] = hc & 255; file[13] = (hc >> 8) & 255;
    const fc = fitCrc(file, 14, 14 + dsz);
    file[14 + dsz] = fc & 255; file[15 + dsz] = (fc >> 8) & 255;
    return file;
  }

  /* Détecte des séjours en altitude dans une liste de séances ({ date, avgAlt, durMin, maxAlt? }).
     Retourne les regroupements d'au moins minDays jours distincts à ≥ minAlt,
     en tolérant jusqu'à gapDays jour(s) de repos sans activité enregistrée. */
  function fitDetectStages(sessions, opts) {
    opts = opts || {};
    const minAlt = opts.minAlt != null ? opts.minAlt : 1500;
    const minDays = opts.minDays != null ? opts.minDays : 3;
    const gapDays = opts.gapDays != null ? opts.gapDays : 1;
    const DAY = 86400000;
    const byDay = new Map();
    (sessions || []).forEach(s => {
      if (!s || s.date == null) return;
      const alt = s.avgAlt != null ? s.avgAlt : (s.fit && s.fit.alt != null ? s.fit.alt : null);
      if (alt != null && alt < minAlt) return;
      if (alt == null && !s.atAlt) return; /* altitude confirmée sans valeur : compte pour la détection */
      const d = new Date(s.date); d.setHours(0, 0, 0, 0);
      const k = d.getTime();
      const w = Math.max(1, s.durMin || 60);
      const cur = byDay.get(k) || { ts: k, wSum: 0, altSum: 0, n: 0, maxAlt: 0, hasKnown: false };
      if (alt != null) {
        cur.wSum += w; cur.altSum += alt * w; cur.hasKnown = true;
        if (alt > cur.maxAlt) cur.maxAlt = alt;
      }
      if ((s.maxAlt || 0) > cur.maxAlt) cur.maxAlt = s.maxAlt;
      cur.n += 1;
      byDay.set(k, cur);
    });
    const days = Array.from(byDay.values()).sort((a, b) => a.ts - b.ts);
    const clusters = [];
    days.forEach(d => {
      const last = clusters[clusters.length - 1];
      if (last && (d.ts - last.endTs) / DAY <= gapDays + 1) {
        last.endTs = d.ts; last.days += 1; last.sessions += d.n;
        last.wSum += d.wSum; last.altSum += d.altSum;
        last.hasKnown = last.hasKnown || d.hasKnown;
        if (d.maxAlt > last.maxAlt) last.maxAlt = d.maxAlt;
      } else {
        clusters.push({ startTs: d.ts, endTs: d.ts, days: 1, sessions: d.n, wSum: d.wSum, altSum: d.altSum, hasKnown: d.hasKnown, maxAlt: d.maxAlt });
      }
    });
    return clusters.filter(c => c.days >= minDays).map(c => ({
      startTs: c.startTs, endTs: c.endTs, days: c.days, sessions: c.sessions,
      avgAlt: c.hasKnown ? Math.round(c.altSum / Math.max(1, c.wSum)) : null,
      maxAlt: c.hasKnown ? Math.round(c.maxAlt) : null
    }));
  }

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FIT_EPOCH, FIT_BASE_SIZE, fitReadNum, fitInvalid, fitParse,
    fitReadData, fitCollect, fitDefaultRpe, fitDateStr, fitTzStr, fitCrc, fitBuildSession, fitDetectStages };
}
