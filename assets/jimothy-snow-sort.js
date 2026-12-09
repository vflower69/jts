if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
const $ = id => document.getElementById(id);
const TOTAL = 24, SLOTS = 11, ROUND = 180, JUNK_EACH = 24;
const COOL = { spin: 5, undo: 10 };
const BATCH = 6; /* snowflakes each required spin shakes loose */
const spinsNeeded = n => n <= 3 ? 1 : n <= 6 ? 2 : 3;

/* ---------- sound (synthesized, starts after the first tap) ---------- */
let audio = null, muted = false;
try { muted = localStorage.getItem('jimothy-muted') === '1'; } catch (e) {}
function wake(){
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch (e) { audio = null; }
}
function tone(freq, dur, { at = 0, type = 'sine', vol = .16, to = null } = {}){
  if (!audio || muted) return;
  const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur + .02);
}
function whoosh(dur){
  if (!audio || muted) return;
  const t = audio.currentTime, n = Math.floor(audio.sampleRate * dur);
  const buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random()*2 - 1) * Math.sin(Math.PI*i/n);
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(350, t);
  f.frequency.exponentialRampToValueAtTime(2200, t + dur/2);
  f.frequency.exponentialRampToValueAtTime(400, t + dur);
  g.gain.value = .35;
  src.connect(f).connect(g).connect(audio.destination); src.start(t);
}
const run = (notes, step, opt = {}) => notes.forEach((n, i) => tone(n, opt.dur || .25, { ...opt, at: (opt.at || 0) + i*step }));
const SFX = {
  pick:   () => tone(620, .09, { to: 900 }),
  sorted: () => run([1047, 1319, 1568, 2093], .07, { dur: .4, vol: .11 }),
  junk:   () => run([220, 165, 247], .08, { dur: .12, type: 'triangle', vol: .25 }),
  spin:   () => whoosh(.7),
  shake:  () => run([2349, 2794, 3136], .06, { at: .4, dur: .2, vol: .07 }),
  undo:   () => tone(700, .18, { to: 300, type: 'triangle' }),
  full:   () => run([170, 140], .12, { dur: .14, type: 'square', vol: .08 }),
  tick:   () => tone(1200, .05, { type: 'square', vol: .05 }),
  win:    () => run([523, 659, 784, 1047, 784, 1047], .12, { at: .35, dur: .3, type: 'triangle', vol: .18 }),
  lose:   () => run([392, 330, 262, 196], .22, { dur: .35, type: 'triangle', vol: .2 })
};

