// Harnais : mini-DOM générique pour exécuter app.js/calc.js hors navigateur.
// Utilisé par tests/scenario.js (CI et local : node tests/scenario.js)
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const RealDate = Date;
let dateOffsetMs = 0;
class FakeDate extends RealDate {
  constructor(...args) {
    if (args.length === 0) super(RealDate.now() + dateOffsetMs);
    else super(...args);
  }
  static now() { return RealDate.now() + dateOffsetMs; }
}

function makeClassList() {
  const set = new Set();
  return {
    add: (...c) => c.forEach(x => set.add(x)),
    remove: (...c) => c.forEach(x => set.delete(x)),
    toggle: (c, force) => {
      if (force === undefined) { set.has(c) ? set.delete(c) : set.add(c); }
      else if (force) set.add(c); else set.delete(c);
      return set.has(c);
    },
    contains: c => set.has(c)
  };
}

class FakeElement {
  constructor(tag) {
    this.tagName = (tag || 'div').toUpperCase();
    this.children = [];
    this.dataset = {};
    this.style = { setProperty() {}, getPropertyValue() { return ''; }, removeProperty() {} };
    this._classList = makeClassList();
    this.value = '';
    this.checked = false;
    this.innerHTML = '';
    this.textContent = '';
    this.title = '';
    this.type = 'text';
    this.attributes = {};
    this.parentElement = this;
    this.firstElementChild = null;
    this.nextElementSibling = null;
  }
  get classList() { return this._classList; }
  addEventListener() {}
  removeEventListener() {}
  closest() { return null; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  appendChild(c) { this.children.push(c); return c; }
  removeChild() {}
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getAttribute(k) { return this.attributes[k] !== undefined ? this.attributes[k] : null; }
  scrollIntoView() {}
  focus() {}
  blur() {}
  click() {}
}

class MiniDocument {
  constructor() {
    this.elements = new Map();
    this.body = new FakeElement('body');
    this.documentElement = new FakeElement('html');
  }
  getElementById(id) {
    if (!this.elements.has(id)) this.elements.set(id, new FakeElement('div'));
    return this.elements.get(id);
  }
  createElement(tag) { return new FakeElement(tag); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  addEventListener() {}
}

const storage = new Map();
const localStorageShim = {
  getItem: k => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
  clear: () => storage.clear()
};

const doc = new MiniDocument();
const sandbox = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Date: FakeDate,
  URLSearchParams, JSON, Math, Number, String, Array, Object, isFinite, isNaN,
  parseFloat, parseInt, encodeURIComponent, decodeURIComponent,
  atob: s => Buffer.from(s, 'base64').toString('binary'),
  btoa: s => Buffer.from(s, 'binary').toString('base64'),
  requestAnimationFrame: fn => setTimeout(fn, 0),
  performance: { now: () => RealDate.now() },
  navigator: { userAgent: 'harness', onLine: true },
  localStorage: localStorageShim,
  sessionStorage: { getItem: () => null, setItem: () => {} },
  document: doc,
  addEventListener() {}, removeEventListener() {},
  history: { replaceState() {} },
  location: { search: '', pathname: '/', hash: '' },
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  alert() {}, lucide: { createIcons() {} }
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

// __setOffset : décale l'horloge simulée (simulation jour par jour)
sandbox.__setOffset = ms => { dateOffsetMs = ms; };

function run(relFile) {
  const code = fs.readFileSync(path.join(__dirname, '..', relFile), 'utf8');
  vm.runInContext(code, sandbox, { filename: relFile });
  return sandbox;
}

module.exports = { sandbox, doc, run };
