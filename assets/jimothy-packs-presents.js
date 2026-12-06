if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(function () {
'use strict';

var W = 960, H = 540, TAU = Math.PI * 2;
var FLOORY = 462, BELT_Y = 482, TOTAL = 300;
var FONT = 'Fredoka, "Trebuchet MS", system-ui, sans-serif';
var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
var ITEMS = [
  { e: '🧸', n: 'Teddy bear' }, { e: '🚂', n: 'Toy train' }, { e: '📚', n: 'Storybook' }, { e: '⚽', n: 'Soccer ball' },
  { e: '🦆', n: 'Rubber duck' }, { e: '🤖', n: 'Robot' }, { e: '🪁', n: 'Kite' }, { e: '🧦', n: 'Warm socks' }
];
var WRAPS = [['#d6382f', '#ffe27a'], ['#2f7fbf', '#f6efe0'], ['#2f9a5c', '#ffd34a'], ['#8e4fb3', '#ffb7d5'], ['#f2a23a', '#d6382f']];
var BOX = { x: 420, w: 160, top: 352, bottom: 396 };

function $(id) { return document.getElementById(id); }
var canvas = $('scene');
var mainCtx = canvas.getContext('2d');
var ctx = mainCtx;
var bgCanvas = document.createElement('canvas');
var bgCtx = bgCanvas.getContext('2d');
var bgDirty = true;
var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var isTouch = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);

/* ---------- helpers ---------- */
function rand(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function hash(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function easeOut(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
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
function emoji(ch, x, y, size) {
  ctx.font = size + 'px ' + EMOJI_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000'; ctx.fillText(ch, x, y);
}

/* ---------- state ---------- */
var STORE_KEY = 'jimothy-presents-best';
var G = {
  mode: 'menu', t: 0, timer: 0, timeLeft: TOTAL,
  packed: 0, delivered: 0, best: 0, startBest: 0, newBest: false,
  order: [], box: [], wrong: false, missing: [],
  shakeBox: 0, banner: null, overShown: false, overShownAt: 0, lastTick: -1, wrapCount: 0
};
var J = { x: 270, hopY: 0, hx: 42, hy: -36, happyUntil: 0, hmmUntil: 0, reachUntil: 0 };
var presents = [];
var parts = [];
var elfUntil = 0;
var ELVES = [
  { x: 90, skin: '#f1c9a5', tun: '#2f9a5c', hat: '#d6382f', ph: 0 },
  { x: 712, skin: '#d9a37a', tun: '#d6382f', hat: '#2f9a5c', ph: 1.7 },
  { x: 760, skin: '#f4d2b4', tun: '#2f7fbf', hat: '#f2c230', ph: 3.1 }
];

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
function sfx(n) {
  if (!AC) return;
  if (n === 'add') tone(520, 0.08, 'triangle', 0.05, 220);
  else if (n === 'remove') tone(440, 0.07, 'triangle', 0.04, -140);
  else if (n === 'wrap') { tone(523, 0.14, 'triangle', 0.07); tone(659, 0.14, 'triangle', 0.07, 0, 0.09); tone(784, 0.2, 'triangle', 0.07, 0, 0.18); }
  else if (n === 'buzz') { tone(190, 0.18, 'sawtooth', 0.06, -50); tone(170, 0.22, 'sawtooth', 0.06, -50, 0.2); }
  else if (n === 'tick') tone(900, 0.05, 'square', 0.03);
  else if (n === 'deliver') tone(1320, 0.1, 'sine', 0.04, 300);
  else if (n === 'horn') { tone(392, 0.2, 'triangle', 0.08); tone(523, 0.2, 'triangle', 0.08, 0, 0.18); tone(659, 0.2, 'triangle', 0.08, 0, 0.36); tone(784, 0.6, 'triangle', 0.08, 0, 0.54); }
}

/* ---------- UI ---------- */
var el = {
  clock: $('clock'), fill: $('timeFill'), packed: $('packed'), best: $('best'), order: $('order'), shelf: $('shelf'),
  msg: $('msg'), status: $('status'), pack: $('packBtn'), clear: $('clearBtn'), mute: $('muteBtn'),
  start: $('startCard'), over: $('overCard'), overScore: $('overScore'), overBest: $('overBest'), overLabel: $('overLabel'),
  overFlavor: $('overFlavor'), newBest: $('newBest'), focusHint: $('focusHint')
};
var shelfBtns = [];
(function buildShelf() {
  var html = '';
  for (var i = 0; i < ITEMS.length; i++) {
    html += '<button class="item" type="button" data-id="' + i + '" aria-pressed="false" disabled>' +
      '<span class="key" aria-hidden="true">' + (i + 1) + '</span><span class="emo" aria-hidden="true">' + ITEMS[i].e + '</span><span class="nm">' + ITEMS[i].n + '</span></button>';
  }
  el.shelf.innerHTML = html;
  shelfBtns = Array.prototype.slice.call(el.shelf.querySelectorAll('.item'));
})();
function say(msg) { el.status.textContent = msg; }
function setMsg(text, bad) { el.msg.textContent = text; el.msg.className = bad ? 'msg bad' : 'msg'; }
function boxHas(id) { for (var i = 0; i < G.box.length; i++) if (G.box[i].id === id) return i; return -1; }
function renderOrder() {
  if (!G.order.length) { el.order.innerHTML = '<li class="placeholder">Press Start to get the first order.</li>'; return; }
  var html = '';
  for (var i = 0; i < G.order.length; i++) {
    var id = G.order[i], cls = 'chip';
    if (boxHas(id) >= 0) cls += ' got'; else if (G.wrong && G.missing.indexOf(id) >= 0) cls += ' missing';
    html += '<li class="' + cls + '"><span class="emo" aria-hidden="true">' + ITEMS[id].e + '</span><span class="nm">' + ITEMS[id].n + '</span><span class="tick" aria-hidden="true">✓</span></li>';
  }
  el.order.innerHTML = html;
}
function renderShelf() {
  var on = G.mode === 'play';
  for (var i = 0; i < shelfBtns.length; i++) {
    var inb = boxHas(i) >= 0, extra = G.wrong && inb && G.order.indexOf(i) < 0;
    shelfBtns[i].setAttribute('aria-pressed', inb ? 'true' : 'false');
    shelfBtns[i].className = 'item' + (extra ? ' bad' : '');
    shelfBtns[i].disabled = !on;
  }
  el.pack.disabled = !(on && G.box.length > 0);
  el.clear.disabled = !(on && G.box.length > 0);
}
function renderClock() {
  var s = Math.max(0, Math.ceil(G.timeLeft)), m = Math.floor(s / 60), r = s % 60;
  el.clock.textContent = m + ':' + (r < 10 ? '0' : '') + r;
  var cls = G.timeLeft <= 10 ? ' crit' : (G.timeLeft <= 30 ? ' warn' : '');
  el.clock.className = 'clock' + cls; el.fill.className = cls.trim();
  el.fill.style.transform = 'scaleX(' + clamp(G.timeLeft / TOTAL, 0, 1).toFixed(4) + ')';
}
function renderScores() { el.packed.textContent = G.packed; el.best.textContent = G.best; }

/* ---------- orders and packing ---------- */
function sizeFor(n) { return n < 2 ? 2 : (n < 6 ? 3 : (n < 12 ? 4 : 5)); }
function newOrder() {
  var prev = G.order.join(','), k = sizeFor(G.packed), ids, tries = 0;
  do {
    var pool = [0, 1, 2, 3, 4, 5, 6, 7];
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
    ids = pool.slice(0, k).sort(function (a, b) { return a - b; });
    tries++;
  } while (ids.join(',') === prev && tries < 12);
  G.order = ids; G.box = []; G.wrong = false; G.missing = [];
  renderOrder(); renderShelf();
  var names = ids.map(function (id) { return ITEMS[id].n; }).join(', ');
  say('New order: ' + names + '.');
}
function toggleItem(id) {
  if (G.mode !== 'play' || id < 0 || id >= ITEMS.length) return;
  ensureAudio();
  var idx = boxHas(id);
  if (idx >= 0) { G.box.splice(idx, 1); sfx('remove'); }
  else { G.box.push({ id: id, t0: G.t }); sfx('add'); J.reachUntil = G.t + 0.35; }
  if (G.wrong) { G.wrong = false; G.missing = []; }
  setMsg(G.box.length ? 'Press Pack it! when the box matches the order.' : 'Tap items to put them in the box.');
  renderOrder(); renderShelf();
}
function clearBox() {
  if (G.mode !== 'play' || !G.box.length) return;
  G.box = []; G.wrong = false; G.missing = []; sfx('remove');
  setMsg('Box emptied. Tap items to fill it.');
  renderOrder(); renderShelf();
}
function submitBox() {
  if (G.mode !== 'play') return;
  ensureAudio();
  if (!G.box.length) { setMsg('The box is empty. Add some items first.', true); return; }
  var have = G.box.map(function (b) { return b.id; }).sort(function (a, b) { return a - b; });
  var ok = have.join(',') === G.order.join(',');
  if (ok) { wrapSuccess(); return; }
  var missing = G.order.filter(function (id) { return have.indexOf(id) < 0; });
  var extra = have.filter(function (id) { return G.order.indexOf(id) < 0; });
  G.wrong = true; G.missing = missing; G.shakeBox = 0.5; J.hmmUntil = G.t + 1.2;
  var bits = [];
  if (missing.length) bits.push(missing.length + ' missing');
  if (extra.length) bits.push(extra.length + ' not on the order');
  setMsg('The box will not close yet: ' + bits.join(' and ') + '. Fix it and pack again.', true);
  say('Not quite. ' + bits.join(' and ') + '.');
  sfx('buzz');
  renderOrder(); renderShelf();
}
function wrapSuccess() {
  G.packed++;
  if (G.packed > G.best) { G.best = G.packed; saveBest(); }
  var c = G.wrapCount++ % WRAPS.length;
  presents.push({ x: BOX.x + BOX.w / 2, y: BOX.top + 6, x0: BOX.x + BOX.w / 2, y0: BOX.top + 6, x1: 610, y1: BELT_Y, t: 0, state: 'fly', col: c, rot: 0 });
  for (var i = 0; i < 16; i++) {
    var a = rand(0, TAU), sp = rand(60, 240);
    parts.push({ type: 'star', x: BOX.x + BOX.w / 2, y: BOX.top, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: 380, life: rand(0.5, 0.9), max: 0.9, size: rand(3, 7), col: pick(['#ffe27a', '#fff3dc', '#ffb347', '#ff8fb1']) });
  }
  G.banner = { text: '+1 present!', col: '#ffe27a', t0: G.t, dur: 1.1, x: BOX.x + BOX.w / 2, y: 300 };
  J.happyUntil = G.t + 0.9; elfUntil = G.t + 0.9;
  sfx('wrap');
  setMsg('Wrapped! ' + G.packed + (G.packed === 1 ? ' present' : ' presents') + ' packed.');
  renderScores();
  newOrder();
}
function startGame() {
  G.mode = 'play'; G.timeLeft = TOTAL; G.packed = 0; G.delivered = 0; G.timer = 0; G.order = []; G.box = [];
  G.wrong = false; G.shakeBox = 0; G.banner = null; G.newBest = false; G.startBest = G.best; G.overShown = false; G.lastTick = -1; G.wrapCount = 0;
  presents.length = 0; parts.length = 0; J.hopY = 0;
  el.start.hidden = true; el.over.hidden = true;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  renderScores(); renderClock(); newOrder();
  setMsg('Read the order, then tap the matching items.');
}
function tryStart() {
  ensureAudio();
  if (G.mode === 'play' || G.mode === 'cheer') return;
  if (G.mode === 'over' && (!G.overShown || G.t - G.overShownAt < 0.5)) return;
  startGame();
}
function timeUp() {
  G.mode = 'cheer'; G.timer = 0; G.timeLeft = 0;
  G.banner = { text: "TIME'S UP!", col: '#ffe27a', t0: G.t, dur: 1.8, x: 480, y: 190, big: true };
  var cols = ['#ff5c5c', '#ffc94d', '#4fd18b', '#5aa9ff', '#ff8fd0', '#ffffff'];
  for (var i = 0; i < 120; i++) {
    parts.push({ type: 'confetti', x: rand(0, W), y: rand(-200, -10), vx: rand(-40, 40), vy: rand(60, 200), g: 40, life: rand(2.4, 4), max: 4, size: rand(5, 10), rot: rand(0, TAU), vr: rand(-8, 8), col: pick(cols) });
  }
  sfx('horn');
  renderClock(); renderShelf();
  setMsg("Time's up!");
  say("Time's up! Jimothy packed " + G.packed + (G.packed === 1 ? ' present.' : ' presents.'));
}
function flavor(n) {
  if (n === 0) return 'Not one present. The elves are sure Jimothy was just warming up.';
  if (n < 6) return 'A cozy start. The elves gave Jimothy a gold star sticker.';
  if (n < 12) return 'Nice work. The sleigh is filling up.';
  if (n < 20) return 'Speedy! The elves want Jimothy on the permanent crew.';
  return 'Legendary. Even Santa checked the clock twice.';
}
function showOver() {
  G.mode = 'over';
  G.newBest = G.packed > G.startBest;
  el.overScore.textContent = G.packed;
  el.overLabel.textContent = G.packed === 1 ? 'present packed' : 'presents packed';
  el.overBest.textContent = G.best;
  el.overFlavor.textContent = flavor(G.packed);
  el.newBest.hidden = !(G.newBest && G.packed > 0);
  el.over.hidden = false;
  G.overShown = true; G.overShownAt = G.t;
  try { $('againBtn').focus({ preventScroll: true }); } catch (e) {}
}

/* ---------- input ---------- */
function isSpace(e) { return e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar'; }
window.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var enter = e.code === 'Enter' || e.key === 'Enter', k = e.key;
  if (isSpace(e) || enter) {
    e.preventDefault();
    if (e.repeat) return;
    if (G.mode === 'play') submitBox(); else tryStart();
  } else if (G.mode === 'play') {
    var d = parseInt(k, 10);
    if (d >= 1 && d <= 8) { e.preventDefault(); if (!e.repeat) toggleItem(d - 1); }
    else if (k === 'Backspace' || k === 'Delete' || k === 'Escape') { e.preventDefault(); clearBox(); }
  }
}, true);
window.addEventListener('keyup', function (e) { if (isSpace(e)) e.preventDefault(); }, true);
function fast(btn, fn) {
  btn.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    e.preventDefault(); fn();
  });
  btn.addEventListener('click', function (e) { if (e.detail === 0) fn(); });
}
shelfBtns.forEach(function (b) { fast(b, function () { toggleItem(parseInt(b.getAttribute('data-id'), 10)); }); });
fast(el.pack, submitBox);
fast(el.clear, clearBox);
$('startBtn').addEventListener('click', tryStart);
$('againBtn').addEventListener('click', tryStart);
el.mute.addEventListener('click', function () {
  muted = !muted;
  el.mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
  el.mute.textContent = muted ? 'Sound off' : 'Sound on';
  ensureAudio();
});
['touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, function () { ensureAudio(); }, { passive: true }); });
function syncFocusHint() {
  if (isTouch) { el.focusHint.hidden = true; return; }
  var has = true; try { has = document.hasFocus(); } catch (e) {}
  el.focusHint.hidden = has;
}
function grabFocus() { try { window.focus(); } catch (e) {} syncFocusHint(); }
window.addEventListener('focus', syncFocusHint);
window.addEventListener('blur', function () { setTimeout(syncFocusHint, 0); });
document.addEventListener('pointerdown', grabFocus, true);
setInterval(syncFocusHint, 700);

/* ---------- update ---------- */
function update(dt) {
  G.t += dt;
  if (G.shakeBox > 0) G.shakeBox = Math.max(0, G.shakeBox - dt);
  var m = G.mode;
  if (m === 'play') {
    G.timeLeft -= dt;
    var sec = Math.ceil(G.timeLeft);
    if (sec !== G.lastTick) {
      G.lastTick = sec; renderClock();
      if (sec <= 10 && sec > 0) sfx('tick');
      if (sec === 60 || sec === 30 || sec === 10) say(sec + ' seconds left.');
    }
    if (G.timeLeft <= 0) timeUp();
  } else if (m === 'cheer') {
    G.timer += dt;
    if (G.timer >= 2.8) showOver();
  }

  J.hopY = m === 'cheer' || m === 'over' ? Math.abs(Math.sin(G.t * 6.5)) * 46 : (G.t < J.happyUntil ? Math.abs(Math.sin((J.happyUntil - G.t) * 9)) * 12 : 0);
  var tgt = armTarget(), k = Math.min(1, dt * 12);
  J.hx += (tgt[0] - J.hx) * k; J.hy += (tgt[1] - J.hy) * k;

  var i;
  for (i = presents.length - 1; i >= 0; i--) {
    var p = presents[i];
    if (p.state === 'fly') {
      p.t += dt / 0.5; var q = clamp(p.t, 0, 1);
      p.x = lerp(p.x0, p.x1, easeOut(q) * 0.4 + q * 0.6); p.y = lerp(p.y0, p.y1, q) - Math.sin(Math.PI * q) * 95; p.rot = q * 0.5;
      if (p.t >= 1) { p.state = 'belt'; p.y = BELT_Y; p.rot = 0; }
    } else {
      p.x += 140 * dt;
      if (p.x >= 812) {
        G.delivered++; sfx('deliver');
        for (var s = 0; s < 6; s++) parts.push({ type: 'star', x: 815, y: 410, vx: rand(-60, 60), vy: rand(-160, -60), g: 400, life: 0.5, max: 0.5, size: rand(3, 5), col: '#ffe27a' });
        presents.splice(i, 1);
      }
    }
  }
  for (i = parts.length - 1; i >= 0; i--) {
    var a = parts[i];
    a.life -= dt; a.x += a.vx * dt; a.vy += a.g * dt; a.y += a.vy * dt;
    if (a.rot !== undefined) a.rot += (a.vr || 0) * dt;
    if (a.life <= 0 || a.y > H + 40) parts.splice(i, 1);
  }
}
function armTarget() {
  var t = G.t, m = G.mode;
  if (m === 'cheer' || m === 'over') return [48, -124 + Math.sin(t * 14) * 8];
  if (t < J.happyUntil) return [52, -104 + Math.sin(t * 16) * 4];
  if (t < J.reachUntil) return [68, -46];
  if (t < J.hmmUntil) return [40, -30];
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
  ctx.lineWidth = Math.max(5, size / 5); ctx.lineJoin = 'round'; ctx.strokeStyle = '#1a1030';
  ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y);
  ctx.restore();
}

/* ---------- static background ---------- */
function present(x, y, s, col, rib, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
  ctx.fillStyle = col; rr(-20, -36, 40, 36, 3); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(-20, -8, 40, 8);
  ctx.fillStyle = rib; ctx.fillRect(-3, -36, 6, 36); ctx.fillRect(-20, -22, 40, 6);
  fillEllipse(-7, -39, 8, 5, rib, -0.5); fillEllipse(7, -39, 8, 5, rib, 0.5); fillEllipse(0, -37, 3.5, 3.5, '#00000026');
  ctx.restore();
}
function drawBackground() {
  var x, y, k;
  var wg = ctx.createLinearGradient(0, 0, 0, 440); wg.addColorStop(0, '#222c5f'); wg.addColorStop(1, '#34437f');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 440);
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  for (x = 0; x < W; x += 56) for (y = (x / 56 % 2) * 28; y < 330; y += 56) { fillEllipse(x + 14, y + 14, 3, 3, 'rgba(255,255,255,.35)'); }
  // wainscot
  ctx.fillStyle = '#5b3a27'; ctx.fillRect(0, 332, W, 110);
  ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2;
  for (x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 336); ctx.lineTo(x, 440); ctx.stroke(); }
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(0, 326, W, 10);
  ctx.fillStyle = '#d9c9a8'; ctx.fillRect(0, 438, W, 8);
  // floor
  var fg = ctx.createLinearGradient(0, 446, 0, H); fg.addColorStop(0, '#8a5a3a'); fg.addColorStop(1, '#5e3b26');
  ctx.fillStyle = fg; ctx.fillRect(0, 446, W, H - 446);
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 2;
  for (y = 446; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  // shelves with the shared item selection
  for (k = 0; k < 2; k++) {
    var sy = 168 + k * 96;
    ctx.fillStyle = '#7a4d30'; rr(36, sy, 286, 10, 3); ctx.fill();
    ctx.fillStyle = '#4a2c1a'; ctx.fillRect(48, sy + 10, 8, 14); ctx.fillRect(302, sy + 10, 8, 14);
    for (var q = 0; q < 4; q++) emoji(ITEMS[k * 4 + q].e, 78 + q * 70, sy - 20, 38);
  }
  // window
  ctx.fillStyle = '#d9c9a8'; rr(664, 56, 128, 132, 8); ctx.fill();
  var sg = ctx.createLinearGradient(0, 64, 0, 180); sg.addColorStop(0, '#0e1b3d'); sg.addColorStop(1, '#2d4a86');
  ctx.fillStyle = sg; ctx.fillRect(672, 64, 112, 116);
  for (k = 0; k < 12; k++) fillEllipse(672 + hash(k + 5) * 112, 66 + hash(k + 25) * 70, 1.2, 1.2, 'rgba(255,255,255,.85)');
  fillEllipse(752, 92, 11, 11, '#f6f1d8'); fillEllipse(757, 89, 9, 9, '#1a2b5a');
  ctx.fillStyle = '#e9f0ff'; ctx.beginPath(); ctx.moveTo(672, 180); ctx.quadraticCurveTo(710, 156, 740, 166); ctx.quadraticCurveTo(770, 158, 784, 170); ctx.lineTo(784, 180); ctx.closePath(); ctx.fill();
  tri(700, 168, 710, 134, 720, 168, '#173a33');
  ctx.fillStyle = '#d9c9a8'; ctx.fillRect(726, 64, 4, 116); ctx.fillRect(672, 118, 112, 4); ctx.fillRect(658, 186, 140, 8);
  // sign
  ctx.fillStyle = '#7a4d30'; rr(412, 86, 176, 44, 8); ctx.fill();
  ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 2; rr(418, 92, 164, 32, 6); ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '600 20px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PACKING DEPT.', 500, 109);
  ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(440, 86); ctx.lineTo(440, 60); ctx.moveTo(560, 86); ctx.lineTo(560, 60); ctx.stroke();

  // table
  ctx.fillStyle = '#6b4630'; ctx.fillRect(366, 410, 8, 54); ctx.fillRect(636, 410, 8, 54);
  ctx.fillStyle = '#b3835a'; rr(350, 396, 310, 18, 4); ctx.fill();
  ctx.fillStyle = '#c9986a'; ctx.fillRect(352, 396, 306, 4);
  // wrapping paper roll and scissors
  ctx.fillStyle = '#d6382f'; rr(364, 366, 44, 30, 4); ctx.fill();
  ctx.fillStyle = '#ffe27a'; ctx.fillRect(364, 378, 44, 5);
  fillEllipse(364, 381, 5, 15, '#f2e6d0'); fillEllipse(364, 381, 2.5, 8, '#8a6a4a');
  fillEllipse(618, 388, 12, 8, '#2f9a5c'); fillEllipse(618, 388, 5, 3, '#0f3d22');
  ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(640, 392); ctx.lineTo(652, 380); ctx.moveTo(646, 394); ctx.lineTo(656, 388); ctx.stroke();

  // sleigh
  ctx.strokeStyle = '#e0b04c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(790, 470); ctx.lineTo(948, 470); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(790, 470); ctx.quadraticCurveTo(772, 470, 774, 446); ctx.stroke();
  ctx.fillStyle = '#e0b04c'; ctx.fillRect(830, 450, 6, 20); ctx.fillRect(920, 450, 6, 20);
  var sl = ctx.createLinearGradient(0, 392, 0, 452); sl.addColorStop(0, '#d6382f'); sl.addColorStop(1, '#9f2924');
  ctx.fillStyle = sl;
  ctx.beginPath(); ctx.moveTo(806, 392); ctx.lineTo(952, 392); ctx.lineTo(948, 436); ctx.quadraticCurveTo(940, 452, 920, 452); ctx.lineTo(830, 452); ctx.quadraticCurveTo(806, 448, 800, 420); ctx.quadraticCurveTo(796, 400, 806, 392); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e0b04c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(806, 392); ctx.lineTo(952, 392); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(812, 404, 130, 6);
}

