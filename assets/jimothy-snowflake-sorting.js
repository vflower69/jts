if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
/* Jimothy Sorts Snowflakes. Needs jimothy-snowflake-sprites.js loaded first (window.SNOWFLAKE_SPRITES, 15 images). */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var LEVEL_SECONDS = 180, PER_SHAPE = 24, SEL_MAX = 11, SPIN_CD = 5, UNDO_CD = 10;
  var COLORS = ['#5ad1ff', '#ffc94d', '#ff8fb1', '#7be495', '#b69cff'];
  // shapes that look alike share a family; early levels never mix two from one family
  var FAMILY = ['P', 'D', 'B', 'H', 'S', 'D', 'P', 'D', 'S', 'P', 'H', 'A', 'D', 'D', 'P'];
  var BEST_KEY = 'jimothy-snowflakes-best';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var el = {
    level: $('level'), shapeCount: $('shapeCount'), clock: $('clock'), fill: $('timeFill'), cleared: $('cleared'), best: $('best'),
    bubble: $('bubble'), mute: $('muteBtn'), bag: $('bag'), bagLeft: $('bagLeft'), spin: $('spinBtn'), undo: $('undoBtn'),
    spinCd: $('spinCd'), undoCd: $('undoCd'), sel: $('sel'), selCount: $('selCount'), cats: $('cats'), status: $('status'),
    start: $('startCard'), clear: $('clearCard'), over: $('overCard'), jim: $('jim')
  };

  var sprites = window.SNOWFLAKE_SPRITES, DECOY_PER = 24, DECOY_COLORS = ['#ff7a59', '#c9a27a'], DECOY_NAMES = ['Garden gnome', 'Pinecone'];
  if (!sprites || sprites.length < 15) {
    el.start.querySelector('.card').innerHTML = '<h2>Snowflake pictures missing</h2><p>Make sure <b>jimothy-snowflake-sprites.js</b> is in the same assets folder as the game files, then reload.</p>';
    return;
  }
  // two decoys drawn in code: 15 = garden gnome, 16 = pinecone
  (function () {
    function mk(draw) { var c = document.createElement('canvas'); c.width = c.height = 96; draw(c.getContext('2d')); return c.toDataURL('image/png'); }
    sprites = sprites.slice(0, 15);
    sprites.push(mk(function (g) {
      g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#1a1020';
      g.fillStyle = '#3b6fd1'; g.beginPath(); g.roundRect ? g.roundRect(28, 62, 40, 26, 8) : g.rect(28, 62, 40, 26); g.fill(); g.stroke();
      g.fillStyle = '#6b3f1d'; g.fillRect(30, 86, 14, 8); g.fillRect(52, 86, 14, 8);
      g.fillStyle = '#f2b38a'; g.beginPath(); g.arc(48, 46, 15, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(28, 48); g.quadraticCurveTo(48, 40, 68, 48); g.quadraticCurveTo(66, 74, 48, 88); g.quadraticCurveTo(30, 74, 28, 48); g.fill(); g.stroke();
      g.fillStyle = '#e8836a'; g.beginPath(); g.arc(48, 47, 6, 0, 7); g.fill();
      g.fillStyle = '#d93a3a'; g.beginPath(); g.moveTo(26, 40); g.quadraticCurveTo(40, 34, 44, 4); g.quadraticCurveTo(62, 14, 70, 40); g.quadraticCurveTo(48, 32, 26, 40); g.fill(); g.stroke();
    }));
    sprites.push(mk(function (g) {
      g.lineJoin = 'round'; g.lineWidth = 2.5; g.strokeStyle = '#3a2210';
      g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(48, 54, 24, 34, 0, 0, 7); g.fill(); g.stroke();
      for (var r = 0; r < 6; r++) for (var q = 0; q < 4; q++) {
        var x = 30 + q * 12 + (r % 2) * 6, y = 32 + r * 10;
        g.fillStyle = r % 2 ? '#a8703a' : '#bd8446'; g.beginPath(); g.moveTo(x - 7, y - 4); g.quadraticCurveTo(x, y - 8, x + 7, y - 4); g.lineTo(x + 5, y + 6); g.lineTo(x, y + 9); g.lineTo(x - 5, y + 6); g.closePath(); g.fill(); g.stroke();
      }
      g.strokeStyle = '#4a2f14'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(48, 20); g.lineTo(52, 8); g.stroke();
    }));
  })();
  var st = document.createElement('style');
  st.textContent = sprites.map(function (u, i) { return '.sf-' + i + '{background-image:url("' + u + '")}'; }).join('\n');
  document.head.appendChild(st);

  var G = {
    mode: 'ready', level: 1, shapes: [], flakes: [], sel: [], done: [], timeLeft: LEVEL_SECONDS,
    spinCd: 0, undoCd: 0, lastPick: null, cleared: 0, best: 0, startBest: 0, uid: 0,
    face: 'idle', happyUntil: 0, prevSet: '', zTop: 1, muted: false
  };
  try { G.best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e) {}
  el.best.textContent = G.best;

  /* ---------- sound ---------- */
  var ac = null;
  function ensureAudio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (C) { try { ac = new C(); } catch (e) {} }
  }
  function tone(f, d, type, vol, delay, f2) {
    if (!ac || G.muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, vol) {
    if (!ac || G.muted) return;
    var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
    for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), g = ac.createGain();
    g.gain.value = vol || .05; s.buffer = b; s.connect(g); g.connect(ac.destination); s.start();
  }
  var sfx = {
    pick: function () { tone(660, .07, 'triangle', .07); },
    triple: function () { tone(523, .12, 'triangle', .09); tone(659, .12, 'triangle', .09, .08); tone(784, .2, 'triangle', .09, .16); },
    clear: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .25, 'triangle', .1, i * .12); }); },
    over: function () { tone(400, .6, 'sawtooth', .07, 0, 100); },
    spin: function () { noise(.5, .05); tone(300, .5, 'sine', .04, 0, 700); },
    undo: function () { tone(500, .15, 'square', .04, 0, 300); },
    decoy: function () { tone(330, .1, 'sine', .06); tone(247, .18, 'sine', .06, .08); },
    no: function () { tone(150, .15, 'square', .05); }
  };
  ['touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, ensureAudio, { passive: true }); });
  el.mute.addEventListener('click', function () {
    G.muted = !G.muted; el.mute.textContent = G.muted ? 'Sound off' : 'Sound on'; el.mute.setAttribute('aria-pressed', G.muted);
  });

  /* ---------- helpers ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function say(t) { el.bubble.textContent = t; }
  function announce(t) { el.status.textContent = t; }
  function orderOf(f) { var i = G.shapes.indexOf(f.shape); return i >= 0 ? i : G.shapes.length + f.shape - 15; }
  function colorOf(f) { return f.shape >= 15 ? DECOY_COLORS[f.shape - 15] : COLORS[orderOf(f)]; }
  function shapeCountFor(l) { return l <= 3 ? 3 : l <= 6 ? 4 : 5; }

  function pickShapes(level) {
    var k = shapeCountFor(level), set, tries = 0;
    do {
      if (level < 10) {
        var fams = shuffle(['P', 'D', 'B', 'H', 'S', 'A']).slice(0, k);
        set = fams.map(function (f) {
          var opts = []; FAMILY.forEach(function (x, i) { if (x === f) opts.push(i); });
          return opts[Math.floor(Math.random() * opts.length)];
        });
      } else {
        var all = []; for (var i = 0; i < 15; i++) all.push(i);
        set = shuffle(all).slice(0, k);
      }
      tries++;
    } while (set.slice().sort().join() === G.prevSet && tries < 20);
    G.prevSet = set.slice().sort().join();
    return set;
  }

  /* ---------- the pile ---------- */
  function setSizes() {
    var small = window.innerWidth <= 640;
    document.documentElement.style.setProperty('--bag', (small ? 40 : 44) + 'px');
    return small ? 40 : 44;
  }
  function pileHeight(n) {
    var s = setSizes(), w = el.bag.clientWidth || 320;
    return Math.max(150, Math.min(440, Math.round(n * s * s * .95 / w)));
  }
  function bagFlakes() { return G.flakes.filter(function (f) { return f.inBag; }); }
  function randPos(others) {
    var best = null, bd = -1;
    for (var c = 0; c < 2; c++) {
      var p = { x: Math.random(), y: Math.random() }, md = 9;
      for (var i = 0; i < others.length; i++) {
        var dx = others[i].nx - p.x, dy = others[i].ny - p.y, d = dx * dx + dy * dy;
        if (d < md) md = d;
      }
      if (md > bd) { bd = md; best = p; }
    }
    return best;
  }
  function place(f) {
    f.el.style.left = 'calc((100% - var(--bag)) * ' + f.nx.toFixed(4) + ')';
    f.el.style.top = 'calc((100% - var(--bag)) * ' + f.ny.toFixed(4) + ')';
    f.el.style.zIndex = f.z;
  }
  function makeEl(f) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'flake sf sf-' + f.shape;
    b.setAttribute('aria-label', f.shape >= 15 ? DECOY_NAMES[f.shape - 15] + ' (decoy)' : 'Snowflake, shape ' + (orderOf(f) + 1));
    b.addEventListener('click', function () { pick(f); });
    f.el = b;
    return b;
  }
  function buildBag() {
    el.bag.innerHTML = '';
    el.bag.classList.add('nt');
    el.bag.style.height = pileHeight(G.flakes.length) + 'px';
    var order = shuffle(G.flakes.slice()), placed = [];
    order.forEach(function (f, i) {
      var p = randPos(placed);
      f.nx = p.x; f.ny = p.y; f.z = i + 1; f.inBag = true;
      G.zTop = i + 1;
      placed.push(f);
      el.bag.appendChild(makeEl(f)); place(f);
    });
    void el.bag.offsetWidth;
    el.bag.classList.remove('nt');
  }

  /* ---------- flying clones ---------- */
  function fly(from, toEl, idx, delay, hideEl) {
    var to = toEl.getBoundingClientRect();
    if (hideEl) hideEl.classList.add('hold');
    var c = document.createElement('div');
    c.className = 'flyer sf sf-' + idx;
    c.style.cssText = 'left:' + from.left + 'px;top:' + from.top + 'px;width:' + from.width + 'px;height:' + from.height + 'px';
    document.body.appendChild(c);
    function end() { if (c.parentNode) c.remove(); if (hideEl) hideEl.classList.remove('hold'); }
    if (!c.animate) { end(); return; }
    var a = c.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: 'translate(' + (to.left - from.left) + 'px,' + (to.top - from.top) + 'px) scale(' + (to.width / from.width) + ')' }
    ], { duration: reduce ? 80 : 420, delay: delay || 0, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
    a.onfinish = end; a.oncancel = end;
    setTimeout(end, 1400);
  }

  function poof(from, idx) {
    var c = document.createElement('div');
    c.className = 'flyer sf sf-' + idx;
    c.style.cssText = 'left:' + from.left + 'px;top:' + from.top + 'px;width:' + from.width + 'px;height:' + from.height + 'px;transform-origin:50% 50%';
    document.body.appendChild(c);
    function end() { if (c.parentNode) c.remove(); }
    if (!c.animate) { end(); return; }
    var a = c.animate([{ transform: 'scale(1) rotate(0)', opacity: 1 }, { transform: 'scale(1.5) rotate(25deg)', opacity: 0 }], { duration: reduce ? 80 : 450, easing: 'ease-out', fill: 'both' });
    a.onfinish = end; a.oncancel = end; setTimeout(end, 1200);
  }

  /* ---------- selected line and sorted boxes ---------- */
  var slots = [];
  for (var si = 0; si < SEL_MAX; si++) { var sd = document.createElement('div'); sd.className = 'slot'; el.sel.appendChild(sd); slots.push(sd); }
  function sortSel() { G.sel.sort(function (a, b) { return orderOf(a) - orderOf(b) || a.uid - b.uid; }); }
  function renderSel() {
    sortSel();
    for (var i = 0; i < SEL_MAX; i++) {
      var f = G.sel[i], s = slots[i];
      if (f) { s.className = 'slot full'; s.style.setProperty('--c', colorOf(f)); s.innerHTML = '<i class="sf sf-' + f.shape + '"></i>'; }
      else { s.className = 'slot'; s.innerHTML = ''; }
    }
    el.selCount.textContent = G.sel.length + ' / ' + SEL_MAX;
  }
  var catEls = [];
  function buildCats() {
    el.cats.innerHTML = ''; catEls = [];
    G.shapes.forEach(function (sh, i) {
      var d = document.createElement('div'); d.className = 'cat'; d.style.setProperty('--c', COLORS[i]);
      d.innerHTML = '<div class="cathead"><i class="sf sf-' + sh + '"></i><span class="cnt">0/' + PER_SHAPE + '</span></div><div class="trips"></div>';
      el.cats.appendChild(d);
      catEls.push({ cnt: d.querySelector('.cnt'), trips: d.querySelector('.trips') });
    });
  }
  function updateCounts() {
    G.shapes.forEach(function (sh, i) { catEls[i].cnt.textContent = G.done[i] + '/' + PER_SHAPE; });
    var n = bagFlakes().length;
    el.bagLeft.textContent = n + ' in box';
  }

  /* ---------- picking ---------- */
  function pick(f) {
    if (G.mode !== 'play' || !f.inBag) return;
    var pairs = G.sel.filter(function (x) { return x.shape === f.shape; }).length;
    if (G.sel.length >= SEL_MAX && pairs < 2) { sfx.no(); el.sel.classList.remove('shake'); void el.sel.offsetWidth; el.sel.classList.add('shake'); say('The line is full!'); return; }
    sortSel();
    var prevRects = G.sel.map(function (x, i) { return slots[i].getBoundingClientRect(); });
    var prevSel = G.sel.slice();
    var bagRect = f.el.getBoundingClientRect();
    f.el.remove(); f.inBag = false;
    G.sel.push(f); sortSel();
    var group = G.sel.filter(function (x) { return x.shape === f.shape; });
    if (group.length >= 3) {
      var three = group.slice(0, 3);
      if (three.indexOf(f) < 0) three[2] = f;
      G.sel = G.sel.filter(function (x) { return three.indexOf(x) < 0; });
      if (G.lastPick && three.indexOf(G.lastPick) >= 0) G.lastPick = null;
      G.lastPick = null;
      if (f.shape >= 15) {
        renderSel();
        three.forEach(function (x, k) { poof(x === f ? bagRect : prevRects[prevSel.indexOf(x)], f.shape); });
        sfx.decoy(); say(['Just ', 'Only '][Math.floor(Math.random() * 2)] + (f.shape === 15 ? 'garden gnomes' : 'pinecones') + '. Cleared!');
        announce('Three ' + DECOY_NAMES[f.shape - 15].toLowerCase() + 's cleared. They are decoys and do not count.');
        updateCounts(); refreshButtons(); return;
      }
      var ci = orderOf(f); G.done[ci] += 3;
      renderSel();
      var trip = document.createElement('div'); trip.className = 'trip pop';
      trip.innerHTML = '<i class="sf sf-' + f.shape + '"></i><i class="sf sf-' + f.shape + '"></i><i class="sf sf-' + f.shape + '"></i>';
      catEls[ci].trips.appendChild(trip);
      var icons = trip.children, n = 0;
      three.forEach(function (x, k) {
        var from = x === f ? bagRect : prevRects[prevSel.indexOf(x)];
        fly(from, icons[k], f.shape, k * 40, icons[k]);
      });
      sfx.triple(); G.face = 'happy'; G.happyUntil = performance.now() + 1200;
      var cheers = ['Three of a kind!', 'Nice sort!', 'Sparkly!', 'Into the box!', 'Jimothy approves!'];
      say(cheers[Math.floor(Math.random() * cheers.length)]);
      announce('Three matching snowflakes sorted. ' + G.done[ci] + ' of ' + PER_SHAPE + ' in that box.');
    } else {
      G.lastPick = f;
      renderSel();
      var idx = G.sel.indexOf(f);
      fly(bagRect, slots[idx], f.shape, 0, slots[idx].firstChild);
      sfx.pick();
    }
    updateCounts(); refreshButtons();
    if (G.done.every(function (d) { return d >= PER_SHAPE; })) levelClear();
  }

  /* ---------- spin and undo ---------- */
  function spin() {
    if (G.mode !== 'play' || G.spinCd > 0) return;
    var fl = bagFlakes();
    if (fl.length < 2) return;
    G.spinCd = SPIN_CD;
    var order = shuffle(fl.slice()), placed = [];
    order.forEach(function (f, i) {
      var p = randPos(placed); f.nx = p.x; f.ny = p.y; f.z = i + 1; placed.push(f); place(f);
      if (f.el.animate && !reduce) f.el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: 'ease-in-out' });
    });
    G.zTop = fl.length;
    sfx.spin(); say('Whoosh! Look what turned up.'); announce('The pile was shaken.');
    refreshButtons();
  }
  function undo() {
    var f = G.lastPick;
    if (G.mode !== 'play' || G.undoCd > 0 || !f || G.sel.indexOf(f) < 0) return;
    sortSel();
    var from = slots[G.sel.indexOf(f)].getBoundingClientRect();
    G.sel.splice(G.sel.indexOf(f), 1); G.lastPick = null; G.undoCd = UNDO_CD;
    renderSel();
    var p = randPos(bagFlakes());
    f.nx = p.x; f.ny = p.y; f.z = ++G.zTop; f.inBag = true;
    el.bag.classList.add('nt');
    el.bag.appendChild(makeEl(f)); place(f);
    void el.bag.offsetWidth;
    el.bag.classList.remove('nt');
    fly(from, f.el, f.shape, 0, f.el);
    sfx.undo(); say('Back in the pile it goes.'); announce('Last snowflake put back.');
    updateCounts(); refreshButtons();
  }
  function refreshButtons() {
    var play = G.mode === 'play';
    el.spin.disabled = !play || G.spinCd > 0 || bagFlakes().length < 2;
    el.undo.disabled = !play || G.undoCd > 0 || !G.lastPick;
    el.spin.style.setProperty('--p', G.spinCd / SPIN_CD);
    el.undo.style.setProperty('--p', G.undoCd / UNDO_CD);
    el.spinCd.textContent = G.spinCd > 0 ? Math.ceil(G.spinCd) + 's' : '';
    el.undoCd.textContent = G.undoCd > 0 ? Math.ceil(G.undoCd) + 's' : '';
  }
  el.spin.addEventListener('click', spin);
  el.undo.addEventListener('click', undo);

  /* ---------- levels ---------- */
  function startLevel() {
    G.shapes = pickShapes(G.level);
    G.done = G.shapes.map(function () { return 0; });
    G.flakes = []; G.sel = []; G.lastPick = null;
    G.shapes.concat([15, 16]).forEach(function (sh) { for (var i = 0; i < (sh >= 15 ? DECOY_PER : PER_SHAPE); i++) G.flakes.push({ uid: ++G.uid, shape: sh, inBag: true }); });
    G.timeLeft = LEVEL_SECONDS; G.spinCd = 0; G.undoCd = 0;
    G.mode = 'play'; G.face = 'idle';
    hide(el.start); hide(el.clear); hide(el.over);
    el.level.textContent = G.level;
    el.shapeCount.textContent = G.shapes.length + ' shapes';
    el.cleared.textContent = G.cleared;
    buildBag(); buildCats(); renderSel(); updateCounts(); refreshButtons();
    say('Level ' + G.level + ': sort ' + G.shapes.length + ' shapes. Gnomes and pinecones are decoys!');
    announce('Level ' + G.level + ' started. ' + G.shapes.length + ' shapes, three minutes.');
    last = performance.now();
  }
  function levelClear() {
    G.mode = 'clear'; G.cleared = G.level; G.face = 'cheer';
    if (G.cleared > G.best) { G.best = G.cleared; try { localStorage.setItem(BEST_KEY, G.best); } catch (e) {} }
    el.cleared.textContent = G.cleared; el.best.textContent = G.best;
    $('clearTitle').textContent = 'Level ' + G.level + ' sorted!';
    $('clearInfo').textContent = fmt(G.timeLeft) + ' left on the clock. Next level has ' + shapeCountFor(G.level + 1) + ' shapes.';
    sfx.clear(); say('All sorted! Jimothy is thrilled.'); refreshButtons();
    setTimeout(function () { if (G.mode === 'clear') { show(el.clear); $('nextBtn').focus({ preventScroll: true }); } }, 700);
  }
  function gameOver() {
    G.mode = 'over'; G.face = 'sad'; G.timeLeft = 0;
    var n = G.level - 1;
    G.cleared = n;
    $('overLevels').textContent = n;
    $('overLabel').textContent = n === 1 ? 'level cleared' : 'levels cleared';
    $('newBest').hidden = !(n > G.startBest);
    $('overBest').textContent = G.best;
    $('overBestLabel').textContent = G.best === 1 ? 'level' : 'levels';
    $('overFlavor').textContent = n === 0 ? 'The snowflakes melted before level 1 was sorted.' : 'The snowflakes melted partway through level ' + G.level + '.';
    sfx.over(); say('Oh no, the snowflakes melted!'); announce('Time is up. Game over. Levels cleared: ' + n + '.');
    refreshButtons();
    setTimeout(function () { if (G.mode === 'over') { show(el.over); $('againBtn').focus({ preventScroll: true }); } }, 1300);
  }
  function newGame() {
    G.level = 1; G.cleared = 0; G.startBest = G.best; G.prevSet = '';
    startLevel();
  }
  function show(o) { o.hidden = false; }
  function hide(o) { o.hidden = true; }
  $('startBtn').addEventListener('click', function () { newGame(); });
  $('nextBtn').addEventListener('click', function () { if (G.mode === 'clear') { G.level++; startLevel(); } });
  $('againBtn').addEventListener('click', function () { if (G.mode === 'over') newGame(); });

  /* ---------- keyboard ---------- */
  function isSpace(e) { return e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar'; }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var go = isSpace(e) || e.key === 'Enter';
    if (go && G.mode !== 'play') {
      e.preventDefault();
      if (e.repeat) return;
      if (G.mode === 'ready' && !el.start.hidden) newGame();
      else if (G.mode === 'clear' && !el.clear.hidden) { G.level++; startLevel(); }
      else if (G.mode === 'over' && !el.over.hidden) newGame();
      return;
    }
    if (G.mode === 'play') {
      var k = (e.key || '').toLowerCase();
      if (k === 's') { e.preventDefault(); spin(); }
      else if (k === 'u') { e.preventDefault(); undo(); }
    }
  }, true);
  document.addEventListener('keyup', function (e) { if (isSpace(e) && G.mode !== 'play') e.preventDefault(); }, true);
  window.addEventListener('pointerdown', function () { window.focus(); });
  window.addEventListener('resize', function () { if (G.mode === 'play' || G.mode === 'clear') el.bag.style.height = pileHeight(G.flakes.length) + 'px'; });

  /* ---------- Jimothy ---------- */
  var ctx = el.jim.getContext('2d'), W = 300, H = 240;
  (function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.jim.width = W * dpr; el.jim.height = H * dpr; ctx.scale(dpr, dpr);
  })();
  var rimImgs = [0, 4, 7, 12].map(function (i) { var im = new Image(); im.src = sprites[i]; return im; });
  var rimPos = [[70, 138, -.3], [125, 130, .2], [180, 136, -.1], [225, 132, .4]];

  function jim(t) {
    var face = G.face, now = performance.now();
    if (face === 'happy' && now > G.happyUntil) face = G.face = 'idle';
    if (face === 'idle' && G.mode === 'play' && G.timeLeft <= 10) face = 'worry';
    var bob = face === 'cheer' ? Math.abs(Math.sin(t * 8)) * 16 : Math.sin(t * 2) * 2;
    ctx.clearRect(0, 0, W, H);
    // sprites in the box
    rimImgs.forEach(function (im, i) {
      if (!im.complete) return;
      var p = rimPos[i]; ctx.save(); ctx.translate(p[0] + 18, p[1] + 18); ctx.rotate(p[2]); ctx.drawImage(im, -18, -18, 36, 36); ctx.restore();
    });
    // arms up when cheering
    if (face === 'cheer') {
      [[62, 80], [238, 80]].forEach(function (a) { mitt(a[0], a[1] - bob * .6 + 20, true); });
    }
    ctx.save(); ctx.translate(0, 20 - bob);
    // ears
    ctx.fillStyle = '#8d96a6';
    tri(76, 68, 82, 28, 114, 54); tri(224, 68, 218, 28, 186, 54);
    ctx.fillStyle = '#3b4252';
    tri(84, 62, 86, 40, 102, 55); tri(216, 62, 214, 40, 198, 55);
    // face
    ctx.fillStyle = ctx.strokeStyle = '#9aa3b2'; ctx.lineJoin = 'round'; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(92, 62); ctx.lineTo(208, 62); ctx.lineTo(150, 164); ctx.closePath(); ctx.fill(); ctx.stroke();
    // mask
    ctx.fillStyle = '#343b4a'; rr(96, 68, 108, 36, 18); ctx.fill();
    // muzzle
    ctx.fillStyle = ctx.strokeStyle = '#e9edf3'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(130, 114); ctx.lineTo(170, 114); ctx.lineTo(150, 148); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.ellipse(150, 122, 9, 6, 0, 0, 7); ctx.fill();
    eyes(face, t); mouth(face);
    // hat
    ctx.fillStyle = '#d93a3a';
    ctx.beginPath(); ctx.moveTo(90, 54); ctx.quadraticCurveTo(110, -2, 200, -4); ctx.lineTo(214, 54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; rr(82, 46, 136, 16, 8); ctx.fill();
    ctx.beginPath(); ctx.arc(202, -4, 11, 0, 7); ctx.fill();
    ctx.restore();
    // box front
    ctx.fillStyle = '#b98a4e'; ctx.fillRect(40, 160, 220, 80);
    ctx.fillStyle = '#946a35'; ctx.fillRect(40, 160, 220, 12);
    ctx.fillStyle = '#e8f3ff'; ctx.font = '600 18px Fredoka, Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SNOWFLAKES', 150, 212);
    if (face !== 'cheer') { mitt(92, 160, false); mitt(208, 160, false); }
  }
  function tri(a, b, c, d, e, f) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); }
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function mitt(x, y, up) {
    if (up) { ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x < 150 ? 60 : 240, 170); ctx.lineTo(x, y + 10); ctx.stroke(); }
    ctx.fillStyle = '#fff'; rr(x - 11, y + 4, 22, 9, 4); ctx.fill();
    ctx.fillStyle = '#d93a3a'; ctx.beginPath(); ctx.arc(x, y - 3, 12, 0, 7); ctx.fill();
  }
  function eyes(face, t) {
    var xs = [124, 176], y = 87;
    ctx.lineCap = 'round';
    if (face === 'happy' || face === 'cheer') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      xs.forEach(function (x) { ctx.beginPath(); ctx.arc(x, y + 4, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
    } else if (face === 'sad') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(114, y - 7); ctx.lineTo(130, y); ctx.lineTo(114, y + 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(186, y - 7); ctx.lineTo(170, y); ctx.lineTo(186, y + 7); ctx.stroke();
      ctx.fillStyle = '#7fd0ff';
      xs.forEach(function (x, i) { var p = ((t * 1.4 + i * .5) % 1); ctx.beginPath(); ctx.ellipse(x + (i ? 8 : -8), y + 10 + p * 24, 3.5, 5, 0, 0, 7); ctx.fill(); });
    } else {
      var blink = face === 'idle' && (t % 4) > 3.85;
      xs.forEach(function (x) {
        if (blink) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.stroke(); return; }
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, 10, face === 'worry' ? 12 : 11, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.arc(x + (face === 'worry' ? 0 : Math.sin(t) * 2), y + 1, face === 'worry' ? 3.5 : 5, 0, 7); ctx.fill();
      });
      if (face === 'worry') {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(112, 70); ctx.lineTo(134, 64); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(188, 70); ctx.lineTo(166, 64); ctx.stroke();
        ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.ellipse(206, 78 + (t * 20 % 10), 4, 6, 0, 0, 7); ctx.fill();
      }
    }
  }
  function mouth(face) {
    ctx.strokeStyle = '#1b1f2a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (face === 'happy' || face === 'cheer') {
      ctx.fillStyle = '#7a2a3a'; ctx.beginPath(); ctx.arc(150, 134, 9, 0, Math.PI); ctx.closePath(); ctx.fill();
    } else if (face === 'sad') {
      ctx.beginPath(); ctx.arc(150, 144, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (face === 'worry') {
      ctx.beginPath(); ctx.moveTo(140, 136); ctx.quadraticCurveTo(145, 132, 150, 136); ctx.quadraticCurveTo(155, 140, 160, 136); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(150, 130, 8, Math.PI * .15, Math.PI * .85); ctx.stroke();
    }
  }

  /* ---------- main loop ---------- */
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(.25, (now - last) / 1000); last = now;
    if (G.mode === 'play') {
      G.timeLeft -= dt;
      if (G.spinCd > 0) G.spinCd = Math.max(0, G.spinCd - dt);
      if (G.undoCd > 0) G.undoCd = Math.max(0, G.undoCd - dt);
      refreshButtons();
      if (G.timeLeft <= 0) { G.timeLeft = 0; paintClock(); gameOver(); }
    }
    paintClock();
    jim(now / 1000);
    requestAnimationFrame(frame);
  }
  var lastShown = '';
  function paintClock() {
    var txt = fmt(G.timeLeft);
    if (txt !== lastShown) { el.clock.textContent = txt; lastShown = txt; }
    var cls = G.timeLeft <= 10 ? 'crit' : G.timeLeft <= 30 ? 'warn' : '';
    el.clock.className = 'clock ' + cls; el.fill.className = cls;
    el.fill.style.transform = 'scaleX(' + (G.timeLeft / LEVEL_SECONDS).toFixed(4) + ')';
  }
  requestAnimationFrame(frame);
  el.bag.classList.add('off'); setTimeout(function () { el.bag.classList.remove('off'); }, 0);
  refreshButtons();
  try { $('startBtn').focus({ preventScroll: true }); } catch (e) {}
})();
