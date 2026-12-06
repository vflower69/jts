if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var rnd=function(n){return Math.floor(Math.random()*n)};
var pick=function(a){return a[rnd(a.length)]};
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1);var t=a[i];a[i]=a[j];a[j]=t}return a}
function sub(f){return f.replace(/(\d+)/g,'<sub>$1</sub>')}
var store={
  get:function(k,d){try{var v=localStorage.getItem('atomArcade.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set:function(k,v){try{localStorage.setItem('atomArcade.'+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- data ---------- */
var CAT={nonmetal:'#47c8ff',noble:'#b48cff',alkali:'#ff6b6b',alkaline:'#ffa94d',halogen:'#34d9a0',transition:'#ffd84a',metal:'#a9b8d6',metalloid:'#ff8ac4'};
var ELS=[
['H','Hydrogen',1,'nonmetal','The lightest element in the universe and the fuel of stars.'],
['He','Helium',2,'noble','I fill party balloons and make your voice squeaky.'],
['C','Carbon',6,'nonmetal','Diamonds and pencil lead are both made of me.'],
['N','Nitrogen',7,'nonmetal','I make up about 78% of the air you breathe.'],
['O','Oxygen',8,'nonmetal','You breathe me in, and fire needs me to burn.'],
['Na','Sodium',11,'alkali','A soft metal that fizzes in water. I am half of table salt.'],
['Cl','Chlorine',17,'halogen','I keep swimming pools clean and I am the other half of table salt.'],
['Ca','Calcium',20,'alkaline','Milk is full of me, and I build strong bones and teeth.'],
['Fe','Iron',26,'transition','A magnetic metal that steel is made from. My symbol comes from the Latin ferrum.'],
['Au','Gold',79,'transition','A shiny yellow metal. My symbol comes from the Latin aurum.'],
['Ag','Silver',47,'transition','A shiny metal used in jewelry. My symbol comes from the Latin argentum.'],
['Cu','Copper',29,'transition','An orange-red metal that carries electricity in wires.'],
['Hg','Mercury',80,'transition','I am the only metal that is liquid at room temperature.'],
['Mg','Magnesium',12,'alkaline','I burn with a blinding white light, like old camera flashes.'],
['Al','Aluminum',13,'metal','A light, shiny metal used in soda cans and foil.'],
['Si','Silicon',14,'metalloid','I am in sand, and computer chips are made from me.'],
['Ne','Neon',10,'noble','I glow red-orange inside bright signs.'],
['K','Potassium',19,'alkali','Bananas are famous for me. My symbol comes from kalium.'],
['Li','Lithium',3,'alkali','A very light metal found inside rechargeable batteries.'],
['F','Fluorine',9,'halogen','I am added to toothpaste to protect your teeth.'],
['S','Sulfur',16,'nonmetal','A yellow solid. Rotten eggs smell the way they do because of my compounds.'],
['P','Phosphorus',15,'nonmetal','You need me in your bones and DNA, and some matches use me.'],
['Zn','Zinc',30,'transition','I coat steel to protect it from rust.'],
['Pb','Lead',82,'metal','A heavy, soft metal. My symbol comes from the Latin plumbum.'],
['Ar','Argon',18,'noble','A gas so unreactive that some light bulbs are filled with me.'],
['Br','Bromine',35,'halogen','A red-brown liquid that gives off stinky fumes.'],
['I','Iodine',53,'halogen','A purple-black solid that turns into violet vapor. Your thyroid needs me.']
].map(function(a){return {s:a[0],n:a[1],z:a[2],c:a[3],k:a[4]}});
function elBy(s){for(var i=0;i<ELS.length;i++)if(ELS[i].s===s)return ELS[i];return {s:s,n:s,c:'nonmetal'}}
function col(s){return CAT[elBy(s).c]}

var MOLS=[
{f:'H2O',n:'Water',d:'It fills oceans and falls as rain.'},
{f:'CO2',n:'Carbon dioxide',d:'The gas you breathe out. Plants love it.'},
{f:'NaCl',n:'Table salt',d:'Sprinkle it on your fries.'},
{f:'O2',n:'Oxygen gas',d:'Two atoms holding hands. You breathe it.'},
{f:'CH4',n:'Methane',d:'The main part of natural gas.'},
{f:'NH3',n:'Ammonia',d:'It has a sharp smell and is used in cleaners and fertilizer.'},
{f:'HCl',n:'Hydrogen chloride',d:'Dissolved in water, it becomes hydrochloric acid.'},
{f:'N2',n:'Nitrogen gas',d:'Most of the air around you is this.'},
{f:'CO',n:'Carbon monoxide',d:'A dangerous invisible gas from faulty heaters.'},
{f:'MgO',n:'Magnesium oxide',d:'The white powder left when magnesium burns.'},
{f:'CaO',n:'Calcium oxide',d:'Quicklime. It lit up old theater stages.'},
{f:'H2O2',n:'Hydrogen peroxide',d:'It bubbles when it cleans a scrape.'}
];
var ORDER=['C','N','Na','Mg','Ca','H','O','Cl'];
var TRAY=['H','C','N','O','Na','Mg','Cl','Ca'];

var EQS=[
{t:1,r:['Na','Cl2'],p:['NaCl'],s:[2,1,2],note:'Sodium and chlorine team up to make table salt.'},
{t:1,r:['H2','Cl2'],p:['HCl'],s:[1,1,2],note:'Hydrogen and chlorine make hydrogen chloride gas.'},
{t:1,r:['H2','O2'],p:['H2O'],s:[2,1,2],note:'Burning hydrogen makes water. Rockets use this!'},
{t:1,r:['Mg','O2'],p:['MgO'],s:[2,1,2],note:'Burning magnesium makes a dazzling white flash.'},
{t:2,r:['N2','H2'],p:['NH3'],s:[1,3,2],note:'This is how ammonia for fertilizer is made.'},
{t:2,r:['H2O2'],p:['H2O','O2'],s:[2,2,1],note:'The fizz on a scrape is oxygen escaping.'},
{t:2,r:['Zn','HCl'],p:['ZnCl2','H2'],s:[1,2,1,1],note:'Zinc fizzes in acid and lets hydrogen gas escape.'},
{t:2,r:['CH4','O2'],p:['CO2','H2O'],s:[1,2,1,2],note:'This is what happens when natural gas burns.'},
{t:3,r:['Al','O2'],p:['Al2O3'],s:[4,3,2],note:'Aluminum grows a thin oxide coat that protects it.'},
{t:3,r:['Fe','O2'],p:['Fe2O3'],s:[4,3,2],note:'That is rust: iron meeting oxygen.'},
{t:3,r:['KClO3'],p:['KCl','O2'],s:[2,2,3],note:'Heating this compound releases oxygen gas.'},
{t:3,r:['C3H8','O2'],p:['CO2','H2O'],s:[1,5,3,4],note:'This is propane burning in a camping stove.'}
];

var PRAISE=['Nailed it!','Atomic!','Element-ary!','Boom! Chemistry!','You are glowing!','Brilliant!','Reaction: awesome!','Periodic perfection!','Super science!'];
var OOPS=['So close! Every scientist learns from experiments.','Not quite. You will get the next one!','Oops! Mistakes make great experiments.','Almost! Look at the answer, then go again.'];

/* ---------- sound (all synthesized, no files) ---------- */
var Snd={
  ctx:null,mute:false,
  init:function(){
    try{
      if(!this.ctx){var AC=window.AudioContext||window.webkitAudioContext;if(AC)this.ctx=new AC()}
      if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();
    }catch(e){}
  },
  tone:function(f,d,type,vol,delay,slideTo){
    if(this.mute||!this.ctx)return;
    try{
      var t=this.ctx.currentTime+(delay||0);
      var o=this.ctx.createOscillator(),g=this.ctx.createGain();
      o.type=type||'sine';
      o.frequency.setValueAtTime(f,t);
      if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+d);
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(vol||0.15,t+0.015);
      g.gain.exponentialRampToValueAtTime(0.0001,t+d);
      o.connect(g);g.connect(this.ctx.destination);
      o.start(t);o.stop(t+d+0.05);
    }catch(e){}
  },
  tap:function(){this.tone(660,.07,'triangle',.12)},
  tick:function(){this.tone(1400,.04,'square',.04)},
  pop:function(n){this.tone(280+n*45,.1,'sine',.2,0,520+n*45)},
  good:function(st){
    var self=this,b=523.25*Math.pow(2,Math.min(st-1,7)/12);
    [1,1.26,1.5].forEach(function(m,j){self.tone(b*m,.16,'triangle',.2,j*.07)});
    this.tone(b*2,.22,'sine',.07,.2);
    if(st>=3)this.tone(b*3,.14,'sine',.08,.3);
  },
  bad:function(){this.tone(260,.28,'triangle',.17,0,170);this.tone(200,.36,'triangle',.15,.18,120)},
  sparkle:function(){
    var self=this;
    [0,2,4,7,9,12,14,16].forEach(function(s,j){self.tone(880*Math.pow(2,s/12),.2,'sine',.1,j*.06)});
  },
  fanfare:function(s){
    var self=this,N=[523.25,659.25,783.99,1046.5,1318.5,1568];
    var seq=s>=3?[0,1,2,3,4,5]:s===2?[0,1,2,3,4]:s===1?[0,2,3]:[2,3];
    seq.forEach(function(k,j){self.tone(N[k],.28,'triangle',.2,j*.11);self.tone(N[k]*2,.2,'sine',.05,j*.11)});
    if(s>=3)this.tone(1046.5,.7,'square',.05,seq.length*.11);
  }
};
document.addEventListener('pointerdown',function(){Snd.init()},true);
document.addEventListener('keydown',function(){Snd.init()},true);

/* ---------- confetti ---------- */
var fx=$('#fx'),fctx=fx.getContext('2d'),parts=[],raf=0;
function sizeFx(){
  var dpr=Math.min(window.devicePixelRatio||1,2);
  fx.width=Math.round(innerWidth*dpr);fx.height=Math.round(innerHeight*dpr);
  fctx.setTransform(dpr,0,0,dpr,0,0);
}
sizeFx();
addEventListener('resize',sizeFx);
addEventListener('orientationchange',function(){setTimeout(sizeFx,250)});
var FXCOL=['#ff6b6b','#ffcf3f','#34d9a0','#47c8ff','#b48cff','#ffa94d'];
function burst(x,y,n){
  if(rm)n=Math.min(n,8);
  for(var i=0;i<n;i++){
    var a=Math.random()*Math.PI*2,sp=3+Math.random()*7;
    parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-4,r:3+Math.random()*4,rot:Math.random()*6,vr:(Math.random()-.5)*.4,life:60+Math.random()*40,col:pick(FXCOL),sh:Math.random()<.5?'c':'r'});
  }
  if(!raf)raf=requestAnimationFrame(loop);
}
function burstEl(el,n){if(!el)return;var r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,n)}
function loop(){
  fctx.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(function(p){return p.life>0&&p.y<innerHeight+40});
  parts.forEach(function(p){
    p.vy+=.2;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life-=1;
    fctx.save();fctx.translate(p.x,p.y);fctx.rotate(p.rot);
    fctx.globalAlpha=Math.min(1,p.life/25);fctx.fillStyle=p.col;
    if(p.sh==='c'){fctx.beginPath();fctx.arc(0,0,p.r,0,7);fctx.fill()}else fctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);
    fctx.restore();
  });
  if(parts.length)raf=requestAnimationFrame(loop);else{raf=0;fctx.clearRect(0,0,innerWidth,innerHeight)}
}

