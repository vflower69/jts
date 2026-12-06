if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var pick=function(a){return a[Math.floor(Math.random()*a.length)]};

var ANIMALS={
  elephant:{e:'🐘',n:'Elephant',move:'Stomp like an elephant!',anim:'m-stomp',pod:'#8ec5ff'},
  monkey:{e:'🐵',n:'Monkey',move:'Hop and scratch like a monkey!',anim:'m-hop',pod:'#ffb86b'},
  lion:{e:'🦁',n:'Lion',move:'Crawl and roar like a lion!',anim:'m-crawl',pod:'#ffd95a'},
  frog:{e:'🐸',n:'Frog',move:'Leap like a frog!',anim:'m-leap',pod:'#7ee0a1'},
  snake:{e:'🐍',n:'Snake',move:'Slither like a snake!',anim:'m-slither',pod:'#c9a7ff'},
  giraffe:{e:'🦒',n:'Giraffe',move:'Stretch your neck up high like a giraffe!',anim:'m-stretch',pod:'#ff9eb5'}
};
var KEYS=Object.keys(ANIMALS);
var IDEAS=['Tiptoe very, very slowly.','Wiggle your whole body.','Spin around one time.','Bounce like a ball.','Walk backwards like a crab.','Make yourself super tiny.'];

/* ---------- sound ---------- */
var ctx=null,master=null,soundOn=true;
function ac(){
  if(!soundOn) return null;
  try{
    if(!ctx){
      var C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
      ctx=new C(); master=ctx.createGain(); master.gain.value=.55; master.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume();
    return ctx;
  }catch(e){return null}
}
function tone(o){
  var c=ac(); if(!c) return;
  var t=c.currentTime+(o.t||0), d=o.d||.3, v=o.v==null?.3:o.v;
  var osc=c.createOscillator(), g=c.createGain();
  osc.type=o.type||'sine';
  osc.frequency.setValueAtTime(o.f0,t);
  if(o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1,t+d);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(v,t+(o.a||.02));
  g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  if(o.lp){var f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=o.lp; osc.connect(f); f.connect(g);} else {osc.connect(g);}
  g.connect(master); osc.start(t); osc.stop(t+d+.05);
}
function noise(o){
  var c=ac(); if(!c) return;
  var t=c.currentTime+(o.t||0), d=o.d||.5, v=o.v==null?.3:o.v;
  var len=Math.max(1,Math.floor(c.sampleRate*d));
  var buf=c.createBuffer(1,len,c.sampleRate), data=buf.getChannelData(0);
  for(var i=0;i<len;i++) data[i]=Math.random()*2-1;
  var src=c.createBufferSource(); src.buffer=buf;
  var f=c.createBiquadFilter(); f.type=o.ft||'lowpass';
  f.frequency.setValueAtTime(o.f0,t); if(o.f1) f.frequency.exponentialRampToValueAtTime(o.f1,t+d);
  var g=c.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+(o.a||.05)); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
var SOUNDS={
  elephant:function(){tone({type:'sawtooth',f0:230,f1:520,d:.45,v:.22,lp:1400,a:.05});tone({type:'sawtooth',f0:520,f1:260,d:.4,v:.2,lp:1200,t:.42,a:.03});},
  monkey:function(){[0,.17,.34].forEach(function(t,i){tone({type:'triangle',f0:650+i*60,f1:1050+i*80,d:.13,v:.28,t:t});});},
  lion:function(){noise({d:1,f0:700,f1:180,v:.5,a:.08});tone({type:'sawtooth',f0:110,f1:55,d:1,v:.25,lp:500,a:.08});},
  frog:function(){tone({type:'square',f0:190,f1:110,d:.14,v:.14,lp:700});tone({type:'square',f0:230,f1:120,d:.18,v:.14,lp:700,t:.2});},
  snake:function(){noise({d:.9,ft:'highpass',f0:2500,f1:6500,v:.18,a:.15});},
  giraffe:function(){tone({type:'sine',f0:330,f1:370,d:.9,v:.25,a:.2});tone({type:'triangle',f0:495,f1:520,d:.8,v:.1,a:.2});}
};
function pop(){tone({type:'sine',f0:500,f1:900,d:.1,v:.25});}
function chime(){[523,659,784,1047].forEach(function(f,i){tone({type:'triangle',f0:f,d:.35,v:.22,t:i*.1});});}
function clunk(){noise({d:.25,f0:500,f1:90,v:.6,a:.005});tone({type:'sine',f0:140,f1:50,d:.3,v:.5,a:.005});}
function drum(){tone({type:'sine',f0:150,f1:45,d:.18,v:.55,a:.004});}
function boing(){tone({type:'sine',f0:260,f1:720,d:.25,v:.3});}
function say(txt){
  if(!soundOn||!('speechSynthesis' in window)) return;
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(txt);u.rate=.88;u.pitch=1.2;speechSynthesis.speak(u);}catch(e){}
}

