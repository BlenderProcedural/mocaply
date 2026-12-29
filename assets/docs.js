/* The user guide: loops that play while they are seen, and the mark in the contents. */
(function () {
  'use strict';
  var media = window.MEDIA || {}, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target; if (!e.isIntersecting) { v.pause(); return; }
      if (!v.src) { v.poster = 'media/' + v.dataset.loop + '.webp'; v.src = 'media/' + v.dataset.loop + '.mp4'; }
      if (quiet) { v.controls = true; return; }
      var p = v.play(); if (p) p.catch(function () {});
    });
  }, { rootMargin: '250px 0px' });
  document.querySelectorAll('video[data-loop]').forEach(function (v) {
    if (!media[v.dataset.loop]) { v.parentNode.classList.add('waiting'); return; }
    v.muted = v.loop = v.playsInline = true; v.preload = 'none'; seen.observe(v);
  });
  var links = [].slice.call(document.querySelectorAll('nav ol a')), marks = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function mark() {
    var at = 0; marks.forEach(function (m, i) { if (m && m.getBoundingClientRect().top < innerHeight * .3) at = i; });
    links.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', mark, { passive: true }); mark();
  if (window.RELEASE) document.querySelectorAll('[data-release]').forEach(function (e) { e.textContent = RELEASE[e.dataset.release] || e.textContent; });
})();
