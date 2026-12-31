const test = require('node:test');
const assert = require('node:assert');
const { ALBUMS, read, contrast } = require('./helpers');
const css = read('styles.css');
const flat = css.replace(/\s+/g, ' ');
const hexVar = (n) => new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, 'i').exec(css)[1];

const accents = () => ALBUMS.map((a) => {
  const m = new RegExp(`#${a.id}[^{]*\\{[^}]*--accent:\\s*(#[0-9a-f]{6})`, 'i').exec(css);
  assert.ok(m, `accent for ${a.id}`);
  return m[1].toLowerCase();
});

test('each album sets a distinct --accent', () => {
  assert.equal(new Set(accents()).size, 9);
});

test('accent contrast', () => {
  const bg = hexVar('bg');
  accents().forEach((c) => assert.ok(contrast(c, bg) >= 4.5, c));
  assert.ok(contrast(hexVar('fg'), bg) >= 4.5);
});

test('reduced motion block', () => {
  const m = /@media \(prefers-reduced-motion: reduce\) \{(.*?)\}\s*\}/.exec(flat) || /@media \(prefers-reduced-motion: reduce\) \{(.*)/.exec(flat);
  assert.ok(m);
  assert.match(m[1], /animation: none/);
  assert.match(m[1], /transition: none/);
  assert.match(m[1], /\.reveal[^{]*\{[^}]*opacity: 1[^}]*transform: none/);
});

test('reveal hidden only under html.js', () => {
  assert.doesNotMatch(flat, /(^|[}\s,])\.reveal\s*\{[^}]*opacity: 0/);
  assert.match(flat, /html\.js \.reveal:not\(\.in\)\s*\{[^}]*opacity: 0/);
});

test('mobile safety', () => {
  assert.match(flat, /svg\s*\{[^}]*max-width: 100%[^}]*height: auto/);
  assert.match(flat, /\.card\s*\{[^}]*min-width: 0/);
  assert.match(flat, /overflow-wrap/);
  assert.match(flat, /@media \(min-width: 900px\)/);
});

test('sticky nav', () => {
  assert.match(flat, /#year-nav\s*\{[^}]*position: sticky/);
});

test('compare hook classes', () => {
  assert.match(flat, /body\.is-compare #timeline\s*\{[^}]*display: none/);
  assert.match(flat, /\[hidden\]\s*\{[^}]*display: none/);
});
