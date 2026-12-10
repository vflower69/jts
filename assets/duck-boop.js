if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
      "use strict";

      /* ---------- SVG critters ---------- */
      /* Silly accessories a duck may show up wearing. Fashion is not optional. */
      var ACCESSORIES = [
        "", /* plain duck, living its truth */
        '<path d="M52 22 L70 2 L88 22 Z" fill="#ff5d8f" stroke="#d63a6e" stroke-width="1.6" stroke-linejoin="round"/><circle cx="70" cy="3" r="3.4" fill="#ffd93b" stroke="#f2b705" stroke-width="1.2"/><path d="M52 22 h36" stroke="#d63a6e" stroke-width="2.4" stroke-linecap="round"/>', /* party hat */
        '<g stroke="#263238" stroke-width="2.6" fill="#263238"><rect x="52" y="26" width="15" height="11" rx="3"/><rect x="73" y="26" width="15" height="11" rx="3"/><path d="M67 30 h6" fill="none"/></g>', /* sunglasses */
        '<path d="M54 20 Q58 6 64 16 Q68 4 74 15 Q79 6 84 19 Q76 13 66 14 Q58 15 54 20 Z" fill="#ff5252" stroke="#c62828" stroke-width="1.4" stroke-linejoin="round"/>', /* mohawk */
        '<path d="M60 47 q5 4 10 0 M80 47 q5 4 10 0" stroke="#263238" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M70 49 q5 5 10 0" stroke="#263238" stroke-width="2.2" fill="none" stroke-linecap="round"/>', /* moustache under the beak */
        '<rect x="56" y="8" width="26" height="13" rx="2" fill="#37474f"/><rect x="50" y="19" width="38" height="4.5" rx="2.2" fill="#263238"/><rect x="56" y="16" width="26" height="3.4" fill="#ffb400"/>' /* tiny top hat */
      ];
      function duckSVG(golden, accessory) {
        var body = golden ? "#ffcf3f" : "#ffd93b";
        var shade = golden ? "#f0a500" : "#f2b705";
        var crown = golden
          ? '<path d="M56 12 L61 4 L67 11 L73 3 L79 12 L84 6 L85 18 L55 18 Z" fill="#ff8a00" stroke="#d96f00" stroke-width="1.6" stroke-linejoin="round"/>'
          : "";
        var extra = golden ? crown : (ACCESSORIES[accessory || 0] || "");
        return '<svg viewBox="0 0 100 100" aria-hidden="true">'
          + '<path d="M14 58 Q2 50 8 40 Q18 46 22 54 Z" fill="' + shade + '"/>' /* tail */
          + '<ellipse cx="46" cy="66" rx="31" ry="23" fill="' + body + '"/>' /* body */
          + '<ellipse cx="42" cy="68" rx="15" ry="10" fill="' + shade + '" transform="rotate(-18 42 68)"/>' /* wing */
          + '<circle cx="66" cy="36" r="18" fill="' + body + '"/>' /* head */
          + extra
          + '<ellipse cx="83" cy="41" rx="10" ry="6" fill="#ff8a1e"/>' /* beak */
          + '<path d="M74 41 h17" stroke="#e06f00" stroke-width="1.6" stroke-linecap="round"/>'
          + '<circle cx="70" cy="32" r="3.4" fill="#263238"/>' /* eye */
          + '<circle cx="71.4" cy="30.6" r="1.2" fill="#fff"/>'
          + '<circle cx="60" cy="42" r="3.6" fill="#ffb3a0" opacity="0.8"/>' /* blush */
          + '</svg>';
      }
      var DISCO_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true">'
        + '<path d="M14 58 Q2 50 8 40 Q18 46 22 54 Z" fill="#c2185b"/>'
        + '<ellipse cx="46" cy="66" rx="31" ry="23" fill="#ff5d8f"/>'
        + '<ellipse cx="42" cy="68" rx="15" ry="10" fill="#c2185b" transform="rotate(-18 42 68)"/>'
        + '<circle cx="66" cy="36" r="18" fill="#ff5d8f"/>'
        + '<path d="M50 24 a20 20 0 0 1 40 0 l-4 2 a15 15 0 0 0 -32 0 Z" fill="#4a148c"/>' /* afro */
        + '<circle cx="66" cy="12" r="7" fill="#b0bec5" stroke="#78909c" stroke-width="1.4"/>' /* mirror ball */
        + '<path d="M60 8 l3 3 M72 8 l-3 3 M66 4 v4" stroke="#78909c" stroke-width="1.2"/>'
        + '<g stroke="#263238" stroke-width="2.6" fill="#263238"><rect x="52" y="27" width="15" height="11" rx="3"/><rect x="73" y="27" width="15" height="11" rx="3"/><path d="M67 31 h6" fill="none"/></g>'
        + '<ellipse cx="83" cy="42" rx="10" ry="6" fill="#ff8a1e"/>'
        + '<path d="M74 42 h17" stroke="#e06f00" stroke-width="1.6" stroke-linecap="round"/>'
        + '<path d="M30 82 l6 -5 6 5 6 -5 6 5" fill="none" stroke="#ffd93b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' /* gold chain */
        + '</svg>';
      var EGG_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true">'
        + '<path d="M50 5 C63 5 78 32 78 57 C78 78 65 93 50 93 C35 93 22 78 22 57 C22 32 37 5 50 5 Z" fill="#fff7e8" stroke="#e0c491" stroke-width="2.5"/>'
        + '<ellipse cx="38" cy="34" rx="8" ry="13" fill="#ffffff" opacity="0.65" transform="rotate(-14 38 34)"/>' /* shell shine */
        + '<circle cx="62" cy="66" r="2.4" fill="#ecd3a3"/>' /* speckles */
        + '<circle cx="40" cy="76" r="1.9" fill="#ecd3a3"/>'
        + '<circle cx="56" cy="82" r="1.6" fill="#ecd3a3"/>'
        + '<circle cx="68" cy="50" r="1.8" fill="#ecd3a3"/>'
        + '<path d="M30 46 l7 5 7-6 7 6 7-6 7 5" fill="none" stroke="#c9a86a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' /* hairline crack — handle with care */
        + '</svg>';

      /* ---------- Sound engine (all synthesized, no audio files) ---------- */
      var audioCtx = null, master = null, noiseBuf = null, muted = false;
      function ac() {
        if (!audioCtx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          audioCtx = new AC();
          master = audioCtx.createGain();
          master.gain.value = muted ? 0 : 0.9;
          master.connect(audioCtx.destination);
          noiseBuf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.6, audioCtx.sampleRate);
          var d = noiseBuf.getChannelData(0);
          for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (audioCtx.state === "suspended") audioCtx.resume();
        return audioCtx;
      }
      function tone(o) {
        var ctx = ac(); if (!ctx || muted) return;
        var t0 = ctx.currentTime + (o.when || 0);
        var osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t0);
        if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(o.f2, 1), t0 + o.t);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(o.v || 0.2, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.t);
        osc.connect(g); g.connect(master);
        osc.start(t0); osc.stop(t0 + o.t + 0.05);
      }
      function noise(o) {
        var ctx = ac(); if (!ctx || muted) return;
        var t0 = ctx.currentTime + (o.when || 0);
        var src = ctx.createBufferSource(); src.buffer = noiseBuf;
        var flt = ctx.createBiquadFilter(); flt.type = "lowpass";
        flt.frequency.setValueAtTime(o.ff || 900, t0);
        if (o.ff2) flt.frequency.exponentialRampToValueAtTime(Math.max(o.ff2, 20), t0 + o.t);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(o.v || 0.3, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.t);
        src.connect(flt); flt.connect(g); g.connect(master);
        src.start(t0); src.stop(t0 + o.t + 0.05);
      }
      var sfx = {
        click:  function () { tone({ f: 620, f2: 480, t: 0.06, type: "triangle", v: 0.12 }); },
        pop:    function () { tone({ f: 420, f2: 880, t: 0.07, type: "sine", v: 0.05 }); },
        squeak: function () {
          tone({ f: 640, f2: 1480, t: 0.08, type: "square", v: 0.055 });
          tone({ f: 1350, f2: 620, t: 0.1, type: "square", v: 0.05, when: 0.075 });
        },
        boop:   function () {
          /* A soft boop: a gentle, round little blip that floats up and
             melts away. No thump, no smack — just a friendly tap. */
          tone({ f: 540, f2: 980, t: 0.15, type: "sine", v: 0.2 });
          tone({ f: 1080, f2: 1620, t: 0.11, type: "sine", v: 0.05, when: 0.02 });
        },
        golden: function () {
          var notes = [987, 1318, 1760];
          for (var i = 0; i < notes.length; i++) tone({ f: notes[i], t: 0.16, type: "triangle", v: 0.16, when: i * 0.055 });
          sfx.squeak();
        },
        disco:  function () {
          var riff = [392, 392, 523, 392, 659, 784, 659, 523];
          for (var i = 0; i < riff.length; i++) tone({ f: riff[i], t: 0.11, type: "sawtooth", v: 0.07, when: i * 0.07 });
          tone({ f: 1568, t: 0.3, type: "triangle", v: 0.14, when: 0.56 });
        },
        horn:   function () { /* party horn: the official sound of SILLY MODE */
          tone({ f: 466, f2: 466, t: 0.34, type: "sawtooth", v: 0.12 });
          tone({ f: 470, f2: 452, t: 0.34, type: "square", v: 0.05 });
          noise({ t: 0.3, ff: 1800, v: 0.05 });
        },
        whistle: function () { tone({ f: 2100, f2: 620, t: 0.28, type: "sine", v: 0.1 }); }, /* slide whistle of shame */
        boing:  function () { tone({ f: 140, f2: 720, t: 0.22, type: "sine", v: 0.16 }); tone({ f: 720, f2: 180, t: 0.2, type: "sine", v: 0.1, when: 0.2 }); },
        crack:  function () { /* eggshell snap, then a soft yolky splat */
          noise({ t: 0.07, ff: 2800, ff2: 800, v: 0.32 });
          tone({ f: 320, f2: 95, t: 0.16, type: "sine", v: 0.28 });
          noise({ t: 0.2, ff: 520, ff2: 150, v: 0.2, when: 0.05 });
        },
        thud:   function () { tone({ f: 170, f2: 90, t: 0.07, type: "sine", v: 0.1 }); noise({ t: 0.04, ff: 700, v: 0.05 }); },
        beep:   function () { tone({ f: 880, t: 0.09, type: "square", v: 0.1 }); },
        go:     function () { tone({ f: 1318, t: 0.22, type: "square", v: 0.12 }); tone({ f: 1760, t: 0.28, type: "triangle", v: 0.12, when: 0.02 }); },
        tick:   function () { tone({ f: 1174, t: 0.07, type: "square", v: 0.09 }); },
        jingle: function (good) {
          var seq = good ? [523, 659, 784, 1046, 1318] : [392, 370, 349, 311];
          for (var i = 0; i < seq.length; i++) tone({ f: seq[i], t: 0.22, type: "triangle", v: 0.16, when: i * 0.13 });
        }
      };

      /* ---------- Game state ---------- */
      var ROUND_MS = 45000;
      var board = document.getElementById("board");
      var stage = document.getElementById("stage");
      var flash = document.getElementById("flash");
      var tauntEl = document.getElementById("taunt");
      var scoreEl = document.getElementById("score");
      var bestEl = document.getElementById("best");
      var timeEl = document.getElementById("timeLeft");
      var timebar = document.getElementById("timebar");
      var streakPill = document.getElementById("streakPill");
      var streakVal = document.getElementById("streakVal");
      var sillyPill = document.getElementById("sillyPill");
      var sillybar = document.getElementById("sillybar");
      var sillybarWrap = document.getElementById("sillybarWrap");
      var startPanel = document.getElementById("startPanel");
      var endPanel = document.getElementById("endPanel");
      var bigCount = document.getElementById("bigCount");

      var holes = [];
      var state = "idle"; /* idle | countdown | playing | over */
      var score = 0, best = 0, streak = 0, bestStreak = 0, bonked = 0, eggsHit = 0;
      var endTime = 0, lastSpawn = 0, lastBeepSec = -1, tickTimer = null;
      var timeouts = [];
      var silly = 0;              /* silliness meter, 0..100 */
      var SILLY_NEED = 100;
      var sillyUntil = 0;         /* performance.now() timestamp when SILLY MODE ends */
      function sillyActive() { return performance.now() < sillyUntil; }
      function sillyMult() { return sillyActive() ? 2 : 1; }

      function later(fn, ms) { var id = setTimeout(fn, ms); timeouts.push(id); return id; }
      function clearTimers() {
        timeouts.forEach(clearTimeout); timeouts = [];
        if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
        holes.forEach(function (h) { if (h.retractId) { clearTimeout(h.retractId); h.retractId = null; } });
      }
      function mult() { return streak >= 12 ? 3 : streak >= 6 ? 2 : 1; }
      function lerp(a, b, p) { return a + (b - a) * p; }
      function rand(a, b) { return a + Math.random() * (b - a); }
      function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

      /* ---------- Build board ---------- */
      for (var i = 0; i < 9; i++) {
        (function (idx) {
          var hole = document.createElement("div");
          hole.className = "hole";
          hole.setAttribute("role", "button");
          hole.setAttribute("aria-label", "Pool " + (idx + 1));
          hole.innerHTML =
            '<div class="clip"><div class="pool"></div><div class="duck"></div><div class="pool-rim"></div></div>' +
            '<div class="fx"></div>' +
            '<span class="key-hint">' + (idx + 1) + "</span>";
          board.appendChild(hole);
          var rec = {
            el: hole,
            duckEl: hole.querySelector(".duck"),
            fxEl: hole.querySelector(".fx"),
            state: "empty", type: null, retractId: null
          };
          holes.push(rec);
          hole.addEventListener("pointerdown", function (e) {
            e.preventDefault();
            onHoleTap(rec);
          });
        })(i);
      }
      document.querySelectorAll("[data-icon]").forEach(function (slot) {
        var kind = slot.getAttribute("data-icon");
        slot.innerHTML = kind === "egg" ? EGG_SVG : kind === "disco" ? DISCO_SVG : duckSVG(kind === "gold", kind === "duck" ? 1 : 0);
      });
      document.getElementById("skyDuck").innerHTML = duckSVG(false, 2); /* the sky duck wears shades, obviously */

      /* ---------- Auto-fit: size the board to the window ---------- */
      var boardEl = document.getElementById("board");
      function fitBoard() {
        var sceneEl = document.querySelector(".scene");
        var controlsEl = document.querySelector(".controls");
        var stageStyle = getComputedStyle(stage);
        /* Stage padding plus its 3px borders on each side. */
        var padX = parseFloat(stageStyle.paddingLeft) + parseFloat(stageStyle.paddingRight) + 6;
        var padY = parseFloat(stageStyle.paddingTop) + parseFloat(stageStyle.paddingBottom) + 6;

        /* Width first: the board fills the stage's inner width, so the holes
           stay large and tappable however wide the window is. (The old code
           measured the space below the stage's current on-screen position,
           which collapsed whenever a panel pushed the stage down the page.) */
        var availW = stage.clientWidth - padX - 2;

        /* Height cap: the board must also fit inside the window. Budget =
           window height minus the fixed chrome that shares the screen with
           the stage — scene padding, masthead, HUD, bars, taunt, the stage's
           own top margin, and the controls row below it. The start/end
           panels are deliberately excluded: they hide during play, and the
           board is sized for the playing layout, so showing a panel no
           longer shrinks the board into a small central cluster. */
        var used = 0;
        var sceneStyle = getComputedStyle(sceneEl);
        used += parseFloat(sceneStyle.paddingTop) + parseFloat(sceneStyle.paddingBottom);
        var sib = stage.previousElementSibling;
        while (sib) {
          var cs = getComputedStyle(sib);
          if (cs.position !== "absolute" && sib.id !== "startPanel" && sib.id !== "endPanel") {
            used += sib.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
          }
          sib = sib.previousElementSibling;
        }
        used += parseFloat(stageStyle.marginTop);
        if (controlsEl) {
          var ccs = getComputedStyle(controlsEl);
          used += controlsEl.offsetHeight + parseFloat(ccs.marginTop) + parseFloat(ccs.marginBottom);
        }
        var availH = window.innerHeight - used - padY;
        if (availH < 220) availH = 220;

        /* Board geometry: 3×3 holes at 1 : 0.86 aspect, so
           board height = 0.86 × board width + 0.28 × gap. Solve for width. */
        var gap = Math.min(16, Math.max(8, window.innerWidth * 0.026));
        var byHeight = (availH - 0.28 * gap) / 0.86;
        var w = Math.min(availW, Math.max(150, byHeight));
        boardEl.style.width = w + "px";
      }
      var fitQueued = false;
      function queueFit() {
        if (fitQueued) return;
        fitQueued = true;
        requestAnimationFrame(function () { fitQueued = false; fitBoard(); });
      }
      window.addEventListener("resize", queueFit);
      window.addEventListener("orientationchange", function () { setTimeout(queueFit, 60); });

      /* ---------- Taunts & praise ---------- */
      var TAUNTS = [
        "Too slow!", "Missed me!", "Quack! Nice try.", "My grandma boops faster.",
        "So close. So far.", "I pay no rent here.", "That pool is empty. Like your boop record.",
        "Waddle waddle… gone.", "You blinked. I left.", "Professional duck. Amateur booper.",
        "I have a tiny hat and zero fear.", "Boop denied. Appeal rejected.", "I dodged that in my sleep. I was asleep.",
        "Somewhere, a pond is laughing at you.", "My other pool is a jacuzzi.", "Certified boop-evader since Tuesday."
      ];
      var BONK_WORDS = ["BOOP!", "boop!", "SQUEAK!", "QUACK!", "BOOP!", "poof!", "boop!"];
      var PRAISE = { 6: "Heating up! ×2 points!", 12: "BOOP MACHINE! ×3 points!", 20: "The pond is filing a complaint.", 30: "Duck legend status: achieved." };
      function say(text) { tauntEl.textContent = text; }

      /* ---------- FX helpers ---------- */
      function popScore(hole, text, bad) {
        var s = document.createElement("span");
        s.className = "pop-score" + (bad ? " bad" : "");
        s.textContent = text;
        hole.fxEl.appendChild(s);
        setTimeout(function () { s.remove(); }, 800);
      }
      function burstStars(hole, n) {
        for (var k = 0; k < n; k++) {
          var st = document.createElement("span");
          st.className = "star";
          st.textContent = "✦";
          var ang = (Math.PI * 2 * k) / n + rand(-0.3, 0.3);
          var dist = rand(30, 58);
          st.style.setProperty("--dx", Math.cos(ang) * dist + "px");
          st.style.setProperty("--dy", Math.sin(ang) * dist - 14 + "px");
          hole.fxEl.appendChild(st);
          (function (el) { setTimeout(function () { el.remove(); }, 600); })(st);
        }
      }

      /* ---------- Spawning ---------- */
      function spawn(hole, elapsedP) {
        var r = Math.random();
        var type = "duck";
        if (elapsedP > 0.12 && r < 0.13) type = "egg";
        else if (elapsedP > 0.3 && r < 0.185) type = "disco";
        else if (r < 0.27) type = "gold";
        hole.type = type;
        hole.state = "up";
        /* In SILLY MODE every duck dresses up. Otherwise ~55% bother. */
        var accessory = sillyActive() || Math.random() < 0.55
          ? Math.floor(Math.random() * ACCESSORIES.length) : 0;
        hole.duckEl.innerHTML = type === "egg" ? EGG_SVG
          : type === "disco" ? DISCO_SVG
          : duckSVG(type === "gold", accessory);
        hole.el.classList.remove("bonked", "splat");
        hole.el.classList.add("up");
        hole.el.classList.toggle("wobble", type === "egg");
        hole.el.classList.toggle("disco", type === "disco");
        if (type === "disco") { sfx.disco(); say("DISCO DUCK! Groove it for 10 points!"); }
        else sfx.pop();
        var upTime = lerp(1180, 640, elapsedP) * rand(0.85, 1.15);
        if (type === "gold") upTime *= 0.72;
        if (type === "disco") upTime *= 0.85;
        hole.retractId = setTimeout(function () { retract(hole, true); }, upTime);
      }
      function retract(hole, escaped) {
        if (hole.state !== "up") return;
        if (hole.retractId) { clearTimeout(hole.retractId); hole.retractId = null; }
        var wasType = hole.type;
        hole.state = "down";
        hole.el.classList.remove("up", "wobble", "disco");
        if (escaped && (wasType === "duck" || wasType === "gold" || wasType === "disco") && state === "playing") {
          if (streak >= 6) { say(pick(TAUNTS)); sfx.whistle(); }
          else if (streak >= 4) say(pick(TAUNTS));
          streak = 0;
          updateHUD();
        }
        later(function () {
          if (hole.state === "down") { hole.state = "empty"; hole.type = null; hole.el.classList.remove("bonked", "splat"); }
        }, 190);
      }

      /* ---------- Booping ---------- */
      function onHoleTap(hole) {
        if (state !== "playing") return;
        if (hole.state !== "up") { sfx.thud(); return; }
        if (hole.retractId) { clearTimeout(hole.retractId); hole.retractId = null; }
        hole.state = "hit";
        hole.el.classList.remove("wobble");

        if (hole.type === "egg") {
          eggsHit++;
          score = Math.max(0, score - 5);
          streak = 0;
          silly = Math.max(0, silly - 30); /* cracked eggs are famously un-silly */
          hole.el.classList.add("splat");
          sfx.crack();
          popScore(hole, "−5  SPLAT", true);
          burstStars(hole, 5);
          stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
          flash.classList.add("on");
          setTimeout(function () { flash.classList.remove("on"); }, 180);
          say(pick(["You cracked the egg. THE EGG.", "Splat. The ducks are cackling.", "Egg booped. Yolk everywhere. Points: gone."]));
        } else {
          var golden = hole.type === "gold";
          var disco = hole.type === "disco";
          var base = disco ? 10 : golden ? 5 : 1;
          var pts = base * mult() * sillyMult();
          score += pts;
          streak++;
          bestStreak = Math.max(bestStreak, streak);
          bonked++;
          hole.el.classList.add("bonked");
          hole.el.classList.remove("disco");
          sfx.boop();
          if (disco) { sfx.disco(); addSilly(30); }
          else if (golden) { sfx.golden(); addSilly(16); }
          else { sfx.squeak(); addSilly(8); }
          popScore(hole, pick(BONK_WORDS) + " +" + pts, false);
          burstStars(hole, disco ? 12 : golden ? 8 : 5);
          if (disco) say(pick(["STAYIN' ALIVE! +10 groove points!", "The disco duck has been booped. The funk lives on.", "Groove: gently paused. Points: secured."]));
          else if (PRAISE[streak]) say(PRAISE[streak]);
        }
        updateHUD();
        later(function () {
          hole.el.classList.remove("up");
          later(function () {
            if (hole.state === "hit") { hole.state = "empty"; hole.type = null; hole.el.classList.remove("bonked", "splat"); }
          }, 170);
        }, 150);
      }

      /* ---------- HUD ---------- */
      function updateHUD() {
        scoreEl.textContent = score;
        bestEl.textContent = best;
        var m = mult();
        streakVal.textContent = streak + " · ×" + m;
        streakPill.classList.toggle("on", streak >= 3);
        updateSillyUI();
      }
      function updateSillyUI() {
        var active = sillyActive();
        sillybar.style.width = (active ? 100 : Math.min(100, silly)) + "%";
        sillybarWrap.classList.toggle("full", active || silly >= SILLY_NEED - 20);
        sillyPill.classList.toggle("on", active);
        stage.classList.toggle("silly", active && state === "playing");
      }
      function addSilly(n) {
        if (sillyActive()) { sillyUntil += 350; return; } /* every boop extends the silliness a touch */
        silly += n;
        if (silly >= SILLY_NEED) {
          silly = 0;
          sillyUntil = performance.now() + 7000;
          sfx.horn();
          sfx.boing();
          say("SILLY MODE!! Double points! Maximum wobble! The ducks are terrified!");
          stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
          holes.forEach(function (h) { if (h.state === "up") burstStars(h, 4); });
        }
        updateSillyUI();
      }

      /* ---------- Game flow ---------- */
      function startGame() {
        ac();
        clearTimers();
        holes.forEach(function (h) {
          h.state = "empty"; h.type = null;
          h.el.classList.remove("up", "bonked", "splat", "wobble", "disco");
        });
        stage.classList.remove("silly");
        score = 0; streak = 0; bestStreak = 0; bonked = 0; eggsHit = 0;
        silly = 0; sillyUntil = 0;
        lastBeepSec = -1;
        updateHUD();
        timeEl.textContent = Math.ceil(ROUND_MS / 1000);
        timebar.style.width = "100%";
        timebar.classList.remove("low");
        startPanel.hidden = true;
        endPanel.hidden = true;
        queueFit();
        say("Get ready… the ducks are restless.");
        state = "countdown";
        var steps = ["3", "2", "1", "BOOP!"];
        steps.forEach(function (txt, k) {
          later(function () {
            bigCount.hidden = false;
            bigCount.textContent = txt;
            bigCount.classList.remove("zoom"); void bigCount.offsetWidth; bigCount.classList.add("zoom");
            if (txt === "BOOP!") sfx.go(); else sfx.beep();
            if (k === steps.length - 1) {
              later(function () { bigCount.hidden = true; beginRound(); }, 480);
            }
          }, k * 620);
        });
      }
      function beginRound() {
        state = "playing";
        endTime = performance.now() + ROUND_MS;
        lastSpawn = 0;
        say(pick(["BOOP THE DUCKS!", "They're coming out of the pools!", "45 seconds. Be gentle. Be quick."]));
        tickTimer = setInterval(tick, 100);
        tick();
      }
      function tick() {
        var now = performance.now();
        var remaining = endTime - now;
        if (remaining <= 0) { endGame(); return; }
        var secs = Math.ceil(remaining / 1000);
        timeEl.textContent = secs;
        timebar.style.width = (remaining / ROUND_MS) * 100 + "%";
        timebar.classList.toggle("low", remaining < 10000);
        if (secs <= 5 && secs !== lastBeepSec) { lastBeepSec = secs; sfx.tick(); }
        if (stage.classList.contains("silly") !== sillyActive()) updateSillyUI();

        var elapsedP = 1 - remaining / ROUND_MS;
        var active = holes.filter(function (h) { return h.state === "up" || h.state === "hit"; }).length;
        var maxConcurrent = elapsedP < 0.33 ? 2 : elapsedP < 0.7 ? 3 : 4;
        var interval = lerp(820, 400, elapsedP);
        if (active < maxConcurrent && now - lastSpawn > interval) {
          var empty = holes.filter(function (h) { return h.state === "empty"; });
          if (empty.length) { spawn(pick(empty), elapsedP); lastSpawn = now; }
        }
      }
      function endGame() {
        state = "over";
        clearTimers();
        sillyUntil = 0;
        stage.classList.remove("silly");
        updateSillyUI();
        holes.forEach(function (h) {
          h.state = "empty"; h.type = null;
          h.el.classList.remove("up", "bonked", "splat", "wobble", "disco");
        });
        timeEl.textContent = "0";
        timebar.style.width = "0%";
        var isBest = score > best;
        if (isBest) best = score;
        updateHUD();
        document.getElementById("finalScore").textContent = score;
        document.getElementById("statBonked").textContent = bonked;
        document.getElementById("statStreak").textContent = bestStreak;
        document.getElementById("statEggs").textContent = eggsHit;
        document.getElementById("rating").textContent =
          score >= 120 ? "Supreme Overlord of Boopington" :
          score >= 90 ? "Legendary Duck Booper" :
          score >= 60 ? "Quack Attack Master" :
          score >= 35 ? "Certified Pond Menace" :
          score >= 15 ? "Duck Friend (reluctant)" :
                        "The ducks fear nothing. Yet.";
        document.getElementById("newBestSlot").innerHTML =
          isBest && score > 0 ? '<span class="new-best">New best score!</span>' : "";
        say(score >= 35 ? "The pools are safe. For now." : "The ducks have unionized. Try again.");
        sfx.jingle(score >= 35);
        endPanel.hidden = false;
        queueFit();
        endPanel.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        if (isBest && score >= 20 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) confetti();
      }
      function confetti() {
        var card = document.getElementById("endCard");
        var colors = ["#ff7847", "#ffb400", "#57c84b", "#6ec6f5", "#ff5d8f", "#ffd93b"];
        for (var k = 0; k < 42; k++) {
          var c = document.createElement("span");
          c.className = "confetti";
          c.style.left = Math.random() * 100 + "%";
          c.style.background = pick(colors);
          c.style.animationDuration = rand(1.1, 2.2) + "s";
          c.style.animationDelay = rand(0, 0.5) + "s";
          c.style.transform = "rotate(" + rand(0, 180) + "deg)";
          card.appendChild(c);
          (function (el) { setTimeout(function () { el.remove(); }, 3000); })(c);
        }
      }

      /* ---------- Controls ---------- */
      var soundBtn = document.getElementById("soundBtn");
      function renderSoundBtn() {
        soundBtn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
          + '<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/>'
          + (muted
              ? '<line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/>'
              : '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/>')
          + "</svg><span>" + (muted ? "Sound off" : "Sound on") + "</span>";
        soundBtn.setAttribute("aria-pressed", String(!muted));
      }
      soundBtn.addEventListener("click", function () {
        muted = !muted;
        if (master) master.gain.value = muted ? 0 : 0.9;
        renderSoundBtn();
        if (!muted) sfx.click();
      });
      renderSoundBtn();

      document.getElementById("playBtn").addEventListener("click", function () { sfx.click(); startGame(); });
      document.getElementById("againBtn").addEventListener("click", function () { sfx.click(); startGame(); });
      document.getElementById("restartBtn").addEventListener("click", function () {
        if (state === "idle") return;
        sfx.click();
        startGame();
      });
      document.addEventListener("keydown", function (e) {
        if (state !== "playing") return;
        var n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9) onHoleTap(holes[n - 1]);
      });

      updateHUD();
      queueFit();
      window.addEventListener("load", queueFit);