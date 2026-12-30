(function () {
  'use strict';
  function store() { try { return window.localStorage; } catch (e) { return null; } }
  function makePref(key, cls) {
    function get() {
      try { var s = store(); return !!s && s.getItem(key) === 'true'; } catch (e) { return false; }
    }
    function apply(doc, on) {
      doc.documentElement.classList.toggle(cls, on === undefined ? get() : !!on);
    }
    function set(on) {
      apply(document, !!on);
      try { var s = store(); if (s) s.setItem(key, on ? 'true' : 'false'); } catch (e) { /* ignore */ }
    }
    return { KEY: key, get: get, set: set, apply: apply };
  }
  var green = makePref('gorillas.greenSkin', 'green-gorillas');
  var bw = makePref('gorillas.blackAndWhite', 'bw-mode');
  window.GorillasPrefs = { KEY: green.KEY, get: green.get, set: green.set, apply: green.apply, bw: bw };
  green.apply(document);
  bw.apply(document);
})();