/* ---------- artwork ---------- */
const six = arm => [0,60,120,180,240,300].map(a => `<g transform="rotate(${a})">${arm}</g>`).join('');
const hex = (cx, cy, r) => [0,1,2,3,4,5].map(i => {
  const a = Math.PI/3*i - Math.PI/2;
  return (cx + r*Math.cos(a)).toFixed(1) + ',' + (cy + r*Math.sin(a)).toFixed(1);
}).join(' ');
const W = '#eef6ff', D = '#0a1122';
const flake = body => `<g fill="none" stroke="${W}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;

const ART = {
  paddle: flake(six(`<path d="M0 0V-26" stroke-width="5"/><polygon points="${hex(0,-33,12)}" fill="${W}" stroke="none"/>`) + `<polygon points="${hex(0,0,10)}" fill="${D}" stroke-width="4"/>`),
  fern: flake(`<g stroke-width="3.6">${six('<path d="M0 0V-44M0 -13l-12 -8M0 -13l12 -8M0 -24l-10 -8M0 -24l10 -8M0 -34l-7 -6M0 -34l7 -6"/>')}</g>`),
  spoke: flake(six(`<path d="M0 0V-37" stroke-width="18" stroke-linecap="butt"/>`) + six(`<path d="M0 -9V-31" stroke="${D}" stroke-width="7" stroke-linecap="butt"/>`)),
  arrow: flake(six(`<path d="M0 0V-34" stroke-width="3.5"/><path d="M0 -47L13 -24L0 -32L-13 -24Z" fill="${W}" stroke-width="2"/>`) + `<circle r="6" fill="${W}"/>`),
  plate: flake(`<polygon points="${hex(0,0,40)}" fill="#8fb4e0" stroke-width="5"/><polygon points="${hex(0,0,21)}" stroke="${D}" stroke-width="5"/>` + six(`<path d="M0 -21V-37" stroke="${D}" stroke-width="3"/>`)),
  pinecone: `<path d="M0 -42c4 -4 8 -4 12 -2" stroke="#7aa35c" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cy="3" rx="27" ry="37" fill="#6b4122"/>
    <g fill="#b7783f" stroke="#4a2b14" stroke-width="2">${[[-24,[-10,10]],[-10,[-18,0,18]],[5,[-19,0,19]],[20,[-10,10]],[32,[0]]].map(([y,xs])=>xs.map(x=>`<path d="M${x-10} ${y-6}Q${x} ${y+15} ${x+10} ${y-6}Q${x} ${y-1} ${x-10} ${y-6}Z"/>`).join('')).join('')}</g>`,
  gnome: `<ellipse cx="-12" cy="39" rx="11" ry="6" fill="#5b3a26"/><ellipse cx="12" cy="39" rx="11" ry="6" fill="#5b3a26"/>
    <path d="M-27 0Q-24 38 0 40Q24 38 27 0Z" fill="#f4f1ea"/>
    <path d="M0 -45Q14 -25 31 3Q0 -9 -31 3Q-14 -25 0 -45Z" fill="#e0453c"/>
    <circle cy="4" r="9" fill="#f0a987"/><path d="M0 13Q-11 8 -19 19M0 13Q11 8 19 19" stroke="#cfc9bd" stroke-width="3" fill="none"/>
    <circle cx="9" cy="-24" r="4" fill="#5fa05a"/>`
};
const NAMES = { paddle:'Paddle', fern:'Fern', spoke:'Spoke', arrow:'Arrow', plate:'Plate', pinecone:'Pinecone', gnome:'Gnome' };
const FLAKES = ['paddle','fern','spoke','arrow','plate'];

/* Jimothy: round body, arched spine, long legs, triangle face, no tail, no neck */
const JIMOTHY = `<symbol id="jimothy" viewBox="0 0 200 170">
  <g stroke="#5d5a60" stroke-width="11" stroke-linecap="round" fill="none">
    <path d="M78 108L72 156M138 108L146 156"/>
  </g>
  <path d="M46 98C40 48 82 12 122 18C166 24 188 66 174 100C164 124 136 128 108 124C76 126 50 120 46 98Z" fill="#8b878c"/>
  <path d="M74 38Q112 8 156 38M88 40Q116 24 146 44" stroke="#6c686f" stroke-width="5" stroke-linecap="round" fill="none"/>
  <g stroke="#6c686f" stroke-width="12" stroke-linecap="round" fill="none">
    <path d="M62 108L50 156M156 105L166 156"/>
  </g>
  <g stroke="#26222a" stroke-width="9" stroke-linecap="round"><path d="M50 157h-9M72 157h-9M146 157h-9M166 157h-9"/></g>
  <path d="M22 58L18 32L42 50ZM90 58L94 32L70 50Z" fill="#5d5a60" stroke="#e9e4dc" stroke-width="4" stroke-linejoin="round"/>
  <path d="M10 56Q56 36 102 56Q84 94 56 118Q28 94 10 56Z" fill="#cfc9c2" stroke="#cfc9c2" stroke-width="4" stroke-linejoin="round"/>
  <path d="M15 62Q36 52 52 70Q46 86 29 84ZM97 62Q76 52 60 70Q66 86 83 84Z" fill="#2b2730"/>
  <circle cx="37" cy="70" r="5.5" fill="#fff"/><circle cx="75" cy="70" r="5.5" fill="#fff"/>
  <circle cx="38" cy="71" r="3.2" fill="#111"/><circle cx="74" cy="71" r="3.2" fill="#111"/>
  <path d="M56 52V74" stroke="#5d5a60" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="56" cy="108" rx="8" ry="6" fill="#18151b"/>
