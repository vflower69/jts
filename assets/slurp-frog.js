if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(() => {
'use strict';

/* ================= utils ================= */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const easeOutBack = (t) => { const c = 1.70158; const x = t - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
const roundRect = (c, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};

/* ================= canvas ================= */
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const COARSE = window.matchMedia && matchMedia('(pointer:coarse)').matches;
let W = 0, H = 0, DPR = 1, S = 1;        // S = global scene scale
let waterTop = 0, waterH = 0;
let FX = 0, FY = 0, FS = 1;              // frog center + frog scale

function layout() {
  FX = W / 2;
  waterH = clamp(H * 0.14, 58, 120);
  waterTop = H - waterH;
  FS = clamp(Math.min(W, H) / 560, 0.52, 1.3);
  FY = H - waterH * 0.38 - 88 * FS * 0.92;
}

function resize() {
  const vv = window.visualViewport;
  W = Math.round(vv ? vv.width : window.innerWidth);
  H = Math.round(vv ? vv.height : window.innerHeight);
  DPR = clamp(window.devicePixelRatio || 1, 1, 2);
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  S = clamp(Math.min(W, H) / 560, 0.55, 1.3);
  layout();
  if (typeof initScene === 'function') initScene();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

/* ================= audio engine ================= */
const AudioFX = {
  ctx: null, master: null, muted: false,
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 25; comp.ratio.value = 8;
      this.master.connect(comp); comp.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); },
  tone(o) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, when = c.currentTime + (o.when || 0);
    const osc = c.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(1, o.f0), when);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), when + o.t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.g), when + (o.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, when + o.t);
    let node = osc;
    if (o.filter) {
      const f = c.createBiquadFilter();
      f.type = o.filter.type; f.frequency.value = o.filter.f; f.Q.value = o.filter.q || 1;
      node.connect(f); node = f;
    }
    node.connect(g); g.connect(this.master);
    if (o.lfo) {
      const l = c.createOscillator(); l.frequency.value = o.lfo.f;
      const lg = c.createGain(); lg.gain.value = o.lfo.depth;
      l.connect(lg); lg.connect(osc.frequency);
      l.start(when); l.stop(when + o.t + 0.05);
    }
    osc.start(when); osc.stop(when + o.t + 0.06);
  },
  noise(o) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, when = c.currentTime + (o.when || 0);
    const len = Math.max(1, Math.floor(c.sampleRate * o.t));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = o.ftype || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(Math.max(1, o.f0 || 1000), when);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), when + o.t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.g), when + (o.a || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, when + o.t);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(when); src.stop(when + o.t + 0.06);
  },
  shoot()  { this.tone({ type:'triangle', f0:170, f1:520, t:0.13, g:0.22 }); this.noise({ t:0.08, g:0.05, f0:1800, f1:600 }); },
  whiff()  { this.noise({ t:0.1, g:0.07, f0:900, f1:300 }); },
  slurp()  { this.tone({ type:'sawtooth', f0:520, f1:160, t:0.16, g:0.13, filter:{ type:'lowpass', f:900 } }); },
  chomp()  {
    this.noise({ t:0.05, g:0.3, f0:700, q:0.8 });
    this.tone({ type:'sine', f0:150, f1:70, t:0.12, g:0.35 });
    this.noise({ t:0.05, g:0.2, f0:500, when:0.09 });
    this.tone({ type:'sine', f0:230, f1:90, t:0.14, g:0.22, when:0.14 });
  },
  gold()   { [880, 1175, 1568, 2093].forEach((f, i) => this.tone({ type:'sine', f0:f, t:0.09, g:0.15, when:i*0.055 })); },
  fireSnd(){ this.noise({ t:0.5, g:0.22, ftype:'lowpass', f0:400, f1:1400 }); this.tone({ type:'sawtooth', f0:90, f1:150, t:0.5, g:0.16, filter:{ type:'lowpass', f:520 } }); },
  crackle(){ this.noise({ t:0.12, g:0.06, f0:2200, f1:800 }); },
  sting()  {
    this.tone({ type:'sawtooth', f0:340, f1:290, t:0.28, g:0.2, filter:{ type:'bandpass', f:800, q:2 }, lfo:{ f:28, depth:60 } });
    this.tone({ type:'sine', f0:500, f1:210, t:0.3, g:0.25, when:0.16 });
  },
  bleh()   { this.tone({ type:'sawtooth', f0:240, f1:110, t:0.5, g:0.2, filter:{ type:'lowpass', f:700 }, lfo:{ f:7, depth:30 } }); },
  plop()   { this.tone({ type:'sine', f0:300, f1:110, t:0.15, g:0.12 }); },
  tick()   { this.tone({ type:'square', f0:1050, t:0.04, g:0.08 }); },
  pop()    { this.tone({ type:'sine', f0:420, f1:820, t:0.09, g:0.25 }); },
  deny()   { this.tone({ type:'sine', f0:180, f1:140, t:0.12, g:0.18 }); },
  burp()   {
    this.tone({ type:'sawtooth', f0:120, f1:62, t:0.85, g:0.4, filter:{ type:'lowpass', f:520, q:2 }, lfo:{ f:24, depth:34 } });
    this.noise({ t:0.7, g:0.1, f0:220, q:1.5 });
    this.tone({ type:'sawtooth', f0:150, f1:80, t:0.5, g:0.25, when:0.38, filter:{ type:'lowpass', f:400 }, lfo:{ f:20, depth:26 } });
  },
  fanfare(){ [523, 659, 784, 1047].forEach((f, i) => this.tone({ type:'triangle', f0:f, t:0.18, g:0.16, when:i*0.11 })); },
};

/* ================= game state ================= */
const ROUND = 45, COMBO_WINDOW = 1.6, FIRE_DUR = 4.5, STUN_T = 1.2;
const TYPES = {
  fly:   { pts: 10,  r: 16, w: 58 },
  gold:  { pts: 50,  r: 18, w: 9  },
  chili: { pts: 15,  r: 20, w: 9  },
  sock:  { pts: -30, r: 19, w: 14 },
  bee:   { pts: -10, r: 16, w: 10 },
};
const YUM_WORDS = ['NOM!', 'YUM!', 'SLURP!', 'GULP!', 'TASTY!', 'MORE!'];
const CONF_COLORS = ['#e2531f', '#ffd34d', '#58c530', '#7ec8e3', '#ff7bac', '#b28dff', '#ff8a3d'];

let state = 'menu';           // menu | playing | burping | results
let score = 0, best = 0;
let gameT = 0, animT = 0;
let combo = 0, lastEatT = -99, bestCombo = 0, comboFlash = 0;
let fireUntil = -1, stunUntil = -1, disgustT = 0, dizzyT = 0, happyT = 0, chewT = 0;
let shake = 0, scoreBump = 0, lastTickSec = -1;
let bugsEaten = 0, fireCount = 0;
let spawnT = 0.6, confettiT = 0, crackleT = 0;
let burpT = -1, burpDone = false, resultsAt = 0;
let lookX = 0, lookY = 0, lastPointerT = -99, blinkT = 0, nextBlink = 2;
let bugTarget = null;         // eyes lock onto nearest bug

try { best = parseInt(localStorage.getItem('slurp.best') || '0', 10) || 0; } catch (e) { best = 0; }
try { AudioFX.muted = localStorage.getItem('slurp.muted') === '1'; } catch (e) {}

const bugs = [], particles = [], popups = [], confetti = [], ripples = [], ambient = [];
const tongue = { state: 'idle', x: 0, y: 0, tx: 0, ty: 0, bug: null, delay: 0, pending: null };