/* ---------- state + hud ---------- */
var xp=store.get('xp',0),best=store.get('best',{}),R=null,T={};
Snd.mute=!!store.get('mute',false);
var stage=$('#stage');
function level(){return Math.floor(xp/120)+1}
function hudXp(){$('#lvl').textContent=level();$('#xpfill').style.width=((xp%120)/120*100)+'%'}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('show')},2600)}
function addXp(n){
  var before=level();xp+=n;store.set('xp',xp);hudXp();
  if(level()>before){toast('Level up! You are now level '+level());Snd.fanfare(3);burst(innerWidth/2,innerHeight*.3,90)}
}
function setScore(n){$('#score').textContent=n}
function clearT(){clearInterval(T.tick);clearTimeout(T.adv);T={}}
function show(html){stage.innerHTML=html;stage.scrollTop=0}
var ICON_ON='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
var ICON_OFF='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function muteUi(){var b=$('#muteBtn');b.innerHTML=Snd.mute?ICON_OFF:ICON_ON;b.setAttribute('aria-pressed',String(Snd.mute));b.setAttribute('aria-label',Snd.mute?'Turn sound on':'Mute sound')}
$('#muteBtn').onclick=function(){Snd.mute=!Snd.mute;store.set('mute',Snd.mute);muteUi();if(!Snd.mute){Snd.init();Snd.tap()}};
function starSvg(on,d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="star'+(on?' on':'')+'" style="--d:'+(d||0)+'s" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>'}

/* ---------- buddy ---------- */
function buddy(){
  return '<div class="buddy" id="buddy" data-mood="idle"><svg class="bsvg" viewBox="0 0 120 140" aria-hidden="true">'+
  '<defs><clipPath id="fc"><path d="M46 46L16 114Q10 132 30 132L90 132Q110 132 104 114L74 46Z"/></clipPath></defs>'+
  '<g clip-path="url(#fc)"><g class="liquid"><rect class="liq" x="-10" y="80" width="140" height="70"/></g>'+
  '<circle class="bb b1" cx="38" cy="122" r="5"/><circle class="bb b2" cx="82" cy="124" r="4"/><circle class="bb b3" cx="60" cy="126" r="3"/></g>'+
  '<path class="body" d="M46 46L16 114Q10 132 30 132L90 132Q110 132 104 114L74 46Z"/>'+
  '<rect class="body" x="46" y="12" width="28" height="38" rx="5"/><rect class="rim" x="39" y="5" width="42" height="11" rx="5.5"/>'+
  '<ellipse class="eye" cx="47" cy="98" rx="7" ry="9"/><ellipse class="eye" cx="73" cy="98" rx="7" ry="9"/>'+
  '<circle class="pup" cx="49" cy="100" r="4"/><circle class="pup" cx="75" cy="100" r="4"/>'+
  '<path class="mouth m-idle" d="M51 112Q60 120 69 112"/>'+
  '<path class="mouth open m-happy" d="M48 110Q60 126 72 110Z"/>'+
  '<path class="mouth m-oops" d="M51 119Q60 109 69 119"/>'+
  '<path class="mouth m-think" d="M53 114L67 114"/>'+
  '</svg><div class="bubble" id="bubble" role="status" aria-live="polite">Ready?</div></div>';
}
function mood(m){var b=$('#buddy');if(!b)return;b.dataset.mood=m;b.classList.remove('hop','shake');void b.offsetWidth;if(m==='happy')b.classList.add('hop');if(m==='oops')b.classList.add('shake')}
function say(t){var e=$('#bubble');if(e)e.textContent=t}
function floatPts(el,n){if(!el)return;var s=document.createElement('span');s.className='pts';s.textContent='+'+n;el.appendChild(s);setTimeout(function(){s.remove()},950)}

/* ---------- home ---------- */
var MODES=[
 {id:'symbol',title:'Symbol Splash',desc:'Match element symbols and names before the timer fizzles out.',glyph:'Fe',c:CAT.transition,start:function(){startQuiz('symbol')}},
 {id:'clue',title:'Clue Cracker',desc:'Read the riddle and find the mystery element.',glyph:'?',c:CAT.noble,start:function(){startQuiz('clue')}},
 {id:'maker',title:'Molecule Maker',desc:'Drop atoms in the flask and build real molecules.',glyph:'H<sub>2</sub>O',c:CAT.nonmetal,start:startMaker},
 {id:'balance',title:'Balance Blitz',desc:'Make both sides of a reaction hold the same atoms.',glyph:'2H<sub>2</sub>',c:CAT.halogen,start:startBalance}
];
function home(){
  clearT();R=null;
  $('#homeBtn').hidden=true;$('#scorePill').hidden=true;
  show('<section class="hero"><h1>Pick an experiment</h1><p>Play a round, rack up points and level up your lab. Every game teaches you something real about atoms.</p></section><div class="cards">'+
    MODES.map(function(m){
      var b=best[m.id]||{stars:0,score:0};
      return '<button class="card" data-m="'+m.id+'" style="--c:'+m.c+'"><span class="glyph">'+m.glyph+'</span><h2>'+m.title+'</h2><p>'+m.desc+'</p><span class="best">'+
        [0,1,2].map(function(i){return starSvg(i<b.stars)}).join('')+(b.score?'<span>Best '+b.score+'</span>':'<span>Not played yet</span>')+'</span></button>';
    }).join('')+'</div>');
  $$('.card').forEach(function(c){c.onclick=function(){
    Snd.tap();var m=MODES.filter(function(x){return x.id===c.dataset.m})[0];
    $('#homeBtn').hidden=false;$('#scorePill').hidden=false;setScore(0);m.start();
  }});
}
$('#homeBtn').onclick=function(){Snd.tap();home()};
$('#logo').onclick=function(){Snd.tap();home()};

/* ---------- results ---------- */
function result(o){
  clearT();
  var b=best[o.kind]||{stars:0,score:0};
  var isBest=o.score>b.score&&o.score>0;
  best[o.kind]={stars:Math.max(b.stars,o.stars),score:Math.max(b.score,o.score)};store.set('best',best);
  var TT=['Keep experimenting!','Good experiment!','Super scientist!','Lab legend!'];
  var SS=['Every mix-up is data. Try again and beat your score!','Nice work. You are getting the hang of it!','Fantastic! Your lab skills are glowing!','Perfect! The periodic table bows to you!'];
  show('<section class="result"><div class="stars">'+[0,1,2].map(function(i){return starSvg(i<o.stars,.25+i*.3)}).join('')+'</div>'+
    '<h1>'+TT[o.stars]+'</h1><div class="big">'+o.score+'</div>'+(isBest?'<span class="newbest">New best score!</span>':'')+
    '<div class="stats">'+o.lines.map(function(l){return '<div class="stat"><b>'+l[1]+'</b><span>'+l[0]+'</span></div>'}).join('')+'<div class="stat"><b>+'+o.xp+'</b><span>XP earned</span></div></div>'+
    '<p>'+SS[o.stars]+'</p><div class="row"><button class="btn" id="again">Play again</button><button class="btn ghost" id="toHome">All experiments</button></div></section>');
  $('#again').onclick=function(){Snd.tap();setScore(0);MODES.filter(function(m){return m.id===o.kind})[0].start()};
  $('#toHome').onclick=function(){Snd.tap();home()};
  Snd.fanfare(o.stars);
  for(var i=0;i<o.stars;i++)(function(i){setTimeout(function(){Snd.pop(i*3+2)},250+i*300)})(i);
  if(o.stars>=2)setTimeout(function(){burst(innerWidth/2,innerHeight*.35,o.stars>=3?140:80)},300);
  if(o.stars>=3)setTimeout(function(){burst(innerWidth*.25,innerHeight*.4,60);burst(innerWidth*.75,innerHeight*.4,60)},700);
}

/* ---------- quiz (Symbol Splash + Clue Cracker) ---------- */
function startQuiz(kind){
  clearT();
  var lvl=level(),poolN=Math.min(ELS.length,10+lvl*3),pool=ELS.slice(0,poolN);
  var targets=shuffle(pool).slice(0,10);
  var qs=targets.map(function(t){
    var others=shuffle(pool.filter(function(e){return e!==t})).slice(0,3);
    var opts=shuffle([t].concat(others));
    var q={el:t,fb:t.s+' is '+t.n+', atomic number '+t.z+'.'};
    if(kind==='clue'){q.mode='clue';q.ask='Which element am I?';q.text=t.k;q.opts=opts.map(function(e){return {l:e.n,ok:e===t}})}
    else if(Math.random()<.5){q.mode='sym';q.ask='What is this element called?';q.opts=opts.map(function(e){return {l:e.n,ok:e===t}})}
    else{q.mode='name';q.ask='Which symbol belongs to this element?';q.opts=opts.map(function(e){return {l:e.s,ok:e===t}})}
    return q;
  });
  R={type:'quiz',kind:kind,qs:qs,i:0,score:0,good:0,streak:0,bestStreak:0,xp:0,locked:false};
  setScore(0);renderQ();
}
function renderQ(){
  clearT();
  var q=R.qs[R.i];R.locked=false;
  var qc=q.mode==='sym'?'<div class="tile" style="--c:'+CAT[q.el.c]+'"><small>'+q.el.z+'</small>'+q.el.s+'</div>':
         q.mode==='name'?'<div class="namecard" style="--c:'+CAT[q.el.c]+'">'+q.el.n+'</div>':
         '<p class="clue">“'+q.text+'”</p>';
  show('<section class="play quiz"><div class="hud"><span class="count">Question <b>'+(R.i+1)+'</b> of '+R.qs.length+'</span><div class="timer"><i id="tfill"></i></div><span class="combo" id="combo"></span></div>'+
    '<div class="left">'+buddy()+'<div class="qcard"><div class="ask">'+q.ask+'</div>'+qc+'</div></div>'+
    '<div class="right"><div class="opts" id="opts">'+q.opts.map(function(o,k){
      return '<button class="opt'+(q.mode==='name'?' mono':'')+'" data-k="'+k+'"><span class="key">'+(k+1)+'</span><span class="lbl">'+o.l+'</span></button>';
    }).join('')+'</div><div class="fb" id="fb" aria-live="polite"></div><div class="row"><button class="btn mint" id="nextBtn" hidden>Next</button></div></div></section>');
  mood('think');say(R.i===0?'Ready? Let’s mix some chemistry!':pick(['Next one!','You’ve got this!','Think like a scientist!']));
  if(R.streak>=2)setCombo();
  $$('.opt').forEach(function(b){b.onclick=function(){answer(+b.dataset.k,b)}});
  $('#nextBtn').onclick=function(){Snd.tap();nextQ()};
  var dur=q.mode==='clue'?18000:12000,end=performance.now()+dur,lastSec=99;
  R.left=dur;R.dur=dur;
  T.tick=setInterval(function(){
    var left=end-performance.now();R.left=left;
    var f=$('#tfill');if(!f)return;
    f.style.width=Math.max(0,left/dur*100)+'%';
    f.parentElement.classList.toggle('low',left<4000);
    var sec=Math.ceil(left/1000);
    if(left<3100&&left>0&&sec!==lastSec){lastSec=sec;Snd.tick()}
    if(left<=0)answer(-1);
  },100);
}
function setCombo(){var c=$('#combo');if(!c)return;if(R.streak>=2){c.textContent='Combo ×'+R.streak;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}else c.textContent=''}
function answer(k,btn){
  if(!R||R.locked)return;R.locked=true;clearInterval(T.tick);
  var q=R.qs[R.i],okIdx=-1;q.opts.forEach(function(o,j){if(o.ok)okIdx=j});
  var ok=k===okIdx;
  $$('.opt').forEach(function(b,j){b.disabled=true;if(j===okIdx)b.classList.add('right');else if(j===k)b.classList.add('wrong')});
  if(ok){
    R.streak++;R.bestStreak=Math.max(R.bestStreak,R.streak);
    var bonus=Math.round(Math.max(0,R.left)/R.dur*5),pts=10+Math.min(R.streak-1,5)*2+bonus;
    R.score+=pts;R.good++;R.xp+=pts;setScore(R.score);addXp(pts);
    Snd.good(R.streak);mood('happy');
    say(R.streak>=3?'On fire! Combo ×'+R.streak+'!':pick(PRAISE));
    floatPts(btn,pts);burstEl(btn,16+R.streak*4);
  }else{
    R.streak=0;Snd.bad();mood('oops');
    say(k<0?'Time’s up! Here’s the answer.':pick(OOPS));
  }
  setCombo();
  $('#fb').textContent=q.fb;
  var nb=$('#nextBtn');nb.hidden=false;nb.textContent=R.i===R.qs.length-1?'See results':'Next';
  T.adv=setTimeout(nextQ,ok?1700:3000);
}
function nextQ(){
  if(!R||R.type!=='quiz')return;
  clearTimeout(T.adv);R.i++;
  if(R.i>=R.qs.length){
    var ratio=R.good/R.qs.length,stars=ratio>=.9?3:ratio>=.6?2:ratio>=.3?1:0;
    addXp(20);
    result({kind:R.kind,score:R.score,stars:stars,xp:R.xp+20,lines:[['Correct',R.good+'/'+R.qs.length],['Best combo','×'+R.bestStreak]]});
  }else renderQ();
}

/* ---------- molecule maker ---------- */
function parseF(f){var o={};f.replace(/([A-Z][a-z]?)(\d*)/g,function(_,e,n){o[e]=(o[e]||0)+(n?+n:1);return ''});return o}
function size(f){var p=parseF(f),n=0;for(var e in p)n+=p[e];return n}
function fmtCounts(c){
  var s='';ORDER.forEach(function(e){if(c[e])s+=e+(c[e]>1?'<sub>'+c[e]+'</sub>':'')});
  return s||'—';
}
function recipe(c){
  return ORDER.filter(function(e){return c[e]}).map(function(e){return c[e]+' '+elBy(e).n.toLowerCase()+' atom'+(c[e]>1?'s':'')}).join(' + ');
}
function startMaker(){
  clearT();
  var list=shuffle(MOLS).slice(0,6).sort(function(a,b){return size(a.f)-size(b.f)});
  R={type:'maker',list:list,i:0,score:0,solved:0,xp:0,flask:[],locked:false,wrongs:0,hint:false};
  setScore(0);renderMaker();
}
function counts(arr){var c={};arr.forEach(function(s){c[s]=(c[s]||0)+1});return c}
function renderMaker(){
  var m=R.list[R.i];R.flask=[];R.wrongs=0;R.hint=false;R.locked=false;
  show('<section class="play maker"><div class="hud"><span class="count">Molecule <b>'+(R.i+1)+'</b> of '+R.list.length+'</span></div>'+
    '<div class="a">'+buddy()+'<div class="qcard target"><div class="ask">Build this molecule</div><h2>'+m.n+'</h2><p class="desc">'+m.d+'</p><div class="chip" id="chip" hidden></div></div></div>'+
    '<div class="b"><div class="beaker" id="beaker" aria-label="Your flask"></div><div class="live"><span class="lbl">In your flask</span><span class="lf" id="live">—</span></div></div>'+
    '<div class="c"><div class="tray">'+TRAY.map(function(s){return '<button class="tatom" data-s="'+s+'" style="--c:'+col(s)+'" aria-label="Add '+elBy(s).n+'"><b>'+s+'</b><span>'+elBy(s).n+'</span></button>'}).join('')+'</div>'+
    '<div class="row" id="acts"><button class="btn" id="mix">Mix it!</button><button class="btn ghost" id="clear">Clear</button><button class="btn ghost" id="hint">Hint</button></div>'+
    '<div class="row"><button class="btn mint" id="nextBtn" hidden>Next molecule</button></div></div></section>');
  mood('think');say(R.i===0?'Tap atoms to drop them in the flask. Tap an atom in the flask to take it out.':'New molecule! What atoms does it need?');
  renderFlask();
  $$('.tatom').forEach(function(b){b.onclick=function(){addAtom(b.dataset.s)}});
  $('#clear').onclick=function(){if(R.locked)return;Snd.tap();R.flask=[];renderFlask();say('Fresh flask! Try again.')};
  $('#hint').onclick=function(){
    if(R.locked)return;Snd.tap();
    if(!R.hint){R.hint=true}
    var ch=$('#chip');ch.hidden=false;ch.innerHTML=sub(m.f);say('That’s the formula. The small numbers tell you how many atoms of each.');
  };
  $('#mix').onclick=mix;
  $('#nextBtn').onclick=function(){Snd.tap();nextMaker()};
}
function renderFlask(fresh){
  var bk=$('#beaker');if(!bk)return;
  var sorted=R.flask.slice().sort(function(a,b){return ORDER.indexOf(a)-ORDER.indexOf(b)});
  bk.innerHTML=(sorted.length?'':'<div class="hint">Your flask is empty. Tap atoms below!</div>')+
    sorted.map(function(s,i){return '<button class="atom float" data-s="'+s+'" style="--c:'+col(s)+'" aria-label="Remove '+elBy(s).n+'">'+s+'</button>'}).join('');
  $$('.atom',bk).forEach(function(a){a.onclick=function(){
    if(R.locked)return;var i=R.flask.indexOf(a.dataset.s);if(i>-1)R.flask.splice(i,1);Snd.tap();renderFlask();
  }});
  $('#live').innerHTML=fmtCounts(counts(R.flask));
}
function addAtom(s){
  if(R.locked)return;
  if(R.flask.length>=10){Snd.bad();say('The flask is full! Take an atom out first.');return}
  R.flask.push(s);Snd.pop(R.flask.length);renderFlask();
}
function mix(){
  if(R.locked)return;
  var m=R.list[R.i],need=parseF(m.f),have=counts(R.flask);
  if(!R.flask.length){Snd.bad();mood('oops');say('Add some atoms first!');return}
  var diffs=[],all={};
  Object.keys(need).concat(Object.keys(have)).forEach(function(e){all[e]=1});
  Object.keys(all).forEach(function(e){
    var n=need[e]||0,h=have[e]||0;
    if(h>n)diffs.push(n===0?elBy(e).n+' doesn’t belong in this molecule.':'Too many '+elBy(e).n.toLowerCase()+' atoms.');
    else if(h<n)diffs.push('You need more '+elBy(e).n.toLowerCase()+'.');
  });
  if(!diffs.length){
    R.locked=true;
    var pts=Math.max(4,20-(R.hint?8:0)-Math.min(R.wrongs,2)*4);
    R.score+=pts;R.solved++;R.xp+=pts;setScore(R.score);addXp(pts);
    var bk=$('#beaker');bk.classList.add('flash');
    Snd.sparkle();setTimeout(function(){Snd.good(2)},250);
    mood('happy');say(pick(PRAISE)+' '+m.n+' is '+recipe(need)+'.');
    var ch=$('#chip');ch.hidden=false;ch.innerHTML=sub(m.f);
    floatPts($('#live').parentElement,pts);burstEl(bk,70);
    $('#acts').hidden=true;
    var nb=$('#nextBtn');nb.hidden=false;nb.textContent=R.i===R.list.length-1?'See results':'Next molecule';
  }else{
    R.wrongs++;Snd.bad();mood('oops');
    var bk2=$('#beaker');bk2.classList.remove('shake');void bk2.offsetWidth;bk2.classList.add('shake');
    say('Not quite. '+diffs.slice(0,2).join(' '));
  }
}
function nextMaker(){
  R.i++;
  if(R.i>=R.list.length){
    var ratio=R.score/(R.list.length*20),stars=R.solved===0?0:ratio>=.85?3:ratio>=.55?2:1;
    addXp(20);
    result({kind:'maker',score:R.score,stars:stars,xp:R.xp+20,lines:[['Molecules built',R.solved+'/'+R.list.length]]});
  }else renderMaker();
}

/* ---------- balance blitz ---------- */
function gcd(a,b){return b?gcd(b,a%b):a}
function ledger(eq,c){
  var els=[],L={},Rr={},n=eq.r.length;
  eq.r.forEach(function(f,i){var p=parseF(f);for(var e in p){L[e]=(L[e]||0)+p[e]*c[i];if(els.indexOf(e)<0)els.push(e)}});
  eq.p.forEach(function(f,i){var p=parseF(f);for(var e in p){Rr[e]=(Rr[e]||0)+p[e]*c[n+i];if(els.indexOf(e)<0)els.push(e)}});
  return els.map(function(e){return {e:e,l:L[e]||0,r:Rr[e]||0}});
}
function startBalance(){
  clearT();
  function take(t,n){return shuffle(EQS.filter(function(e){return e.t===t})).slice(0,n)}
  var list=take(1,2).concat(take(2,2),take(3,1));
  R={type:'balance',list:list,i:0,score:0,solved:0,xp:0,c:[],locked:false,hints:0,t0:0,simp:false};
  setScore(0);renderBal();
}
function renderBal(){
  var eq=R.list[R.i];
  R.c=eq.r.concat(eq.p).map(function(){return 1});R.locked=false;R.hints=0;R.simp=false;R.t0=performance.now();
  var terms=eq.r.concat(eq.p),n=eq.r.length;
  var html=terms.map(function(f,i){
    var t='<div class="term"><div class="stepper"><button class="step" data-i="'+i+'" data-d="1" aria-label="More '+f+'">+</button><div class="coef" id="co'+i+'">1</div><button class="step" data-i="'+i+'" data-d="-1" aria-label="Fewer '+f+'">−</button></div><div class="formula">'+sub(f)+'</div></div>';
    var sep=i<terms.length-1?(i===n-1?'<span class="op" aria-hidden="true">→</span>':'<span class="op" aria-hidden="true">+</span>'):'';
    return t+sep;
  }).join('');
  show('<section class="play bal"><div class="hud"><span class="count">Reaction <b>'+(R.i+1)+'</b> of '+R.list.length+'</span></div>'+
    '<div class="a">'+buddy()+'</div>'+
    '<div class="b"><div class="eq" id="eq">'+html+'</div></div>'+
    '<div class="c"><div class="ledger"><h3><span>Atom count</span><span>left · right</span></h3><div id="led" style="display:grid;gap:8px"></div></div>'+
    '<div class="row" id="acts"><button class="btn sky" id="hint">Hint</button><button class="btn ghost" id="skip">Skip</button></div>'+
    '<div class="row"><button class="btn mint" id="nextBtn" hidden>Next reaction</button></div></div></section>');
  mood('think');say(R.i===0?'Use + and − so every atom count matches on both sides.':'New reaction! Match the atoms.');
  $$('.step').forEach(function(b){b.onclick=function(){
    if(R.locked)return;var i=+b.dataset.i,d=+b.dataset.d;
    R.c[i]=Math.min(9,Math.max(1,R.c[i]+d));Snd.pop(R.c[i]);refreshBal();
  }});
  $('#hint').onclick=function(){
    if(R.locked)return;Snd.tap();
    for(var i=0;i<R.c.length;i++){if(R.c[i]!==eq.s[i]){R.c[i]=eq.s[i];R.hints++;break}}
    refreshBal(true);say('I fixed one number for you. Can you finish the rest?');
  };
  $('#skip').onclick=function(){if(R.locked)return;Snd.tap();nextBal()};
  $('#nextBtn').onclick=function(){Snd.tap();nextBal()};
  refreshBal(true);
}
function refreshBal(quiet){
  var eq=R.list[R.i];
  R.c.forEach(function(v,i){var o=$('#co'+i);if(o)o.textContent=v});
  var led=ledger(eq,R.c),mx=1;
  led.forEach(function(x){mx=Math.max(mx,x.l,x.r)});
  $('#led').innerHTML=led.map(function(x){
    var ok=x.l===x.r,c=col(x.e);
    return '<div class="lrow'+(ok?' ok':'')+'" style="--c:'+c+'"><div class="side l"><span>'+x.l+'</span><i style="width:'+(x.l/mx*100)+'%"></i></div><div class="el">'+x.e+'</div><div class="side r"><i style="width:'+(x.r/mx*100)+'%"></i><span>'+x.r+'</span><span class="chk" aria-label="'+(ok?'equal':'not equal')+'">'+(ok?'✓':'✕')+'</span></div></div>';
  }).join('');
  var allOk=led.every(function(x){return x.l===x.r});
  var g=R.c.reduce(gcd);
  if(allOk&&g===1){solveBal();return}
  if(allOk){if(!R.simp){R.simp=true;mood('think');say('Balanced! Now shrink it to the smallest whole numbers.')}return}
  R.simp=false;
  if(!quiet){
    var bad=led.filter(function(x){return x.l!==x.r})[0];
    if(bad){mood('think');say(elBy(bad.e).n+': '+bad.l+' on the left, '+bad.r+' on the right.')}
  }
}
function solveBal(){
  if(R.locked)return;R.locked=true;
  var eq=R.list[R.i],secs=(performance.now()-R.t0)/1000;
  var pts=Math.max(6,Math.max(12,30-Math.floor(secs/3))-R.hints*5);
  R.score+=pts;R.solved++;R.xp+=pts;setScore(R.score);addXp(pts);
  var box=$('#eq');box.classList.add('done');
  $$('.step').forEach(function(b){b.disabled=true});
  Snd.sparkle();setTimeout(function(){Snd.good(3)},250);
  mood('happy');say(pick(PRAISE)+' '+eq.note);
  floatPts($('#eq'),pts);burstEl(box,80);
  $('#acts').hidden=true;
  var nb=$('#nextBtn');nb.hidden=false;nb.textContent=R.i===R.list.length-1?'See results':'Next reaction';
}
function nextBal(){
  R.i++;
  if(R.i>=R.list.length){
    var ratio=R.score/(R.list.length*30),stars=R.solved===0?0:ratio>=.8?3:ratio>=.55?2:1;
    addXp(20);
    result({kind:'balance',score:R.score,stars:stars,xp:R.xp+20,lines:[['Balanced',R.solved+'/'+R.list.length]]});
  }else renderBal();
}

/* ---------- keyboard ---------- */
document.addEventListener('keydown',function(e){
  if(!R)return;
  if(R.type==='quiz'&&!R.locked&&e.key>='1'&&e.key<='4'){
    var b=$$('.opt')[+e.key-1];if(b)b.click();
  }else if(e.key==='Enter'){
    var nb=$('#nextBtn');if(nb&&!nb.hidden&&document.activeElement!==nb){nb.click()}
  }
});

muteUi();hudXp();home();
})();