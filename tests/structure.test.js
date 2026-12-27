const test = require('node:test');
const assert = require('node:assert');
const { ALBUMS, read, loadDom, lum } = require('./helpers');

const doc = () => loadDom().window.document;

test('title and dark background', () => {
  assert.equal(doc().querySelector('h1').textContent.trim(), 'History of the Gorillas');
  const bg = /--bg:\s*(#[0-9a-f]{6})/i.exec(read('styles.css'));
  assert.ok(bg, '--bg defined');
  assert.ok(lum(bg[1]) < 0.1);
  assert.match(read('styles.css'), /body\s*{[^}]*background:\s*var\(--bg\)/);
});

test('eight cards in chronological order with titles', () => {
  const cards = [...doc().querySelectorAll('#timeline .card')];
  assert.deepEqual(cards.map((c) => [c.id, c.querySelector('.year').textContent.trim(), c.querySelector('.title').textContent.trim()]),
    ALBUMS.map((a) => [a.id, a.year, a.title]));
});

test('card anatomy', () => {
  for (const c of doc().querySelectorAll('#timeline .card')) {
    assert.ok(c.querySelector('.year') && c.querySelector('.title') && c.querySelector('.caption'), c.id);
    const svgs = c.querySelectorAll('svg[role=img]');
    assert.equal(svgs.length, 1, c.id);
    assert.ok(svgs[0].querySelector('title').textContent.trim().length > 0);
  }
});

const captions = () => [...doc().querySelectorAll('.caption')].map((c) => c.textContent.trim());

test('caption length', () => {
  for (const t of captions()) {
    const n = t.split(/[.!?]+\s/).filter(Boolean).length;
    assert.ok(n >= 1 && n <= 2, t);
  }
});

test('captions 2..8 mention change', () => {
  const re = /\b(shift|turn|move|swap|trade|strip|darker|brighter|softer|louder|from|after|replace|bolder|cooler|warmer)/i;
  captions().slice(1).forEach((t) => assert.match(t, re, t));
});

test('no quotes in captions', () => {
  captions().forEach((t) => assert.doesNotMatch(t, /["“”]/));
});

test('nav anchors resolve', () => {
  const d = doc();
  const links = [...d.querySelectorAll('#year-nav a')];
  assert.equal(links.length, 8);
  for (const a of links) assert.ok(d.getElementById(a.getAttribute('href').slice(1)), a.outerHTML);
});

test('csp meta present', () => {
  const m = doc().querySelector('meta[http-equiv="Content-Security-Policy"]');
  assert.equal(m.content, "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
});
