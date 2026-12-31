const test = require('node:test');
const assert = require('node:assert');
const { read, loadDom, ALBUMS, contrast } = require('./helpers');

function setup({ reduced = false, io = false } = {}) {
  const dom = loadDom({ runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = (q) => ({ matches: reduced && /reduced-motion/.test(q), addEventListener() {}, removeEventListener() {} });
  if (io) w.IntersectionObserver = class { constructor() { this.n = []; } observe(e) { this.n.push(e); } disconnect() {} unobserve() {} };
  w.eval(read('app.js'));
  return w;
}
const $ = (w, s) => w.document.querySelector(s);

test('without init, all 8 cards are visible and compare is hidden', () => {
  const d = loadDom().window.document;
  assert.ok(!d.documentElement.classList.contains('js'));
  assert.ok($({ document: d }, '#compare').hasAttribute('hidden'));
  assert.equal(d.querySelectorAll('#timeline .card').length, 8);
  assert.ok(![...d.querySelectorAll('.card')].some((c) => c.hasAttribute('hidden')));
});

test('init unhides compare and sets defaults', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  assert.ok(w.document.documentElement.classList.contains('js'));
  assert.ok(!$(w, '#compare').hasAttribute('hidden'));
  assert.equal($(w, '#compare-a').value, 'album-2001');
  assert.equal($(w, '#compare-b').value, 'album-2023');
  assert.equal($(w, '#compare-toggle').getAttribute('aria-pressed'), 'false');
});

test('toggle on shows two panes with years and svgs', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  $(w, '#compare-toggle').click();
  const v = $(w, '#compare-view');
  assert.equal(v.querySelectorAll('svg').length, 2);
  assert.match(v.textContent, /2001/); assert.match(v.textContent, /2023/);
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
  assert.equal(w.document.querySelectorAll('#timeline .card').length, 8);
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
  assert.equal($(w, '#compare-a').options.length, 8);
});

test('reduced motion: reveal elements get .in immediately', () => {
  const w = setup({ reduced: true, io: true }); w.GorillasApp.init(w.document);
  assert.equal(w.document.querySelectorAll('.reveal:not(.in)').length, 0);
});

test('no IntersectionObserver: reveal elements get .in immediately', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  assert.equal(w.document.querySelectorAll('.reveal:not(.in)').length, 0);
});

// --- Issue 13: The Fall is a Plastic Beach tour recording ---
const NOTE = 'Recorded on the road during the Plastic Beach tour, not a separate album phase.';
const doc13 = () => loadDom().window.document;

test('The Fall is nested under Plastic Beach', () => {
  const d = doc13();
  const li10 = d.querySelector('#album-2010').closest('li');
  const li11 = d.querySelector('#album-2011').closest('li');
  assert.ok(li10.contains(li11) && li10 !== li11);
  assert.equal(d.querySelectorAll('#timeline > li').length, 7);
  const ol = d.querySelector('#album-2011').closest('ol.sub-timeline');
  assert.ok(ol);
  assert.equal(ol.getAttribute('aria-label'), 'Recorded during the Plastic Beach tour');
  assert.equal(ol.parentElement, li10);
});

test('card order unchanged', () => {
  const ids = [...doc13().querySelectorAll('#timeline .card')].map((c) => c.id);
  assert.deepEqual(ids, ALBUMS.map((a) => a.id));
});

test('The Fall keeps year, title, svg', () => {
  const c = doc13().querySelector('#album-2011');
  assert.equal(c.querySelector('.year').textContent, '2011');
  assert.equal(c.querySelector('.title').textContent, 'The Fall');
  const svg = c.querySelector('svg');
  assert.equal(svg.getAttribute('role'), 'img');
  const t = c.querySelector('#' + svg.getAttribute('aria-labelledby'));
  assert.equal(t.textContent, 'Illustration for The Fall');
});

test('The Fall shows badge and note', () => {
  const c = doc13().querySelector('#album-2011');
  assert.equal(c.querySelector('.badge').textContent, 'Tour recording');
  assert.ok(!c.querySelector('.title .badge'));
  assert.equal(c.querySelector('.relation').textContent, NOTE);
});

test('only The Fall is a tour recording', () => {
  const d = doc13();
  assert.equal(d.querySelectorAll('.tour-recording').length, 1);
  assert.equal(d.querySelectorAll('.badge').length, 1);
  assert.ok(d.querySelector('#album-2011').classList.contains('tour-recording'));
});

test('compare includes 2011 The Fall', () => {
  const w = setup(); w.GorillasApp.init(w.document);
  const labels = [...w.document.querySelectorAll('#compare-a option')].map((o) => o.textContent);
  assert.equal(labels.length, 8);
  assert.ok(labels.includes('2011 The Fall'));
  assert.equal(w.document.querySelectorAll('#compare-b option').length, 8);
  $(w, '#compare-a').value = 'album-2011';
  $(w, '#compare-toggle').click();
  const pane = $(w, '.compare-pane');
  assert.ok(pane.textContent.includes('2011'));
  assert.ok(pane.querySelector('svg'));
  assert.equal(pane.querySelector('.caption').textContent, $(w, '#album-2011 .caption').textContent);
});

test('badge contrast and indentation', () => {
  const css = read('styles.css');
  const rule = css.match(/\.badge\s*\{([^}]*)\}/)[1];
  const bg = rule.match(/background:\s*(#[0-9a-fA-F]{6})/)[1];
  const fg = rule.match(/(?:^|[;\s])color:\s*(#[0-9a-fA-F]{6})/)[1];
  assert.ok(contrast(fg, bg) >= 4.5);
  const sub = css.match(/\.sub-timeline\s*\{([^}]*)\}/)[1];
  assert.match(sub, /margin-left|padding-left/);
});