/* ---------- elves ---------- */
function drawElf(e) {
  var t = G.t + e.ph, bob = Math.abs(Math.sin(t * 3)) * 2;
  var jump = (G.t < elfUntil) ? Math.abs(Math.sin((elfUntil - G.t) * 10)) * 12 : 0;
  if (G.mode === 'cheer' || G.mode === 'over') jump = Math.abs(Math.sin(G.t * 7 + e.ph)) * 18;
  ctx.save(); ctx.translate(e.x, FLOORY - jump); ctx.scale(1.25, 1.25);
  fillEllipse(0, jump / 1.25 + 1, 18, 4, 'rgba(0,0,0,.3)');
  limb(-6, -16, -7, -2, 6, '#2a2a3a'); limb(6, -16, 7, -2, 6, '#2a2a3a');
  fillEllipse(-5, 0, 7, 3.5, '#5a3a24'); fillEllipse(8, 0, 7, 3.5, '#5a3a24');
  var up = (G.t < elfUntil) || G.mode === 'cheer' || G.mode === 'over';
  var w1 = up ? -50 : -34 + Math.sin(t * 6) * 5, w2 = up ? -50 : -34 - Math.sin(t * 6) * 5;
  limb(-11, -46, -21, w1, 6, e.tun); limb(11, -46, 21, w2, 6, e.tun);
  fillEllipse(-21, w1 - 1, 4, 4, e.skin); fillEllipse(21, w2 - 1, 4, 4, e.skin);
  ctx.fillStyle = e.tun; ctx.beginPath(); ctx.moveTo(-14, -14 - bob); ctx.lineTo(-11, -52); ctx.lineTo(11, -52); ctx.lineTo(14, -14 - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-13, -30, 26, 5); ctx.fillStyle = '#e0b04c'; ctx.fillRect(-3, -31, 6, 7);
  tri(-11, -66, -25, -76, -10, -58, e.skin); tri(11, -66, 25, -76, 10, -58, e.skin);
  fillEllipse(0, -62 - bob, 12, 12, e.skin);
  fillEllipse(-4, -64 - bob, 1.6, 1.6, '#2a2230'); fillEllipse(4, -64 - bob, 1.6, 1.6, '#2a2230');
  fillEllipse(0, -58 - bob, 5, 3, 'rgba(255,110,110,.3)');
  ctx.strokeStyle = '#7a3b3b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -61 - bob, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = e.hat; ctx.beginPath(); ctx.moveTo(-13, -68 - bob); ctx.quadraticCurveTo(-8, -88, 14, -96); ctx.quadraticCurveTo(10, -80, 13, -68 - bob); ctx.closePath(); ctx.fill();
  fillEllipse(0, -68 - bob, 15, 4.5, '#f6efe0'); fillEllipse(14, -96, 4.5, 4.5, '#f6efe0');
  ctx.restore();
}

