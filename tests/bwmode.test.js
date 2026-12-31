const test = require('node:test');
const assert = require('node:assert');
const { read, loadDom, contrast } = require('./helpers');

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
const box = (w) => w.document.getElementById('bw-mode');
const green = (w) => w.document.getElementById('green-skin');
const K = 'gorillas.blackAndWhite';

test('first visit: unchecked, in .toolbar, labelled, no class (AC1)', () => {
  const w = setup({ store: mem() });
  w.GorillasApp.init(w.document);
  assert.equal(box(w).checked, false);
  assert.ok(box(w).closest('.toolbar'));
  assert.match(box(w).labels[0].textContent, /Black and white/);
  assert.ok(!root(w).classList.contains('bw-mode'));
});

test('click ticks/unticks and toggles html.bw-mode (AC2)', () => {
  const w = setup({ store: mem() });
  w.GorillasApp.init(w.document);
  box(w).click();
  assert.ok(root(w).classList.contains('bw-mode'));
  box(w).click();
  assert.ok(!root(w).classList.contains('bw-mode'));
});

test("persists 'true' / 'false' (AC4)", () => {
  const s = mem();
  const w = setup({ store: s });
  w.GorillasApp.init(w.document);
  box(w).click();
  assert.equal(s.d[K], 'true');
  box(w).click();
  assert.equal(s.d[K], 'false');
});

test("stored 'true': class at load, box checked after init (AC5)", () => {
  const w = setup({ store: mem({ [K]: 'true' }) });
  assert.ok(root(w).classList.contains('bw-mode'));
  w.GorillasApp.init(w.document);
  assert.equal(box(w).checked, true);
});

test('get only true for exact "true" (AC5/6)', () => {
  for (const v of ['banana', '', 'TRUE']) {
    assert.equal(setup({ store: mem({ [K]: v }) }).GorillasPrefs.bw.get(), false);
  }
  assert.equal(setup({ store: throwing() }).GorillasPrefs.bw.get(), false);
});

test('throwing storage: init and toggle work (AC6)', () => {
  const w = setup({ store: throwing() });
  w.GorillasApp.init(w.document);
  box(w).click();
  assert.ok(root(w).classList.contains('bw-mode'));
  box(w).click();
  assert.ok(!root(w).classList.contains('bw-mode'));
});

test('both on: both classes, independent keys (AC7)', () => {
  const s = mem();
  const w = setup({ store: s });
  w.GorillasApp.init(w.document);
  green(w).click(); box(w).click();
  assert.ok(root(w).classList.contains('green-gorillas') && root(w).classList.contains('bw-mode'));
  assert.ok(!green(w).disabled && !box(w).disabled);
  assert.equal(s.d['gorillas.greenSkin'], 'true');
  assert.equal(s.d[K], 'true');
});

test('bw off leaves green untouched (AC8)', () => {
  const s = mem();
  const w = setup({ store: s });
  w.GorillasApp.init(w.document);
  green(w).click(); box(w).click(); box(w).click();
  assert.ok(root(w).classList.contains('green-gorillas'));
  assert.equal(green(w).checked, true);
  assert.equal(s.d['gorillas.greenSkin'], 'true');
});

test('checkbox native, labelled, sized, focusable (AC10)', () => {
  const w = setup({ store: mem() });
  assert.equal(box(w).type, 'checkbox');
  assert.equal(box(w).labels[0].contains(box(w)), true);
  assert.match(read('styles.css'), /\.toolbar input\s*\{[^}]*width: 1\.25rem; height: 1\.25rem/);
  box(w).focus();
  assert.equal(w.document.activeElement, box(w));
});

test('GorillasPrefs API (AC11)', () => {
  const p = setup({ store: mem() }).GorillasPrefs;
  for (const k of ['KEY', 'get', 'set', 'apply']) { assert.ok(k in p); assert.ok(k in p.bw); }
  assert.equal(p.KEY, 'gorillas.greenSkin');
  assert.equal(p.bw.KEY, K);
});

test('styles.css has html.bw-mode grayscale rule; no position: fixed (AC3)', () => {
  const css = read('styles.css');
  assert.match(css, /html\.bw-mode\s*\{[^}]*filter:\s*grayscale\(1\)/);
  assert.doesNotMatch(css, /position:\s*fixed/);
});

test('greyscale contrast (AC9)', () => {
  const css = read('styles.css');
  const grey = (hex) => {
    const h = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    const y = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    return '#' + y.toString(16).padStart(2, '0').repeat(3);
  };
  const v = (n) => css.match(new RegExp('--' + n + ':\\s*(#[0-9a-fA-F]{6})'))[1];
  const bg = v('bg'), fg = v('fg'), muted = v('muted'), panel = v('panel');
  const c = (a, b) => contrast(grey(a), grey(b));
  assert.ok(c(fg, bg) >= 4.5 && c(fg, panel) >= 4.5);
  assert.ok(c(muted, bg) >= 4.5 && c(muted, panel) >= 4.5);
  const accents = [...css.matchAll(/--accent:\s*(#[0-9a-fA-F]{6})/g)].map((m) => m[1]);
  assert.ok(accents.length >= 9);
  for (const a of accents) assert.ok(c(a, bg) >= 4.5 && c(a, panel) >= 4.5, a);
  assert.ok(c('#6e6e8c', panel) >= 3 && c('#6e6e8c', bg) >= 3, 'border');
});
