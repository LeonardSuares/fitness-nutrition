// A small cheer for a tick, and fireworks at three things done and at all six.
import { S, save } from './store.js';
import { toast, emoText } from './core.js';
import { todayISO, coreFor, checklistFor, showedUp } from './logic.js';
import { CHEERS } from '../data/look.js';
import { sparkle, fireworks } from './fx.js';

const FIREWORKS_AT = 3;
let lastLine = '';

const on = () => S.config.appearance?.cheer !== false;

// A walk already counts as the workout, so it is not counted twice.
function thingsDone(d) {
  return coreFor(S, d).filter((i) => i.done).length + checklistFor(S, d).filter((i) => i.done && i.kind !== 'walk').length;
}

// Call before the tap is saved: remembers where the tap was, and whether it is
// the day's first (which is what makes the plant grow).
export function beforeTap(el) {
  const r = (el.querySelector?.('.box') || el).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, first: !showedUp(S, todayISO()) };
}

// Call after it is saved. `fresh` is what commit() returned: a new badge has its
// own message. `quiet` gives sparkles without words.
export function cheer(id, tap, { fresh = [], quiet = false } = {}) {
  if (!on()) return;
  const d = todayISO();
  const n = thingsDone(d);
  const level = coreFor(S, d).every((i) => i.done) ? 2 : n >= FIREWORKS_AT ? 1 : 0;
  const seen = S.meta.cheer?.date === d ? S.meta.cheer.level : 0;
  const grew = tap.first ? `${emoText('showedUp')}Your plant just grew. ` : '';
  if (level > seen) {
    S.meta.cheer = { date: d, level };     // once a day each, even after an untick
    save();
    fireworks(level === 2 ? 9 : 4);
    if (!fresh.length) toast(level === 2 ? `${emoText('fireworks')}All six done. What a day!` : `${emoText('fireworks')}${n} things done today. Look at you go!`);
    return;
  }
  sparkle(tap.x, tap.y);
  if (fresh.length || (quiet && !grew)) return;
  if (quiet) return toast(grew.trim());
  const lines = CHEERS[id] || CHEERS.any;
  const line = lines.filter((l) => l !== lastLine)[Math.floor(Math.random() * (lines.length - (lines.includes(lastLine) ? 1 : 0)))];
  lastLine = line;
  toast(grew ? `${grew}${line}` : `${emoText(id)}${line}`);
}
