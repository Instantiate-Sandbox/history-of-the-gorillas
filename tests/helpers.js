const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const ROOT = path.join(__dirname, '..');
const ALBUMS = [
  ['2001', 'Gorillaz'], ['2005', 'Demon Days'], ['2010', 'Plastic Beach'], ['2011', 'The Fall'],
  ['2017', 'Humanz'], ['2018', 'The Now Now'], ['2020', 'Song Machine'], ['2023', 'Cracker Island'], ['2026', 'The Mountain'],
].map(([year, title]) => ({ id: `album-${year}`, year, title }));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
function loadDom(opts = {}) { return new JSDOM(read('index.html'), opts); }
function lum(hex) {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
module.exports = { ROOT, ALBUMS, read, loadDom, lum, contrast };
