/* =====================================================
   BUILT NOT BORN — home page only
   The hero: the BUILT NOT BORN slam, the embers and
   Strike the forge. The closing creed.

   The slam itself is CSS (see "11 Home hero" in site.css) so it
   always finishes and always leaves the page usable. This script
   adds the sparks, the shake and the strike.
   ===================================================== */
(function () {
  'use strict';
  var doc = document.documentElement;
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mark = hero.querySelector('.hero-mark');
  var markWords = mark ? mark.querySelectorAll('span') : [];
  var glow = hero.querySelector('.hero-glow');
  var flash = hero.querySelector('.hero-flash');
  var inner = hero.querySelector('.hero-inner');
  var hint = hero.querySelector('.strike-hint');
  var canvas = hero.querySelector('.hero-embers');

  /* ---------- embers: one quiet field, plus bursts ---------- */
  var field = null;
  if (canvas && !reduce) {
    field = (function () {
      var ctx = canvas.getContext('2d');
      var W = 0, H = 0, parts = [], bursts = [], visible = true, raf = 0;
      function size() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        parts = [];
        var n = Math.min(70, Math.round((W * H) / 30000));
        for (var i = 0; i < n; i++) parts.push({
          x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + 0.4,
          vy: -(Math.random() * 0.22 + 0.06), vx: (Math.random() - 0.5) * 0.14,
          a: Math.random() * 0.4 + 0.12, tw: Math.random() * Math.PI * 2
        });
      }
      function draw() {
        raf = 0;
        if (!visible && !bursts.length) return;
        ctx.clearRect(0, 0, W, H);
        var i, p;
        for (i = 0; i < parts.length; i++) {
          p = parts[i];
          p.y += p.vy; p.x += p.vx; p.tw += 0.02;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
          ctx.fillStyle = 'rgba(201,150,63,' + (p.a * (0.65 + Math.sin(p.tw) * 0.35)).toFixed(3) + ')';
          ctx.fill();
        }
        for (i = bursts.length - 1; i >= 0; i--) {
          p = bursts[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.vx *= 0.985; p.life -= p.decay;
          if (p.life <= 0) { bursts.splice(i, 1); continue; }
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
          ctx.fillStyle = p.hot ? '#FFF3D6' : '#E8A33D';
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        raf = requestAnimationFrame(draw);
      }
      function kick() { if (!raf) raf = requestAnimationFrame(draw); }
      size();
      window.addEventListener('resize', size);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (en) { visible = en.isIntersecting; if (visible) kick(); });
        }, { threshold: 0.02 }).observe(hero);
      }
      document.addEventListener('visibilitychange', function () { visible = !document.hidden; if (visible) kick(); });
      kick();
      return {
        burst: function (x, y, n) {
          for (var i = 0; i < (n || 56); i++) {
            var ang = Math.random() * 6.2832, sp = Math.random() * 5.2 + 1.6;
            bursts.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - Math.random() * 2,
              life: 1, decay: Math.random() * 0.02 + 0.013, r: Math.random() * 1.7 + 0.5, hot: Math.random() > 0.45 });
          }
          kick();
        }
      };
    })();
  }
  function retrigger(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- the slam: sparks and shake on each word, once per session ----------
     The sequence itself is CSS and takes about 1.2 seconds from first paint. This only
     decorates it. If the script arrives late, the decoration is skipped, never the content. */
  if (doc.classList.contains('intro')) {
    try { sessionStorage.setItem('bnbIntro', '1'); } catch (e) { /* private mode: the intro simply plays again */ }
    var paint = performance.getEntriesByType('paint')[0];
    var elapsed = performance.now() - (paint ? paint.startTime : 0);
    var introTimers = [];
    var skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var endIntro = function () {
      introTimers.forEach(clearTimeout);
      doc.classList.remove('intro');
      skipEvents.forEach(function (ev) { window.removeEventListener(ev, endIntro); });
    };
    if (elapsed > 1300) {
      endIntro();
    } else {
      [100, 230, 360].forEach(function (ms, i) {
        if (ms < elapsed) return;
        introTimers.push(setTimeout(function () {
          var w = markWords[i];
          if (w && field) {
            var r = w.getBoundingClientRect(), h = hero.getBoundingClientRect();
            field.burst(r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, 40);
          }
          retrigger(hero, 'shake');
        }, ms - elapsed));
      });
      /* as each piece of the hero finishes arriving, hand it back to its resting style */
      Array.prototype.forEach.call(inner.children, function (el) {
        el.addEventListener('animationend', function () { el.classList.add('shown'); }, { once: true });
      });
      introTimers.push(setTimeout(endIntro, 1500 - elapsed));
      /* any touch, key or scroll ends the intro at once: nothing is ever blocked by it */
      skipEvents.forEach(function (ev) { window.addEventListener(ev, endIntro, { passive: true }); });
    }
  }

  /* ---------- Strike the forge: the whole hero is the anvil ---------- */
  if (!reduce) {
    var lastStrike = 0, downX = 0, downY = 0, moved = false, armed = false;
    var strike = function (x, y) {
      var now = performance.now();
      if (now - lastStrike < 400) return;
      lastStrike = now;
      var h = hero.getBoundingClientRect();
      if (field) field.burst(x - h.left, y - h.top);
      retrigger(mark, 'struck');
      retrigger(glow, 'flare');
      retrigger(flash, 'hit');
      retrigger(inner, 'shudder');
      if (hint) hint.classList.add('gone');
    };
    hero.addEventListener('pointerdown', function (e) {
      armed = !e.target.closest('a, button');
      downX = e.clientX; downY = e.clientY; moved = false;
    });
    hero.addEventListener('pointermove', function (e) {
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 12) moved = true;
    });
    hero.addEventListener('pointerup', function (e) {
      if (armed && !moved) strike(e.clientX, e.clientY);
      armed = false;
    });
  }

  /* ---------- the closing creed: one last strike as it comes into view ---------- */
  var creed = document.querySelector('.creed');
  if (creed && !reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.disconnect();
        creed.classList.add('in');
        setTimeout(function () { creed.classList.add('forged'); }, 1200);
      });
    }, { threshold: 0.6 });
    cio.observe(creed);
  } else if (creed) { creed.classList.add('in', 'forged'); }
})();
