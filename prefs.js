(function () {
  'use strict';
  var KEY = 'gorillas.greenSkin';
  function store() { try { return window.localStorage; } catch (e) { return null; } }
  function get() {
    try { var s = store(); return !!s && s.getItem(KEY) === 'true'; } catch (e) { return false; }
  }
  function apply(doc, on) {
    doc.documentElement.classList.toggle('green-gorillas', on === undefined ? get() : !!on);
  }
  function set(on) {
    apply(document, !!on);
    try { var s = store(); if (s) s.setItem(KEY, on ? 'true' : 'false'); } catch (e) { /* ignore */ }
  }
  window.GorillasPrefs = { KEY: KEY, get: get, set: set, apply: apply };
  apply(document);
})();
