import { S, save, exportJSON, importJSON, reloadSeed } from './store.js';
import { esc, render as rerender, commit, toast, deliverFile, themeId, seasonal } from './core.js';
import { DAY_NAMES, todayISO, daysBetween, savingsTarget, SIZES, SIZE_LABEL } from './logic.js';
import { reminderList, buildICS } from './ics.js';
import { THEMES } from '../data/look.js';
import { RSV_NOTICE, SAINTS } from '../data/faith.js';

let page = 'main';        // main | goals | learning | checklist | plan | workouts | workout | reminders | look
let next = null;          // page to land on when the tab is next opened
let listKey = 'home';     // which checklist is being edited
let wid = null;           // which workout is being edited
const skipped = new Set(); // reminders unticked before export

export function enter() { page = next || 'main'; next = null; }
export function openOn(p) { next = p; }

const back = (title, to = 'main') => `
  <header class="head sub"><button class="btn ghost small" data-act="page" data-page="${to}">‹ Back</button><h1>${title}</h1></header>`;

const uid = (p) => `${p}-${Date.now().toString(36)}`;

// ── pages ────────────────────────────────────────────────────────────────────
function main() {
  const c = S.config;
  const days = [1, 2, 3, 4, 5].map((d) =>
    `<button class="chip day" data-act="office" data-d="${d}" aria-pressed="${c.officeDays.includes(d)}">${DAY_NAMES[d].slice(0, 3)}</button>`).join('');
  const last = S.meta.lastExport;
  const ago = last ? daysBetween(last, todayISO()) : null;
  const backup = last == null ? 'No backup yet' : ago === 0 ? 'Last backup: today' : `Last backup: ${ago} ${ago === 1 ? 'day' : 'days'} ago`;
  const nav = (p, label) => `<button class="row nav" data-act="page" data-page="${p}"><span class="row-text"><span class="lbl">${label}</span></span><span class="chev">›</span></button>`;

  return `
    <header class="head"><div><p class="eyebrow">Make it yours</p><h1>Settings</h1></div></header>

    <section class="card list">${nav('look', '🎨 Colours and emojis')}</section>

    <section class="card">
      <h2>Usual office days</h2>
      <p class="muted">Only a starting guess. Switch any day with one tap on Today.</p>
      <div class="chips">${days}</div>
    </section>

    <section class="card fields">
      <h2>Weight</h2>
      <label class="opt">Weigh-in day
        <select data-chg="weighDay">${DAY_NAMES.map((n, i) => `<option value="${i}" ${i === c.weighInDay ? 'selected' : ''}>${n}</option>`).join('')}</select>
      </label>
    </section>

    <section class="card list">
      ${nav('goals', `${esc(c.goals.year)} goals`)}
      ${nav('learning', 'Learning checklist')}
    </section>

    <section class="card list">
      ${nav('checklist', 'Edit extras')}
      ${nav('plan', 'Edit weekly workout plan')}
      ${nav('workouts', 'Edit workouts and exercises')}
      ${nav('reminders', 'Reminders')}
    </section>

    <section class="card">
      <h2>Motivation</h2>
      <label class="switch"><input type="checkbox" data-chg="mot" data-key="quotes" ${c.motivation.quotes ? 'checked' : ''}><span>Encouraging lines</span></label>
      <label class="switch"><input type="checkbox" data-chg="mot" data-key="verses" ${c.motivation.verses ? 'checked' : ''}><span>Scripture verses</span></label>
      <label class="switch"><input type="checkbox" data-chg="mot" data-key="saint" ${c.motivation.saint !== false ? 'checked' : ''}><span>Saint of the month</span></label>
    </section>

    <section class="card">
      <h2>Your data</h2>
      <p class="muted">Everything stays on this phone. ${backup}.</p>
      <div class="btn-row">
        <button class="btn soft" data-act="export">Export</button>
        <label class="btn soft">Import<input type="file" accept="application/json,.json" data-chg="import" hidden></label>
      </div>
      <button class="btn ghost small" data-act="reseed">Reload plan from seed file</button>
    </section>

    <section class="card about">
      <h2>About</h2>
      <p class="muted">${esc(RSV_NOTICE)}</p>
      <p class="muted">Saint quotes are from the sources named with each: Vatican texts and the Catechism of the Catholic Church.</p>
    </section>`;
}

