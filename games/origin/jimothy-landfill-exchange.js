/*! © 2026 Jimothytracker.org. All rights reserved. */
(function(){try{var h=location.hostname;if(h!=='jimothytracker.org'&&h.slice(-19)!=='.jimothytracker.org'){location.href='https://jimothytracker.org/';}}catch(e){}})();
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var FRY = '\uD83C\uDF5F';
var TOTAL_DAYS = 252;
var TICKS_PER_DAY = 6;
var TOLL = 0.0025; // "Toll Troll" transaction fee
var SAVE_KEY = 'jimothy-landfill-exchange-save';
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var SECS = [
// stocks
{ tk: 'PZSF', name: 'PizzaSoft', type: 'stock', sec: 'Technology', base: 84, vol: .034, drift: .00028, blurb: 'Fleet software for pizza trucks. Most support tickets are about pepperoni placement.' },
{ tk: 'BADA', name: 'BadApple', type: 'stock', sec: 'Technology', base: 162, vol: .03, drift: .00018, blurb: 'Phones that mysteriously stop working the day the return window closes.' },
{ tk: 'SHRM', name: 'Shroomco', type: 'stock', sec: 'Biotech', base: 41, vol: .06, drift: .0003, blurb: 'Grows mysterious mushrooms behind the compost bins. Nobody asks questions.' },
{ tk: 'TRSH', name: 'TrashPanda Industries', type: 'stock', sec: 'Industrials', base: 118, vol: .024, drift: .00022, blurb: 'The original. A diversified holding in bins, cans, and loose lids.' },
{ tk: 'FISH', name: 'Fishheads Ltd', type: 'stock', sec: 'Consumer', base: 23, vol: .04, drift: .0001, blurb: 'Seafood byproducts. Smells like opportunity, and also low tide.' },
{ tk: 'GARB', name: 'Garbage Disposal Corp', type: 'stock', sec: 'Industrials', base: 56, vol: .027, drift: .00015, blurb: 'Grinds up problems. And also food scraps, technically.' },
{ tk: 'ACRN', name: 'Acorn Capital', type: 'stock', sec: 'Financials', base: 95, vol: .022, drift: .0002, blurb: 'A squirrel-run investment house. Buries assets for later, forgets where.' },
{ tk: 'CMPST', name: 'Compost Technologies', type: 'stock', sec: 'Materials', base: 31, vol: .029, drift: .00026, blurb: 'Turns yesterday\u2019s banana peels into tomorrow\u2019s fertilizer.' },
{ tk: 'NYTE', name: 'Night Vision Optics', type: 'stock', sec: 'Technology', base: 142, vol: .033, drift: .0002, blurb: 'Goggles so raccoons can see in the dark even better than they already can.' },
{ tk: 'LOCK', name: 'Ballard Locks Shipping', type: 'stock', sec: 'Industrials', base: 74, vol: .02, drift: .00014, blurb: 'Moves boats up, then down. A surprisingly stable business model.' },
{ tk: 'CHIT', name: 'Chittenden Charcuterie', type: 'stock', sec: 'Consumer', base: 48, vol: .025, drift: .0001, blurb: 'An artisanal scraps board. Pairs nicely with old crackers.' },
{ tk: 'GGAR', name: 'Golden Gardens Resort', type: 'stock', sec: 'Real Estate', base: 206, vol: .021, drift: .00019, blurb: 'Beachfront property. The HOA bans bonfires after 10pm (widely ignored).' },
{ tk: 'TROL', name: 'Fremont Troll Tourism', type: 'stock', sec: 'Consumer', base: 19, vol: .05, drift: .00008, blurb: 'Selfie-stick rentals under the bridge. The troll takes a cut.' },
{ tk: 'DPRK', name: 'Discovery Park Rangers Co', type: 'stock', sec: 'Services', base: 63, vol: .018, drift: .00012, blurb: 'Professional makers of "Please Do Not Feed The Raccoons" signs.' },
{ tk: 'PNUT', name: 'Phinney Ridge Peanuts', type: 'stock', sec: 'Consumer', base: 27, vol: .028, drift: .00017, blurb: 'Peanut futures. Literally \u2014 they bury them for later.' },
{ tk: 'CRAB', name: 'Carkeek Crabs', type: 'stock', sec: 'Consumer', base: 34, vol: .036, drift: .0001, blurb: 'A crabby mascot. Even crabbier shareholder meetings.' },
{ tk: 'MAGN', name: 'Magnolia Magnolias', type: 'stock', sec: 'Real Estate', base: 188, vol: .019, drift: .00021, blurb: 'Luxury tree-hollow housing. Great view, famously terrible wifi.' },
{ tk: 'SNAK', name: 'Midnight Snack Inc', type: 'stock', sec: 'Consumer', base: 52, vol: .032, drift: .00024, blurb: '24-hour vending-machine raids, incorporated.' },
{ tk: 'HOLW', name: 'Hollow Tree Realty', type: 'stock', sec: 'Real Estate', base: 71, vol: .02, drift: .00013, blurb: 'Cozy den listings. No two trees alike, all of them drafty.' },
{ tk: 'SHNY', name: 'Shiny Objects Inc', type: 'stock', sec: 'Materials', base: 15, vol: .07, drift: .00022, blurb: 'Bottle caps, buttons, and one wedding ring (allegedly, still under investigation).' },
// ETFs
{ tk: 'DMPG', name: 'Dumpstergard', type: 'etf', sec: 'Broad Market', base: 102, vol: .013, drift: .00017, blurb: 'A basket of every bin behind every restaurant in town. Diversified by smell.' },
{ tk: 'BLRD', name: 'Ballard-Daisy', type: 'etf', sec: 'Blue Chip', base: 134, vol: .011, drift: .00016, blurb: 'Blue-chip fish markets and flower stands, Scandinavian themed.' },
{ tk: 'FREE', name: 'Fremont Freegan Fund', type: 'etf', sec: 'Value', base: 44, vol: .016, drift: .0001, blurb: 'Tracks the free stuff left on porches across the neighborhood.' },
{ tk: 'GLGG', name: 'Greenlake Garbage Growth', type: 'etf', sec: 'Growth', base: 88, vol: .017, drift: .00022, blurb: 'Growth picks found during a lap around the lake loop.' },
{ tk: 'NWNI', name: 'NW Nocturnal Index', type: 'etf', sec: 'After Hours', base: 61, vol: .018, drift: .00015, blurb: 'Tracks everything that only trades after the streetlights come on.' },
{ tk: 'WLWW', name: 'Wallingford Waste Watch', type: 'etf', sec: 'Defensive', base: 76, vol: .009, drift: .0001, blurb: 'Defensive, boring, surprisingly stable. The broccoli of the exchange.' },
// mutual funds
{ tk: 'RRT', name: 'Raccoon Retirement Trust', type: 'fund', sec: 'Balanced', base: 54, vol: .006, drift: .00011, blurb: 'Slow and steady, for raccoons planning to retire by age three.' },
{ tk: 'NFF', name: 'Nightly Forage Fund', type: 'fund', sec: 'Active', base: 67, vol: .012, drift: .00014, blurb: 'Actively managed. Most decisions are made around 2am.' },
{ tk: 'TPTD', name: 'Trash Panda Target 2050', type: 'fund', sec: 'Target Date', base: 48, vol: .007, drift: .00012, blurb: 'Glides toward conservative holdings as your fur goes gray.' },
{ tk: 'CCF', name: 'Compost Conservative Fund', type: 'fund', sec: 'Conservative', base: 39, vol: .005, drift: .00009, blurb: 'Low volatility, high fiber.' }
];
var NEWS_TPL = [
['{t} spotted dragging an entire pizza box into headquarters. Analysts call it a "strong signal."', .06, .14],
['Rival colony raids {t}\u2019s warehouse. Shares tumble on inventory concerns.', -.05, -.16],
['{t} announces new partnership with the Tuesday compost truck. Investors cautiously optimistic.', .03, .09],
['Sprinklers turn on early, soaking {t}\u2019s entire operation. Shareholders are furious and also a little wet.', -.04, -.12],
['{t} discovers an unopened bag of chips. Market reacts enthusiastically.', .05, .13],
['Local dog chases {t}\u2019s delivery team off a loading dock. Shipment delayed.', -.03, -.1],
['{t} upgraded by Landfill & Poor\u2019s to "Surprisingly Not Rotten."', .04, .1],
['A raccoon rival undercuts {t} on bottle-cap pricing. Shares slip.', -.03, -.08],
['{t} reports record foot traffic after 11pm. Night shift takes full credit.', .03, .08],
['Garbage truck arrives a day early, catching {t} completely off guard.', -.07, -.17],
['{t} wins neighborhood taste test, beating three other bins in a blind trial.', .06, .15],
['Raccoon union demands shorter hours at {t}. Negotiations ongoing.', -.02, -.06],
['{t} unveils new lid technology. Analysts say it is "mostly the same lid."', .01, .04],
['Heavy rain floods {t}\u2019s lower levels. Cleanup costs weigh on the stock.', -.05, -.13],
['{t} announces a surprise dividend of leftover tater tots.', .04, .11],
['Seagulls stage a hostile takeover attempt at {t}. Security called in.', -.04, -.11],
['{t} featured in viral video, gets most-watched landfill clip of the month.', .07, .18],
['Quiet day at {t}. Absolutely nothing of interest happened, somehow reassuring investors.', .005, .02],
['{t} recalls last week\u2019s "fresh" inventory after, well, you know.', -.06, -.15],
['Opossum analysts initiate coverage of {t} with a "Play Dead and Hold" rating.', -.01, .03]
];
var MARKET_NEWS = [
['Central Landfill opens new wing, broader market rallies on the extra square footage.', .01, .04, null],
['Unexpected heat wave speeds up decomposition across the board, boosting output broadly.', .008, .03, null],
['Garbage strike rumors rattle the whole exchange. Everything dips a little.', -.01, -.04, null],
['Full moon tonight. Nocturnal sector surges on "vibes," say analysts, who admit that is not real analysis.', .01, .035, 'etf:NWNI'],
['City announces new recycling rules. Reactions across the landfill are mixed.', -.005, .015, null]
];
var S = {
day: 0, cash: 1000000, hold: {}, avgCost: {}, hist: {}, intraday: {},
news: [], unreadNews: 0, playing: false, speed: 1, selected: null, type: 'stock',
wild: [], over: false, lastClose: {}, startNetWorth: 1000000
};
var WILD_NAMES = [
['Debra the Opossum', 'Plays dead during dips. It usually works out.'],
['Gary the Crow', 'Trades on shiny things alone.'],
['Big Steve', 'A possum with a bold, occasionally terrible thesis.'],
['Nibbles', 'A squirrel. Buries most gains, forgets the PIN.'],
['The Seagull Syndicate', 'A loud, aggressive trading collective of three gulls.']
];
function rnd() { return Math.random(); }
function gauss() { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function fmt(n, d) {
var neg = n < 0; n = Math.abs(n);
var s = n.toLocaleString(undefined, { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d });
return (neg ? '-' : '') + s;
}
function money(n) { return FRY + fmt(Math.round(n), 0); }
function bySec(tk) { for (var i = 0; i < SECS.length; i++) if (SECS[i].tk === tk) return SECS[i]; return null; }
function price(tk) { return S.hist[tk][S.hist[tk].length - 1]; }
function dayChangePct(tk) {
var h = S.hist[tk], close = h.length > 1 ? h[h.length - 2] : h[0];
return (price(tk) / close - 1) * 100;
}
var ac = null;
function audio() { if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) { try { ac = new C(); } catch (e) {} } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, d, type, vol, delay) {
if (!audio()) return;
var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
g.gain.setValueAtTime(vol || .07, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02);
}
var sfx = {
tick: function () { tone(1100, .03, 'square', .015); },
buy: function () { tone(520, .09, 'triangle', .07); tone(780, .09, 'triangle', .06, .06); },
sell: function () { tone(420, .1, 'triangle', .07); tone(300, .12, 'triangle', .06, .07); },
news: function (good) { if (good) { tone(700, .12, 'sine', .07); tone(900, .14, 'sine', .06, .08); } else { tone(260, .2, 'sawtooth', .06); } },
chime: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .22, 'triangle', .08, i * .1); }); }
};
SECS.forEach(function (sec) { S.hist[sec.tk] = [sec.base]; S.intraday[sec.tk] = [sec.base]; S.lastClose[sec.tk] = sec.base; });
WILD_NAMES.forEach(function (w) { S.wild.push({ name: w[0], blurb: w[1], nw: 1000000, hue: Math.floor(rnd() * 360) }); });
function save() {
try {
localStorage.setItem(SAVE_KEY, JSON.stringify({ day: S.day, cash: S.cash, hold: S.hold, avgCost: S.avgCost, lastClose: S.lastClose, hist: trimHist(), news: S.news.slice(0, 40), wild: S.wild, over: S.over }));
} catch (e) {}
}
function trimHist() { var o = {}; SECS.forEach(function (s) { o[s.tk] = S.hist[s.tk].slice(-120); }); return o; }
function load() {
try {
var raw = localStorage.getItem(SAVE_KEY); if (!raw) return false;
var d = JSON.parse(raw);
S.day = d.day || 0; S.cash = d.cash != null ? d.cash : 1000000; S.hold = d.hold || {}; S.avgCost = d.avgCost || {};
S.lastClose = d.lastClose || S.lastClose; S.news = d.news || []; S.wild = d.wild || S.wild; S.over = !!d.over;
if (d.hist) SECS.forEach(function (s) { if (d.hist[s.tk] && d.hist[s.tk].length) { S.hist[s.tk] = d.hist[s.tk]; S.intraday[s.tk] = [price(s.tk)]; } });
return true;
} catch (e) { return false; }
}
function resetGame() {
try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
S.day = 0; S.cash = 1000000; S.hold = {}; S.avgCost = {}; S.news = []; S.over = false; S.playing = false;
SECS.forEach(function (sec) { S.hist[sec.tk] = [sec.base]; S.intraday[sec.tk] = [sec.base]; S.lastClose[sec.tk] = sec.base; });
S.wild = []; WILD_NAMES.forEach(function (w) { S.wild.push({ name: w[0], blurb: w[1], nw: 1000000, hue: Math.floor(rnd() * 360) }); });
renderAll(); setQuip('\uD83E\uDD9D Jimothy: Fresh start! The bins are full again.');
}
function portfolioValue() {
var v = 0; for (var tk in S.hold) if (S.hold[tk] > 0) v += S.hold[tk] * price(tk); return v;
}
function netWorth() { return S.cash + portfolioValue(); }
function netWorthAt(day) { return null; } // not tracked historically to keep this light
function introDayFactor() { return .35 + .9 * clamp((S.day % 40) / 40, 0, 1); } // mild regime drift so it doesn't feel purely random
function tickPrices() {
SECS.forEach(function (sec) {
var p = price(sec.tk), dt = 1 / TICKS_PER_DAY;
var shock = (sec.drift - .5 * sec.vol * sec.vol) * dt + sec.vol * Math.sqrt(dt) * gauss();
var np = clamp(p * Math.exp(shock), sec.base * .1, sec.base * 12);
S.hist[sec.tk].push(np);
if (S.hist[sec.tk].length > 4000) S.hist[sec.tk].shift();
});
}
function applyNewsShock(tk, lo, hi) {
var p = price(tk), f = 1 + (lo + rnd() * (hi - lo));
var np = clamp(p * f, 1, 99999);
S.hist[tk][S.hist[tk].length - 1] = np;
}
function closeDay() {
S.day++;
SECS.forEach(function (sec) { S.lastClose[sec.tk] = price(sec.tk); });
// news: 55% chance of a company headline, 20% chance of a market-wide one (can both happen)
var fired = [];
if (rnd() < .55) {
var chosen = SECS[Math.floor(rnd() * SECS.length)], tpl = NEWS_TPL[Math.floor(rnd() * NEWS_TPL.length)];
applyNewsShock(chosen.tk, tpl[1], tpl[2]);
var hd = tpl[0].replace('{t}', chosen.name);
fired.push({ day: S.day, hd: hd, tk: chosen.tk, good: (tpl[1] + tpl[2]) > 0 });
}
if (rnd() < .2) {
var m = MARKET_NEWS[Math.floor(rnd() * MARKET_NEWS.length)];
if (m[3]) { var parts = m[3].split(':'); applyNewsShock(parts[1], m[1], m[2]); }
else SECS.forEach(function (sec) { applyNewsShock(sec.tk, m[1] * .6, m[2] * .6); });
fired.push({ day: S.day, hd: m[0], tk: null, good: (m[1] + m[2]) > 0 });
}
fired.forEach(function (f) { S.news.unshift(f); S.unreadNews++; });
if (S.news.length > 200) S.news.length = 200;
// wildlife: correlated-ish random walk off the market's average move
var avg = 0; SECS.forEach(function (s) { avg += (price(s.tk) / S.hist[s.tk][Math.max(0, S.hist[s.tk].length - 1 - TICKS_PER_DAY)] - 1); }); avg /= SECS.length;
S.wild.forEach(function (w) { w.nw *= 1 + avg * (.4 + rnd() * .8) + (rnd() - .5) * .03; w.nw = Math.max(1000, w.nw); });
if (fired.length) {
var good = fired.some(function (f) { return f.good; });
sfx.news(good);
setQuip((good ? '\uD83D\uDCC8 ' : '\uD83D\uDCC9 ') + 'Jimothy: ' + fired[0].hd);
if ($('pauseNews').checked && S.playing) { pausePlay(); }
} else {
setQuip(pick(DAY_QUIPS));
}
if (S.day >= TOTAL_DAYS && !S.over) { S.over = true; pausePlay(); showEndgame(); }
save();
}
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
var DAY_QUIPS = [
'\uD83E\uDD9D Jimothy: Another day, another dumpster. Onward!',
'\uD83E\uDD9D Jimothy: The market is like a raccoon\u2014unpredictable, a little feral, surprisingly smart.',
'\uD83E\uDD9D Jimothy: Diversify, like you would across three different trash cans.',
'\uD83E\uDD9D Jimothy: Buy low, sell high, nap in the middle.',
'\uD83E\uDD9D Jimothy: Nobody actually knows what\u2019s going to happen. Not even Jimothy.',
'\uD83E\uDD9D Jimothy: Patience is a virtue. So is checking the bin twice.'
];
var tickTimer = null, tickIn = 0;
function startLoop() { stopLoop(); tickTimer = setInterval(stepSim, S.speed === 2 ? 110 : 420); }
function stopLoop() { if (tickTimer) clearInterval(tickTimer); tickTimer = null; }
function stepSim() {
if (S.over) { pausePlay(); return; }
tickPrices(); tickIn++;
if (tickIn >= TICKS_PER_DAY) { tickIn = 0; closeDay(); }
renderTick();
}
function pausePlay() { S.playing = false; stopLoop(); syncCtrlBtns(); }
function startPlay(speed) { if (S.over) return; S.playing = true; S.speed = speed; startLoop(); syncCtrlBtns(); }
function syncCtrlBtns() {
$('bPause').classList.toggle('on', !S.playing);
$('bPlay').classList.toggle('on', S.playing && S.speed === 1);
$('bFast').classList.toggle('on', S.playing && S.speed === 2);
}
$('bPause').onclick = pausePlay;
$('bPlay').onclick = function () { startPlay(1); };
$('bFast').onclick = function () { startPlay(2); };
$('bNext').onclick = function () {
if (S.over) return;
var was = S.playing; pausePlay();
while (tickIn < TICKS_PER_DAY) { tickPrices(); tickIn++; }
tickIn = 0; closeDay(); renderAll();
if (was) startPlay(S.speed);
};
(function () {
var cv = $('mascot'), ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
cv.width = 64 * dpr; cv.height = 64 * dpr; ctx.scale(dpr, dpr);
function draw(t) {
ctx.clearRect(0, 0, 64, 64);
var bob = Math.sin(t * 1.6) * 1.4;
ctx.save(); ctx.translate(32, 50 + bob); ctx.scale(.26, .26);
ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 46, 46, 8, 0, 0, 7); ctx.fill();
ctx.lineCap = 'round'; ctx.strokeStyle = '#7f8898'; ctx.lineWidth = 12;
ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-40, 0, -30, 30); ctx.stroke();
ctx.beginPath(); ctx.moveTo(18, -8); ctx.quadraticCurveTo(40, 0, 30, 30); ctx.stroke();
ctx.fillStyle = '#3b4252'; ctx.beginPath(); ctx.ellipse(-30, 32, 9, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(30, 32, 9, 5, 0, 0, 7); ctx.fill();
ctx.fillStyle = '#9aa3b2'; ctx.beginPath(); ctx.ellipse(0, -34, 34, 32, 0, 0, 7); ctx.fill();
ctx.fillStyle = '#c9d0db'; ctx.beginPath(); ctx.ellipse(0, -28, 20, 21, 0, 0, 7); ctx.fill();
var hx = 0, hy = -58;
ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.ellipse(hx, hy, 22, 15, 0, 0, 7); ctx.fill();
ctx.fillRect(hx - 13, hy - 34, 26, 26);
ctx.save(); ctx.translate(16, -92); ctx.scale(.9, .9);
function tri(a, b, c, d, e, f) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); }
ctx.fillStyle = '#8d96a6'; tri(-44, -10, -40, -46, -12, -26); tri(44, -10, 40, -46, 12, -26);
ctx.fillStyle = '#3b4252'; tri(-37, -14, -36, -34, -22, -24); tri(37, -14, 36, -34, 22, -24);
ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.fillStyle = ctx.strokeStyle = '#9aa3b2';
ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(0, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
ctx.fillStyle = '#343b4a'; (function () { ctx.beginPath(); var r = 14, x = -37, y = -26, w = 74, h = 28; ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); })(); ctx.fill();
ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.ellipse(0, 6, 7, 5, 0, 0, 7); ctx.fill();
ctx.fillStyle = '#fff'; [-17, 17].forEach(function (x) { ctx.beginPath(); ctx.ellipse(x, -12, 8, 9, 0, 0, 7); ctx.fill(); });
ctx.fillStyle = '#1b1f2a'; [-17, 17].forEach(function (x) { ctx.beginPath(); ctx.arc(x, -11, 4.2, 0, 7); ctx.fill(); });
ctx.strokeStyle = '#1b1f2a'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 16, 6, Math.PI * .15, Math.PI * .85); ctx.stroke();
ctx.restore();
ctx.restore();
}
var t0 = performance.now();
(function frame(now) { draw((now - t0) / 1000); requestAnimationFrame(frame); })(t0);
})();
function setQuip(t) { $('quip').textContent = t; }
function renderTape() {
var items = SECS.slice().sort(function (a, b) { return Math.abs(dayChangePct(b.tk)) - Math.abs(dayChangePct(a.tk)); }).slice(0, 14);
var html = items.map(function (s) {
var pc = dayChangePct(s.tk), cls = pc > 0 ? 'up' : pc < 0 ? 'down' : '';
return '<span><b>' + s.tk + '</b> ' + fmt(price(s.tk)) + ' <span class="' + cls + '">' + (pc >= 0 ? '\u25B2' : '\u25BC') + fmt(Math.abs(pc), 1) + '%</span></span>';
}).join('');
$('tapeIn').innerHTML = html + html;
}
var navMap = { pMarket: 'nav button[data-p=pMarket]' };
function filteredSecs() {
var q = $('search').value.trim().toLowerCase();
return SECS.filter(function (s) { return s.type === S.type && (!q || s.tk.toLowerCase().indexOf(q) >= 0 || s.name.toLowerCase().indexOf(q) >= 0); });
}
function renderList() {
var arr = filteredSecs(), html = '';
if (!arr.length) html = '<p class="empty">Nothing matches. Try a different search, or a raccoon pun.</p>';
arr.forEach(function (s) {
var pc = dayChangePct(s.tk), cls = pc > 0 ? 'up' : pc < 0 ? 'down' : '';
html += '<button type="button" class="sec" data-tk="' + s.tk + '"><span class="tk">' + s.tk + '</span><span class="nm">' + s.name + '</span><span class="px ' + cls + '">' + fmt(price(s.tk)) + '</span><span class="pc ' + cls + '">' + (pc >= 0 ? '+' : '') + fmt(pc, 1) + '%</span></button>';
});
$('list').innerHTML = html;
Array.prototype.forEach.call($('list').querySelectorAll('.sec'), function (b) { b.addEventListener('click', function () { selectSec(b.getAttribute('data-tk')); }); });
}
Array.prototype.forEach.call($('typeTabs').children, function (b) {
b.addEventListener('click', function () {
Array.prototype.forEach.call($('typeTabs').children, function (x) { x.classList.remove('on'); });
b.classList.add('on'); S.type = b.getAttribute('data-k'); renderList();
});
});
$('search').addEventListener('input', renderList);
var tradeSide = 'buy', tradeRange = 30;
var indOn = { boll: false, rsi: false, macd: false, stoch: false };
function selectSec(tk) { S.selected = tk; tradeSide = 'buy'; tradeRange = 30; renderTrade(); showPanel('pTrade'); }
function sma(arr, period) {
var out = [], sum = 0;
for (var i = 0; i < arr.length; i++) { sum += arr[i]; if (i >= period) sum -= arr[i - period]; out.push(i >= period - 1 ? sum / period : null); }
return out;
}
function ema(arr, period) {
var k = 2 / (period + 1), out = [], prev = null;
for (var i = 0; i < arr.length; i++) {
if (prev == null) {
if (i === period - 1) { var s = 0; for (var j = 0; j <= i; j++) s += arr[j]; prev = s / period; out.push(prev); }
else out.push(null);
} else { prev = arr[i] * k + prev * (1 - k); out.push(prev); }
}
return out;
}
function lastNonNull(arr) { for (var i = arr.length - 1; i >= 0; i--) if (arr[i] != null) return arr[i]; return null; }
function computeRSI(arr, period) {
period = period || 14;
var out = new Array(arr.length).fill(null);
if (arr.length < period + 1) return out;
var gains = 0, losses = 0, i;
for (i = 1; i <= period; i++) { var d = arr[i] - arr[i - 1]; if (d > 0) gains += d; else losses -= d; }
var avgGain = gains / period, avgLoss = losses / period;
out[period] = rsiFromAvg(avgGain, avgLoss);
for (i = period + 1; i < arr.length; i++) {
var dd = arr[i] - arr[i - 1], g = dd > 0 ? dd : 0, l = dd < 0 ? -dd : 0;
avgGain = (avgGain * (period - 1) + g) / period; avgLoss = (avgLoss * (period - 1) + l) / period;
out[i] = rsiFromAvg(avgGain, avgLoss);
}
return out;
function rsiFromAvg(g, l) { if (l === 0) return 100; return 100 - 100 / (1 + g / l); }
}
function alignSub(fullLen, idx, vals) { var out = new Array(fullLen).fill(null); idx.forEach(function (ix, k) { out[ix] = vals[k]; }); return out; }
function computeMACD(arr, fast, slow, sig) {
fast = fast || 12; slow = slow || 26; sig = sig || 9;
var emaFast = ema(arr, fast), emaSlow = ema(arr, slow);
var macdLine = arr.map(function (_, i) { return (emaFast[i] != null && emaSlow[i] != null) ? emaFast[i] - emaSlow[i] : null; });
var idx = [], vals = [];
macdLine.forEach(function (v, i) { if (v != null) { idx.push(i); vals.push(v); } });
var signalLine = alignSub(arr.length, idx, ema(vals, sig));
var hist = arr.map(function (_, i) { return (macdLine[i] != null && signalLine[i] != null) ? macdLine[i] - signalLine[i] : null; });
return { macd: macdLine, signal: signalLine, hist: hist };
}
function computeStochastic(arr, period, dPeriod) {
period = period || 14; dPeriod = dPeriod || 3;
var k = new Array(arr.length).fill(null);
for (var i = 0; i < arr.length; i++) {
if (i >= period - 1) {
var win = arr.slice(i - period + 1, i + 1), lo = Math.min.apply(null, win), hi = Math.max.apply(null, win);
k[i] = hi === lo ? 50 : (arr[i] - lo) / (hi - lo) * 100;
}
}
var idx = [], vals = [];
k.forEach(function (v, i) { if (v != null) { idx.push(i); vals.push(v); } });
var d = alignSub(arr.length, idx, sma(vals, dPeriod));
return { k: k, d: d };
}
function computeBollinger(arr, period, mult) {
period = period || 20; mult = mult || 2;
var mid = sma(arr, period), upper = new Array(arr.length).fill(null), lower = new Array(arr.length).fill(null);
for (var i = 0; i < arr.length; i++) {
if (mid[i] != null) {
var win = arr.slice(i - period + 1, i + 1), mean = mid[i];
var variance = win.reduce(function (s, v) { return s + (v - mean) * (v - mean); }, 0) / period;
var sd = Math.sqrt(variance); upper[i] = mean + mult * sd; lower[i] = mean - mult * sd;
}
}
return { mid: mid, upper: upper, lower: lower };
}
function windowed(arrFull, n) { return arrFull.slice(arrFull.length - n); }
function pathFromPts(pts, color, width, dash) {
if (pts.length < 2) return '';
var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' vector-effect="non-scaling-stroke"/>';
}
function priceSeries(tk) {
var full = S.hist[tk], n = Math.max(2, Math.min(full.length, tradeRange * TICKS_PER_DAY));
return { full: full, n: n, win: full.slice(full.length - n) };
}
function priceSVG(tk) {
var ps = priceSeries(tk), h = ps.win, w = 600, hh = 140;
var min = Math.min.apply(null, h), max = Math.max.apply(null, h);
var bandHi = null, bandLo = null, bandMid = null;
if (indOn.boll) {
var bb = computeBollinger(ps.full, 20, 2);
bandHi = windowed(bb.upper, ps.n); bandLo = windowed(bb.lower, ps.n); bandMid = windowed(bb.mid, ps.n);
bandHi.concat(bandLo).forEach(function (v) { if (v != null) { min = Math.min(min, v); max = Math.max(max, v); } });
}
if (max === min) max = min + 1;
function X(i) { return h.length > 1 ? i / (h.length - 1) * w : 0; }
function Y(v) { return hh - (v - min) / (max - min) * (hh - 10) - 5; }
var up = h[h.length - 1] >= h[0];
var pricePath = h.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
var areaD = pricePath + ' L' + X(h.length - 1).toFixed(1) + ',' + hh + ' L0,' + hh + ' Z';
var svg = '<path d="' + areaD + '" fill="' + (up ? 'rgba(88,201,122,.18)' : 'rgba(255,107,94,.18)') + '"/>';
if (bandHi && bandLo) {
var hiPts = [], loPts = [], midPts = [];
bandHi.forEach(function (v, i) { if (v != null) hiPts.push([X(i), Y(v)]); });
bandLo.forEach(function (v, i) { if (v != null) loPts.push([X(i), Y(v)]); });
bandMid.forEach(function (v, i) { if (v != null) midPts.push([X(i), Y(v)]); });
if (hiPts.length > 1 && loPts.length > 1) {
var bandD = hiPts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + ' ' +
loPts.slice().reverse().map(function (p) { return 'L' + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + ' Z';
svg += '<path d="' + bandD + '" fill="rgba(255,185,77,.12)" stroke="none"/>';
svg += pathFromPts(hiPts, '#ffb94d', 1, '4,3'); svg += pathFromPts(loPts, '#ffb94d', 1, '4,3'); svg += pathFromPts(midPts, '#ffb94d', 1, '1,3');
}
}
svg += '<path d="' + pricePath + '" fill="none" stroke="' + (up ? '#58c97a' : '#ff6b5e') + '" stroke-width="2" vector-effect="non-scaling-stroke"/>';
return '<svg viewBox="0 0 ' + w + ' ' + hh + '" preserveAspectRatio="none" style="width:100%;height:100%">' + svg + '</svg>';
}
function subChart(w, h, lines, opts) {
opts = opts || {};
var vals = []; lines.forEach(function (l) { l.data.forEach(function (v) { if (v != null && isFinite(v)) vals.push(v); }); });
if (opts.bars) opts.bars.forEach(function (v) { if (v != null) vals.push(v); });
var yMin = opts.yMin != null ? opts.yMin : (vals.length ? Math.min.apply(null, vals) : 0);
var yMax = opts.yMax != null ? opts.yMax : (vals.length ? Math.max.apply(null, vals) : 1);
if (yMax === yMin) { yMax = yMin + 1; }
var n = lines[0].data.length;
function X(i) { return n > 1 ? i / (n - 1) * w : 0; }
function Y(v) { return h - (v - yMin) / (yMax - yMin) * h; }
var svg = '';
if (opts.bars) {
var bw = w / n;
opts.bars.forEach(function (v, i) {
if (v == null) return;
var y0 = Y(0), y1 = Y(v), top = Math.min(y0, y1), hh2 = Math.max(Math.abs(y1 - y0), .6);
svg += '<rect x="' + (X(i) - bw * .35).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + (bw * .7).toFixed(1) + '" height="' + hh2.toFixed(1) + '" fill="' + (v >= 0 ? '#58c97a' : '#ff6b5e') + '" opacity=".7"/>';
});
}
(opts.refLines || []).forEach(function (r) {
var y = Y(r.y).toFixed(1);
svg += '<line x1="0" y1="' + y + '" x2="' + w + '" y2="' + y + '" stroke="' + (r.color || '#5a6a55') + '" stroke-width="1" stroke-dasharray="4,4" vector-effect="non-scaling-stroke"/>';
});
lines.forEach(function (l) {
var pts = []; l.data.forEach(function (v, i) { if (v != null && isFinite(v)) pts.push([X(i), Y(v)]); });
svg += pathFromPts(pts, l.color, l.width || 1.6, l.dash);
});
return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" style="width:100%;height:100%">' + svg + '</svg>';
}
function indicatorWrap(title, readout, svg, legend) {
return '<div class="indblock"><div class="indhead"><span>' + title + '</span>' + (legend ? '<span class="indleg">' + legend + '</span>' : '') + '</div>' + (readout ? '<div class="indread">' + readout + '</div>' : '') + '<div class="indchart">' + svg + '</div></div>';
}
function infoBlock(title, msg) { return '<div class="indblock"><div class="indhead"><span>' + title + '</span></div><p class="empty" style="padding:10px 0">' + msg + '</p></div>'; }
function rsiBlock(tk, n) {
var full = S.hist[tk];
if (full.length < 15) return infoBlock('RSI (14)', 'Not enough price history yet \u2014 check back in a couple of trading days.');
var rsi = computeRSI(full, 14), win = windowed(rsi, n), cur = lastNonNull(rsi);
var label = cur == null ? '' : cur >= 70 ? 'overbought' : cur <= 30 ? 'oversold' : 'neutral';
var svg = subChart(600, 90, [{ data: win, color: '#5ad1ff', width: 1.8 }], { yMin: 0, yMax: 100, refLines: [{ y: 70, color: '#ff6b5e' }, { y: 30, color: '#58c97a' }] });
return indicatorWrap('RSI (14)', cur != null ? ('Current: ' + fmt(cur, 1) + ' \u2014 ' + label) : '', svg);
}
function macdBlock(tk, n) {
var full = S.hist[tk];
if (full.length < 35) return infoBlock('MACD (12, 26, 9)', 'Not enough price history yet \u2014 check back after a few more trading days.');
var m = computeMACD(full, 12, 26, 9), macdWin = windowed(m.macd, n), sigWin = windowed(m.signal, n), histWin = windowed(m.hist, n);
var curMacd = lastNonNull(m.macd), curSig = lastNonNull(m.signal);
var rel = (curMacd != null && curSig != null) ? (curMacd > curSig ? 'MACD above signal (bullish)' : 'MACD below signal (bearish)') : '';
var svg = subChart(600, 90, [{ data: macdWin, color: '#5ad1ff', width: 1.8 }, { data: sigWin, color: '#ffb94d', width: 1.4 }], { bars: histWin, refLines: [{ y: 0, color: '#6c8064' }] });
return indicatorWrap('MACD (12, 26, 9)', rel, svg, '<span style="color:#5ad1ff">\u2014 MACD</span> <span style="color:#ffb94d">\u2014 Signal</span> \u2588 Histogram');
}
function stochBlock(tk, n) {
var full = S.hist[tk];
if (full.length < 15) return infoBlock('Stochastic (14, 3)', 'Not enough price history yet \u2014 check back in a couple of trading days.');
var st = computeStochastic(full, 14, 3), kWin = windowed(st.k, n), dWin = windowed(st.d, n);
var curK = lastNonNull(st.k), curD = lastNonNull(st.d);
var label = curK == null ? '' : curK >= 80 ? 'overbought' : curK <= 20 ? 'oversold' : 'neutral';
var svg = subChart(600, 90, [{ data: kWin, color: '#5ad1ff', width: 1.8 }, { data: dWin, color: '#ffb94d', width: 1.4 }], { yMin: 0, yMax: 100, refLines: [{ y: 80, color: '#ff6b5e' }, { y: 20, color: '#58c97a' }] });
return indicatorWrap('Stochastic (14, 3)', curK != null ? ('%K ' + fmt(curK, 1) + ', %D ' + fmt(curD, 1) + ' \u2014 ' + label) : '', svg, '<span style="color:#5ad1ff">\u2014 %K</span> <span style="color:#ffb94d">\u2014 %D</span>');
}
function bollNote(tk) { return indOn.boll && S.hist[tk].length < 20 ? 'Bollinger Bands need a little more price history to appear.' : ''; }
function renderIndicatorsHTML(tk) {
var ps = priceSeries(tk), out = '';
if (indOn.rsi) out += rsiBlock(tk, ps.n);
if (indOn.macd) out += macdBlock(tk, ps.n);
if (indOn.stoch) out += stochBlock(tk, ps.n);
return out;
}
function renderTrade() {
if (!S.selected) { $('tradeBody').innerHTML = '<div class="tradeempty">Pick a stock, ETF, or fund from the Market to start trading.</div>'; return; }
var s = bySec(S.selected), p = price(s.tk), pc = dayChangePct(s.tk), cls = pc > 0 ? 'up' : pc < 0 ? 'down' : '';
var owned = S.hold[s.tk] || 0;
var html = '';
html += '<div class="tradehead"><span class="tk">' + s.tk + '</span><span class="nm">' + s.name + '</span><span class="badge">' + s.type + '</span></div>';
html += '<div class="pricebig ' + cls + '">' + money(p) + ' <span style="font-size:14px">' + (pc >= 0 ? '+' : '') + fmt(pc, 1) + '% today</span></div>';
html += '<div class="sparkwrap" id="spark">' + priceSVG(s.tk) + '</div>';
html += '<div class="rangebtns">' + [7, 30, 90].map(function (r) { return '<button type="button" data-r="' + r + '" class="' + (tradeRange === r ? 'on' : '') + '">' + r + 'd</button>'; }).join('') + '</div>';
html += '<div class="indtoggle">' + [['boll', 'Bollinger'], ['rsi', 'RSI'], ['macd', 'MACD'], ['stoch', 'Stochastic']].map(function (p2) { return '<button type="button" data-ind="' + p2[0] + '" class="' + (indOn[p2[0]] ? 'on' : '') + '">' + p2[1] + '</button>'; }).join('') + '</div>';
html += '<p class="small" id="bollNote" style="margin-top:4px">' + bollNote(s.tk) + '</p>';
html += '<div id="indArea">' + renderIndicatorsHTML(s.tk) + '</div>';
html += '<p class="blurb">' + s.blurb + ' <span class="small">Sector: ' + s.sec + '.</span></p>';
html += '<p class="small">You own <b>' + owned + '</b> share' + (owned === 1 ? '' : 's') + (owned ? ', avg cost ' + money(S.avgCost[s.tk] || 0) : '') + '.</p>';
html += '<div class="sidebtns"><button type="button" id="sideBuy" class="bbuy ' + (tradeSide === 'buy' ? 'on' : '') + '">Buy</button><button type="button" id="sideSell" class="bsell ' + (tradeSide === 'sell' ? 'on' : '') + '">Sell</button></div>';
html += '<div class="tf"><div><label for="qty">Shares</label><input type="number" id="qty" min="0" step="1" value="1" inputmode="numeric"></div>';
html += '<div class="qbtns"><button type="button" data-q="1">1</button><button type="button" data-q="10">10</button><button type="button" data-q="25">25</button><button type="button" data-q="max">Max</button></div>';
html += '<div class="est"><span>Estimated ' + (tradeSide === 'buy' ? 'cost' : 'proceeds') + '</span><b id="estVal">' + money(p) + '</b></div>';
html += '<div class="est"><span>Toll Troll fee (0.25%)</span><span id="feeVal">' + money(p * TOLL) + '</span></div>';
html += '<button type="button" class="confirm" id="confirmBtn">Confirm ' + (tradeSide === 'buy' ? 'buy' : 'sale') + '</button></div>';
$('tradeBody').innerHTML = html;
Array.prototype.forEach.call($('tradeBody').querySelectorAll('.rangebtns button'), function (b) { b.addEventListener('click', function () { tradeRange = +b.getAttribute('data-r'); renderTrade(); }); });
Array.prototype.forEach.call($('tradeBody').querySelectorAll('.indtoggle button'), function (b) { b.addEventListener('click', function () { indOn[b.getAttribute('data-ind')] = !indOn[b.getAttribute('data-ind')]; renderTrade(); }); });
$('sideBuy').onclick = function () { tradeSide = 'buy'; renderTrade(); };
$('sideSell').onclick = function () { tradeSide = 'sell'; renderTrade(); };
Array.prototype.forEach.call($('tradeBody').querySelectorAll('.qbtns button'), function (b) {
b.addEventListener('click', function () {
var q = b.getAttribute('data-q');
if (q === 'max') $('qty').value = tradeSide === 'buy' ? Math.max(0, Math.floor(S.cash / (p * (1 + TOLL)))) : owned;
else $('qty').value = q;
updateEst();
});
});
$('qty').addEventListener('input', updateEst);
function updateEst() {
var q = Math.max(0, Math.floor(+$('qty').value || 0)), base = q * p, fee = base * TOLL;
$('estVal').textContent = money(base); $('feeVal').textContent = money(fee);
var ok = q > 0 && (tradeSide === 'sell' ? q <= owned : base + fee <= S.cash + 1e-6);
$('confirmBtn').disabled = !ok;
$('estVal').parentNode.classList.toggle('cantafford', tradeSide === 'buy' && base + fee > S.cash);
}
updateEst();
$('confirmBtn').onclick = function () {
var q = Math.max(0, Math.floor(+$('qty').value || 0)); if (!q) return;
var base = q * p, fee = base * TOLL;
if (tradeSide === 'buy') {
if (base + fee > S.cash) return;
var prevQ = S.hold[s.tk] || 0, prevCost = S.avgCost[s.tk] || 0;
S.avgCost[s.tk] = (prevQ * prevCost + base) / (prevQ + q);
S.hold[s.tk] = prevQ + q; S.cash -= (base + fee); sfx.buy();
setQuip('\uD83E\uDD9D Jimothy: Bought ' + q + ' ' + s.tk + '. Added to the hoard.');
} else {
if (q > owned) return;
S.hold[s.tk] = owned - q; S.cash += (base - fee); sfx.sell();
setQuip('\uD83E\uDD9D Jimothy: Sold ' + q + ' ' + s.tk + '. Fries secured.');
}
save(); renderAll();
};
}
function renderPort() {
var nw = netWorth(), chg = nw - S.startNetWorth, pct = (nw / S.startNetWorth - 1) * 100;
var html = '<div class="summary">';
html += cell('Net worth', money(nw));
html += cell('Cash on paw', money(S.cash));
html += cell('Holdings value', money(portfolioValue()));
html += cell('All-time P/L', (chg >= 0 ? '+' : '') + money(chg) + ' (' + (pct >= 0 ? '+' : '') + fmt(pct, 1) + '%)');
html += '</div>';
var rows = Object.keys(S.hold).filter(function (tk) { return S.hold[tk] > 0; });
if (!rows.length) html += '<p class="empty">No holdings yet. Head to the Market and buy something questionable.</p>';
rows.sort(function (a, b) { return S.hold[b] * price(b) - S.hold[a] * price(a); });
rows.forEach(function (tk) {
var s = bySec(tk), qty = S.hold[tk], val = qty * price(tk), cost = qty * S.avgCost[tk], pl = val - cost, plPct = cost ? (pl / cost * 100) : 0;
html += '<div class="holdrow"><span class="tk">' + tk + '</span><div class="mid"><div>' + s.name + '</div><div class="sh">' + qty + ' sh @ avg ' + money(S.avgCost[tk]) + '</div></div>';
html += '<div><div class="val">' + money(val) + '</div><div class="pl ' + (pl >= 0 ? 'up' : 'down') + '">' + (pl >= 0 ? '+' : '') + money(pl) + ' (' + (plPct >= 0 ? '+' : '') + fmt(plPct, 1) + '%)</div></div></div>';
});
$('portBody').innerHTML = html;
function cell(l, v) { return '<div class="sumcell"><div class="l">' + l + '</div><div class="v">' + v + '</div></div>'; }
}
function renderNews() {
$('newsCount').textContent = S.news.length + ' stories';
if (!S.news.length) { $('newsBody').innerHTML = '<p class="empty">No news yet. Press play and let the day happen.</p>'; return; }
$('newsBody').innerHTML = S.news.map(function (n) {
return '<div class="newsrow ' + (n.good ? 'impact-up' : 'impact-down') + '"><div class="hd">' + n.hd + '</div><div class="meta">Day ' + n.day + (n.tk ? ' \u00B7 ' + n.tk : '') + '</div></div>';
}).join('');
S.unreadNews = 0; $('navDot').hidden = true;
}
function renderWild() {
var rows = S.wild.map(function (w) { return { name: w.name, blurb: w.blurb, nw: w.nw, hue: w.hue, me: false }; });
rows.push({ name: 'Jimothy (you)', blurb: 'That\u2019s you.', nw: netWorth(), hue: 36, me: true });
rows.sort(function (a, b) { return b.nw - a.nw; });
$('wildBody').innerHTML = rows.map(function (r, i) {
return '<div class="wildrow' + (r.me ? ' me' : '') + '"><span class="rank">' + (i + 1) + '</span><canvas width="28" height="28" style="background:hsl(' + r.hue + ',40%,24%)"></canvas><div class="nm2"><b>' + r.name + '</b><span>' + r.blurb + '</span></div><span class="wv">' + money(r.nw) + '</span></div>';
}).join('');
}
var prevNW = netWorth();
function renderHeader() {
var nw = netWorth(); $('eqTxt').textContent = money(nw);
var d = nw - prevNW, chgEl = $('eqChg');
if (Math.abs(d) > 0.5) { chgEl.textContent = (d >= 0 ? '+' : '') + money(d); chgEl.className = 'chg ' + (d >= 0 ? 'up' : 'down'); } else { chgEl.textContent = ''; }
$('dayTxt').textContent = S.over ? 'Final results' : 'Day ' + S.day + ' of ' + TOTAL_DAYS;
}
function renderTick() { tickPricesVisual(); }
function tickPricesVisual() {
prevNW = netWorth();
renderHeader(); renderTape(); renderList();
if (S.selected) {
var sp = $('spark'); if (sp) sp.innerHTML = priceSVG(S.selected);
var ia = $('indArea'); if (ia) ia.innerHTML = renderIndicatorsHTML(S.selected);
var bn = $('bollNote'); if (bn) bn.textContent = bollNote(S.selected);
var pb = document.querySelector('.pricebig'); if (pb) { var s = bySec(S.selected), pc = dayChangePct(s.tk); pb.className = 'pricebig ' + (pc > 0 ? 'up' : pc < 0 ? 'down' : ''); pb.innerHTML = money(price(s.tk)) + ' <span style="font-size:14px">' + (pc >= 0 ? '+' : '') + fmt(pc, 1) + '% today</span>'; }
}
renderPort();
}
function renderAll() { renderHeader(); renderTape(); renderList(); renderTrade(); renderPort(); renderNews(); renderWild(); }
function showPanel(id) {
Array.prototype.forEach.call(document.querySelectorAll('.panel'), function (p) { p.classList.toggle('showp', p.id === id); });
Array.prototype.forEach.call($('nav').children, function (b) { b.classList.toggle('on', b.getAttribute('data-p') === id); });
if (window.innerWidth <= 860) {
if (id !== 'pMarket' && id !== 'pTrade' && id !== 'pPort') document.querySelectorAll('.panel').forEach(function (p) {});
}
}
Array.prototype.forEach.call($('nav').children, function (b) { b.addEventListener('click', function () { showPanel(b.getAttribute('data-p')); if (b.getAttribute('data-p') === 'pNews') renderNews(); }); });
function initPanelVisibility() {
document.querySelectorAll('.panel').forEach(function (p) { p.classList.add('showp'); });
if (window.innerWidth <= 860) showPanel('pMarket');
}
window.addEventListener('resize', function () { if (window.innerWidth > 860) document.querySelectorAll('.panel').forEach(function (p) { p.classList.add('showp'); }); else showPanel(document.querySelector('.nav button.on').getAttribute('data-p')); });
var GLOSSARY = [
['Ticker', 'A short code for a security, like <b>TRSH</b> for TrashPanda Industries. Real exchanges use these too, like AAPL for Apple.'],
['Stock', 'A tiny slice of ownership in one company. If PizzaSoft does well, PZSF shareholders do well too (and vice versa).'],
['ETF', 'A basket of several stocks bundled into one ticker, like Dumpstergard. One trade buys a little bit of everything in the basket.'],
['Mutual Fund', 'Similar to an ETF, but actively managed by someone (or some raccoon) making ongoing decisions about what\u2019s inside.'],
['Diversification', 'Not keeping all your fries in one bin. Spreading money across several securities so one bad day doesn\u2019t sink you.'],
['Volatility', 'How much a price swings around. Shroomco bounces a lot (high volatility); Compost Conservative Fund barely moves (low volatility).'],
['Net worth', 'Everything you own added up: your cash plus the current value of every share you hold.'],
['Landfill Toll', 'A small fee (0.25%) charged on every trade, just like real brokerages often charge a fee or spread.'],
['Bull vs. Bear', 'A "bull market" is generally rising; a "bear market" is generally falling. Named for how each animal attacks \u2014 up or down.'],
['Bollinger Bands', 'A middle average line with an upper and lower band around it. Price hugging the outer band suggests it\u2019s stretched further than usual, not a guarantee it will snap back.'],
['RSI', 'Relative Strength Index. A 0\u2013100 gauge of recent gains vs. losses. Above 70 is often called "overbought," below 30 "oversold" \u2014 hints, not promises.'],
['MACD', 'Moving Average Convergence/Divergence. Compares a fast and slow moving average. When the MACD line crosses above its signal line, some traders call that bullish; below, bearish.'],
['Stochastic Oscillator', 'Compares the latest price to its recent range, also on a 0\u2013100 scale. Works a lot like RSI, just measured differently.']
];
function openHelp() {
$('mTitle').textContent = 'How the Exchange Works';
$('mBody').innerHTML = '<h3>The basics</h3><p>You start with 1,000,000 ' + FRY + ' (fries). Buy low, sell high, and try to beat the other wildlife on the leaderboard over ' + TOTAL_DAYS + ' trading days. Prices wiggle constantly while the market is open, and bigger moves happen at the end of each day, sometimes nudged by a news story.</p><h3>Glossary</h3><dl>' + GLOSSARY.map(function (g) { return '<dt>' + g[0] + '</dt><dd>' + g[1] + '</dd>'; }).join('') + '</dl>';
$('mAct').innerHTML = '<button type="button" class="alt" id="mReset">Reset game</button><button type="button" id="mOk">Got it</button>';
$('mOk').onclick = closeModal; $('mReset').onclick = function () { if (confirm('Reset your portfolio and start over at day 0?')) { resetGame(); closeModal(); } };
openModal();
}
function openModal() { $('modal').hidden = false; $('mClose').focus({ preventScroll: true }); }
function closeModal() { $('modal').hidden = true; }
$('bHelp').onclick = openHelp;
$('mClose').onclick = closeModal;
$('modal').addEventListener('pointerdown', function (e) { if (e.target === $('modal')) closeModal(); });
$('bMenu').onclick = function () {
$('mTitle').textContent = 'Menu';
$('mBody').innerHTML = '<p>Your game saves automatically on this device.</p>';
$('mAct').innerHTML = '<button type="button" class="alt" id="mReset2">Reset game</button><button type="button" id="mOk2">Close</button>';
$('mOk2').onclick = closeModal; $('mReset2').onclick = function () { if (confirm('Reset your portfolio and start over at day 0?')) { resetGame(); closeModal(); } };
openModal();
};
function showEndgame() {
var nw = netWorth(), pct = (nw / S.startNetWorth - 1) * 100;
var rank = S.wild.filter(function (w) { return w.nw > nw; }).length + 1;
$('mTitle').textContent = 'The Year at the Landfill is Over';
$('mBody').innerHTML = '<p style="font-size:16px;color:var(--ink)">Final net worth: <b>' + money(nw) + '</b> (' + (pct >= 0 ? '+' : '') + fmt(pct, 1) + '%)</p><p>You finished <b>#' + rank + '</b> of ' + (S.wild.length + 1) + ' on the Landfill Leaderboard.</p><p>' + (pct > 20 ? '\uD83E\uDD9D Jimothy: Outstanding! You could retire to a much nicer hollow tree.' : pct > 0 ? '\uD83E\uDD9D Jimothy: A respectable haul. The bins were good to you.' : '\uD83E\uDD9D Jimothy: Rough year. Even the opossums did better by playing dead.') + '</p>';
$('mAct').innerHTML = '<button type="button" id="mAgain">Play again</button>';
$('mAgain').onclick = function () { resetGame(); closeModal(); };
sfx.chime(); openModal();
}
document.addEventListener('keydown', function (e) {
if (!$('modal').hidden && e.key === 'Escape') { closeModal(); return; }
if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); if (S.playing) pausePlay(); else startPlay(1); }
else if ((e.key || '').toLowerCase() === 'n') { e.preventDefault(); $('bNext').click(); }
});
window.addEventListener('pointerdown', function () { window.focus(); audio(); });
var hadSave = load();
initPanelVisibility();
renderAll();
prevNW = netWorth(); S.startNetWorth = 1000000;
if (hadSave && S.day > 0) setQuip('\uD83E\uDD9D Jimothy: Welcome back! Picking up where we left off on day ' + S.day + '.');
else setQuip('\uD83E\uDD9D Jimothy: Welcome to the landfill. Everything here is 40% off, 60% expired.');
if (S.over) showEndgame();
syncCtrlBtns();
})();