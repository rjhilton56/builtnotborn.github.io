(function () {
  'use strict';
  const panel = document.querySelector('#reset');
  const days = Array.from(document.querySelectorAll('[data-reset-day]'));
  if (!panel || days.length !== 7) return;
  const key = 'bnb-january-2027-days';
  const find = selector => panel.querySelector(selector);
  let bits = 0;
  try { bits = Number(localStorage.getItem(key)) & 127; } catch (_) {}
  let day = Math.max(0, days.findIndex((_, i) => !(bits & (1 << i))));
  const buttons = days.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.onclick = () => { day = i; render(); };
    find('.week').appendChild(b);
    return b;
  });
  function render() {
    const count = buttons.filter((b,i) => bits & (1 << i)).length;
    buttons.forEach((b,i) => {
      const done = !!(bits & (1 << i));
      b.textContent = done ? '✓' : i+1;
      b.setAttribute('aria-label', 'Day ' + (i+1) + (done ? ', completed' : ', unfinished'));
      b.setAttribute('aria-pressed', String(i === day));
    });
    find('.count').textContent = count + ' of 7 complete';
    find('.question').textContent = days[day].querySelector('strong').textContent;
    find('.task').textContent = days[day].querySelector('span').textContent;
    find('.step').textContent = days[day].querySelector('em').textContent;
    find('.phase').textContent = 'Day ' + (day+1) + ' / ' + days[day].dataset.resetDay;
    find('.finish').textContent = bits & (1 << day) ? 'Undo day ' + (day+1) : 'Complete day ' + (day+1);
    find('#next-reflection').hidden = count === 0;
    find('.congrats').hidden = count !== 7;
  }
  find('.finish').onclick = () => {
    const bit = 1 << day;
    bits ^= bit;
    if ((bits & bit) && window.BNB) {
      window.BNB.track('reset_day_complete', { location: 'day_' + (day + 1) });
      if (bits === 127) window.BNB.track('reset_week_complete', { location: 'reset' });
    }
    if ((bits & bit) && bits !== 127) {
      do { day = (day+1)%7; } while (bits & (1 << day));
    }
    try { localStorage.setItem(key, String(bits)); }
    catch (_) { find('.save').textContent = 'Progress is available until you close or reload this page.'; }
    render();
  };
  find('.share').onclick = async () => {
    const url = document.querySelector('link[rel=canonical]').href + '#reset';
    try { await navigator.clipboard.writeText(url); find('.share').textContent = 'Link copied'; }
    catch (_) { find('.url').textContent = url; }
  };
  render();
  panel.hidden = false;
})();