const mouthPos = () => ({ x: FX, y: FY - 8 * FS });
const fireOn = () => state === 'playing' && gameT < fireUntil;
const stunned = () => state === 'playing' && gameT < stunUntil;

function initScene() {
  ambient.length = 0;
  for (let i = 0; i < 3; i++) {
    ambient.push({
      type: 'fly', alpha: 1, rot: 0,
      cx: FX + (i - 1) * 150 * S + rand(-40, 40) * S,
      cy: Math.min(waterTop - 130 * S, H * 0.42) + rand(-60, 60) * S,
      rx: rand(60, 130) * S, ry: rand(30, 60) * S,
      sp: rand(0.6, 1.3), ph: rand(0, TAU), x: 0, y: 0,
    });
  }
  clouds.length = 0;
  for (let i = 0; i < 3; i++) {
    clouds.push({
      x: rand(0, W),
      y: rand(34, Math.max(70, waterTop * 0.42)),
      sc: rand(0.7, 1.25),
      sp: rand(7, 17),
      sheep: i === 1,
    });
  }
}

/* ================= spawning ================= */
function weightedType() {
  let sum = 0; for (const k in TYPES) sum += TYPES[k].w;
  let r = Math.random() * sum;
  for (const k in TYPES) { r -= TYPES[k].w; if (r <= 0) return k; }
  return 'fly';
}

function spawnBug() {
  const type = weightedType();
  const falling = type === 'chili' || type === 'sock';
  const b = {
    type, grabbed: false, dead: false, leaving: false, alpha: 1,
    age: 0, life: type === 'gold' ? rand(5, 7) : type === 'fly' ? rand(8, 11) : rand(9, 12),
    ph: rand(0, TAU), dartT: 0, ang: rand(0, TAU),
    x: 0, y: 0, vx: 0, vy: 0, rot: rand(-0.4, 0.4),
  };
  if (falling) {
    b.x = rand(50, W - 50); b.y = -40; b.vy = (type === 'chili' ? 52 : 40) * S;
    b.vx = 0;
  } else {
    const side = randi(0, 2); // 0 top, 1 left, 2 right
    if (side === 0) { b.x = rand(40, W - 40); b.y = -30; b.ang = Math.PI / 2 + rand(-0.7, 0.7); }
    else if (side === 1) { b.x = -30; b.y = rand(60, Math.max(80, waterTop - 140)); b.ang = rand(-0.7, 0.7); }
    else { b.x = W + 30; b.y = rand(60, Math.max(80, waterTop - 140)); b.ang = Math.PI + rand(-0.7, 0.7); }
    const sp = (type === 'gold' ? rand(175, 240) : type === 'bee' ? rand(140, 210) : rand(70, 130)) * S;
    b.vx = Math.cos(b.ang) * sp; b.vy = Math.sin(b.ang) * sp;
    b.baseSp = sp;
  }
  bugs.push(b);
}

function updateBug(b, dt) {
  b.age += dt;
  if (b.grabbed) return;
  if (b.leaving) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.alpha -= dt * 1.6;
    if (b.alpha <= 0) b.dead = true;
    return;
  }
  if (b.age > b.life) { b.leaving = true; b.vy = -170 * S; b.vx = (b.x > W / 2 ? 1 : -1) * 120 * S; return; }

  if (b.type === 'chili' || b.type === 'sock') {
    b.y += b.vy * dt;
    b.x += Math.sin(b.age * 2 + b.ph) * 26 * S * dt;
    b.rot = Math.sin(b.age * 1.6 + b.ph) * 0.22;
    if (b.y > waterTop - 8) {
      b.dead = true;
      ripples.push({ x: b.x, y: waterTop + rand(4, waterH * 0.4), r: 6 * S, max: 42 * S, a: 0.8 });
      AudioFX.plop();
    }
    return;
  }

  if (b.type === 'fly') {
    b.vx += rand(-1, 1) * 260 * S * dt;
    b.vy += rand(-1, 1) * 260 * S * dt;
    const sp = Math.hypot(b.vx, b.vy) || 1;
    const mx = b.baseSp;
    if (sp > mx) { b.vx = b.vx / sp * mx; b.vy = b.vy / sp * mx; }
  } else if (b.type === 'gold') {
    b.dartT -= dt;
    if (b.dartT <= 0) { b.dartT = rand(0.35, 0.8); b.ang = rand(0, TAU); }
    b.vx = lerp(b.vx, Math.cos(b.ang) * b.baseSp, dt * 6);
    b.vy = lerp(b.vy, Math.sin(b.ang) * b.baseSp, dt * 6);
  } else if (b.type === 'bee') {
    b.vx = Math.cos(b.age * 7 + b.ph) * b.baseSp;
    b.vy = Math.sin(b.age * 11 + b.ph) * b.baseSp * 0.6;
  }

  b.x += b.vx * dt; b.y += b.vy * dt;
  const m = 26 * S;
  if (b.x < m) { b.x = m; b.vx = Math.abs(b.vx); }
  if (b.x > W - m) { b.x = W - m; b.vx = -Math.abs(b.vx); }
  if (b.y < -20) { b.y = -20; b.vy = Math.abs(b.vy); }
  if (b.y > waterTop - 24) { b.y = waterTop - 24; b.vy = -Math.abs(b.vy); }
}

/* ================= tongue ================= */
function attemptShoot(x, y) {
  AudioFX.init(); AudioFX.resume();
  lookX = x; lookY = y; lastPointerT = animT;
  if (state === 'burping') return;
  if (stunned()) { AudioFX.deny(); return; }
  tongue.pending = { x, y };
  if (tongue.state === 'idle') beginShot();
}

function beginShot() {
  if (!tongue.pending) return;
  const m = mouthPos();
  tongue.state = 'extend';
  tongue.x = m.x; tongue.y = m.y;
  tongue.tx = tongue.pending.x; tongue.ty = tongue.pending.y;
  tongue.pending = null;
  tongue.bug = null;
  AudioFX.shoot();
}

function catchRadius() {
  let r = (COARSE ? 58 : 46) * S;
  if (fireOn()) r = 105 * S;
  return r;
}

function updateTongue(dt) {
  const m = mouthPos();
  if (tongue.state === 'idle') {
    if (tongue.pending && state !== 'burping') beginShot();
    return;
  }
  if (tongue.state === 'extend') {
    const sp = (fireOn() ? 3100 : 2500) * S;
    const d = dist(tongue.x, tongue.y, tongue.tx, tongue.ty);
    const step = sp * dt;
    if (d <= step || d < 2) {
      tongue.x = tongue.tx; tongue.y = tongue.ty;
      tryGrab();
    } else {
      tongue.x += (tongue.tx - tongue.x) / d * step;
      tongue.y += (tongue.ty - tongue.y) / d * step;
    }
    return;
  }
  if (tongue.state === 'whiff') {
    tongue.delay -= dt;
    if (tongue.delay <= 0) tongue.state = 'retract';
    return;
  }
  if (tongue.state === 'retract') {
    const sp = 3500 * S;
    const d = dist(tongue.x, tongue.y, m.x, m.y);
    const step = sp * dt;
    if (d <= step || d < 2) {
      if (tongue.bug) { eat(tongue.bug); tongue.bug = null; }
      tongue.state = 'idle';
      if (tongue.pending && state !== 'burping') beginShot();
    } else {
      tongue.x += (m.x - tongue.x) / d * step;
      tongue.y += (m.y - tongue.y) / d * step;
      if (tongue.bug) { tongue.bug.x = tongue.x; tongue.bug.y = tongue.y; tongue.bug.rot += dt * 6; }
    }
  }
}

