if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(function () {
  /* p = temperature bucket for the bonus question (bigdrop, smalldrop, smallrise, bigrise), pn = note shown after it */
  var ITEMS = [
    { n: "Ice melting in your drink", d: "Solid ice turns into liquid water at 0 °C.", t: "endo", p: "smalldrop",
      w: "Water molecules must pull apart from their fixed spots in the ice crystal. That takes energy, so ice absorbs heat from your drink and cools it.",
      pn: "Ice chills a drink by several degrees." },
    { n: "Burning a wooden log", d: "Wood reacts with oxygen to make carbon dioxide and water.", t: "exo", p: "bigrise",
      w: "Combustion is the classic exothermic reaction. The new bonds in CO₂ and H₂O are stronger than the old ones, and the extra energy leaves as heat and light.",
      pn: "Flames reach several hundred °C." },
    { n: "Instant cold pack", d: "Ammonium nitrate dissolves in water when you squeeze the pack.", t: "endo", p: "bigdrop",
      w: "Breaking apart the ammonium nitrate crystal costs more energy than the water gives back. The difference is pulled from the surroundings, so the pack feels icy.",
      pn: "A pack can fall to around 0 to 5 °C." },
    { n: "Hand warmer", d: "Iron powder rusts quickly after you open the packet.", t: "exo", p: "bigrise",
      w: "Rusting is iron reacting with oxygen. It is the same chemistry as a slow rust, just sped up, and it releases heat for hours.",
      pn: "A packet warms to about 50 to 60 °C." },
    { n: "Photosynthesis", d: "Plants turn CO₂ and water into glucose and oxygen.", t: "endo",
      w: "The products hold more energy than the reactants. The extra energy comes in as sunlight, which is why plants need light to grow." },
    { n: "Water vapor fogging a mirror", d: "Steam from your shower turns into tiny droplets on the cold glass.", t: "exo", p: "smallrise",
      w: "Condensation is the reverse of evaporation. Gas molecules settle into a liquid and release the energy that kept them apart as vapor.",
      pn: "The glass warms by only a degree or two." },
    { n: "Sweat evaporating", d: "Liquid sweat on your skin turns into vapor.", t: "endo", p: "smalldrop",
      w: "Evaporating liquid absorbs heat from your skin. That is exactly how sweating cools you down.",
      pn: "Skin cools by a few degrees." },
    { n: "Neutralizing acid with base", d: "Hydrochloric acid and sodium hydroxide solution are mixed.", t: "exo", p: "smallrise",
      w: "Acid-base neutralization makes water and a salt and releases heat. The test tube warms up as you pour.",
      pn: "Mixing 1 M solutions warms the liquid by about 6 °C." },
    { n: "Baking soda meets citric acid", d: "Sodium bicarbonate and citric acid solution fizz together.", t: "endo", p: "smalldrop",
      w: "Surprising but true. This fizzing reaction soaks up heat from the liquid, and the temperature drops. Fizzing does not always mean warm.",
      pn: "The liquid typically drops by roughly 5 to 10 °C." },
    { n: "Water freezing in the freezer", d: "Liquid water turns into solid ice.", t: "exo",
      w: "Freezing is melting in reverse. The molecules lock into place and release energy, which the freezer has to carry away." },
    { n: "Baking a cake in the oven", d: "Batter bakes and decomposes baking powder to release CO₂.", t: "endo",
      w: "Baking powder breaks down only when it is heated. The oven keeps feeding in energy to drive the reaction." },
    { n: "Sodium dropped in water", d: "A small piece of sodium metal skitters across water.", t: "exo", p: "bigrise",
      w: "Sodium reacts with water to give hydrogen gas and sodium hydroxide, with so much heat released that the metal can melt. Do not try this at home.",
      pn: "There is enough heat to melt the sodium, which melts at 98 °C." },
    { n: "Dry ice turning to gas", d: "Solid carbon dioxide at −78 °C becomes a gas.", t: "endo", p: "bigdrop",
      w: "Sublimation needs energy to free molecules from the solid. That is why dry ice is such a strong coolant.",
      pn: "Dry ice itself sits at −78 °C and chills whatever is near it." },
    { n: "Cellular respiration", d: "Your cells react glucose with oxygen to make CO₂ and water.", t: "exo",
      w: "This is the reverse of photosynthesis. The energy released keeps your body at about 37 °C." },
    { n: "Barium hydroxide and ammonium chloride", d: "Two solids are stirred together in a flask on a wet block of wood.", t: "endo", p: "bigdrop",
      w: "A famous demo. The mixture drops so cold that the water on the wood freezes and sticks the flask to it.",
      pn: "It can fall to about −20 °C or lower." },
    { n: "Calcium chloride in water", d: "Road-salt pellets dissolve in a cup of water.", t: "exo",
      w: "Dissolving calcium chloride releases heat, which is why it melts ice so effectively and why the cup warms up." },
    { n: "Boiling water for pasta", d: "Liquid water at 100 °C turns into steam.", t: "endo",
      w: "The stove has to keep supplying energy. Water absorbs it to become vapor, and that is why the pot stays at 100 °C while it boils." },
    { n: "Fireworks bursting", d: "Metal powders and oxidizers react in a flash.", t: "exo", p: "bigrise",
      w: "The reaction releases a huge amount of energy as heat and light. Metal ions give each firework its color.",
      pn: "Temperatures go well over 1000 °C." },
    { n: "Breaking down limestone", d: "Calcium carbonate is heated strongly to make quicklime and CO₂.", t: "endo",
      w: "Thermal decomposition needs a constant supply of heat in a kiln. Take the heat away and the reaction stops." },
    { n: "Lighting a match", d: "The match head reacts with oxygen once it is struck.", t: "exo", p: "bigrise",
      w: "The friction only gets things started. After that, the reaction gives off more heat than it took in, which keeps it going.",
      pn: "The flame is several hundred °C." },

    /* new reactions */
    { n: "Dissolving sodium hydroxide pellets", d: "Lye pellets are stirred into a beaker of water.", t: "exo", p: "bigrise",
      w: "The ions bond to water molecules so strongly that more energy is released than it took to pull the crystal apart. The beaker gets hot fast. Wear goggles with this one.",
      pn: "A concentrated solution can heat up by 20 °C or more." },
    { n: "Baking soda volcano", d: "Baking soda meets vinegar and foams over a clay cone.", t: "endo", p: "smalldrop",
      w: "Fizzing and foaming looks lively, but the reaction soaks up heat. If you touch the foam, it feels a bit cool.",
      pn: "The liquid cools by a few degrees." },
    { n: "Ice cream in a bag", d: "Rock salt is poured onto ice around a bag of cream and sugar.", t: "endo", p: "bigdrop",
      w: "Salt lets ice melt below 0 °C. Melting absorbs heat, so the ice-salt mix gets far colder than plain ice, and the cream freezes.",
      pn: "Salted ice can reach about −10 to −20 °C." },
    { n: "Gas stove flame", d: "Natural gas (mostly methane) burns under a pot.", t: "exo", p: "bigrise",
      w: "Methane reacts with oxygen to form CO₂ and water and releases a lot of heat. That heat is what cooks your food.",
      pn: "A gas flame is well over 1000 °C." },
    { n: "Rubbing alcohol on your skin", d: "A cotton ball with alcohol is wiped on your arm.", t: "endo", p: "smalldrop",
      w: "Alcohol evaporates quickly and pulls heat from your skin to do it. Your arm feels cold even though the bottle was at room temperature.",
      pn: "Skin cools by a few degrees." },
    { n: "Diluting concentrated sulfuric acid", d: "Strong acid is poured slowly into a larger amount of water.", t: "exo", p: "bigrise",
      w: "The acid bonds to water very strongly and releases lots of heat. That is why you always add acid to water, never the other way around.",
      pn: "A large dilution can get close to boiling." },
    { n: "Quicklime meets water", d: "Calcium oxide powder is mixed with water to make slaked lime.", t: "exo", p: "bigrise",
      w: "Calcium oxide reacts with water to give calcium hydroxide and plenty of heat. It was once used to warm up army rations.",
      pn: "The mixture can reach 90 °C or more." },
    { n: "Burning magnesium ribbon", d: "A strip of magnesium is lit and burns with a dazzling white flame.", t: "exo", p: "bigrise",
      w: "Magnesium combines with oxygen to make magnesium oxide. The reaction releases a lot of energy as heat and bright light. Never look straight at it.",
      pn: "It burns at over 2000 °C." },
    { n: "Reusable click heat pack", d: "You flex a small metal disc and the liquid inside turns solid.", t: "exo", p: "bigrise",
      w: "The pack holds supersaturated sodium acetate. When it crystallizes, it releases the energy that was stored in the liquid. Boil the pack and it resets.",
      pn: "The pack warms to about 50 to 55 °C." },
    { n: "Electrolysis of water", d: "An electric current splits water into hydrogen and oxygen.", t: "endo",
      w: "Water is very stable, and splitting it costs a lot of energy. The electricity supplies it, and the products (hydrogen and oxygen) hold that energy." },
    { n: "Cracking a glow stick", d: "Two chemicals mix inside the plastic tube and start to glow.", t: "exo",
      w: "The reaction releases its energy mostly as light instead of heat, but it is still exothermic overall. A glow stick shines dimmer in the cold because the reaction slows down." },
    { n: "Sugar-free mint dissolving", d: "A candy sweetened with erythritol melts on your tongue.", t: "endo",
      w: "Dissolving erythritol absorbs heat from your mouth. That is the cool, minty feeling, and it is the same effect as a cold pack in a tiny dose." },
    { n: "Chocolate melting in your hand", d: "A solid chocolate bar softens and goes runny.", t: "endo",
      w: "Melting always needs energy. The chocolate absorbs it from your warm hand." },
    { n: "Snowflakes forming in a cloud", d: "Water vapor turns directly into ice crystals high up in the air.", t: "exo",
      w: "Vapor settling into ice releases both the energy of condensing and of freezing. That heat is part of what drives clouds and storms." },
    { n: "Rotting compost heap", d: "Microbes break down kitchen scraps in a big pile.", t: "exo",
      w: "Microbes are doing respiration on a huge scale. The heat they release can keep the middle of a compost pile at 50 °C or more, even in winter." },
    { n: "Rust forming on a bike chain", d: "Iron slowly reacts with air and water over weeks.", t: "exo",
      w: "Slow rusting is the same chemistry as a hand warmer, but it releases heat so gradually that you never feel it." }
  ];
  var ROUNDS = 10;
  var PRED = {
    bigdrop: { label: "a big drop", t: 6 },
    smalldrop: { label: "a small drop", t: 14 },
    smallrise: { label: "a small rise", t: 26 },
    bigrise: { label: "a big rise", t: 36 }
  };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- sound ---------- */
  var audio = { ctx: null, muted: false };
  try { audio.muted = localStorage.getItem("chillMuted") === "1"; } catch (e) {}
  function ac() {
    if (audio.muted) return null;
    try {
      if (!audio.ctx) { var C = window.AudioContext || window.webkitAudioContext; if (C) audio.ctx = new C(); }
      if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume();
    } catch (e) { return null; }
    return audio.ctx;
  }
  function tone(freq, at, dur, type, vol, slideTo) {
    var c = ac(); if (!c) return;
    var t0 = c.currentTime + at;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(at, dur, vol, f0, f1) {
    var c = ac(); if (!c) return;
    var t0 = c.currentTime + at;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(); s.buffer = buf;
    var f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(t0); s.stop(t0 + dur + 0.05);
  }
  var sfx = {
    click: function () { tone(540, 0, 0.07, "square", 0.04); },
    start: function () { tone(392, 0, 0.12, "triangle", 0.1); tone(587, 0.1, 0.12, "triangle", 0.1); tone(784, 0.2, 0.22, "triangle", 0.1); },
    right: function () { tone(523, 0, 0.14, "triangle", 0.12); tone(659, 0.1, 0.14, "triangle", 0.12); tone(784, 0.2, 0.26, "triangle", 0.12); },
    streak: function () { sfx.right(); tone(1047, 0.34, 0.18, "sine", 0.09); tone(1319, 0.44, 0.3, "sine", 0.08); },
    wrong: function () { tone(220, 0, 0.32, "sawtooth", 0.07, 110); tone(165, 0.12, 0.34, "square", 0.04, 82); },
    cold: function () {
      [2349, 1976, 1568, 1319, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.35, "sine", 0.06); });
      tone(1800, 0.5, 0.4, "triangle", 0.03, 700);
    },
    hot: function () { noise(0, 0.8, 0.22, 300, 2600); tone(110, 0, 0.7, "sawtooth", 0.05, 260); },
    bonus: function () { tone(880, 0, 0.1, "sine", 0.1); tone(1175, 0.09, 0.2, "sine", 0.1); },
    ask: function () { tone(660, 0, 0.1, "sine", 0.07); tone(880, 0.09, 0.14, "sine", 0.07); },
    win: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.12, 0.22, "triangle", 0.12); });
      tone(1047, 0.5, 0.5, "triangle", 0.1); tone(1319, 0.5, 0.5, "sine", 0.07);
    },
    lose: function () { tone(392, 0, 0.2, "triangle", 0.1); tone(330, 0.18, 0.2, "triangle", 0.1); tone(262, 0.36, 0.4, "triangle", 0.1); }
  };
  function paintMute() {
    $("muteBtn").setAttribute("aria-pressed", audio.muted ? "false" : "true");
    $("muteLbl").textContent = audio.muted ? "Sound off" : "Sound on";
  }
  $("muteBtn").addEventListener("click", function () {
    audio.muted = !audio.muted;
    try { localStorage.setItem("chillMuted", audio.muted ? "1" : "0"); } catch (e) {}
    paintMute();
    if (!audio.muted) sfx.click();
  });
  paintMute();

  /* ---------- mascot ---------- */
  function mascotSVG() {
    var id = "bc" + (mascotSVG.n = (mascotSVG.n || 0) + 1);
    return '<svg class="mascot idle" viewBox="0 0 120 140" width="100%" style="max-width:130px;display:block" role="img" aria-label="Beaker Bud, a cartoon beaker">' +
      '<defs><clipPath id="' + id + '"><path d="M34 16 L34 100 Q34 120 54 120 H66 Q86 120 86 100 L86 16 Z"/></clipPath></defs>' +
      '<path class="shell" d="M34 16 L34 100 Q34 120 54 120 H66 Q86 120 86 100 L86 16 Z"/>' +
      '<g clip-path="url(#' + id + ')"><rect class="liquid" x="30" y="58" width="60" height="70"/></g>' +
      '<rect x="28" y="10" width="64" height="8" rx="4" fill="var(--panel)" stroke="var(--ink)" stroke-width="4"/>' +
      '<circle class="eye" cx="50" cy="78" r="5"/><circle class="eye" cx="70" cy="78" r="5"/>' +
      '<circle cx="52" cy="76" r="1.6" fill="#fff"/><circle cx="72" cy="76" r="1.6" fill="#fff"/>' +
      '<circle class="cheek" cx="43" cy="90" r="5"/><circle class="cheek" cx="77" cy="90" r="5"/>' +
      '<path class="face mouth" d="M53 92 Q60 99 67 92"/>' +
      '<g class="extra c"><path d="M22 40 l6 0 M25 37 l0 6 M97 52 l6 0 M100 49 l0 6" stroke="var(--cold)" stroke-width="3.5" stroke-linecap="round"/><path d="M46 28 v-8 M74 28 v-8" stroke="var(--cold)" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g class="extra h"><path d="M98 36 q5 7 0 11 q-5 -4 0 -11z" fill="#6ec3f0"/><path d="M20 56 q5 7 0 11 q-5 -4 0 -11z" fill="#6ec3f0"/></g>' +
      '</svg>';
  }
  function setMood(root, mood) {
    var m = root.querySelector(".mascot");
    m.setAttribute("class", "mascot " + mood);
    var d = { idle: "M53 92 Q60 99 67 92", cold: "M52 96 Q56 90 60 96 Q64 90 68 96", hot: "M53 97 Q60 90 67 97", happy: "M51 90 Q60 103 69 90" };
    m.querySelector(".mouth").setAttribute("d", d[mood] || d.idle);
  }
  $("heroMascot").innerHTML = mascotSVG();
  $("mascotHolder").innerHTML = mascotSVG();
  $("endMascot").innerHTML = mascotSVG();
  setMood($("endMascot"), "happy");

  /* ---------- game ---------- */
  var state;
  function fresh() {
    return { deck: [], i: 0, score: 0, streak: 0, best: 0, correct: 0, missed: [], stage: "idle", ok: false, pts: 0, predRight: 0, predTotal: 0, predOk: null };
  }
  state = fresh();

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* Balanced deck: 5 endo + 5 exo, shuffled; leans toward reactions that have a bonus question */
  function buildDeck() {
    function pick(type) {
      var pool = shuffle(ITEMS.filter(function (x) { return x.t === type; }));
      pool.sort(function (a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0) + (Math.random() - 0.5) * 1.4; });
      return pool.slice(0, ROUNDS / 2);
    }
    return shuffle(pick("endo").concat(pick("exo")));
  }
  function show(id) { ["start", "play", "end"].forEach(function (s) { $(s).hidden = s !== id; }); }
  function setTemp(t) {
    var h = Math.max(6, Math.min(96, (t / 40) * 96));
    var m = $("merc");
    m.setAttribute("y", 112 - h);
    m.setAttribute("height", h);
    var col = t < 20 ? "var(--cold)" : "var(--hot)";
    $("bulb").setAttribute("fill", col);
    m.style.fill = col;
  }
  function start() {
    state = fresh();
    state.deck = buildDeck();
    sfx.start();
    show("play");
    renderRound();
  }
  function renderRound() {
    var it = state.deck[state.i];
    state.stage = "answer";
    $("rNum").textContent = state.i + 1;
    $("score").textContent = state.score;
    $("streak").textContent = state.streak;
    $("prog").style.width = (state.i / ROUNDS * 100) + "%";
    $("cName").textContent = it.n;
    $("cDesc").textContent = it.d;
    $("fb").hidden = true;
    $("predict").hidden = true;
    $("answers").hidden = false;
    $("keys").hidden = false;
    setMood($("mascotHolder"), "idle");
    setTemp(20);
    var c = $("card"); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
    $("endoBtn").focus({ preventScroll: true });
  }
  function answer(guess) {
    if (state.stage !== "answer") return;
    var it = state.deck[state.i];
    var ok = guess === it.t;
    var pts = 0;
    if (ok) {
      state.streak++; state.correct++;
      state.best = Math.max(state.best, state.streak);
      pts = 10 + (state.streak >= 3 ? 5 : 0);
      state.score += pts;
      if (state.streak >= 3) sfx.streak(); else sfx.right();
    } else {
      state.streak = 0;
      state.missed.push(it);
      sfx.wrong();
    }
    state.ok = ok; state.pts = pts; state.predOk = null;
    $("score").textContent = state.score;
    $("streak").textContent = state.streak;
    $("answers").hidden = true;
    $("keys").hidden = true;
    if (it.p) {
      state.stage = "predict";
      var pr = $("predict"); pr.hidden = false; pr.classList.remove("pop"); void pr.offsetWidth; pr.classList.add("pop");
      setTimeout(sfx.ask, 380);
      pr.querySelector("button").focus({ preventScroll: true });
    } else {
      reveal();
    }
  }
  function predict(choice) {
    if (state.stage !== "predict") return;
    var it = state.deck[state.i];
    state.predTotal++;
    state.predOk = choice === it.p;
    if (state.predOk) { state.predRight++; state.score += 5; state.picked = choice; setTimeout(sfx.bonus, 150); }
    else { state.picked = choice; }
    $("score").textContent = state.score;
    $("predict").hidden = true;
    reveal();
  }
  function reveal() {
    var it = state.deck[state.i];
    state.stage = "feedback";
    $("prog").style.width = ((state.i + 1) / ROUNDS * 100) + "%";
    var temp = it.p ? PRED[it.p].t : (it.t === "endo" ? 9 : 31);
    setMood($("mascotHolder"), it.t === "endo" ? "cold" : "hot");
    setTemp(temp);
    setTimeout(it.t === "endo" ? sfx.cold : sfx.hot, 200);

    var v = $("verdict");
    v.textContent = state.ok ? "Nailed it!" : "Not quite";
    v.className = "verdict " + (state.ok ? "ok" : "no");
    var bits = [];
    if (state.ok) bits.push("+" + state.pts + " points" + (state.streak >= 3 ? " (streak bonus)" : ""));
    else bits.push("No points for heat in or out");
    if (state.predOk === true) bits.push("+5 for the thermometer");
    $("points").textContent = bits.join(" · ");

    var ft = $("fbType");
    ft.className = "fb-type " + it.t;
    ft.textContent = it.t === "endo"
      ? "Endothermic: heat goes in, the surroundings get colder."
      : "Exothermic: heat goes out, the surroundings get warmer.";
    $("fbWhy").textContent = it.w;

    var pl = $("predLine");
    if (it.p) {
      pl.hidden = false;
      pl.textContent = "Thermometer bonus: you picked " + PRED[state.picked].label + ". " +
        (state.predOk ? "Correct! " : "In a typical demo it is " + PRED[it.p].label + ". ") + it.pn;
    } else {
      pl.hidden = true;
    }
    drawDiagram(it.t);
    var fb = $("fb"); fb.hidden = false; fb.classList.remove("pop"); void fb.offsetWidth; fb.classList.add("pop");
    $("nextBtn").textContent = state.i === ROUNDS - 1 ? "See my results" : "Next reaction";
    $("nextBtn").focus({ preventScroll: true });
  }
  function drawDiagram(type) {
    var endo = type === "endo";
    var yR = endo ? 88 : 36, yP = endo ? 36 : 88;
    var col = endo ? "var(--cold)" : "var(--hot)";
    $("diagram").innerHTML =
      '<line x1="22" y1="8" x2="22" y2="116" stroke="var(--line)" stroke-width="2"/>' +
      '<text x="4" y="12" transform="rotate(-90 12 62)" text-anchor="middle" style="font-size:10px">ENERGY</text>' +
      '<line class="lvl" x1="34" y1="' + yR + '" x2="78" y2="' + yR + '"/>' +
      '<line class="lvl" x1="118" y1="' + yP + '" x2="162" y2="' + yP + '"/>' +
      '<path class="arrow" stroke="' + col + '" d="M78 ' + yR + ' C 98 ' + yR + ', 98 ' + yP + ', 118 ' + yP + '"/>' +
      '<text x="56" y="' + (yR + (endo ? 16 : -8)) + '" text-anchor="middle">reactants</text>' +
      '<text x="140" y="' + (yP + (endo ? -8 : 16)) + '" text-anchor="middle">products</text>' +
      '<text x="96" y="124" text-anchor="middle" style="fill:' + col + ';font-size:12px">' + (endo ? "ΔH > 0, energy absorbed" : "ΔH < 0, energy released") + '</text>';
  }
  var RANKS = [
    [10, "Nobel-level Chemist", "Perfect run. You can feel which way the heat is flowing."],
    [8, "Lab Legend", "Very strong. Check the missed ones below and you will be at a perfect score."],
    [6, "Bunsen Burner Pro", "Solid grasp of the idea. A few tricky ones slipped through."],
    [4, "Junior Chemist", "You are getting there. Remember: endo means heat goes in and things get cold."],
    [0, "Lab Assistant", "Everyone starts here. Read the explanations below and give it another go."]
  ];
  function finish() {
    show("end");
    $("finalScore").textContent = state.score;
    var r = RANKS.filter(function (x) { return state.correct >= x[0]; })[0];
    $("rank").textContent = r[1];
    var msg = state.correct + " of " + ROUNDS + " correct. Longest streak: " + state.best + ".";
    if (state.predTotal) msg += " Thermometer bonus: " + state.predRight + " of " + state.predTotal + ".";
    $("endMsg").textContent = msg + " " + r[2];
    (state.correct >= 6 ? sfx.win : sfx.lose)();
    setMood($("endMascot"), "happy");
    var ul = $("missed"); ul.innerHTML = "";
    state.missed.forEach(function (it) {
      var li = document.createElement("li");
      var b = document.createElement("b"); b.textContent = it.n + " ";
      var tag = document.createElement("span"); tag.className = "tag " + it.t; tag.textContent = it.t === "endo" ? "endothermic" : "exothermic";
      var p = document.createElement("div"); p.textContent = it.w;
      li.appendChild(b); li.appendChild(tag); li.appendChild(p);
      ul.appendChild(li);
    });
    $("missedWrap").hidden = state.missed.length === 0;
    window.scrollTo(0, 0);
  }
  function next() {
    if (state.stage !== "feedback") return;
    sfx.click();
    state.i++;
    if (state.i >= ROUNDS) finish(); else renderRound();
  }
  $("playBtn").addEventListener("click", start);
  $("againBtn").addEventListener("click", start);
  $("endoBtn").addEventListener("click", function () { answer("endo"); });
  $("exoBtn").addEventListener("click", function () { answer("exo"); });
  $("nextBtn").addEventListener("click", next);
  Array.prototype.forEach.call($("pgrid").querySelectorAll("button"), function (b) {
    b.addEventListener("click", function () { predict(b.getAttribute("data-p")); });
  });
  var PKEYS = { "1": "bigdrop", "2": "smalldrop", "3": "smallrise", "4": "bigrise" };
  document.addEventListener("keydown", function (e) {
    if ($("play").hidden) return;
    if (state.stage === "answer") {
      if (e.key === "ArrowLeft") answer("endo");
      else if (e.key === "ArrowRight") answer("exo");
    } else if (state.stage === "predict" && PKEYS[e.key]) {
      predict(PKEYS[e.key]);
    }
  });
})();
