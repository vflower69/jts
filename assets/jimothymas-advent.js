if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
/* 12 Days of Jimothymas. Card 1 opens Dec 13, card 12 opens Dec 24 (device local time). */
(function () {
  'use strict';

  var YEAR = 2026, FIRST_DAY = 13, DAYS = 12;
  var KEY = 'jimothymas-advent-opened';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#d94a4a', '#2f9e5b', '#3a7bd5', '#e08a1e'];
  var MONTH = 'Dec';

  /* ---------- the date (preview with ?date=2026-12-20 or #date-2026-12-20) ---------- */
  var fixedNow = null;
  (function () {
    var m = /[?&]date=(\d{4})-(\d{1,2})-(\d{1,2})/.exec(location.search) || /#date-(\d{4})-(\d{1,2})-(\d{1,2})/.exec(location.hash);
    if (m) fixedNow = new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0);
  })();
  function now() { return fixedNow || new Date(); }
  function openDate(i) { return new Date(YEAR, 11, FIRST_DAY + i, 0, 0, 0); }
  function isUnlocked(i) { return now() >= openDate(i); }

  var opened = {};
  try { opened = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { opened = {}; }
  function saveOpened() { try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch (e) {} }

  /* ---------- sound ---------- */
  var ac = null;
  function audio() {
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) { try { ac = new C(); } catch (e) {} } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d, type, vol, delay) {
    if (!audio()) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol || .09, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02);
  }
  function chime() { [784, 988, 1175].forEach(function (f, i) { tone(f, .3, 'sine', .07, i * .09); }); }

  /* ---------- string lights ---------- */
  (function () {
    var box = $('lights'), cols = ['#ff5d5d', '#ffd166', '#5ad1ff', '#7be495', '#ff8fb1'];
    for (var i = 0; i < 28; i++) {
      var b = document.createElement('i'); b.className = 'bulb';
      b.style.setProperty('--c', cols[i % cols.length]); b.style.setProperty('--d', (i % 7) * .3 + 's'); box.appendChild(b);
    }
  })();

  /* ---------- the grid ---------- */
  var grid = $('grid'), cards = [];
  var TITLES = ['Hat Trick', 'Cookie Monster', 'Ballard Snow Globe', 'Mystery Gift', 'Fortune Cookie', 'Jingle Jam',
    'Letter to Santa', 'Snow-Raccoon', 'Trim the Tree', 'Trash Can Hide and Seek', 'Cocoa Break', 'Merry Jimothymas!'];
  var ICONS = ['🎩', '🍪', '❄️', '🎁', '🥠', '🎹', '💌', '⛄', '🎄', '🗑️', '☕', '🎆'];
  function dateLabel(i) { return MONTH + ' ' + (FIRST_DAY + i); }
  for (var ci = 0; ci < DAYS; ci++) (function (i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'card'; b.setAttribute('role', 'listitem'); b.style.setProperty('--c', COLORS[i % COLORS.length]);
    b.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="d">' + dateLabel(i) + '</span>';
    b.addEventListener('click', function () { clickCard(i); });
    grid.appendChild(b); cards.push(b);
  })(ci);

  function refresh() {
    var n = now(), count = 0, nextI = -1, readyI = -1;
    cards.forEach(function (b, i) {
      var un = isUnlocked(i), op = !!opened[i];
      b.classList.toggle('locked', !un); b.classList.toggle('open', un && op); b.classList.toggle('ready', un && !op);
      b.classList.toggle('first', un && !op && !cards.slice(0, i).some(function (x) { return x.classList.contains('ready'); }));
      var nEl = b.firstChild, dEl = b.lastChild;
      if (un && op) { nEl.textContent = ICONS[i]; dEl.textContent = TITLES[i].length > 12 ? 'Day ' + (i + 1) : TITLES[i]; }
      else { nEl.textContent = i + 1; dEl.textContent = un ? 'Open me!' : 'Opens ' + dateLabel(i); }
      b.setAttribute('aria-label', 'Day ' + (i + 1) + ', ' + dateLabel(i) + ': ' + (!un ? 'locked' : op ? TITLES[i] + ', opened' : 'ready to open'));
      b.setAttribute('aria-disabled', un ? 'false' : 'true');
      if (un && op) count++;
      if (!un && nextI < 0) nextI = i;
      if (un && !op && readyI < 0) readyI = i;
    });
    $('prog').textContent = count + ' of ' + DAYS + ' opened';
    var s;
    if (nextI === 0) s = 'The first card opens ' + dateLabel(0) + '. Come back then!';
    else if (readyI >= 0 && nextI >= 0) s = 'Card ' + (readyI + 1) + ' is ready! Card ' + (nextI + 1) + ' opens in ' + until(nextI) + '.';
    else if (readyI >= 0) s = 'Card ' + (readyI + 1) + ' is ready! That is every card unlocked.';
    else if (nextI >= 0) s = 'Next surprise (card ' + (nextI + 1) + ') opens in ' + until(nextI) + '.';
    else s = 'All 12 cards are open. Merry Jimothymas!';
    $('sub').textContent = s;
    var tag = $('peekTag');
    if (fixedNow) { tag.hidden = false; tag.textContent = 'Preview date: ' + MONTH + ' ' + fixedNow.getDate(); }
  }
  function until(i) {
    var ms = openDate(i) - now(), h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    if (h >= 48) return Math.ceil(h / 24) + ' days';
    if (h >= 1) return h + 'h ' + m + 'm';
    return Math.max(1, m) + ' min';
  }
  setInterval(refresh, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });

  function fit() {
    var board = $('board'), W = board.clientWidth, H = board.clientHeight, gap = 10;
    var portrait = W / Math.max(1, H) < 1.05, cols = portrait ? 3 : 4, rows = DAYS / cols;
    if (!portrait && W / H > 2.4) { cols = 6; rows = 2; }
    var s = Math.floor(Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows, 150));
    s = Math.max(40, s);
    document.documentElement.style.setProperty('--cell', s + 'px');
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', ' + s + 'px)';
  }
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('board'));

  /* ---------- modal ---------- */
  var modal = $('modal'), sheet = $('sheet'), scene = $('scene'), capEl = $('cap'), actions = $('actions');
  var cleanups = [], lastFocus = null, current = -1;
  function clickCard(i) {
    var b = cards[i];
    if (!isUnlocked(i)) {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      $('sub').textContent = 'Card ' + (i + 1) + ' opens ' + dateLabel(i) + ' (in ' + until(i) + '). No peeking!';
      tone(160, .15, 'square', .05); return;
    }
    openCard(i);
  }
  function openCard(i) {
    current = i; lastFocus = document.activeElement;
    sheet.style.setProperty('--c', COLORS[i % COLORS.length]);
    $('mEyebrow').textContent = 'Day ' + (i + 1) + ' of ' + DAYS + ' · ' + dateLabel(i);
    $('mTitle').textContent = TITLES[i];
    scene.innerHTML = ''; actions.innerHTML = ''; capEl.textContent = '';
    modal.hidden = false;
    var api = makeApi();
    try { SCENES[i](api); } catch (e) { capEl.textContent = 'Jimothy is shy today. Try again!'; if (window.console) console.error(e); }
    if (!opened[i]) { opened[i] = true; saveOpened(); refresh(); chime(); }
    $('closeBtn').focus({ preventScroll: true });
  }
  function closeCard() {
    cleanups.forEach(function (f) { try { f(); } catch (e) {} }); cleanups = [];
    modal.hidden = true; scene.innerHTML = ''; current = -1;
    refresh();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $('closeBtn').addEventListener('click', closeCard);
  modal.addEventListener('pointerdown', function (e) { if (e.target === modal) closeCard(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeCard(); return; }
    if (e.key === 'Tab') {
      var f = sheet.querySelectorAll('button:not([disabled])'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- scene helpers ---------- */
  function makeApi() {
    var api = {
      box: scene,
      cap: function (t) { capEl.textContent = t; },
      btn: function (label, fn, alt) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (alt ? ' alt' : ''); b.textContent = label;
        b.addEventListener('click', function () { fn(b); }); actions.appendChild(b); return b;
      },
      onClose: function (f) { cleanups.push(f); },
      stage: function (w, h, draw) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2), cv = document.createElement('canvas');
        cv.width = w * dpr; cv.height = h * dpr; cv.style.setProperty('--r', w / h); scene.appendChild(cv);
        var ctx = cv.getContext('2d'), run = true, last = performance.now(), t = 0, st = { cv: cv, ctx: ctx, W: w, H: h, t: 0 };
        function frame(now) {
          if (!run) return;
          var dt = Math.min(.05, (now - last) / 1000); last = now; st.t += dt;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
          draw(ctx, dt, st.t); requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        cleanups.push(function () { run = false; });
        st.pos = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; };
        st.down = function (fn) { cv.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); fn(st.pos(e), e); }); };
        return st;
      }
    };
    return api;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function ell(ctx, x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
  function sky(ctx, w, h, a, b) { var g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
  function emoji(ctx, ch, x, y, size) { ctx.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(ch, x, y); ctx.textBaseline = 'alphabetic'; }
  function text(ctx, t, x, y, size, color, weight) { ctx.font = (weight || 700) + ' ' + size + 'px Fredoka, "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = color; ctx.fillText(t, x, y); }

  /* ---------- Jimothy: round body, long legs, arched spine, NO tail, triangular face ---------- */
  var HATS = ['santa', 'elf', 'beanie', 'antlers', 'crown', 'tophat'];
  function hat(ctx, kind) {
    ctx.save(); ctx.lineJoin = 'round';
    if (kind === 'santa') {
      ctx.fillStyle = '#d93a3a'; ctx.beginPath(); ctx.moveTo(-34, -26); ctx.quadraticCurveTo(-14, -76, 34, -70); ctx.lineTo(38, -26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; rr(ctx, -42, -34, 84, 15, 7); ctx.fill(); ctx.beginPath(); ctx.arc(34, -70, 10, 0, 7); ctx.fill();
    } else if (kind === 'elf') {
      ctx.fillStyle = '#2f9e5b'; ctx.beginPath(); ctx.moveTo(-32, -26); ctx.quadraticCurveTo(-8, -50, 26, -90); ctx.quadraticCurveTo(24, -50, 32, -26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d93a3a'; rr(ctx, -38, -34, 76, 12, 6); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(26, -90, 7, 0, 7); ctx.fill();
    } else if (kind === 'beanie') {
      ctx.fillStyle = '#3a7bd5'; ctx.beginPath(); ctx.arc(0, -28, 35, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2a5ca8'; rr(ctx, -38, -36, 76, 14, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -66, 10, 0, 7); ctx.fill();
    } else if (kind === 'antlers') {
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(s * 20, -30); ctx.lineTo(s * 30, -64); ctx.moveTo(s * 26, -50); ctx.lineTo(s * 44, -58); ctx.moveTo(s * 30, -64); ctx.lineTo(s * 24, -80); ctx.stroke(); });
      ctx.fillStyle = '#e33'; ctx.beginPath(); ctx.arc(0, 8, 8, 0, 7); ctx.fill();
    } else if (kind === 'crown') {
      ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#d89b00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-28, -28); ctx.lineTo(-30, -58); ctx.lineTo(-14, -42); ctx.lineTo(0, -64); ctx.lineTo(14, -42); ctx.lineTo(30, -58); ctx.lineTo(28, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
      ['#d93a3a', '#3a7bd5', '#2f9e5b'].forEach(function (c, i) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-14 + i * 14, -34, 4, 0, 7); ctx.fill(); });
    } else if (kind === 'tophat') {
      ctx.fillStyle = '#1b1f2a'; rr(ctx, -22, -76, 44, 46, 4); ctx.fill(); rr(ctx, -36, -36, 72, 9, 4); ctx.fill();
      ctx.fillStyle = '#d93a3a'; ctx.fillRect(-22, -48, 44, 8);
    }
    ctx.restore();
  }
  function head(ctx, o) {
    var face = o.face || 'idle', tri = function (a, b, c, d, e, f) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = '#8d96a6'; tri(-44, -10, -40, -46, -12, -26); tri(44, -10, 40, -46, 12, -26);
    ctx.fillStyle = '#3b4252'; tri(-37, -14, -36, -34, -22, -24); tri(37, -14, 36, -34, 22, -24);
    ctx.lineWidth = 18; ctx.fillStyle = ctx.strokeStyle = '#9aa3b2';
    ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(0, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#343b4a'; rr(ctx, -37, -26, 74, 28, 14); ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = '#e9edf3'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(14, 2); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (o.mustache) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-8, 18, 9, 5, .3, 0, 7); ctx.ellipse(8, 18, 9, 5, -.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.ellipse(0, 6, 7, 5, 0, 0, 7); ctx.fill();
    var ex = [-17, 17], ey = -12;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    if (face === 'happy' || face === 'yum') {
      ex.forEach(function (x) { ctx.beginPath(); ctx.arc(x, ey + 4, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
    } else if (face === 'sleepy') {
      ex.forEach(function (x) { ctx.beginPath(); ctx.moveTo(x - 7, ey); ctx.lineTo(x + 7, ey); ctx.stroke(); });
    } else {
      var big = face === 'wow';
      ex.forEach(function (x) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, ey, big ? 9 : 8, big ? 10 : 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.arc(x + (o.look || 0), ey + 1, big ? 3 : 4.5, 0, 7); ctx.fill(); });
    }
    ctx.strokeStyle = '#1b1f2a'; ctx.lineWidth = 2.5; ctx.fillStyle = '#7a2a3a';
    if (face === 'happy') { ctx.beginPath(); ctx.arc(0, 15, 8, 0, Math.PI); ctx.closePath(); ctx.fill(); }
    else if (face === 'yum') { ctx.beginPath(); ctx.arc(0, 15, 7, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.ellipse(0, 24, 4, 5, 0, 0, 7); ctx.fill(); }
    else if (face === 'wow') { ctx.beginPath(); ctx.ellipse(0, 20, 5, 6, 0, 0, 7); ctx.fill(); }
    else if (face === 'sleepy') { ctx.beginPath(); ctx.moveTo(-5, 19); ctx.lineTo(5, 19); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, 16, 6, Math.PI * .15, Math.PI * .85); ctx.stroke(); }
    ctx.restore();
    if (o.hat) hat(ctx, o.hat);
  }
  // base at (x, y) = feet on the ground; s = scale. Height about 170 * s.
  function jim(ctx, x, y, s, o) {
    o = o || {};
    var belly = o.belly || 1, bob = o.bob || 0;
    ctx.save(); ctx.translate(x, y + bob * 0); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ell(ctx, 0, 3, 62, 9, 'rgba(0,0,0,.16)');
    ctx.strokeStyle = '#7f8898'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-26, -36); ctx.quadraticCurveTo(-62, -30, -46, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, -36); ctx.quadraticCurveTo(62, -30, 46, -6); ctx.stroke();
    ell(ctx, -46, -4, 15, 7, '#3b4252'); ell(ctx, 46, -4, 15, 7, '#3b4252');
    var by = -62 - bob;
    ell(ctx, 0, by, 52 * belly, 48, '#9aa3b2');
    ell(ctx, 0, by + 6, 31 * belly, 32, '#c9d0db');
    // arms
    ctx.strokeStyle = '#8a93a3'; ctx.lineWidth = 12;
    var up = o.armsUp ? 1 : 0, ay = o.armsUp ? -142 - bob : -50 - bob;
    [-1, 1].forEach(function (sg) {
      ctx.beginPath(); ctx.moveTo(sg * 38 * belly, -88 - bob); ctx.quadraticCurveTo(sg * 66 * belly, -76 - bob - up * 20, sg * (58 + up * 6) * belly, ay + (up ? 0 : -14)); ctx.stroke();
      ell(ctx, sg * (58 + up * 6) * belly, ay + (up ? 0 : -14), 10, 10, o.mitts ? '#d93a3a' : '#3b4252');
    });
    if (o.scarf) { ctx.strokeStyle = '#d93a3a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-36, -112 - bob); ctx.quadraticCurveTo(0, -96 - bob, 36, -112 - bob); ctx.stroke(); ctx.fillStyle = '#d93a3a'; rr(ctx, 14, -112 - bob, 14, 34, 5); ctx.fill(); }
    ctx.translate(0, -120 - bob); ctx.scale(1.08, 1.08);
    head(ctx, o);
    ctx.restore();
  }

  /* ================== the 12 surprises ================== */
  var SCENES = [];

  // 1. Hat Trick
  SCENES[0] = function (a) {
    var h = 0, pop = 0, caps = ['Santa hat. A classic.', 'Elf hat. Jingle jingle.', 'Beanie. Very Ballard.', 'Reindeer antlers. Rudolph who?', 'Crown. Raccoon royalty.', 'Top hat. Snowman mode.'];
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#cfe8ff', '#f3faff'); ell(c, 180, 292, 190, 30, '#fff');
      pop = Math.max(0, pop - dt * 3);
      var sq = 1 + Math.sin(pop * 12) * pop * .08;
      jim(c, 180, 285, 1.12 * sq, { hat: HATS[h], face: pop > 0 ? 'wow' : 'happy', bob: Math.sin(t * 3) * 2 });
    });
    function next() { h = (h + 1) % HATS.length; pop = 1; a.cap(caps[h]); tone(500 + h * 60, .12, 'triangle'); }
    st.down(next); a.cap(caps[0]); a.btn('Next hat', next);
  };

  // 2. Cookie Monster
  SCENES[1] = function (a) {
    var cookies, crumbs = [], eaten, yum = 0, belly = 1, burp = 0;
    function reset() { cookies = []; for (var i = 0; i < 6; i++) cookies.push({ x: 72 + i * 43, y: 266, on: true }); eaten = 0; belly = 1; burp = 0; crumbs = []; a.cap('Tap the cookies. Jimothy is hungry.'); }
    reset();
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#fff1d6', '#ffe0b0'); ell(c, 180, 282, 150, 24, '#e9c9a0'); ell(c, 180, 276, 140, 18, '#fff');
      yum = Math.max(0, yum - dt);
      jim(c, 180, 250, 1.0, { belly: belly, face: eaten >= 6 ? 'sleepy' : yum > 0 ? 'yum' : 'idle', hat: 'santa', bob: Math.sin(t * 3) });
      cookies.forEach(function (k) {
        if (!k.on) return;
        c.fillStyle = '#d9a05b'; c.beginPath(); c.arc(k.x, k.y, 17, 0, 7); c.fill();
        c.fillStyle = '#6b3f1d'; [[-6, -5], [5, -7], [0, 5], [8, 4], [-8, 6]].forEach(function (d) { c.beginPath(); c.arc(k.x + d[0], k.y + d[1], 2.6, 0, 7); c.fill(); });
      });
      crumbs = crumbs.filter(function (p) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.t > 0; });
      crumbs.forEach(function (p) { c.fillStyle = '#c88a45'; c.fillRect(p.x, p.y, 4, 4); });
      if (burp > 0) { burp -= dt; c.globalAlpha = Math.min(1, burp); text(c, 'BRRAAP!', 180, 60 - (1.6 - burp) * 20, 40, '#c0392b'); c.globalAlpha = 1; }
    });
    st.down(function (p) {
      cookies.forEach(function (k) {
        if (k.on && Math.hypot(p.x - k.x, p.y - k.y) < 24) {
          k.on = false; eaten++; yum = .8; belly += .07; tone(300 + eaten * 40, .1, 'square', .05);
          for (var i = 0; i < 10; i++) crumbs.push({ x: k.x, y: k.y, vx: rnd(-60, 60), vy: rnd(-120, -20), t: rnd(.4, .9) });
          if (eaten >= 6) { burp = 1.6; a.cap('Six cookies. Jimothy needs a nap.'); tone(110, .5, 'sawtooth', .08); }
          else a.cap('Cookies eaten: ' + eaten + ' of 6. Nom nom.');
        }
      });
    });
    a.btn('More cookies', reset);
  };

  // 3. Ballard Snow Globe
  SCENES[2] = function (a) {
    var fl = [], i, down = false, lx = 0, ly = 0;
    for (i = 0; i < 110; i++) fl.push({ x: rnd(80, 280), y: rnd(60, 230), vx: 0, vy: 0, r: rnd(1.5, 3.2), rest: false });
    function shake() { fl.forEach(function (f) { f.rest = false; f.vy = rnd(-160, -40); f.vx = rnd(-90, 90); }); tone(900, .2, 'triangle', .04); a.cap('Whoosh! Look at all that snow.'); }
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#16254f', '#2b3f78');
      ell(c, 180, 282, 90, 12, 'rgba(0,0,0,.3)');
      c.fillStyle = '#7a4b25'; rr(c, 100, 244, 160, 42, 10); c.fill(); c.fillStyle = '#b8793a'; rr(c, 108, 250, 144, 8, 4); c.fill();
      c.save(); c.beginPath(); c.arc(180, 140, 112, 0, 7); c.clip();
      sky(c, 360, 300, '#7fb9ee', '#d9efff');
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(180, 266, 130, 40, 0, 0, 7); c.fill();
      c.fillStyle = '#1f5d3a'; [[110, 232, 38], [250, 236, 44]].forEach(function (f) { c.beginPath(); c.moveTo(f[0] - 18, f[1]); c.lineTo(f[0], f[1] - f[2]); c.lineTo(f[0] + 18, f[1]); c.fill(); });
      jim(c, 180, 246, .62, { hat: 'santa', face: 'happy', scarf: true });
      c.fillStyle = '#fff';
      fl.forEach(function (f) {
        if (!f.rest) {
          f.vy += 70 * dt; f.vx *= .985; f.vy = Math.min(f.vy, 38 + f.r * 4); f.x += (f.vx + Math.sin(t * 2 + f.x) * 8) * dt; f.y += f.vy * dt;
          if (f.y > 236 + (f.x % 7)) { f.rest = true; f.y = 236 + (f.x % 7); f.vx = f.vy = 0; }
        }
        c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
      });
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.arc(180, 140, 112, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.beginPath(); c.arc(180, 140, 96, Math.PI * 1.1, Math.PI * 1.35); c.stroke();
      text(c, 'Ballard', 180, 275, 15, '#ffd166');
    });
    st.cv.addEventListener('pointerdown', function (e) { down = true; var p = st.pos(e); lx = p.x; ly = p.y; });
    st.cv.addEventListener('pointermove', function (e) {
      if (!down) return; var p = st.pos(e), d = Math.hypot(p.x - lx, p.y - ly);
      if (d > 14) { lx = p.x; ly = p.y; fl.forEach(function (f) { f.rest = false; f.vy -= rnd(20, 70); f.vx += rnd(-40, 40); }); }
    });
    window.addEventListener('pointerup', function up() { down = false; });
    a.cap('Shake the snow globe! Drag across it or tap the button.'); a.btn('Shake!', shake);
  };

  // 4. Mystery Gift
  SCENES[3] = function (a) {
    var items = [['🍟', 'A single cold French fry. Jimothy treasures it.'], ['🧢', 'A bottle cap. Shiny. Forever his.'], ['🥯', 'An everything bagel. Best day ever.'],
      ['🧦', 'One sock. Warm paws, even with no tail to wrap around.'], ['🪙', 'A penny from the Ballard Locks.'], ['🍣', 'A sushi roll. Nobody knows where from.'],
      ['🔦', 'A flashlight for midnight snack missions.'], ['🧀', 'A cheese rind. Fancy!']];
    var open = false, item = null, lid = 0, sp = [];
    function wrap() { open = false; item = null; lid = 0; a.cap('Tap the gift to open it!'); }
    function unwrap() {
      if (open) return; open = true; item = pick(items); a.cap(item[1]); chime();
      for (var i = 0; i < 24; i++) sp.push({ x: 180, y: 190, vx: rnd(-120, 120), vy: rnd(-220, -60), t: rnd(.6, 1.2), c: pick(['#ffd23f', '#ff8fb1', '#5ad1ff', '#7be495']) });
    }
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#d8f0e0', '#f4fff6'); ell(c, 180, 285, 150, 22, '#fff');
      if (open) lid = Math.min(1, lid + dt * 3);
      jim(c, 70, 270, .62, { face: open ? 'wow' : 'idle', hat: 'elf' });
      var bx = 180, by = 190;
      if (item) { var rise = Math.min(1, lid * 1.4); emoji(c, item[0], bx, by - 20 - rise * 70 + Math.sin(t * 3) * 3, 64); }
      c.fillStyle = '#d93a3a'; rr(c, bx - 55, by, 110, 80, 6); c.fill();
      c.fillStyle = '#ffd23f'; c.fillRect(bx - 8, by, 16, 80);
      c.save(); c.translate(0, -lid * 50); c.rotate(lid * .3);
      c.fillStyle = '#b92e2e'; rr(c, bx - 62, by - 24, 124, 28, 6); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(bx - 8, by - 24, 16, 28);
      c.beginPath(); c.ellipse(bx - 16, by - 34, 16, 11, -.4, 0, 7); c.ellipse(bx + 16, by - 34, 16, 11, .4, 0, 7); c.fill();
      c.restore();
      sp = sp.filter(function (s) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; return s.t > 0; });
      sp.forEach(function (s) { c.fillStyle = s.c; c.fillRect(s.x, s.y, 6, 6); });
    });
    st.down(unwrap); wrap(); a.btn('Wrap another', wrap);
  };

  // 5. Fortune Cookie
  SCENES[4] = function (a) {
    var fortunes = ['A shiny thing will find you. Say yes.', 'Not every bin needs checking. But check anyway.', 'You will meet a friendly neighbor with leftovers.',
      'The best naps follow two dinners.', 'Small paws, big adventures.', 'Today you will be exactly as cute as yesterday. Maximum.'];
    var cracked = false, k = 0, fortune = '';
    function fresh() { cracked = false; k = 0; a.cap('Tap the cookie to crack it open.'); }
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#fff0d0', '#ffe1b3'); ell(c, 180, 270, 140, 20, '#c9833d'); ell(c, 180, 266, 128, 15, '#f7f1e3');
      if (cracked) k = Math.min(1, k + dt * 3);
      jim(c, 70, 262, .58, { face: cracked ? 'happy' : 'idle', hat: 'beanie' });
      var cx = 205, cy = 190;
      if (cracked) {
        c.fillStyle = '#fff'; rr(c, cx - 96, cy - 112 + (1 - k) * 30, 192, 62, 6); c.fill(); c.strokeStyle = '#e3cfa8'; c.lineWidth = 2; c.stroke();
        c.font = '600 14px Nunito, sans-serif'; c.fillStyle = '#7a2a3a'; c.textAlign = 'center';
        var words = fortune.split(' '), line = '', y = cy - 92 + (1 - k) * 30;
        words.forEach(function (w) { if ((line + w).length > 28) { c.fillText(line, cx, y); line = ''; y += 17; } line += w + ' '; });
        c.fillText(line, cx, y);
      }
      [[-1, 0], [1, 0]].forEach(function (s) {
        c.save(); c.translate(cx + s[0] * k * 38, cy - 24 + k * 14); c.rotate(s[0] * k * .45);
        c.fillStyle = '#e3a857'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s[0] * 62, -30, s[0] * 54, 34); c.quadraticCurveTo(s[0] * 20, 52, 0, 38); c.closePath(); c.fill();
        c.strokeStyle = '#b97f33'; c.lineWidth = 2; c.stroke(); c.restore();
      });
    });
    st.down(function () { if (!cracked) { cracked = true; fortune = pick(fortunes); a.cap('"' + fortune + '"'); tone(700, .05, 'square', .06); tone(520, .1, 'square', .05, .05); } });
    fresh(); a.btn('Another cookie', fresh);
  };

  // 6. Jingle Jam
  SCENES[5] = function (a) {
    var notes = [['C', 261.63], ['D', 293.66], ['E', 329.63], ['F', 349.23], ['G', 392], ['A', 440], ['B', 493.88], ['C', 523.25]];
    var lit = -1, litT = 0, bounce = 0, timers = [];
    function play(i) { tone(notes[i][1], .45, 'triangle', .12); lit = i; litT = .25; bounce = 1; }
    var st = a.stage(360, 280, function (c, dt, t) {
      sky(c, 360, 280, '#1f2d5c', '#34498f');
      litT -= dt; bounce = Math.max(0, bounce - dt * 4);
      jim(c, 180, 150, .78, { hat: 'santa', face: bounce > 0 ? 'happy' : 'idle', armsUp: bounce > .4, mitts: true, bob: bounce * 8 });
      for (var i = 0; i < 8; i++) {
        c.fillStyle = (lit === i && litT > 0) ? '#ffd166' : '#fff'; rr(c, 10 + i * 42, 160, 40, 112, 7); c.fill();
        c.strokeStyle = '#7a8399'; c.lineWidth = 2; c.stroke();
        text(c, notes[i][0], 30 + i * 42, 262, 14, '#34498f');
      }
    });
    st.down(function (p) { if (p.y > 150) play(Math.max(0, Math.min(7, Math.floor((p.x - 10) / 42)))); });
    var seq = [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2, 3, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 2, 1, 4], dur = [1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 4, 1, 1, 1, 1, 1, 1, 1, .5, .5, 1, 1, 1, 2, 2];
    a.cap('Tap the keys, or let Jimothy play.');
    a.btn('Play Jingle Bells', function (b) {
      timers.forEach(clearTimeout); timers = []; var at = 0;
      seq.forEach(function (n, k) { timers.push(setTimeout(function () { play(n); }, at)); at += dur[k] * 260; });
      a.cap('Jingle bells, jingle bells...');
    }, true);
    a.onClose(function () { timers.forEach(clearTimeout); });
  };

  // 7. Letter to Santa
  SCENES[6] = function (a) {
    var wishes = ['A fancy trash can lid', 'An everything bagel', 'Warmer socks', 'A Ballard farmers market pass', 'One extra long nap'];
    var paper = document.createElement('div'); paper.className = 'letter';
    paper.innerHTML = '<p>Dear Santa,</p>';
    var boxes = [];
    wishes.forEach(function (w) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wish'; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', 'false');
      b.innerHTML = '<i></i><span>' + w + '</span>';
      b.addEventListener('click', function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); tone(600, .06, 'triangle', .06); upd(); });
      paper.appendChild(b); boxes.push(b);
    });
    var sig = document.createElement('p'); sig.textContent = 'Love, Jimothy (Ballard, no tail)'; paper.appendChild(sig);
    var stamp = document.createElement('div'); stamp.className = 'stamp'; stamp.textContent = 'APPROVED'; paper.appendChild(stamp);
    a.box.appendChild(paper);
    var send = a.btn('Send to Santa', function () {
      var n = boxes.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; }).length;
      stamp.classList.remove('on'); void stamp.offsetWidth; stamp.classList.add('on'); chime();
      a.cap('Santa replies: "Ho ho ho! ' + n + (n === 1 ? ' wish' : ' wishes') + ' approved. Jimothy has been mostly good. Stay out of the neighbors\' bins."');
    });
    function upd() { send.disabled = !boxes.some(function (b) { return b.getAttribute('aria-checked') === 'true'; }); }
    upd(); a.cap('Check what Jimothy wants for Jimothymas.');
  };

  // 8. Snow-Raccoon
  SCENES[7] = function (a) {
    var step = 0, tailT = 0, caps = ['A pile of snow. What could it become?', 'A big round base.', 'A middle ball.', 'A head. Round at the top, pointy at the chin.', 'The mask! Now he looks like a raccoon.', 'Two little ears.', 'A cozy scarf.', 'Now a tail...?', 'No tail! Jimothy has no tail. Poof.', 'Done! Happy Jimothymas from the snow-raccoon.'];
    function adv() { if (step < 9) { step++; tailT = 0; a.cap(caps[step]); tone(400 + step * 50, .1, 'triangle', .07); } }
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#bfe0ff', '#eef8ff'); ell(c, 180, 280, 190, 36, '#fff');
      if (step === 7) tailT += dt; if (step === 8) tailT += dt;
      var sn = '#fff', ol = '#b9d3ee';
      function ball(x, y, r) { c.fillStyle = sn; c.strokeStyle = ol; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      if (step === 0) { for (var i = 0; i < 6; i++) ell(c, 120 + i * 24, 270 - (i % 2) * 4, 18, 9, '#fff'); return; }
      if (step >= 7 && step < 9) { /* tail attempt drawn below */ }
      if (step >= 1) ball(180, 232, 52);
      if (step >= 2) ball(180, 158, 38);
      if (step >= 3) {
        c.fillStyle = sn; c.strokeStyle = ol; c.lineWidth = 3; c.lineJoin = 'round';
        if (step >= 5) { [-1, 1].forEach(function (s) { c.fillStyle = '#e5eef8'; c.beginPath(); c.moveTo(180 + s * 34, 88); c.lineTo(180 + s * 28, 62); c.lineTo(180 + s * 12, 80); c.closePath(); c.fill(); c.stroke(); }); }
        c.fillStyle = sn; c.beginPath(); c.moveTo(142, 88); c.lineTo(218, 88); c.lineTo(180, 138); c.closePath(); c.fill(); c.stroke();
      }
      if (step >= 4) {
        c.fillStyle = '#343b4a'; rr(c, 146, 94, 68, 22, 11); c.fill();
        ell(c, 166, 105, 6, 7, '#fff'); ell(c, 194, 105, 6, 7, '#fff'); ell(c, 167, 106, 2.5, 3, '#111'); ell(c, 193, 106, 2.5, 3, '#111');
        ell(c, 180, 122, 5, 4, '#1b1f2a');
      }
      if (step >= 6) { c.strokeStyle = '#d93a3a'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 142); c.quadraticCurveTo(180, 154, 210, 142); c.stroke(); c.fillStyle = '#d93a3a'; rr(c, 196, 142, 12, 30, 5); c.fill(); }
      if (step >= 9) { c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.lineCap = 'round'; var w = Math.sin(t * 8) * 8; c.beginPath(); c.moveTo(136, 190); c.lineTo(100, 160 + w); c.moveTo(224, 190); c.lineTo(260, 160 - w); c.stroke(); }
      else if (step >= 3) { c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(136, 190); c.lineTo(104, 206); c.moveTo(224, 190); c.lineTo(256, 206); c.stroke(); }
      if (step === 7 || step === 8) {
        var al = step === 8 ? Math.max(0, 1 - tailT * 2) : 1; c.globalAlpha = al;
        c.strokeStyle = '#8d96a6'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(228, 250); c.quadraticCurveTo(290, 240, 280, 190); c.stroke();
        c.strokeStyle = '#343b4a'; c.lineWidth = 17; c.setLineDash([8, 12]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        if (step === 8 && tailT < .7) { c.fillStyle = 'rgba(255,255,255,.9)'; for (var q = 0; q < 6; q++) { c.beginPath(); c.arc(265 + Math.cos(q) * tailT * 60, 210 + Math.sin(q * 2) * tailT * 50, 6, 0, 7); c.fill(); } }
      }
    });
    st.down(adv); a.cap(caps[0]); var b = a.btn('Add next piece', function () { adv(); if (step >= 9) b.disabled = true; });
    st.cv.addEventListener('pointerdown', function () { if (step >= 9) b.disabled = true; });
    a.btn('Start over', function () { step = 0; b.disabled = false; a.cap(caps[0]); }, true);
  };

  // 9. Trim the Tree
  SCENES[8] = function (a) {
    var orn = [], lights = true, cols = ['#ff4d6d', '#ffd23f', '#5ad1ff', '#b69cff', '#7be495'];
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#17274f', '#2c4380'); ell(c, 180, 296, 200, 26, '#e8f2ff');
      c.fillStyle = '#6b3f1d'; c.fillRect(168, 238, 24, 36);
      [[198, 150], [160, 120], [120, 92]].forEach(function (l, i) { c.fillStyle = i % 2 ? '#2a8a52' : '#1f7a45'; c.beginPath(); c.moveTo(180 - l[1] / 1.2, 60 + (i + 1) * 62 - (i ? 6 : 0) + 6 - (i === 2 ? 0 : 0)); c.lineTo(180, 40 + i * 52); c.lineTo(180 + l[1] / 1.2, 60 + (i + 1) * 62 - (i ? 6 : 0) + 6); c.closePath(); c.fill(); });
      c.fillStyle = '#ffd23f'; c.beginPath(); for (var p = 0; p < 10; p++) { var r = p % 2 ? 7 : 16, an = -Math.PI / 2 + p * Math.PI / 5; c.lineTo(180 + Math.cos(an) * r, 36 + Math.sin(an) * r); } c.closePath(); c.fill();
      if (lights) for (var i = 0; i < 16; i++) { var ly = 80 + i * 10, lx = 180 + Math.sin(i * 1.7) * (ly - 40) * .55; c.fillStyle = cols[i % 5]; c.globalAlpha = .5 + Math.sin(t * 4 + i) * .5 * (reduce ? 0 : 1) + (reduce ? .5 : 0); c.beginPath(); c.arc(lx, ly, 3.4, 0, 7); c.fill(); c.globalAlpha = 1; }
      orn.forEach(function (o) { var s = Math.min(1, (t - o.t0) * 5); c.fillStyle = o.c; c.beginPath(); c.arc(o.x, o.y + (1 - s) * -14, 9 * s, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(o.x - 3, o.y - 3 + (1 - s) * -14, 2.6 * s, 0, 7); c.fill(); });
      jim(c, 290, 290, .72, { hat: 'santa', scarf: true, face: orn.length >= 8 ? 'happy' : orn.length ? 'wow' : 'idle', look: -2 });
    });
    st.down(function (p) {
      if (p.y > 70 && p.y < 262 && Math.abs(p.x - 180) < (p.y - 44) * .62) { orn.push({ x: p.x, y: p.y, c: cols[orn.length % cols.length], t0: st.t }); tone(700 + (orn.length % 5) * 90, .12, 'sine', .08); a.cap(orn.length >= 8 ? 'Gorgeous! ' + orn.length + ' ornaments.' : orn.length + ' ornament' + (orn.length > 1 ? 's' : '') + ' on the tree.'); }
      else a.cap('Tap on the branches to hang an ornament.');
    });
    a.cap('Tap on the branches to hang ornaments.');
    a.btn('Lights on/off', function () { lights = !lights; }); a.btn('Clear tree', function () { orn = []; a.cap('A fresh tree. Start decorating!'); }, true);
  };

  // 10. Trash Can Hide and Seek
  SCENES[9] = function (a) {
    var xs = [66, 180, 294], hid, lid, shown, tries, finds = 0, junk = ['🍌', '🥪', '☕', '🦴', '🥫', '👟'], jk, found, party = 0;
    var remarks = ['Just a banana peel. Gross.', 'A half-eaten sandwich. Tempting, but no Jimothy.', 'A cold latte. Still no Jimothy.', 'A bone? Rude. Not here.', 'A can of beans. Not here.', 'One shoe. Try another!'];
    function hide() { hid = Math.floor(Math.random() * 3); lid = [0, 0, 0]; shown = [false, false, false]; tries = 0; found = false; jk = junk.slice().sort(function () { return Math.random() - .5; }); a.cap('Jimothy is hiding in a trash can. Which one?'); }
    hide();
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#37425f', '#5a6a8f'); c.fillStyle = '#2b3550'; c.fillRect(0, 240, 360, 60); party = Math.max(0, party - dt);
      xs.forEach(function (x, i) {
        if (shown[i]) lid[i] = Math.min(1, lid[i] + dt * 5);
        if (shown[i] && i === hid) jim(c, x, 262 - Math.min(1, lid[i]) * 12, .46, { face: 'happy', armsUp: true, hat: 'santa', bob: Math.abs(Math.sin(t * 8)) * 4 });
        else if (shown[i]) emoji(c, jk[i], x, 226 - lid[i] * 14, 44);
        c.fillStyle = '#8a93a3'; c.beginPath(); c.moveTo(x - 38, 200); c.lineTo(x + 38, 200); c.lineTo(x + 30, 270); c.lineTo(x - 30, 270); c.closePath(); c.fill();
        c.strokeStyle = '#6b7384'; c.lineWidth = 3; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 12, 208); c.lineTo(x + k * 9, 262); c.stroke(); }
        c.save(); c.translate(x - 42 * lid[i] * 1.2, 196 - lid[i] * 36); c.rotate(-lid[i] * .7); c.fillStyle = '#a0a9b8'; rr(c, -42, -10, 84, 14, 6); c.fill(); c.restore();
      });
      if (party > 0) for (var q = 0; q < 14; q++) { c.fillStyle = ['#ffd23f', '#ff8fb1', '#5ad1ff', '#7be495'][q % 4]; c.fillRect(30 + q * 23, ((t * 120 + q * 41) % 260), 6, 10); }
    });
    st.down(function (p) {
      if (found) return;
      xs.forEach(function (x, i) {
        if (!shown[i] && Math.abs(p.x - x) < 44 && p.y > 150) {
          shown[i] = true; tries++;
          if (i === hid) { found = true; finds++; party = 2; chime(); a.cap('Found him in ' + tries + (tries === 1 ? ' try' : ' tries') + '! Total finds: ' + finds + '.'); }
          else { tone(180, .15, 'square', .05); a.cap(remarks[(i + tries) % remarks.length]); }
        }
      });
    });
    a.btn('Hide again', hide);
  };

  // 11. Cocoa Break
  SCENES[10] = function (a) {
    var drops = [], inMug = 0, sipped = false, level = 1, sip = 0;
    function refill() { drops = []; inMug = 0; sipped = false; level = 1; a.cap('Tap the marshmallows to drop them into the cocoa.'); }
    var st = a.stage(360, 300, function (c, dt, t) {
      sky(c, 360, 300, '#3a2a28', '#5b4038');
      for (var i = 0; i < 5; i++) { var used = i < inMug + drops.length; if (!used) { c.fillStyle = '#fff'; rr(c, 40 + i * 36, 28, 28, 24, 7); c.fill(); } }
      sip = Math.max(0, sip - dt);
      jim(c, 180, 292, 1.02, { hat: 'santa', face: sipped ? 'yum' : inMug >= 3 ? 'happy' : 'idle', mustache: sipped, bob: Math.sin(t * 2) });
      c.fillStyle = '#e9edf3'; rr(c, 126, 214, 108, 80, 14); c.fill(); c.strokeStyle = '#e9edf3'; c.lineWidth = 12; c.beginPath(); c.arc(240, 252, 22, -1.2, 1.2); c.stroke();
      c.fillStyle = '#d93a3a'; c.fillRect(126, 244, 108, 8);
      ell(c, 180, 216, 52, 10, '#6b3f1d'); c.fillStyle = '#7a4a25'; c.beginPath(); c.ellipse(180, 216 + (1 - level) * 6, 48, 8, 0, 0, 7); c.fill();
      for (var m = 0; m < inMug; m++) { c.fillStyle = '#fff'; rr(c, 146 + m * 16, 206 + (m % 2) * 4, 18, 14, 5); c.fill(); }
      drops = drops.filter(function (d) { d.y += d.v * dt; d.v += 500 * dt; if (d.y > 206) { inMug++; tone(500, .08, 'sine', .06); a.cap(inMug + (inMug === 1 ? ' marshmallow' : ' marshmallows') + ' in the cocoa.'); return false; } return true; });
      drops.forEach(function (d) { c.fillStyle = '#fff'; rr(c, d.x, d.y, 18, 14, 5); c.fill(); });
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.lineCap = 'round';
      [150, 180, 210].forEach(function (x, i) { c.beginPath(); c.moveTo(x, 200); c.quadraticCurveTo(x + Math.sin(t * 2 + i) * 10, 184, x + Math.sin(t * 2 + i + 1) * 8, 168 - (t * 10 + i * 6) % 6); c.stroke(); });
    });
    st.down(function (p) {
      if (p.y < 70 && !sipped) {
        var i = Math.floor((p.x - 40) / 36), used = inMug + drops.length;
        if (i >= used && i < 5 && i === used) drops.push({ x: 146 + (inMug + drops.length) * 16, y: 52, v: 20 });
        else if (i >= used && i < 5) drops.push({ x: 146 + (inMug + drops.length) * 16, y: 52, v: 20 });
      }
    });
    a.cap('Tap the marshmallows to drop them into the cocoa.');
    a.btn('Take a sip', function () { if (!sipped) { sipped = true; level = .6; a.cap('Mmm! Whipped cream mustache. Cozy.'); tone(220, .3, 'sine', .06); } }, true);
    a.btn('Refill', refill);
  };

  // 12. Merry Jimothymas!
  SCENES[11] = function (a) {
    var fw = [], count = 0, auto = 0;
    var openN = Object.keys(opened).filter(function (k) { return opened[k]; }).length;
    function burst(x, y) {
      var col = pick(['#ffd23f', '#ff6b8b', '#5ad1ff', '#7be495', '#c9a6ff']);
      for (var i = 0; i < 42; i++) { var an = i / 42 * 6.283, sp = rnd(60, 150); fw.push({ x: x, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t: rnd(.9, 1.5), c: col }); }
      tone(rnd(200, 400), .25, 'sawtooth', .04); tone(rnd(900, 1400), .1, 'square', .02, .12);
    }
    var st = a.stage(360, 320, function (c, dt, t) {
      sky(c, 360, 320, '#0a1330', '#243a78');
      c.fillStyle = '#e8f2ff'; ell(c, 180, 320, 220, 40, '#e8f2ff');
      auto -= dt; if (auto <= 0) { burst(rnd(50, 310), rnd(80, 190)); auto = rnd(.7, 1.4); }
      fw = fw.filter(function (f) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 90 * dt; f.vx *= .985; return f.t > 0; });
      fw.forEach(function (f) { c.globalAlpha = Math.min(1, f.t); c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, 2.6, 0, 7); c.fill(); }); c.globalAlpha = 1;
      var j = Math.abs(Math.sin(t * 4)) * 14;
      jim(c, 180, 308 - j, .92, { hat: 'santa', armsUp: true, mitts: true, scarf: true, face: 'happy' });
      c.fillStyle = '#d93a3a'; rr(c, 252, 270, 42, 38, 4); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(270, 270, 6, 38); rr(c, 60, 276, 36, 32, 4); c.fillStyle = '#2f9e5b'; c.fill(); c.fillStyle = '#fff'; c.fillRect(75, 276, 6, 32);
      text(c, 'Merry Jimothymas!', 180, 46, 32, '#ffd166');
    });
    st.down(function (p) { count++; burst(p.x, p.y); });
    a.cap('You opened ' + openN + ' of 12 surprises. Tap for fireworks! Love, Jimothy and the whole Ballard crew.');
    a.btn('Fireworks!', function () { for (var i = 0; i < 3; i++) setTimeout(function () { burst(rnd(50, 310), rnd(40, 150)); }, i * 200); });
  };

  /* ---------- go ---------- */
  fit(); refresh();
})();
