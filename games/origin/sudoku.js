/*! © 2026 Jimothytracker.org. All rights reserved
 * Sudoku, game code, artwork and design are protected by copyright.
 * Copying, reproducing, redistributing or hosting this code elsewhere without
 * written permission from Jimothytracker.org is prohibited. */
(function(){var h=String(location.hostname).toLowerCase();if(h!=='jimothytracker.org'&&!h.endsWith('.jimothytracker.org')){location.replace('https://jimothytracker.org/');throw new Error('x')}})();
/* Sudoku game logic and UI. Used by games/sudoku.html. */
(function () {
'use strict';

/*LOGIC-START*/
const POP = new Uint8Array(512);
for (let i = 1; i < 512; i++) POP[i] = POP[i >> 1] + (i & 1);
const boxOf = i => ((i / 27) | 0) * 3 + (((i % 9) / 3) | 0);
const peersOf = [];
for (let i = 0; i < 81; i++) {
  const r = (i / 9) | 0, c = i % 9, b = boxOf(i), list = [];
  for (let j = 0; j < 81; j++) {
    if (j !== i && (((j / 9) | 0) === r || j % 9 === c || boxOf(j) === b)) list.push(j);
  }
  peersOf.push(list);
}
const DIFF = {
  easy:   { label: 'Easy',   clues: 40 },
  medium: { label: 'Medium', clues: 34 },
  hard:   { label: 'Hard',   clues: 30 },
  expert: { label: 'Expert', clues: 26 }
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function solve(grid, limit, randomize) {
  const g = grid.slice();
  const R = new Array(9).fill(0), C = new Array(9).fill(0), B = new Array(9).fill(0);
  for (let i = 0; i < 81; i++) {
    if (g[i]) {
      const bit = 1 << (g[i] - 1);
      R[(i / 9) | 0] |= bit; C[i % 9] |= bit; B[boxOf(i)] |= bit;
    }
  }
  let count = 0, first = null;
  function rec() {
    let best = -1, bm = 0, bn = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const m = ~(R[(i / 9) | 0] | C[i % 9] | B[boxOf(i)]) & 511;
      const n = POP[m];
      if (n < bn) { bn = n; best = i; bm = m; if (n <= 1) break; }
    }
    if (best < 0) { count++; if (!first) first = g.slice(); return count >= limit; }
    if (bn === 0) return false;
    const r = (best / 9) | 0, c = best % 9, b = boxOf(best);
    const digits = [];
    for (let d = 0; d < 9; d++) if (bm & (1 << d)) digits.push(d);
    if (randomize) shuffle(digits);
    for (const d of digits) {
      const bit = 1 << d;
      g[best] = d + 1; R[r] |= bit; C[c] |= bit; B[b] |= bit;
      if (rec()) return true;
      g[best] = 0; R[r] &= ~bit; C[c] &= ~bit; B[b] &= ~bit;
    }
    return false;
  }
  rec();
  return { count: count, first: first };
}
function generate(diff) {
  const full = solve(new Array(81).fill(0), 1, true).first;
  const puzzle = full.slice();
  const order = shuffle(Array.from({ length: 81 }, (_, i) => i));
  const target = DIFF[diff].clues;
  let clues = 81;
  for (const idx of order) {
    if (clues <= target) break;
    const keep = puzzle[idx];
    puzzle[idx] = 0;
    if (solve(puzzle, 2, false).count !== 1) puzzle[idx] = keep; else clues--;
  }
  return { puzzle: puzzle, solution: full };
}
/*LOGIC-END*/

const $ = s => document.querySelector(s);
const boardEl = $('#board'), veilEl = $('#veil'), padEl = $('#pad'), segEl = $('#seg');
const statusEl = $('#status'), winEl = $('#win'), winText = $('#winText'), bestsEl = $('#bests');
const timeEl = $('#time'), leftEl = $('#left'), hintsEl = $('#hints');
const newBtn = $('#newBtn'), pauseBtn = $('#pauseBtn'), notesBtn = $('#notesBtn');
const eraseBtn = $('#eraseBtn'), undoBtn = $('#undoBtn'), hintBtn = $('#hintBtn'), checkBtn = $('#checkBtn');

const SAVE_KEY = 'sudoku.save.v1', BEST_KEY = 'sudoku.best.v1';
let S = null, pick = 'medium';

/* ---------- build the board, pad and difficulty control ---------- */
const cells = [];
for (let i = 0; i < 81; i++) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'cell';
  b.dataset.i = i;
  b.setAttribute('role', 'gridcell');
  const r = (i / 9) | 0, c = i % 9;
  if (c % 3 === 2 && c < 8) b.classList.add('cr');
  if (c === 8) b.classList.add('nr');
  if (r % 3 === 2 && r < 8) b.classList.add('cb');
  if (r === 8) b.classList.add('nb');
  boardEl.insertBefore(b, veilEl);
  cells.push(b);
}
const padBtns = [];
for (let d = 1; d <= 9; d++) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.d = d;
  b.setAttribute('aria-label', 'Digit ' + d);
  b.innerHTML = '<span>' + d + '</span><span class="left"></span>';
  padEl.appendChild(b);
  padBtns.push(b);
}
const segBtns = {};
Object.keys(DIFF).forEach(k => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = DIFF[k].label;
  b.dataset.k = k;
  b.setAttribute('aria-pressed', 'false');
  segEl.appendChild(b);
  segBtns[k] = b;
});