/* ---------- timers ---------- */
var timers=[],danceTimer=0,beatTimer=0;
function later(fn,ms){var id=setTimeout(fn,ms);timers.push(id);return id;}
function clearLater(){timers.forEach(clearTimeout);timers=[];clearInterval(danceTimer);clearInterval(beatTimer);}

/* ---------- confetti ---------- */
var cv=$('#confetti'),cx=cv.getContext('2d'),parts=[],raf=0,W=0,H=0;
var CONF=['#ffd45e','#5be3b0','#ff7a6b','#c9b8ff','#8ec5ff','#ffffff'];
function sizeCv(){var dpr=Math.min(2,window.devicePixelRatio||1);W=window.innerWidth;H=window.innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);}
window.addEventListener('resize',sizeCv);sizeCv();
function confetti(n,ox,oy){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) n=Math.min(n,24);
  for(var i=0;i<n;i++){
    var a=Math.random()*Math.PI*2,s=4+Math.random()*9;
    parts.push({x:ox==null?W/2:ox,y:oy==null?H/2:oy,vx:Math.cos(a)*s,vy:Math.sin(a)*s-6,r:4+Math.random()*5,c:pick(CONF),rot:Math.random()*6,vr:(Math.random()-.5)*.4,life:0,sq:Math.random()<.5});
  }
  if(!raf) raf=requestAnimationFrame(tick);
}
function tick(){
  cx.clearRect(0,0,W,H);
  parts=parts.filter(function(p){return p.y<H+30&&p.life<170;});
  parts.forEach(function(p){
    p.life++;p.vy+=.28;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=p.c;
    if(p.sq){cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);}else{cx.beginPath();cx.arc(0,0,p.r/1.4,0,6.3);cx.fill();}
    cx.restore();
  });
  raf=parts.length?requestAnimationFrame(tick):0;
  if(!raf) cx.clearRect(0,0,W,H);
}

/* ---------- state & helpers ---------- */
var S={woken:[],cur:null,taps:0,hybrid:null,revealed:false,busy:false,step:0};
var screens={};
$$('.screen').forEach(function(s){screens[s.getAttribute('data-screen')]=s;});

