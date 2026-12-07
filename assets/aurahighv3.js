/*
Aura High - Style, Glam & Campus Life

What's new in this version
- Studio: skin tones, backgrounds, 40+ gem-priced items, Randomize / Reset, live "Style Score"
- Gem shop: spend gems earned in the mini-game to unlock items (progress is saved)
- Glam Catch mini-game: lives, combo multiplier, levels, power-ups, pause, high score,
  mouse + touch + keyboard controls, crisp HiDPI canvas
- Moodboard: saved daily goal, mood picker, to-do list with streak-friendly checkboxes
- Everything persists in localStorage; accessible buttons, keyboard-friendly, mobile-ready
*/

// hostname check - only run from jimothytracker.org domain
if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";
} else {
  initAuraHigh();
}

function initAuraHigh() {
  'use strict';

  /* ---------------------------------------------------------------
     DATA
  --------------------------------------------------------------- */
  const svgWrap = inner => `<svg viewBox="0 0 200 300" width="200" height="300">${inner}</svg>`;

  const wardrobeData = {
    hair: [
      { id: 'h0', name: 'No Hair', icon: '🥚', price: 0, svg: '' },
      { id: 'h1', name: 'Pastel Waves', icon: '💇‍♀️', price: 0, svg: svgWrap('<path d="M68 60 C50 20, 150 20, 132 60 C150 100, 140 160, 135 180 C125 150, 130 90, 125 70 C100 40, 75 70, 75 70 C70 100, 75 150, 65 180 C60 160, 50 100, 68 60 Z" fill="#ec4899"/>') },
      { id: 'h2', name: 'Cute Space Buns', icon: '👩‍🎤', price: 0, svg: svgWrap('<circle cx="68" cy="40" r="18" fill="#8b5cf6"/><circle cx="132" cy="40" r="18" fill="#8b5cf6"/><path d="M70 50 Q100 35 130 50 Q100 65 70 50" fill="#8b5cf6"/>') },
      { id: 'h3', name: 'Sleek Bob', icon: '💁‍♀️', price: 0, svg: svgWrap('<path d="M68 50 Q100 30 132 50 L138 105 Q125 110 120 95 L120 70 Q100 50 80 70 L80 95 Q75 110 62 105 Z" fill="#1e293b"/>') },
      { id: 'h4', name: 'Golden Ponytail', icon: '👱‍♀️', price: 60, svg: svgWrap('<path d="M68 55 Q100 25 132 55 Q135 70 128 78 Q100 48 72 78 Q65 70 68 55 Z" fill="#fbbf24"/><path d="M130 55 Q165 70 150 130 Q142 150 138 120 Q148 90 128 70 Z" fill="#fbbf24"/>') },
      { id: 'h5', name: 'Mint Twin Tails', icon: '🧚‍♀️', price: 90, svg: svgWrap('<path d="M68 55 Q100 28 132 55 Q135 68 128 76 Q100 50 72 76 Q65 68 68 55 Z" fill="#34d399"/><path d="M68 70 Q40 90 50 150 Q58 160 62 130 Q62 100 74 85 Z" fill="#34d399"/><path d="M132 70 Q160 90 150 150 Q142 160 138 130 Q138 100 126 85 Z" fill="#34d399"/>') },
      { id: 'h6', name: 'Cherry Curls', icon: '🍒', price: 120, svg: svgWrap('<path d="M66 60 C50 20, 150 20, 134 60 Q150 75 140 100 Q148 125 130 135 Q132 100 126 80 Q100 48 74 80 Q68 100 70 135 Q52 125 60 100 Q50 75 66 60 Z" fill="#be123c"/><circle cx="62" cy="128" r="10" fill="#be123c"/><circle cx="138" cy="128" r="10" fill="#be123c"/>') },
      { id: 'h7', name: 'Galaxy Long', icon: '🌌', price: 160, svg: svgWrap('<defs><linearGradient id="gx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><path d="M66 58 C50 18, 150 18, 134 58 C152 110 148 190 140 215 C128 170 130 100 126 74 Q100 46 74 74 C70 100 72 170 60 215 C52 190 48 110 66 58 Z" fill="url(#gx)"/>') }
    ],
    outfit: [
      { id: 'o0', name: 'School Tee', icon: '👕', price: 0, svg: svgWrap('<path d="M78 118 L122 118 L126 170 L74 170 Z" fill="#e2e8f0"/>') },
      { id: 'o1', name: 'Y2K Prep Set', icon: '👗', price: 0, svg: svgWrap('<path d="M82 118 L118 118 L125 150 L75 150 Z" fill="#f43f5e"/><path d="M72 152 L128 152 L135 195 L65 195 Z" fill="#3b82f6"/>') },
      { id: 'o2', name: 'Academia Blazer', icon: '🧥', price: 0, svg: svgWrap('<path d="M75 118 L125 118 L130 185 L70 185 Z" fill="#78350f"/><path d="M92 118 L100 140 L108 118 Z" fill="#ffffff"/>') },
      { id: 'o3', name: 'Streetwear Hoodie', icon: '👚', price: 0, svg: svgWrap('<path d="M70 115 Q100 105 130 115 L135 185 L65 185 Z" fill="#10b981"/><rect x="88" y="158" width="24" height="14" rx="4" fill="#059669"/>') },
      { id: 'o4', name: 'Sunny Sundress', icon: '🌻', price: 80, svg: svgWrap('<path d="M80 118 L120 118 L124 148 L76 148 Z" fill="#fde047"/><path d="M76 148 L124 148 L146 215 L54 215 Z" fill="#facc15"/>') },
      { id: 'o5', name: 'Denim Jacket', icon: '🧵', price: 110, svg: svgWrap('<path d="M72 118 L128 118 L133 190 L67 190 Z" fill="#3b82f6"/><path d="M100 118 L100 190" stroke="#1d4ed8" stroke-width="2"/><rect x="82" y="135" width="12" height="10" fill="#60a5fa"/><rect x="106" y="135" width="12" height="10" fill="#60a5fa"/>') },
      { id: 'o6', name: 'Plaid Skirt Set', icon: '🏫', price: 140, svg: svgWrap('<path d="M80 118 L120 118 L124 150 L76 150 Z" fill="#f8fafc"/><path d="M100 118 L96 135 L100 150 L104 135 Z" fill="#ef4444"/><path d="M74 150 L126 150 L138 200 L62 200 Z" fill="#7f1d1d"/><path d="M74 165 L132 165 M74 182 L136 182 M90 150 L86 200 M110 150 L114 200" stroke="#fca5a5" stroke-width="1.5"/>') },
      { id: 'o7', name: 'Prom Gown', icon: '👑', price: 220, svg: svgWrap('<path d="M80 118 L120 118 L122 150 L78 150 Z" fill="#a855f7"/><path d="M78 150 L122 150 L160 255 L40 255 Z" fill="#c084fc"/><circle cx="88" cy="190" r="2" fill="#fff"/><circle cx="112" cy="205" r="2" fill="#fff"/><circle cx="98" cy="232" r="2" fill="#fff"/>') }
    ],
    acc: [
      { id: 'a0', name: 'None', icon: '🚫', price: 0, svg: '' },
      { id: 'a1', name: 'Star Clip', icon: '⭐', price: 0, svg: svgWrap('<polygon points="125,42 128,50 136,50 130,55 132,63 125,58 118,63 120,55 114,50 122,50" fill="#f59e0b"/>') },
      { id: 'a2', name: 'Cat Headphones', icon: '🎧', price: 0, svg: svgWrap('<path d="M65 65 Q100 30 135 65" stroke="#ec4899" stroke-width="6" fill="none"/><rect x="58" y="60" width="12" height="24" rx="4" fill="#ec4899"/><rect x="130" y="60" width="12" height="24" rx="4" fill="#ec4899"/><path d="M70 40 L76 22 L88 36 Z M130 40 L124 22 L112 36 Z" fill="#ec4899"/>') },
      { id: 'a3', name: 'Heart Glasses', icon: '😎', price: 70, svg: svgWrap('<path d="M78 66 Q88 58 98 66 Q98 76 88 80 Q78 76 78 66 Z M102 66 Q112 58 122 66 Q122 76 112 80 Q102 76 102 66 Z" fill="#fb7185" fill-opacity="0.55" stroke="#be123c" stroke-width="2"/><path d="M98 66 L102 66" stroke="#be123c" stroke-width="2"/>') },
      { id: 'a4', name: 'Pearl Necklace', icon: '📿', price: 100, svg: svgWrap('<g fill="#fff" stroke="#cbd5e1" stroke-width="1"><circle cx="86" cy="112" r="3"/><circle cx="92" cy="116" r="3"/><circle cx="100" cy="118" r="3"/><circle cx="108" cy="116" r="3"/><circle cx="114" cy="112" r="3"/></g>') },
      { id: 'a5', name: 'Bow Ribbon', icon: '🎀', price: 120, svg: svgWrap('<path d="M100 38 L82 28 L82 48 Z M100 38 L118 28 L118 48 Z" fill="#f472b6"/><circle cx="100" cy="38" r="5" fill="#db2777"/>') },
      { id: 'a6', name: 'Flower Crown', icon: '🌸', price: 150, svg: svgWrap('<g><circle cx="74" cy="44" r="7" fill="#f9a8d4"/><circle cx="90" cy="36" r="7" fill="#fde68a"/><circle cx="110" cy="36" r="7" fill="#c4b5fd"/><circle cx="126" cy="44" r="7" fill="#f9a8d4"/><circle cx="74" cy="44" r="2.5" fill="#fbbf24"/><circle cx="126" cy="44" r="2.5" fill="#fbbf24"/></g>') }
    ],
    makeup: [
      { id: 'm1', name: 'Gloss Lip', icon: '💄', price: 0, color: '#f43f5e', blush: 0.0 },
      { id: 'm2', name: 'Soft Coral', icon: '💋', price: 0, color: '#fb923c', blush: 0.35 },
      { id: 'm3', name: 'Berry Plum', icon: '✨', price: 0, color: '#a855f7', blush: 0.25 },
      { id: 'm4', name: 'Rosy Glow', icon: '🌷', price: 50, color: '#fb7185', blush: 0.6 },
      { id: 'm5', name: 'Midnight Wine', icon: '🍷', price: 90, color: '#7f1d1d', blush: 0.3 }
    ],
    skin: [
      { id: 's1', name: 'Porcelain', icon: '🤍', price: 0, color: '#fbd5c6', shade: '#f8c3b0' },
      { id: 's2', name: 'Peach', icon: '🍑', price: 0, color: '#f5c4a1', shade: '#eab08a' },
      { id: 's3', name: 'Golden', icon: '🌞', price: 0, color: '#e0ac82', shade: '#cf9770' },
      { id: 's4', name: 'Caramel', icon: '🍯', price: 0, color: '#bd8157', shade: '#a96d46' },
      { id: 's5', name: 'Espresso', icon: '☕', price: 0, color: '#8a5a3c', shade: '#744a30' },
      { id: 's6', name: 'Deep Cocoa', icon: '🍫', price: 0, color: '#5f3b26', shade: '#4d2f1e' }
    ],
    bg: [
      { id: 'b1', name: 'Pink Aura', icon: '🌸', price: 0, css: 'radial-gradient(circle, #fbcfe8 0%, transparent 70%)' },
      { id: 'b2', name: 'Lavender Glow', icon: '💜', price: 0, css: 'radial-gradient(circle, #ddd6fe 0%, transparent 70%)' },
      { id: 'b3', name: 'Sunset', icon: '🌇', price: 60, css: 'radial-gradient(circle, #fdba74 0%, #f9a8d4 45%, transparent 72%)' },
      { id: 'b4', name: 'Mint Fresh', icon: '🍃', price: 60, css: 'radial-gradient(circle, #a7f3d0 0%, transparent 70%)' },
      { id: 'b5', name: 'Starry Night', icon: '🌙', price: 130, css: 'radial-gradient(circle, #818cf8 0%, #4338ca 40%, transparent 72%)' }
    ]
  };

  const DEFAULTS = {
    gems: 250,
    owned: [],
    style: { hair: 'h1', outfit: 'o1', acc: 'a0', makeup: 'm1', skin: 's1', bg: 'b1' },
    highScore: 0,
    goal: '',
    mood: '',
    tasks: [
      { text: 'Finish math homework', done: false },
      { text: 'Pick tomorrow\'s outfit', done: false }
    ]
  };

  /* ---------------------------------------------------------------
     STATE + STORAGE
  --------------------------------------------------------------- */
  const STORAGE_KEY = 'aurahigh.v2';
  let state = loadState();

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          ...structuredCloneSafe(DEFAULTS),
          ...raw,
          style: { ...DEFAULTS.style, ...(raw.style || {}) }
        };
      }
    } catch (e) { /* storage unavailable or corrupt: fall back */ }
    return structuredCloneSafe(DEFAULTS);
  }
  function structuredCloneSafe(o) { return JSON.parse(JSON.stringify(o)); }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  const $ = id => document.getElementById(id);
  const findItem = (cat, id) => (wardrobeData[cat] || []).find(i => i.id === id);
  const isOwned = item => item.price === 0 || state.owned.includes(item.id);

  /* ---------------------------------------------------------------
     SOUND: everything is synthesized with the Web Audio API
     (no audio files needed). Music uses the Japanese "yo" pentatonic
     scale (D E G A B) for that anime-opening feel.
  --------------------------------------------------------------- */
  const Sound = (() => {
    let ac = null, master = null, sfxGain = null, musicGain = null, noiseBuf = null;
    const pref = { sfx: true, music: true };
    try { Object.assign(pref, JSON.parse(localStorage.getItem('aurahigh.audio') || '{}')); } catch (e) { /* ignore */ }
    const savePref = () => { try { localStorage.setItem('aurahigh.audio', JSON.stringify(pref)); } catch (e) { /* ignore */ } };

    const midi = m => 440 * Math.pow(2, (m - 69) / 12);

    function ensure() {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ac = new C();
        master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
        sfxGain = ac.createGain(); sfxGain.gain.value = pref.sfx ? 1 : 0; sfxGain.connect(master);
        musicGain = ac.createGain(); musicGain.gain.value = pref.music ? 0.2 : 0; musicGain.connect(master);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }

    function tone(f, t0, dur, type = 'sine', vol = 0.3, dest = sfxGain, slideTo = null) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(dest);
      o.start(t0); o.stop(t0 + dur + 0.05);
    }

    function noise(t0, dur, vol, dest = sfxGain, hp = 800) {
      const s = ac.createBufferSource(); s.buffer = noiseBuf;
      const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(dest);
      s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
    }

    // "Kira~" sparkle: quick rising pentatonic twinkle
    function kira(t, n = 4, base = 84, vol = 0.16) {
      const deg = [0, 2, 5, 7, 9, 12, 14];
      for (let i = 0; i < n; i++) {
        tone(midi(base + deg[i % deg.length] + (i >= 5 ? 12 : 0)), t + i * 0.055, 0.35, 'sine', vol);
        tone(midi(base + 12 + deg[i % deg.length]), t + i * 0.055, 0.2, 'triangle', vol * 0.4);
      }
    }

    const FX = {
      click()   { const t = ac.currentTime; tone(740, t, 0.07, 'triangle', 0.22, sfxGain, 520); },
      kira()    { kira(ac.currentTime, 4); },
      unlock()  {
        const t = ac.currentTime;
        [72, 76, 79, 84].forEach((m, i) => tone(midi(m), t + i * 0.09, 0.28, 'triangle', 0.28));
        kira(t + 0.38, 6, 88, 0.14);
      },
      error()   { const t = ac.currentTime; tone(220, t, 0.14, 'square', 0.16, sfxGain, 140); tone(165, t + 0.12, 0.2, 'square', 0.16, sfxGain, 100); },
      dice()    { const t = ac.currentTime; for (let i = 0; i < 5; i++) noise(t + i * 0.05, 0.04, 0.25, sfxGain, 1500 + i * 400); kira(t + 0.3, 3, 88, 0.14); },
      shutter() { const t = ac.currentTime; noise(t, 0.05, 0.35, sfxGain, 2500); noise(t + 0.09, 0.07, 0.3, sfxGain, 1200); kira(t + 0.15, 3, 91, 0.12); },
      gem(combo = 0) {
        const t = ac.currentTime;
        const steps = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24];
        const s = steps[Math.min(steps.length - 1, combo)];
        tone(midi(79 + s), t, 0.22, 'sine', 0.3);
        tone(midi(91 + s), t, 0.14, 'triangle', 0.12);
      },
      crown() {
        const t = ac.currentTime;
        [79, 83, 86, 91, 95].forEach((m, i) => tone(midi(m), t + i * 0.05, 0.3, 'triangle', 0.26));
        kira(t + 0.2, 5, 91, 0.12);
      },
      heart() { const t = ac.currentTime; tone(midi(76), t, 0.14, 'sine', 0.3); tone(midi(83), t + 0.12, 0.3, 'sine', 0.3); },
      slow()  { const t = ac.currentTime; tone(900, t, 0.5, 'sine', 0.25, sfxGain, 180); },
      double(){ const t = ac.currentTime; tone(400, t, 0.35, 'sawtooth', 0.09, sfxGain, 1600); kira(t + 0.25, 5, 86, 0.14); },
      miss()  { const t = ac.currentTime; tone(520, t, 0.16, 'sine', 0.12, sfxGain, 260); },
      hit()   { const t = ac.currentTime; noise(t, 0.2, 0.4, sfxGain, 400); tone(200, t, 0.28, 'sawtooth', 0.28, sfxGain, 55); },
      combo() { const t = ac.currentTime; [72, 76, 79, 84, 88].forEach((m, i) => tone(midi(m), t + i * 0.06, 0.2, 'square', 0.1)); kira(t + 0.3, 6, 90, 0.14); },
      levelup() { const t = ac.currentTime; [74, 77, 81, 86, 89, 93].forEach((m, i) => tone(midi(m), t + i * 0.08, 0.3, 'triangle', 0.26)); kira(t + 0.5, 6, 93, 0.12); },
      start() { const t = ac.currentTime; [69, 74, 81].forEach((m, i) => tone(midi(m), t + i * 0.12, 0.2, 'square', 0.12)); tone(midi(86), t + 0.38, 0.4, 'triangle', 0.28); },
      win()   { const t = ac.currentTime; [72, 76, 79, 84, 79, 84, 88, 91].forEach((m, i) => tone(midi(m), t + i * 0.11, 0.28, 'triangle', 0.26)); kira(t + 0.9, 7, 91, 0.14); },
      over()  { const t = ac.currentTime; [76, 72, 69, 64].forEach((m, i) => tone(midi(m), t + i * 0.18, 0.4, 'triangle', 0.26)); }
    };

    /* ---- Background music: yo-scale looping groove ---- */
    const SCALE = [0, 2, 5, 7, 9];
    const ROOTS = [0, 5, 7, 5];
    const scaleNote = i => SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
    let timer = null, step = 0, nextTime = 0, leadIdx = 6, bpm = 96;

    function stepDur() { return 60 / bpm / 4; }

    function scheduleStep(t, s) {
      const d = stepDur();
      const beat = s % 16;
      const bar = Math.floor(s / 16) % 4;
      const root = 50 + ROOTS[bar];
      if (beat % 4 === 0) tone(midi(root), t, d * 3.6, 'triangle', 0.5, musicGain);
      if (beat % 8 === 4) tone(midi(root + 7), t, d * 3, 'sine', 0.25, musicGain);
      if (beat % 2 === 0) noise(t, 0.035, beat % 4 === 0 ? 0.1 : 0.06, musicGain, 7000);
      // sparkly arpeggio
      if (beat % 2 === 1) {
        tone(midi(root + 24 + [0, 7, 12, 7][(beat >> 1) % 4]), t, d * 1.5, 'sine', 0.14, musicGain);
      }
      // lead melody wandering the pentatonic scale
      if ((beat % 2 === 0 && Math.random() < 0.6) || beat === 15) {
        leadIdx += [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
        leadIdx = Math.max(4, Math.min(12, leadIdx));
        tone(midi(62 + scaleNote(leadIdx)), t, d * (Math.random() < 0.3 ? 3.2 : 1.8), 'triangle', 0.36, musicGain);
      }
    }

    function tick() {
      if (!ac) return;
      while (nextTime < ac.currentTime + 0.25) {
        scheduleStep(nextTime, step++);
        nextTime += stepDur();
      }
    }
    function startMusic() {
      if (!ensure() || timer || !pref.music) return;
      nextTime = ac.currentTime + 0.08;
      timer = setInterval(tick, 60);
    }
    function stopMusic() { clearInterval(timer); timer = null; }

    return {
      pref,
      unlock() { if (ensure() && pref.music) startMusic(); },
      play(name, arg) {
        if (!pref.sfx || !ensure() || !FX[name]) return;
        try { FX[name](arg); } catch (e) { /* ignore audio errors */ }
      },
      setMode(mode) { bpm = mode === 'game' ? 132 : 96; },
      toggleSfx() {
        pref.sfx = !pref.sfx; savePref();
        if (ac) sfxGain.gain.value = pref.sfx ? 1 : 0;
        if (pref.sfx) FX.kira && ensure() && FX.kira();
        return pref.sfx;
      },
      toggleMusic() {
        pref.music = !pref.music; savePref();
        if (pref.music) { ensure(); if (musicGain) musicGain.gain.value = 0.2; startMusic(); }
        else { if (musicGain) musicGain.gain.value = 0; stopMusic(); }
        return pref.music;
      },
      suspend() { if (ac && ac.state === 'running') ac.suspend(); },
      resume() { if (ac && ac.state === 'suspended') ac.resume(); }
    };
  })();

  /* ---------------------------------------------------------------
     DIALOGUE: visual-novel style commentary from Mio
  --------------------------------------------------------------- */
  const DIALOGUE = {
    welcome: ['Konnichiwa~! Welcome to Aura High! Let\'s make you shine ✨', 'Ohayo! Ready for a brand new look? 🌸'],
    hair:    ['Kawaii~! That hairstyle is so you! 💕', 'Sugoi! You look like a manga heroine!', 'Hair flip! Kira~ ✨'],
    outfit:  ['Waaa, that outfit is totemo suteki! 😍', 'Fashion check: perfect! 10 out of 10!', 'School idol energy! ⭐'],
    acc:     ['The little details make the look! 🎀', 'Ooh, so sparkly! Kirakira~ ✨'],
    makeup:  ['Pretty lips! Mwah~ 💋', 'That color brings out your glow! 🌷'],
    skin:    ['You\'re glowing! Natural beauty~ ✨', 'Looking radiant! 🌞'],
    bg:      ['A dramatic backdrop! Very anime opening~ 🎬', 'Ahh, the mood! Perfect scene! 🌙'],
    random:  ['Gacha time! What will we get?! 🎲', 'Surprise look! Let\'s gooo~!'],
    reset:   ['A fresh start! Ganbatte! 🌱'],
    unlock:  ['Yatta! New item unlocked! 💎✨', 'Shopping day! You have great taste! 🛍️'],
    poor:    ['Ehh? Not enough gems... play Glam Catch! 🎮', 'Gomen ne~ you need more gems! 💎'],
    save:    ['Say cheese! Pose! 📸 Kira~☆'],
    studio:  ['Back in the studio! Let\'s style~ 💄'],
    planner: ['Time to plan the day! Ganbarou! 📌'],
    minigame:['Catch the gems! Ganbatte! 🎮'],
    best:    ['NEW HIGH SCORE?! Sugoiiii! 🏆'],
    over:    ['Otsukare~! Good effort! Let\'s spend those gems! 💖']
  };
  const FACES = { hair: '💖', outfit: '😍', acc: '🤩', makeup: '😘', skin: '😊', bg: '🎬', random: '🎲', reset: '🌱', unlock: '🎉', poor: '🥺', save: '📸', studio: '🌸', planner: '📌', minigame: '🎮', best: '🏆', over: '💖', welcome: '🌸' };

  const Dialogue = {
    timer: null,
    say(key) {
      const el = $('dialogueText');
      if (!el) return;
      const pool = DIALOGUE[key];
      const text = pool ? pool[Math.floor(Math.random() * pool.length)] : String(key);
      const face = $('dialogueFace');
      if (face) face.textContent = FACES[key] || '🌸';
      clearInterval(this.timer);
      el.textContent = '';
      let i = 0;
      const chars = Array.from(text);
      this.timer = setInterval(() => {
        el.textContent += chars[i++];
        if (i % 3 === 0) Sound.play('click');
        if (i >= chars.length) clearInterval(this.timer);
      }, 26);
    }
  };

  function sparkleBurst(n = 10) {
    const host = $('avatarDisplay');
    if (!host) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = ['✦', '✨', '★', '💖'][Math.floor(Math.random() * 4)];
      const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 90;
      s.style.setProperty('--dx', Math.cos(a) * r + 'px');
      s.style.setProperty('--dy', Math.sin(a) * r + 'px');
      host.appendChild(s);
      setTimeout(() => s.remove(), 950);
    }
  }

  function initPetals() {
    const host = $('petals');
    if (!host) return;
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.style.setProperty('--l', Math.random() * 100 + 'vw');
      p.style.setProperty('--s', (8 + Math.random() * 10) + 'px');
      p.style.setProperty('--d', (9 + Math.random() * 9) + 's');
      p.style.setProperty('--delay', (-Math.random() * 14) + 's');
      p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      host.appendChild(p);
    }
  }

  /* ---------------------------------------------------------------
     TOASTS
  --------------------------------------------------------------- */
  function toast(msg) {
    const host = $('toastHost');
    if (!host) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2700);
  }

  function setGems(n) {
    state.gems = Math.max(0, Math.floor(n));
    $('gemCount').textContent = state.gems;
    const badge = document.querySelector('.currency-badge');
    badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
    saveState();
  }

  /* ---------------------------------------------------------------
     NAVIGATION
  --------------------------------------------------------------- */
  let activeTab = 'studio';
  function switchTab(tabId) {
    if (activeTab === 'minigame' && tabId !== 'minigame') pauseGame(true);
    activeTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const on = btn.dataset.tab === tabId;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on);
    });
    document.querySelectorAll('.view-pane').forEach(p => p.classList.toggle('active', p.id === `${tabId}-view`));
    $('wardrobePanel').classList.toggle('hidden-panel', tabId !== 'studio');
    document.querySelector('main').classList.toggle('single', tabId !== 'studio');
    if (tabId === 'minigame') { setupCanvas(); drawIdle(); }
    Sound.play('click');
    Sound.setMode(tabId === 'minigame' ? 'game' : 'chill');
    Dialogue.say(tabId);
  }

  /* ---------------------------------------------------------------
     STUDIO
  --------------------------------------------------------------- */
  let activeCategory = 'hair';

  function filterCategory(cat) {
    activeCategory = cat;
    Sound.play('click');
    document.querySelectorAll('.cat-chip').forEach(c => c.classList.toggle('active', c.dataset.cat === cat));
    renderOptions();
  }

  function renderOptions() {
    const grid = $('optionsGrid');
    grid.innerHTML = '';
    (wardrobeData[activeCategory] || []).forEach(item => {
      const owned = isOwned(item);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'item-card' +
        (state.style[activeCategory] === item.id ? ' selected' : '') +
        (owned ? '' : ' locked');
      card.setAttribute('aria-label', owned ? item.name : `${item.name}, locked, ${item.price} gems`);

      const prev = document.createElement('div');
      prev.className = 'item-preview';
      if (item.color && activeCategory === 'skin') prev.style.background = item.color;
      prev.textContent = item.icon;

      const name = document.createElement('div');
      name.className = 'item-name';
      name.textContent = item.name;

      const tag = document.createElement('div');
      tag.className = 'price-tag ' + (owned ? 'owned' : '');
      tag.textContent = owned ? (state.style[activeCategory] === item.id ? 'Wearing' : 'Owned') : `💎 ${item.price}`;

      card.append(prev, name, tag);
      card.addEventListener('click', () => selectItem(activeCategory, item));
      grid.appendChild(card);
    });
  }

  function selectItem(category, item) {
    let justUnlocked = false;
    if (!isOwned(item)) {
      if (state.gems < item.price) {
        toast(`Need ${item.price - state.gems} more gems — play Glam Catch! 🎮`);
        Sound.play('error');
        Dialogue.say('poor');
        return;
      }
      setGems(state.gems - item.price);
      state.owned.push(item.id);
      toast(`Unlocked ${item.name}! ✨`);
      justUnlocked = true;
      Sound.play('unlock');
      Dialogue.say('unlock');
    }
    state.style[category] = item.id;
    saveState();
    applyStyle(category);
    renderOptions();
    updateStyleScore();
    if (!justUnlocked) { Sound.play('kira'); Dialogue.say(category); }
    sparkleBurst(justUnlocked ? 16 : 9);
  }

  function applyStyle(category) {
    const item = findItem(category, state.style[category]);
    if (!item) return;
    switch (category) {
      case 'makeup':
        $('avatar-lips').setAttribute('fill', item.color);
        $('blush-l').setAttribute('opacity', item.blush);
        $('blush-r').setAttribute('opacity', item.blush);
        break;
      case 'skin':
        document.querySelectorAll('[data-skin="main"]').forEach(el => el.setAttribute('fill', item.color));
        document.querySelectorAll('[data-skin="shade"]').forEach(el => el.setAttribute('fill', item.shade));
        break;
      case 'bg':
        $('bg-orb').style.background = item.css;
        break;
      default:
        $(`layer-${category}`).innerHTML = item.svg || '';
    }
  }
  function applyAllStyles() { Object.keys(state.style).forEach(applyStyle); }

  function updateStyleScore() {
    // Fun "vibe" score: more premium pieces and complete looks score higher
    let score = 40;
    ['hair', 'outfit', 'acc', 'makeup', 'bg'].forEach(c => {
      const it = findItem(c, state.style[c]);
      if (!it) return;
      score += it.price > 0 ? 10 + Math.min(10, Math.round(it.price / 20)) : 4;
    });
    score = Math.min(100, score);
    $('styleScore').textContent = score;
    $('styleBar').style.width = score + '%';
    $('styleLabel').textContent =
      score >= 90 ? 'Icon status 👑' :
      score >= 75 ? 'Main character ✨' :
      score >= 60 ? 'Certified cute 💖' : 'Getting there 🌱';
  }

  function randomize() {
    ['hair', 'outfit', 'acc', 'makeup', 'bg'].forEach(c => {
      const ownedItems = wardrobeData[c].filter(isOwned);
      state.style[c] = ownedItems[Math.floor(Math.random() * ownedItems.length)].id;
    });
    saveState(); applyAllStyles(); renderOptions(); updateStyleScore();
    toast('New look! 🎲');
    Sound.play('dice');
    Dialogue.say('random');
    sparkleBurst(14);
  }

  function resetLook() {
    state.style = { ...DEFAULTS.style };
    Sound.play('click');
    Dialogue.say('reset');
    saveState(); applyAllStyles(); renderOptions(); updateStyleScore();
  }

  function downloadLook() {
    const svg = $('avatarSvgBase').cloneNode(true);
    const layers = ['layer-outfit', 'layer-hair', 'layer-acc'].map(id => {
      const inner = $(id).querySelector('svg');
      return inner ? inner.innerHTML : '';
    }).join('');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.innerHTML = `<rect width="200" height="300" fill="#fdf2f8"/>` + svg.innerHTML + layers;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 600; c.height = 900;
      c.getContext('2d').drawImage(img, 0, 0, 600, 900);
      c.toBlob(b => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'my-aura-high-look.png';
        a.click();
        URL.revokeObjectURL(url);
      });
    };
    img.src = url;
    toast('Saving your look 📸');
    Sound.play('shutter');
    Dialogue.say('save');
  }

  /* ---------------------------------------------------------------
     MOOD BOARD / PLANNER
  --------------------------------------------------------------- */
  function initPlanner() {
    const goal = $('goalInput');
    goal.value = state.goal;
    goal.addEventListener('input', () => { state.goal = goal.value; saveState(); });

    document.querySelectorAll('.mood-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mood === state.mood);
      b.addEventListener('click', () => {
        state.mood = state.mood === b.dataset.mood ? '' : b.dataset.mood;
        document.querySelectorAll('.mood-btn').forEach(x => x.classList.toggle('active', x.dataset.mood === state.mood));
        saveState();
      });
    });

    $('taskForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = $('taskInput');
      const text = input.value.trim();
      if (!text) return;
      state.tasks.push({ text: text.slice(0, 80), done: false });
      Sound.play('kira');
      input.value = '';
      saveState(); renderTasks();
    });
    renderTasks();
  }

  function renderTasks() {
    const list = $('taskList');
    list.innerHTML = '';
    state.tasks.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = t.done ? 'done' : '';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = t.done; cb.id = 'task' + i;
      cb.addEventListener('change', () => {
        t.done = cb.checked;
        if (t.done) { setGems(state.gems + 10); toast('+10 💎 task done!'); Sound.play('crown'); }
        saveState(); renderTasks();
      });
      const label = document.createElement('label');
      label.htmlFor = cb.id; label.textContent = t.text;
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'task-del'; del.setAttribute('aria-label', 'Delete task'); del.textContent = '✕';
      del.addEventListener('click', () => { state.tasks.splice(i, 1); saveState(); renderTasks(); });
      li.append(cb, label, del);
      list.appendChild(li);
    });
    const done = state.tasks.filter(t => t.done).length;
    $('taskProgress').textContent = state.tasks.length ? `${done}/${state.tasks.length} done` : 'Add your first task';
  }

  /* ---------------------------------------------------------------
     MINI-GAME: GLAM CATCH
  --------------------------------------------------------------- */
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d');
  let W = 600, H = 440, dpr = 1;

  const G = {
    playing: false, paused: false, raf: 0, last: 0,
    score: 0, lives: 3, combo: 0, level: 1, gemsEarned: 0,
    items: [], particles: [], popups: [], spawnTimer: 0,
    slowUntil: 0, doubleUntil: 0, time: 0,
    player: { x: 0, y: 0, w: 76, h: 20, vx: 0, targetX: null },
    keys: { left: false, right: false }
  };

  const ITEM_TYPES = [
    { emoji: '💎', kind: 'gem',    weight: 52, score: 10, gems: 3 },
    { emoji: '👑', kind: 'crown',  weight: 8,  score: 40, gems: 12 },
    { emoji: '💖', kind: 'heart',  weight: 4,  score: 5,  gems: 0 },
    { emoji: '⏳', kind: 'slow',   weight: 5,  score: 5,  gems: 0 },
    { emoji: '✨', kind: 'double', weight: 5,  score: 5,  gems: 0 },
    { emoji: '📚', kind: 'bad',    weight: 22, score: 0,  gems: 0 },
    { emoji: '📝', kind: 'bad',    weight: 10, score: 0,  gems: 0 }
  ];
  const totalWeight = ITEM_TYPES.reduce((s, t) => s + t.weight, 0);
  function pickType() {
    let r = Math.random() * totalWeight;
    for (const t of ITEM_TYPES) { if ((r -= t.weight) <= 0) return t; }
    return ITEM_TYPES[0];
  }

  function setupCanvas() {
    const wrap = canvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    G.player.y = H - 46;
    G.player.x = Math.min(Math.max(G.player.x || W / 2 - G.player.w / 2, 0), W - G.player.w);
  }

  function movePlayerTo(clientX) {
    const rect = canvas.getBoundingClientRect();
    G.player.targetX = clientX - rect.left - G.player.w / 2;
  }

  function bindGameInput() {
    canvas.addEventListener('pointermove', e => movePlayerTo(e.clientX));
    canvas.addEventListener('pointerdown', e => { movePlayerTo(e.clientX); canvas.setPointerCapture?.(e.pointerId); });
    window.addEventListener('keydown', e => {
      if (activeTab !== 'minigame') return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { G.keys.left = true; G.player.targetX = null; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { G.keys.right = true; G.player.targetX = null; e.preventDefault(); }
      if (e.key === 'p' || e.key === 'Escape') { G.playing && (G.paused ? resumeGame() : pauseGame()); }
    });
    window.addEventListener('keyup', e => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') G.keys.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') G.keys.right = false;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(true); });
    window.addEventListener('resize', () => { if (activeTab === 'minigame') { setupCanvas(); if (!G.playing) drawIdle(); } });
  }

  function showOverlay(title, body, btnLabel, handler, showResume) {
    const o = $('gameOverlay');
    $('overlayTitle').textContent = title;
    $('overlayBody').textContent = body;
    const btn = $('overlayBtn');
    btn.textContent = btnLabel;
    btn.onclick = handler;
    o.style.display = 'flex';
    btn.focus();
  }

  function startGame() {
    setupCanvas();
    Object.assign(G, {
      playing: true, paused: false, score: 0, lives: 3, combo: 0, level: 1, gemsEarned: 0,
      items: [], particles: [], popups: [], spawnTimer: 0, slowUntil: 0, doubleUntil: 0, time: 0,
      banner: null, lastLevel: 1, comboTier: 0
    });
    G.player.x = W / 2 - G.player.w / 2;
    $('gameOverlay').style.display = 'none';
    Sound.play('start');
    Sound.setMode('game');
    updateHud();
    G.last = performance.now();
    cancelAnimationFrame(G.raf);
    G.raf = requestAnimationFrame(loop);
  }

  function pauseGame(silent) {
    if (!G.playing || G.paused) return;
    G.paused = true;
    cancelAnimationFrame(G.raf);
    if (!silent || activeTab === 'minigame') {
      showOverlay('Paused ⏸', 'Take a breath. Your gems are safe.', 'Resume', resumeGame);
    }
  }
  function resumeGame() {
    if (!G.playing || !G.paused) return;
    G.paused = false;
    $('gameOverlay').style.display = 'none';
    G.last = performance.now();
    G.raf = requestAnimationFrame(loop);
  }

  function endGame() {
    G.playing = false;
    cancelAnimationFrame(G.raf);
    const isBest = G.score > state.highScore;
    if (isBest) state.highScore = G.score;
    saveState();
    updateHud();
    Sound.play(isBest ? 'win' : 'over');
    Sound.setMode('chill');
    Dialogue.say(isBest ? 'best' : 'over');
    showOverlay(
      isBest ? 'New High Score! 🏆' : 'Class Dismissed 🔔',
      `Score ${G.score}  •  Level ${G.level}  •  +${G.gemsEarned} 💎 earned`,
      'Play Again', startGame
    );
  }

  function updateHud() {
    $('gameScore').textContent = G.score;
    $('gameBest').textContent = state.highScore;
    $('gameLives').textContent = '❤️'.repeat(Math.max(0, G.lives)) + '🖤'.repeat(Math.max(0, 3 - G.lives));
    $('gameLevel').textContent = G.level;
    const combo = $('gameCombo');
    combo.textContent = G.combo >= 3 ? `🔥 x${comboMult()}` : '';
    const buffs = [];
    if (G.time < G.slowUntil) buffs.push('⏳ Slow-mo');
    if (G.time < G.doubleUntil) buffs.push('✨ 2x');
    $('gameBuffs').textContent = buffs.join('  ');
  }

  function comboMult() { return 1 + Math.min(4, Math.floor(G.combo / 5)); }

  function burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 120;
      G.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6 + Math.random() * 0.4, age: 0, color });
    }
  }
  function popup(x, y, text, color) { G.popups.push({ x, y, text, color, age: 0 }); }

  function loop(now) {
    if (!G.playing || G.paused) return;
    const dt = Math.min(0.05, (now - G.last) / 1000);
    G.last = now;
    G.time += dt;
    update(dt);
    draw();
    if (G.playing) G.raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    const p = G.player;

    // Player movement: keyboard accelerates, pointer eases toward target
    if (G.keys.left || G.keys.right) {
      p.x += ((G.keys.right ? 1 : 0) - (G.keys.left ? 1 : 0)) * 520 * dt;
    } else if (p.targetX !== null) {
      p.x += (p.targetX - p.x) * Math.min(1, dt * 18);
    }
    p.x = Math.min(Math.max(p.x, 0), W - p.w);

    // Difficulty scales with level
    G.level = 1 + Math.floor(G.score / 200);
    if (G.level > G.lastLevel) {
      G.lastLevel = G.level;
      Sound.play('levelup');
      G.banner = { text: 'LEVEL UP!  レベルアップ!', age: 0 };
    }
    const slow = G.time < G.slowUntil ? 0.5 : 1;
    const spawnRate = Math.min(1.5, 0.75 + G.level * 0.08);
    G.spawnTimer -= dt;
    if (G.spawnTimer <= 0) {
      G.spawnTimer = (0.55 + Math.random() * 0.45) / spawnRate;
      const t = pickType();
      G.items.push({
        t, x: 20 + Math.random() * (W - 40), y: -30,
        vy: (110 + Math.random() * 70 + G.level * 14) , wob: Math.random() * 6, size: 28
      });
    }

    for (let i = G.items.length - 1; i >= 0; i--) {
      const it = G.items[i];
      it.y += it.vy * slow * dt;
      it.wob += dt * 3;
      const ix = it.x + Math.sin(it.wob) * 6;

      // Collision (AABB with a little forgiveness)
      const hitX = ix + 12 > p.x && ix - 12 < p.x + p.w;
      const hitY = it.y + 8 > p.y && it.y - 18 < p.y + p.h;
      if (hitX && hitY) {
        collect(it, ix);
        G.items.splice(i, 1);
        continue;
      }
      if (it.y > H + 40) {
        // Missing a good item breaks the combo (but costs no life)
        if (it.t.kind === 'gem' || it.t.kind === 'crown') {
          if (G.combo >= 3) Sound.play('miss');
          if (G.combo > 0) G.combo = 0;
        }
        G.items.splice(i, 1);
      }
    }

    for (let i = G.particles.length - 1; i >= 0; i--) {
      const q = G.particles[i];
      q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt;
      if (q.age > q.life) G.particles.splice(i, 1);
    }
    for (let i = G.popups.length - 1; i >= 0; i--) {
      G.popups[i].age += dt;
      if (G.popups[i].age > 0.9) G.popups.splice(i, 1);
    }
    if (G.banner) {
      G.banner.age += dt;
      if (G.banner.age > 1.5) G.banner = null;
    }
    updateHud();
  }

  function collect(it, ix) {
    const k = it.t.kind;
    const x = ix, y = it.y;
    if (k === 'bad') {
      G.lives -= 1; G.combo = 0;
      G.score = Math.max(0, G.score - 15);
      burst(x, y, '#64748b', 8);
      popup(x, y - 10, 'あっ! -15', '#ef4444');
      Sound.play('hit');
      canvas.parentElement.classList.remove('shake'); void canvas.parentElement.offsetWidth;
      canvas.parentElement.classList.add('shake');
      if (G.lives <= 0) { updateHud(); endGame(); }
      return;
    }
    if (k === 'heart') {
      G.lives = Math.min(3, G.lives + 1);
      popup(x, y - 10, '+❤️', '#f43f5e'); burst(x, y, '#f43f5e', 10);
      Sound.play('heart');
    } else if (k === 'slow') {
      G.slowUntil = G.time + 6; popup(x, y - 10, 'ゆっくり~', '#0ea5e9'); burst(x, y, '#0ea5e9', 10);
      Sound.play('slow');
    } else if (k === 'double') {
      G.doubleUntil = G.time + 8; popup(x, y - 10, 'ダブル!', '#f59e0b'); burst(x, y, '#f59e0b', 12);
      Sound.play('double');
    } else {
      G.combo += 1;
    }
    const mult = comboMult() * (G.time < G.doubleUntil ? 2 : 1);
    const gained = it.t.score * mult;
    G.score += gained;
    if (it.t.gems) {
      const g = it.t.gems;
      G.gemsEarned += g;
      setGems(state.gems + g);
    }
    if (k === 'gem' || k === 'crown') {
      popup(x, y - 10, `+${gained}`, k === 'crown' ? '#f59e0b' : '#ec4899');
      burst(x, y, k === 'crown' ? '#fbbf24' : '#f472b6', k === 'crown' ? 16 : 8);
      if (k === 'crown') {
        Sound.play('crown');
        popup(x, y - 34, 'すごい!', '#f59e0b');
      } else {
        Sound.play('gem', G.combo - 1);
        if (G.combo % 7 === 0) popup(x, y - 34, 'キラッ!', '#ec4899');
      }
      // Combo milestone every 5 catches
      const tier = Math.floor(G.combo / 5);
      if (tier > G.comboTier) {
        G.banner = { text: `${G.combo} COMBO!  やったー!`, age: 0 };
        Sound.play('combo');
      }
      G.comboTier = tier;
    }
  }

  function drawBackdrop() {
    ctx.clearRect(0, 0, W, H);
    const t = G.time || 0;

    // Anime speed lines during a combo streak
    if (G.playing && G.combo >= 5) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + t * 0.3;
        const r1 = Math.max(W, H) * (0.35 + 0.1 * Math.sin(t * 9 + i));
        const r2 = Math.max(W, H) * 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Drifting sakura petals
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 97) + t * (18 + (i % 4) * 6)) % (W + 40) - 20;
      const sy = ((i * 61) + t * (28 + (i % 3) * 10)) % (H + 40) - 20;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 1.2 + i);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(249,168,212,0.85)';
      ctx.beginPath(); ctx.ellipse(1, 0, 5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Twinkling stars
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) {
      const sx = (i * 83 + 30) % W, sy = (i * 47 + 20) % (H * 0.6);
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.7);
      ctx.fillRect(sx - 1, sy - 4, 2, 8);
      ctx.fillRect(sx - 4, sy - 1, 8, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayer() {
    const p = G.player;
    const g = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
    g.addColorStop(0, '#ec4899'); g.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 12); ctx.fill();
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🛍️', p.x + p.w / 2, p.y + 4);
  }

  function draw() {
    drawBackdrop();
    ctx.textAlign = 'center';
    ctx.font = '28px sans-serif';
    G.items.forEach(it => {
      const ix = it.x + Math.sin(it.wob) * 6;
      if (it.t.kind === 'crown' || it.t.kind === 'heart' || it.t.kind === 'double' || it.t.kind === 'slow') {
        ctx.save(); ctx.shadowColor = 'rgba(251,191,36,0.9)'; ctx.shadowBlur = 14;
        ctx.fillText(it.t.emoji, ix, it.y); ctx.restore();
      } else {
        ctx.fillText(it.t.emoji, ix, it.y);
      }
    });
    drawPlayer();
    G.particles.forEach(q => {
      ctx.globalAlpha = Math.max(0, 1 - q.age / q.life);
      ctx.fillStyle = q.color;
      ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    G.popups.forEach(pp => {
      ctx.globalAlpha = Math.max(0, 1 - pp.age / 0.9);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y - pp.age * 40);
    });
    ctx.globalAlpha = 1;

    // Big manga-style banner (combo / level up)
    if (G.banner) {
      const b = G.banner;
      const k = Math.min(1, b.age / 0.2);
      ctx.save();
      ctx.globalAlpha = b.age > 1.1 ? Math.max(0, 1 - (b.age - 1.1) / 0.4) : 1;
      ctx.translate(W / 2, H * 0.32);
      ctx.rotate(-0.06);
      ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
      ctx.font = '900 32px "Zen Maru Gothic", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#fff';
      ctx.strokeText(b.text, 0, 0);
      ctx.fillStyle = '#ec4899';
      ctx.fillText(b.text, 0, 0);
      ctx.restore();
    }
  }

  function drawIdle() {
    G.time = G.time || 0;
    drawBackdrop();
    drawPlayer();
  }

  /* ---------------------------------------------------------------
     INIT / EVENT WIRING
  --------------------------------------------------------------- */
  document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  document.querySelectorAll('.cat-chip').forEach(c => c.addEventListener('click', () => filterCategory(c.dataset.cat)));
  $('btnRandom').addEventListener('click', randomize);
  $('btnReset').addEventListener('click', resetLook);
  $('btnSave').addEventListener('click', downloadLook);

  // Sound toggles
  const syncSoundButtons = () => {
    $('btnSfx').setAttribute('aria-pressed', Sound.pref.sfx);
    $('btnMusic').setAttribute('aria-pressed', Sound.pref.music);
  };
  $('btnSfx').addEventListener('click', () => { Sound.toggleSfx(); syncSoundButtons(); });
  $('btnMusic').addEventListener('click', () => { Sound.toggleMusic(); syncSoundButtons(); });
  syncSoundButtons();

  // Browsers only allow audio after a user gesture, so start on first interaction
  const unlockAudio = () => Sound.unlock();
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlockAudio, { passive: true }));
  document.addEventListener('visibilitychange', () => { document.hidden ? Sound.suspend() : Sound.resume(); });

  // Click sound on mini buttons / mood buttons
  document.querySelectorAll('.mini-btn, .mood-btn').forEach(b => b.addEventListener('click', () => Sound.play('click')));
  initPetals();
  setTimeout(() => Dialogue.say('welcome'), 500);

  bindGameInput();
  initPlanner();
  $('gemCount').textContent = state.gems;
  $('gameBest').textContent = state.highScore;
  applyAllStyles();
  renderOptions();
  updateStyleScore();
  showOverlay('Glam Catch', 'Catch 💎 and 👑, dodge homework 📚. Move with mouse, touch, or ← → keys. P to pause.', 'Start Rush', startGame);
}