/* ---------- helpers ---------- */
function fmt(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  const p = n => String(n).padStart(2, '0');
  return (h ? h + ':' : '') + p(m) + ':' + p(x);
}
function freshState(diff, puzzle, solution) {
  return {
    diff: diff, given: puzzle.map(v => v !== 0), sol: solution, val: puzzle.slice(),
    notes: new Array(81).fill(0), hinted: new Set(), sel: -1, noteMode: false,
    hist: [], hints: 0, elapsed: 0, done: false, paused: false, wrong: new Set()
  };
}
const locked = i => S.given[i] || S.hinted.has(i);
function conflicts() {
  const bad = new Set();
  for (let i = 0; i < 81; i++) {
    const v = S.val[i];
    if (!v || S.given[i]) continue;
    for (const p of peersOf[i]) if (S.val[p] === v) { bad.add(i); break; }
  }
  return bad;
}
function getBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; } }
function setBest(o) { try { localStorage.setItem(BEST_KEY, JSON.stringify(o)); } catch (e) {} }
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      d: S.diff, g: S.given, s: S.sol, v: S.val, n: S.notes,
      h: Array.from(S.hinted), e: S.elapsed, k: S.hints, x: S.done
    }));
  } catch (e) {}
}
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (o && DIFF[o.d] && !o.x && [o.g, o.s, o.v, o.n].every(a => Array.isArray(a) && a.length === 81)) return o;
  } catch (e) {}
  return null;
}

/* ---------- rendering ---------- */
function setPick(k) {
  pick = k;
  Object.keys(segBtns).forEach(x => segBtns[x].setAttribute('aria-pressed', x === k ? 'true' : 'false'));
}
function renderBests() {
  const best = getBest();
  bestsEl.innerHTML = '';
  Object.keys(DIFF).forEach(k => {
    const row = document.createElement('div');
    row.innerHTML = '<dt>' + DIFF[k].label + '</dt><dd>' + (best[k] != null ? fmt(best[k]) : '—') + '</dd>';
    bestsEl.appendChild(row);
  });
}
function render() {
  const sel = S.sel, sv = sel >= 0 ? S.val[sel] : 0;
  const bad = conflicts();
  const peerSet = sel >= 0 ? new Set(peersOf[sel]) : null;
  const counts = new Array(10).fill(0);
  let empty = 0;
  for (let i = 0; i < 81; i++) {
    const el = cells[i], v = S.val[i];
    if (v) counts[v]++; else empty++;
    el.classList.toggle('sel', i === sel);
    el.classList.toggle('peer', !!peerSet && peerSet.has(i));
    el.classList.toggle('same', sv > 0 && v === sv && i !== sel);
    el.classList.toggle('given', S.given[i]);
    el.classList.toggle('hinted', S.hinted.has(i));
    el.classList.toggle('bad', bad.has(i) || S.wrong.has(i));
    if (v) {
      el.textContent = v;
    } else if (S.notes[i]) {
      let h = '<span class="notes" aria-hidden="true">';
      for (let d = 1; d <= 9; d++) h += '<span>' + (((S.notes[i] >> (d - 1)) & 1) ? d : '') + '</span>';
      el.innerHTML = h + '</span>';
    } else {
      el.textContent = '';
    }
    el.setAttribute('aria-label', 'Row ' + (((i / 9) | 0) + 1) + ', column ' + (i % 9 + 1) + ', ' + (v ? 'value ' + v : S.notes[i] ? 'pencil notes' : 'empty'));
  }
  padBtns.forEach((b, k) => {
    const d = k + 1, rem = 9 - counts[d];
    b.querySelector('.left').textContent = rem > 0 ? rem : '';
    b.disabled = rem <= 0 || S.done;
  });
  leftEl.textContent = empty + ' left';
  hintsEl.textContent = S.hints + (S.hints === 1 ? ' hint' : ' hints');
  timeEl.textContent = fmt(S.elapsed);
  notesBtn.setAttribute('aria-pressed', S.noteMode ? 'true' : 'false');
  undoBtn.disabled = !S.hist.length || S.done;
  eraseBtn.disabled = hintBtn.disabled = checkBtn.disabled = notesBtn.disabled = pauseBtn.disabled = S.done;
  pauseBtn.textContent = S.paused ? 'Resume' : 'Pause';
  veilEl.hidden = !S.paused;
  boardEl.classList.toggle('done', S.done);
}

