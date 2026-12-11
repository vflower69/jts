if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
/* Jimothy vs Mosquitoes: draw ONE line to shield Jimothy at Discovery Park. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var W = 480, H = 720, GY = 640, JX = 240, MR = 8, LH = 3;
  var BEST_KEY = 'jimothy-mosquito-best';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cv = $('game'), ctx = cv.getContext('2d');
  var el = {
    round: $('round'), best: $('best'), status: $('statusTxt'), fill: $('timeFill'), msg: $('msg'), mute: $('muteBtn'),
    start: $('startCard'), over: $('overCard'), top: $('top'), stage: $('stage')
  };

  var G = {
    mode: 'ready', round: 1, best: 0, startBest: 0, t: 0,
    pts: [], stroking: false, len: 0, cur: null, gapNext: false, segs: [], dirty: true,
    mosq: [], fluffy: [], storms: [], playT: 0, T: 8, clearT: 0, clear: 180,
    face: 'calm', biter: null, muted: false, sparks: [], wobble: 0, nextRoundAt: 0
  };
  try { G.best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) {}
  el.best.textContent = G.best;

  /* ---------- sizing ---------- */
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  function fit() {
    var availW = el.stage.clientWidth || 360, availH = el.stage.clientHeight || 540;
    var s = Math.max(.2, Math.min(availW / W, availH / H, 1.5));
    cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px';
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { setTimeout(fit, 150); });
  if (window.ResizeObserver) new ResizeObserver(fit).observe(el.stage);
  fit();

  /* ---------- sound ---------- */
  var ac = null, buzz = null, buzzG = null;
  function ensureAudio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try {
      ac = new C();
      buzz = ac.createOscillator(); buzzG = ac.createGain();
      buzz.type = 'sawtooth'; buzz.frequency.value = 190; buzzG.gain.value = 0;
      buzz.connect(buzzG); buzzG.connect(ac.destination); buzz.start();
    } catch (e) { ac = null; }
  }
  function tone(f, d, type, vol, delay, f2) {
    if (!ac || G.muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02);
  }
  var sfx = {
    down: function () { tone(520, .06, 'triangle', .06); },
    go: function () { tone(300, .35, 'sine', .07, 0, 900); },
    block: function () { tone(160, .18, 'square', .05); },
    clear: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .22, 'triangle', .09, i * .11); }); },
    bite: function () { tone(500, .25, 'sawtooth', .08, 0, 90); },
    zap: function () { tone(900, .08, 'square', .03, 0, 200); }
  };
  ['touchend', 'click', 'keydown', 'pointerdown'].forEach(function (ev) { document.addEventListener(ev, ensureAudio, { passive: true }); });
  el.mute.addEventListener('click', function () {
    G.muted = !G.muted; el.mute.textContent = G.muted ? 'Sound off' : 'Sound on'; el.mute.setAttribute('aria-pressed', G.muted);
  });
  function setBuzz(level) {
    if (!buzzG) return;
    var v = G.muted ? 0 : Math.min(.03, level * .004);
    buzzG.gain.setTargetAtTime(v, ac.currentTime, .1);
    buzz.frequency.setTargetAtTime(170 + Math.sin(G.t * 5) * 25, ac.currentTime, .05);
  }

  /* ---------- small helpers ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function say(t) { el.msg.textContent = t; }
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---------- round difficulty ---------- */
  function diff(r) {
    return {
      count: Math.min(30, 3 + Math.round(r * 1.6)),
      speed: Math.min(150, 52 + r * 7),
      T: Math.min(14, 6 + r * .6),
      fluffy: r < 2 ? 0 : Math.min(1 + Math.floor((r - 2) / 2), 4),
      storms: r < 4 ? 0 : Math.min(1 + Math.floor((r - 4) / 2), 4),
      stormSpeed: Math.min(60, 20 + r * 3),
      clear: Math.max(135, 200 - r * 6),
      dash: r >= 5
    };
  }

  /* ---------- clouds ---------- */
  var PUFFS = [[-1.0, .15, .55], [-.35, -.25, .7], [.45, -.1, .65], [1.05, .2, .5], [0, .25, .6]];
  function mkCloud(x, y, s, type) { return { x: x, y: y, s: s, cr: 1.6 * s, type: type, vx: 0, vy: 0, path: [] }; }
  function inCloud(c, x, y, pad) {
    for (var i = 0; i < PUFFS.length; i++) {
      var p = PUFFS[i], dx = x - (c.x + p[0] * c.s), dy = y - (c.y + p[1] * c.s), r = p[2] * c.s + pad;
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }
  function inFluffy(x, y) { for (var i = 0; i < G.fluffy.length; i++) if (inCloud(G.fluffy[i], x, y, 2)) return true; return false; }
  function inStorm(x, y) { for (var i = 0; i < G.storms.length; i++) if (inCloud(G.storms[i], x, y, 3)) return true; return false; }
  function stormStep(c, dt) {
    var lo = c.cr * .7, hiX = W - c.cr * .7, loY = c.cr * .7 + 10, hiY = GY - 10;
    c.x += c.vx * dt; c.y += c.vy * dt;
    if (c.x < lo) { c.x = lo; c.vx = Math.abs(c.vx); } else if (c.x > hiX) { c.x = hiX; c.vx = -Math.abs(c.vx); }
    if (c.y < loY) { c.y = loY; c.vy = Math.abs(c.vy); } else if (c.y > hiY) { c.y = hiY; c.vy = -Math.abs(c.vy); }
  }
  function placeClouds(d) {
    var list = [], i, tries;
    function farFromJimothy(x, y, cr) { return Math.hypot(x - JX, y - GY) > d.clear + cr; }
    for (i = 0; i < d.fluffy; i++) {
      for (tries = 0; tries < 80; tries++) {
        var s = rnd(26, 38), c = mkCloud(rnd(1.6 * s, W - 1.6 * s), rnd(1.6 * s + 40, GY - 30), s, 'fluffy');
        if (!farFromJimothy(c.x, c.y, c.cr)) continue;
        if (list.some(function (o) { return Math.hypot(o.x - c.x, o.y - c.y) < o.cr + c.cr - 10; })) continue;
        list.push(c); break;
      }
    }
    G.fluffy = list;
    var st = [];
    for (i = 0; i < d.storms; i++) {
      for (tries = 0; tries < 120; tries++) {
        var s2 = rnd(30, 40), c2 = mkCloud(rnd(2 * s2, W - 2 * s2), rnd(2 * s2, GY - 40), s2, 'storm');
        var a = rnd(0, 6.283), sp = d.stormSpeed * rnd(.8, 1.2);
        c2.vx = Math.cos(a) * sp; c2.vy = Math.sin(a) * sp * .8;
        if (!farFromJimothy(c2.x, c2.y, c2.cr)) continue;
        var sim = { x: c2.x, y: c2.y, vx: c2.vx, vy: c2.vy, cr: c2.cr }, ok = true, path = [];
        for (var t = 0; t <= d.T + 1.5; t += .1) {
          if (!farFromJimothy(sim.x, sim.y, sim.cr)) { ok = false; break; }
          if (Math.round(t * 10) % 5 === 0) path.push([sim.x, sim.y]);
          stormStep(sim, .1);
        }
        if (!ok) continue;
        c2.path = path; st.push(c2); break;
      }
    }
    G.storms = st;
  }

  /* ---------- mosquitoes ---------- */
  function spawnMosquitoes(d) {
    G.mosq = [];
    for (var i = 0; i < d.count; i++) {
      var side = Math.random(), x, y;
      if (side < .4) { x = rnd(24, W - 24); y = rnd(18, 70); }
      else if (side < .7) { x = rnd(16, 46); y = rnd(50, GY - 190); }
      else { x = W - rnd(16, 46); y = rnd(50, GY - 190); }
      G.mosq.push({
        bx: x, by: y, x: x, y: y, ang: Math.atan2(GY - y, JX - x), sp: d.speed * rnd(.85, 1.15), delay: rnd(0, 2.2 + d.count * .03),
        f: rnd(3, 6), ph: rnd(0, 6.28), wf: rnd(0, 6.28), dashT: 0, dashCd: rnd(1, 3), flee: false, vx: 0, vy: 0, biting: false
      });
    }
  }
  function rebuildSegs() {
    var s = [], p = G.pts;
    for (var i = 0; i < p.length - 1; i++) {
      if (p[i].alive && p[i + 1].alive && !p[i + 1].brk) s.push([p[i].x, p[i].y, p[i + 1].x, p[i + 1].y]);
    }
    G.segs = s; G.dirty = false;
  }
  function pushOut(m) {
    var minD = MR + LH, segs = G.segs;
    for (var it = 0; it < 2; it++) {
      for (var i = 0; i < segs.length; i++) {
        var s = segs[i], ax = s[0], ay = s[1], bx = s[2], by = s[3];
        var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? ((m.x - ax) * dx + (m.y - ay) * dy) / l2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        var cx = ax + dx * t, cy = ay + dy * t, ex = m.x - cx, ey = m.y - cy, d2 = ex * ex + ey * ey;
        if (d2 < minD * minD) {
          var d = Math.sqrt(d2);
          if (d < .001) { ex = 0; ey = -1; d = 1; }
          m.x = cx + ex / d * minD; m.y = cy + ey / d * minD;
        }
      }
    }
  }
  function stepMosq(m, dt) {
    if (m.flee) { m.x += m.vx * dt; m.y += m.vy * dt; m.ang = Math.atan2(m.vy, m.vx); return; }
    if (m.delay > 0) { m.delay -= dt; m.x = m.bx + Math.sin(G.t * 3 + m.ph) * 4; m.y = m.by + Math.cos(G.t * 2.4 + m.ph) * 4; return; }
    var tx = JX, ty = GY - 40, dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1;
    var nx = dx / d, ny = dy / d, w = Math.sin(G.t * m.f + m.ph) * .7;
    var vx = nx - ny * w, vy = ny + nx * w, vl = Math.hypot(vx, vy) || 1, sp = m.sp;
    if (G.dashOn) {
      m.dashCd -= dt;
      if (m.dashCd <= 0) { m.dashT = .4; m.dashCd = rnd(1.5, 3); }
      if (m.dashT > 0) { m.dashT -= dt; sp *= 1.8; }
    }
    m.x += vx / vl * sp * dt; m.y += vy / vl * sp * dt;
    pushOut(m);
    if (m.y > GY - 8) m.y = GY - 8;
    if (m.x < -20) m.x = -20; else if (m.x > W + 20) m.x = W + 20;
    m.ang = Math.atan2(vy, vx);
  }

  /* ---------- Jimothy hit areas ---------- */
  function hitJimothy(m) {
    var a = Math.hypot(m.x - JX, m.y - (GY - 34)) < 30 + MR * .6;
    var b = Math.hypot(m.x - JX, m.y - (GY - 64)) < 22 + MR * .6;
    return a || b;
  }

  /* ---------- rounds ---------- */
  function setupRound(r) {
    G.round = r; G.mode = 'draw'; G.pts = []; G.segs = []; G.stroking = false; G.len = 0; G.cur = null; G.gapNext = false;
    G.playT = 0; G.face = 'calm'; G.sparks = [];
    var d = diff(r); G.T = d.T; G.clear = d.clear; G.dashOn = d.dash;
    placeClouds(d); spawnMosquitoes(d);
    if (r > G.best) { G.best = r; try { localStorage.setItem(BEST_KEY, r); } catch (e) {} }
    el.round.textContent = r; el.best.textContent = G.best;
    el.status.textContent = 'Draw one line'; el.status.className = 'status'; el.fill.style.transform = 'scaleX(0)';
    var extra = G.storms.length ? ' Dotted paths show where storm clouds will drift.' : G.fluffy.length ? ' Clouds block your ink.' : '';
    say(r === 1 ? 'Draw one arch over Jimothy, down to the ground on both sides!' : 'Round ' + r + ': ' + d.count + ' mosquitoes.' + extra);
    announceStatus('Round ' + r + '. ' + d.count + ' mosquitoes coming. Draw one line to shield Jimothy.');
  }
  function announceStatus() {}
  function release() {
    G.mode = 'play'; G.playT = 0;
    G.mosq.forEach(function (m) { m.x = m.bx; m.y = m.by; });
    el.status.className = 'status go';
    say('Hold on! Survive ' + Math.ceil(G.T) + ' seconds.'); sfx.go();
  }
  function roundClear() {
    G.mode = 'clear'; G.clearT = 0; G.face = 'cheer';
    G.mosq.forEach(function (m) {
      var a = Math.atan2(m.y - (GY - 40), m.x - JX); m.flee = true; m.vx = Math.cos(a) * 260; m.vy = Math.sin(a) * 260 - 80;
    });
    el.status.textContent = 'Round ' + G.round + ' clear!'; el.status.className = 'status';
    say('The mosquitoes gave up. Jimothy is safe!'); sfx.clear();
  }
  function bitten(m) {
    G.mode = 'over'; G.face = 'bit'; G.biter = m; m.biting = true; G.bitT = 0;
    el.status.textContent = 'Bitten!'; el.status.className = 'status go';
    say('Ouch! A mosquito got Jimothy!'); sfx.bite(); setBuzz(0);
    setTimeout(function () { if (G.mode === 'over') showOver(); }, 1200);
  }
  function showOver() {
    $('overRound').textContent = G.round;
    $('newBest').hidden = !(G.round > G.startBest);
    $('overBest').textContent = G.best;
    $('overFlavor').textContent = G.round === 1 ? 'The mosquitoes got him in the first round. Try an arch that reaches the ground!' : (G.round - 1) + (G.round === 2 ? ' round' : ' rounds') + ' survived before the bite.';
    el.over.hidden = false; $('againBtn').focus({ preventScroll: true });
  }
  function newGame() {
    G.startBest = G.best; el.start.hidden = true; el.over.hidden = true;
    setupRound(1);
  }
  $('startBtn').addEventListener('click', newGame);
  $('againBtn').addEventListener('click', function () { if (G.mode === 'over') newGame(); });
  function isSpace(e) { return e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar'; }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!(isSpace(e) || e.key === 'Enter')) return;
    if (G.mode === 'ready' && !el.start.hidden) { e.preventDefault(); if (!e.repeat) newGame(); }
    else if (G.mode === 'over' && !el.over.hidden) { e.preventDefault(); if (!e.repeat) newGame(); }
  }, true);
  document.addEventListener('keyup', function (e) { if (isSpace(e) && (G.mode === 'ready' || G.mode === 'over')) e.preventDefault(); }, true);
  window.addEventListener('pointerdown', function () { window.focus(); });

  /* ---------- drawing the line ---------- */
  function ptr(e) {
    var r = cv.getBoundingClientRect();
    var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    return { x: Math.max(0, Math.min(W, x)), y: Math.max(0, Math.min(GY, y)) };
  }
  function addAlong(to) {
    var from = G.cur, dx = to.x - from.x, dy = to.y - from.y, dist = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(dist / 4));
    for (var i = 1; i <= n; i++) {
      var q = { x: from.x + dx * i / n, y: from.y + dy * i / n };
      if (inFluffy(q.x, q.y)) { G.cur = q; return 'blocked'; }
      if (inStorm(q.x, q.y)) { G.gapNext = true; continue; }
      var last = G.pts[G.pts.length - 1];
      if (last) G.len += Math.hypot(q.x - last.x, q.y - last.y);
      G.pts.push({ x: q.x, y: q.y, alive: true, brk: G.gapNext && G.pts.length > 0 });
      G.gapNext = false;
    }
    G.cur = to; return 'ok';
  }
  function endStroke(blocked) {
    G.stroking = false;
    if (G.len < 14 || G.pts.length < 3) {
      G.pts = []; G.len = 0; G.cur = null;
      if (blocked) { sfx.block(); G.wobble = .4; say('Clouds block the ink! Start somewhere else.'); }
      else say('That was too short. Draw one longer line!');
      return;
    }
    // snap ends that finish close to the ground so there is no gap to squeeze through
    var f = G.pts[0], l = G.pts[G.pts.length - 1];
    if (l.y > GY - 18) G.pts.push({ x: l.x, y: GY, alive: true, brk: false });
    if (f.y > GY - 18) G.pts.unshift({ x: f.x, y: GY, alive: true, brk: false }), G.pts[1].brk = false;
    G.dirty = true; rebuildSegs();
    if (blocked) { sfx.block(); G.wobble = .4; }
    release();
  }
  cv.addEventListener('pointerdown', function (e) {
    if (G.mode !== 'draw' || G.stroking || G.pts.length) return;
    e.preventDefault();
    var p = ptr(e);
    if (inFluffy(p.x, p.y)) { sfx.block(); G.wobble = .4; say('Clouds block the ink! Start somewhere else.'); return; }
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    G.stroking = true; G.len = 0; G.pts = []; G.cur = p; G.gapNext = false;
    if (!inStorm(p.x, p.y)) G.pts.push({ x: p.x, y: p.y, alive: true, brk: false });
    sfx.down();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!G.stroking || G.mode !== 'draw') return;
    e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    var list = evs && evs.length ? evs : [e];
    for (var i = 0; i < list.length && G.stroking; i++) {
      if (addAlong(ptr(list[i])) === 'blocked') { endStroke(true); return; }
    }
  });
  function up(e) {
    if (!G.stroking) return;
    if (G.mode === 'draw') endStroke(false);
    try { cv.releasePointerCapture(e.pointerId); } catch (er) {}
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------- update ---------- */
  function update(dt) {
    G.t += dt;
    if (G.wobble > 0) G.wobble -= dt;
    if (G.mode === 'play') {
      G.playT += dt;
      var steps = Math.ceil(dt / .016), sdt = dt / steps, i, k, killed = false;
      for (k = 0; k < steps; k++) {
        G.storms.forEach(function (c) { stormStep(c, sdt); });
        if (G.storms.length) {
          for (i = 0; i < G.pts.length; i++) {
            var p = G.pts[i];
            if (p.alive && inStorm(p.x, p.y)) {
              p.alive = false; killed = true;
              if (G.sparks.length < 60 && Math.random() < .35) G.sparks.push({ x: p.x, y: p.y, t: .35 });
            }
          }
          if (killed) { G.dirty = true; killed = false; sfx.zap(); }
        }
        if (G.dirty) rebuildSegs();
        for (i = 0; i < G.mosq.length; i++) {
          var m = G.mosq[i]; stepMosq(m, sdt);
          if (m.delay <= 0 && hitJimothy(m)) { bitten(m); return; }
        }
      }
      var near = 9e9, chasing = 0;
      G.mosq.forEach(function (m) { if (m.delay <= 0) { chasing++; near = Math.min(near, Math.hypot(m.x - JX, m.y - (GY - 40))); } });
      G.face = near < 130 ? 'worry' : 'calm';
      setBuzz(chasing);
      var left = Math.max(0, G.T - G.playT);
      el.status.textContent = left.toFixed(1) + 's';
      el.fill.style.transform = 'scaleX(' + Math.min(1, G.playT / G.T).toFixed(3) + ')';
      if (G.playT >= G.T) { setBuzz(0); roundClear(); }
    } else if (G.mode === 'clear') {
      G.clearT += dt;
      G.mosq.forEach(function (m) { stepMosq(m, dt); });
      if (G.clearT > 1.9) setupRound(G.round + 1);
    } else if (G.mode === 'draw') {
      G.mosq.forEach(function (m) { m.x = m.bx + Math.sin(G.t * 3 + m.ph) * 4; m.y = m.by + Math.cos(G.t * 2.4 + m.ph) * 4; m.ang = Math.atan2(GY - m.y, JX - m.x); });
    } else if (G.mode === 'over') {
      G.bitT += dt;
      if (G.biter) { G.biter.x = JX + 4; G.biter.y = GY - 58; G.biter.ang = Math.PI * .5; }
    }
    G.sparks = G.sparks.filter(function (s) { s.t -= dt; return s.t > 0; });
  }

  /* ---------- background (drawn once) ---------- */
  var bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr;
  (function drawBg() {
    var c = bg.getContext('2d'), R = seeded(7), i;
    c.scale(dpr, dpr);
    var g = c.createLinearGradient(0, 0, 0, 430); g.addColorStop(0, '#62bff7'); g.addColorStop(1, '#dff4ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // sun
    var sg = c.createRadialGradient(390, 92, 8, 390, 92, 90); sg.addColorStop(0, 'rgba(255,240,150,1)'); sg.addColorStop(.35, 'rgba(255,225,90,.9)'); sg.addColorStop(1, 'rgba(255,225,90,0)');
    c.fillStyle = sg; c.fillRect(290, 0, 190, 190);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(390, 92, 30, 0, 7); c.fill();
    // Olympic mountains
    function ridge(pts, color) { c.fillStyle = color; c.beginPath(); c.moveTo(0, 430); pts.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(W, 430); c.closePath(); c.fill(); }
    ridge([[0, 360], [40, 322], [75, 340], [125, 280], [165, 318], [205, 298], [255, 346], [305, 306], [350, 286], [405, 330], [445, 304], [480, 336]], '#b7c9e4');
    ridge([[0, 392], [60, 356], [110, 380], [170, 342], [230, 384], [300, 352], [370, 388], [430, 360], [480, 382]], '#98b3d6');
    c.fillStyle = 'rgba(255,255,255,.85)';
    [[125, 280], [350, 286], [205, 298], [445, 304]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - 14, p[1] + 20); c.lineTo(p[0] - 4, p[1] + 14); c.lineTo(p[0] + 4, p[1] + 22); c.lineTo(p[0] + 14, p[1] + 18); c.closePath(); c.fill(); });
    // Puget Sound
    var wg = c.createLinearGradient(0, 392, 0, 470); wg.addColorStop(0, '#6bb4e0'); wg.addColorStop(1, '#3f8fc7');
    c.fillStyle = wg; c.fillRect(0, 392, W, 78);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.lineCap = 'round';
    for (i = 0; i < 18; i++) { var wx = R() * W, wy = 400 + R() * 62; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 12 + R() * 14, wy); c.stroke(); }
    // sailboat
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(150, 406); c.lineTo(150, 380); c.lineTo(168, 406); c.closePath(); c.fill();
    c.fillStyle = '#d93a3a'; c.fillRect(144, 406, 30, 5);
    // West Point lighthouse
    c.fillStyle = '#f6f2e8'; c.beginPath(); c.moveTo(434, 466); c.lineTo(438, 432); c.lineTo(450, 432); c.lineTo(454, 466); c.closePath(); c.fill();
    c.fillStyle = '#d93a3a'; c.fillRect(437, 424, 14, 9); c.fillRect(440, 418, 8, 6);
    // meadow
    var mg = c.createLinearGradient(0, 458, 0, GY); mg.addColorStop(0, '#9bd96d'); mg.addColorStop(1, '#5cb34a');
    c.fillStyle = mg; c.beginPath(); c.moveTo(0, 478); c.quadraticCurveTo(200, 452, W, 480); c.lineTo(W, GY); c.lineTo(0, GY); c.closePath(); c.fill();
    // Douglas firs along both sides
    function fir(x, base, h, col) {
      c.fillStyle = '#5a3a1e'; c.fillRect(x - 3, base - 8, 6, 12);
      c.fillStyle = col;
      for (var k = 0; k < 4; k++) { var w = h * (.34 - k * .06), y0 = base - 8 - k * h * .22; c.beginPath(); c.moveTo(x - w, y0); c.lineTo(x, y0 - h * .36); c.lineTo(x + w, y0); c.closePath(); c.fill(); }
    }
    [[20, 520, 120], [62, 500, 96], [112, 508, 78], [452, 524, 128], [410, 504, 92], [364, 510, 70]].forEach(function (t, k) { fir(t[0], t[1], t[2], k % 2 ? '#2a6e45' : '#1f5d3a'); });
    // ground band and path
    c.fillStyle = '#58a63f'; c.fillRect(0, GY, W, H - GY);
    c.fillStyle = '#d9b97d'; c.beginPath(); c.ellipse(JX, GY + 38, 150, 26, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(0, GY, W, 3);
    c.strokeStyle = '#3f8a2f'; c.lineWidth = 2;
    for (i = 0; i < 90; i++) {
      var tx = R() * W, ty = 480 + R() * (H - 480);
      if (ty > GY && Math.hypot((tx - JX) / 150, (ty - GY - 38) / 26) < 1) continue;
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx - 3, ty - 7); c.moveTo(tx, ty); c.lineTo(tx + 3, ty - 8); c.stroke();
    }
    // flowers
    ['#fff', '#ff8fb1', '#ffd23f'].forEach(function (col) { c.fillStyle = col; for (i = 0; i < 10; i++) { c.beginPath(); c.arc(R() * W, 500 + R() * 140, 2.6, 0, 7); c.fill(); } });
    // sign
    c.fillStyle = '#7a5230'; c.fillRect(34, GY + 22, 5, 36); c.fillRect(120, GY + 22, 5, 36);
    c.fillStyle = '#a97945';
    c.beginPath(); c.moveTo(24, GY + 12); c.lineTo(136, GY + 12); c.lineTo(136, GY + 40); c.lineTo(24, GY + 40); c.closePath(); c.fill();
    c.strokeStyle = '#6f4a26'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff'; c.font = '600 13px Fredoka, Trebuchet MS, sans-serif'; c.textAlign = 'center';
    c.fillText('Discovery Park', 80, GY + 31);
  })();

  /* ---------- drawing ---------- */
  function drawCloud(c, t) {
    var storm = c.type === 'storm', i, p;
    ctx.save();
    if (storm) {
      ctx.strokeStyle = 'rgba(120,150,200,.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (i = 0; i < 9; i++) {
        var rx = c.x + (i - 4) * c.s * .32, ry = c.y + c.s * .8 + ((t * 160 + i * 37) % (c.s * 1.6));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 9); ctx.stroke();
      }
    }
    ctx.fillStyle = ctx.strokeStyle = storm ? '#3d475f' : '#9cc4e6'; ctx.lineWidth = 7;
    for (i = 0; i < PUFFS.length; i++) { p = PUFFS[i]; ctx.beginPath(); ctx.arc(c.x + p[0] * c.s, c.y + p[1] * c.s, p[2] * c.s, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = storm ? '#66718d' : '#ffffff';
    for (i = 0; i < PUFFS.length; i++) { p = PUFFS[i]; ctx.beginPath(); ctx.arc(c.x + p[0] * c.s, c.y + p[1] * c.s, p[2] * c.s, 0, 7); ctx.fill(); }
    if (storm && Math.sin(t * 7 + c.x) > .2) {
      ctx.fillStyle = '#ffe14d'; ctx.beginPath(); var bx = c.x, by = c.y - c.s * .1, k = c.s / 30;
      ctx.moveTo(bx + 4 * k, by - 12 * k); ctx.lineTo(bx - 8 * k, by + 4 * k); ctx.lineTo(bx - 1 * k, by + 4 * k);
      ctx.lineTo(bx - 5 * k, by + 17 * k); ctx.lineTo(bx + 9 * k, by - 3 * k); ctx.lineTo(bx + 2 * k, by - 3 * k); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function drawLine() {
    var p = G.pts; if (p.length < 2) { if (p.length === 1) { ctx.fillStyle = '#16315f'; ctx.beginPath(); ctx.arc(p[0].x, p[0].y, 3, 0, 7); ctx.fill(); } return; }
    [[12, '#ffffff'], [6, '#16315f']].forEach(function (s) {
      ctx.lineWidth = s[0]; ctx.strokeStyle = s[1]; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); var pen = false;
      for (var i = 0; i < p.length; i++) {
        if (!p[i].alive) { pen = false; continue; }
        if (!pen || p[i].brk) { ctx.moveTo(p[i].x, p[i].y); pen = true; } else ctx.lineTo(p[i].x, p[i].y);
      }
      ctx.stroke();
    });
  }
  function drawMosq(m) {
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.ang);
    var fl = Math.abs(Math.sin(G.t * 55 + m.wf));
    ctx.fillStyle = 'rgba(235,248,255,.8)'; ctx.strokeStyle = 'rgba(80,110,150,.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(-3, -6, 7, 1.5 + fl * 3.2, -.5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-3, 6, 7, 1.5 + fl * 3.2, .5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2b2222'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-1, 2); ctx.lineTo(-6, 9); ctx.moveTo(1, 2); ctx.lineTo(0, 10); ctx.moveTo(3, 2); ctx.lineTo(6, 9);
    ctx.moveTo(-1, -2); ctx.lineTo(-6, -9); ctx.moveTo(1, -2); ctx.lineTo(0, -10); ctx.moveTo(3, -2); ctx.lineTo(6, -9); ctx.stroke();
    ctx.fillStyle = '#3a2d2d'; ctx.beginPath(); ctx.ellipse(-2, 0, 8, 3.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8d0c8'; ctx.fillRect(-6, -3, 1.6, 6); ctx.fillRect(-2, -3.2, 1.6, 6.4);
    ctx.fillStyle = '#3a2d2d'; ctx.beginPath(); ctx.arc(7, 0, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(17, 0); ctx.stroke();
    ctx.restore();
  }
  function drawJimothy(t) {
    var face = G.face, jump = face === 'cheer' ? Math.abs(Math.sin(t * 9)) * 16 : 0, br = Math.sin(t * 2) * 1;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(JX, GY + 3, 40, 8, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(0, -jump);
    ctx.lineCap = 'round';
    // long legs
    ctx.strokeStyle = '#7f8898'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(JX - 18, GY - 28); ctx.quadraticCurveTo(JX - 44, GY - 24, JX - 30, GY - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(JX + 18, GY - 28); ctx.quadraticCurveTo(JX + 44, GY - 24, JX + 30, GY - 4); ctx.stroke();
    ctx.fillStyle = '#3b4252';
    ctx.beginPath(); ctx.ellipse(JX - 30, GY - 3, 10, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(JX + 30, GY - 3, 10, 5, 0, 0, 7); ctx.fill();
    // round body
    ctx.fillStyle = '#9aa3b2'; ctx.beginPath(); ctx.ellipse(JX, GY - 36 + br, 32, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9d0db'; ctx.beginPath(); ctx.ellipse(JX, GY - 32 + br, 19, 20, 0, 0, 7); ctx.fill();
    // paws
    ctx.fillStyle = '#3b4252'; ctx.beginPath(); ctx.arc(JX - 14, GY - 24 + br, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(JX + 14, GY - 24 + br, 6, 0, 7); ctx.fill();
    drawHead(JX, GY - 62 + br, .64, face, t);
    ctx.restore();
  }
  function drawHead(cx, cy, s, face, t) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    var tri = function (a, b, c, d, e, f) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = '#8d96a6'; tri(-44, -10, -40, -46, -12, -26); tri(44, -10, 40, -46, 12, -26);
    ctx.fillStyle = '#3b4252'; tri(-37, -14, -36, -34, -22, -24); tri(37, -14, 36, -34, 22, -24);
    ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.fillStyle = ctx.strokeStyle = '#9aa3b2';
    ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(0, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#343b4a'; rr(-37, -26, 74, 28, 14); ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = '#e9edf3'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(14, 2); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.ellipse(0, 6, 7, 5, 0, 0, 7); ctx.fill();
    var ex = [-17, 17], ey = -12;
    ctx.lineCap = 'round';
    if (face === 'bit') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ex.forEach(function (x) { ctx.beginPath(); ctx.moveTo(x - 6, ey - 6); ctx.lineTo(x + 6, ey + 6); ctx.moveTo(x + 6, ey - 6); ctx.lineTo(x - 6, ey + 6); ctx.stroke(); });
      ctx.fillStyle = '#ff5f5f'; [[-8, -4, 6], [24, -20, 5], [-26, -16, 4]].forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, 7); ctx.fill(); });
      ctx.strokeStyle = '#1b1f2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 28, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (face === 'worry') {
      ex.forEach(function (x) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, ey, 8, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.arc(x, ey + 1, 3, 0, 7); ctx.fill(); });
      ctx.strokeStyle = '#1b1f2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-5, 22); ctx.quadraticCurveTo(0, 18, 5, 22); ctx.stroke();
      ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.ellipse(36, -14 + (t * 14 % 8), 3, 5, 0, 0, 7); ctx.fill();
    } else {
      // sunglasses
      ctx.fillStyle = '#10141f'; rr(-30, -22, 25, 17, 7); ctx.fill(); rr(5, -22, 25, 17, 7); ctx.fill();
      ctx.fillRect(-6, -18, 12, 3);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -18); ctx.lineTo(-20, -18); ctx.moveTo(9, -18); ctx.lineTo(15, -18); ctx.stroke();
      ctx.strokeStyle = '#1b1f2a'; ctx.lineWidth = 2.5; ctx.beginPath();
      if (face === 'cheer') { ctx.fillStyle = '#7a2a3a'; ctx.arc(0, 20, 7, 0, Math.PI); ctx.closePath(); ctx.fill(); }
      else { ctx.arc(0, 17, 6, Math.PI * .15, Math.PI * .85); ctx.stroke(); }
    }
    ctx.restore();
  }
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(bg, 0, 0, W, H);
    var t = G.t, i;
    // storm paths while planning
    if (G.mode === 'draw') {
      ctx.fillStyle = 'rgba(61,71,95,.55)';
      G.storms.forEach(function (c) { c.path.forEach(function (p, k) { if (k) { ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fill(); } }); });
      if (G.round <= 2 && !G.pts.length) {
        ctx.save(); ctx.setLineDash([8, 9]); ctx.strokeStyle = 'rgba(22,49,95,' + (.35 + Math.sin(t * 3) * .12) + ')'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(JX - 100, GY); ctx.bezierCurveTo(JX - 100, GY - 150, JX + 100, GY - 150, JX + 100, GY); ctx.stroke(); ctx.restore();
      }
    }
    var wob = G.wobble > 0 ? Math.sin(t * 60) * 3 : 0;
    G.fluffy.forEach(function (c) { c.x += wob; drawCloud(c, t); c.x -= wob; });
    drawJimothy(t);
    drawLine();
    G.mosq.forEach(drawMosq);
    G.storms.forEach(function (c) { drawCloud(c, t); });
    G.sparks.forEach(function (s) { ctx.fillStyle = 'rgba(255,225,77,' + (s.t / .35) + ')'; ctx.beginPath(); ctx.arc(s.x + rnd(-3, 3), s.y + rnd(-3, 3), 3 + s.t * 8, 0, 7); ctx.fill(); });
    if (G.mode === 'clear') {
      var a = Math.min(1, G.clearT * 3), y = 190 - (1 - a) * 20;
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
      ctx.fillStyle = '#fff'; rr(80, y - 46, 320, 78, 22); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      ctx.fillStyle = '#16315f'; ctx.font = '700 38px Fredoka, Trebuchet MS, sans-serif'; ctx.fillText('Round ' + G.round + ' clear!', 240, y + 6);
      ctx.restore();
    }
    if (G.mode === 'over') { ctx.fillStyle = 'rgba(229,72,77,' + Math.max(0, .25 - G.bitT * .2) + ')'; ctx.fillRect(0, 0, W, H); }
  }

  /* ---------- loop ---------- */
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    update(dt); render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  try { $('startBtn').focus({ preventScroll: true }); } catch (e) {}
})();