function show(name,sky){
  clearLater();
  Object.keys(screens).forEach(function(k){screens[k].hidden=(k!==name);});
  document.body.setAttribute('data-sky',sky);
  $('#path').hidden=['wake','move','freeze','surprise'].indexOf(name)<0;
  var h=$('[data-focus]',screens[name]); if(h) h.focus({preventScroll:true});
  $('#stage').scrollTop=0;
}
function bump(el){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
function setStars(n){
  $$('.star').forEach(function(s,i){s.classList.toggle('on',i<n);});
  $('#progress').setAttribute('aria-label',n+' of 5 stars');
}
function hybridHTML(h,cls){
  return '<span class="hy '+(cls||'')+'" aria-hidden="true"><span class="em ha">'+ANIMALS[h.a].e+'</span><span class="em hb">'+ANIMALS[h.b].e+'</span></span>';
}
function sleepersHTML(){
  return KEYS.map(function(k){return '<div class="pod asleep" style="--pod:'+ANIMALS[k].pod+'"><span class="em">'+ANIMALS[k].e+'</span><span class="zzz">Zz</span></div>';}).join('');
}
function renderPath(){
  var p=$('#path');p.innerHTML='';
  for(var i=0;i<3;i++){
    var s=document.createElement('span');s.className='slot';
    if(i<2&&S.woken[i]){var a=ANIMALS[S.woken[i]];s.classList.add('full');s.style.setProperty('--pod',a.pod);s.innerHTML='<span class="em">'+a.e+'</span>';}
    if(i===2&&S.hybrid&&S.step>=4){s.classList.add('full');s.style.setProperty('--pod',ANIMALS[S.hybrid.a].pod);s.innerHTML=hybridHTML(S.hybrid,'');}
    p.appendChild(s);
  }
}
function reset(){S.woken=[];S.cur=null;S.taps=0;S.hybrid=null;S.revealed=false;S.busy=false;S.step=0;setStars(0);renderPath();}

/* ---------- wake ---------- */
function renderGrid(){
  var g=$('#grid');g.innerHTML='';
  KEYS.forEach(function(k){
    var a=ANIMALS[k],awake=S.woken.indexOf(k)>=0;
    var b=document.createElement('button');b.type='button';
    b.className='pod '+(awake?'awake':'asleep');b.style.setProperty('--pod',a.pod);b.setAttribute('data-k',k);
    b.setAttribute('aria-label',awake?a.n+', awake. Tap to hear it.':'Sleeping '+a.n+'. Tap to wake it up.');
    b.innerHTML='<span class="em" aria-hidden="true">'+a.e+'</span>'+(awake?'':'<span class="zzz" aria-hidden="true">Zz</span>');
    g.appendChild(b);
  });
}
function gotoWake(){
  var first=S.woken.length===0;
  S.busy=false;
  $('#wakeTitle').textContent=first?'Tap a sleepy animal to wake it up!':'Who is next? Tap another sleepy animal!';
  $('#wakeSub').textContent=first?'Shh... the zoo is waking up.':'Tap a friend who is still snoozing.';
  renderGrid();
  show('wake',first?'dusk':'dawn');
  say($('#wakeTitle').textContent);
}
$('#grid').addEventListener('click',function(e){
  var b=e.target.closest('.pod');if(!b||S.busy) return;
  var k=b.getAttribute('data-k');
  if(S.woken.indexOf(k)>=0){SOUNDS[k]();bump(b);return;}
  S.busy=true;S.cur=k;
  b.classList.remove('asleep');b.classList.add('awake');
  var z=b.querySelector('.zzz');if(z) z.remove();
  bump(b);SOUNDS[k]();
  later(function(){say(ANIMALS[k].n+'!');},600);
  later(function(){gotoMove(k);},1500);
});

/* ---------- move ---------- */
function gotoMove(k){
  var a=ANIMALS[k];S.cur=k;S.taps=0;S.busy=false;
  var hero=$('#hero');hero.style.setProperty('--pod',a.pod);
  hero.innerHTML='<span class="em '+a.anim+'" aria-hidden="true">'+a.e+'</span>';
  hero.setAttribute('aria-label','Tap the '+a.n.toLowerCase()+' each time you move');
  $('#moveTitle').textContent=a.move;
  $('#moveSub').textContent='Do the move 3 times. Tap the '+a.n.toLowerCase()+' each time!';
  $$('#dots .dot').forEach(function(d){d.classList.remove('on');});
  $('#moveDone').classList.remove('pulse');
  show('move',S.woken.length===0?'dusk':'dawn');
  later(function(){say(a.move);},350);
}
$('#hero').addEventListener('click',function(){
  var k=S.cur;if(!k) return;
  SOUNDS[k]();bump($('#hero'));
  if(S.taps<3){
    S.taps++;
    $$('#dots .dot').forEach(function(d,i){d.classList.toggle('on',i<S.taps);});
    say(['One','Two','Three!'][S.taps-1]);
    if(S.taps===3){confetti(40,W/2,H*.45);$('#moveDone').classList.add('pulse');later(chime,250);}
  }
});
$('#moveDone').addEventListener('click',function(){
  if(S.busy) return;S.busy=true;
  var k=S.cur;if(S.woken.indexOf(k)<0) S.woken.push(k);
  S.step=S.woken.length;setStars(S.step);renderPath();
  chime();confetti(90,W/2,H*.5);say('Great job!');
  later(function(){if(S.woken.length<2) gotoWake(); else gotoFreeze();},1600);
});

/* ---------- freeze gate ---------- */
function gotoFreeze(){
  S.busy=false;
  var sc=$('#scene');sc.className='scene';
  $$('.pod',sc).forEach(function(n){n.remove();});
  var door=sc.querySelector('.door');
  S.woken.slice(0,2).forEach(function(k){
    var a=ANIMALS[k],d=document.createElement('div');
    d.className='pod';d.style.setProperty('--pod',a.pod);
    d.innerHTML='<span class="em" aria-hidden="true">'+a.e+'</span>';
    sc.insertBefore(d,door);
  });
  $('#ring').hidden=true;$('#ring').classList.remove('run');
  $('#freezeTitle').textContent='The zoo gate is open. Time to dance!';
  $('#freezeSub').textContent='Tap Dance. When the gate closes, freeze!';
  $('#danceBtn').hidden=false;$('#freezeNext').hidden=true;
  show('freeze','dawn');
  later(function(){say('The zoo gate is open. Time to dance!');},300);
}
$('#danceBtn').addEventListener('click',function(){
  var sc=$('#scene');$('#danceBtn').hidden=true;sc.classList.add('dance');
  $('#freezeTitle').textContent='Dance, dance, dance!';
  $('#freezeSub').textContent='Wiggle and shake your whole body.';
  say('Dance, dance, dance!');
  var notes=[523,587,659,784,880,784,659,587],i=0;
  danceTimer=setInterval(function(){tone({type:'triangle',f0:notes[i++%notes.length],d:.22,v:.16});},260);
  later(function(){
    clearInterval(danceTimer);clunk();
    sc.classList.add('closed','frozen');
    $('#freezeTitle').textContent='Zoo gate closed! FREEZE!';
    $('#freezeSub').textContent='Stay still like a statue until the ring is full.';
    say('Zoo gate closed! Freeze like a statue!');
    var ring=$('#ring');ring.hidden=false;ring.classList.remove('run');void ring.offsetWidth;ring.classList.add('run');
    $('#ringNum').textContent='5';
    [1,2,3,4].forEach(function(n){later(function(){$('#ringNum').textContent=String(5-n);},n*1000);});
    later(function(){$('#ringNum').textContent='';},5000);
    later(function(){
      sc.classList.remove('closed','frozen','dance');
      ring.hidden=true;chime();confetti(100,W/2,H*.45);
      $('#freezeTitle').textContent='You froze like a statue!';
      $('#freezeSub').textContent='The gate is open again. Great job!';
      say('Wow! You froze like a statue!');
      $('#freezeNext').hidden=false;
      S.step=3;setStars(3);
    },5400);
  },4500);
});
$('#freezeNext').addEventListener('click',function(){gotoSurprise();});

/* ---------- surprise animal ---------- */
function newHybrid(){var a,b;do{a=pick(KEYS);b=pick(KEYS);}while(a===b);return {a:a,b:b};}
function gotoSurprise(){
  S.busy=false;S.revealed=false;
  var box=$('#mystery');box.style.setProperty('--pod','var(--lilac)');
  box.innerHTML='<span class="q">?</span>';
  box.setAttribute('aria-label','Mystery animal. Tap to see who it is.');
  $('#surpriseTitle').textContent='Surprise! A mixed-up animal is hiding.';
  $('#surpriseSub').textContent='Tap the question mark to see who it is.';
  $('#surpriseBtns').hidden=true;
  show('surprise','day');
  later(function(){say('Surprise! A mixed-up animal is hiding. Tap the question mark!');},300);
}
function reveal(){
  S.revealed=true;
  var h=newHybrid();S.hybrid=h;
  var A=ANIMALS[h.a],B=ANIMALS[h.b],box=$('#mystery');
  box.style.setProperty('--pod',A.pod);
  box.innerHTML=hybridHTML(h,'m-silly');
  box.setAttribute('aria-label',A.n+'-'+B.n+'. Tap to hear it.');
  bump(box);boing();SOUNDS[h.a]();later(function(){SOUNDS[h.b]();},750);
  $('#surpriseTitle').textContent='It is a '+A.n+'-'+B.n+'!';
  $('#surpriseSub').textContent='Make up your own move! Idea: '+pick(IDEAS);
  later(function(){say('It is a '+A.n+' '+B.n+'! Make up your own move!');},900);
  $('#surpriseBtns').hidden=false;
}
$('#mystery').addEventListener('click',function(){
  if(!S.revealed){reveal();return;}
  var h=S.hybrid;bump($('#mystery'));SOUNDS[h.a]();later(function(){SOUNDS[h.b]();},750);
});
$('#againBtn').addEventListener('click',reveal);
$('#surpriseDone').addEventListener('click',function(){
  if(S.busy) return;S.busy=true;
  S.step=4;setStars(4);renderPath();
  chime();confetti(100,W/2,H*.5);say('Wonderful!');
  later(gotoParade,1600);
});

/* ---------- parade ---------- */
function gotoParade(){
  S.step=5;setStars(5);
  var t=$('#track');t.innerHTML='';
  var order=S.woken.concat(KEYS.filter(function(k){return S.woken.indexOf(k)<0;}));
  order.forEach(function(k){
    var a=ANIMALS[k],d=document.createElement('div');
    d.className='pod';d.style.setProperty('--pod',a.pod);
    d.innerHTML='<span class="em">'+a.e+'</span>';t.appendChild(d);
  });
  if(S.hybrid){
    var hd=document.createElement('div');hd.className='pod';hd.style.setProperty('--pod',ANIMALS[S.hybrid.a].pod);
    hd.innerHTML=hybridHTML(S.hybrid,'');t.appendChild(hd);
  }
  show('parade','day');
  later(function(){say('Parade time! March around the room!');},300);
  later(function(){beatTimer=setInterval(drum,500);},2200);
}
$('#roarBtn').addEventListener('click',function(){
  KEYS.forEach(function(k,i){later(function(){SOUNDS[k]();},i*180);});
  confetti(170,W/2,H*.5);
  var st=$('#stage');st.classList.remove('shake');void st.offsetWidth;st.classList.add('shake');
});
$('#sleepBtn').addEventListener('click',gotoSleep);

/* ---------- bedtime ---------- */
function gotoSleep(){
  show('sleep','night');
  later(function(){say('Shh. Everyone is falling asleep. Sweet dreams, zoo!');},400);
  [392,330,262,330,392,330,262].forEach(function(f,i){later(function(){tone({type:'sine',f0:f,d:.7,v:.12,a:.1});},1500+i*600);});
}
$('#againAll').addEventListener('click',function(){reset();show('title','night');});

/* ---------- shared controls ---------- */
$('#playBtn').addEventListener('click',function(){reset();pop();gotoWake();});
$('#snd').addEventListener('click',function(){
  soundOn=!soundOn;
  var b=$('#snd');b.setAttribute('aria-pressed',String(soundOn));b.setAttribute('aria-label',soundOn?'Sound on':'Sound off');
  if(!soundOn){try{speechSynthesis.cancel();}catch(e){}} else {pop();}
});
document.addEventListener('click',function(e){
  var b=e.target.closest('.say');if(!b) return;
  var h=b.closest('.prompt').querySelector('h1,h2');if(h) say(h.textContent);
});
document.addEventListener('visibilitychange',function(){
  if(document.hidden){try{speechSynthesis.cancel();}catch(e){} clearInterval(beatTimer);clearInterval(danceTimer);}
});

/* ---------- start ---------- */
$('#titleRow').innerHTML=sleepersHTML();
$('#sleepRow').innerHTML=sleepersHTML();
reset();
show('title','night');
})();