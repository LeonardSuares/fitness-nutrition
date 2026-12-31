// Sparkles and fireworks on a see-through canvas over the app. Taps pass
// straight through it. Nothing is drawn when the phone asks for less motion.
const COLOURS = ['#ffcf33', '#ff5d73', '#3ec5ff', '#7ee06a', '#c58bff', '#ff9a3d'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let canvas = null, ctx = null, bits = [], rockets = [], dim = 0, dimTo = 0, last = 0;

function open() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.className = 'fx';
  canvas.setAttribute('aria-hidden', 'true');
  const k = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * k; canvas.height = innerHeight * k;
  ctx = canvas.getContext('2d');
  ctx.scale(k, k);
  document.body.append(canvas);
  last = performance.now();
  requestAnimationFrame(frame);
}

function close() { canvas.remove(); canvas = ctx = null; bits = []; rockets = []; dim = dimTo = 0; }

function burst(x, y, count, speed, life, size) {
  const colours = [pick(COLOURS), pick(COLOURS)];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.3, v = speed * (0.45 + Math.random() * 0.55);
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: life * (0.7 + Math.random() * 0.3), size, colour: pick(colours) });
  }
}

function frame(now) {
  if (!canvas) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (!rockets.length) dimTo = 0;
  dim += (dimTo - dim) * Math.min(1, dt * 4);
  if (dim > 0.01) { ctx.globalAlpha = dim; ctx.fillStyle = '#0a1030'; ctx.fillRect(0, 0, innerWidth, innerHeight); }

  for (const r of rockets) {
    r.wait -= dt;
    if (r.wait > 0) continue;
    r.y -= r.speed * dt;
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + 16); ctx.stroke();
    if (r.y <= r.top) { r.done = true; burst(r.x, r.y, 60, 300, 1.7, 3.5); burst(r.x, r.y, 26, 150, 1.3, 3); }
  }
  rockets = rockets.filter((r) => !r.done);

  const drag = Math.pow(0.22, dt);
  for (const b of bits) {
    b.age += dt;
    b.vx *= drag; b.vy = b.vy * drag + 110 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    ctx.globalAlpha = Math.max(0, 1 - b.age / b.life);
    ctx.strokeStyle = b.colour; ctx.lineWidth = b.size; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.09, b.y - b.vy * 0.09); ctx.stroke();
  }
  bits = bits.filter((b) => b.age < b.life);
  if (bits.length || rockets.length || dim > 0.02) requestAnimationFrame(frame); else close();
}

export function sparkle(x, y) {
  if (calm()) return;
  open();
  burst(x, y, 16, 170, 0.7, 3);
}

export function fireworks(count) {
  if (calm()) return;
  open();
  dimTo = 0.6;
  for (let i = 0; i < count; i++) {
    rockets.push({ x: innerWidth * (0.15 + Math.random() * 0.7), y: innerHeight, top: innerHeight * (0.12 + Math.random() * 0.33),
      speed: innerHeight * 1.05, wait: i * 0.32 });
  }
}
