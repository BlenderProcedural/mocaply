/* Loops, films, the strip, the window of the add-on and the line that steps from section to section. */
(function () {
  'use strict';
  var media = window.MEDIA || {}, rel = window.RELEASE || {}, calm = window.CALM, all = function (q, el) { return [].slice.call((el || document).querySelectorAll(q)); };
  var refused = false, go = function (v) { if (!calm.on) { var p = v.play(); if (p) p.catch(function (e) { if (e.name === 'NotAllowedError') refused = true; }); } };
  /* a phone that saves power starts no video by itself, but after a touch it may */
  ['touchend', 'click'].forEach(function (kind) {
    addEventListener(kind, function () {
      if (calm.on) return;
      (window.STAGES || []).forEach(function (s) { if (s.stuck && s.seen) s.play(); });
      if (refused) { refused = false; all('video[data-loop], #screen video').forEach(function (v) { if (v.near && v.paused) go(v); }); }
    }, { passive: true });
  });

  /* ---- what release.js says ---- */
  all('[data-release]').forEach(function (e) { if (rel[e.dataset.release]) e.textContent = rel[e.dataset.release]; });
  all('[data-shop]').forEach(function (e) { if (rel.shop) { e.href = rel.shop; e.hidden = false; } });

  /* ---- the line steps to its place when a section comes into view ---- */
  var steps = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); steps.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -18% 0px' });
  all('.split:not(.led), .bars').forEach(function (e) { steps.observe(e); });

  /* ---- loops: the picture comes when it is near, the film when it is seen ---- */
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.poster = 'media/' + e.target.dataset.loop + '.webp'; near.unobserve(e.target); } });
  }, { rootMargin: '1500px 0px' });
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target; v.near = e.isIntersecting;
      if (!v.near) { v.pause(); return; }
      if (!v.src) { v.src = 'media/' + v.dataset.loop + '.mp4'; }
      go(v);
    });
  }, { rootMargin: '250px 0px' });
  all('video[data-loop]').forEach(function (v) {
    if (!media[v.dataset.loop]) { v.parentNode.classList.add('waiting'); return; }
    v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; near.observe(v); seen.observe(v);
  });

  /* ---- the films: from YouTube as soon as release.js has their numbers, before that from this folder ---- */
  var films = {};
  all('[data-film]').forEach(function (box) {
    var name = box.dataset.film, id = rel[name], el;
    if (id) {
      el = document.createElement('iframe'); el.src = 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&modestbranding=1&enablejsapi=1'; el.loading = 'lazy'; el.referrerPolicy = 'strict-origin-when-cross-origin';  // without a sender YouTube refuses to play
      el.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; el.allowFullscreen = true; el.title = box.dataset.title;
      films[name] = function (s) { [['seekTo', [s, true]], ['playVideo', []]].forEach(function (c) { el.contentWindow.postMessage(JSON.stringify({ event: 'command', func: c[0], args: c[1] }), '*'); }); };
    } else if (media[name]) {
      el = document.createElement('video'); el.controls = true; el.playsInline = true; el.preload = 'none'; el.poster = 'media/' + name + '.webp'; el.src = 'media/' + name + '.mp4'; el.setAttribute('aria-label', box.dataset.title);
      films[name] = function (s) { el.currentTime = s; el.play(); };
    } else { box.classList.add('waiting'); return; }
    box.appendChild(el);
  });
  all('#chapters button').forEach(function (b) {
    b.addEventListener('click', function () {
      all('#chapters button').forEach(function (o) { o.setAttribute('aria-current', o === b); });
      if (films.tutorial) films.tutorial(+b.dataset.at);
    });
  });

  /* ---- the contact strip of the walk: the real one of this take ---- */
  var strip = document.getElementById('strip'), walk = document.getElementById('walk');
  if (strip && walk) (function () {
    var D = {"frames":301,"fps":30,"left":[[17,33],[48,64],[80,94],[110,126],[141,157],[172,186],[203,220],[236,247],[268,283]],"right":[[1,17],[32,48],[64,80],[94,110],[125,141],[157,174],[190,195],[199,205],[218,223],[227,236],[253,268],[282,298]]}, n = D.frames - 1, now = strip.querySelector('.now'), rows = { l: strip.querySelector('.row.l'), r: strip.querySelector('.row.r') }, held = false, wish = null, back;
    [['l', D.left], ['r', D.right]].forEach(function (p) {
      p[1].forEach(function (b) { var i = document.createElement('i'); i.style.left = (b[0] - 1) / n * 100 + '%'; i.style.width = (b[1] - b[0]) / n * 100 + '%'; rows[p[0]].children[1].appendChild(i); });
    });
    var stands = function (l, f) { return l.some(function (b) { return f >= b[0] && f <= b[1]; }); };
    function show(f) {
      now.style.setProperty('--at', (f - 1) / n); rows.l.classList.toggle('on', stands(D.left, f)); rows.r.classList.toggle('on', stands(D.right, f));
      var i = Math.round(f); if (i !== +strip.getAttribute('aria-valuenow')) strip.setAttribute('aria-valuenow', i);
    }
    (function tick() { if (walk.near && !held && walk.readyState > 1) show(1 + Math.min(walk.currentTime * D.fps, n)); requestAnimationFrame(tick); })();
    function seek() { if (wish !== null && !walk.seeking) { walk.currentTime = (wish - 1) / D.fps + .008; wish = null; } }
    walk.addEventListener('seeked', seek);
    function to(f) { held = true; clearTimeout(back); walk.pause(); f = Math.min(Math.max(f, 1), D.frames); show(f); wish = Math.round(f); seek(); }
    function free(ms) { clearTimeout(back); back = setTimeout(function () { held = false; if (walk.near) go(walk); }, ms); }
    var at = function (e) { return 1 + (e.offsetX - now.offsetLeft) / now.offsetWidth * n; }, down = false;
    strip.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || down) to(at(e)); });
    strip.addEventListener('pointerdown', function (e) { down = true; to(at(e)); });
    addEventListener('pointerup', function () { if (down) { down = false; free(1500); } });
    strip.addEventListener('pointerleave', function () { if (!down) free(500); });
    strip.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -15, PageUp: 15 }[e.key];
      if (d) { e.preventDefault(); to(+strip.getAttribute('aria-valuenow') + d); free(4000); }
    });
  })();

  /* ---- the window: one recording after the other ---- */
  var screen = document.getElementById('screen');
  if (screen) (function () {
    var both = all('video', screen), list = all('[data-ui]').filter(function (b) { var ok = !!media[b.dataset.ui]; b.hidden = !ok; return ok; }), says = document.getElementById('says'), on = 0, at = -1, near = false;
    if (!list.length) { screen.classList.add('waiting'); return; }
    function open(i) {
      var v = both[1 - on], o = both[on], b = list[i];
      if (at >= 0) { list[at].removeAttribute('aria-current'); list[at].style.removeProperty('--p'); }
      at = i; b.setAttribute('aria-current', 'true'); says.textContent = b.dataset.says; screen.setAttribute('aria-label', b.textContent);
      v.onloadeddata = function () { v.onloadeddata = null; if (list[at] !== b) return; o.pause(); v.classList.add('show'); o.classList.remove('show'); on = both.indexOf(v); if (near) go(v); };
      v.poster = 'media/' + b.dataset.ui + '.webp'; v.src = 'media/' + b.dataset.ui + '.mp4'; v.load();
    }
    both.forEach(function (v) { v.addEventListener('ended', function () { if (v === both[on]) open((at + 1) % list.length); }); });
    list.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; if (near) { if (at < 0) open(0); else go(both[on]); } else both[on].pause(); }).observe(screen);
    (function tick() { var v = both[on]; if (near && at >= 0 && v.duration) list[at].style.setProperty('--p', Math.min(v.currentTime / v.duration, 1)); requestAnimationFrame(tick); })();
  })();

  /* ---- for everybody who wants it quiet ---- */
  var quiet = document.getElementById('calm');
  if (quiet) {
    var name = function () { quiet.textContent = calm.on ? 'Play all loops' : 'Pause all loops'; };
    name();
    quiet.addEventListener('click', function () {
      calm.on = !calm.on; name();
      all('video[data-loop], #screen video').forEach(function (v) { if (calm.on) v.pause(); else if (v.near) v.play(); });
      (window.STAGES || []).forEach(function (s) { if (!s.film) return; if (calm.on) s.film.pause(); else if (s.seen) s.play(); });
    });
  }
})();