/* ---------- Jimothy ---------- */
function jState() {
  var m = G.mode;
  if (m === 'cheer' || m === 'over') return 'cheer';
  if (G.t < J.hmmUntil) return 'hmm';
  if (G.t < J.happyUntil) return 'happy';
  return 'idle';
}
var FUR = '#9b97a6', FUR_D = '#6e6a7c', FUR_L = '#c9c5d3', MASK = '#2b2833', PINK = '#f0a8b8', MUZ = '#f2f0f7', RED = '#d63a32', WHITE = '#f6efe0', LIGHT = '#f5f2ea';
function mitt(x, y, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  fillEllipse(0, 0, 12, 9.5, RED); fillEllipse(-1, -8, 5, 5.5, RED, 0.3); fillEllipse(-10, 0, 5, 9.5, WHITE);
  ctx.restore();
}
function drawJimothy() {
  var st = jState(), t = G.t, cheer = st === 'cheer', happy = st === 'happy', hmm = st === 'hmm';
  var bob = Math.sin(t * 2.3) * 1.1;
  ctx.save();
  ctx.translate(J.x, FLOORY - J.hopY);
  ctx.scale(1.15, 1.15);
  fillEllipse(0, 2 + J.hopY / 1.15, 60 - J.hopY * 0.3, 7, 'rgba(0,0,0,.3)');
  function leg(hx, hy, kx, ky, fx, col) { limb(hx, hy, kx, ky, 9, col); limb(kx, ky, fx, -3, 8, col); fillEllipse(fx + 3, -1, 8.5, 4.4, MASK); }
  leg(-26, -54, -38, -28, -32, FUR_D); leg(26, -52, 38, -26, 38, FUR_D);
  ctx.save(); ctx.translate(0, bob);
  fillEllipse(0, -66, 44, 31, FUR);
  fillEllipse(-10, -88, 34, 20, FUR, -0.12);
  fillEllipse(10, -56, 26, 18, FUR_L);
  ctx.strokeStyle = 'rgba(20,16,30,.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -76); ctx.quadraticCurveTo(-18, -114, 18, -100); ctx.stroke();
  leg(-14, -54, -26, -28, -20, FUR);
  if (cheer || happy) { // far arm up
    var fy = -118 + Math.sin(t * 13) * 7;
    limb(16, -66, 24, (-66 + fy) / 2, 9, FUR_D); limb(24, (-66 + fy) / 2, 30, fy, 8, FUR_D); mitt(30, fy, -1.2);
  }
  fillEllipse(30, -78, 20, 22, FUR);
  ctx.save(); ctx.translate(46, -90);
  ctx.rotate(cheer ? Math.sin(t * 9) * 0.07 : (hmm ? Math.sin(t * 22) * 0.1 : Math.sin(t * 1.3) * 0.03));
  tri(-27, -14, -37, -40, -10, -25, FUR_D); tri(27, -14, 37, -40, 10, -25, FUR_D);
  tri(-26, -18, -32, -35, -14, -25, PINK); tri(26, -18, 32, -35, 14, -25, PINK);
  ctx.beginPath(); ctx.moveTo(-24, -18); ctx.quadraticCurveTo(0, -31, 24, -18); ctx.quadraticCurveTo(35, -10, 28, 0);
  ctx.quadraticCurveTo(14, 20, 5, 29); ctx.quadraticCurveTo(0, 33, -5, 29); ctx.quadraticCurveTo(-14, 20, -28, 0); ctx.quadraticCurveTo(-35, -10, -24, -18); ctx.closePath();
  ctx.fillStyle = FUR_L; ctx.fill();
  tri(-8, -22, 8, -22, 0, -6, MASK);
  fillEllipse(-13, -5, 14, 9.5, MASK, -0.25); fillEllipse(13, -5, 14, 9.5, MASK, 0.25); fillEllipse(0, -5, 9, 5, MASK);
  fillEllipse(0, 15, 12, 10, MUZ);
  var blink = (t % 3.6) < 0.11, px = G.t < J.reachUntil ? 2.2 : 1.2;
  if (cheer || happy) {
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-13, -3, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(13, -3, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else if (blink) {
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(-8, -4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(18, -4); ctx.stroke();
  } else {
    for (var e2 = -1; e2 <= 1; e2 += 2) {
      fillEllipse(e2 * 12.5, -5, hmm ? 7.4 : 6.6, hmm ? 7.4 : 6.6, '#ffffff');
      fillEllipse(e2 * 12.5 + px, -4, hmm ? 2.4 : 3.4, hmm ? 2.4 : 3.4, '#15131a');
      fillEllipse(e2 * 12.5 + px + 1.1, -5.2, 1.1, 1.1, '#ffffff');
    }
    if (hmm) {
      ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, -16); ctx.lineTo(-6, -20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(22, -16); ctx.lineTo(6, -20); ctx.stroke();
    }
  }
  tri(-5, 8, 5, 8, 0, 14, '#17141b'); fillEllipse(0, 9, 5.2, 3.6, '#17141b'); fillEllipse(-1.4, 8, 1.4, 1, 'rgba(255,255,255,.6)');
  if (cheer || happy) {
    ctx.beginPath(); ctx.moveTo(-9, 17); ctx.quadraticCurveTo(0, 32, 9, 17); ctx.closePath(); ctx.fillStyle = '#17141b'; ctx.fill();
    fillEllipse(0, 24, 4.5, 2.6, '#e0687a');
  } else if (hmm) {
    ctx.strokeStyle = '#17141b'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-7, 20); ctx.quadraticCurveTo(-3, 16, 0, 20); ctx.quadraticCurveTo(3, 24, 7, 19); ctx.stroke();
  } else {
    ctx.strokeStyle = '#17141b'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, 16); ctx.moveTo(-8, 18); ctx.quadraticCurveTo(-4, 23, 0, 16); ctx.quadraticCurveTo(4, 23, 8, 18); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  for (var wk = -1; wk <= 1; wk += 2) {
    ctx.beginPath(); ctx.moveTo(wk * 12, 14); ctx.lineTo(wk * 38, 8); ctx.moveTo(wk * 12, 17); ctx.lineTo(wk * 39, 17); ctx.moveTo(wk * 12, 20); ctx.lineTo(wk * 36, 26); ctx.stroke();
  }
  if (hmm) fillEllipse(32, -18 + ((t * 20) % 8), 2.6, 4, '#8fd0ff');
  ctx.beginPath(); ctx.moveTo(-23, -21); ctx.quadraticCurveTo(-20, -52, -44, -62); ctx.quadraticCurveTo(-4, -70, 24, -21); ctx.closePath();
  ctx.fillStyle = RED; ctx.fill();
  fillEllipse(0, -21, 29, 7.5, WHITE); fillEllipse(-44, -62, 7.5, 7.5, WHITE);
  ctx.restore(); // head
  ctx.restore(); // bob
  var sxm = 26, sym = -62 + bob, hx = J.hx, hy = J.hy, elx = (sxm + hx) / 2, ely = (sym + hy) / 2 + 12;
  limb(sxm, sym, elx, ely, 10, FUR); limb(elx, ely, hx, hy, 9, FUR);
  mitt(hx, hy, Math.atan2(hy - ely, hx - elx));
  ctx.restore();
  if (cheer && G.mode === 'cheer' && G.timer > 0.3) bubble('Woo-hoo!', J.x + 56, FLOORY - J.hopY - 168, { size: 17 });
  else if (hmm) bubble('Hmm, not quite...', J.x + 50, FLOORY - 150, { size: 14 });
}

/* ---------- box, belt, presents ---------- */
function drawBox() {
  var bx = BOX.x, w = BOX.w, n = G.box.length, shk = G.shakeBox > 0 ? Math.sin(G.t * 70) * 6 * (G.shakeBox / 0.5) : 0;
  ctx.save(); ctx.translate(shk, 0);
  fillEllipse(bx + w / 2, 398, w / 2 + 6, 6, 'rgba(0,0,0,.3)');
  ctx.fillStyle = '#6d4426'; ctx.beginPath(); ctx.moveTo(bx + 12, 330); ctx.lineTo(bx + w - 12, 330); ctx.lineTo(bx + w, 354); ctx.lineTo(bx, 354); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a6a3c'; ctx.beginPath(); ctx.moveTo(bx + 12, 330); ctx.lineTo(bx - 14, 320); ctx.lineTo(bx - 8, 346); ctx.lineTo(bx, 354); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(bx + w - 12, 330); ctx.lineTo(bx + w + 14, 320); ctx.lineTo(bx + w + 8, 346); ctx.lineTo(bx + w, 354); ctx.closePath(); ctx.fill();
  var size = n <= 3 ? 38 : (n === 4 ? 32 : (n <= 6 ? 27 : 23)), gap = Math.min(46, (w - 24) / Math.max(n, 1));
  for (var i = 0; i < n; i++) {
    var it = G.box[i], k = easeOut((G.t - it.t0) / 0.22), ix = bx + w / 2 + (i - (n - 1) / 2) * gap, iy = 346 - (1 - k) * 80;
    emoji(ITEMS[it.id].e, ix, iy, size);
    if (G.wrong && G.order.indexOf(it.id) < 0) {
      ctx.strokeStyle = '#ff6159'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ix, iy, size * 0.62, 0, TAU); ctx.stroke();
    }
  }
  ctx.fillStyle = '#c28a52'; rr(bx, 352, w, 44, 4); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(bx, 386, w, 10);
  ctx.fillStyle = '#e6d3a8'; ctx.fillRect(bx + w / 2 - 14, 352, 28, 44);
  ctx.fillStyle = '#7a5a3a'; ctx.font = '600 11px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GIFT', bx + 34, 376); ctx.fillText('BOX', bx + w - 34, 376);
  ctx.restore();
}
function drawBelt() {
  var off = (G.t * 140) % 28, x;
  ctx.fillStyle = '#23252f'; ctx.fillRect(0, BELT_Y, 812, 30);
  ctx.fillStyle = '#3a3d4c'; ctx.fillRect(0, BELT_Y, 812, 6);
  ctx.fillStyle = '#15171d';
  for (x = -28 + off; x < 812; x += 28) ctx.fillRect(x, BELT_Y + 10, 12, 4);
  for (x = 20; x < 812; x += 160) { fillEllipse(x, BELT_Y + 40, 12, 12, '#2d303c'); fillEllipse(x, BELT_Y + 40, 5, 5, '#52566a'); }
  ctx.fillStyle = '#15171d'; ctx.fillRect(0, BELT_Y + 28, 812, 8);
}
function drawPresents() {
  for (var i = 0; i < presents.length; i++) { var p = presents[i], w = WRAPS[p.col]; present(p.x, p.y, 0.95, w[0], w[1], p.rot); }
  var n = Math.min(G.delivered, 24);
  for (var j = 0; j < n; j++) {
    var row = Math.floor(j / 6), c = j % 6, w2 = WRAPS[j % WRAPS.length];
    present(826 + c * 21 + (row % 2) * 8, 392 - row * 17, 0.5, w2[0], w2[1], 0);
  }
  if (G.delivered > 24) bigText('x' + G.delivered, 880, 332, 24, '#ffe27a');
}
function drawParticles() {
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i], a = clamp(p.life / p.max, 0, 1);
    ctx.globalAlpha = p.type === 'confetti' ? Math.min(1, a * 3) : a;
    if (p.type === 'star') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(G.t * 4 + i); ctx.fillStyle = p.col; ctx.beginPath();
      for (var k = 0; k < 8; k++) { var r = k % 2 ? p.size * 0.4 : p.size; ctx.lineTo(Math.cos(k * Math.PI / 4) * r, Math.sin(k * Math.PI / 4) * r); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else if (p.type === 'confetti') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
function drawLights() {
  var cols = ['#ff5a4a', '#ffd34a', '#59d98e', '#5ab0ff'], n = 0, x;
  ctx.strokeStyle = '#17653c'; ctx.lineWidth = 3; ctx.beginPath();
  for (x = 0; x <= W; x += 12) { var gy = 20 + 14 * Math.abs(Math.sin(Math.PI * x / 160)); if (x === 0) ctx.moveTo(x, gy); else ctx.lineTo(x, gy); }
  ctx.stroke();
  for (x = 16; x < W; x += 40) {
    var y = 20 + 14 * Math.abs(Math.sin(Math.PI * x / 160)) + 6, tw = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(G.t * 2.4 + n * 1.3), col = cols[n % 4];
    ctx.globalAlpha = 0.28 * tw; fillEllipse(x, y, 10, 10, col); ctx.globalAlpha = 1; fillEllipse(x, y, 3.5, 4.5, col); n++;
  }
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
  var k = canvas.width / W;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bgCanvas, 0, 0);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  drawLights();
  for (var i = 0; i < ELVES.length; i++) drawElf(ELVES[i]);
  drawJimothy();
  drawBox();
  drawBelt();
  drawPresents();
  drawParticles();
  if (G.banner) {
    var bt = (G.t - G.banner.t0) / G.banner.dur;
    if (bt >= 1) G.banner = null;
    else {
      ctx.globalAlpha = clamp((1 - bt) * 2.4, 0, 1);
      bigText(G.banner.text, G.banner.x, G.banner.y - bt * 26, G.banner.big ? 74 : 36, G.banner.col);
      ctx.globalAlpha = 1;
    }
  }
}

/* ---------- boot ---------- */
renderScores(); renderClock(); renderShelf(); renderOrder();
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
