/*! © 2026 Jimothytracker.org. All rights reserved
 * Jimothy Bakes for Santa, game code, artwork and design are protected by copyright.
 * Copying, reproducing, redistributing or hosting this code elsewhere without
 * written permission from Jimothytracker.org is prohibited. */
(function(){var h=String(location.hostname).toLowerCase();if(h!=='jimothytracker.org'&&!h.endsWith('.jimothytracker.org')){location.replace('https://jimothytracker.org/');throw new Error('x')}})();
(function () {
'use strict';

var W = 960, H = 540, TAU = Math.PI * 2;
var FONT = 'Fredoka, "Trebuchet MS", system-ui, sans-serif';
var BAKE_T = 0.85;           // seconds of suspense between pressing BAKE and the result
var OVEN_X = 787, OVEN_Y = 322;
var FLOOR = 442;
var DIAL = { cx: 480, cy: 528 };

function $(id) { return document.getElementById(id); }
var canvas = $('scene');
var mainCtx = canvas.getContext('2d');
var ctx = mainCtx;
var bgCanvas = document.createElement('canvas');
var bgCtx = bgCanvas.getContext('2d');
var bgDirty = true;
var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- helpers ---------- */
function rand(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function hash(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function easeOut(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
var HEXC = {};
function hex(c) {
  var h = HEXC[c];
  if (!h) { h = [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; HEXC[c] = h; }
  return h;
}
function mix(a, b, t) {
  var A = hex(a), B = hex(b);
  return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')';
}
function fillEllipse(x, y, rx, ry, fill, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
  ctx.fillStyle = fill; ctx.fill();
}
function limb(x1, y1, x2, y2, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function rr(x, y, w, h, r) {
  var rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function tri(a, b, c, d, e, f, fill) {
  ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

/* ---------- difficulty: every round is faster and has a narrower safe zone ---------- */
function omegaFor(r) { return Math.min(1.9 + (r - 1) * 0.2, 5.2); }
function zoneWidthFor(r) { return Math.max(0.075, 0.30 - (r - 1) * 0.02); }

/* ---------- state ---------- */
var STORE_KEY = 'jimothy-cookies-best';
var G = {
  mode: 'menu', t: 0, timer: 0,
  round: 1, score: 0, best: 0, startBest: 0, newBest: false,
  phase: 0, omega: 2, wob: 0, zoneC: 0.5, zoneW: 0.3,
  pressPos: 0, hit: false, perfect: false,
  shake: 0, flash: 0, soot: 0,
  door: null, fly: null, plateShown: 0, banner: null, overShown: false, overShownAt: 0, nextSmoke: 0
};
var J = { x: 295, y: FLOOR, dx: 0, vdx: 0, hopY: 0, hx: 42, hy: -36 };
var parts = [];
var snow = [];
for (var i = 0; i < 38; i++) snow.push({ x: rand(396, 544), y: rand(72, 214), v: rand(14, 34), s: rand(0.8, 2), p: rand(0, TAU) });

try { var sb = parseInt(window.localStorage.getItem(STORE_KEY), 10); if (sb > 0) G.best = sb; } catch (e) {}
function saveBest() { try { window.localStorage.setItem(STORE_KEY, String(G.best)); } catch (e) {} }

/* ---------- audio ---------- */
var AC = null, muted = false;
function ensureAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
  return AC;
}
function tone(f, d, type, v, slide, delay) {
  var a = AC; if (!a || muted) return;
  var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, f + slide), t0 + d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(v || 0.05, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.03);
}
function noise(d, v, f) {
  var a = AC; if (!a || muted) return;
  var n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), data = b.getChannelData(0);
  for (var i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  var s = a.createBufferSource(); s.buffer = b;
  var fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f;
  var g = a.createGain(); g.gain.value = v;
  s.connect(fl); fl.connect(g); g.connect(a.destination); s.start();
}
function sfx(n) {
  if (!AC) return;
  if (n === 'press') { for (var i = 0; i < 6; i++) tone(240 + i * 45, 0.07, 'square', 0.03, 0, i * 0.12); }
  else if (n === 'win') { tone(523, 0.16, 'triangle', 0.07); tone(659, 0.16, 'triangle', 0.07, 0, 0.12); tone(784, 0.16, 'triangle', 0.07, 0, 0.24); tone(1047, 0.4, 'triangle', 0.07, 0, 0.36); }
  else if (n === 'plink') { tone(1320, 0.12, 'sine', 0.05); tone(1760, 0.18, 'sine', 0.04, 0, 0.06); }
  else if (n === 'boom') { noise(0.9, 0.5, 900); tone(130, 0.7, 'sine', 0.2, -90); }
  else if (n === 'cry') { tone(392, 0.4, 'sawtooth', 0.04, -40); tone(370, 0.4, 'sawtooth', 0.04, -40, 0.45); tone(349, 0.4, 'sawtooth', 0.04, -40, 0.9); tone(294, 0.9, 'sawtooth', 0.04, -110, 1.35); }
}

/* ---------- round setup ---------- */
function setupRound() {
  G.omega = omegaFor(G.round);
  G.zoneW = zoneWidthFor(G.round);
  var lo = G.zoneW / 2 + 0.14, hi = 1 - G.zoneW / 2 - 0.14, c, tries = 0;
  do { c = rand(lo, hi); tries++; } while (Math.abs(c - G.zoneC) < 0.16 && tries < 12);
  G.zoneC = c;
  G.phase = 0;
  G.wob = Math.min(0.55, Math.max(0, (G.round - 4) * 0.07));
}
function needlePos() {
  var ph = G.phase + G.wob * Math.sin(G.phase * 2);
  return 0.5 - 0.5 * Math.cos(ph);
}
function dialPos() {
  return (G.mode === 'play' || G.mode === 'menu') ? needlePos() : G.pressPos;
}

/* ---------- game flow ---------- */
function startGame() {
  G.mode = 'play'; G.score = 0; G.round = 1; G.timer = 0; G.soot = 0; G.shake = 0; G.flash = 0;
  G.door = null; G.fly = null; G.plateShown = 0; G.banner = null; G.newBest = false; G.startBest = G.best; G.overShown = false;
  J.dx = 0; J.vdx = 0; parts.length = 0;
  setupRound();
  el.start.hidden = true; el.over.hidden = true;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  say('Round 1. Press bake when the needle is in the green.');
}
function tryStart() {
  ensureAudio();
  if (G.mode === 'play' || G.mode === 'baking' || G.mode === 'success' || G.mode === 'explode') return;
  if (G.mode === 'over' && (!G.overShown || G.t - G.overShownAt < 0.5)) return;
  startGame();
}
function bake() {
  if (G.mode !== 'play') return;
  ensureAudio();
  G.mode = 'baking'; G.timer = 0;
  G.pressPos = needlePos();
  var off = Math.abs(G.pressPos - G.zoneC);
  G.hit = off <= G.zoneW / 2 + 0.008;
  G.perfect = G.hit && off <= G.zoneW * 0.2;
  sfx('press');
  say('Baking...');
}
function success() {
  G.mode = 'success'; G.timer = 0;
  G.score++;
  if (G.score > G.best) { G.best = G.score; saveBest(); }
  var text = G.perfect ? 'PERFECT!' : pick(['Golden brown!', 'Yummy batch!', 'Santa approves!']);
  G.banner = { text: text, col: G.perfect ? '#ffe27a' : '#fff3dc', t0: G.t, dur: 1.5 };
  var slot = Math.min(G.plateShown, 9);
  var pt = plateSlot(slot);
  G.fly = { t: -0.25, dur: 1.0, x0: 745, y0: 292, x1: pt.x, y1: pt.y };
  for (var i = 0; i < 18; i++) {
    var a = rand(0, TAU), sp = rand(60, 220);
    parts.push({ type: 'star', x: 787, y: 300, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 160, life: rand(0.6, 1.1), max: 1.1, size: rand(4, 8), col: pick(['#ffe27a', '#fff3dc', '#ffb347']) });
  }
  sfx('win');
  say((G.perfect ? 'Perfect! ' : 'Golden batch! ') + G.score + (G.score === 1 ? ' batch' : ' batches') + ' baked.');
}
function nextRound() {
  G.round++; G.mode = 'play'; G.timer = 0;
  setupRound();
  say('Round ' + G.round + '. Faster needle, smaller green zone.');
}
function explode() {
  G.mode = 'explode'; G.timer = 0;
  G.flash = 1; G.shake = 1;
  G.door = { x: 0, y: 0, vx: -540, vy: -560, rot: 0, vr: -6 };
  J.vdx = -520;
  var i, a, sp;
  for (i = 0; i < 80; i++) {
    a = rand(0, TAU); sp = rand(160, 680);
    parts.push({ type: 'spark', x: OVEN_X, y: OVEN_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 520, life: rand(0.5, 1.2), max: 1.2, size: rand(2, 5), col: pick(['#ffd34a', '#ff8a2a', '#ff4a2a', '#fff3b0']) });
  }
  for (i = 0; i < 46; i++) {
    a = (Math.random() < 0.65) ? rand(Math.PI * 0.55, Math.PI * 1.45) : rand(0, TAU); sp = rand(120, 520);
    parts.push({ type: 'soot', x: OVEN_X, y: OVEN_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g: 140, life: rand(1.2, 2.6), max: 2.6, size: rand(8, 28), col: '#0b090d' });
  }
  for (i = 0; i < 28; i++) {
    a = rand(0, TAU); sp = rand(120, 560);
    parts.push({ type: 'crumb', x: OVEN_X, y: OVEN_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: 700, life: rand(1.0, 1.8), max: 1.8, size: rand(4, 9), rot: rand(0, TAU), vr: rand(-10, 10), col: '#17110f' });
  }
  for (i = 0; i < 16; i++) {
    parts.push({ type: 'smoke', x: OVEN_X + rand(-70, 70), y: OVEN_Y + rand(-60, 40), vx: rand(-50, 50), vy: rand(-110, -30), g: 0, life: rand(1.6, 3), max: 3, size: rand(24, 44), col: '#2a262e' });
  }
  G.banner = { text: 'KA-BOOM!', col: '#ffd34a', t0: G.t, dur: 1.2, big: true };
  sfx('boom');
  setTimeout(function () { if (G.mode === 'explode' || G.mode === 'over') sfx('cry'); }, 650);
  say('Boom! The oven exploded.');
}
function flavor(score) {
  if (score === 0) return 'Not one batch. Jimothy pressed the button at the very worst moment.';
  if (score < 3) return 'Santa will get a cookie or two. Jimothy is still learning the oven.';
  if (score < 6) return 'A decent plate. The elves are mildly impressed.';
  if (score < 10) return 'That is a proper cookie plate. Santa is smiling.';
  return 'A legendary baker. Even the reindeer want some.';
}
function showOver() {
  G.mode = 'over';
  G.newBest = G.score > G.startBest;
  el.overScore.textContent = G.score;
  el.overBest.textContent = G.best;
  el.overFlavor.textContent = flavor(G.score);
  el.newBest.hidden = !(G.newBest && G.score > 0);
  el.over.hidden = false;
  G.overShown = true; G.overShownAt = G.t;
  try { $('againBtn').focus({ preventScroll: true }); } catch (e) {}
}

/* ---------- UI ---------- */
var el = {
  round: $('round'), score: $('score'), best: $('best'), bake: $('bakeBtn'), status: $('status'),
  start: $('startCard'), over: $('overCard'), overScore: $('overScore'), overBest: $('overBest'),
  overFlavor: $('overFlavor'), newBest: $('newBest'), mute: $('muteBtn')
};
var ui = { round: -1, score: -1, best: -1, enabled: null };
function say(msg) { el.status.textContent = msg; }
function renderUi() {
  if (ui.round !== G.round) { ui.round = G.round; el.round.textContent = G.round; }
  if (ui.score !== G.score) { ui.score = G.score; el.score.textContent = G.score; }
  if (ui.best !== G.best) { ui.best = G.best; el.best.textContent = G.best; }
  var on = G.mode === 'play';
  if (on !== ui.enabled) { ui.enabled = on; el.bake.disabled = !on; }
}

/* ---------- input ---------- */
function isSpace(e) { return e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar'; }
window.addEventListener('keydown', function (e) {
  if (isSpace(e) || e.code === 'Enter' || e.key === 'Enter') {
    e.preventDefault();
    if (e.repeat) return;
    if (G.mode === 'play') bake(); else tryStart();
  }
}, true);
window.addEventListener('keyup', function (e) { if (isSpace(e)) e.preventDefault(); }, true);

/* keyboard only reaches the game once the page has focus (previews and embeds may not give it) */
var focusHint = $('focusHint');
var isTouch = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
function syncFocusHint() {
  if (isTouch) { focusHint.hidden = true; return; }
  var has = true;
  try { has = document.hasFocus(); } catch (e) {}
  focusHint.hidden = has;
}
/* phones only allow sound after a touch: unlock it on the first one */
['touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, function () { ensureAudio(); }, { passive: true }); });
function grabFocus() { try { window.focus(); } catch (e) {} syncFocusHint(); }
window.addEventListener('focus', syncFocusHint);
window.addEventListener('blur', function () { setTimeout(syncFocusHint, 0); });
document.addEventListener('pointerdown', grabFocus, true);
setInterval(syncFocusHint, 700);
el.bake.addEventListener('pointerdown', function (e) {
  if (e.button !== undefined && e.button > 0) return;
  e.preventDefault(); bake();
});
el.bake.addEventListener('click', function (e) { if (e.detail === 0) bake(); });
canvas.addEventListener('pointerdown', function (e) {
  if (e.button !== undefined && e.button > 0) return;
  if (G.mode === 'play') { e.preventDefault(); bake(); }
});
$('startBtn').addEventListener('click', tryStart);
$('againBtn').addEventListener('click', tryStart);
el.mute.addEventListener('click', function () {
  muted = !muted;
  el.mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
  el.mute.textContent = muted ? 'Sound off' : 'Sound on';
  ensureAudio();
});

/* ---------- update ---------- */
function plateSlot(i) {
  var rows = [[-30, -10, 10, 30, -8], [-20, 0, 20, -18], [-10, 10, -28], [0, -38]];
  var n = 0;
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r], y = row[row.length - 1];
    for (var c = 0; c < row.length - 1; c++) { if (n === i) return { x: 170 + row[c], y: 368 + y }; n++; }
  }
  return { x: 170, y: 330 };
}
function update(dt) {
  G.t += dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 1.1);
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 3.2);
  var m = G.mode;
  if (m === 'menu') G.phase += 1.5 * dt;
  else if (m === 'play') G.phase += G.omega * dt;
  else if (m === 'baking') {
    G.timer += dt;
    if (G.timer >= BAKE_T) { if (G.hit) success(); else explode(); }
  } else if (m === 'success') {
    G.timer += dt;
    if (G.fly) {
      G.fly.t += dt;
      if (G.fly.t >= G.fly.dur) {
        G.plateShown++;
        sfx('plink');
        for (var s = 0; s < 8; s++) parts.push({ type: 'star', x: G.fly.x1, y: G.fly.y1, vx: rand(-90, 90), vy: rand(-140, -30), g: 300, life: 0.6, max: 0.6, size: rand(3, 6), col: '#ffe27a' });
        G.fly = null;
      }
    }
    if (G.timer >= 1.8) nextRound();
  } else if (m === 'explode' || m === 'over') {
    G.timer += dt;
    G.soot = easeOut((G.timer - 0.05) / 1.2);
    G.nextSmoke -= dt;
    if (G.nextSmoke <= 0 && !reduceMotion) {
      G.nextSmoke = 0.09;
      parts.push({ type: 'smoke', x: OVEN_X + rand(-80, 80), y: OVEN_Y + rand(-20, 60), vx: rand(-14, 14), vy: rand(-70, -34), g: 0, life: 2.2, max: 2.2, size: rand(14, 28), col: '#2a262e' });
    }
    if (m === 'explode' && G.timer >= 2.7) showOver();
    if (G.door) {
      var d = G.door; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 900 * dt; d.rot += d.vr * dt;
      if (d.y > 700) G.door = null;
    }
  }

  // Jimothy: recoil spring, hop and arm
  J.dx += J.vdx * dt;
  J.vdx += (-(J.dx + 6) * 60 - J.vdx * 9) * dt;
  if (m === 'explode' || m === 'over') { /* keep slight offset */ } else { J.dx *= (1 - Math.min(1, dt * 6)); }
  J.hopY = (m === 'success' && G.timer < 1.3) ? Math.abs(Math.sin(G.timer * 7)) * 15 : 0;
  var tgt = armTarget();
  var k = Math.min(1, dt * 12);
  J.hx += (tgt[0] - J.hx) * k; J.hy += (tgt[1] - J.hy) * k;

  // falling tears while crying
  if ((m === 'explode' || m === 'over') && G.timer > 0.4 && !reduceMotion) {
    if (Math.random() < dt * 22) {
      var side = Math.random() < 0.5 ? -1 : 1;
      parts.push({ type: 'tear', x: J.x + J.dx + 1.1 * (46 + side * 15), y: J.y - 1.1 * 80, vx: side * rand(20, 80), vy: rand(-60, 20), g: 700, life: 0.9, max: 0.9, size: rand(2.5, 4.5), col: '#9fd8ff' });
    }
  }
  var i;
  for (i = parts.length - 1; i >= 0; i--) {
    var p = parts[i];
    p.life -= dt; p.x += p.vx * dt; p.vy += p.g * dt; p.y += p.vy * dt;
    if (p.type === 'soot') { p.vx *= (1 - dt * 1.2); }
    if (p.type === 'crumb') p.rot += p.vr * dt;
    if (p.life <= 0 || p.y > H + 40) parts.splice(i, 1);
  }
  if (!reduceMotion) {
    for (i = 0; i < snow.length; i++) {
      var f = snow[i]; f.y += f.v * dt; f.x += Math.sin(G.t * 1.3 + f.p) * 6 * dt;
      if (f.y > 214) { f.y = 72; f.x = rand(396, 544); }
    }
  }
  renderUi();
}
function armTarget() {
  var t = G.t, m = G.mode;
  if (m === 'explode' && G.timer < 0.4) return [30, -118];
  if (m === 'explode' || m === 'over') return [60 + Math.sin(t * 9) * 4, -80 + Math.sin(t * 9) * 3];
  if (m === 'success') return [52, -112 + Math.sin(t * 10) * 6];
  if (m === 'baking') return [62, -44 + Math.sin(t * 30) * 2];
  return [42 + Math.sin(t * 1.7) * 1.5, -36 + Math.sin(t * 2.3) * 1.5];
}

/* ---------- bubbles and banners ---------- */
function bubble(text, tx, ty, o) {
  o = o || {};
  var size = o.size || 15, fill = o.fill || '#fffdf6', ink = o.ink || '#27223a';
  ctx.save();
  ctx.font = '600 ' + size + 'px ' + FONT;
  var w = Math.ceil(ctx.measureText(text).width) + 22, h = size + 16;
  var bx = clamp(tx - w / 2, 6, W - w - 6), by = clamp(ty - h - 12, 6, H - h - 6);
  ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(30,24,50,.6)'; ctx.lineWidth = 2;
  rr(bx, by, w, h, Math.min(14, h / 2)); ctx.fill(); ctx.stroke();
  var tailX = clamp(tx, bx + 14, bx + w - 14);
  ctx.beginPath(); ctx.moveTo(tailX - 6, by + h - 1.5); ctx.lineTo(tx, ty); ctx.lineTo(tailX + 6, by + h - 1.5); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.beginPath(); ctx.moveTo(tailX - 6, by + h); ctx.lineTo(tx, ty); ctx.lineTo(tailX + 6, by + h); ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + w / 2, by + h / 2 + 1);
  ctx.restore();
}
function bigText(text, x, y, size, col) {
  ctx.save();
  ctx.font = '700 ' + size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(5, size / 5); ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a1612';
  ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y);
  ctx.restore();
}

/* ---------- static background ---------- */
function holly(x, y, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  fillEllipse(-9, 0, 11, 5, '#2f8f4e', -0.5); fillEllipse(9, 0, 11, 5, '#2f8f4e', 0.5);
  fillEllipse(-2, 4, 4, 4, '#d6382f'); fillEllipse(4, 5, 4, 4, '#d6382f'); fillEllipse(1, 8, 4, 4, '#e24b3e');
  ctx.restore();
}
function present(x, y, w, h, col, rib) {
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = rib; ctx.fillRect(x + w / 2 - 3, y, 6, h); ctx.fillRect(x, y + h / 2 - 3, w, 6);
  fillEllipse(x + w / 2 - 5, y - 3, 6, 4, rib, -0.4); fillEllipse(x + w / 2 + 5, y - 3, 6, 4, rib, 0.4);
}
function drawBackground() {
  var x, y, k;
  // wall
  var wg = ctx.createLinearGradient(0, 0, 0, FLOOR); wg.addColorStop(0, '#1b463a'); wg.addColorStop(1, '#2a6150');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, W, FLOOR);
  ctx.fillStyle = 'rgba(255,255,255,.035)';
  for (x = 0; x < W; x += 48) ctx.fillRect(x, 0, 24, 352);
  // chair rail and paneling
  ctx.fillStyle = '#183b31'; ctx.fillRect(0, 362, W, FLOOR - 362);
  ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 2;
  for (x = 14; x < W; x += 120) { rr(x, 376, 100, 50, 6); ctx.stroke(); }
  ctx.fillStyle = '#eadfc8'; ctx.fillRect(0, 352, W, 10);
  ctx.fillStyle = '#d9cdb2'; ctx.fillRect(0, 354, W, 2);
  ctx.fillStyle = '#eadfc8'; ctx.fillRect(0, 432, W, 10);
  // floor
  var rows = [[FLOOR, 28, 40], [FLOOR + 28, 34, 50], [FLOOR + 62, 40, 62]];
  for (k = 0; k < rows.length; k++) {
    var ry = rows[k][0], rh = rows[k][1], rw = rows[k][2], n = 0;
    for (x = -rw * (k % 2 ? 0.5 : 0); x < W; x += rw) { ctx.fillStyle = (n++ % 2) ? '#efe5cf' : '#b5453e'; ctx.fillRect(x, ry, rw + 1, rh + 1); }
  }
  var fg = ctx.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, 'rgba(0,0,0,.28)'); fg.addColorStop(1, 'rgba(0,0,0,.05)');
  ctx.fillStyle = fg; ctx.fillRect(0, FLOOR, W, H - FLOOR);

  // window
  ctx.fillStyle = '#eadfc8'; rr(386, 60, 168, 166, 8); ctx.fill();
  var sg = ctx.createLinearGradient(0, 70, 0, 215); sg.addColorStop(0, '#0e1b3d'); sg.addColorStop(1, '#2d4a86');
  ctx.fillStyle = sg; ctx.fillRect(396, 70, 148, 146);
  for (k = 0; k < 14; k++) fillEllipse(396 + hash(k + 5) * 148, 72 + hash(k + 25) * 70, 1.2, 1.2, 'rgba(255,255,255,.8)');
  fillEllipse(506, 104, 14, 14, '#f6f1d8'); fillEllipse(512, 100, 12, 12, '#1a2b5a');
  ctx.fillStyle = '#e9f0ff'; ctx.beginPath(); ctx.moveTo(396, 216); ctx.quadraticCurveTo(440, 188, 480, 200); ctx.quadraticCurveTo(515, 190, 544, 204); ctx.lineTo(544, 216); ctx.closePath(); ctx.fill();
  tri(432, 204, 442, 168, 452, 204, '#173a33'); tri(428, 190, 442, 150, 456, 190, '#1c4a3f');
  ctx.fillStyle = '#eadfc8'; ctx.fillRect(468, 70, 4, 146); ctx.fillRect(396, 140, 148, 4);
  ctx.fillRect(380, 222, 180, 10);
  ctx.fillStyle = '#b8352f'; ctx.beginPath(); ctx.moveTo(372, 52); ctx.lineTo(412, 52); ctx.quadraticCurveTo(400, 140, 410, 226); ctx.lineTo(372, 226); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(568, 52); ctx.lineTo(528, 52); ctx.quadraticCurveTo(540, 140, 530, 226); ctx.lineTo(568, 226); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(388, 56, 4, 168); ctx.fillRect(548, 56, 4, 168);
  ctx.fillStyle = '#f2c230'; fillEllipse(402, 148, 5, 5, '#f2c230'); fillEllipse(538, 148, 5, 5, '#f2c230');

  // garland swags (lights are drawn live)
  ctx.lineCap = 'round';
  for (k = 0; k < 4; k++) {
    ctx.beginPath();
    for (x = 0; x <= 240; x += 12) { var gy = 34 + 24 * Math.sin(Math.PI * x / 240); if (x === 0) ctx.moveTo(k * 240 + x, gy); else ctx.lineTo(k * 240 + x, gy); }
    ctx.strokeStyle = '#17653c'; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = '#2f9a5c'; ctx.lineWidth = 6; ctx.setLineDash([5, 9]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (k = 0; k <= 4; k++) { var bxx = k * 240; fillEllipse(bxx - 7, 34, 9, 6, '#d6382f', -0.5); fillEllipse(bxx + 7, 34, 9, 6, '#d6382f', 0.5); fillEllipse(bxx, 34, 4, 4, '#a92b25'); }

  // wreath over the oven
  for (k = 0; k < 30; k++) { var wa = k / 30 * TAU; fillEllipse(OVEN_X + Math.cos(wa) * 32, 92 + Math.sin(wa) * 32, 10, 6, k % 2 ? '#2f8f4e' : '#1f6e3b', wa + 1.57); }
  for (k = 0; k < 9; k++) { var ba = k * 0.7; fillEllipse(OVEN_X + Math.cos(ba) * 32, 92 + Math.sin(ba) * 32, 3, 3, '#d6382f'); }
  fillEllipse(OVEN_X - 9, 124, 12, 7, '#d6382f', -0.5); fillEllipse(OVEN_X + 9, 124, 12, 7, '#d6382f', 0.5); fillEllipse(OVEN_X, 124, 5, 5, '#a92b25');

  // christmas tree
  var tops = [140, 180, 225, 278], bots = [210, 262, 322, 392], hws = [28, 40, 54, 66];
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(62, 388, 16, 54);
  for (k = tops.length - 1; k >= 0; k--) { tri(70, tops[k], 70 - hws[k], bots[k], 70 + hws[k], bots[k], k % 2 ? '#1f7a45' : '#27904f'); }
  var orn = [[60, 196, '#d6382f'], [82, 238, '#f2c230'], [48, 252, '#4aa3df'], [92, 300, '#d6382f'], [56, 312, '#f2c230'], [78, 350, '#4aa3df'], [40, 366, '#d6382f'], [100, 380, '#f2c230'], [66, 380, '#d6382f'], [72, 160, '#4aa3df']];
  for (k = 0; k < orn.length; k++) { fillEllipse(orn[k][0], orn[k][1], 5.5, 5.5, orn[k][2]); fillEllipse(orn[k][0] - 1.6, orn[k][1] - 1.8, 1.6, 1.6, 'rgba(255,255,255,.7)'); }
  present(8, 412, 30, 28, '#d6382f', '#f2c230'); present(42, 420, 26, 20, '#2f7fbf', '#f6efe0'); present(76, 408, 34, 32, '#f2c230', '#d6382f');

  // side table for Santa's plate
  ctx.fillStyle = '#7e5233'; ctx.fillRect(134, 380, 6, 66); ctx.fillRect(218, 380, 6, 66);
  ctx.fillStyle = '#9a6a43'; rr(124, 372, 112, 12, 3); ctx.fill();
  ctx.fillStyle = '#b3835a'; ctx.fillRect(126, 372, 108, 3);
  ctx.fillStyle = '#f3ead6'; rr(150, 392, 60, 24, 3); ctx.fill();
  ctx.fillStyle = '#b8352f'; ctx.font = '600 11px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('For Santa', 180, 405);
  // milk glass
  ctx.fillStyle = 'rgba(210,235,255,.35)'; ctx.beginPath(); ctx.moveTo(207, 340); ctx.lineTo(229, 340); ctx.lineTo(226, 372); ctx.lineTo(210, 372); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbfbff'; ctx.beginPath(); ctx.moveTo(208.5, 349); ctx.lineTo(227.5, 349); ctx.lineTo(225.5, 372); ctx.lineTo(210.5, 372); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(207, 340); ctx.lineTo(210, 372); ctx.lineTo(226, 372); ctx.lineTo(229, 340); ctx.stroke();
  // plate
  fillEllipse(170, 372, 52, 8, '#d9d6e2'); fillEllipse(170, 370, 48, 6.5, '#f7f6fb'); fillEllipse(170, 370, 36, 4.5, '#eceaf3');
}

/* ---------- cookies ---------- */
function cookiePlate(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  fillEllipse(0, 1, r, r * 0.86, '#9c5f27');
  fillEllipse(0, 0, r * 0.9, r * 0.76, '#d79a46');
  fillEllipse(-r * 0.25, -r * 0.2, r * 0.3, r * 0.2, 'rgba(255,230,170,.5)');
  fillEllipse(-r * 0.3, r * 0.05, 2, 1.6, '#4a2a18'); fillEllipse(r * 0.3, -r * 0.1, 2, 1.6, '#4a2a18'); fillEllipse(r * 0.05, r * 0.3, 2, 1.6, '#4a2a18');
  ctx.restore();
}
function drawPlateCookies() {
  var n = Math.min(G.plateShown, 10);
  for (var i = 0; i < n; i++) { var p = plateSlot(i); cookiePlate(p.x, p.y, 11, (i * 1.3) % 1); }
  if (G.plateShown > 10) bigText('x' + G.plateShown, 170, 332, 20, '#ffe27a');
  if (G.fly) {
    var f = G.fly, t = clamp(f.t / f.dur, 0, 1);
    if (f.t >= 0) {
      var x = lerp(f.x0, f.x1, easeOut(t) * 0.35 + t * 0.65), y = lerp(f.y0, f.y1, t) - Math.sin(Math.PI * t) * 190;
      cookiePlate(x, y, lerp(17, 11, t), t * 9);
    }
  }
}

/* ---------- oven ---------- */
function ovenHeat() {
  var m = G.mode;
  if (m === 'baking') return G.hit ? lerp(0.55, 0.85, G.timer / BAKE_T) : lerp(0.6, 1.3, G.timer / BAKE_T);
  if (m === 'success') return 0.5;
  return 0.18 + 0.78 * dialPos();
}
function cookieTone(b) {
  var m = G.mode;
  if (m === 'success' || (m === 'baking' && G.hit)) return mix('#e8cf9c', '#c98a3b', b);
  if (m === 'baking') {
    var c = mix('#e8cf9c', '#c98a3b', Math.min(1, b * 2));
    return b > 0.4 ? mix('#c98a3b', '#15100e', clamp((b - 0.4) / 0.6, 0, 1)) : c;
  }
  return '#e8cf9c';
}
function drawOven() {
  var s = G.soot, m = G.mode, blown = (m === 'explode' || m === 'over');
  var sx = 0;
  if (m === 'baking') sx = Math.sin(G.timer * (G.hit ? 35 : 75)) * (G.hit ? 0.6 : 0.6 + G.timer * 2.6);
  ctx.save(); ctx.translate(sx, 0);
  var RED = mix('#c9433b', '#23161a', s), RED_D = mix('#9f2f2c', '#1a1013', s), CREAM = mix('#f3ead6', '#2c2630', s), CH = mix('#c9ced8', '#3a3844', s);
  fillEllipse(OVEN_X, FLOOR + 2, 160, 10, 'rgba(0,0,0,.32)');
  ctx.fillStyle = RED; rr(650, 150, 275, 292, 14); ctx.fill();
  ctx.fillStyle = CREAM; rr(640, 138, 295, 18, 7); ctx.fill();
  ctx.fillStyle = RED_D; rr(662, 162, 251, 50, 8); ctx.fill();
  for (var k = 0; k < 3; k++) { fillEllipse(698 + k * 52, 187, 12, 12, CREAM); ctx.strokeStyle = RED_D; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(698 + k * 52, 187); ctx.lineTo(698 + k * 52 + 4, 179); ctx.stroke(); }
  ctx.fillStyle = '#0d1512'; rr(836, 171, 66, 32, 5); ctx.fill();
  ctx.fillStyle = mix('#7dffb2', '#1d2f27', s); ctx.font = '700 17px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('12:24', 869, 188);

  if (!blown) {
    ctx.fillStyle = CREAM; rr(668, 224, 239, 200, 12); ctx.fill();
    ctx.fillStyle = '#25252b'; rr(688, 244, 199, 120, 10); ctx.fill();
    // window interior
    var h = ovenHeat(), hc = clamp(h, 0, 1);
    ctx.save(); rr(694, 250, 187, 108, 7); ctx.clip();
    var glow = mix('#2a1812', '#ffb04a', hc);
    if (h > 1) glow = mix('#ffb04a', '#fff1c8', clamp((h - 1) / 0.35, 0, 1));
    var ig = ctx.createLinearGradient(0, 250, 0, 358); ig.addColorStop(0, '#1a0f0b'); ig.addColorStop(1, glow);
    ctx.fillStyle = ig; ctx.fillRect(694, 250, 187, 108);
    ctx.strokeStyle = mix('#4a2018', '#ff6a2a', hc); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(704, 262); ctx.lineTo(870, 262); ctx.stroke();
    var b = m === 'baking' ? G.timer / BAKE_T : (m === 'success' ? 1 : 0), tone2 = cookieTone(b), n = 0;
    for (var tr = 0; tr < 2; tr++) {
      var ty = tr ? 300 : 340;
      ctx.fillStyle = '#9aa0ad'; rr(704, ty, 168, 6, 2); ctx.fill();
      for (var c = 0; c < 3; c++) {
        var idx = n++;
        if (idx === 3 && (G.fly || G.plateShown > 0 || m === 'success') && (m === 'success' && G.fly && G.fly.t >= 0)) continue;
        var cx = 735 + c * 52, cy = ty - 8;
        fillEllipse(cx, cy, 19, 9, tone2);
        fillEllipse(cx - 5, cy - 3, 8, 3, 'rgba(255,240,200,' + (0.25 * (b > 0 ? 1 : 0.5)) + ')');
        if (b > 0.5 && !(m === 'baking' && !G.hit && b > 0.8)) { fillEllipse(cx - 6, cy - 1, 1.8, 1.4, '#3b2314'); fillEllipse(cx + 5, cy + 1, 1.8, 1.4, '#3b2314'); fillEllipse(cx + 1, cy - 4, 1.6, 1.3, '#3b2314'); }
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.moveTo(710, 250); ctx.lineTo(760, 250); ctx.lineTo(720, 358); ctx.lineTo(694, 358); ctx.lineTo(694, 300); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = CH; rr(700, 229, 175, 9, 4); ctx.fill();
    ctx.fillStyle = RED_D; rr(688, 376, 199, 34, 8); ctx.fill();
    ctx.fillStyle = mix('#f3ead6', '#5a5560', s); ctx.font = '600 13px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SANTA-MATIC 3000', 787, 393);
  } else {
    // blown-open cavity
    ctx.fillStyle = '#150e0d'; rr(668, 224, 239, 200, 12); ctx.fill();
    var og = ctx.createRadialGradient(787, 400, 4, 787, 400, 130); og.addColorStop(0, 'rgba(255,140,40,.55)'); og.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = og; ctx.fillRect(668, 224, 239, 200);
    for (var f = 0; f < 7; f++) {
      var fx = 690 + f * 34, fh = 38 + 22 * Math.sin(G.t * 9 + f * 1.7) + (f % 2) * 10;
      ctx.beginPath(); ctx.moveTo(fx - 13, 420); ctx.quadraticCurveTo(fx - 6, 420 - fh * 0.55, fx + Math.sin(G.t * 7 + f) * 5, 420 - fh); ctx.quadraticCurveTo(fx + 8, 420 - fh * 0.5, fx + 13, 420); ctx.closePath();
      ctx.fillStyle = '#ff7a1c'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(fx - 6, 420); ctx.quadraticCurveTo(fx - 2, 420 - fh * 0.35, fx + Math.sin(G.t * 7 + f) * 3, 420 - fh * 0.62); ctx.quadraticCurveTo(fx + 4, 420 - fh * 0.3, fx + 6, 420); ctx.closePath();
      ctx.fillStyle = '#ffd34a'; ctx.fill();
    }
  }
  ctx.restore();
}
function drawDoor() {
  if (!G.door) return;
  var d = G.door, s = G.soot;
  ctx.save();
  ctx.translate(787 + d.x, 322 + d.y); ctx.rotate(d.rot); ctx.translate(-787, -322);
  ctx.fillStyle = mix('#f3ead6', '#2c2630', s * 0.8); rr(668, 224, 239, 200, 12); ctx.fill();
  ctx.fillStyle = '#1d1b20'; rr(688, 244, 199, 120, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(730, 250); ctx.lineTo(770, 300); ctx.lineTo(752, 330); ctx.moveTo(770, 300); ctx.lineTo(830, 290); ctx.stroke();
  ctx.fillStyle = '#c9ced8'; rr(700, 229, 175, 9, 4); ctx.fill();
  ctx.restore();
}

/* ---------- dial ---------- */
var BAND = [[0, '#6aa8e8'], [0.3, '#b7d6e8'], [0.5, '#efe3c0'], [0.72, '#f3b36a'], [1, '#e2493a']];
function bandColor(t) {
  for (var i = 1; i < BAND.length; i++) {
    if (t <= BAND[i][0]) { var a = BAND[i - 1], b = BAND[i]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }
  }
  return BAND[BAND.length - 1][1];
}
function ang(p) { return p * Math.PI - Math.PI; }
function arcBand(p0, p1, r, w, col) {
  ctx.beginPath(); ctx.arc(DIAL.cx, DIAL.cy, r, ang(p0), ang(p1));
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.stroke();
}
function drawDial() {
  var cx = DIAL.cx, cy = DIAL.cy, i;
  // housing
  ctx.beginPath(); ctx.arc(cx, cy, 164, Math.PI, 0); ctx.lineTo(cx + 164, H); ctx.lineTo(cx - 164, H); ctx.closePath();
  var hg = ctx.createLinearGradient(0, cy - 164, 0, H); hg.addColorStop(0, '#4a3329'); hg.addColorStop(1, '#2e2019');
  ctx.fillStyle = hg; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 164, Math.PI, 0); ctx.strokeStyle = '#e0b04c'; ctx.lineWidth = 5; ctx.stroke();
  holly(cx - 128, cy - 108, 1); holly(cx + 128, cy - 108, -1);
  // face
  ctx.beginPath(); ctx.arc(cx, cy, 152, Math.PI, 0); ctx.lineTo(cx + 152, H); ctx.lineTo(cx - 152, H); ctx.closePath();
  ctx.fillStyle = '#f7efdc'; ctx.fill();
  // heat band
  var N = 56;
  for (i = 0; i < N; i++) arcBand(i / N, (i + 1) / N + 0.003, 122, 34, bandColor((i + 0.5) / N));
  // safe zone
  var a = G.zoneC - G.zoneW / 2, b = G.zoneC + G.zoneW / 2;
  var pulse = (G.mode === 'play' || G.mode === 'menu') ? Math.sin(G.t * 6) * 1.5 : 0;
  arcBand(a, b, 122, 52 + pulse, '#ffffff');
  arcBand(a, b, 122, 46 + pulse, '#2fbf71');
  var ca = ang(G.zoneC);
  ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(cx + Math.cos(ca) * 102, cy + Math.sin(ca) * 102); ctx.lineTo(cx + Math.cos(ca) * 144, cy + Math.sin(ca) * 144); ctx.stroke();
  // ticks
  ctx.strokeStyle = '#6b5a4a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (i = 0; i <= 20; i++) {
    var ta = ang(i / 20), len = i % 5 === 0 ? 14 : 8;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(ta) * 100, cy + Math.sin(ta) * 100); ctx.lineTo(cx + Math.cos(ta) * (100 - len), cy + Math.sin(ta) * (100 - len)); ctx.stroke();
  }
  ctx.fillStyle = '#6b5a4a'; ctx.font = '700 12px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('RAW', cx - 122, cy - 10); ctx.fillText('BURNT', cx + 122, cy - 10);
  ctx.fillText('OVEN HEAT', cx, cy - 58);
  // needle
  var p = dialPos(), na = ang(p), nx = Math.cos(na), ny = Math.sin(na), len = 134;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.moveTo(cx + nx * len + 2, cy + ny * len + 3); ctx.lineTo(cx - ny * 7 + 2, cy + nx * 7 + 3); ctx.lineTo(cx + ny * 7 + 2, cy - nx * 7 + 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d5352d';
  ctx.beginPath(); ctx.moveTo(cx + nx * len, cy + ny * len); ctx.lineTo(cx - ny * 7, cy + nx * 7); ctx.lineTo(cx - nx * 18, cy - ny * 18); ctx.lineTo(cx + ny * 7, cy - nx * 7); ctx.closePath(); ctx.fill();
  ctx.restore();
  fillEllipse(cx, cy, 15, 15, '#2b2020'); fillEllipse(cx, cy, 7, 7, '#e0b04c');
  if (G.mode === 'baking' || G.mode === 'success' || G.mode === 'explode' || G.mode === 'over') {
    ctx.beginPath(); ctx.arc(cx + nx * len, cy + ny * len, 9, 0, TAU);
    ctx.strokeStyle = G.hit ? '#2fbf71' : '#ef5a48'; ctx.lineWidth = 4; ctx.stroke();
  }
}

/* ---------- Jimothy ---------- */
function jState() {
  var m = G.mode;
  if (m === 'explode') return G.timer < 0.4 ? 'shock' : 'cry';
  if (m === 'over') return 'cry';
  if (m === 'success') return 'happy';
  if (m === 'baking') return 'worry';
  return 'idle';
}
function drawJimothy() {
  var st = jState(), s = G.soot, t = G.t;
  var FUR = mix('#9b97a6', '#2e2b36', s), FUR_D = mix('#6e6a7c', '#1f1c26', s), FUR_L = mix('#c9c5d3', '#4a4553', s);
  var MASK = mix('#2b2833', '#0c0a0f', s), PINK = mix('#f0a8b8', '#3b2a31', s), MUZ = mix('#f2f0f7', '#524c5a', s);
  var RED = mix('#d63a32', '#3a1d1f', s), WHITE = mix('#f6efe0', '#5b555f', s), LIGHT = '#f5f2ea';
  var cry = st === 'cry', shock = st === 'shock', happy = st === 'happy', worry = st === 'worry';
  var tremble = cry ? Math.sin(t * 34) * 1.2 : 0;
  var bob = Math.sin(t * 2.3) * 1.1;
  ctx.save();
  ctx.translate(J.x + J.dx + tremble, J.y - J.hopY);
  ctx.scale(1.1, 1.1);
  fillEllipse(0, 2, 60, 7, 'rgba(0,0,0,.3)');
  function leg(hx, hy, kx, ky, fx, col) { limb(hx, hy, kx, ky, 9, col); limb(kx, ky, fx, -3, 8, col); fillEllipse(fx + 3, -1, 8.5, 4.4, MASK); }
  leg(-26, -54, -38, -28, -32, FUR_D); leg(26, -52, 38, -26, 38, FUR_D);
  ctx.save(); ctx.translate(0, bob);
  // round body with arched spine, no tail
  fillEllipse(0, -66, 44, 31, FUR);
  fillEllipse(-10, -88, 34, 20, FUR, -0.12);
  fillEllipse(10, -56, 26, 18, FUR_L);
  ctx.strokeStyle = 'rgba(20,16,30,.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -76); ctx.quadraticCurveTo(-18, -114, 18, -100); ctx.stroke();
  leg(-14, -54, -26, -28, -20, FUR);
  fillEllipse(30, -78, 20, 22, FUR);
  // head, facing the player
  ctx.save(); ctx.translate(46, -90);
  var tilt = cry ? Math.sin(t * 14) * 0.03 - 0.08 : (happy ? Math.sin(t * 10) * 0.08 : Math.sin(t * 1.3) * 0.03);
  ctx.rotate(tilt);
  tri(-27, -14, -37, -40, -10, -25, FUR_D); tri(27, -14, 37, -40, 10, -25, FUR_D);
  tri(-26, -18, -32, -35, -14, -25, PINK); tri(26, -18, 32, -35, 14, -25, PINK);
  ctx.beginPath(); ctx.moveTo(-24, -18); ctx.quadraticCurveTo(0, -31, 24, -18); ctx.quadraticCurveTo(35, -10, 28, 0);
  ctx.quadraticCurveTo(14, 20, 5, 29); ctx.quadraticCurveTo(0, 33, -5, 29); ctx.quadraticCurveTo(-14, 20, -28, 0); ctx.quadraticCurveTo(-35, -10, -24, -18); ctx.closePath();
  ctx.fillStyle = FUR_L; ctx.fill();
  tri(-8, -22, 8, -22, 0, -6, MASK);
  fillEllipse(-13, -5, 14, 9.5, MASK, -0.25); fillEllipse(13, -5, 14, 9.5, MASK, 0.25); fillEllipse(0, -5, 9, 5, MASK);
  fillEllipse(0, 15, 12, 10, MUZ);
  // eyes
  var blink = (t % 3.6) < 0.11, px = clamp((dialPos() - 0.5) * 3.6, -2, 2);
  if (cry) {
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -11); ctx.lineTo(-7, -5); ctx.lineTo(-20, 1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -11); ctx.lineTo(7, -5); ctx.lineTo(20, 1); ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-25, -15); ctx.lineTo(-9, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(25, -15); ctx.lineTo(9, -22); ctx.stroke();
    // tear streams
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(side * 13, 2); ctx.quadraticCurveTo(side * 22, 14, side * 24, 34);
      ctx.strokeStyle = 'rgba(140,205,255,.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 60; ctx.stroke();
      ctx.restore();
    }
  } else if (happy) {
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-13, -3, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(13, -3, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else if (blink && !shock) {
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(-8, -4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(18, -4); ctx.stroke();
  } else {
    var er = shock ? 8.6 : (worry ? 7.4 : 6.6), pr = shock ? 1.9 : (worry ? 2.4 : 3.4);
    for (var e2 = -1; e2 <= 1; e2 += 2) {
      fillEllipse(e2 * 12.5, -5, er, er, '#ffffff');
      fillEllipse(e2 * 12.5 + px, -4 + (worry ? 0.5 : 0), pr, pr, '#15131a');
      if (!shock) fillEllipse(e2 * 12.5 + px + 1.1, -5.2, 1.1, 1.1, '#ffffff');
    }
    if (worry) {
      ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(-6, -20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(22, -16); ctx.lineTo(6, -20); ctx.stroke();
    }
  }
  // nose, mouth, whiskers
  tri(-5, 8, 5, 8, 0, 14, '#17141b'); fillEllipse(0, 9, 5.2, 3.6, '#17141b'); fillEllipse(-1.4, 8, 1.4, 1, 'rgba(255,255,255,.6)');
  if (cry) {
    var mo = 6 + 2 * Math.sin(t * 14);
    fillEllipse(0, 22, 8, mo, '#17141b'); fillEllipse(0, 22 + mo * 0.5, 5, 3, '#e0687a');
  } else if (happy) {
    ctx.beginPath(); ctx.moveTo(-9, 17); ctx.quadraticCurveTo(0, 32, 9, 17); ctx.closePath(); ctx.fillStyle = '#17141b'; ctx.fill();
    fillEllipse(0, 24, 4.5, 2.6, '#e0687a');
  } else if (shock) {
    fillEllipse(0, 22, 5, 7, '#17141b');
  } else {
    ctx.strokeStyle = '#17141b'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, 16); ctx.moveTo(-8, 18); ctx.quadraticCurveTo(-4, 23, 0, 16); ctx.quadraticCurveTo(4, 23, 8, 18); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  var droop = cry ? 5 : 0;
  for (var wk = -1; wk <= 1; wk += 2) {
    ctx.beginPath(); ctx.moveTo(wk * 12, 14); ctx.lineTo(wk * 38, 8 + droop); ctx.moveTo(wk * 12, 17); ctx.lineTo(wk * 39, 17 + droop); ctx.moveTo(wk * 12, 20); ctx.lineTo(wk * 36, 26 + droop); ctx.stroke();
  }
  if (worry) { fillEllipse(32, -18 + ((t * 20) % 8), 2.6, 4, '#8fd0ff'); }
  // santa hat
  ctx.beginPath(); ctx.moveTo(-23, -21); ctx.quadraticCurveTo(-20, -52, -44, -62); ctx.quadraticCurveTo(-4, -70, 24, -21); ctx.closePath();
  ctx.fillStyle = RED; ctx.fill();
  fillEllipse(0, -21, 29, 7.5, WHITE); fillEllipse(-44, -62, 7.5, 7.5, WHITE);
  ctx.restore(); // head
  ctx.restore(); // body bob
  // arm with oven mitt
  var sxm = 26, sym = -62 + bob, hx = J.hx, hy = J.hy;
  var elx = (sxm + hx) / 2, ely = (sym + hy) / 2 + 12;
  limb(sxm, sym, elx, ely, 10, FUR); limb(elx, ely, hx, hy, 9, FUR);
  var ma = Math.atan2(hy - ely, hx - elx);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ma);
  fillEllipse(0, 0, 12, 9.5, RED); fillEllipse(-1, -8, 5, 5.5, RED, 0.3);
  fillEllipse(-10, 0, 5, 9.5, WHITE);
  ctx.restore();
  ctx.restore();

  // speech bubbles
  if (cry && G.timer > 0.6) bubble(G.timer % 1.6 < 0.9 ? 'Waaah!' : '*sniff*', J.x + J.dx + 50, J.y - 148, { size: 15 });
  else if (worry) bubble('Please be golden...', J.x + 40, J.y - 148, { size: 14 });
  else if (happy && G.timer > 0.25) bubble('Yay!', J.x + 50, J.y - 150, { size: 15 });
}

/* ---------- soot ---------- */
var SPLATS = [];
for (var si = 0; si < 90; si++) {
  var spx = hash(si + 1) * W, spy = hash(si + 90) * H;
  SPLATS.push({ x: spx, y: spy, r: 46 + hash(si + 200) * 84, d: Math.hypot(spx - OVEN_X, spy - OVEN_Y) * 0.0011 + hash(si + 300) * 0.15,
    front: (spy > 380 && spx > 318 && spx < 642) ? 1 : 0, rot: hash(si + 400) * TAU });
}
function drawSoot(front) {
  if (G.mode !== 'explode' && G.mode !== 'over') return;
  var tt = G.timer;
  ctx.fillStyle = 'rgba(8,6,10,.95)';
  for (var i = 0; i < SPLATS.length; i++) {
    var sp = SPLATS[i];
    if (!!sp.front !== !!front) continue;
    var k = easeOut((tt - sp.d) / 0.3);
    if (k <= 0) continue;
    var r = sp.r * k;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, TAU);
    ctx.arc(sp.x + Math.cos(sp.rot) * r * 0.7, sp.y + Math.sin(sp.rot) * r * 0.7, r * 0.6, 0, TAU);
    ctx.arc(sp.x - Math.sin(sp.rot) * r * 0.65, sp.y + Math.cos(sp.rot) * r * 0.65, r * 0.55, 0, TAU);
    ctx.fill();
  }
  if (!front) { ctx.fillStyle = 'rgba(10,8,12,' + (0.5 * G.soot).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}

/* ---------- particles and lights ---------- */
function drawParticles() {
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i], a = clamp(p.life / p.max, 0, 1);
    ctx.globalAlpha = p.type === 'smoke' ? a * 0.5 : a;
    if (p.type === 'spark') { fillEllipse(p.x, p.y, p.size, p.size, p.col); }
    else if (p.type === 'soot') { fillEllipse(p.x, p.y, p.size, p.size * 0.85, p.col); }
    else if (p.type === 'smoke') { var sz = p.size * (1.6 - a * 0.6); fillEllipse(p.x, p.y, sz, sz * 0.9, p.col); }
    else if (p.type === 'tear') { fillEllipse(p.x, p.y, p.size * 0.8, p.size * 1.2, p.col); }
    else if (p.type === 'crumb') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); ctx.restore(); }
    else if (p.type === 'star') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(G.t * 4 + i); ctx.fillStyle = p.col;
      ctx.beginPath();
      for (var k = 0; k < 8; k++) { var rr2 = k % 2 ? p.size * 0.4 : p.size; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr2, Math.sin(k * Math.PI / 4) * rr2); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
function drawLights() {
  var cols = ['#ff5a4a', '#ffd34a', '#59d98e', '#5ab0ff'], n = 0;
  for (var k = 0; k < 4; k++) {
    for (var x = 20; x < 240; x += 30) {
      var gy = 34 + 24 * Math.sin(Math.PI * x / 240) + 8, tw = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(G.t * 2.4 + n * 1.3);
      var col = cols[n % 4];
      ctx.globalAlpha = 0.28 * tw; fillEllipse(k * 240 + x, gy, 11, 11, col);
      ctx.globalAlpha = 1; fillEllipse(k * 240 + x, gy, 4, 5, col);
      n++;
    }
  }
  var st = reduceMotion ? 1 : 0.7 + 0.3 * Math.sin(G.t * 3);
  ctx.save(); ctx.translate(70, 132); ctx.globalAlpha = st; ctx.fillStyle = '#ffe27a'; ctx.beginPath();
  for (var q = 0; q < 10; q++) { var rr3 = q % 2 ? 5 : 12; ctx.lineTo(Math.cos(q * Math.PI / 5 - Math.PI / 2) * rr3, Math.sin(q * Math.PI / 5 - Math.PI / 2) * rr3); }
  ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
}
function drawSnow() {
  ctx.save(); ctx.beginPath(); ctx.rect(396, 70, 148, 146); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (var i = 0; i < snow.length; i++) { ctx.beginPath(); ctx.arc(snow[i].x, snow[i].y, snow[i].s, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/* ---------- render ---------- */
function resize() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var cw = Math.max(2, Math.round((canvas.clientWidth || W) * dpr));
  if (canvas.width !== cw) {
    canvas.width = cw; canvas.height = Math.round(cw * H / W);
    bgCanvas.width = canvas.width; bgCanvas.height = canvas.height; bgDirty = true;
  }
}
function buildBg() {
  ctx = bgCtx; ctx.setTransform(bgCanvas.width / W, 0, 0, bgCanvas.width / W, 0, 0); ctx.clearRect(0, 0, W, H);
  drawBackground(); ctx = mainCtx; bgDirty = false;
}
function render() {
  resize(); if (bgDirty) buildBg();
  var k = canvas.width / W, sx = 0, sy = 0;
  if (G.shake > 0 && !reduceMotion) { sx = (Math.random() - 0.5) * G.shake * 18; sy = (Math.random() - 0.5) * G.shake * 18; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bgCanvas, sx * k, sy * k);
  ctx.setTransform(k, 0, 0, k, sx * k, sy * k);
  drawSnow(); drawLights();
  drawPlateCookies();
  drawOven();
  drawSoot(false);
  drawJimothy();
  drawDial();
  drawSoot(true);
  drawDoor();
  drawParticles();

  // banners
  var m = G.mode;
  if (m === 'baking') bubble(G.hit ? 'Baking...' : 'Baking... hmm...', OVEN_X, 138, { size: 16, fill: G.hit ? '#fffdf6' : '#ffe3b0' });
  if (G.banner) {
    var bt = (G.t - G.banner.t0) / G.banner.dur;
    if (bt >= 1) G.banner = null;
    else {
      ctx.globalAlpha = clamp((1 - bt) * 2.2, 0, 1);
      bigText(G.banner.text, G.banner.big ? 480 : OVEN_X, (G.banner.big ? 200 : 118) - bt * 24, G.banner.big ? 78 : 42, G.banner.col);
      ctx.globalAlpha = 1;
    }
  }
  if (G.flash > 0) {
    ctx.fillStyle = 'rgba(255,236,190,' + clamp(G.flash, 0, 1).toFixed(3) + ')'; ctx.fillRect(-20, -20, W + 40, H + 40);
  }
}

/* ---------- boot ---------- */
setupRound();
grabFocus();
if (window.ResizeObserver) { new ResizeObserver(function () { resize(); }).observe(canvas); }
window.addEventListener('resize', resize);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { bgDirty = true; });
var last = performance.now();
function frame(now) {
  var dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
