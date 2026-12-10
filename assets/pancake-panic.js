if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(() => {
'use strict';
if (!document.getElementById('game')) return; // page was replaced above: don't start the game
const cvs = document.getElementById('game');
const stage = document.getElementById('stage');
const ctx = cvs.getContext('2d');
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MAX_STACK = 10;

/* ---------------- Sound (all synthesized, no files) ---------------- */
let AC = null, master = null, noiseBuf = null, muted = false;
try { muted = localStorage.getItem('pp-muted') === '1'; } catch (e) {}
function initAudio() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { AC = null; }
}
function tone({ type = 'sine', f0 = 440, f1 = null, dur = .2, vol = .4, delay = 0, attack = .005, vib = 0, vibRate = 6, filter = null }) {
  if (!AC || muted) return;
  const t = AC.currentTime + delay;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vibRate; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .05); }
  if (filter) { const f = AC.createBiquadFilter(); f.type = filter.type || 'lowpass'; f.frequency.value = filter.f; f.Q.value = filter.q || 1; node.connect(f); node = f; }
  node.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + .05);
}
function noise({ dur = .2, vol = .3, f0 = 2000, f1 = 200, delay = 0, type = 'lowpass', q = 1 }) {
  if (!AC || muted) return;
  const t = AC.currentTime + delay;
  const s = AC.createBufferSource(); s.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05);
}
const SFX = {
  plop(h) { const p = 1 + h * 0.06; tone({ f0: 320 * p, f1: 110 * p, dur: .14, vol: .5 }); noise({ dur: .06, vol: .15, f0: 1200, f1: 300 }); },
  perfect() { [784, 988, 1319].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: .18, vol: .25, delay: i * .06 })); },
  butter() { tone({ f0: 1568, dur: .5, vol: .25 }); tone({ f0: 2093, dur: .4, vol: .15, delay: .05 }); },
  syrup() { for (let i = 0; i < 4; i++) tone({ f0: 180 + i * 25, f1: 90, dur: .12, vol: .45, delay: i * .1 }); },
  squawk() { for (let i = 0; i < 2; i++) tone({ type: 'sawtooth', f0: 950, f1: 520, dur: .22, vol: .3, delay: i * .2, vib: 220, vibRate: 38, filter: { type: 'bandpass', f: 1300, q: 1.5 } }); },
  sock() { tone({ type: 'square', f0: 220, f1: 70, dur: .45, vol: .18, vib: 30, vibRate: 12, filter: { f: 900 } }); noise({ dur: .35, vol: .12, f0: 600, f1: 200 }); },
  splat() { noise({ dur: .3, vol: .45, f0: 1600, f1: 120 }); tone({ f0: 140, f1: 50, dur: .25, vol: .4 }); },
  whoops() { tone({ type: 'sine', f0: 1400, f1: 300, dur: .5, vol: .3, vib: 20, vibRate: 9 }); },
  serve() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone({ type: 'square', f0: f, dur: i === 5 ? .4 : .12, vol: .12, delay: i * .09, filter: { f: 3000 } })); tone({ f0: 2637, dur: .7, vol: .2, delay: .6 }); },
  start() { tone({ f0: 180, f1: 720, dur: .25, vol: .35 }); tone({ f0: 360, f1: 1080, dur: .25, vol: .2, delay: .12 }); },
  heart() { [660, 880].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: .2, vol: .3, delay: i * .1 })); },
  sad() { [392, 370, 349].forEach((f, i) => tone({ type: 'sawtooth', f0: f, dur: .38, vol: .2, delay: i * .42, filter: { f: 1100 } })); tone({ type: 'sawtooth', f0: 330, f1: 300, dur: 1.3, vol: .22, delay: 1.26, vib: 9, vibRate: 6, filter: { f: 1100 } }); },
  click() { tone({ f0: 600, f1: 900, dur: .06, vol: .2 }); },
  bonk() { tone({ type: 'square', f0: 260, f1: 900, dur: .12, vol: .22, filter: { f: 2500 } }); tone({ f0: 900, f1: 1500, dur: .2, vol: .2, delay: .08 }); noise({ dur: .08, vol: .3, f0: 3000, f1: 800 }); }
};

/* ---------------- Sizing ---------------- */
let W = 0, H = 0, DPR = 1, S = 1, PW = 90, PH = 18, LAYER = 16, plateY = 0;
function resize() {
  const nW = stage.clientWidth || 360;
  const nH = stage.clientHeight || 480;
  const oW = W || nW, oH = H || nH;
  W = nW; H = nH;
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  S = clamp(Math.min(W / 420, H / 620), .5, 1.5);
  PW = 92 * S; PH = PW * .22; LAYER = PH * .82;
  plateY = H - Math.max(128 * S, H * .2);
  const rx = W / oW, ry = H / oH;
  for (const it of items) { it.x *= rx; it.y *= ry; }
  plateX = clamp(plateX * rx || W / 2, PW / 2, W - PW / 2); targetX = plateX; prevX = plateX;
}

