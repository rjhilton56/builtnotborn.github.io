/* =====================================================
   BUILT NOT BORN — the three interactive moments
     1. FORGE experience: choose a check-in, read the reflection
     2. Bridge: write by hand, capture the page, explore the reflection
     3. Breathwork: box breathing with start, pause and reset

   Every example below is written in advance. Nothing a visitor
   types is collected, and nothing here calls an AI service.
   The first example is already in the HTML, so the section reads
   in full without this script.
   ===================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = (window.BNB && window.BNB.track) || function () {};

  function timers() {
    var ids = [];
    return {
      at: function (ms, fn) { ids.push(setTimeout(fn, ms)); },
      clear: function () { ids.forEach(clearTimeout); ids = []; }
    };
  }
  /* split text into letters (ink) or words (reflection) that can appear one at a time */
  function letters(el, text) {
    el.textContent = '';
    var frag = document.createDocumentFragment();
    Array.from(text).forEach(function (ch) {
      if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
      var s = document.createElement('span'); s.textContent = ch; frag.appendChild(s);
    });
    el.appendChild(frag);
    return el.querySelectorAll('span');
  }
  function words(el, paragraphs) {
    el.textContent = '';
    paragraphs.forEach(function (para) {
      var p = document.createElement('p');
      para.split(' ').forEach(function (w, i) {
        if (i) p.appendChild(document.createTextNode(' '));
        var s = document.createElement('span'); s.className = 'w'; s.textContent = w; p.appendChild(s);
      });
      el.appendChild(p);
    });
    return el.querySelectorAll('.w');
  }
  function whenSeen(el, fn, threshold) {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: threshold || 0.35 });
    io.observe(el);
  }

  /* =====================================================
     1. THE FORGE EXPERIENCE
     ===================================================== */
  var EXAMPLES = {
    work: {
      label: 'Work pressure',
      entry: "Deadline moved up again. I said yes before I'd thought about it. Worked through lunch, snapped at Sam on the way home.",
      reflection: [
        'You said yes before you had counted the cost. The deadline did not wear you down today. A promise made in four seconds did.',
        'You can carry a heavy week. What you cannot do is carry it on no lunch with nothing left for the people at home.',
        'Next time, buy yourself one sentence: let me check and come back to you. The pressure can wait an hour.'
      ]
    },
    overwhelmed: {
      label: 'Feeling overwhelmed',
      entry: "Too much on. Work, the house move, Dad's appointments. I keep starting things and finishing none of them. Went to bed with my head still going.",
      reflection: [
        'Three heavy things at once: work, the move, your dad. Any one of them would fill a week.',
        'You did not fail to finish. You tried to hold all three in your head at the same time, so none of them got your full attention.',
        'Pick the one that cannot wait until Friday. Give it the first hour tomorrow. The other two will still be there, a little smaller for being written down.'
      ]
    },
    motivation: {
      label: 'Lack of motivation',
      entry: "Nothing wrong exactly. Just flat. Did what I had to at work, skipped the run, sat on my phone all evening. Can't be bothered with any of it.",
      reflection: [
        'A flat day. No crisis, no breakthrough. You still did the work that had to be done.',
        'Notice what went first: the run. The thing that usually gives you energy was the thing you dropped to save it.',
        'You do not need to feel like it. Ten minutes tomorrow. Shoes on before you decide how you feel.'
      ]
    },
    habits: {
      label: 'Inconsistent habits',
      entry: 'Good Monday and Tuesday. Up early, trained, ate well. Then one late night on Wednesday and the whole week fell apart. Same as last week.',
      reflection: [
        'Two strong days, one late night, then nothing. You wrote it yourself: same as last week.',
        'The habits are not the weak point. Monday and Tuesday prove that. The weak point is Thursday morning, when one missed day gets counted as a failed week.',
        'A missed day is one day. Decide tonight what the smallest version of tomorrow looks like. The streak that matters is the one where you come back.'
      ]
    },
    win: {
      label: 'A positive win',
      entry: "Had the conversation with my manager I've been putting off for a month. Asked for the project lead. He said yes. Still buzzing.",
      reflection: [
        'You asked. That is the part to remember, more than the yes.',
        'A month of putting it off, then one honest conversation. The gap between wanting it and saying it out loud was the whole obstacle.',
        'Write down how today feels. There will be another conversation you are avoiding soon enough. This is your proof of what happens when you have it.'
      ]
    },
    direction: {
      label: 'Unsure of direction',
      entry: "Ten years in the same trade. Good at it. Not sure I want another ten. Don't know what else I'd do, which is probably why I keep not thinking about it.",
      reflection: [
        'You are good at something you are no longer sure you want. That is an uncomfortable place to stand. It is also an honest one.',
        'You named the real pattern yourself: not knowing the answer has become a reason to avoid the question.',
        'You do not need the ten-year plan tonight. Name one thing about the work you would keep, then one thing you would not miss. Start there.'
      ]
    }
  };

  document.querySelectorAll('[data-demo]').forEach(function (root) {
    var chips = Array.prototype.slice.call(root.querySelectorAll('.chip'));
    var ink = root.querySelector('[data-demo-ink]');
    var out = root.querySelector('[data-demo-out]');
    var tag = root.querySelector('[data-demo-tag]');
    var stage = root.querySelector('.demo-stage');
    var t = timers();
    var current = (chips[0] && chips[0].getAttribute('data-example')) || 'work';

    function play(id, trigger) {
      var ex = EXAMPLES[id];
      if (!ex) return;
      current = id;
      t.clear();
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-example') === id ? 'true' : 'false'); });
      if (tag) tag.textContent = ex.label;
      var userStarted = trigger !== 'auto';
      if (userStarted) track('forge_demo_started', { example: id, trigger: trigger });

      var ls = letters(ink, ex.entry);
      var ws = words(out, ex.reflection);
      stage.classList.remove('is-thinking');
      if (reduce) {
        ls.forEach(function (s) { s.classList.add('on'); });
        ws.forEach(function (s) { s.classList.add('on'); });
        if (userStarted) track('forge_demo_completed', { example: id });
        return;
      }
      var per = Math.min(22, 2200 / ls.length);
      ls.forEach(function (s, i) { t.at(i * per, function () { s.classList.add('on'); }); });
      var written = ls.length * per + 350;
      t.at(written, function () { stage.classList.add('is-thinking'); });
      var step = Math.min(55, 3000 / ws.length);
      ws.forEach(function (s, i) { t.at(written + 650 + i * step, function () { s.classList.add('on'); }); });
      t.at(written + 650 + ws.length * step + 300, function () {
        stage.classList.remove('is-thinking');
        if (userStarted) track('forge_demo_completed', { example: id });
      });
    }

    chips.forEach(function (c) { c.addEventListener('click', function () { play(c.getAttribute('data-example'), 'chip'); }); });
    var replay = root.querySelector('[data-demo-replay]');
    if (replay) replay.addEventListener('click', function () { play(current, 'replay'); });
    var next = root.querySelector('[data-demo-next]');
    if (next) next.addEventListener('click', function () {
      var ids = chips.map(function (c) { return c.getAttribute('data-example'); });
      play(ids[(ids.indexOf(current) + 1) % ids.length], 'next');
    });
    if (!reduce) whenSeen(stage, function () { play(current, 'auto'); }, 0.4);
  });

  /* =====================================================
     2. THE BRIDGE — the scanning animation
     ===================================================== */
  document.querySelectorAll('[data-bridge]').forEach(function (root) {
    var ink = root.querySelector('[data-bridge-ink]');
    var scan = root.querySelector('[data-bridge-scan]');
    var scanCopy = root.querySelector('[data-bridge-copy]');
    var out = root.querySelector('[data-bridge-out]');
    if (!ink || !scan || !out) return;
    var entry = ink.textContent.trim();
    var reply = Array.prototype.map.call(out.querySelectorAll('p'), function (p) { return p.textContent.trim(); });
    var t = timers();
    var reported = false;

    function run() {
      t.clear();
      scan.classList.remove('is-scanning');
      var ls = letters(ink, entry);
      var ws = words(out, reply);
      if (scanCopy) scanCopy.style.opacity = '0';
      if (reduce) {
        ls.forEach(function (s) { s.classList.add('on'); });
        ws.forEach(function (s) { s.classList.add('on'); });
        if (scanCopy) scanCopy.style.opacity = '';
        return;
      }
      ls.forEach(function (s, i) { t.at(i * 20, function () { s.classList.add('on'); }); });
      var written = ls.length * 20 + 300;
      t.at(written, function () {
        if (scanCopy) { scanCopy.style.transition = 'opacity .4s ease'; scanCopy.style.opacity = ''; }
        void scan.offsetWidth;
        scan.classList.add('is-scanning');
      });
      ws.forEach(function (s, i) { t.at(written + 1750 + i * 60, function () { s.classList.add('on'); }); });
      t.at(written + 1750 + ws.length * 60 + 200, function () {
        if (!reported) { reported = true; track('bridge_demo_completed'); }
      });
    }
    var replay = (root.parentNode || document).querySelector('[data-bridge-replay]');
    if (replay) replay.addEventListener('click', run);
    if (!reduce) whenSeen(root, run, 0.3);
  });

  /* =====================================================
     3. BREATHWORK — box breathing, four counts, three rounds.
     No sound. Start, pause, reset. Under reduced motion the orb
     stays still and the words and count carry the exercise.
     ===================================================== */
  document.querySelectorAll('[data-breath]').forEach(function (root) {
    var core = root.querySelector('[data-breath-core]');
    var phaseEl = root.querySelector('[data-breath-phase]');
    var countEl = root.querySelector('[data-breath-count]');
    var status = root.querySelector('[data-breath-status]');
    var startBtn = root.querySelector('[data-breath-start]');
    var pauseBtn = root.querySelector('[data-breath-pause]');
    var resetBtn = root.querySelector('[data-breath-reset]');
    if (!core || !startBtn) return;

    var PHASES = [['Breathe in', 0.72, 1.06], ['Hold', 1.06, 1.06], ['Breathe out', 1.06, 0.72], ['Hold', 0.72, 0.72]];
    var PHASE_MS = 4000, ROUNDS = 3, TOTAL = PHASE_MS * PHASES.length * ROUNDS;
    var intro = status ? status.textContent : '';
    var elapsed = 0, last = 0, raf = 0, running = false, lastPhase = -1;
    var ease = function (x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

    function paint() {
      var idx = Math.floor(elapsed / PHASE_MS) % PHASES.length;
      var into = (elapsed % PHASE_MS) / PHASE_MS;
      var p = PHASES[idx];
      if (!reduce) core.style.transform = 'scale(' + (p[1] + (p[2] - p[1]) * ease(into)).toFixed(4) + ')';
      countEl.textContent = String(Math.ceil((1 - into) * 4) || 1);
      if (idx !== lastPhase) {
        lastPhase = idx;
        phaseEl.textContent = p[0];
        var round = Math.floor(elapsed / (PHASE_MS * PHASES.length)) + 1;
        if (status) status.textContent = p[0] + '. Round ' + round + ' of ' + ROUNDS + '.';
      }
    }
    function frame(now) {
      if (!running) return;
      elapsed += now - last; last = now;
      if (elapsed >= TOTAL) { finish(); return; }
      paint();
      raf = requestAnimationFrame(frame);
    }
    function show(start, pause, reset) { startBtn.hidden = !start; pauseBtn.hidden = !pause; resetBtn.hidden = !reset; }
    function begin() {
      if (elapsed === 0) track('breathwork_started');
      running = true; last = performance.now(); lastPhase = -1;
      pauseBtn.textContent = 'Pause';
      show(false, true, true);
      raf = requestAnimationFrame(frame);
      pauseBtn.focus();
    }
    function pause() {
      running = false; cancelAnimationFrame(raf);
      pauseBtn.textContent = 'Resume';
      if (status) status.textContent = 'Paused.';
    }
    function reset(message) {
      running = false; cancelAnimationFrame(raf); elapsed = 0; lastPhase = -1;
      core.style.transform = '';
      phaseEl.textContent = 'Ready'; countEl.textContent = '';
      if (status) status.textContent = message || intro;
      startBtn.textContent = message ? 'Start again' : 'Start';
      show(true, false, false);
    }
    function finish() {
      track('breathwork_completed');
      reset('Three rounds done. Notice how you feel.');
      phaseEl.textContent = 'Done';
      startBtn.focus();
    }
    startBtn.addEventListener('click', begin);
    pauseBtn.addEventListener('click', function () { if (running) pause(); else begin(); });
    resetBtn.addEventListener('click', function () { reset(); startBtn.focus(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && running) pause(); });
  });
})();
