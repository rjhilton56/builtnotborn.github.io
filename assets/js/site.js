/* =====================================================
   BUILT NOT BORN — shared site script (every page)
   Everything here is progressive enhancement: each page
   reads and works without it.
   ===================================================== */
(function () {
  'use strict';

  /* =====================================================
     ANALYTICS — off until a provider is named here.
     Cookieless providers only, so no consent banner is needed.
       provider: ''          tracking off (events still fire locally for testing)
       provider: 'plausible' loads Plausible for DOMAIN
       provider: 'umami'     loads Umami using WEBSITE_ID and SRC
     See docs/DELIVERY.md, "Measuring conversion".
     ===================================================== */
  var ANALYTICS = { provider: '', domain: 'builtnotborn.uk', websiteId: '', src: '' };

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  var debug = /[?&]bnb_debug=1/.test(location.search);
  var ALLOWED_PROPS = ['location', 'example', 'trigger', 'form'];
  window.bnbEvents = [];

  function loadAnalytics() {
    if (!ANALYTICS.provider || optedOut) return;
    var s = document.createElement('script');
    s.defer = true;
    if (ANALYTICS.provider === 'plausible') {
      window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
      s.src = ANALYTICS.src || 'https://plausible.io/js/script.js';
      s.setAttribute('data-domain', ANALYTICS.domain);
    } else if (ANALYTICS.provider === 'umami') {
      s.src = ANALYTICS.src;
      s.setAttribute('data-website-id', ANALYTICS.websiteId);
    } else { return; }
    document.head.appendChild(s);
  }

  /* One function for every event. Only short, whitelisted labels are ever sent:
     never anything a visitor typed and never demo or journal text. */
  function track(name, props) {
    var clean = {};
    if (props) ALLOWED_PROPS.forEach(function (k) { if (typeof props[k] === 'string') clean[k] = props[k].slice(0, 40); });
    clean.page = (location.pathname.replace(/^\/|\.html$/g, '') || 'home');
    window.bnbEvents.push({ name: name, props: clean });
    if (debug && window.console) console.info('[bnb event]', name, clean);
    try {
      if (optedOut) return;
      if (ANALYTICS.provider === 'plausible' && window.plausible) window.plausible(name, { props: clean });
      else if (ANALYTICS.provider === 'umami' && window.umami) window.umami.track(name, clean);
    } catch (e) { /* analytics must never break the page */ }
  }
  window.BNB = { track: track, reduceMotion: reduceMotion };
  loadAnalytics();

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-track]');
    if (!a) return;
    var sec = a.closest('section[id], header[id], footer');
    track(a.getAttribute('data-track'), { location: a.getAttribute('data-track-loc') || (sec && sec.id) || 'footer' });
  });
  if (document.body.getAttribute('data-page') === 'business') track('business_page_view');

  /* ============ HEADER: scrolled state, call to action, drop-down menu ============ */
  var header = document.getElementById('site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* on small screens the bar shows the wordmark until the hero has passed, then the call to action */
    var heroEl = document.querySelector('[data-hero]');
    if (heroEl && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { header.classList.toggle('cta-live', !en.isIntersecting); });
      }, { rootMargin: '-45% 0px 0px 0px' }).observe(heroEl);
    } else { header.classList.add('cta-live'); }

    var burger = header.querySelector('.nav-burger');
    var menu = document.getElementById('mobile-menu');
    if (burger && menu) {
      menu.inert = true;
      var setMenu = function (open) {
        header.classList.toggle('menu-open', open);
        document.body.classList.toggle('is-locked', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.inert = !open;
        if (open) { var first = menu.querySelector('a'); if (first) first.focus({ preventScroll: true }); }
      };
      burger.addEventListener('click', function () { setMenu(!header.classList.contains('menu-open')); });
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
      });
      window.matchMedia('(min-width: 1000px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
    }
  }

  /* ============ SETTLE: content rises into place once ============ */
  var reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    doc.classList.add('reveal-all');
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }
  window.__bnbReady = true;

  /* ============ SWITCHER: tabs that swap one real screen or page for another ============ */
  document.querySelectorAll('[data-switcher]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        if (t.classList.contains('chip')) t.setAttribute('aria-pressed', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        select(tabs[(i + d + tabs.length) % tabs.length], true);
      });
    });
    select(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
  });

  /* ============ LIGHTBOX: open a journal page at full size ============ */
  var box = null, lastFocus = null;
  function closeBox() {
    if (!box) return;
    box.remove(); box = null;
    document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-zoom]');
    if (!btn) return;
    lastFocus = btn;
    box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Journal page at full size');
    var hint = document.createElement('p'); hint.className = 'lightbox-hint'; hint.textContent = 'Scroll or pinch to read';
    var close = document.createElement('button'); close.type = 'button'; close.className = 'lightbox-close'; close.setAttribute('aria-label', 'Close'); close.textContent = '×';
    var img = document.createElement('img'); img.src = btn.getAttribute('data-zoom'); img.alt = btn.getAttribute('data-zoom-alt') || '';
    box.appendChild(hint); box.appendChild(close); box.appendChild(img);
    box.addEventListener('click', function (ev) { if (ev.target === box || ev.target === close) closeBox(); });
    document.body.appendChild(box);
    document.body.classList.add('is-locked');
    close.focus();
  });
  document.addEventListener('keydown', function (e) {
    if (!box) return;
    if (e.key === 'Escape') closeBox();
    if (e.key === 'Tab') { e.preventDefault(); box.querySelector('.lightbox-close').focus(); }
  });

  /* =====================================================
     FORMS — Web3Forms. Success is shown only after Web3Forms
     itself confirms it. No health information is ever asked for.
     ===================================================== */
  var ENDPOINT = 'https://api.web3forms.com/submit';
  var CONTACT_EMAIL = 'admin@builtnotborn.uk';

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var kind = form.getAttribute('data-form');
    var status = form.querySelector('.form-status');
    var success = document.getElementById(form.getAttribute('data-success'));
    var button = form.querySelector('button[type="submit"]');
    var started = false;
    form.setAttribute('novalidate', '');

    form.addEventListener('input', function (e) {
      if (!started && kind === 'business') { started = true; track('business_enquiry_started'); }
      var f = e.target;
      if (f.getAttribute && f.getAttribute('aria-invalid') === 'true' && f.checkValidity()) clearError(f);
    });

    function clearError(f) {
      f.removeAttribute('aria-invalid');
      var err = document.getElementById(f.id + '-error');
      if (err) err.remove();
      if (f.dataset.describedby !== undefined) f.setAttribute('aria-describedby', f.dataset.describedby); else f.removeAttribute('aria-describedby');
    }
    function showError(f) {
      var label = (form.querySelector('label[for="' + f.id + '"]') || {}).textContent || 'This field';
      label = label.replace(/\(optional\)/i, '').trim();
      var msg = f.validity.valueMissing ? 'Enter ' + label.charAt(0).toLowerCase() + label.slice(1) + '.'
        : f.type === 'email' ? 'Enter a valid email address, like name@company.co.uk.'
        : f.type === 'number' ? 'Enter a number.' : 'Check this field.';
      if (f.tagName === 'SELECT' && f.validity.valueMissing) msg = 'Choose an option.';
      f.setAttribute('aria-invalid', 'true');
      var err = document.getElementById(f.id + '-error');
      if (!err) { err = document.createElement('p'); err.className = 'field-error'; err.id = f.id + '-error'; f.parentNode.appendChild(err); }
      err.textContent = msg;
      if (f.dataset.describedby === undefined && f.hasAttribute('aria-describedby')) f.dataset.describedby = f.getAttribute('aria-describedby');
      f.setAttribute('aria-describedby', err.id);
    }
    function setStatus(text, isError) {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle('is-error', !!isError);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      /* honeypots: a text field and the Web3Forms botcheck box. People never see them. */
      var tripped = Array.prototype.some.call(form.querySelectorAll('.hp-field'), function (el) { return el.type === 'checkbox' ? el.checked : !!el.value; });
      if (tripped) return;

      var bad = [];
      form.querySelectorAll('input:not(.hp-field):not([type="hidden"]), select, textarea').forEach(function (f) {
        if (f.checkValidity()) clearError(f); else { showError(f); bad.push(f); }
      });
      if (bad.length) {
        setStatus(bad.length === 1 ? 'One field needs attention.' : bad.length + ' fields need attention.', true);
        bad[0].focus();
        return;
      }

      var label = button.textContent;
      button.disabled = true; button.textContent = 'Sending';
      setStatus('');
      fetch(ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (json) { return { ok: res.ok, json: json }; }); })
        .then(function (r) {
          if (!r.ok || r.json.success !== true) throw new Error('not confirmed');
          form.hidden = true;
          if (success) { success.hidden = false; success.setAttribute('tabindex', '-1'); success.focus(); }
          track(kind === 'business' ? 'business_enquiry_submitted' : 'newsletter_signup', { form: kind });
        })
        .catch(function () {
          button.disabled = false; button.textContent = label;
          setStatus('That did not send. Please try again, or email ', true);
          if (status) {
            var a = document.createElement('a'); a.href = 'mailto:' + CONTACT_EMAIL; a.textContent = CONTACT_EMAIL;
            status.appendChild(a); status.appendChild(document.createTextNode('.'));
          }
        });
    });
  });
})();