function tryGrab() {
  const pool = state === 'menu' ? ambient : bugs;
  const r = state === 'menu' ? 52 * S : catchRadius();
  let bestB = null, bestD = 1e9;
  for (const b of pool) {
    if (b.grabbed || b.dead || b.leaving) continue;
    const d = dist(tongue.x, tongue.y, b.x, b.y);
    const rr = r + (TYPES[b.type] ? TYPES[b.type].r * S * 0.5 : 10 * S);
    if (d < rr && d < bestD) { bestD = d; bestB = b; }
  }
  if (!bestB) {
    tongue.state = 'whiff'; tongue.delay = 0.05;
    AudioFX.whiff();
    return;
  }
  bestB.grabbed = true;
  tongue.bug = bestB;
  tongue.state = 'retract';
  AudioFX.slurp();

  // FIRE MODE splash-catch: extras fly straight into the mouth
  if (state === 'playing' && fireOn()) {
    const extras = bugs
      .filter((b) => !b.grabbed && !b.dead && !b.leaving && dist(tongue.x, tongue.y, b.x, b.y) < 110 * S)
      .slice(0, 2);
    for (const ex of extras) { ex.grabbed = true; eat(ex, true); }
  }
}

/* ================= eating & scoring ================= */
function eat(b, instant) {
  const T = TYPES[b.type] || { pts: 0 };
  const m = mouthPos();
  b.dead = true;

  if (state === 'results') { return; }  // too late, round is over

  if (state === 'menu') {
    particlesBurst(b.x, b.y, 8, '#3a4a5a');
    popups.push(mkPopup(b.x, b.y, 'NOM!', '#58c530', 22));
    AudioFX.chomp();
    happyT = 0.5; chewT = 0.4;
    if (b.ph !== undefined) { b.ph = rand(0, TAU); b.age = 0; }
    b.dead = false; b.grabbed = false;   // ambient flies respawn
    return;
  }

  // combo
  if (gameT - lastEatT <= COMBO_WINDOW) combo++; else combo = 1;
  lastEatT = gameT;
  const mult = Math.min(5, combo);
  if (combo > bestCombo) bestCombo = combo;
  comboFlash = combo >= 2 ? 1 : 0;

  let gained = T.pts > 0 ? T.pts * mult * (fireOn() ? 2 : 1) : T.pts;
  score = Math.max(0, score + gained);
  scoreBump = 1;
  bugsEaten++;
  particlesBurst(b.x, b.y, T.pts > 0 ? 10 : 14, b.type === 'gold' ? '#ffd34d' : b.type === 'chili' ? '#e2531f' : b.type === 'sock' ? '#9fc4e8' : b.type === 'bee' ? '#ffd34d' : '#3a4a5a');

  let label, col = '#fff';
  if (T.pts > 0) {
    label = '+' + gained + (mult > 1 ? ' x' + mult : '');
    if (Math.random() < 0.3) label = pick(YUM_WORDS) + ' +' + gained + (mult > 1 ? ' x' + mult : '');
    col = b.type === 'gold' ? '#ffd34d' : '#c9f29b';
    AudioFX.chomp();
    happyT = 0.5; chewT = 0.4;
  } else if (b.type === 'sock') {
    label = 'YUCK! ' + gained;
    col = '#9fc4e8';
    AudioFX.bleh();
    disgustT = 1.0; shake = Math.max(shake, 5);
  } else { // bee
    label = 'OW! ' + gained;
    col = '#ffb0a0';
    AudioFX.sting();
    stingFlash = 0.32;
    stunUntil = gameT + STUN_T; dizzyT = STUN_T; shake = Math.max(shake, 9);
  }

  if (b.type === 'gold') AudioFX.gold();
  if (b.type === 'chili') {
    fireUntil = gameT + FIRE_DUR;
    fireCount++;
    AudioFX.fireSnd();
    popups.push(mkPopup(b.x, b.y - 20 * S, 'FIRE!!', '#ff8a3d', 30));
    label = label.replace('FIRE!!', '').trim();
    shake = Math.max(shake, 6);
  }
  popups.push(mkPopup(b.x, b.y, label, col, T.pts > 0 ? 26 : 30));

  if (instant) {
    // fire splash: zoom straight to the mouth
    particlesBurst(m.x, m.y - 10 * S, 5, '#ff8a3d');
  }
}

/* ================= particles & popups ================= */
function particlesBurst(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(60, 240) * S;
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60 * S,
      life: rand(0.3, 0.65), max: 0.65, color, size: rand(3, 7) * S, kind: 'dot',
    });
  }
}
function flameAt(x, y) {
  particles.push({
    x: x + rand(-8, 8) * S, y: y + rand(-8, 8) * S,
    vx: rand(-30, 30) * S, vy: rand(-140, -60) * S,
    life: rand(0.2, 0.4), max: 0.4,
    color: pick(['#ff8a3d', '#e2531f', '#ffd34d']), size: rand(6, 13) * S, kind: 'flame',
  });
}
function mkPopup(x, y, text, color, size) {
  return { x, y: y - 10 * S, text, color, size: size * S, t: 0, life: 0.85, scale: 0 };
}
function spawnConfetti(n, x, y) {
  for (let i = 0; i < n; i++) {
    confetti.push({
      x: x !== undefined ? x : rand(0, W),
      y: y !== undefined ? y : rand(-40, -10),
      vx: rand(-140, 140) * S, vy: rand(-60, 160) * S,
      rot: rand(0, TAU), vr: rand(-7, 7),
      w: rand(7, 13) * S, h: rand(4, 8) * S,
      color: pick(CONF_COLORS), life: rand(1.8, 2.8),
    });
  }
}

/* ================= particles update ================= */
function updateFx(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'dot') p.vy += 520 * S * dt;
    if (p.kind === 'flame') { p.vy -= 60 * S * dt; p.size *= 1 - dt * 2; }
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    p.t += dt;
    if (p.t >= p.life) popups.splice(i, 1);
  }
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.life -= dt;
    if (c.life <= 0 || c.y > H + 30) { confetti.splice(i, 1); continue; }
    c.vy += 340 * S * dt;
    c.vx *= 1 - dt * 0.6;
    c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
  }
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.r += 60 * S * dt; r.a -= dt * 0.9;
    if (r.a <= 0 || r.r > r.max) ripples.splice(i, 1);
  }
}

