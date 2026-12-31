const test = require('node:test');
const assert = require('node:assert');
const { read, loadDom } = require('./helpers');

function setup({ reduced = false, io = false } = {}) {
  const dom = loadDom({ runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = (q) => ({ matches: reduced && /reduced-motion/.test(q), addEventListener() {}, removeEventListener() {} });
  if (io) w.IntersectionObserver = class { constructor() { this.n = []; } observe(e) { this.n.push(e); } disconnect() {} unobserve() {} };
  w.eval(read('app.js'));
  return w;
}
const $ = (w, s) => w.document.querySelector(s);

test('without init, all 9 cards are visible and compare is hidden', () => {
  const d = loadDom().window.document;
  assert.ok(!d.documentElement.classList.contains('js'));
  assert.ok($({ document: d }, '#compare').hasAttribute('hidden'));
  assert.equal(d.querySelectorAll('#timeline .card').length, 9);
  assert.ok(![...d.querySelectorAll('.card')].some((c) => c.hasAttribute('hidden')));
});

test('init unhides compare and sets defaults', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  assert.ok(w.document.documentElement.classList.contains('js'));
  assert.ok(!$(w, '#compare').hasAttribute('hidden'));
  assert.equal($(w, '#compare-a').value, 'album-2001');
  assert.equal($(w, '#compare-b').value, 'album-2026');
  assert.equal($(w, '#compare-toggle').getAttribute('aria-pressed'), 'false');
});

test('toggle on shows two panes with years and svgs', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  $(w, '#compare-toggle').click();
  const v = $(w, '#compare-view');
  assert.equal(v.querySelectorAll('svg').length, 2);
  assert.match(v.textContent, /2001/); assert.match(v.textContent, /2026/);
  assert.equal($(w, '#compare-toggle').getAttribute('aria-pressed'), 'true');
  assert.equal($(w, '#compare-toggle').getAttribute('aria-expanded'), 'true');
  assert.ok(w.document.body.classList.contains('is-compare'));
  assert.ok(!v.hasAttribute('hidden'));
});

test('toggle off restores the timeline, repeatedly without leaking', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  const t = $(w, '#compare-toggle');
  for (let i = 0; i < 3; i++) { t.click(); t.click(); }
  assert.equal(t.getAttribute('aria-pressed'), 'false');
  assert.equal(t.getAttribute('aria-expanded'), 'false');
  assert.equal($(w, '#compare-view').children.length, 0);
  assert.ok($(w, '#compare-view').hasAttribute('hidden'));
  assert.ok(!w.document.body.classList.contains('is-compare'));
  assert.equal(w.document.querySelectorAll('#timeline .card').length, 9);
});

test('same album in both selects does not throw', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  $(w, '#compare-a').value = 'album-2005'; $(w, '#compare-b').value = 'album-2005';
  $(w, '#compare-toggle').click();
  assert.equal($(w, '#compare-view').querySelectorAll('svg').length, 2);
});

test('changing a select while active re-renders', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  $(w, '#compare-toggle').click();
  const b = $(w, '#compare-b'); b.value = 'album-2010';
  b.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.match($(w, '#compare-view').textContent, /Plastic Beach/);
  assert.doesNotMatch($(w, '#compare-view').textContent, /Cracker Island/);
});

test('keyboard operable: native button', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  assert.equal($(w, '#compare-toggle').tagName, 'BUTTON');
});

test('init twice does not double bind', () => {
  const w = setup(); w.GorillasApp.init(w.document); w.GorillasApp.init(w.document);
  $(w, '#compare-toggle').click();
  assert.equal($(w, '#compare-toggle').getAttribute('aria-pressed'), 'true');
  assert.equal($(w, '#compare-a').options.length, 9);
});

test('reduced motion: reveal elements get .in immediately', () => {
  const w = setup({ reduced: true, io: true }); w.GorillasApp.init(w.document);
  assert.equal(w.document.querySelectorAll('.reveal:not(.in)').length, 0);
});

test('no IntersectionObserver: reveal elements get .in immediately', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  assert.equal(w.document.querySelectorAll('.reveal:not(.in)').length, 0);
});