</symbol>`;
$('defs').innerHTML = JIMOTHY + Object.entries(ART).map(([k,v]) => `<symbol id="i-${k}" viewBox="-50 -50 100 100">${v}</symbol>`).join('');
const icon = k => `<svg viewBox="-56 -56 112 112" aria-hidden="true"><use href="#i-${k}" x="-50" y="-50" width="100" height="100"/></svg>`;

/* ---------- state ---------- */
let level = 1, shapes = [], items = [], tray = [], sorted = {}, lastPick = null;
let left = ROUND, cool = { spin:0, undo:0 }, playing = false, spinning = false, stamp = 0;
let best = 0;
try { best = Number(localStorage.getItem('jimothy-best')) || 0; } catch (e) {}

const shapeCount = n => n <= 3 ? 3 : n <= 6 ? 4 : 5;
const plural = n => n + (n === 1 ? ' level' : ' levels');
const say = t => $('say').textContent = t;
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* ---------- bag ---------- */
function scatter(){
  const live = items.filter(it => it.where === 'bag');
  const cols = Math.max(1, Math.round(Math.sqrt(live.length * ($('pile').clientWidth || 1) / ($('pile').clientHeight || 1))));
  const rows = Math.ceil(live.length / cols);
  const cells = shuffle([...Array(cols*rows).keys()]);
  const clamp = v => Math.min(1, Math.max(0, v));
  shuffle(live.slice()).forEach((it, i) => {
    const c = cells[i];
    it.x = clamp((c % cols + .5 + (Math.random()-.5)*1.7) / cols);
    it.y = clamp((Math.floor(c / cols) + .5 + (Math.random()-.5)*1.7) / rows);
    it.z = i;
  });
  place();
}
function place(){
  const w = $('pile').clientWidth, h = $('pile').clientHeight;
  const size = Math.round(Math.max(34, Math.min(50, Math.sqrt(w*h*1.6 / Math.max(1, items.length)))));
  /* inset keeps items clear of the bag's rounded corners */
  const pad = 9;
  for (const it of items) if (it.where === 'bag') {
    let px = pad + it.x*(w-size-pad*2), py = pad + it.y*(h-size-pad*2);
    const r = 40, cx = px+size/2, cy = py+size/2;
    const nx = Math.min(Math.max(cx, r), w-r), ny = Math.min(Math.max(cy, r), h-r);
    const d = Math.hypot(cx-nx, cy-ny), max = Math.max(0, r-size/2-2);
    if (d > max) { px = nx + (cx-nx)*max/d - size/2; py = ny + (cy-ny)*max/d - size/2; }
    Object.assign(it.el.style, { left:px+'px', top:py+'px', width:size+'px', height:size+'px', zIndex:it.z });
  }
}

/* ---------- rendering ---------- */
function renderTray(){
  $('tray').innerHTML = Array.from({length:SLOTS}, (_, i) => tray[i]
    ? `<div class="slot on" title="${NAMES[tray[i].type]}">${icon(tray[i].type)}</div>` : '<div class="slot"></div>').join('');
  $('tray').classList.toggle('full', tray.length >= SLOTS);
}
function renderBins(){
  $('bins').innerHTML = shapes.map(s => `<div class="bin${sorted[s]===TOTAL?' done':''}" id="bin-${s}"><div>${icon(s)}</div><span>${sorted[s]}/${TOTAL}</span><small>${NAMES[s]}</small></div>`).join('');
}
function renderClock(){
  const s = Math.ceil(left);
  $('time').textContent = Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
  $('time').classList.toggle('low', s <= 30);
  for (const k of ['spin','undo']) {
    const b = $(k), c = cool[k];
    b.classList.toggle('cool', c > 0);
    b.disabled = c > 0 || (k === 'undo' && !lastPick);
    b.querySelector('i').style.transform = `scaleX(${c / COOL[k]})`;
    b.querySelector('span').textContent = c > 0 ? Math.ceil(c) + 's' : (k === 'spin' ? 'Spin' : 'Undo');
  }
}

/* ---------- play ---------- */
function startLevel(){
  shapes = shuffle(FLAKES.slice()).slice(0, shapeCount(level));
  sorted = Object.fromEntries(shapes.map(s => [s, 0]));
  tray = []; lastPick = null; left = ROUND; cool = { spin:0, undo:0 }; spinning = false;
  const types = [];
  shapes.forEach(s => types.push(...Array(TOTAL).fill(s)));
  types.push(...Array(JUNK_EACH).fill('pinecone'), ...Array(JUNK_EACH).fill('gnome'));
  $('pile').innerHTML = ''; $('pile').classList.remove('spin');
  items = types.map(type => {
    const el = document.createElement('button');
    el.className = 'item'; el.innerHTML = icon(type); el.setAttribute('aria-label', NAMES[type]);
    el.dataset.type = type;
    const it = { type, el, where:'bag' };
    el.onclick = () => pick(it);
    $('pile').appendChild(el);
    return it;
  });
  /* tuck some snowflakes out of reach: only a spin releases them */
  const hidden = shuffle(items.filter(it => it.type in sorted)).slice(0, BATCH * spinsNeeded(level));
  hidden.forEach((it, i) => { it.where = 'tucked'; it.batch = Math.floor(i / BATCH); it.el.hidden = true; });
  $('level').textContent = level;
  $('best').textContent = plural(best);
  $('overlay').hidden = true;
  scatter(); renderTray(); renderBins(); renderClock(); renderTucked();
  say(`${shapes.length} snowflake shapes in this bag.`);
  playing = true; stamp = performance.now();
}

function pick(it){
  if (!playing || spinning || it.where !== 'bag') return;
  if (tray.length >= SLOTS) { SFX.full(); say('The line is full. Undo to free a spot.'); return; }
  it.where = 'tray'; it.el.hidden = true;
  let at = tray.length;
  for (let i = tray.length-1; i >= 0; i--) if (tray[i].type === it.type) { at = i+1; break; }
  tray.splice(at, 0, it);
  lastPick = it;
  const same = tray.filter(t => t.type === it.type);
  renderTray();
  if (same.length === 3) clearThree(it.type, same);
  else if (tray.length >= SLOTS) { SFX.full(); say('The line is full. Undo to free a spot.'); }
  else SFX.pick();
  renderClock();
}

function clearThree(type, same){
  const from = same.map(t => $('tray').children[tray.indexOf(t)].getBoundingClientRect());
  same.forEach(t => t.where = 'gone');
  tray = tray.filter(t => t.type !== type);
  lastPick = null;
  const isFlake = type in sorted;
  if (isFlake) { sorted[type] += 3; SFX.sorted(); } else SFX.junk();
  renderTray(); renderBins();
  const bin = isFlake ? $('bin-'+type) : null;
  if (bin) bin.classList.add('pop');
  const to = (bin || $('buddy').querySelector('svg')).getBoundingClientRect();
  from.forEach(r => {
    const g = document.createElement('div');
    g.className = 'ghost'; g.innerHTML = icon(type);
    Object.assign(g.style, { left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px' });
    document.body.appendChild(g);
    g.animate([{transform:'none',opacity:1},{transform:`translate(${to.left+to.width/2-r.left-r.width/2}px,${to.top+to.height/2-r.top-r.height/2}px) scale(.6)`,opacity:.2}],
      {duration:380,easing:'ease-in'});
    setTimeout(() => g.remove(), 380);
  });
  const b = $('buddy'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
  say(isFlake ? (sorted[type] === TOTAL ? `All the ${NAMES[type]} flakes are sorted!` : `3 ${NAMES[type]} flakes sorted.`)
              : `Jimothy tossed 3 ${NAMES[type].toLowerCase()}s.`);
  if (shapes.every(s => sorted[s] === TOTAL)) levelWon();
}

function spin(){
  if (!playing || spinning || cool.spin > 0) return;
  cool.spin = COOL.spin; spinning = true;
  const p = $('pile'); p.classList.remove('spin'); void p.offsetWidth; p.classList.add('spin');
  const forLevel = items;
  SFX.spin();
  const waiting = items.filter(it => it.where === 'tucked');
  const next = Math.min(...waiting.map(it => it.batch));
  const freed = waiting.filter(it => it.batch === next);
  setTimeout(() => {
    if (items !== forLevel) return;
    freed.forEach(it => { it.where = 'bag'; it.el.hidden = false; });
    scatter();
    const top = Math.max(0, ...items.map(i => i.z || 0));
    freed.forEach((it, i) => {
      it.z = top + i + 1; it.el.style.zIndex = it.z;
      it.el.classList.add('fresh');
      setTimeout(() => it.el.classList.remove('fresh'), 1500);
    });
    if (freed.length) { say(`${freed.length} snowflakes shook loose!`); renderTucked(); }
  }, 350);
  if (freed.length) SFX.shake();
  setTimeout(() => { if (items === forLevel) spinning = false; }, 700);
  renderClock();
}
function renderTucked(){
  const n = items.filter(it => it.where === 'tucked').length;
  $('tucked').textContent = n ? `${n} snowflakes are tucked in the folds. Spin to shake them out.` : '';
}
function undo(){
  if (!playing || cool.undo > 0 || !lastPick) return;
  const it = lastPick;
  tray.splice(tray.indexOf(it), 1);
  it.where = 'bag'; it.el.hidden = false;
  it.z = Math.max(...items.map(i => i.z || 0)) + 1;
  lastPick = null; cool.undo = COOL.undo;
  SFX.undo();
  place(); renderTray(); renderClock();
  say(`${NAMES[it.type]} went back on top of the bag.`);
}

/* ---------- endings ---------- */
function show(title, text, record, button, action){
  $('title').textContent = title; $('text').textContent = text; $('record').textContent = record;
  $('go').textContent = button; $('go').onclick = action; $('overlay').hidden = false;
}
function saveBest(n){
  if (n <= best) return false;
  best = n; $('best').textContent = plural(best);
  try { localStorage.setItem('jimothy-best', best); } catch (e) {}
  return true;
}
function levelWon(){
  playing = false;
  SFX.win();
  saveBest(level);
  const next = shapeCount(level+1);
  show(`Level ${level} sorted!`,
    next > shapeCount(level) ? `Next bag has ${next} snowflake shapes.` : 'Jimothy is already dragging over another bag.',
    `Best: ${plural(best)}`, 'Next level', () => { level++; startLevel(); });
}
function gameOver(){
  playing = false;
  SFX.lose();
  const done = level - 1;
  show("Time's up", `You cleared ${plural(done)} this run. Jimothy has wandered off down the alley.`,
    `Best: ${plural(best)}`, 'Play again', () => { level = 1; startLevel(); });
}

setInterval(() => {
  const now = performance.now(), dt = (now - stamp)/1000; stamp = now;
  if (!playing || document.hidden) return;
  const before = Math.ceil(left);
  left = Math.max(0, left - dt);
  if (left > 0 && left <= 10 && Math.ceil(left) < before) SFX.tick();
  for (const k in cool) cool[k] = Math.max(0, cool[k] - dt);
  renderClock();
  if (left === 0) gameOver();
}, 100);
/* time spent away from the page does not count */
document.addEventListener('visibilitychange', () => { stamp = performance.now(); });

$('spin').onclick = spin;
$('undo').onclick = undo;
$('go').onclick = () => { level = 1; startLevel(); };
document.addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.key === 's' || e.key === 'S') spin();
  if (e.key === 'u' || e.key === 'U') undo();
  if (e.key === 'm' || e.key === 'M') toggleSound();
});
function renderSound(){
  $('sound').textContent = muted ? 'Sound off' : 'Sound on';
  $('sound').setAttribute('aria-pressed', !muted);
}
function toggleSound(){
  muted = !muted;
  try { localStorage.setItem('jimothy-muted', muted ? '1' : '0'); } catch (e) {}
  wake(); renderSound(); SFX.pick();
}
$('sound').onclick = toggleSound;
renderSound();
/* browsers only allow sound after a tap or key press */
document.addEventListener('pointerdown', wake);
document.addEventListener('keydown', wake);
document.addEventListener('click', wake, true);
new ResizeObserver(() => place()).observe($('pile'));

shapes = FLAKES.slice(0,3); sorted = { paddle:0, fern:0, spoke:0 };
$('best').textContent = plural(best);
$('record').textContent = best ? `Best: ${plural(best)}` : '';
renderTray(); renderBins(); renderClock();