/* ---------- moves ---------- */
function pushHist() {
  S.hist.push({ v: S.val.slice(), n: S.notes.slice(), h: Array.from(S.hinted) });
  if (S.hist.length > 300) S.hist.shift();
}
function afterChange(msg) {
  statusEl.textContent = msg || '';
  if (!S.done && S.val.every((v, i) => v === S.sol[i])) finish();
  render();
  save();
}
function place(d) {
  if (S.done || S.paused || S.sel < 0 || locked(S.sel)) return;
  const i = S.sel;
  if (S.noteMode) {
    if (S.val[i]) return;
    pushHist();
    S.notes[i] ^= 1 << (d - 1);
  } else if (S.val[i] === d) {
    pushHist();
    S.val[i] = 0;
  } else {
    pushHist();
    S.val[i] = d;
    S.notes[i] = 0;
    for (const p of peersOf[i]) S.notes[p] &= ~(1 << (d - 1));
  }
  S.wrong.clear();
  afterChange();
}
function erase() {
  if (S.done || S.paused || S.sel < 0 || locked(S.sel)) return;
  const i = S.sel;
  if (!S.val[i] && !S.notes[i]) return;
  pushHist();
  S.val[i] = 0; S.notes[i] = 0;
  S.wrong.clear();
  afterChange();
}
function undo() {
  if (S.done || S.paused) return;
  const s = S.hist.pop();
  if (!s) return;
  S.val = s.v; S.notes = s.n; S.hinted = new Set(s.h);
  S.wrong.clear();
  afterChange();
}
function hint() {
  if (S.done || S.paused) return;
  const need = j => !locked(j) && S.val[j] !== S.sol[j];
  let i = S.sel;
  if (i < 0 || !need(i)) {
    const c = [];
    for (let j = 0; j < 81; j++) if (need(j)) c.push(j);
    if (!c.length) return;
    i = c[Math.floor(Math.random() * c.length)];
  }
  pushHist();
  const d = S.sol[i];
  S.val[i] = d; S.notes[i] = 0;
  for (const p of peersOf[i]) S.notes[p] &= ~(1 << (d - 1));
  S.hinted.add(i); S.hints++; S.sel = i; S.wrong.clear();
  afterChange('Hint placed in row ' + (((i / 9) | 0) + 1) + ', column ' + (i % 9 + 1) + '.');
}
function check() {
  if (S.done || S.paused) return;
  S.wrong = new Set();
  let filled = 0;
  for (let i = 0; i < 81; i++) {
    if (S.val[i] && !S.given[i]) { filled++; if (S.val[i] !== S.sol[i]) S.wrong.add(i); }
  }
  const n = S.wrong.size;
  statusEl.textContent = !filled ? 'Nothing to check yet.'
    : n === 0 ? 'Everything you have placed matches the solution.'
    : n + (n === 1 ? ' cell does' : ' cells do') + ' not match the solution. They are marked in red.';
  render();
}
function finish() {
  S.done = true;
  S.sel = -1;
  let msg = 'Finished in ' + fmt(S.elapsed) + ' on ' + DIFF[S.diff].label + ' with ' + S.hints + (S.hints === 1 ? ' hint.' : ' hints.');
  if (S.hints === 0) {
    const best = getBest();
    if (best[S.diff] == null || S.elapsed < best[S.diff]) {
      best[S.diff] = S.elapsed; setBest(best);
      msg += ' New best time.';
    }
  }
  winText.textContent = msg;
  winEl.hidden = false;
  statusEl.textContent = '';
  renderBests();
}
function togglePause() {
  if (S.done) return;
  S.paused = !S.paused;
  render();
}
function select(i) {
  if (S.paused) return;
  S.sel = Math.max(0, Math.min(80, i));
  render();
}

