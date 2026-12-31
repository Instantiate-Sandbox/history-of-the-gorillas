const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const { read, loadDom } = require('./helpers');

function setup({ store, reduced = false } = {}) {
  const dom = loadDom({ runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} });
  if (store !== undefined) Object.defineProperty(w, 'localStorage', { value: store, configurable: true });
  w.eval(read('prefs.js'));
  w.eval(read('app.js'));
  return w;
}
const mem = (init = {}) => ({ d: { ...init }, getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = String(v); } });
const throwing = () => ({ getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } });
const root = (w) => w.document.documentElement;
const box = (w) => w.document.getElementById('green-skin');

test('markup: 8 skin circles each followed by eyes; css rule present (AC7)', () => {
  const d = loadDom().window.document;
  const skins = [...d.querySelectorAll('.gorilla-skin')];
  assert.equal(skins.length, 8);
  for (const s of skins) {
    assert.equal(s.tagName.toLowerCase(), 'circle');
    assert.equal(s.nextElementSibling.getAttribute('fill'), '#111');
    assert.equal(s.nextElementSibling.nextElementSibling.getAttribute('fill'), '#111');
  }
  const css = read('styles.css');
  assert.match(css, /--green-skin:\s*#4CAF50/);
  assert.match(css, /html\.green-gorillas \.gorilla-skin/);
});

test('prefs.js script is synchronous, before app.js; no inline scripts', () => {
  const d = loadDom().window.document;
  const scripts = [...d.querySelectorAll('script')];
  assert.ok(scripts.every((s) => s.src));
  const p = scripts.find((s) => /prefs\.js$/.test(s.getAttribute('src')));
  assert.ok(p && !p.defer && !p.async);
  assert.ok(scripts.indexOf(p) < scripts.findIndex((s) => /app\.js$/.test(s.getAttribute('src'))));
});

test('first visit: off (AC1)', () => {
  const w = setup({ store: mem() });
  w.GorillasApp.init(w.document);
  assert.equal(box(w).checked, false);
  assert.ok(!root(w).classList.contains('green-gorillas'));
});

test('prefs.get only true for exact "true" (AC5)', () => {
  for (const v of ['banana', '', 'TRUE']) {
    const w = setup({ store: mem({ 'gorillas.greenSkin': v }) });
    assert.equal(w.GorillasPrefs.get(), false);
  }
  assert.equal(setup({ store: throwing() }).GorillasPrefs.get(), false);
});

test('stored true: class applied at load and box ticked after init (AC4)', () => {
  const w = setup({ store: mem({ 'gorillas.greenSkin': 'true' }) });
  assert.ok(root(w).classList.contains('green-gorillas'));
  w.GorillasApp.init(w.document);
  assert.equal(box(w).checked, true);
});

test('click ticks, persists; untick removes (AC2, AC3)', () => {
  const s = mem();
  const w = setup({ store: s });
  w.GorillasApp.init(w.document);
  box(w).click();
  assert.ok(root(w).classList.contains('green-gorillas'));
  assert.equal(s.d['gorillas.greenSkin'], 'true');
  box(w).click();
  assert.ok(!root(w).classList.contains('green-gorillas'));
  assert.notEqual(s.d['gorillas.greenSkin'], 'true');
});

test('throwing storage: init and toggle still work (AC5)', () => {
  const w = setup({ store: throwing() });
  w.GorillasApp.init(w.document);
  box(w).click();
  assert.ok(root(w).classList.contains('green-gorillas'));
  box(w).click();
  assert.ok(!root(w).classList.contains('green-gorillas'));
});

test('compare panes carry skin class while on (AC6)', () => {
  const w = setup({ store: mem() });
  w.GorillasApp.init(w.document);
  box(w).click();
  w.document.getElementById('compare-toggle').click();
  const panes = w.document.querySelectorAll('#compare-view .compare-pane');
  assert.equal(panes.length, 2);
  assert.ok([...panes].some((p) => p.querySelectorAll('.gorilla-skin').length === 3));
  assert.ok(root(w).classList.contains('green-gorillas'));
});

test('checkbox is labelled native input (AC8)', () => {
  const w = setup({ store: mem() });
  assert.equal(box(w).type, 'checkbox');
  assert.match(box(w).labels[0].textContent, /Green gorillas/);
});
