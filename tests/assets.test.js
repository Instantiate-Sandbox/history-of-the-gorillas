const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, read, loadDom } = require('./helpers');

test('no external references', () => {
  for (const f of ['index.html', 'styles.css', 'app.js']) {
    const t = read(f).replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '');
    assert.doesNotMatch(t, /(https?:)?\/\/[^\s"')]+/, f);
  }
});

test('no raster files', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    ['node_modules', '.git'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [e.name]);
  assert.deepEqual(walk(ROOT).filter((n) => /\.(png|jpe?g|gif|webp|ico)$/i.test(n)), []);
});

test('svgs are non-trivial and distinct', () => {
  const svgs = [...loadDom().window.document.querySelectorAll('#timeline svg')];
  assert.equal(svgs.length, 8);
  for (const s of svgs) assert.ok(s.querySelectorAll('circle,rect,path,polygon,ellipse,line').length >= 6, s.id);
  assert.equal(new Set(svgs.map((s) => s.innerHTML)).size, 8);
});

test('no <image> tags', () => {
  assert.equal(loadDom().window.document.querySelectorAll('image').length, 0);
});
