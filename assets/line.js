/* The line between a character and the person in the video.
   One film holds both pictures, the person above and the character below. They are drawn at the two sides of a line
   that follows the body by itself, and the pointer, a finger or the arrow keys as soon as somebody wants it. */
(function () {
  'use strict';
  var root = document.documentElement, media = window.MEDIA || {};
  var calm = window.CALM = { on: matchMedia('(prefers-reduced-motion: reduce)').matches };

  function Stage(el) {
    var s = this;
    s.el = el; s.canvas = el.querySelector('canvas'); s.c = s.canvas.getContext('2d', { alpha: false });
    s.img = el.querySelector('img'); s.grip = el.querySelector('.grip'); s.led = el.closest('.split');
    s.swing = +el.dataset.swing || 0; s.x = .5; s.hold = null; s.until = 0; s.last = 0; s.seen = false; s.films = {};
    s.show(root.classList.contains('wide') && media[el.dataset.wide] ? el.dataset.wide : innerWidth * (window.devicePixelRatio || 1) > 640 && media[el.dataset.fine] ? el.dataset.fine : el.dataset.stage);

    el.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || s.down) s.pull(e.offsetX / el.offsetWidth, true); });
    el.addEventListener('pointerdown', function (e) { s.down = true; s.pull(e.offsetX / el.offsetWidth, true); });
    addEventListener('pointerup', function () { if (s.down) { s.down = false; s.until = performance.now() + 1600; } });
    el.addEventListener('pointercancel', function () { s.down = false; s.until = performance.now() + 900; });
    el.addEventListener('pointerleave', function () { if (!s.down) s.until = performance.now() + 900; });
    s.grip.addEventListener('keydown', function (e) {
      var step = { ArrowLeft: -.04, ArrowRight: .04, Home: -1, End: 1 }[e.key];
      if (step) { e.preventDefault(); s.pull(s.x + step, false); s.until = performance.now() + 6000; }
    });
    new IntersectionObserver(function (es) {
      s.seen = es[es.length - 1].isIntersecting;
      if (s.seen) { s.play(); s.last = 0; requestAnimationFrame(s.draw); } else if (s.film) s.film.pause();
    }).observe(el);
    s.draw = s.draw.bind(s);
  }
  Stage.prototype = {
    show: function (name) {
      var s = this, m = media[name];
      s.el.classList.toggle('waiting', !m); s.name = name; s.m = m;
      if (s.film) s.film.pause(); s.stuck = false;
      if (!m) { s.film = null; s.el.classList.remove('on'); s.img.hidden = true; return; }
      s.img.src = 'media/' + name + '.webp'; s.img.hidden = false;
      if (!s.films[name]) {
        var v = s.films[name] = document.createElement('video');
        v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = 'media/' + name + '.mp4';
        /* a device that cannot play the large one gets the small one */
        if (name === s.el.dataset.fine || name === s.el.dataset.wide) v.addEventListener('error', function () { if (s.name === name) s.show(s.el.dataset.stage); });
      }
      s.film = s.films[name]; s.el.classList.remove('on');
      var w = Math.min(m.w, 2560), h = m.h / 2 * w / m.w;
      s.canvas.width = w; s.canvas.height = h;
      s.x = m.at; s.place(); if (s.seen) { s.film.currentTime = 0; s.play(); }
    },
    play: function () {
      var s = this, v = s.film; if (!v || calm.on) return;
      var p = v.play(); if (p) p.then(function () { if (v === s.film) s.stuck = false; }, function (e) { if (v === s.film && e.name === 'NotAllowedError') s.instead(); });
    },
    /* a phone that saves power starts no video by itself, but it does show moving pictures. The first touch brings the video, and with it the line */
    instead: function () {
      if (this.stuck) return;
      this.stuck = true; this.drawn = null; this.el.classList.remove('on'); this.x = this.m.at; this.place();
      var n = this.el.dataset.fine === this.name ? this.el.dataset.stage : this.name;
      if (media[n].moving) this.img.src = 'media/' + n + '_moving.webp';
    },
    pull: function (x, live) { this.hold = Math.min(Math.max(x, 0), 1); this.until = live ? Infinity : this.until; },
    /* where the line goes by itself: to the middle of the body, and now and then far to one side, to show one of the two alone */
    own: function (t, now) {
      var l = this.m.line, k = t / .25, i = Math.min(Math.floor(k), l.length - 1), j = Math.min(i + 1, l.length - 1);
      var mid = l[i] + (l[j] - l[i]) * (k - i), w = Math.sin(now / 1000 * 2 * Math.PI / 11);
      return Math.min(Math.max(mid + this.swing * w * w * w, .05), .95);
    },
    place: function () {
      var p = (this.x * 100).toFixed(3) + '%';
      this.el.style.setProperty('--lead', p); if (this.led) this.led.style.setProperty('--l', this.x.toFixed(5));
      var n = Math.round(this.x * 100); if (n !== this.told) { this.told = n; this.grip.setAttribute('aria-valuenow', n); }
    },
    draw: function (now) {
      var s = this, v = s.film; if (!s.seen) return;
      requestAnimationFrame(s.draw);
      if (!v || v.readyState < 2 || s.stuck) return;
      var dt = Math.min(now - (s.last || now), 100); s.last = now;
      if (s.hold !== null && now > s.until) s.hold = null;
      var own = calm.on && s.hold === null ? s.x : s.own(v.currentTime, now), to = s.hold === null ? own : s.hold;
      s.x += (to - s.x) * (1 - Math.exp(-dt / (s.hold === null ? 320 : 45)));
      var W = s.canvas.width, H = s.canvas.height, w = v.videoWidth, h = v.videoHeight / 2, X = Math.round(s.x * W), k = w / W;
      /* two rows at the seam of the two pictures are left out, so that none of one shows in the other */
      if (X < W) s.c.drawImage(v, X * k, 2, w - X * k, h - 4, X, 0, W - X, H);
      if (X > 0) s.c.drawImage(v, 0, h + 2, X * k, h - 4, 0, 0, X, H);
      s.place(); if (!s.drawn || s.drawn !== s.name) { s.drawn = s.name; s.el.classList.add('on'); }
    }
  };
  window.STAGES = [].map.call(document.querySelectorAll('[data-stage]'), function (el) { return new Stage(el); });

  /* the tabs below the viewer. Videos that are not there yet are left out */
  var tabs = [].slice.call(document.querySelectorAll('[data-to]')), viewer = window.STAGES[1];
  tabs.forEach(function (b) { b.hidden = !media[b.dataset.to]; });
  function choose(b) {
    tabs.forEach(function (o) { o.setAttribute('aria-selected', o === b); o.tabIndex = o === b ? 0 : -1; });
    viewer.show(b.dataset.to);
  }
  var shown = tabs.filter(function (b) { return !b.hidden; });
  if (shown.length) choose(shown[0]);
  tabs.forEach(function (b) {
    b.addEventListener('click', function () { choose(b); });
    b.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
      var n = shown[(shown.indexOf(b) + d + shown.length) % shown.length]; n.focus(); choose(n);
    });
  });
})();
