if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(function(){
  var TOTAL = 10;
  var LEVELS = ['Seed','Sprout','Sapling','Bush','Tree'];
  var OPS = [['add','Add'],['sub','Subtract'],['mul','Multiply'],['div','Divide'],['mix','Mixed']];
  var MAXN = [10,20,100,500,1000];
  var MULD = ['×1 and ×2 with small numbers','up to 5 × 5','up to 6 × 6','up to 10 × 10','up to 12 × 12'];
  var A_RANGE = [[1,2],[2,5],[2,6],[2,10],[2,12]];
  var B_RANGE = [[1,5],[2,5],[2,6],[2,10],[2,12]];
  var PRAISE = ['Nice!','Got it!','Yes!','Right on!','Great job!','Spot on!'];

  var state = {screen:'start', level:2, op:'add', qs:[], i:0, correct:0, streak:0, bestStreak:0,
               locked:false, picked:null, praise:'', grew:false, misses:[], timer:null};

  var app = document.getElementById('app');

  /* ---------- audio: everything is synthesized, no files ---------- */
  var audio = {ctx:null, on:true, music:false, speak:false};
  try {
    audio.on = localStorage.getItem('sproutsums.sound') !== 'off';
    audio.music = localStorage.getItem('sproutsums.music') === 'on';
    audio.speak = localStorage.getItem('sproutsums.speak') === 'on';
  } catch(e){}
  function remember(k,v){ try { localStorage.setItem('sproutsums.'+k, v); } catch(e){} }

  function ac(){
    if (!audio.on) return null;
    try {
      if (!audio.ctx){
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        audio.ctx = new C();
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return audio.ctx;
    } catch(e){ return null; }
  }
  function tone(f, t0, d, type, vol){
    var c = ac(); if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + d + 0.05);
    } catch(e){}
  }
  var SCALE = [261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880]; /* C major pentatonic: every note sounds good together */
  var sfx = {
    tap:function(){ tone(520,0,.06,'triangle',.12); },
    start:function(){ [0,2,4].forEach(function(n,k){ tone(SCALE[n],k*.09,.16,'triangle',.18); }); },
    right:function(s){ var i = Math.min(s,6); tone(SCALE[i],0,.18,'triangle',.22); tone(SCALE[i+2],.1,.3,'triangle',.22); },
    grow:function(){ tone(1000,0,.07,'sine',.1); tone(1400,.06,.12,'sine',.08); },
    wrong:function(){ tone(300,0,.18,'sine',.16); tone(220,.17,.32,'sine',.16); },
    combo:function(){ [0,2,4,7].forEach(function(n,k){ tone(SCALE[n],k*.07,.22,'square',.07); }); },
    finish:function(){ [2,4,5].forEach(function(n,k){ tone(SCALE[n],k*.12,.25,'triangle',.2); }); },
    bloom:function(){
      [0,2,4,5,7,9].forEach(function(n,k){ tone(SCALE[n],k*.09,.25,'triangle',.2); });
      tone(SCALE[9],.6,.8,'sine',.15); tone(SCALE[7],.6,.8,'sine',.12);
    }
  };

  /* gentle background tune: a slow random walk on the pentatonic scale */
  var mus = {t:null, i:4};
  function musicSync(){
    clearInterval(mus.t); mus.t = null;
    if (!(audio.on && audio.music)) return;
    mus.t = setInterval(function(){
      if (document.hidden || Math.random() < 0.2) return;
      mus.i = Math.max(0, Math.min(7, mus.i + rand(-2,2)));
      tone(SCALE[mus.i], 0, .9, 'sine', .05);
      if (mus.i % 2 === 0) tone(SCALE[mus.i]*2, .03, .5, 'triangle', .02);
    }, 560);
  }

  /* read-aloud */
  function spoken(q){
    var w = {add:'plus', sub:'minus', mul:'times', div:'divided by'}[q.op];
    return q.a+' '+w+' '+q.b+'?';
  }
  function say(text, force){
    if (!force && !audio.speak) return;
    try {
      var s = window.speechSynthesis; if (!s) return;
      s.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9; u.pitch = 1.1;
      s.speak(u);
    } catch(e){}
  }
  function syncTools(){
    [['snd','Sound',audio.on],['mus','Music',audio.music],['spk','Read aloud',audio.speak]].forEach(function(t){
      var b = document.querySelector('[data-action="'+t[0]+'"]'); if (!b) return;
      b.setAttribute('aria-pressed', String(t[2]));
      b.textContent = t[1]+' '+(t[2] ? 'on' : 'off');
    });
  }

  /* confetti */
  var cv = null, parts = [], raf = 0;
  function confetti(n){
    try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch(e){}
    if (!cv){
      cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden','true');
      cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';
      document.body.appendChild(cv);
    }
    var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
    var cs = getComputedStyle(document.documentElement);
    var cols = ['--leaf','--sun','--pot','--good','--bad'].map(function(k){ return cs.getPropertyValue(k).trim(); });
    for (var i=0;i<n;i++){
      parts.push({x:w*(0.2+Math.random()*0.6), y:h*0.35, vx:(Math.random()-.5)*9, vy:-Math.random()*9-3,
                  r:4+Math.random()*5, c:cols[i%cols.length], a:Math.random()*6, va:(Math.random()-.5)*.4, life:0});
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(){
    var ctx = cv.getContext('2d');
    ctx.clearRect(0,0,cv.width,cv.height);
    parts = parts.filter(function(p){ return p.life < 150 && p.y < cv.height+20; });
    parts.forEach(function(p){
      p.life++; p.vy += .28; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a);
      ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1-p.life/150);
      ctx.fillRect(-p.r, -p.r/2, p.r*2, p.r);
      ctx.restore();
    });
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = 0; ctx.clearRect(0,0,cv.width,cv.height); }
  }

  function rand(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
  function shuffle(arr){
    var a = arr.slice();
    for (var i=a.length-1;i>0;i--){ var j=rand(0,i); var t=a[i]; a[i]=a[j]; a[j]=t; }
    return a;
  }

  /* ---------- questions ---------- */
  function makeQuestion(level, op){
    var L = level-1, a, b, ans, text, kind = op;
    if (op === 'mix') kind = ['add','sub','mul','div'][rand(0,3)];
    if (kind === 'add'){
      var total = rand(2, MAXN[L]); a = rand(1, total-1); b = total-a; ans = total; text = a+' + '+b;
    } else if (kind === 'sub'){
      a = rand(2, MAXN[L]); b = rand(1, a-1); ans = a-b; text = a+' − '+b;
    } else if (kind === 'mul'){
      a = rand(A_RANGE[L][0], A_RANGE[L][1]); b = rand(B_RANGE[L][0], B_RANGE[L][1]);
      if (Math.random() < 0.5){ var t=a; a=b; b=t; }
      ans = a*b; text = a+' × '+b;
    } else {
      var d = rand(A_RANGE[L][0], A_RANGE[L][1]), qn = rand(B_RANGE[L][0], B_RANGE[L][1]);
      a = d*qn; b = d; ans = qn; text = a+' ÷ '+b;
    }
    return {op:kind, a:a, b:b, ans:ans, text:text, choices:makeChoices(kind,a,b,ans)};
  }

  function makeChoices(op,a,b,ans){
    var c = [ans+1, ans-1, ans+2, ans-2, ans+10, ans-10];
    if (op==='mul') c.push(ans+a, ans-a, ans+b, ans-b);
    if (op==='add') c.push(Math.abs(a-b));
    if (op==='sub') c.push(a+b);
    if (op==='div') c.push(b);
    var uniq = [];
    c.forEach(function(v){ if (v>=0 && v!==ans && uniq.indexOf(v)<0) uniq.push(v); });
    var out = shuffle(uniq).slice(0,3);
    while (out.length<3){
      var v = ans+rand(3,9);
      if (out.indexOf(v)<0 && v!==ans) out.push(v);
    }
    return shuffle([ans].concat(out));
  }

  function makeRound(level, op){
    var seen = {}, qs = [];
    while (qs.length < TOTAL){
      var q = null, tries = 0;
      do { q = makeQuestion(level, op); tries++; } while (seen[q.text] && tries < 40);
      seen[q.text] = true;
      qs.push(q);
    }
    return qs;
  }

  /* ---------- pictures ---------- */
  function dotsSvg(classes, perRow, label){
    var cell = 20, r = 7, rows = Math.ceil(classes.length/perRow), w = perRow*cell, h = rows*cell;
    var circles = classes.map(function(c,i){
      return '<circle class="'+c+'" cx="'+((i%perRow)*cell+cell/2)+'" cy="'+(Math.floor(i/perRow)*cell+cell/2)+'" r="'+r+'"/>';
    }).join('');
    return '<svg class="dots" viewBox="0 0 '+w+' '+h+'" style="width:'+Math.min(w,320)+'px" role="img" aria-label="'+label+'">'+circles+'</svg>';
  }
  function repeat(cls, n){ var a=[]; for (var i=0;i<n;i++) a.push(cls); return a; }

  function plant(n, pop, sun){
    var base = 190, step = 14, top = base - 8 - n*step, s = '';
    s += '<svg class="plant" viewBox="0 0 120 220" role="img" aria-label="Your plant has grown '+n+' of '+TOTAL+' steps">';
    if (sun){
      var rays = '';
      for (var r=0;r<8;r++){
        var an = r*Math.PI/4;
        rays += '<line x1="'+(98+Math.cos(an)*13)+'" y1="'+(22+Math.sin(an)*13)+'" x2="'+(98+Math.cos(an)*18)+'" y2="'+(22+Math.sin(an)*18)+'" style="stroke:var(--sun);stroke-width:3;stroke-linecap:round"/>';
      }
      s += '<g class="sun">'+rays+'<circle cx="98" cy="22" r="9" style="fill:var(--sun)"/></g>';
    }
    s += '<line class="stem" x1="60" y1="'+base+'" x2="60" y2="'+top+'" style="stroke:var(--leaf);stroke-width:4;stroke-linecap:round"/>';
    for (var k=1;k<=n;k++){
      var y = base - k*step + 2, left = (k%2===1), cx = left ? 46 : 74, rot = left ? -28 : 28;
      var inner = '<ellipse class="leaf" cx="'+cx+'" cy="'+y+'" rx="14" ry="5.5" transform="rotate('+rot+' '+cx+' '+y+')"/>';
      s += (pop && k===n) ? '<g class="pop">'+inner+'</g>' : inner;
    }
    if (n >= TOTAL){
      var f = '';
      for (var p=0;p<6;p++){
        var ang = p*Math.PI/3;
        f += '<circle class="petal" cx="'+(60+Math.cos(ang)*9)+'" cy="'+(top-2+Math.sin(ang)*9)+'" r="6.5"/>';
      }
      f += '<circle class="core" cx="60" cy="'+(top-2)+'" r="5.5"/>';
      s += pop ? '<g class="pop">'+f+'</g>' : f;
    } else {
      s += '<ellipse class="leaf" cx="60" cy="'+(top-3)+'" rx="4.5" ry="8"/>';
    }
    s += '<rect class="pot" x="30" y="184" width="60" height="9" rx="3"/>';
    s += '<path class="pot" d="M35 193 H85 L79 216 H41 Z" style="opacity:.88"/>';
    s += '</svg>';
    return s;
  }

  function star(on){
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="'+(on?'on':'off')+'" points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"/></svg>';
  }

  /* ---------- explanations for a missed question ---------- */
  function explain(q){
    var a=q.a, b=q.b, ans=q.ans, tens, ones, s1;
    if (q.op==='add'){
      if (a+b <= 20){
        var cls = repeat('d1',a).concat(repeat('d2',b));
        return {visual: dotsSvg(cls,10,a+' dots and '+b+' dots, '+ans+' in all'),
                text: 'Start with '+a+' and add '+b+' more. Together that is '+ans+'.'};
      }
      tens = b - b%10; ones = b%10;
      if (tens>0 && ones>0){
        s1 = a + tens;
        return {visual:'', text: 'Add the tens first: '+a+' + '+tens+' = '+s1+'. Then add the ones: '+s1+' + '+ones+' = '+ans+'.'};
      }
      return {visual:'', text:'Start at '+a+' and count up '+b+'. You land on '+ans+'.'};
    }
    if (q.op==='sub'){
      if (a <= 20){
        var cl = repeat('d1',a-b).concat(repeat('gone',b));
        return {visual: dotsSvg(cl,10,a+' dots with '+b+' taken away, '+ans+' left'),
                text: 'Start with '+a+' and take away '+b+' (the empty circles). '+ans+' are left.'};
      }
      tens = b - b%10; ones = b%10;
      if (tens>0 && ones>0){
        s1 = a - tens;
        return {visual:'', text:'Take away the tens first: '+a+' − '+tens+' = '+s1+'. Then take away the ones: '+s1+' − '+ones+' = '+ans+'.'};
      }
      return {visual:'', text:'Start at '+a+' and count back '+b+'. You land on '+ans+'.'};
    }
    if (q.op==='mul'){
      return {visual: dotsSvg(repeat('d1',a*b), b, a+' rows of '+b+' dots'),
              text: a+' rows of '+b+' make '+ans+', so '+a+' × '+b+' = '+ans+'.'};
    }
    return {visual: dotsSvg(repeat('d1',a), b, a+' dots in rows of '+b),
            text: 'Put '+a+' into rows of '+b+'. You get '+ans+' rows, because '+b+' × '+ans+' = '+a+'.'};
  }

  /* ---------- storage (per-viewer convenience only) ---------- */
  function bestKey(){ return 'sproutsums.best.'+state.level+'.'+state.op; }
  function getBest(){
    try { var v = localStorage.getItem(bestKey()); return v===null ? null : parseInt(v,10); } catch(e){ return null; }
  }
  function saveBest(n){
    try { localStorage.setItem(bestKey(), String(n)); } catch(e){}
  }

  /* ---------- screens ---------- */
  function describe(){
    var L = state.level-1;
    var m = {
      add:'Adding with totals up to '+MAXN[L]+'.',
      sub:'Subtracting from numbers up to '+MAXN[L]+'.',
      mul:'Times tables, '+MULD[L]+'.',
      div:'Dividing with the same facts, '+MULD[L]+'.',
      mix:'Adding, subtracting, multiplying and dividing at this level.'
    };
    return m[state.op];
  }

  function renderStart(){
    state.screen = 'start';
    var lv = LEVELS.map(function(n,i){
      return '<button class="chip" type="button" data-action="level" data-v="'+(i+1)+'" aria-pressed="'+(state.level===i+1)+'">'+(i+1)+' · '+n+'</button>';
    }).join('');
    var ops = OPS.map(function(o){
      return '<button class="chip" type="button" data-action="op" data-v="'+o[0]+'" aria-pressed="'+(state.op===o[0])+'">'+o[1]+'</button>';
    }).join('');
    app.innerHTML =
      '<section class="start">'+
        '<div>'+
          '<p class="eyebrow">Math practice</p>'+
          '<h1 tabindex="-1" id="screen-title">Sprout Sums</h1>'+
          '<p class="lede">Answer ten questions. Every right answer grows your plant one leaf taller. If you miss one, a picture shows how the numbers work.</p>'+
          '<fieldset><legend>Level</legend><div class="chips" id="levels">'+lv+'</div></fieldset>'+
          '<fieldset><legend>What to practice</legend><div class="chips" id="ops">'+ops+'</div></fieldset>'+
          '<p class="summary" id="summary"></p>'+
          '<p class="best" id="best"></p>'+
          '<button class="primary" type="button" data-action="start">Start round</button>'+
        '</div>'+
        '<div class="start-plant">'+plant(7,false)+'<p>Ten right answers and it blooms.</p></div>'+
      '</section>';
    updateStart();
  }

  function updateStart(){
    var bs = document.querySelectorAll('#levels .chip');
    for (var i=0;i<bs.length;i++) bs[i].setAttribute('aria-pressed', String(parseInt(bs[i].dataset.v,10)===state.level));
    var os = document.querySelectorAll('#ops .chip');
    for (var j=0;j<os.length;j++) os[j].setAttribute('aria-pressed', String(os[j].dataset.v===state.op));
    document.getElementById('summary').textContent = describe();
    var b = getBest();
    document.getElementById('best').textContent = b===null ? '' : 'Your best here: '+b+' of '+TOTAL+'.';
  }

  function startRound(){
    clearTimeout(state.timer);
    state.qs = makeRound(state.level, state.op);
    state.i = 0; state.correct = 0; state.streak = 0; state.bestStreak = 0;
    state.locked = false; state.picked = null; state.grew = false; state.misses = [];
    sfx.start();
    renderGame(true);
  }

  function renderGame(focusPrompt){
    state.screen = 'game';
    var q = state.qs[state.i];
    var last = state.i === TOTAL-1;
    var choices = q.choices.map(function(v,idx){
      var cls = 'choice', mark = '';
      if (state.locked){
        if (v === q.ans){ cls += ' right'; mark = '<span class="mark" aria-hidden="true">✓</span>'; }
        else if (idx === state.picked){ cls += ' wrong'; mark = '<span class="mark" aria-hidden="true">✗</span>'; }
      }
      return '<button class="'+cls+'" type="button" data-action="choice" data-i="'+idx+'"'+(state.locked?' disabled':'')+'>'+
             '<span class="key" aria-hidden="true">'+(idx+1)+'</span>'+v+mark+'</button>';
    }).join('');

    var fb = '';
    if (state.locked){
      var picked = q.choices[state.picked];
      var nextLabel = last ? 'See results' : 'Next question';
      if (picked === q.ans){
        fb = '<p class="say good">'+state.praise+' '+q.text+' = '+q.ans+'.</p>'+
             '<div class="actions"><button class="secondary" type="button" data-action="next" id="next-btn">'+nextLabel+'</button></div>';
      } else {
        var ex = explain(q);
        fb = '<p class="say bad">Not quite. '+q.text+' = '+q.ans+'.</p>'+
             '<div class="hint">'+ex.visual+'<p>'+ex.text+'</p></div>'+
             '<div class="actions"><button class="primary" type="button" data-action="next" id="next-btn">'+nextLabel+'</button></div>';
      }
    }

    var progress = ((state.i + (state.locked?1:0)) / TOTAL) * 100;
    app.innerHTML =
      '<section class="play">'+
        '<aside class="plant-card'+(state.streak>=3?' boost':'')+'">'+plant(state.correct, state.grew, state.streak>=3)+'<p class="plant-label">'+state.correct+' of '+TOTAL+' grown</p></aside>'+
        '<section class="q-card">'+
          '<div class="meta"><span>Question '+(state.i+1)+' of '+TOTAL+'</span><span>Streak '+state.streak+'</span></div>'+
          '<div class="bar" aria-hidden="true"><span style="width:'+progress+'%"></span></div>'+
          '<h2 class="prompt" id="screen-title" tabindex="-1" aria-label="'+q.text.replace('×','times').replace('÷','divided by').replace('−','minus')+' equals what?">'+q.text+' = ?</h2>'+
          '<div class="hear"><button class="tool" type="button" data-action="hear">Hear the question</button></div>'+
          '<div class="choices">'+choices+'</div>'+
          '<div class="feedback" role="status" aria-live="polite">'+fb+'</div>'+
        '</section>'+
      '</section>';

    if (state.locked){
      var nb = document.getElementById('next-btn');
      if (nb && q.choices[state.picked] !== q.ans) nb.focus();
    } else if (focusPrompt){
      var t = document.getElementById('screen-title');
      if (t) t.focus({preventScroll:true});
      say(spoken(q));
    }
  }

  function choose(idx){
    if (state.screen !== 'game' || state.locked) return;
    var q = state.qs[state.i];
    if (idx < 0 || idx >= q.choices.length) return;
    state.locked = true; state.picked = idx;
    if (q.choices[idx] === q.ans){
      state.correct++; state.streak++; state.grew = true;
      var st = state.streak;
      if (st > state.bestStreak) state.bestStreak = st;
      state.praise = st >= 3 ? st+' in a row!' : PRAISE[rand(0,PRAISE.length-1)];
      sfx.right(st-1); setTimeout(sfx.grow, 200);
      if (st===3 || st===5 || st===7 || st===10){
        setTimeout(sfx.combo, 450);
        if (st >= 5) confetti(50);
      }
      state.timer = setTimeout(next, 1400);
    } else {
      sfx.wrong();
      state.streak = 0; state.grew = false;
      state.misses.push({text:q.text, ans:q.ans, said:q.choices[idx]});
    }
    renderGame(false);
  }

  function next(){
    clearTimeout(state.timer);
    if (state.screen !== 'game' || !state.locked) return;
    if (state.i >= TOTAL-1){ renderResults(); return; }
    state.i++; state.locked = false; state.picked = null; state.grew = false;
    renderGame(true);
  }

  function renderResults(){
    state.screen = 'results';
    var c = state.correct;
    var stars = c>=9 ? 3 : c>=7 ? 2 : c>=5 ? 1 : 0;
    var title = c===TOTAL ? 'Full bloom!' : c>=7 ? 'Your plant is thriving' : c>=5 ? 'Growing nicely' : 'A good start';
    var msg = c===TOTAL ? 'Every answer was right.' :
              c>=7 ? 'Just a few to look at again.' :
              c>=5 ? 'Another round will get it taller.' :
              'Each round plants a little more. Try again, or pick an easier level.';
    var prev = getBest();
    var newBest = (prev===null || c>prev);
    if (newBest) saveBest(c);
    var starHtml = '';
    for (var i=0;i<3;i++) starHtml += star(i<stars);

    var missed = '';
    if (state.misses.length){
      missed = '<div class="missed"><h3>Worth another look</h3><ul>'+
        state.misses.map(function(m){ return '<li>'+m.text+' = <b>'+m.ans+'</b> (you picked '+m.said+')</li>'; }).join('')+
        '</ul></div>';
    }
    app.innerHTML =
      '<section class="results">'+
        '<div class="plant-wrap plant-card" style="display:block">'+plant(c,false)+'<p class="plant-label">'+c+' of '+TOTAL+' grown</p></div>'+
        '<div>'+
          '<div class="stars" role="img" aria-label="'+stars+' out of 3 stars">'+starHtml+'</div>'+
          '<h2 id="screen-title" tabindex="-1">'+title+'</h2>'+
          '<p>'+msg+'</p>'+
          '<div class="stats"><span>Score '+c+' of '+TOTAL+'</span><span>Longest streak '+state.bestStreak+'</span>'+(newBest && c>0 ? '<span>New best</span>' : '')+'</div>'+
          missed+
          '<div class="btns"><button class="primary" type="button" data-action="again">Play again</button>'+
          '<button class="secondary" type="button" data-action="home">Change level</button></div>'+
        '</div>'+
      '</section>';
    var t = document.getElementById('screen-title');
    if (t) t.focus({preventScroll:true});
    if (c === TOTAL){ sfx.bloom(); confetti(160); }
    else if (c >= 7){ sfx.finish(); confetti(70); }
    else { sfx.finish(); }
  }

  /* ---------- events ---------- */
  app.addEventListener('click', function(e){
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var act = el.dataset.action;
    if (act==='level'){ sfx.tap(); state.level = parseInt(el.dataset.v,10); updateStart(); }
    else if (act==='op'){ sfx.tap(); state.op = el.dataset.v; updateStart(); }
    else if (act==='start' || act==='again'){ startRound(); }
    else if (act==='choice'){ choose(parseInt(el.dataset.i,10)); }
    else if (act==='next'){ next(); }
    else if (act==='hear'){ say(spoken(state.qs[state.i]), true); }
    else if (act==='home'){ clearTimeout(state.timer); renderStart(); }
  });
  document.querySelector('.brand').addEventListener('click', function(e){
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.dataset.action;
    if (a==='home'){ clearTimeout(state.timer); try { speechSynthesis.cancel(); } catch(x){} renderStart(); }
    else if (a==='snd'){ audio.on = !audio.on; remember('sound', audio.on?'on':'off'); syncTools(); musicSync(); sfx.tap(); }
    else if (a==='mus'){ audio.music = !audio.music; remember('music', audio.music?'on':'off'); syncTools(); musicSync(); }
    else if (a==='spk'){
      audio.speak = !audio.speak; remember('speak', audio.speak?'on':'off'); syncTools();
      if (audio.speak && state.screen==='game' && !state.locked) say(spoken(state.qs[state.i]));
      if (!audio.speak){ try { speechSynthesis.cancel(); } catch(x){} }
    }
  });
  document.addEventListener('visibilitychange', function(){ if (document.hidden){ try { speechSynthesis.cancel(); } catch(x){} } });
  document.addEventListener('keydown', function(e){
    if (state.screen !== 'game' || state.locked) return;
    if (e.key >= '1' && e.key <= '4'){ choose(parseInt(e.key,10)-1); }
  });

  syncTools();
  musicSync();
  renderStart();
})();
