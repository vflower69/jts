if (window.location.hostname !== "jimothytracker.org") {
      document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
(()=>{
 const canvas=document.getElementById('c'),ctx=canvas.getContext('2d');
 const $=id=>document.getElementById(id);
 let W=0,H=0,DPR=1, running=false,paused=false,muted=false,score=0,time=45,last=0,spawn=0,items=[],particles=[],keys={},pointer=null,player={x:0,y:0,tx:0};
 let best=Number(localStorage.getItem('wgBest')||0); $('best').textContent=best;
 let audio=null;
 function sound(type){
   if(muted)return;
   try{
    audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume();
    const now=audio.currentTime, osc=audio.createOscillator(), gain=audio.createGain();
    osc.connect(gain);gain.connect(audio.destination);
    const presets={yum:[560,920,.12,'sine'],bad:[170,75,.24,'sawtooth'],pop:[320,180,.08,'triangle'],win:[440,880,.3,'sine'],start:[260,620,.18,'square']};
    let p=presets[type]||presets.pop;osc.type=p[3];osc.frequency.setValueAtTime(p[0],now);osc.frequency.exponentialRampToValueAtTime(Math.max(30,p[1]),now+p[2]);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.12,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+p[2]);
    osc.start(now);osc.stop(now+p[2]+.02);
   }catch(e){}
 }
 function resize(){
  const rect=canvas.getBoundingClientRect();DPR=Math.min(devicePixelRatio||1,2);W=rect.width;H=rect.height;
  canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);
  player.y=H*.82;player.x=Math.max(42,Math.min(W-42,player.x||W/2));player.tx=player.x;
 }
 addEventListener('resize',resize);resize();
 const rand=(a,b)=>a+Math.random()*(b-a);
 function burst(x,y,color,n=12){for(let i=0;i<n;i++)particles.push({x,y,vx:rand(-170,170),vy:rand(-190,80),life:rand(.35,.8),max:.8,color,size:rand(3,8),rot:rand(0,6)})}
 function startGame(){
  score=0;time=45;items=[];particles=[];spawn=0;running=true;paused=false;player.x=W/2;player.tx=W/2;
  $('score').textContent=0;$('time').textContent=45;$('start').classList.add('hidden');$('end').classList.add('hidden');$('pauseScreen').classList.add('hidden');$('pause').textContent='Ⅱ';sound('start');last=performance.now();requestAnimationFrame(loop);
 }
 function endGame(){
  running=false;let title=score>=180?'POTATO LEGEND!':score>=90?'SNACK CHAMP!':'ADORABLE DISASTER!';
  $('endTitle').textContent=title;$('endEmoji').textContent=score>=180?'👑🥔':score>=90?'🏆🍕':'🫡🥔';
  $('endText').innerHTML=`You gobbled <b>${score}</b> points worth of delicious nonsense!<br>${score>best?'NEW PERSONAL BEST!':'Personal best: '+best+' points.'}`;
  $('end').classList.remove('hidden');sound('win');
 }
 function addItem(){
  const bad=Math.random()<.23, types=bad?['💩','🧦','🦠']:['🍕','🍩','🍓','🍟','🌮','🧀','🍉','🧁'];
  items.push({x:rand(24,W-24),y:-35,vy:rand(145,245)*(1+(45-time)*.012),emoji:types[Math.floor(Math.random()*types.length)],bad,r:23,rot:rand(-.5,.5)});
 }
 function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),480)}
 function update(dt){
  time=Math.max(0,time-dt);$('time').textContent=Math.ceil(time);
  const speed= W*.9;
  if(keys.ArrowLeft||keys.a)player.tx-=speed*dt;
  if(keys.ArrowRight||keys.d)player.tx+=speed*dt;
  player.tx=Math.max(34,Math.min(W-34,player.tx));player.x+=(player.tx-player.x)*Math.min(1,dt*13);
  spawn-=dt;if(spawn<=0){addItem();spawn=Math.max(.25,.78-(45-time)*.009);}
  for(let i=items.length-1;i>=0;i--){
   let a=items[i];a.y+=a.vy*dt;a.rot+=dt*(a.bad?-1:1);
   const dx=a.x-player.x,dy=a.y-player.y;
   if(Math.hypot(dx,dy)<a.r+27){
    if(a.bad){score=Math.max(0,score-15);burst(a.x,a.y,'#a6ff83',16);toast('EWWWW! −15');sound('bad');}
    else{score+=10;burst(a.x,a.y,'#ffd84d',12);toast(['YUM! +10','NOM NOM!','GOBBLE!','SNACKTASTIC!'][Math.floor(Math.random()*4)]);sound('yum');}
    $('score').textContent=score;items.splice(i,1);continue;
   }
   if(a.y>H+45)items.splice(i,1);
  }
  for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=330*dt;if(p.life<=0)particles.splice(i,1);}
  if(time<=0)endGame();
 }
 function draw(){
  ctx.clearRect(0,0,W,H);
  // twinkly space confetti
  for(let i=0;i<35;i++){let x=(i*137.5+Math.sin(performance.now()/1300+i)*18)%W,y=(i*83.7)%H;ctx.globalAlpha=.25+.25*Math.sin(performance.now()/500+i);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,(i%3)+.5,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
  // ground glow
  let g=ctx.createRadialGradient(player.x,H*.86,5,player.x,H*.86,130);g.addColorStop(0,'#ff5e9c33');g.addColorStop(1,'#ff5e9c00');ctx.fillStyle=g;ctx.fillRect(player.x-140,H*.7,280,H*.3);
  items.forEach(a=>{ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.sin(a.rot)*.22);ctx.font=`${Math.max(28,Math.min(48,W*.095))}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=a.bad?'#a6ff83':'#ffd84d';ctx.shadowBlur=13;ctx.fillText(a.emoji,0,0);ctx.restore();});
  // goofy potato hero
  ctx.save();ctx.translate(player.x,player.y);let wob=Math.sin(performance.now()/95)*.055;ctx.rotate(wob);
  ctx.shadowColor='#ff5e9c';ctx.shadowBlur=25;
  ctx.fillStyle='#e9b66b';ctx.beginPath();ctx.ellipse(0,0,34,29,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle='#9e653e';ctx.lineWidth=2;ctx.stroke();
  // tiny arms
  ctx.strokeStyle='#e9b66b';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-26,5);ctx.lineTo(-42,15+Math.sin(performance.now()/120)*4);ctx.moveTo(26,5);ctx.lineTo(42,15-Math.sin(performance.now()/120)*4);ctx.stroke();
  // eyes
  ctx.fillStyle='#241d30';ctx.beginPath();ctx.ellipse(-11,-6,4,6,0,0,Math.PI*2);ctx.ellipse(11,-6,4,6,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#8c3d54';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,5,9,.15,Math.PI-.15);ctx.stroke();
  ctx.fillStyle='#ff799d';ctx.beginPath();ctx.arc(-19,4,5,0,Math.PI*2);ctx.arc(19,4,5,0,Math.PI*2);ctx.fill();
  // sprout
  ctx.strokeStyle='#76f0c2';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-27);ctx.quadraticCurveTo(-7,-39,0,-43);ctx.stroke();ctx.fillStyle='#76f0c2';ctx.beginPath();ctx.ellipse(-5,-42,7,4,-.5,0,Math.PI*2);ctx.ellipse(6,-45,7,4,.5,0,Math.PI*2);ctx.fill();
  ctx.restore();
  particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
 }
 function loop(now){if(!running||paused)return;let dt=Math.min(.035,(now-last)/1000||0);last=now;update(dt);draw();if(running)requestAnimationFrame(loop);}
 function setPointer(e){const r=canvas.getBoundingClientRect();player.tx=e.clientX-r.left;}
 canvas.addEventListener('pointerdown',e=>{pointer=e.pointerId;canvas.setPointerCapture(pointer);setPointer(e);});
 canvas.addEventListener('pointermove',e=>{if(pointer!==null)setPointer(e);});
 canvas.addEventListener('pointerup',()=>pointer=null);canvas.addEventListener('pointercancel',()=>pointer=null);
 addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key==='Escape'&&running)togglePause();});
 addEventListener('keyup',e=>keys[e.key]=false);
 function togglePause(){if(!running)return;paused=!paused;$('pauseScreen').classList.toggle('hidden',!paused);$('pause').textContent=paused?'▶':'Ⅱ';if(!paused){last=performance.now();requestAnimationFrame(loop);}}
 $('play').onclick=startGame;$('again').onclick=startGame;$('pause').onclick=togglePause;$('resume').onclick=togglePause;
 $('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'🔇':'🔊';if(!muted)sound('pop');};
 // initial idle animation
 function idle(){if(!running){draw();requestAnimationFrame(idle);}}idle();
})();