// The pop-up garden: this month's plant, and the ones from earlier months.
import { S } from './store.js';
import { esc, overlay } from './core.js';
import { todayISO, addDays, showedUp, showedUpThisMonth, fmtDate } from './logic.js';
import * as SC from './score.js';
import { plantSVG, nextMilestone } from './plant.js';

const daysIn = (ym) => showedUpThisMonth(S, `${ym}-31`);
const monthNo = (ym) => Number(ym.slice(5));
const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;

function message(ym, n) {
  const d = todayISO();
  if (ym !== SC.ymOf(d)) return n ? 'Kept in your garden.' : 'A quiet month. The soil rested.';
  const today = showedUp(S, d);
  const nextMonth = `${SC.addMonths(ym, 1)}-01`;
  let left = today ? 0 : 1;               // days in this month still to come
  for (let x = addDays(d, 1); x < nextMonth; x = addDays(x, 1)) left++;
  const now = today ? 'It grew today.' : n ? 'Tick anything today and it grows.' : 'A seed is waiting. Tick anything today and it sprouts.';
  const next = nextMilestone(n);
  if (!n) return now;
  if (next && next[0] <= left) return `${now} ${days(next[0])} more until ${next[1]}.`;
  if (next) return `${now} A new seed arrives on ${fmtDate(nextMonth, { day: 'numeric', month: 'long' })}, and this one stays in your garden.`;
  return `${now} It is in full bloom.`;
}

export function openGarden(ym = SC.ymOf(todayISO())) {
  const now = SC.ymOf(todayISO());
  const n = daysIn(ym);
  const months = [];
  const start = S.meta.startDate ? SC.ymOf(S.meta.startDate) : now;
  for (let m = now; m >= start && months.length < 12; m = SC.addMonths(m, -1)) months.push(m);
  const name = SC.monthLabel(ym, { month: 'long' });
  const shelf = months.length > 1 ? `
    <div class="shelf">${months.map((m) => `
      <button data-act="garden" data-ym="${m}" aria-pressed="${m === ym}" aria-label="${esc(SC.monthLabel(m, { month: 'long', year: 'numeric' }))}, ${days(daysIn(m))}">
        ${plantSVG(daysIn(m), monthNo(m))}<span>${esc(SC.monthLabel(m, { month: 'short' }))}</span>
      </button>`).join('')}</div>` : '';
  // On this computer only: a slider to look at every stage while reviewing.
  const peek = ['localhost', '127.0.0.1'].includes(location.hostname) ? `
    <label class="opt peek">Preview only: slide to see it grow<input type="range" min="0" max="31" value="${n}"></label>` : '';
  overlay(`
    <div class="garden">
      <h2>${esc(name)}’s tulips</h2>
      <div class="scene">${plantSVG(n, monthNo(ym), { scene: true, label: `Your tulips after ${days(n)}` })}</div>
      <p class="pace">${n ? `${days(n)} shown up` : 'Not planted yet'}</p>
      <p class="muted">${esc(message(ym, n))}</p>
      ${peek}
      ${shelf}
      <button class="btn primary big-btn" data-act="closeOverlay">Close</button>
    </div>`);

  document.querySelector('.peek input')?.addEventListener('input', (e) => {
    const v = Number(e.target.value), scene = document.querySelector('.scene');
    scene.classList.add('settled');      // no growing-in while sliding
    scene.innerHTML = plantSVG(v, monthNo(ym), { scene: true });
    document.querySelector('.garden .pace').textContent = `Preview: ${days(v)}`;
  });
}