// ── the year's goals ─────────────────────────────────────────────────────────
// Every field writes straight to S.config.goals at `path` (dots, with numbers
// for list positions).
const field = (label, path, value, attrs = '') => `
  <label class="opt">${label}
    <input data-chg="goal" data-path="${path}" value="${esc(value ?? '')}" ${attrs}>
  </label>`;
const NUM = 'type="number" inputmode="decimal" min="0"';
const money = (n) => Number(n || 0).toLocaleString();

function goals() {
  const g = S.config.goals;
  const quarters = (path, list, attrs) => `<div class="pair">${list.map((v, i) =>
    field(`Q${i + 1}`, `${path}.${i}`, v, attrs)).join('')}</div>`;
  const milestones = g.weight.milestones.map((m, i) => `
    <div class="pair">
      ${field(`Milestone ${i + 1}, by`, `weight.milestones.${i}.date`, m.date, 'type="date"')}
      ${field('kg', `weight.milestones.${i}.kg`, m.kg, `${NUM} step="0.5"`)}
    </div>`).join('');

  return `${back(`${esc(g.year)} goals`)}
    <p class="muted pad">Change anything, any time. These stay on this phone.</p>

    <section class="card fields">
      <h2>The year</h2>
      ${field('Word for the year', 'word', g.word)}
      ${field('Year verse', 'verseRef', g.verseRef)}
      <div class="pair">${g.themes.map((t, i) => field(`Q${i + 1} theme`, `themes.${i}`, t)).join('')}</div>
    </section>

    <section class="card fields">
      <h2>Weight</h2>
      <div class="pair">
        ${field('Starting on', 'weight.startDate', g.weight.startDate, 'type="date"')}
        ${field('kg', 'weight.startKg', g.weight.startKg, `${NUM} step="0.5"`)}
      </div>
      ${milestones}
    </section>

    <section class="card fields">
      <h2>Morning workouts a week</h2>
      ${quarters('fitness.perWeek', g.fitness.perWeek, `${NUM} max="7" step="1"`)}
    </section>

    <section class="card fields">
      <h2>Daily rhythm</h2>
      <div class="pair">
        ${field('Wake', 'rhythm.wake', g.rhythm.wake, 'type="time"')}
        ${field('Work', 'rhythm.work', g.rhythm.work, 'type="time"')}
        ${field('Workout from', 'rhythm.workout', g.rhythm.workout, 'type="time"')}
        ${field('to', 'rhythm.workoutEnd', g.rhythm.workoutEnd, 'type="time"')}
        ${field('Prayer from', 'rhythm.prayer', g.rhythm.prayer, 'type="time"')}
        ${field('to', 'rhythm.prayerEnd', g.rhythm.prayerEnd, 'type="time"')}
      </div>
      ${field('Lights out', 'rhythm.lightsOut', g.rhythm.lightsOut, 'type="time"')}
    </section>

    <section class="card fields">
      <h2>Eating</h2>
      <div class="pair">
        ${field('Meals with protein a day', 'eating.meals', g.eating.meals, `${NUM} max="6" step="1"`)}
        ${field('Days a week, at least', 'eating.daysPerWeek', g.eating.daysPerWeek, `${NUM} max="7" step="1"`)}
      </div>
      ${field('Water: glasses a day (250 ml each)', 'water.glasses', g.water.glasses, `${NUM} max="24" step="1"`)}
    </section>

    <section class="card fields">
      <h2>Savings</h2>
      <p class="muted">Year target: <strong id="save-total">${esc(g.finance.currency)}${money(savingsTarget(S))}</strong>, the four quarters added up.</p>
      ${quarters('finance.quarters', g.finance.quarters, `${NUM} step="100"`)}
      <div class="pair">
        ${field('Currency symbol', 'finance.currency', g.finance.currency, 'maxlength="3"')}
        ${field('Review the target on', 'finance.reviewDate', g.finance.reviewDate, 'type="date"')}
      </div>
      <div class="pair">
        ${field('Stretch goal', 'finance.stretch.name', g.finance.stretch.name, 'placeholder="Optional"')}
        ${field('Go or no-go by', 'finance.stretch.decideBy', g.finance.stretch.decideBy, 'type="date"')}
      </div>
      <label class="opt">Decision
        <select data-chg="stretchDecision">${[['', 'Not decided yet'], ['go', 'Go'], ['no', 'Not this year']].map(([v, l]) =>
          `<option value="${v}" ${v === (g.finance.stretch.decision || '') ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </label>
    </section>

    <section class="card fields">
      <h2>Scripture</h2>
      ${field('Reading', 'scripture.title', g.scripture.title)}
      <div class="pair">
        ${field('From', 'scripture.start', g.scripture.start, 'type="date"')}
        ${field('To', 'scripture.end', g.scripture.end, 'type="date"')}
      </div>
    </section>`;
}

const MONTH = (i) => new Date(2027, i, 1).toLocaleDateString(undefined, { month: 'long' });
const WHEN = [
  ['monthly', 'Every month'], ['quarterly', 'Every quarter'],
  ...[1, 2, 3, 4].map((q) => [`q${q}`, `Quarter ${q}`]),
  ...Array.from({ length: 12 }, (_, i) => [`m${i + 1}`, `By the end of ${MONTH(i)}`]),
];

function learning() {
  const items = S.config.goals.learning;
  const rows = items.map((it, i) => `
    <div class="edit-row">
      <div class="edit-inputs col">
        <input data-chg="learn" data-i="${i}" data-f="label" value="${esc(it.label)}" aria-label="Item">
        <select data-chg="learn" data-i="${i}" data-f="when" aria-label="When">${WHEN.map(([v, label]) =>
          `<option value="${v}" ${v === it.when ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select>
      </div>
      <div class="edit-btns">
        <button class="x" data-act="moveLearn" data-i="${i}" data-by="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="x" data-act="moveLearn" data-i="${i}" data-by="1" aria-label="Move down" ${i === items.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="x" data-act="delLearn" data-i="${i}" aria-label="Remove">×</button>
      </div>
    </div>`).join('');
  return `${back('Learning')}
    <p class="muted pad">Each one is a single tick when it is done. “Every month” and “Every quarter” give you a fresh tick each time.</p>
    <section class="card">${rows}<button class="btn soft" data-act="addLearn">Add item</button></section>`;
}

function checklist() {
  const items = S.config.checklists[listKey];
  const tabs = ['home', 'office', 'weekend'].map((k) =>
    `<button data-act="list" data-k="${k}" aria-pressed="${k === listKey}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  const rows = items.map((it, i) => `
    <div class="edit-row">
      <div class="edit-inputs">
        <input class="t" data-chg="item" data-i="${i}" data-f="time" value="${esc(it.time || '')}" aria-label="Time" placeholder="Time">
        <input data-chg="item" data-i="${i}" data-f="label" value="${esc(it.label)}" aria-label="Item">
      </div>
      <div class="edit-btns">
        <button class="x" data-act="move" data-i="${i}" data-by="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="x" data-act="move" data-i="${i}" data-by="1" aria-label="Move down" ${i === items.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="x" data-act="delItem" data-i="${i}" aria-label="Remove">×</button>
      </div>
      ${it.kind ? `<p class="hint tight">${{ walk: 'Also counts as the day’s workout', prep: 'Opens Sunday prep' }[it.kind] || ''}</p>` : ''}
    </div>`).join('');
  return `${back('Extras')}
    <p class="muted pad">The six daily taps are fixed. These optional extras sit under them on Today, folded away, and never count against you.</p>
    <div class="seg wide">${tabs}</div>
    <section class="card">${rows}<button class="btn soft" data-act="addItem">Add item</button></section>`;
}

function plan() {
  const opts = (sel) => `<option value="">Rest</option>` + S.config.workouts.map((w) =>
    `<option value="${esc(w.id)}" ${w.id === sel ? 'selected' : ''}>${esc(w.name)}</option>`).join('');
  const rows = [1, 2, 3, 4, 5, 6, 0].map((d) => `
    <label class="opt">${DAY_NAMES[d]}
      <select data-chg="planDay" data-d="${d}">${opts(S.config.weeklyPlan[d]?.workout)}</select>
    </label>`).join('');
  return `${back('Weekly plan')}
    <p class="muted pad">This is the plan for days you are not at the office. An office day is always a walk, with ${esc(S.config.workouts.find((w) => w.id === S.config.officeBonus)?.name.toLowerCase() || 'any workout')} as an optional bonus.</p>
    <section class="card fields">${rows}</section>`;
}

function workouts() {
  const rows = S.config.workouts.map((w) => `
    <button class="row nav" data-act="editW" data-id="${esc(w.id)}"><span class="row-text"><span class="lbl">${esc(w.name)}</span><span class="cue">${w.exercises.length} ${w.exercises.length === 1 ? 'item' : 'items'}</span></span><span class="chev">›</span></button>`).join('');
  return `${back('Workouts')}
    <section class="card list">${rows}</section>
    <button class="btn soft" data-act="addW">Add workout</button>`;
}

function workout() {
  const w = S.config.workouts.find((x) => x.id === wid);
  if (!w) { page = 'workouts'; return workouts(); }
  const sizes = SIZES.map((s) => `
    <label class="opt">${SIZE_LABEL[s]}
      <input data-chg="wSize" data-s="${s}" value="${esc(w.sizes?.[s] || '')}">
    </label>`).join('');
  const rows = w.exercises.map((x, i) => `
    <div class="edit-row">
      <div class="edit-inputs col">
        <input data-chg="ex" data-i="${i}" data-f="name" value="${esc(x.name)}" aria-label="Exercise">
        <input data-chg="ex" data-i="${i}" data-f="cue" value="${esc(x.cue || '')}" aria-label="Form cue" placeholder="One-line form cue">
      </div>
      <div class="edit-btns">
        <button class="x" data-act="moveEx" data-i="${i}" data-by="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="x" data-act="moveEx" data-i="${i}" data-by="1" aria-label="Move down" ${i === w.exercises.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="x" data-act="delEx" data-i="${i}" aria-label="Remove">×</button>
      </div>
      <label class="switch tight"><input type="checkbox" data-chg="exTrack" data-i="${i}" ${x.track === 'weight' ? 'checked' : ''}><span>Optional weight box</span></label>
    </div>`).join('');
  return `${back('Edit workout', 'workouts')}
    <section class="card fields">
      <label class="opt">Name<input data-chg="wField" data-f="name" value="${esc(w.name)}"></label>
      <label class="opt">Note<input data-chg="wField" data-f="note" value="${esc(w.note || '')}"></label>
      <label class="switch"><input type="checkbox" data-chg="wRounds" ${w.rounds ? 'checked' : ''}><span>Show a round counter</span></label>
    </section>
    <section class="card fields"><h2>Sizes</h2>${sizes}</section>
    <section class="card"><h2>Exercises</h2>${rows}<button class="btn soft" data-act="addEx">Add exercise</button></section>
    ${['walk'].includes(w.id) ? '' : '<button class="btn ghost small" data-act="delW">Remove this workout</button>'}`;
}

function look() {
  const now = themeId();
  const tiles = THEMES.map((t) => `
    <button class="theme" data-act="theme" data-theme="${t.id}" aria-pressed="${t.id === now}">
      <span class="mini" aria-hidden="true"><i></i><b></b></span><span class="name">${esc(t.name)}</span>
    </button>`).join('');
  return `${back('Colours and emojis')}
    <section class="card"><h2>Theme</h2><div class="themes">${tiles}</div></section>
    <section class="card">
      <label class="switch"><input type="checkbox" data-chg="season" ${seasonal() ? 'checked' : ''}><span>Let the Church season choose the button colour</span></label>
      <label class="switch"><input type="checkbox" data-chg="emoji" ${S.config.appearance.emoji !== false ? 'checked' : ''}><span>Show emojis</span></label>
      <label class="switch"><input type="checkbox" data-chg="cheer" ${S.config.appearance.cheer !== false ? 'checked' : ''}><span>Cheers and fireworks when I tick things</span></label>
    </section>
    <p class="muted pad">Themes follow your phone’s light or dark mode. Midnight is always dark.</p>`;
}

function reminders() {
  const list = reminderList(S);
  const rows = list.map((r) => `
    <label class="switch remind"><input type="checkbox" data-chg="remind" data-id="${esc(r.id)}" ${skipped.has(r.id) ? '' : 'checked'}>
      <span><strong>${esc(r.title)}</strong><br><span class="muted">${esc(r.when)}</span></span></label>`).join('');
  return `${back('Reminders')}
    <section class="card">
      <h2>Easiest: one daily check-in</h2>
      <p>Say this to Siri:</p>
      <p><strong>“Remind me to check in on Steady every day at 8:30 p.m.”</strong></p>
      <p class="muted">When it pops up, open Steady from its home screen icon and tick off your day. To change it later, open the Reminders app.</p>
    </section>
    <p class="muted pad">Want more? These can go into your iPhone Calendar as repeating events with alerts. Some iPhones will not open the calendar file, so the check-in above is the dependable choice.</p>
    <section class="card">${rows}</section>
    <button class="btn primary big-btn" data-act="ics">Add reminders to my calendar</button>
    <section class="card">
      <h2>How it works</h2>
      <ol class="steps">
        <li>Tap the button, then choose <strong>Calendar</strong> in the share sheet, if it is there.</li>
        <li>Add the events and pick a calendar.</li>
        <li>To change or stop one later, edit it in the Calendar app and choose “All Future Events”.</li>
      </ol>
      <h2>If the button does not work</h2>
      <p class="muted">Tell Siri each one you want, in the same way: “Remind me to”, then what, which days and what time.</p>
    </section>`;
}

export function render() {
  return { main, goals, learning, checklist, plan, workouts, workout, reminders, look }[page]();
}

// ── actions ──────────────────────────────────────────────────────────────────
const W = () => S.config.workouts.find((x) => x.id === wid);
const swap = (arr, i, by) => { const j = i + by; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };
const redo = () => { save(); rerender(); };

export const actions = {
  theme(el) { S.config.appearance.theme = el.dataset.theme; redo(); },
  page(el) { page = el.dataset.page; rerender(); window.scrollTo(0, 0); },
  office(el) {
    const d = Number(el.dataset.d), a = S.config.officeDays;
    S.config.officeDays = a.includes(d) ? a.filter((x) => x !== d) : [...a, d].sort();
    redo();
  },
  list(el) { listKey = el.dataset.k; rerender(); },
  move(el) { swap(S.config.checklists[listKey], Number(el.dataset.i), Number(el.dataset.by)); redo(); },
  delItem(el) {
    const items = S.config.checklists[listKey];
    if (confirm(`Remove “${items[el.dataset.i].label}”?`)) { items.splice(el.dataset.i, 1); redo(); }
  },
  addItem() { S.config.checklists[listKey].push({ id: uid('item'), time: '', label: 'New item' }); redo(); },
  moveLearn(el) { swap(S.config.goals.learning, Number(el.dataset.i), Number(el.dataset.by)); redo(); },
  delLearn(el) {
    const items = S.config.goals.learning;
    if (confirm(`Remove “${items[el.dataset.i].label}”?`)) { items.splice(el.dataset.i, 1); redo(); }
  },
  addLearn() { S.config.goals.learning.push({ id: uid('learn'), label: 'New item', when: 'q1' }); redo(); },
  editW(el) { wid = el.dataset.id; page = 'workout'; rerender(); window.scrollTo(0, 0); },
  addW() {
    const w = { id: uid('w'), name: 'New workout', kind: 'strength', note: '', sizes: { quick: '5–10 minutes', standard: '15–20 minutes', full: '30+ minutes' }, exercises: [] };
    S.config.workouts.push(w); wid = w.id; page = 'workout'; redo();
  },
  delW() {
    const w = W();
    if (!confirm(`Remove “${w.name}”? Past sessions stay in your history.`)) return;
    S.config.workouts = S.config.workouts.filter((x) => x.id !== wid);
    S.config.weeklyPlan.forEach((p) => { if (p.workout === wid) { p.workout = null; p.rest = true; } });
    page = 'workouts'; redo();
  },
  addEx() { W().exercises.push({ id: uid('ex'), name: 'New exercise', cue: '' }); redo(); },
  delEx(el) { W().exercises.splice(el.dataset.i, 1); redo(); },
  moveEx(el) { swap(W().exercises, Number(el.dataset.i), Number(el.dataset.by)); redo(); },
  async ics() {
    const list = reminderList(S).filter((r) => !skipped.has(r.id));
    if (!list.length) return toast('Pick at least one reminder');
    const how = await deliverFile('steady-reminders.ics', 'text/calendar', buildICS(list));
    if (how === 'downloaded') toast('Calendar file saved. Open it to add the events.');
  },
  async export() {
    const how = await deliverFile(`steady-backup-${todayISO()}.json`, 'application/json', exportJSON());
    if (how !== 'cancelled') { S.meta.lastExport = todayISO(); redo(); }
  },
  reseed() {
    if (confirm('Replace your settings (checklists, plan, workouts) with the seed file? Your goals, logged days, workouts and weigh-ins are kept.')) {
      reloadSeed(); rerender(); toast('Plan reloaded');
    }
  },
};

export const changes = {
  weighDay(el) { S.config.weighInDay = Number(el.value); save(); },
  goal(el) {
    const keys = el.dataset.path.split('.');
    const last = keys.pop();
    const obj = keys.reduce((o, k) => o[k], S.config.goals);
    if (el.type === 'number') {
      const v = parseFloat(el.value);
      if (!(v >= 0)) { el.value = obj[last]; return; }
      obj[last] = v;
    } else if (el.type === 'date' || el.type === 'time') {
      if (!el.value) { el.value = obj[last]; return; }   // a cleared date keeps the old one
      obj[last] = el.value;
    } else obj[last] = el.value.trim();
    save();
    const g = S.config.goals;
    document.getElementById('save-total').textContent = `${g.finance.currency}${money(savingsTarget(S))}`;
  },
  stretchDecision(el) { S.config.goals.finance.stretch.decision = el.value; save(); },
  learn(el) { S.config.goals.learning[el.dataset.i][el.dataset.f] = el.value.trim(); save(); },
  mot(el) { S.config.motivation[el.dataset.key] = el.checked; save(); },
  season(el) {
    if (themeId() === 'classic') S.config.motivation.season = el.checked; else S.config.appearance.season = el.checked;
    redo();
  },
  cheer(el) { S.config.appearance.cheer = el.checked; save(); },
  emoji(el) { S.config.appearance.emoji = el.checked; redo(); },
  item(el) { S.config.checklists[listKey][el.dataset.i][el.dataset.f] = el.value.trim(); save(); },
  planDay(el) {
    S.config.weeklyPlan[el.dataset.d] = el.value ? { workout: el.value } : { workout: null, rest: true };
    save();
  },
  wField(el) { W()[el.dataset.f] = el.value.trim(); save(); },
  wRounds(el) { W().rounds = el.checked; save(); },
  wSize(el) { (W().sizes ||= {})[el.dataset.s] = el.value.trim(); save(); },
  ex(el) { W().exercises[el.dataset.i][el.dataset.f] = el.value.trim(); save(); },
  exTrack(el) { const x = W().exercises[el.dataset.i]; if (el.checked) x.track = 'weight'; else delete x.track; save(); },
  remind(el) { if (el.checked) skipped.delete(el.dataset.id); else skipped.add(el.dataset.id); },
  async import(el) {
    const file = el.files[0];
    if (!file) return;
    if (!confirm('Replace everything on this phone with the data in this file?')) { el.value = ''; return; }
    const err = importJSON(await file.text());
    if (err) return toast(err);
    commit({ quiet: true });
    toast('Data imported');
  },
};