/* ---------------- Game state ---------------- */
let state = 'menu';
let items = [], parts = [], pops = [], flying = [];
let score = 0, lives = 3, level = 1, served = 0, stacked = 0, combo = 0;
let stack = [], syrupT = 0, spawnT = 0, shake = 0, sway = 0, swayV = 0;
let plateX = 0, targetX = 0, prevX = 0, plateV = 0, mood = 'happy', moodT = 0, overT = -1, time = 0, hintT = 0, hintA = 0, moved = 0;
let best = 0; try { best = +localStorage.getItem('pp-best') || 0; } catch (e) {}
const keys = { l: false, r: false };

function reset() {
  items = []; parts = []; pops = []; flying = []; stack = [];
  score = 0; lives = 3; level = 1; served = 0; stacked = 0; combo = 0;
  syrupT = 0; spawnT = .6; shake = 0; sway = 0; swayV = 0; overT = -1;
  plateX = targetX = prevX = W / 2; mood = 'happy'; hintT = 6; hintA = 1; moved = 0;
  updateHUD();
}

const KIND = {
  pancake: { w: () => PW, h: () => PH },
  butter: { w: () => PW * .4, h: () => PW * .3 },
  syrup: { w: () => PW * .38, h: () => PW * .66 },
  chicken: { w: () => PW * .9, h: () => PW * .5, bad: true },
  sock: { w: () => PW * .5, h: () => PW * .62, bad: true }
};
function pickKind() {
  const t = [['pancake', 56], ['butter', 8], ['syrup', syrupT > 0 ? 0 : 5], ['chicken', 9 + level * 1.6], ['sock', 5 + level]];
  let sum = t.reduce((a, b) => a + b[1], 0), r = Math.random() * sum;
  for (const [k, w] of t) { if ((r -= w) <= 0) return k; }
  return 'pancake';
}
function spawn() {
  const kind = pickKind(), m = PW * .6;
  items.push({ kind, x: rand(m, W - m), y: -PW * .5, vy: H * (.22 + .028 * Math.min(level, 14)) * rand(.9, 1.15),
    rot: rand(-.4, .4), vr: rand(-2, 2) * (kind === 'pancake' ? .4 : 1), phase: rand(0, 6), checked: false, bounced: false, vx: 0 });
}

function surfaceY(n) { return plateY - PH * .25 - n * LAYER; }
function layerX(i) { const f = Math.pow((i + 1) / MAX_STACK, 1.3); return plateX + stack[i].off + sway * f; }
function topX() { return stack.length ? layerX(stack.length - 1) : plateX; }
function mult() { return syrupT > 0 ? 2 : 1; }

function addPop(text, x, y, color = '#fff', size = 30) { pops.push({ text, x, y, t: 0, color, size: size * S }); }
function burst(x, y, colors, n = 12, spd = 260) {
  for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), v = rand(.3, 1) * spd * S;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * S, life: rand(.5, .9), t: 0, r: rand(3, 6) * S, c: colors[i % colors.length] }); }
}
function knockOff(n, dir) {
  for (let k = 0; k < n && stack.length; k++) {
    const i = stack.length - 1, x = layerX(i), y = surfaceY(i) - LAYER / 2;
    stack.pop();
    flying.push({ x, y, vx: (dir || (Math.random() < .5 ? -1 : 1)) * rand(200, 420) * S, vy: rand(-380, -200) * S, rot: 0, vr: rand(-8, 8), kind: 'pancake', gravity: true });
  }
}
function loseLife() {
  lives--; shake = .45; mood = 'shock'; moodT = 1; combo = 0;
  if (navigator.vibrate) try { navigator.vibrate(80); } catch (e) {}
  if (lives <= 0 && overT < 0) overT = 1.0;
  updateHUD();
}
function serveOrder() {
  const layers = stack.map((s, i) => ({ dx: layerX(i) - plateX, y: surfaceY(i) - LAYER / 2 }));
  flying.push({ serve: true, layers, x: plateX, vx: (plateX < W / 2 ? 1 : -1) * 900 * S, vy: -260 * S, t: 0 });
  stack = []; sway = 0; served++;
  const bonus = 20 * level * mult(); score += bonus;
  level = Math.min(level + 1, 20);
  SFX.serve(); mood = 'joy'; moodT = 1.4;
  addPop('ORDER UP!', W / 2, H * .38, '#FFD43B', 46);
  addPop('+' + bonus, W / 2, H * .38 + 46 * S, '#fff', 30);
  burst(W / 2, H * .38, ['#FFD43B', '#E8403A', '#fff', '#3FBFB4'], 30, 420);
  if (served % 2 === 0 && lives < 3) { lives++; SFX.heart(); addPop('+♥', W / 2, H * .38 + 86 * S, '#E8403A', 34); }
  updateHUD();
}