/* ---------- new game ---------- */
function newGameNow(diff) {
  const g = generate(diff);
  S = freshState(diff, g.puzzle, g.solution);
  setPick(diff);
  winEl.hidden = true;
  statusEl.textContent = '';
  render();
  save();
}
function startGame(diff) {
  newBtn.disabled = true;
  statusEl.textContent = 'Generating a ' + DIFF[diff].label.toLowerCase() + ' puzzle…';
  setTimeout(() => { newGameNow(diff); newBtn.disabled = false; }, 30);
}

/* ---------- events ---------- */
boardEl.addEventListener('click', e => {
  const c = e.target.closest('.cell');
  if (c) select(+c.dataset.i);
});
padEl.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) place(+b.dataset.d);
});
segEl.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) setPick(b.dataset.k);
});
newBtn.addEventListener('click', () => startGame(pick));
$('#againBtn').addEventListener('click', () => startGame(pick));
pauseBtn.addEventListener('click', togglePause);
$('#resumeBtn').addEventListener('click', togglePause);
notesBtn.addEventListener('click', () => { S.noteMode = !S.noteMode; render(); });
eraseBtn.addEventListener('click', erase);
undoBtn.addEventListener('click', undo);
hintBtn.addEventListener('click', hint);
checkBtn.addEventListener('click', check);

document.addEventListener('keydown', e => {
  if (!S || e.metaKey || e.altKey) return;
  const k = e.key;
  if (e.ctrlKey) {
    if (k === 'z' || k === 'Z') { e.preventDefault(); undo(); }
    return;
  }
  if (k >= '1' && k <= '9') { e.preventDefault(); place(+k); return; }
  if (k === 'Backspace' || k === 'Delete' || k === '0') { e.preventDefault(); erase(); return; }
  if (k === 'n' || k === 'N') { if (!S.done) { S.noteMode = !S.noteMode; render(); } return; }
  if (k === 'h' || k === 'H') { hint(); return; }
  const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 };
  if (k in moves) {
    e.preventDefault();
    if (S.done || S.paused) return;
    let i = S.sel < 0 ? 40 : S.sel;
    if (S.sel >= 0) {
      const r = (i / 9) | 0, c = i % 9;
      if (k === 'ArrowLeft' && c > 0) i -= 1;
      else if (k === 'ArrowRight' && c < 8) i += 1;
      else if (k === 'ArrowUp' && r > 0) i -= 9;
      else if (k === 'ArrowDown' && r < 8) i += 9;
    }
    select(i);
    cells[S.sel].focus({ preventScroll: true });
  }
});

setInterval(() => {
  if (!S || S.done || S.paused || document.hidden) return;
  S.elapsed++;
  timeEl.textContent = fmt(S.elapsed);
  if (S.elapsed % 5 === 0) save();
}, 1000);

/* ---------- start ---------- */
renderBests();
const saved = load();
if (saved) {
  S = freshState(saved.d, saved.v, saved.s);
  S.given = saved.g;
  S.notes = saved.n;
  S.hinted = new Set(saved.h || []);
  S.elapsed = saved.e || 0;
  S.hints = saved.k || 0;
  setPick(saved.d);
  render();
} else {
  newGameNow('medium');
}
})();