/* ================= drawing helpers ================= */
function outlinedText(txt, x, y, size, fill, stroke, lw, font) {
  ctx.font = `${size}px ${font || "'Luckiest Guy', 'Baloo 2', sans-serif"}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || size * 0.18; ctx.strokeText(txt, x, y); }
  ctx.fillStyle = fill;
  ctx.fillText(txt, x, y);
}
function hexMix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
  const m = pa.map((v, i) => Math.round(lerp(v, pb[i], t)));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
}
function star(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/* ================= scene ================= */
const clouds = [];
function drawScene() {
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, waterTop);
  sky.addColorStop(0, '#aee6ff');
  sky.addColorStop(1, '#7ec8e3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, waterTop);

  drawSun();
  for (const c of clouds) drawCloud(c);
  drawCattails();
  drawWater();
}
function drawSun() {
  const sx = W - Math.min(110 * S, W * 0.2), sy = Math.min(120 * S, waterTop * 0.3);
  const r = 34 * S;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(animT * 0.15);
  ctx.strokeStyle = '#f2b21d';
  ctx.lineWidth = 5 * S;
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r + 8 * S), Math.sin(a) * (r + 8 * S));
    ctx.lineTo(Math.cos(a) * (r + 20 * S), Math.sin(a) * (r + 20 * S));
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd93d';
  ctx.strokeStyle = '#e8a500';
  ctx.lineWidth = 3.5 * S;
  ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill(); ctx.stroke();
  // sunglasses
  ctx.fillStyle = '#222';
  const gw = 13 * S;
  roundRect(ctx, sx - gw - 8 * S, sy - 8 * S, gw, 11 * S, 4 * S); ctx.fill();
  roundRect(ctx, sx + 8 * S, sy - 8 * S, gw, 11 * S, 4 * S); ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3 * S;
  ctx.beginPath(); ctx.moveTo(sx - 8 * S, sy - 3 * S); ctx.lineTo(sx + 8 * S, sy - 3 * S); ctx.stroke();
  // smile
  ctx.strokeStyle = '#c77f00';
  ctx.lineWidth = 3 * S;
  ctx.beginPath(); ctx.arc(sx, sy + 6 * S, 12 * S, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
}
function drawCloud(c) {
  const s = c.sc * S;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = 'rgba(255,255,255,0.93)';
  ctx.beginPath();
  ctx.arc(-26 * s, 6 * s, 20 * s, 0, TAU);
  ctx.arc(0, -8 * s, 26 * s, 0, TAU);
  ctx.arc(26 * s, 6 * s, 20 * s, 0, TAU);
  ctx.arc(0, 10 * s, 24 * s, 0, TAU);
  ctx.fill();
  if (c.sheep) {
    // it's a sheep. obviously.
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath(); ctx.arc(34 * s, -2 * s, 11 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(40 * s, -8 * s, 6 * s, 3.4 * s, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(31 * s, -5 * s, 2.2 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 3 * s;
    ctx.lineCap = 'round';
    const wob = Math.sin(animT * 3) * 2 * s;
    ctx.beginPath(); ctx.moveTo(-12 * s, 24 * s); ctx.lineTo(-12 * s + wob, 34 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8 * s, 26 * s); ctx.lineTo(8 * s - wob, 35 * s); ctx.stroke();
  }
  ctx.restore();
}
function drawCattails() {
  const pads = [
    { x: Math.min(46 * S, W * 0.06), h: 1, ph: 0 },
    { x: Math.min(90 * S, W * 0.12), h: 0.7, ph: 2 },
    { x: W - Math.min(60 * S, W * 0.08), h: 0.9, ph: 4 },
  ];
  for (const p of pads) {
    const hgt = 96 * S * p.h;
    const sway = Math.sin(animT * 1.3 + p.ph) * 4 * S;
    const topY = waterTop - hgt;
    ctx.strokeStyle = '#3e8a37';
    ctx.lineWidth = 5 * S;
    ctx.beginPath();
    ctx.moveTo(p.x, waterTop + 6);
    ctx.quadraticCurveTo(p.x + sway * 0.4, waterTop - hgt * 0.5, p.x + sway, topY);
    ctx.stroke();
    // leaf
    ctx.beginPath();
    ctx.moveTo(p.x + sway * 0.5, waterTop - hgt * 0.45);
    ctx.quadraticCurveTo(p.x + sway * 0.5 - 26 * S, waterTop - hgt * 0.62, p.x + sway * 0.5 - 34 * S, waterTop - hgt * 0.4);
    ctx.quadraticCurveTo(p.x + sway * 0.5 - 16 * S, waterTop - hgt * 0.44, p.x + sway * 0.5, waterTop - hgt * 0.45);
    ctx.fillStyle = '#4a9e3f';
    ctx.fill();
    // head
    ctx.fillStyle = '#7a4a21';
    roundRect(ctx, p.x + sway - 7 * S, topY - 30 * S, 14 * S, 34 * S, 7 * S);
    ctx.fill();
  }
}
function drawWater() {
  const grad = ctx.createLinearGradient(0, waterTop, 0, H);
  grad.addColorStop(0, '#58b7dd');
  grad.addColorStop(1, '#2b6f9e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, waterTop + Math.sin(animT * 1.8) * 5 * S);
  for (let x = 0; x <= W; x += 24) {
    ctx.lineTo(x, waterTop + Math.sin(x * 0.02 + animT * 1.8) * 5 * S);
  }
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // shimmer
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.5 * S;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const y = waterTop + waterH * (0.25 + i * 0.16);
    const x0 = ((animT * 26 + i * 137) % (W + 120)) - 60;
    ctx.beginPath();
    ctx.moveTo(Math.max(0, x0), y);
    ctx.quadraticCurveTo(x0 + 30 * S, y - 3 * S, Math.min(W, x0 + 60 * S), y);
    ctx.stroke();
  }
  // ripples
  for (const r of ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`;
    ctx.lineWidth = 2.5 * S;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.35, 0, 0, TAU);
    ctx.stroke();
  }
  // lily pads
  for (const px of [FX - 235 * S, FX + 235 * S]) {
    if (px < -40 || px > W + 40) continue;
    ctx.fillStyle = '#54a648';
    ctx.strokeStyle = '#2c6b2a';
    ctx.lineWidth = 3 * S;
    ctx.beginPath();
    ctx.ellipse(px, waterTop + waterH * 0.52, 52 * S, 17 * S, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2c6b2a';
    ctx.beginPath();
    ctx.moveTo(px, waterTop + waterH * 0.52);
    ctx.lineTo(px + 40 * S, waterTop + waterH * 0.52 - 7 * S);
    ctx.lineTo(px + 44 * S, waterTop + waterH * 0.52 + 2 * S);
    ctx.closePath(); ctx.fill();
  }
}