function catchItem(it) {
  const n = stack.length, tx = topX(), dx = it.x - tx;
  if (it.kind === 'pancake') {
    const tol = PW * (syrupT > 0 ? .9 : .64);
    if (Math.abs(dx) > tol) return false;
    const prevOff = n ? stack[n - 1].off : 0;
    const newOff = prevOff + (it.x - (n ? layerX(n - 1) : plateX)) * (syrupT > 0 ? .35 : .6);
    stack.push({ off: newOff, squish: 1 });
    stacked++; combo++;
    const perfect = Math.abs(dx) < PW * .12;
    let pts = (perfect ? 3 : 1) * mult();
    score += pts;
    SFX.plop(n);
    if (perfect) { SFX.perfect(); addPop('PERFECT!', tx, surfaceY(n) - 30 * S, '#FFD43B', 30); burst(tx, surfaceY(n), ['#FFD43B', '#fff'], 10, 200); }
    else addPop('+' + pts, it.x, surfaceY(n) - 20 * S);
    swayV += dx * 4;
    if (Math.abs(newOff) > PW * .78 && stack.length > 2) {
      SFX.whoops(); addPop('WHOOPS!', tx, surfaceY(n) - 40 * S, '#FFB0A8', 36);
      knockOff(Math.ceil(stack.length / 2), Math.sign(newOff)); combo = 0; mood = 'shock'; moodT = .8;
    } else if (stack.length >= MAX_STACK) serveOrder();
    updateHUD();
    return true;
  }
  const tol = PW * .55 + KIND[it.kind].w() * .3;
  if (Math.abs(dx) > tol) return false;
  if (it.kind === 'butter') { const p = 5 * mult(); score += p; SFX.butter(); addPop('+' + p + ' buttery!', it.x, it.y - 20 * S, '#FFF3A0'); burst(it.x, it.y, ['#FFE066', '#fff'], 10, 180); mood = 'joy'; moodT = .6; }
  else if (it.kind === 'syrup') { syrupT = 7; SFX.syrup(); addPop('STICKY 2×!', it.x, it.y - 20 * S, '#FFC46B', 34); burst(it.x, it.y, ['#8B4513', '#C46A1B'], 14, 200); mood = 'joy'; moodT = .8; }
  else if (it.kind === 'chicken') { SFX.squawk(); addPop('BWAAAK!', it.x, it.y - 30 * S, '#FFE066', 38); knockOff(Math.min(3, stack.length)); loseLife(); }
  else if (it.kind === 'sock') { SFX.sock(); addPop('PEE-YEW!', it.x, it.y - 30 * S, '#B8F28B', 36); knockOff(Math.min(3, stack.length)); loseLife(); }
  if (KIND[it.kind].bad) { it.bounced = true; it.vy = -H * .7; it.vx = (dx >= 0 ? 1 : -1) * 400 * S; it.vr = 14; return 'keep'; }
  updateHUD();
  return true;
}

/* ---------------- Update ---------------- */
function update(dt) {
  time += dt;
  if (keys.l) targetX -= W * 1.0 * dt;
  if (keys.r) targetX += W * 1.0 * dt;
  targetX = clamp(targetX, PW / 2, W - PW / 2);
  prevX = plateX;
  plateX += (targetX - plateX) * Math.min(1, dt * 16);
  plateV = (plateX - prevX) / dt;
  const k = 70, c = 7;
  swayV += (-k * sway - c * swayV - plateV * 2.2) * dt;
  sway += swayV * dt;
  sway = clamp(sway, -PW * .7, PW * .7);
  for (const s of stack) s.squish = Math.max(0, s.squish - dt * 5);

  if (syrupT > 0) { syrupT -= dt; if (syrupT <= 0) { syrupT = 0; } updateSyrup(); }

  spawnT -= dt;
  if (spawnT <= 0 && overT < 0) { spawn(); spawnT = Math.max(.38, 1.15 - level * .065) * rand(.75, 1.25); }

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    if (it.bounced) { it.vy += H * 1.6 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; if (it.y > H + 100) items.splice(i, 1); continue; }
    const prevBottom = it.y + KIND[it.kind].h() / 2;
    it.y += it.vy * dt; it.rot += it.vr * dt;
    if (it.kind === 'chicken' || it.kind === 'sock') it.x = clamp(it.x + Math.sin(time * 3 + it.phase) * 60 * S * dt, PW / 2, W - PW / 2);
    const bottom = it.y + KIND[it.kind].h() / 2, sy = surfaceY(stack.length);
    if (!it.checked && prevBottom <= sy + 4 && bottom >= sy) {
      it.checked = true;
      const r = catchItem(it);
      if (r === true) { items.splice(i, 1); continue; }
    }
    if (it.kind === 'pancake' && it.y > H - 20 * S) {
      SFX.splat(); burst(it.x, H - 14 * S, ['#F2B451', '#B8661C'], 14, 200);
      addPop('SPLAT!', it.x, H - 60 * S, '#fff', 30);
      items.splice(i, 1); loseLife(); continue;
    }
    if (it.y > H + 80) items.splice(i, 1);
  }

  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i];
    if (f.serve) { f.t += dt; f.x += f.vx * dt; if (f.t > 1.2) flying.splice(i, 1); continue; }
    f.vy += 1400 * S * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
    if (f.y > H + 60) flying.splice(i, 1);
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.vy += 900 * S * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.life) parts.splice(i, 1); }
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; p.y -= 50 * S * dt; if (p.t > 1.1) pops.splice(i, 1); }
  shake = Math.max(0, shake - dt);
  if (hintT > 0) hintT -= dt;
  moved += Math.abs(plateX - prevX);
  const wantHint = hintT > 0 || moved < W * .8;
  hintA = clamp(hintA + (wantHint ? 3 : -1.5) * dt, 0, 1);
  if (moodT > 0) { moodT -= dt; if (moodT <= 0) mood = 'happy'; }
  if (overT >= 0) { overT -= dt; if (overT < 0) gameOver(); }
}

