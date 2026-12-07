// Launch Lab game: sound, controls, drawing, progress and the prize ceremony.
// Needs LEVELS (levels.js) and simulate, PIVOT, BARREL, BALL_R, DT (physics.js) loaded first.
if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(function () {
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const angEl = $('ang'), spdEl = $('spd'), fireBtn = $('fire'), assistEl = $('assist');

  /* ---------- sound (synthesized, starts after the first tap or key press) ---------- */
  let AC = null, muted = false;
  try { muted = localStorage.getItem('launchlab-mute') === '1'; } catch (e) {}
  function audio() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, start, dur, type, vol, slideTo) {
    if (muted) return;
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(start, dur, vol) {
    if (muted) return;
    const c = audio(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = vol || 0.2; s.buffer = buf;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + start);
  }
  const sfx = {
    fire() { noise(0, 0.25, 0.35); tone(160, 0, 0.3, 'sine', 0.4, 40); tone(520, 0, 0.18, 'square', 0.05, 180); },
    tick(n) { tone(700 + (n % 8) * 45, 0, 0.06, 'triangle', 0.05); },
    click() { tone(660, 0, 0.07, 'triangle', 0.08); },
    good() { tone(660, 0, 0.18, 'triangle', 0.12); tone(880, 0.1, 0.25, 'triangle', 0.12); },
    oops() { tone(300, 0, 0.18, 'triangle', 0.1, 220); },
    bonk() { tone(220, 0, 0.22, 'square', 0.08, 90); noise(0, 0.08, 0.15); tone(392, 0.3, 0.14, 'triangle', 0.08); tone(523, 0.4, 0.2, 'triangle', 0.08); },
    miss() { tone(330, 0, 0.2, 'triangle', 0.1, 220); tone(392, 0.28, 0.14, 'triangle', 0.08); tone(523, 0.4, 0.2, 'triangle', 0.08); },
    win(stars) {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'square', 0.07));
      [523, 659, 784].forEach(f => tone(f, 0.5, 0.6, 'triangle', 0.08));
      if (stars === 3) [1568, 2093, 2637].forEach((f, i) => tone(f, 0.6 + i * 0.08, 0.25, 'sine', 0.07));
    }
  };

  let prog = { stars: [], insight: [] };
  try {
    const s = JSON.parse(localStorage.getItem('launchlab-v1') || 'null');
    if (s && Array.isArray(s.stars) && Array.isArray(s.insight)) prog = s;
  } catch (e) {}
  function save() { try { localStorage.setItem('launchlab-v1', JSON.stringify(prog)); } catch (e) {} }

  let li = 0, shots = 0, phase = 'aim', play = null, ghost = null, assistUsed = false, lastTick = 0;
  const firstOpen = LEVELS.findIndex((_, i) => !prog.stars[i]);
  li = firstOpen === -1 ? 0 : firstOpen;

  const allCleared = () => LEVELS.every((_, i) => prog.stars[i]);
  const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const fmt = (n, d = 1) => n.toFixed(d);
  const angle = () => +angEl.value, speed = () => +spdEl.value;
  const unlocked = () => { const f = LEVELS.findIndex((_, i) => !prog.stars[i]); return f === -1 ? LEVELS.length - 1 : f; };

  sfx.award = function () {
    [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.35, 'square', 0.06));
    [523, 659, 784, 1047].forEach(f => tone(f, 0.95, 1.1, 'triangle', 0.08));
    [2093, 2637, 3136].forEach((f, i) => tone(f, 1.2 + i * 0.12, 0.35, 'sine', 0.05));
  };

  /* ---------- UI ---------- */
  function renderTabs() {
    const box = $('levels'); box.innerHTML = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button');
      b.className = 'lv'; b.type = 'button'; b.disabled = i > unlocked();
      if (i === li) b.setAttribute('aria-current', 'true');
      b.innerHTML = '<small>' + L.planet + '</small><span>' + (i + 1) + '. ' + L.name + '</span><div class="st">' + starStr(prog.stars[i] || 0) + '</div>';
      b.addEventListener('click', () => { sfx.click(); loadLevel(i); });
      box.appendChild(b);
    });
    $('total').textContent = prog.stars.reduce((a, b) => a + (b || 0), 0);
    $('totalMax').textContent = LEVELS.length * 3;
    $('awardBtn').hidden = !allCleared();
    const cur = box.children[li];
    if (cur) box.scrollLeft = cur.offsetLeft - box.clientWidth / 2 + cur.offsetWidth / 2;
  }

  function renderThink() {
    const q = LEVELS[li].q, opts = $('qOpts'), why = $('qWhy');
    $('qText').textContent = q.t; opts.innerHTML = ''; why.hidden = true;
    q.o.forEach((txt, k) => {
      const b = document.createElement('button');
      b.className = 'opt'; b.type = 'button'; b.textContent = txt;
      b.addEventListener('click', () => {
        [...opts.children].forEach((c, j) => { c.disabled = true; if (j === q.c) c.classList.add('right'); });
        if (k !== q.c) b.classList.add('wrong');
        (k === q.c ? sfx.good : sfx.oops)();
        why.hidden = false;
        why.textContent = (k === q.c ? 'Right. ' : 'Not quite. ') + q.why;
        if (k === q.c && !prog.insight[li]) { prog.insight[li] = true; save(); }
      });
      opts.appendChild(b);
    });
  }

  function setStatus(msg, cls) { const s = $('status'); s.textContent = msg; s.className = 'status' + (cls ? ' ' + cls : ''); }

  function updateReadouts() {
    const L = LEVELS[li], a = angle() * Math.PI / 180, v = speed();
    const vx = v * Math.cos(a), vy = v * Math.sin(a);
    $('angOut').textContent = angle() + '°';
    $('spdOut').textContent = fmt(v) + ' m/s';
    $('rVx').textContent = fmt(vx) + ' m/s';
    $('rVy').textContent = fmt(vy) + ' m/s';
    $('rH').textContent = fmt(vy * vy / (2 * L.g)) + ' m';
    $('rR').textContent = fmt(v * v * Math.sin(2 * a) / L.g) + ' m';
    $('rT').textContent = fmt(2 * vy / L.g) + ' s';
  }

  function loadLevel(i) {
    li = i; const L = LEVELS[i];
    shots = 0; phase = 'aim'; play = null; ghost = null; assistUsed = false;
    spdEl.max = L.vmax; angEl.value = L.a0; spdEl.value = Math.min(L.v0, L.vmax);
    $('mName').textContent = (i + 1) + '. ' + L.name;
    $('mPlanet').textContent = L.planet;
    $('mG').textContent = 'g ' + L.g + ' m/s²';
    $('mGoal').textContent = L.goal; $('mHint').textContent = L.hint;
    $('win').hidden = true; fireBtn.disabled = false;
    $('shots').textContent = 'Shots 0';
    setStatus('Set your angle and speed, then fire.');
    renderThink(); renderTabs(); updateReadouts();
  }

  function finish(res) {
    const L = LEVELS[li];
    if (res.hit) {
      phase = 'won';
      let s = shots <= 2 ? 3 : shots <= 4 ? 2 : 1;
      if (assistUsed) s = Math.min(s, 2);
      prog.stars[li] = Math.max(prog.stars[li] || 0, s); save();
      setStatus('Direct hit in ' + shots + (shots === 1 ? ' shot.' : ' shots.'), 'good');
      $('winStars').textContent = starStr(s);
      $('winTitle').textContent = 'Mission ' + (li + 1) + ' complete';
      $('winFormula').textContent = L.formula;
      $('winNote').textContent = L.note;
      const last = li === LEVELS.length - 1;
      $('next').textContent = last ? 'Start over' : 'Next mission';
      $('win').hidden = false; fireBtn.disabled = true; renderTabs();
      sfx.win(s); showBanner('Direct hit! ' + starStr(s), '#9df0b8');
      if (li === LEVELS.length - 1 && allCleared()) setTimeout(() => openAward(), 1800);
      try { navigator.vibrate && navigator.vibrate([30, 40, 60]); } catch (e) {}
      try { $('win').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
    } else {
      phase = 'aim'; fireBtn.disabled = false;
      const T = L.target;
      const cheer = ['Nice try.', 'So close.', 'Good data.', 'You are getting warmer.', 'Every shot teaches you something.'];
      const pick = cheer[(shots + li) % cheer.length];
      let msg, banner;
      if (res.reason === 'barrier') { msg = 'Crashed into a barrier. Change the arc and try again.'; banner = 'Bonk! Change the arc'; sfx.bonk(); }
      else if (res.reason === 'out') { msg = 'The probe left the arena. Try a bit less speed.'; banner = 'Too fast! ' + pick; sfx.miss(); }
      else {
        const d = Math.abs(res.x - T.x), short = res.x < T.x;
        msg = 'Landed ' + fmt(d, 0) + ' m ' + (short ? 'short of the target. Try a bit more speed.' : 'past the target. Try a bit less speed.');
        banner = fmt(d, 0) + ' m ' + (short ? 'short' : 'past') + '. ' + pick; sfx.miss();
      }
      if (shots >= 3) msg += ' Stuck? Turn on Show trajectory.';
      setStatus(pick + ' ' + msg, 'bad'); showBanner(banner, '#ffcfbf');
      try { navigator.vibrate && navigator.vibrate(20); } catch (e) {}
    }
  }

  function fire() {
    if (phase !== 'aim') return;
    const L = LEVELS[li];
    shots++; $('shots').textContent = 'Shots ' + shots;
    if (assistEl.checked) assistUsed = true;
    const res = simulate(L, angle(), speed());
    play = { res, simT: 0, ticks: 0 }; phase = 'fly'; fireBtn.disabled = true; sfx.fire();
    setStatus('In flight...');
  }

  /* ---------- drawing ---------- */
  let S = 1;
  const X = x => x * S, Y = y => (51 - y) * S;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 600;
    const nw = Math.round(w * dpr), nh = Math.round(w * 0.56 * dpr);
    if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; }
    S = cv.width / 100;
  }
  // The scene redraws sharply whenever its box changes: window resize, rotation, split screen.
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(cv);

  let banner = null;
  function showBanner(text, color) { banner = { text, color, t0: performance.now() }; }
  function drawBanner() {
    if (!banner) return;
    const age = (performance.now() - banner.t0) / 1000;
    if (age > 2.6) { banner = null; return; }
    const alpha = age < 0.2 ? age / 0.2 : age > 2 ? (2.6 - age) / 0.6 : 1;
    let fs = Math.max(13, S * 3.2);
    ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'center';
    ctx.font = '800 ' + fs + 'px "Bricolage Grotesque", system-ui, sans-serif';
    let w = ctx.measureText(banner.text).width + fs * 1.4;
    if (w > cv.width * 0.94) { fs *= cv.width * 0.94 / w; ctx.font = '800 ' + fs + 'px "Bricolage Grotesque", system-ui, sans-serif'; w = ctx.measureText(banner.text).width + fs * 1.4; }
    const h = fs * 1.9, x = cv.width / 2 - w / 2, y = S * 4 - (1 - Math.min(1, age / 0.2)) * S * 2;
    ctx.fillStyle = 'rgba(8,12,32,0.84)'; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, h / 2); else ctx.rect(x, y, w, h);
    ctx.fill(); ctx.fillStyle = banner.color; ctx.fillText(banner.text, cv.width / 2, y + h * 0.66);
    ctx.restore();
  }

  function arrow(x0, y0, x1, y1, color) {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, S * 0.35);
    ctx.beginPath(); ctx.moveTo(X(x0), Y(y0)); ctx.lineTo(X(x1), Y(y1)); ctx.stroke();
    const ang = Math.atan2(-(y1 - y0), x1 - x0), h = S * 1.3;
    ctx.beginPath(); ctx.moveTo(X(x1), Y(y1));
    ctx.lineTo(X(x1) - h * Math.cos(ang - 0.45), Y(y1) - h * Math.sin(ang - 0.45));
    ctx.lineTo(X(x1) - h * Math.cos(ang + 0.45), Y(y1) - h * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
  }

  function ball(x, y) {
    ctx.fillStyle = '#ff5a36'; ctx.beginPath(); ctx.arc(X(x), Y(y), S * BALL_R, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, S * 0.2); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(X(x) - S * 0.35, Y(y) - S * 0.2, S * 0.28, 0, 7); ctx.arc(X(x) + S * 0.35, Y(y) - S * 0.2, S * 0.28, 0, 7); ctx.fill();
    ctx.fillStyle = '#10204f';
    ctx.beginPath(); ctx.arc(X(x) - S * 0.3, Y(y) - S * 0.2, S * 0.12, 0, 7); ctx.arc(X(x) + S * 0.4, Y(y) - S * 0.2, S * 0.12, 0, 7); ctx.fill();
  }

  function pathLine(pts, upto, dash, color, width) {
    ctx.save(); ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
    for (let i = 0; i <= upto; i++) { const p = pts[i]; i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y)); }
    ctx.stroke(); ctx.restore();
  }

  function draw() {
    const L = LEVELS[li], W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, Y(0)); g.addColorStop(0, L.sky[0]); g.addColorStop(1, L.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (L.stars) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 46; i++) { const sx = (i * 37.3) % 100, sy = 8 + ((i * 53.7) % 38); ctx.fillRect(X(sx), Y(sy), S * 0.25, S * 0.25); }
    }
    // ground and distance ticks
    ctx.fillStyle = L.ground; ctx.fillRect(0, Y(0), W, H - Y(0));
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '600 ' + Math.max(10, S * 1.7) + 'px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    for (let m = 0; m <= 100; m += 10) {
      ctx.fillRect(X(m) - 0.5, Y(0), 1.5, S * 1.1);
      if (m > 0 && m < 100) ctx.fillText(m + ' m', X(m), Y(-3.2));
    }
    // obstacles
    for (const o of L.obstacles) {
      ctx.fillStyle = L.rock; ctx.fillRect(X(o.x), Y(o.y + o.h), X(o.w), X(o.h));
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(X(o.x), Y(o.y + o.h), X(o.w), Math.max(2, S * 0.5));
    }
    // target
    const T = L.target;
    [[T.r, '#ffffff'], [T.r * 0.68, '#e5352b'], [T.r * 0.36, '#ffffff']].forEach(([r, c]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(T.x), Y(T.y), X(r), Math.PI, 0); ctx.fill();
    });
    ctx.fillStyle = '#e5352b'; ctx.beginPath(); ctx.arc(X(T.x), Y(T.y), X(T.r * 0.12), Math.PI, 0); ctx.fill();

    // ghost of the previous shot
    if (ghost && phase !== 'fly') pathLine(ghost.pts, ghost.pts.length - 1, [S * 0.6, S * 0.9], 'rgba(255,255,255,0.35)', Math.max(1.5, S * 0.2));
    // trajectory assist
    if (assistEl.checked && phase === 'aim') {
      const r = simulate(L, angle(), speed());
      pathLine(r.pts, r.pts.length - 1, [S * 0.3, S * 1.0], 'rgba(255,255,255,0.85)', Math.max(2, S * 0.3));
    }

    // cannon
    const a = angle() * Math.PI / 180;
    ctx.save(); ctx.translate(X(PIVOT.x), Y(PIVOT.y)); ctx.rotate(-a);
    ctx.fillStyle = '#2a3150'; ctx.fillRect(0, -S * 1.15, X(BARREL), S * 2.3);
    ctx.fillStyle = '#3f4a78'; ctx.fillRect(X(BARREL) - S * 0.9, -S * 1.5, S * 0.9, S * 3);
    ctx.restore();
    ctx.fillStyle = '#1a2040'; ctx.beginPath(); ctx.arc(X(PIVOT.x), Y(PIVOT.y), S * 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff5a36'; ctx.beginPath(); ctx.arc(X(PIVOT.x), Y(PIVOT.y), S * 0.8, 0, 7); ctx.fill();

    if (phase === 'aim' || phase === 'won' && !play) {
      const v = speed(), mx = PIVOT.x + BARREL * Math.cos(a), my = PIVOT.y + BARREL * Math.sin(a), k = 0.4;
      const vx = v * Math.cos(a) * k, vy = v * Math.sin(a) * k;
      arrow(mx, my, mx + vx, my, '#7ea0ff');
      arrow(mx, my, mx, my + vy, '#ffd166');
      arrow(mx, my, mx + vx, my + vy, '#ffffff');
      ball(mx, my);
    }

    // flight
    if (play) {
      const pts = play.res.pts, idx = Math.min(pts.length - 1, Math.floor(play.simT / DT));
      pathLine(pts, idx, [], 'rgba(255,255,255,0.7)', Math.max(1.5, S * 0.2));
      ctx.fillStyle = '#ffd166';
      for (let k = 1; k * 30 <= idx; k++) { const p = pts[k * 30]; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), S * 0.45, 0, 7); ctx.fill(); }
      ball(pts[idx].x, pts[idx].y);
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTick) / 1000 || 0); lastTick = ts;
    if (phase === 'fly' && play) {
      play.simT += dt * 1.6;
      const n = Math.floor(play.simT / 0.25);
      if (n > play.ticks) { play.ticks = n; sfx.tick(n); }
      if (play.simT >= play.res.pts[play.res.pts.length - 1].t) {
        play.simT = play.res.pts[play.res.pts.length - 1].t;
        draw();
        ghost = play.res;
        const res = play.res; play = phase === 'fly' && res.hit ? play : null;
        finish(res);
      }
    }
    draw(); drawBanner(); requestAnimationFrame(loop);
  }

  /* ---------- events ---------- */
  // Drag from the cannon like a slingshot's reverse: direction sets the angle, distance sets the speed.
  let dragging = false;
  const worldPt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: 51 - (e.clientY - r.top) / r.height * 56 }; };
  const nearCannon = p => Math.hypot(p.x - PIVOT.x, p.y - PIVOT.y) < 22;
  function aimFrom(p) {
    const L = LEVELS[li], dx = p.x - PIVOT.x, dy = p.y - PIVOT.y;
    angEl.value = Math.max(5, Math.min(85, Math.round(Math.atan2(dy, dx) * 180 / Math.PI)));
    spdEl.value = Math.max(5, Math.min(L.vmax, Math.round(Math.hypot(dx, dy) / 45 * L.vmax * 2) / 2));
    updateReadouts();
  }
  cv.addEventListener('touchstart', e => {
    if (phase === 'aim' && e.touches[0] && nearCannon(worldPt(e.touches[0]))) e.preventDefault();
  }, { passive: false });
  cv.addEventListener('pointerdown', e => {
    if (phase !== 'aim') return;
    const p = worldPt(e); if (!nearCannon(p)) return;
    dragging = true; try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    aimFrom(p);
  });
  cv.addEventListener('pointermove', e => { if (dragging) aimFrom(worldPt(e)); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { dragging = false; }));

  // Prize ceremony
  const awardEl = $('award'), awName = $('awName');
  let awardOpener = null;
  try { awName.value = localStorage.getItem('launchlab-name') || ''; } catch (e) {}
  awName.addEventListener('input', () => { try { localStorage.setItem('launchlab-name', awName.value); } catch (e) {} });

  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const cols = ['#ffd166', '#ff5a36', '#7ea0ff', '#4cd08a', '#ffffff'];
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('span');
      s.style.left = (Math.random() * 100) + 'vw'; s.style.background = cols[i % cols.length];
      s.style.animationDuration = (2.5 + Math.random() * 2.5) + 's'; s.style.animationDelay = (Math.random() * 1.2) + 's';
      s.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
      box.appendChild(s);
    }
    awardEl.appendChild(box); setTimeout(() => box.remove(), 7500);
  }
  function openAward() {
    if (!allCleared() || !awardEl.hidden) return;
    const total = prog.stars.reduce((a, b) => a + (b || 0), 0), max = LEVELS.length * 3;
    const insights = LEVELS.filter((_, i) => prog.insight[i]).length;
    $('awRank').textContent = total === max ? 'Grand Laureate' : total >= Math.round(max * 0.83) ? 'Laureate with Distinction' : 'Laureate';
    $('awStars').textContent = total + ' / ' + max;
    $('awInsight').textContent = insights + ' / ' + LEVELS.length;
    $('awWorlds').textContent = new Set(LEVELS.map(l => l.planet)).size;
    $('awDate').textContent = 'Awarded ' + new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    awardOpener = document.activeElement;
    awardEl.hidden = false; $('awClose').focus();
    sfx.award(); confetti();
    try { navigator.vibrate && navigator.vibrate([40, 60, 40, 60, 120]); } catch (e) {}
  }
  function closeAward() {
    awardEl.hidden = true;
    if (awardOpener && awardOpener.focus) { try { awardOpener.focus(); } catch (e) {} }
  }
  $('awClose').addEventListener('click', closeAward);
  $('awRestart').addEventListener('click', () => { closeAward(); loadLevel(0); });
  $('awardBtn').addEventListener('click', openAward);
  awardEl.addEventListener('click', e => { if (e.target === awardEl) closeAward(); });

  document.addEventListener('keydown', e => {
    if (!awardEl.hidden) { if (e.key === 'Escape') closeAward(); return; }
    const tag = e.target && e.target.tagName;
    if (tag === 'BUTTON' || tag === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
    const big = e.shiftKey ? 5 : 1;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fire(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); angEl.value = angle() + big; updateReadouts(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); angEl.value = angle() - big; updateReadouts(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); spdEl.value = speed() + 0.5 * big; updateReadouts(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); spdEl.value = speed() - 0.5 * big; updateReadouts(); }
  });

  const muteBtn = $('mute');
  function paintMute() { muteBtn.textContent = muted ? 'Sound off' : 'Sound on'; muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false'); }
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('launchlab-mute', muted ? '1' : '0'); } catch (e) {}
    paintMute(); if (!muted) sfx.click();
  });
  paintMute();

  angEl.addEventListener('input', updateReadouts);
  spdEl.addEventListener('input', updateReadouts);
  fireBtn.addEventListener('click', fire);
  $('replay').addEventListener('click', () => loadLevel(li));
  $('next').addEventListener('click', () => {
    if (li === LEVELS.length - 1) { loadLevel(0); } else { loadLevel(li + 1); }
  });

  resize(); loadLevel(li); requestAnimationFrame(loop);
})();
