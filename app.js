(function () {
  'use strict';

  function init(doc) {
    var root = doc.documentElement;
    if (root.dataset.gorillasInit) return;
    root.dataset.gorillasInit = '1';
    root.classList.add('js');

    var win = doc.defaultView;
    var cards = Array.prototype.slice.call(doc.querySelectorAll('#timeline .card'));
    var section = doc.getElementById('compare');
    var toggle = doc.getElementById('compare-toggle');
    var selA = doc.getElementById('compare-a');
    var selB = doc.getElementById('compare-b');
    var view = doc.getElementById('compare-view');

    if (section && toggle && selA && selB && view && cards.length) {
      cards.forEach(function (c) {
        [selA, selB].forEach(function (sel) {
          var o = doc.createElement('option');
          o.value = c.id;
          o.textContent = c.querySelector('.year').textContent + ' ' + c.querySelector('.title').textContent;
          sel.appendChild(o);
        });
      });
      selA.value = cards[0].id;
      selB.value = cards[cards.length - 1].id;
      section.hidden = false;

      var active = false;
      var pane = function (id) {
        var card = doc.getElementById(id);
        var el = doc.createElement('article');
        el.className = 'compare-pane';
        el.setAttribute('data-album', id);
        var h = doc.createElement('h3');
        h.textContent = card.querySelector('.year').textContent + ' ' + card.querySelector('.title').textContent;
        var svg = card.querySelector('svg').cloneNode(true);
        var t = svg.querySelector('title');
        svg.removeAttribute('aria-labelledby');
        if (t) { svg.setAttribute('aria-label', t.textContent); t.removeAttribute('id'); }
        var p = doc.createElement('p');
        p.className = 'caption';
        p.textContent = card.querySelector('.caption').textContent;
        el.appendChild(h); el.appendChild(svg); el.appendChild(p);
        return el;
      };
      var render = function () {
        view.textContent = '';
        view.appendChild(pane(selA.value));
        view.appendChild(pane(selB.value));
      };
      var sync = function () {
        toggle.setAttribute('aria-pressed', String(active));
        toggle.setAttribute('aria-expanded', String(active));
        doc.body.classList.toggle('is-compare', active);
        view.hidden = !active;
        if (active) render(); else view.textContent = '';
      };
      toggle.addEventListener('click', function () { active = !active; sync(); });
      [selA, selB].forEach(function (s) {
        s.addEventListener('change', function () { if (active) render(); });
      });
    }

    var gs = doc.getElementById('green-skin');
    var prefs = win.GorillasPrefs;
    if (gs && prefs) {
      gs.checked = prefs.get();
      prefs.apply(doc, gs.checked);
      gs.addEventListener('change', function () { prefs.set(gs.checked); });
    }
    var bwBox = doc.getElementById('bw-mode');
    if (bwBox && prefs && prefs.bw) {
      bwBox.checked = prefs.bw.get();
      prefs.bw.apply(doc, bwBox.checked);
      bwBox.addEventListener('change', function () { prefs.bw.set(bwBox.checked); });
    }

    var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
    var reduced = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (e) { e.classList.add('in'); };
    if (!win.IntersectionObserver || reduced) {
      reveals.forEach(show);
    } else {
      var io = new win.IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.1 });
      reveals.forEach(function (e) { io.observe(e); });
    }
  }

  window.GorillasApp = { init: init };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(document); });
  } else {
    init(document);
  }
})();
