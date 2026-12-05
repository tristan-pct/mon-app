import { useSyncExternalStore } from 'react';
import './calc.js';
const Calc = (typeof window !== 'undefined' && window.Calc) ? window.Calc : null;

const STORE_KEY = 'alt_passport_db_v10';

function defaultProfile(name = 'Tristan P.') {
  return {
    athleteName: name, sex: 'M', sport: 'W', refPerf: 250, weight: 70,
    rhrBase: 50, hrvBase: 4.0, lnRmssdBase: 4.0,
    ferritin: 80, hb: 15, cst: 35, crp: 1, retic: 1.5, stfr: 1.0,
    sleepAlt: 1850, trainAlt: 1850, calSpo2: null, calHrDrift: null,
    bloodEnabled: true, phase: 1, q: {}, logs: [], demoLogs: false,
    archives: [], avatar: 'sommet'
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const db = JSON.parse(raw);
      if (db && db.profiles && db.currentId) return db;
    }
  } catch (e) {}
  const p = defaultProfile();
  return { profiles: { p1: p }, currentId: 'p1', theme: 'dark' };
}

let db = loadDB();
const listeners = new Set();

function emit() { listeners.forEach(l => l()); }

export function getDB() { return db; }
export function getProfile() { return db.profiles[db.currentId] || db.profiles[Object.keys(db.profiles)[0]]; }

export function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) {}
  emit();
}

export function updateProfile(patch) {
  const p = getProfile();
  Object.assign(p, patch);
  save();
}

export function loadSampleStage() {
  const p = getProfile();
  const base = Date.now();
  p.logs = [1, 2, 3, 4, 5, 6, 7].map(d => ({
    day: d, spo2: 88 + d, rhr: 60 - d, hrv: 3.1 + d * 0.12, wt: 70 - d * 0.1,
    lls: Math.max(0, 4 - d), sleepH: 6 + d * 0.25, srpe: 280 + d * 25,
    dur: 45 + d * 5, rpe: 5, alt: p.sleepAlt || 2000, hypHours: 8 + d * 0.4, env: 'alt'
  }));
  p.demoLogs = true;
  save();
}

export function useDB() {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, getDB);
}

export { Calc };