/* ================= bugs ================= */
function drawBug(b) {
  ctx.save();
  ctx.globalAlpha = b.alpha !== undefined ? b.alpha : 1;
  ctx.translate(b.x, b.y);
  ctx.lineJoin = 'round';
  const flap = Math.sin(animT * 42 + (b.ph || 0)) * 0.55;

  if (b.type === 'fly' || b.type === 'gold') {
    const body = b.type === 'gold' ? '#f2b21d' : '#3a4a5a';
    const line = b.type === 'gold' ? '#a86e00' : '#1e2836';
    ctx.rotate(Math.sin(animT * 3 + b.ph) * 0.1);
    // wings
    ctx.fillStyle = 'rgba(215,238,250,0.85)';
    ctx.save(); ctx.translate(-6 * S, -8 * S); ctx.rotate(-0.6 + flap);
    ctx.beginPath(); ctx.ellipse(0, -8 * S, 7 * S, 12 * S, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(6 * S, -8 * S); ctx.rotate(0.6 - flap);
    ctx.beginPath(); ctx.ellipse(0, -8 * S, 7 * S, 12 * S, 0, 0, TAU); ctx.fill(); ctx.restore();
    // body
    ctx.fillStyle = body; ctx.strokeStyle = line; ctx.lineWidth = 2.2 * S;
    ctx.beginPath(); ctx.ellipse(0, 0, 12 * S, 10 * S, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // eyes
    ctx.fillStyle = b.type === 'gold' ? '#fff' : '#e2531f';
    ctx.beginPath(); ctx.arc(-4.5 * S, -4 * S, 3 * S, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4.5 * S, -4 * S, 3 * S, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1e1e1e';
    ctx.beginPath(); ctx.arc(-4.5 * S, -4 * S, 1.3 * S, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4.5 * S, -4 * S, 1.3 * S, 0, TAU); ctx.fill();
    if (b.type === 'gold') {
      // sparkles
      ctx.fillStyle = '#fff';
      const sa = animT * 3 + b.ph;
      for (let i = 0; i < 2; i++) {
        const a = sa + i * Math.PI;
        star(Math.cos(a) * 18 * S, Math.sin(a) * 14 * S, 5 * S, animT * 2);
        ctx.fill();
      }
    }
  } else if (b.type === 'bee') {
    ctx.rotate(Math.sin(animT * 6 + b.ph) * 0.12);
    ctx.fillStyle = 'rgba(215,238,250,0.85)';
    ctx.save(); ctx.translate(-5 * S, -9 * S); ctx.rotate(-0.5 + flap);
    ctx.beginPath(); ctx.ellipse(0, -7 * S, 6 * S, 10 * S, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(5 * S, -9 * S); ctx.rotate(0.5 - flap);
    ctx.beginPath(); ctx.ellipse(0, -7 * S, 6 * S, 10 * S, 0, 0, TAU); ctx.fill(); ctx.restore();
    // stinger
    ctx.fillStyle = '#1e1e1e';
    ctx.beginPath(); ctx.moveTo(11 * S, 0); ctx.lineTo(19 * S, -2 * S); ctx.lineTo(12 * S, -5 * S); ctx.closePath(); ctx.fill();
    // body
    ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#6e5000'; ctx.lineWidth = 2.2 * S;
    ctx.beginPath(); ctx.ellipse(0, 0, 12.5 * S, 10.5 * S, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 12.5 * S, 10.5 * S, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = '#262626';
    ctx.fillRect(-4 * S, -12 * S, 4 * S, 24 * S);
    ctx.fillRect(4 * S, -12 * S, 4 * S, 24 * S);
    ctx.restore();
    // angry eyes
    ctx.fillStyle = '#1e1e1e';
    ctx.beginPath(); ctx.arc(-5 * S, -3 * S, 2.6 * S, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(5 * S, -3 * S, 2.6 * S, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1e1e1e'; ctx.lineWidth = 2 * S;
    ctx.beginPath(); ctx.moveTo(-8 * S, -7.5 * S); ctx.lineTo(-2.5 * S, -5.5 * S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8 * S, -7.5 * S); ctx.lineTo(2.5 * S, -5.5 * S); ctx.stroke();
  } else if (b.type === 'chili') {
    ctx.rotate(b.rot || 0);
    // parachute
    ctx.fillStyle = '#efe8d5';
    ctx.strokeStyle = '#b9ad8f';
    ctx.lineWidth = 2 * S;
    ctx.beginPath(); ctx.arc(0, -30 * S, 16 * S, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8f866c';
    ctx.beginPath(); ctx.moveTo(-13 * S, -28 * S); ctx.lineTo(-4 * S, -8 * S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13 * S, -28 * S); ctx.lineTo(4 * S, -8 * S); ctx.stroke();
    // pepper body
    ctx.fillStyle = '#e2531f'; ctx.strokeStyle = '#8e1f08'; ctx.lineWidth = 2.4 * S;
    ctx.beginPath();
    ctx.moveTo(-6 * S, -4 * S);
    ctx.quadraticCurveTo(-11 * S, 10 * S, 0, 24 * S);
    ctx.quadraticCurveTo(10 * S, 18 * S, 8 * S, 2 * S);
    ctx.quadraticCurveTo(7 * S, -4 * S, 0, -4 * S);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.5 * S;
    ctx.beginPath(); ctx.moveTo(-3 * S, 0); ctx.quadraticCurveTo(-5 * S, 10 * S, -1 * S, 17 * S); ctx.stroke();
    // stem
    ctx.strokeStyle = '#4a8a2b'; ctx.lineWidth = 4 * S; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -5 * S); ctx.quadraticCurveTo(4 * S, -12 * S, 10 * S, -12 * S); ctx.stroke();
  } else if (b.type === 'sock') {
    ctx.rotate((b.rot || 0) * 0.6);
    // stink lines
    ctx.strokeStyle = 'rgba(110,174,78,0.75)';
    ctx.lineWidth = 2.4 * S; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const sw = Math.sin(animT * 3.2 + i * 2 + b.ph) * 4 * S;
      ctx.beginPath();
      ctx.moveTo(i * 8 * S, -22 * S);
      ctx.quadraticCurveTo(i * 8 * S + 5 * S + sw, -30 * S, i * 8 * S + sw, -38 * S);
      ctx.stroke();
    }
    // sock body
    ctx.fillStyle = '#9fc4e8'; ctx.strokeStyle = '#5b83a8'; ctx.lineWidth = 2.4 * S;
    ctx.beginPath();
    ctx.moveTo(-8 * S, -14 * S);
    ctx.lineTo(8 * S, -14 * S);
    ctx.lineTo(8 * S, 4 * S);
    ctx.quadraticCurveTo(8 * S, 10 * S, 14 * S, 12 * S);
    ctx.quadraticCurveTo(20 * S, 14 * S, 16 * S, 20 * S);
    ctx.quadraticCurveTo(10 * S, 24 * S, 2 * S, 18 * S);
    ctx.quadraticCurveTo(-8 * S, 12 * S, -8 * S, 2 * S);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // stripes
    ctx.strokeStyle = '#e2531f'; ctx.lineWidth = 3 * S;
    ctx.beginPath(); ctx.moveTo(-8 * S, -9 * S); ctx.lineTo(8 * S, -9 * S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8 * S, -4 * S); ctx.lineTo(8 * S, -4 * S); ctx.stroke();
  }
  ctx.restore();
}

/* ================= frog ================= */
function drawFrog() {
  const br = 1 + Math.sin(animT * 2.6) * 0.018;
  const chew = chewT > 0 ? Math.sin(chewT * 34) * 0.05 : 0;
  const fireAmt = fireOn() ? Math.min(1, (fireUntil - gameT) / 0.4 + 0.55) : 0;
  const bodyCol = hexMix('#58c530', '#ff7031', fireAmt * 0.75);
  const bodyDark = hexMix('#3e8a37', '#c24610', fireAmt * 0.75);
  const sqx = br * (1 + chew), sqy = br * (1 - chew);
  const OX = 105 * FS * sqx, OY = 92 * FS * sqy;

  // tongue-hanging disgust
  const disgusted = disgustT > 0;

  // haunches
  for (const sgn of [-1, 1]) {
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 5 * FS;
    ctx.beginPath();
    ctx.ellipse(FX + sgn * 88 * FS * sqx, FY + 48 * FS, 36 * FS, 28 * FS, sgn * 0.2, 0, TAU);
    ctx.fill(); ctx.stroke();
  }
  // body
  const grad = ctx.createRadialGradient(FX - 34 * FS, FY - 44 * FS, 20 * FS, FX, FY, 130 * FS);
  grad.addColorStop(0, hexMix('#7ad94f', '#ffa45e', fireAmt * 0.75));
  grad.addColorStop(1, bodyCol);
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#1e3d12';
  ctx.lineWidth = 5 * FS;
  ctx.beginPath();
  ctx.ellipse(FX, FY, OX, OY, 0, 0, TAU);
  ctx.fill(); ctx.stroke();
  // belly
  ctx.fillStyle = '#d8f2a6';
  ctx.beginPath();
  ctx.ellipse(FX, FY + 38 * FS, 62 * FS * sqx, 44 * FS * sqy, 0, 0, TAU);
  ctx.fill();
  // spots
  ctx.fillStyle = 'rgba(30,61,18,0.18)';
  ctx.beginPath(); ctx.arc(FX - 52 * FS, FY - 30 * FS, 9 * FS, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(FX + 58 * FS, FY - 18 * FS, 7 * FS, 0, TAU); ctx.fill();

  // disgust tint
  if (disgusted) {
    ctx.fillStyle = 'rgba(110,140,90,0.4)';
    ctx.beginPath(); ctx.ellipse(FX, FY, OX - 2, OY - 2, 0, 0, TAU); ctx.fill();
  }

  // eyes
  const eyeY = FY - 92 * FS;
  const lx = lookX !== undefined ? lookX : FX, ly = lookY !== undefined ? lookY : FY - 200;
  for (const sgn of [-1, 1]) {
    const ex = FX + sgn * 40 * FS, ey = eyeY, er = 30 * FS;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 4.5 * FS;
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); ctx.stroke();

    if (dizzyT > 0) {
      // X eyes
      ctx.strokeStyle = '#1e3d12';
      ctx.lineWidth = 4.5 * FS;
      ctx.beginPath();
      ctx.moveTo(ex - 11 * FS, ey - 11 * FS); ctx.lineTo(ex + 11 * FS, ey + 11 * FS);
      ctx.moveTo(ex + 11 * FS, ey - 11 * FS); ctx.lineTo(ex - 11 * FS, ey + 11 * FS);
      ctx.stroke();
    } else if (happyT > 0) {
      // happy arcs
      ctx.strokeStyle = '#1e3d12';
      ctx.lineWidth = 5 * FS;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, ey + 8 * FS, 14 * FS, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (blinkT > 0) {
      // blink lid
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.arc(ex, ey, er - 2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#1e3d12';
      ctx.lineWidth = 4 * FS;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 14 * FS, ey); ctx.lineTo(ex + 14 * FS, ey); ctx.stroke();
    } else {
      const dx = lx - ex, dy = ly - ey;
      const dd = Math.hypot(dx, dy) || 1;
      const px = (dx / dd) * Math.min(13 * FS, dd * 0.12);
      const py = (dy / dd) * Math.min(13 * FS, dd * 0.12);
      ctx.fillStyle = '#1e1e1e';
      ctx.beginPath(); ctx.arc(ex + px, ey + py, 12.5 * FS, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(ex + px - 4 * FS, ey + py - 4 * FS, 4 * FS, 0, TAU); ctx.fill();
    }
  }

  // nostrils
  ctx.fillStyle = '#1e3d12';
  ctx.beginPath(); ctx.arc(FX - 10 * FS, FY - 52 * FS, 2.6 * FS, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(FX + 10 * FS, FY - 52 * FS, 2.6 * FS, 0, TAU); ctx.fill();
  // cheeks
  if (!disgusted) {
    ctx.fillStyle = 'rgba(255,140,140,0.5)';
    ctx.beginPath(); ctx.arc(FX - 62 * FS, FY - 12 * FS, 12 * FS, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(FX + 62 * FS, FY - 12 * FS, 12 * FS, 0, TAU); ctx.fill();
  }

  // mouth
  const mOpen = mouthOpen;
  if (mOpen > 0.08) {
    ctx.fillStyle = '#6e1f2e';
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 4.5 * FS;
    ctx.beginPath();
    ctx.ellipse(FX, FY - 8 * FS, 36 * FS, 26 * FS * mOpen + 4 * FS, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e26a80';
    ctx.beginPath();
    ctx.ellipse(FX, FY + 10 * FS * mOpen, 22 * FS, 9 * FS * mOpen, 0, 0, TAU);
    ctx.fill();
  } else if (disgusted) {
    // wavy bleh mouth + tongue out
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 4.5 * FS;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(FX - 34 * FS, FY - 10 * FS);
    ctx.quadraticCurveTo(FX - 20 * FS, FY - 18 * FS, FX - 6 * FS, FY - 10 * FS);
    ctx.quadraticCurveTo(FX + 8 * FS, FY - 2 * FS, FX + 22 * FS, FY - 10 * FS);
    ctx.quadraticCurveTo(FX + 30 * FS, FY - 14 * FS, FX + 36 * FS, FY - 8 * FS);
    ctx.stroke();
    ctx.fillStyle = '#ff7bac';
    ctx.strokeStyle = '#d14b7f';
    ctx.lineWidth = 3 * FS;
    roundRect(ctx, FX - 10 * FS, FY - 4 * FS, 20 * FS, 34 * FS, 10 * FS);
    ctx.fill(); ctx.stroke();
  } else {
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 4.5 * FS;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(FX, FY - 20 * FS, 42 * FS, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  // dizzy stars
  if (dizzyT > 0) {
    for (let i = 0; i < 3; i++) {
      const a = animT * 5 + (i * TAU) / 3;
      const sx = FX + Math.cos(a) * 52 * FS;
      const sy = FY - 118 * FS + Math.sin(a) * 14 * FS;
      ctx.fillStyle = '#ffd34d';
      ctx.strokeStyle = '#a86e00';
      ctx.lineWidth = 1.6 * FS;
      star(sx, sy, 9 * FS, animT * 3);
      ctx.fill(); ctx.stroke();
    }
  }

  // fire crown flames
  if (fireOn()) {
    for (let i = -1; i <= 1; i++) {
      const fh = (14 + Math.sin(animT * 12 + i * 2) * 6) * FS;
      ctx.fillStyle = i === 0 ? '#ffd34d' : '#ff8a3d';
      ctx.beginPath();
      ctx.moveTo(FX + i * 22 * FS - 8 * FS, FY - 88 * FS);
      ctx.quadraticCurveTo(FX + i * 22 * FS, FY - 88 * FS - fh * 1.6, FX + i * 22 * FS + 8 * FS, FY - 88 * FS);
      ctx.closePath();
      ctx.fill();
    }
  }
}

let mouthOpen = 0;

/* ================= tongue ================= */
function drawTongue() {
  if (tongue.state === 'idle') return;
  const m = mouthPos();
  const sag = 26 * S + Math.sin(animT * 22) * 6 * S;
  const cx = (m.x + tongue.x) / 2;
  const cy = (m.y + tongue.y) / 2 + sag;
  const fire = fireOn();
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = fire ? '#c24e10' : '#d14b7f';
  ctx.lineWidth = 16 * FS;
  ctx.beginPath();
  ctx.moveTo(m.x, m.y);
  ctx.quadraticCurveTo(cx, cy, tongue.x, tongue.y);
  ctx.stroke();
  ctx.strokeStyle = fire ? '#ff8a3d' : '#ff7bac';
  ctx.lineWidth = 11 * FS;
  ctx.beginPath();
  ctx.moveTo(m.x, m.y);
  ctx.quadraticCurveTo(cx, cy, tongue.x, tongue.y);
  ctx.stroke();
  // tip
  ctx.fillStyle = fire ? '#ffd34d' : '#ff9dbd';
  ctx.beginPath();
  ctx.arc(tongue.x, tongue.y, 10.5 * FS, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* ================= particles / popups / confetti ================= */
function drawFx() {
  for (const p of particles) {
    const a = clamp(p.life / p.max, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.kind === 'flame') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, p.size), 0, TAU);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (const c of confetti) {
    ctx.save();
    ctx.globalAlpha = clamp(c.life, 0, 1);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const p of popups) {
    const k = p.t / p.life;
    const sc = easeOutBack(clamp(p.t * 4.5, 0, 1));
    const a = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    const py = p.y - 44 * S * k;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, py);
    ctx.scale(sc, sc);
    outlinedText(p.text, 0, 0, p.size, p.color, '#1e3d12', p.size * 0.22);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

/* ================= HUD ================= */
function drawHUD() {
  if (state !== 'playing') return;
  // score bubble
  const bw = clamp(150 * S, 118, 200), bh = clamp(56 * S, 44, 74);
  const bump = 1 + scoreBump * 0.13;
  ctx.save();
  ctx.translate(14 + bw / 2, 12 + bh / 2);
  ctx.scale(bump, bump);
  ctx.fillStyle = 'rgba(255,254,242,0.92)';
  ctx.strokeStyle = '#1e3d12';
  ctx.lineWidth = 3.5;
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 18);
  ctx.fill(); ctx.stroke();
  outlinedText(String(score), 0, 2, Math.min(30 * S, 40), '#1e3d12', null);
  ctx.restore();

  // combo badge
  if (combo >= 2 && gameT - lastEatT <= COMBO_WINDOW) {
    const mult = Math.min(5, combo);
    const puls = 1 + Math.sin(animT * 9) * 0.05;
    const cw = 108, ch = 34;
    ctx.save();
    ctx.translate(14 + 54, 12 + bh + 26);
    ctx.scale(puls, puls);
    ctx.fillStyle = '#ff8a3d';
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 3;
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 12);
    ctx.fill(); ctx.stroke();
    outlinedText('COMBO x' + mult, 0, 2, 17, '#fff', null, 0, "'Luckiest Guy', sans-serif");
    ctx.restore();
    // decay bar
    const remain = 1 - (gameT - lastEatT) / COMBO_WINDOW;
    ctx.fillStyle = '#1e3d12';
    roundRect(ctx, 14, 12 + bh + 48, 108 * remain, 5, 3);
    ctx.fill();
  }

  // timer bar
  const narrow = W < 640;
  let tw = Math.min(W * (narrow ? 0.4 : 0.44), 300, narrow ? W - bw - 106 : 1e9);
  const th = 22;
  const tx = narrow ? W - tw - 66 - SAFE_R : SAFE_L + (W - SAFE_L - SAFE_R - tw) / 2;
  const ty = 12;
  const remain = clamp(1 - gameT / ROUND, 0, 1);
  const urgent = gameT > ROUND - 5;
  const puls = urgent ? 1 + Math.sin(animT * 11) * 0.06 : 1;
  ctx.save();
  ctx.translate(tx + tw / 2, ty + th / 2);
  ctx.scale(puls, puls);
  ctx.fillStyle = 'rgba(255,254,242,0.92)';
  ctx.strokeStyle = '#1e3d12';
  ctx.lineWidth = 3;
  roundRect(ctx, -tw / 2, -th / 2, tw, th, 10);
  ctx.fill(); ctx.stroke();
  const fc = remain > 0.35 ? '#58c530' : remain > 0.15 ? '#ffd34d' : '#e2531f';
  if (remain > 0.02) {
    ctx.fillStyle = fc;
    roundRect(ctx, -tw / 2 + 3, -th / 2 + 3, Math.max(6, (tw - 6) * remain), th - 6, 7);
    ctx.fill();
  }
  outlinedText(remainSecText(), 0, 1, 14, '#1e3d12', 'rgba(255,255,255,0.7)', 3, "'Luckiest Guy', sans-serif");
  ctx.restore();

  // fire badge
  if (fireOn()) {
    const fw = 130, fh = 34;
    ctx.save();
    ctx.translate(tx + tw / 2, ty + th + 26);
    ctx.fillStyle = '#e2531f';
    ctx.strokeStyle = '#1e3d12';
    ctx.lineWidth = 3;
    roundRect(ctx, -fw / 2, -fh / 2, fw, fh, 12);
    ctx.fill(); ctx.stroke();
    outlinedText('FIRE! x2 PTS', 0, 2, 16, '#ffd34d', null, 0, "'Luckiest Guy', sans-serif");
    ctx.restore();
  }
}
function remainSecText() {
  const s = Math.max(0, Math.ceil(ROUND - gameT));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/* ================= burp ================= */
function drawBurp() {
  if (burpT < 0) return;
  const k = clamp(burpT * 2.2, 0, 1);
  const sc = easeOutBack(k);
  ctx.save();
  ctx.translate(W / 2, H * 0.38);
  ctx.rotate(Math.sin(burpT * 12) * 0.045);
  ctx.scale(sc, sc);
  outlinedText('BUUURP!', 0, 0, Math.min(74 * S, 120), '#ffd34d', '#1e3d12', 10);
  ctx.restore();
}

/* ================= state transitions ================= */
const menuEl = document.getElementById('menu');
const resultsEl = document.getElementById('results');
const startBtn = document.getElementById('startBtn');
const againBtn = document.getElementById('againBtn');
const bestChip = document.getElementById('bestChip');
const finalScoreEl = document.getElementById('finalScore');
const ratingEl = document.getElementById('rating');
const quipEl = document.getElementById('quip');
const newBestEl = document.getElementById('newBest');
const stBugs = document.getElementById('stBugs');
const stCombo = document.getElementById('stCombo');
const stFire = document.getElementById('stFire');
const muteBtn = document.getElementById('muteBtn');
const icoOn = document.getElementById('icoOn');
const icoOff = document.getElementById('icoOff');

function startGame() {
  AudioFX.init(); AudioFX.resume();
  bugs.length = 0; particles.length = 0; popups.length = 0; confetti.length = 0;
  score = 0; gameT = 0; combo = 0; lastEatT = -99; bestCombo = 0; bugsEaten = 0; fireCount = 0;
  fireUntil = -1; stunUntil = -1; disgustT = 0; dizzyT = 0; happyT = 0; chewT = 0;
  shake = 0; scoreBump = 0; spawnT = 0.5; burpT = -1; burpDone = false; lastTickSec = -1;
  tongue.state = 'idle'; tongue.pending = null; tongue.bug = null;
  state = 'playing';
  menuEl.classList.add('hidden');
  resultsEl.classList.add('hidden');
  popups.push(mkPopup(FX, FY - 170 * FS, 'GO!', '#ffd34d', 44));
  AudioFX.pop();
}

function endRound() {
  state = 'burping';
  burpT = 0; burpDone = false;
  tongue.pending = null;
}

function ratingFor(s) {
  if (s < 100) return ['TADPOLE WITH A DREAM', 'You ate... barely anything. The flies are laughing at you.'];
  if (s < 250) return ['CERTIFIED BUG MUNCHER', 'A solid snack performance. Your tongue is warming up.'];
  if (s < 450) return ['FLY DEVOURING MACHINE', 'Impressive! The pond has filed a formal complaint.'];
  if (s < 700) return ['POND LEGEND', 'Flies tell horror stories about you at night.'];
  return ['ABSOLUTE FROG KING', 'Scientists are studying your tongue right now. Bow down.'];
}

function showResults() {
  state = 'results';
  resultsAt = animT;
  const isNew = score > best;
  if (isNew) {
    best = score;
    try { localStorage.setItem('slurp.best', String(best)); } catch (e) {}
  }
  finalScoreEl.textContent = String(score);
  const [r, q] = ratingFor(score);
  ratingEl.textContent = r;
  quipEl.textContent = q;
  newBestEl.style.display = isNew && score > 0 ? 'inline-block' : 'none';
  stBugs.textContent = String(bugsEaten);
  stCombo.textContent = 'x' + Math.min(5, Math.max(1, bestCombo));
  stFire.textContent = String(fireCount);
  resultsEl.classList.remove('hidden');
  AudioFX.fanfare();
  spawnConfetti(30);
}

function updateMuteIcon() {
  icoOn.style.display = AudioFX.muted ? 'none' : 'block';
  icoOff.style.display = AudioFX.muted ? 'block' : 'none';
}

/* ================= update ================= */
let stingFlash = 0;
let SAFE_L = 0, SAFE_R = 0;
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;height:0;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px);';
document.body.appendChild(probe);
function readInsets() {
  SAFE_L = parseFloat(getComputedStyle(probe).paddingLeft) || 0;
  SAFE_R = parseFloat(getComputedStyle(probe).paddingRight) || 0;
}

function updateGame(dt) {
  animT += dt;
  readInsets();

  // ambient scene
  for (const c of clouds) {
    c.x += c.sp * S * dt;
    if (c.x > W + 90 * S) c.x = -90 * S;
  }

  // frog face timers
  scoreBump = Math.max(0, scoreBump - dt * 4);
  chewT = Math.max(0, chewT - dt);
  happyT = Math.max(0, happyT - dt);
  disgustT = Math.max(0, disgustT - dt);
  dizzyT = Math.max(0, dizzyT - dt);
  stingFlash = Math.max(0, stingFlash - dt * 2.2);
  shake = Math.max(0, shake - dt * 26);
  nextBlink -= dt;
  if (nextBlink <= 0) { blinkT = 0.13; nextBlink = rand(2.2, 4.8); }
  blinkT = Math.max(0, blinkT - dt);

  // eyes: follow pointer if recent, else nearest bug, else wander
  if (state === 'playing' && animT - lastPointerT > 0.8) {
    let bd = 1e9, bt = null;
    for (const b of bugs) {
      if (b.dead || b.grabbed || b.leaving) continue;
      const d = dist(FX, FY, b.x, b.y);
      if (d < bd) { bd = d; bt = b; }
    }
    if (bt) { lookX = bt.x; lookY = bt.y; }
  }
  if (animT - lastPointerT > 3 && state !== 'playing') {
    lookX = FX + Math.sin(animT * 0.7) * W * 0.25;
    lookY = H * 0.3 + Math.cos(animT * 0.5) * 50;
  }

  // mouth
  const targetOpen = tongue.state !== 'idle' ? 1 : 0;
  mouthOpen += (targetOpen - mouthOpen) * Math.min(1, dt * 16);

  // timer + spawn
  if (state === 'playing') {
    gameT += dt;
    spawnT -= dt;
    if (spawnT <= 0) {
      if (bugs.length < 9) spawnBug();
      spawnT = lerp(0.85, 0.42, clamp(gameT / ROUND, 0, 1));
    }
    const rem = ROUND - gameT;
    const sec = Math.ceil(rem);
    if (rem <= 5.2 && sec !== lastTickSec) { lastTickSec = sec; if (sec > 0) AudioFX.tick(); }
    if (gameT >= ROUND) { gameT = ROUND; endRound(); }
  }

  // burp sequence
  if (state === 'burping') {
    burpT += dt;
    if (!burpDone && burpT >= 0.4) {
      burpDone = true;
      AudioFX.burp();
      shake = 16;
      spawnConfetti(46, FX, FY - 130 * FS);
    }
    if (burpT >= 2.0) showResults();
  }

  // confetti rain on results
  if (state === 'results') {
    confettiT -= dt;
    if (confettiT <= 0) { spawnConfetti(2); confettiT = 0.16; }
  }

  // entities
  if (state === 'menu') {
    for (const a of ambient) {
      a.x = a.cx + Math.cos(animT * a.sp + a.ph) * a.rx;
      a.y = a.cy + Math.sin(animT * a.sp * 1.4 + a.ph) * a.ry;
    }
  }
  if (state === 'playing' || state === 'burping') {
    for (const b of bugs) updateBug(b, dt);
    for (let i = bugs.length - 1; i >= 0; i--) if (bugs[i].dead) bugs.splice(i, 1);
  }
  updateTongue(dt);
  updateFx(dt);

  // fire mode extras
  if (fireOn()) {
    crackleT -= dt;
    if (crackleT <= 0) { AudioFX.crackle(); crackleT = 0.24; }
    if (tongue.state !== 'idle' && Math.random() < 0.6) flameAt(tongue.x, tongue.y);
    if (Math.random() < 0.25) flameAt(FX + rand(-40, 40) * FS, FY - 100 * FS);
  }
}

/* ================= render ================= */
function render() {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (shake > 0.3) ctx.translate(rand(-shake, shake), rand(-shake, shake));

  drawScene();
  const list = state === 'menu' ? ambient : bugs;
  for (const b of list) if (!b.grabbed) drawBug(b);
  drawFrog();
  drawTongue();
  if (tongue.bug && !tongue.bug.dead) drawBug(tongue.bug);
  drawFx();
  drawHUD();
  drawBurp();

  // fire vignette
  if (fireOn()) {
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(255,120,20,0)');
    vg.addColorStop(1, 'rgba(255,110,20,0.26)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
  if (stingFlash > 0) {
    ctx.fillStyle = `rgba(226,60,40,${stingFlash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/* ================= main loop ================= */
let lastT = 0;
function frame(now) {
  let dt = (now - lastT) / 1000;
  lastT = now;
  dt = clamp(dt, 0, 0.05);
  if (dt > 0) updateGame(dt);
  render();
  requestAnimationFrame(frame);
}

/* ================= input ================= */
function pointerCoords(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  AudioFX.init(); AudioFX.resume();
  const { x, y } = pointerCoords(e);
  if (state === 'results') {
    if (animT - resultsAt > 0.6) startGame();
    return;
  }
  if (state === 'burping') return;
  attemptShoot(x, y);
});
canvas.addEventListener('pointermove', (e) => {
  const { x, y } = pointerCoords(e);
  lookX = x; lookY = y; lastPointerT = animT;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

startBtn.addEventListener('click', () => { AudioFX.init(); AudioFX.resume(); startGame(); });
againBtn.addEventListener('click', () => { AudioFX.init(); AudioFX.resume(); startGame(); });

muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  AudioFX.init(); AudioFX.resume();
  AudioFX.muted = !AudioFX.muted;
  try { localStorage.setItem('slurp.muted', AudioFX.muted ? '1' : '0'); } catch (err) {}
  updateMuteIcon();
  if (!AudioFX.muted) AudioFX.pop();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    if (state === 'menu' || (state === 'results' && animT - resultsAt > 0.4)) {
      e.preventDefault();
      AudioFX.init(); AudioFX.resume();
      startGame();
    } else if (e.code === 'Space') {
      e.preventDefault();
    }
  } else if (e.key === 'm' || e.key === 'M') {
    AudioFX.muted = !AudioFX.muted;
    try { localStorage.setItem('slurp.muted', AudioFX.muted ? '1' : '0'); } catch (err) {}
    updateMuteIcon();
  }
});

/* ================= init ================= */
// read-only debug/test seam
window.__slurp = {
  get score() { return score; },
  get state() { return state; },
  get bugs() { return bugs; },
  get combo() { return combo; },
  get best() { return best; },
  get gameT() { return gameT; },
  shoot: attemptShoot,
  start: startGame,
};

resize();
initScene();
lookX = W / 2; lookY = H * 0.2;
if (best > 0) { bestChip.textContent = 'BEST: ' + best; bestChip.style.display = 'inline-block'; }
updateMuteIcon();
if (document.fonts && document.fonts.load) {
  document.fonts.load("16px 'Luckiest Guy'").catch(() => {});
  document.fonts.load("16px 'Baloo 2'").catch(() => {});
}
requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });

/*__END__*/
})();