/* ---------------- Drawing ---------------- */
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function drawPancake(c, x, y, w, squish = 0, syrup = false) {
  const h = w * .22 * (1 - squish * .3), ww = w * (1 + squish * .12);
  c.save(); c.translate(x, y);
  c.fillStyle = '#A85A17'; rrC(c, -ww / 2, -h / 2 + h * .2, ww, h * .85, h / 2); c.fill();
  c.fillStyle = '#F2B451'; rrC(c, -ww / 2, -h / 2, ww, h * .78, h / 2); c.fill();
  c.fillStyle = 'rgba(255,240,200,.6)'; rrC(c, -ww * .32, -h / 2 + h * .14, ww * .4, h * .16, h * .1); c.fill();
  c.strokeStyle = '#2B1B12'; c.lineWidth = Math.max(1.5, w * .025); rrC(c, -ww / 2, -h / 2, ww, h * 1.05, h / 2); c.stroke();
  if (syrup) { c.fillStyle = 'rgba(122,58,10,.85)'; c.beginPath(); c.ellipse(0, -h * .25, ww * .38, h * .22, 0, 0, Math.PI * 2); c.fill(); rrC(c, ww * .18, -h * .3, w * .07, h * 1.1, w * .04); c.fill(); }
  c.restore();
}
function rrC(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function drawItem(c, kind, x, y, rot, t = 0, size = PW) {
  const lw = Math.max(1.5, size * .03);
  c.save(); c.translate(x, y); c.rotate(rot); c.lineWidth = lw; c.strokeStyle = '#2B1B12'; c.lineJoin = 'round';
  if (kind === 'pancake') { c.restore(); c.save(); c.translate(x, y); c.rotate(rot * .3); drawPancake(c, 0, 0, size); c.restore(); return; }
  if (kind === 'butter') {
    const w = size * .4, h = size * .26;
    c.fillStyle = '#FFE066'; rrC(c, -w / 2, -h / 2, w, h, h * .25); c.fill(); c.stroke();
    c.fillStyle = '#FFF6B8'; rrC(c, -w / 2 + lw, -h / 2 + lw, w - lw * 2, h * .3, h * .15); c.fill();
    c.fillStyle = '#2B1B12'; c.beginPath(); c.arc(-w * .15, h * .05, lw * .9, 0, 7); c.arc(w * .15, h * .05, lw * .9, 0, 7); c.fill();
    c.beginPath(); c.arc(0, h * .1, w * .08, 0, Math.PI); c.stroke();
  } else if (kind === 'syrup') {
    const w = size * .34, h = size * .62;
    c.fillStyle = '#8B4513'; rrC(c, -w / 2, -h * .25, w, h * .72, w * .28); c.fill(); c.stroke();
    c.fillStyle = '#C46A1B'; rrC(c, -w * .3, -h * .45, w * .6, h * .25, w * .12); c.fill(); c.stroke();
    c.fillStyle = '#E8403A'; rrC(c, -w * .22, -h * .55, w * .44, h * .12, w * .08); c.fill(); c.stroke();
    c.fillStyle = '#FFF8EE'; rrC(c, -w * .38, -h * .05, w * .76, h * .26, w * .08); c.fill(); c.stroke();
    c.fillStyle = '#E8403A'; c.font = `${w * .26}px ${'Lilita One'},sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YUM', 0, h * .08);
  } else if (kind === 'chicken') {
    const w = size * .9, h = size * .32, wob = Math.sin(t * 14) * .15;
    c.rotate(wob);
    c.fillStyle = '#FFD93B'; c.beginPath(); c.ellipse(-w * .05, 0, w * .32, h * .55, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    rrC(c, w * .15, -h * .3, w * .2, h * .45, h * .2); c.fill(); c.stroke();
    c.beginPath(); c.arc(w * .36, -h * .25, h * .42, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#E8403A'; c.beginPath(); c.arc(w * .3, -h * .7, h * .16, 0, 7); c.arc(w * .4, -h * .74, h * .16, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#FF8A1F'; c.beginPath(); c.moveTo(w * .46, -h * .3); c.lineTo(w * .62, -h * .15); c.lineTo(w * .46, -h * .05); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(w * .33, -h * .38); c.lineTo(w * .41, -h * .26); c.moveTo(w * .41, -h * .38); c.lineTo(w * .33, -h * .26); c.stroke();
    c.strokeStyle = '#FF8A1F'; c.lineWidth = lw * 1.4; c.beginPath(); c.moveTo(-w * .32, h * .1); c.lineTo(-w * .5, h * .35); c.moveTo(-w * .2, h * .3); c.lineTo(-w * .32, h * .6); c.stroke();
  } else if (kind === 'sock') {
    const w = size * .3, h = size * .5;
    c.fillStyle = '#7BC950';
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h * .2); c.quadraticCurveTo(w / 2 + w * .9, h * .2, w / 2 + w * .9, h * .38); c.quadraticCurveTo(w / 2 + w * .9, h / 2 + h * .06, w * .3, h / 2 + h * .06); c.lineTo(-w / 2 + w * .1, h / 2 + h * .06); c.quadraticCurveTo(-w / 2, h / 2, -w / 2, h * .3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E8403A'; for (let i = 0; i < 3; i++) { c.fillRect(-w / 2 + lw / 2, -h / 2 + h * (.1 + i * .18), w - lw, h * .07); }
    c.strokeStyle = 'rgba(90,140,40,.9)'; c.lineWidth = lw;
    for (let i = -1; i <= 1; i++) { c.beginPath(); const sx = i * w * .4, sy = -h * .65; c.moveTo(sx, sy); c.bezierCurveTo(sx - w * .2, sy - h * .1, sx + w * .2, sy - h * .2, sx + Math.sin(t * 6 + i) * w * .1, sy - h * .35); c.stroke(); }
  }
  c.restore();
}

function drawBackground() {
  ctx.fillStyle = '#3FBFB4'; ctx.fillRect(0, 0, W, H);
  const sw = 46 * S; ctx.fillStyle = '#38B2A7';
  for (let x = 0; x < W; x += sw * 2) ctx.fillRect(x, 0, sw, H);
  const railY = H * .55;
  ctx.fillStyle = '#E8403A'; ctx.fillRect(0, railY, W, 26 * S);
  ctx.fillStyle = '#DCE6EA'; ctx.fillRect(0, railY - 6 * S, W, 6 * S); ctx.fillRect(0, railY + 26 * S, W, 6 * S);
  ctx.fillStyle = '#2A9C93'; ctx.fillRect(0, railY + 32 * S, W, H);
  // order ticket rail with served-count tickets
  const ty = 70 * S + 40;
  ctx.fillStyle = '#B9C7CC'; ctx.fillRect(0, ty, W, 5 * S);
  const shown = Math.min(served, Math.floor(W / (34 * S)) - 1);
  for (let i = 0; i < shown; i++) {
    const x = W - 30 * S - i * 30 * S; ctx.save(); ctx.translate(x, ty + 3 * S); ctx.rotate(Math.sin(time * 2 + i) * .06);
    ctx.fillStyle = '#FFF8EE'; ctx.fillRect(-11 * S, 0, 22 * S, 30 * S); ctx.fillStyle = '#E8403A'; ctx.fillRect(-11 * S, 0, 22 * S, 5 * S);
    ctx.fillStyle = '#9C8B7E'; for (let l = 0; l < 3; l++) ctx.fillRect(-7 * S, 10 * S + l * 6 * S, 14 * S, 2 * S); ctx.restore();
  }
  // checker floor
  const fy = H - 64 * S, sz = 32 * S;
  for (let r = 0; fy + r * sz < H; r++) for (let col = 0; col * sz < W; col++) {
    ctx.fillStyle = (r + col) % 2 ? '#2B1B12' : '#FFF8EE'; ctx.fillRect(col * sz, fy + r * sz, sz, sz);
  }
}

function drawChef() {
  const hx = plateX, hy = plateY + 62 * S, hr = 36 * S;
  ctx.lineWidth = 3 * S; ctx.strokeStyle = '#2B1B12'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // body
  ctx.fillStyle = '#FFFFFF'; rr(hx - 52 * S, hy + hr * .6, 104 * S, H, 30 * S); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E8403A'; ctx.beginPath(); ctx.moveTo(hx - 18 * S, hy + hr * .8); ctx.lineTo(hx + 18 * S, hy + hr * .8); ctx.lineTo(hx, hy + hr * 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  // arms
  const tilt = sway * .15;
  ctx.strokeStyle = '#2B1B12'; ctx.lineWidth = 15 * S;
  ctx.beginPath(); ctx.moveTo(hx - 44 * S, hy + hr); ctx.quadraticCurveTo(hx - 70 * S, plateY + 20 * S, hx - PW * .42 + tilt, plateY + 2 * S); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 44 * S, hy + hr); ctx.quadraticCurveTo(hx + 70 * S, plateY + 20 * S, hx + PW * .42 + tilt, plateY + 2 * S); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9 * S;
  ctx.beginPath(); ctx.moveTo(hx - 44 * S, hy + hr); ctx.quadraticCurveTo(hx - 70 * S, plateY + 20 * S, hx - PW * .42 + tilt, plateY + 2 * S); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 44 * S, hy + hr); ctx.quadraticCurveTo(hx + 70 * S, plateY + 20 * S, hx + PW * .42 + tilt, plateY + 2 * S); ctx.stroke();
  ctx.lineWidth = 3 * S; ctx.strokeStyle = '#2B1B12';
  // head
  ctx.fillStyle = '#FFCFA3'; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FF9C8A'; ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(hx - hr * .55, hy + hr * .25, hr * .18, 0, 7); ctx.arc(hx + hr * .55, hy + hr * .25, hr * .18, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  // eyes track nearest falling thing
  let tx = hx, ty = 0, bestD = 1e9;
  for (const it of items) { if (it.bounced) continue; const d = Math.abs(it.y - plateY); if (d < bestD && it.y < plateY) { bestD = d; tx = it.x; ty = it.y; } }
  const ang = Math.atan2(ty - hy, tx - hx);
  for (const s of [-1, 1]) {
    const ex = hx + s * hr * .38, ey = hy - hr * .2, er = hr * (mood === 'shock' ? .26 : .21);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill(); ctx.stroke();
    if (mood === 'joy') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, er + 2 * S, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ex, ey + er * .3, er * .7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ctx.fillStyle = '#2B1B12'; ctx.beginPath(); ctx.arc(ex + Math.cos(ang) * er * .45, ey + Math.sin(ang) * er * .45, er * .5, 0, 7); ctx.fill(); }
  }
  // mustache
  ctx.fillStyle = '#5A3418';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + s * hr * .25, hy + hr * .3, hr * .3, hr * .13, s * -.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(hx + s * hr * .55, hy + hr * .22, hr * .1, 0, 7); ctx.fill(); }
  // mouth
  ctx.fillStyle = '#7A1E1A';
  if (mood === 'shock') { ctx.beginPath(); ctx.ellipse(hx, hy + hr * .62, hr * .16, hr * .2, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (mood === 'joy') { ctx.beginPath(); ctx.arc(hx, hy + hr * .5, hr * .28, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(hx, hy + hr * .45, hr * .2, .2, Math.PI - .2); ctx.stroke(); }
  // toque peeking behind? a bandana knot instead
  ctx.fillStyle = '#E8403A'; rr(hx - hr * .95, hy - hr * .95, hr * 1.9, hr * .35, hr * .15); ctx.fill(); ctx.stroke();
  // plate
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(plateX + tilt, plateY + 2 * S, PW * .7, PH * .55, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#3FBFB4'; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.ellipse(plateX + tilt, plateY, PW * .52, PH * .28, 0, 0, 7); ctx.stroke();
}

function drawStack() {
  for (let i = 0; i < stack.length; i++) {
    const top = i === stack.length - 1;
    drawPancake(ctx, layerX(i), surfaceY(i) - LAYER / 2, PW, stack[i].squish, top && syrupT > 0);
  }
  if (state === 'play' && stack.length) {
    // gentle guide shadow showing where things will land
    ctx.fillStyle = 'rgba(43,27,18,.12)'; ctx.beginPath(); ctx.ellipse(topX(), surfaceY(stack.length) + 2, PW * .45, PH * .25, 0, 0, 7); ctx.fill();
  }
}

function render() {
  ctx.save();
  if (shake > 0) ctx.translate(rand(-1, 1) * shake * 18 * S, rand(-1, 1) * shake * 18 * S);
  drawBackground();
  // drop shadows on floor for falling items
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  for (const it of items) { if (it.bounced) continue; const p = clamp(it.y / H, 0, 1); ctx.beginPath(); ctx.ellipse(it.x, H - 40 * S, PW * .3 * p, 5 * S * p, 0, 0, 7); ctx.fill(); }
  drawChef();
  drawStack();
  for (const it of items) drawItem(ctx, it.kind, it.x, it.y, it.rot, time + it.phase);
  for (const f of flying) {
    if (f.serve) { const a = Math.max(0, 1 - f.t); ctx.globalAlpha = a; for (const l of f.layers) drawPancake(ctx, f.x + l.dx, l.y + f.vy * f.t * .2, PW); ctx.globalAlpha = 1; }
    else drawItem(ctx, f.kind, f.x, f.y, f.rot);
  }
  for (const p of parts) { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const p of pops) {
    const sc = p.t < .15 ? .5 + p.t / .15 * .6 : 1.1 - Math.min(.1, (p.t - .15));
    ctx.globalAlpha = p.t > .8 ? Math.max(0, 1 - (p.t - .8) / .3) : 1;
    ctx.font = `${p.size * sc}px "Lilita One", sans-serif`;
    ctx.lineWidth = 6 * S; ctx.strokeStyle = '#2B1B12'; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
  if (state === 'play' && hintA > 0) {
    const bob = Math.sin(time * 8) * 6 * S, hy = Math.max(60 * S, plateY - 60 * S - stack.length * LAYER);
    const hx = clamp(plateX, 110 * S, W - 110 * S);
    ctx.globalAlpha = hintA; ctx.lineWidth = 6 * S; ctx.strokeStyle = '#2B1B12';
    ctx.font = `${28 * S}px "Lilita One", sans-serif`;
    ctx.strokeText('◀  MOVE ME  ▶', hx, hy + bob); ctx.fillStyle = '#FFD43B'; ctx.fillText('◀  MOVE ME  ▶', hx, hy + bob);
    const fs = Math.max(13, Math.min(22 * S, W / 22));
    ctx.font = `${fs}px "Lilita One", sans-serif`; ctx.lineWidth = 5;
    [['Catch pancakes on the plate!', H * .26], ['Click chickens & socks to bonk them!', H * .26 + fs * 1.4]].forEach(([t, y]) => {
      ctx.strokeText(t, W / 2, y); ctx.fillStyle = '#fff'; ctx.fillText(t, W / 2, y);
    });
    ctx.globalAlpha = 1;
  }
  if (syrupT > 0) { ctx.fillStyle = `rgba(160,80,20,${.08 + Math.sin(time * 6) * .03})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

/* ---------------- HUD & screens ---------------- */
function updateHUD() {
  $('score').textContent = score;
  $('stackN').textContent = stack.length;
  let h = ''; for (let i = 0; i < 3; i++) h += i < lives ? '♥' : '<span class="lost">♥</span>';
  $('hearts').innerHTML = h;
  updateSyrup();
}
function updateSyrup() { const c = $('syrupChip'); c.hidden = syrupT <= 0; $('syrupT').textContent = Math.ceil(syrupT); }
const muteSVG = on => on
  ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
  : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/></svg>';
function syncMute() { $('muteBtn').innerHTML = muteSVG(muted); $('muteBtn').setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound'); if (master) master.gain.value = muted ? 0 : .55; }
function show(id, on) { if (id === 'hud' || id === 'pads') { $(id).style.visibility = on ? 'visible' : 'hidden'; return; } $(id).hidden = !on; }
function setBestMenu() { $('bestMenu').textContent = best ? `Best score: ${best}` : ''; }

function startGame() {
  initAudio(); SFX.start();
  reset(); state = 'play';
  document.body.classList.remove('menu');
  show('menu', false); show('over', false); show('paused', false); show('hud', true); show('pads', true);
  grabFocus();
}
function pauseGame() { if (state !== 'play') return; state = 'paused'; show('paused', true); SFX.click(); }
function resumeGame() { if (state !== 'paused') return; initAudio(); state = 'play'; show('paused', false); SFX.click(); last = performance.now(); }
function quitGame() { state = 'menu'; show('paused', false); show('hud', false); show('pads', false); show('menu', true); document.body.classList.add('menu'); items = []; stack = []; setBestMenu(); }
const QUIPS = [
  [0, 'The chicken thanks you for your service.'],
  [15, 'A modest breakfast. The sock is proud.'],
  [40, 'Solid short-order skills!'],
  [90, 'The diner regulars are whispering your name.'],
  [180, 'Legendary flapjack architect!'],
  [350, 'Pancake wizard. Possibly part pancake.']
];
function gameOver() {
  state = 'over'; SFX.sad(); show('hud', false); show('pads', false); keys.l = keys.r = false;
  const isBest = score > best; if (isBest) { best = score; try { localStorage.setItem('pp-best', best); } catch (e) {} }
  $('finalScore').textContent = score; $('finalOrders').textContent = served; $('finalPancakes').textContent = stacked; $('finalBest').textContent = best;
  $('newBest').hidden = !(isBest && score > 0);
  let q = QUIPS[0][1]; for (const [m, t] of QUIPS) if (score >= m) q = t; $('quip').textContent = q;
  show('over', true); document.body.classList.add('menu');
  setTimeout(() => $('againBtn').focus(), 50);
}

/* ---------------- Input ---------------- */
// Pointer: listen on the whole window (not just the canvas) with mouse + touch fallbacks.
function onControl(t) { return t && t.closest && t.closest('button, .pad'); }
function moveTo(cx) { if (state !== 'play' || !isFinite(cx)) return; const x = cx - cvs.getBoundingClientRect().left; targetX = clamp(x, PW / 2, W - PW / 2); }
function grabFocus() { try { window.focus(); } catch (e) {} try { cvs.focus({ preventScroll: true }); } catch (e) {} }
function trySwat(cx, cy) {
  if (state !== 'play') return false;
  const r = cvs.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
  let hit = null, bestD = PW * .75;
  for (const it of items) {
    if (it.bounced || !KIND[it.kind].bad) continue;
    const d = Math.hypot(it.x - x, it.y - y);
    if (d < bestD) { bestD = d; hit = it; }
  }
  if (!hit) return false;
  hit.bounced = true; hit.checked = true; hit.vy = -H * .9; hit.vx = (x < hit.x ? 1 : -1) * 500 * S; hit.vr = 18;
  const p = 2 * mult(); score += p; updateHUD();
  SFX.bonk(); addPop('BONK! +' + p, hit.x, hit.y - 30 * S, '#FFD43B', 34);
  burst(hit.x, hit.y, ['#FFD43B', '#fff', '#E8403A'], 12, 260);
  return true;
}
if (window.PointerEvent) {
  window.addEventListener('pointerdown', e => { initAudio(); grabFocus(); if (onControl(e.target)) return; if (!trySwat(e.clientX, e.clientY)) moveTo(e.clientX); });
  window.addEventListener('pointermove', e => { if (!onControl(e.target) || e.buttons) moveTo(e.clientX); });
} else {
  window.addEventListener('mousedown', e => { initAudio(); grabFocus(); if (!onControl(e.target)) moveTo(e.clientX); });
  window.addEventListener('mousemove', e => moveTo(e.clientX));
}
const touchMove = e => { if (onControl(e.target)) return; const t = e.touches[0]; if (t) moveTo(t.clientX); if (state === 'play' && e.cancelable) e.preventDefault(); };
window.addEventListener('touchstart', e => { initAudio(); if (!window.PointerEvent && e.touches[0] && trySwat(e.touches[0].clientX, e.touches[0].clientY)) return; touchMove(e); }, { passive: false });
window.addEventListener('touchmove', touchMove, { passive: false });

// Keyboard: modern key names, physical codes and legacy keyCodes all count.
function dirOf(e) {
  const k = e.key, c = e.code, n = e.keyCode;
  if (k === 'ArrowLeft' || k === 'Left' || k === 'a' || k === 'A' || c === 'KeyA' || c === 'ArrowLeft' || n === 37 || n === 65) return 'l';
  if (k === 'ArrowRight' || k === 'Right' || k === 'd' || k === 'D' || c === 'KeyD' || c === 'ArrowRight' || n === 39 || n === 68) return 'r';
  return null;
}
function onKeyDown(e) {
  if (e.__pp) return; e.__pp = true;
  const k = e.key, d = dirOf(e);
  if (d) { keys[d] = true; usedKeys = true; e.preventDefault(); return; }
  if (k === 'p' || k === 'P' || k === 'Escape' || k === 'Esc') { state === 'play' ? pauseGame() : state === 'paused' && resumeGame(); }
  if ((k === ' ' || k === 'Spacebar' || k === 'Enter') && (state === 'menu' || state === 'over') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); startGame(); }
  if ((k === ' ' || k === 'Spacebar') && state === 'paused') { e.preventDefault(); resumeGame(); }
  if (k === 'm' || k === 'M') { muted = !muted; try { localStorage.setItem('pp-muted', muted ? '1' : '0'); } catch (er) {} syncMute(); }
}
function onKeyUp(e) { const d = dirOf(e); if (d) keys[d] = false; }
window.addEventListener('keydown', onKeyDown, true);
document.addEventListener('keydown', onKeyDown, true);
window.addEventListener('keyup', onKeyUp, true);
document.addEventListener('keyup', onKeyUp, true);
let usedKeys = false;

// On-screen arrow pads: hold to move. Work with mouse, touch and pen.
document.querySelectorAll('.pad').forEach(p => {
  const d = p.dataset.dir;
  const on = e => { e.preventDefault(); initAudio(); keys[d] = true; p.classList.add('down'); };
  const off = () => { keys[d] = false; p.classList.remove('down'); };
  if (window.PointerEvent) { p.addEventListener('pointerdown', on); p.addEventListener('pointerup', off); p.addEventListener('pointerleave', off); p.addEventListener('pointercancel', off); }
  else { p.addEventListener('mousedown', on); p.addEventListener('mouseup', off); p.addEventListener('mouseleave', off); }
  p.addEventListener('touchstart', on, { passive: false }); p.addEventListener('touchend', off); p.addEventListener('touchcancel', off);
  p.addEventListener('contextmenu', e => e.preventDefault());
});
$('playBtn').addEventListener('click', startGame);
$('againBtn').addEventListener('click', startGame);
$('pauseBtn').addEventListener('click', () => state === 'play' ? pauseGame() : resumeGame());
$('resumeBtn').addEventListener('click', resumeGame);
$('quitBtn').addEventListener('click', quitGame);
$('muteBtn').addEventListener('click', () => { initAudio(); muted = !muted; try { localStorage.setItem('pp-muted', muted ? '1' : '0'); } catch (e) {} syncMute(); if (!muted) SFX.click(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
window.addEventListener('blur', () => { keys.l = keys.r = false; });
window.addEventListener('resize', resize);

/* ---------------- Menu icons & idle demo ---------------- */
function drawMenuIcons() {
  document.querySelectorAll('.how canvas').forEach(c => {
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    drawItem(g, c.dataset.kind, c.width / 2 - (c.dataset.kind === 'chicken' ? 6 : 0), c.height / 2 + 4, 0, 0, c.dataset.kind === 'syrup' ? 70 : 72);
  });
}
let demoT = 0;
function demo(dt) {
  time += dt; demoT -= dt;
  targetX = W / 2 + Math.sin(time * .9) * W * .25;
  plateX += (targetX - plateX) * Math.min(1, dt * 4);
  sway = Math.sin(time * 2.2) * PW * .08;
  if (stack.length < 5 && demoT <= 0) { stack.push({ off: rand(-PW * .08, PW * .08), squish: 1 }); demoT = .5; }
  for (const s of stack) s.squish = Math.max(0, s.squish - dt * 4);
  if (demoT <= 0 && items.length < 5) { spawn(); items[items.length - 1].vy *= .5; demoT = 1; }
  for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; it.y += it.vy * dt; it.rot += it.vr * dt; if (it.y > H + 80) items.splice(i, 1); }
}

/* ---------------- Loop ---------------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  if (stage.clientWidth !== W || stage.clientHeight !== H) resize();
  const fh = $('focusHint'); const needHint = state === 'play' && !document.hasFocus();
  if (fh.hidden === needHint) fh.hidden = !needHint;
  if (state === 'play') update(dt);
  else if (state === 'menu') demo(dt);
  else if (state === 'over') { time += dt; for (const p of parts) { p.t += dt; } }
  render();
  requestAnimationFrame(loop);
}

resize(); reset(); syncMute(); setBestMenu(); document.body.classList.add('menu');
drawMenuIcons();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawMenuIcons);
requestAnimationFrame(loop);
})();
