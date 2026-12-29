/*! © 2026 Jimothytracker.org. All rights reserved
 * Tower of Hanoi, game code, artwork and design are protected by copyright.
 * Copying, reproducing, redistributing or hosting this code elsewhere without
 * written permission from Jimothytracker.org is prohibited. */
(function(){var h=String(location.hostname).toLowerCase();if(h!=='jimothytracker.org'&&!h.endsWith('.jimothytracker.org')){location.replace('https://jimothytracker.org/');throw new Error('x')}})();

const $=id=>document.getElementById(id),board=$('board');
const colors=['#c8372d','#d9701a','#a98410','#3f8a3a','#12808a','#2b62b8','#6a46a8','#a8397a','#7a5230','#4d5d66','#8c2f4b','#2f6b52'];
/* [pegs, discs, fewest moves] */
const LEVELS=[[3,3,7],[3,4,15],[4,6,17],[4,7,25],[5,9,27],[5,10,31],[6,11,33],[6,12,37]];
let zones=[],level=0,P=3,dist=null,distLevel=-1,trail=[],plan=null;
let n=4,pegs,discs=[],sel=null,history=[],moves=0,start=0,ticker=null,auto=null,helped=false,won=false,drag=null;
const key=i=>{const [p,d]=LEVELS[i];return 'hanoi-best-'+(p===3?'':p+'-')+d};
const best=i=>{try{return +localStorage.getItem(key(i))||0}catch(e){return 0}};
const x=p=>(p+.5)*100/P;
function drawLevels(){
  $('levels').replaceChildren(...LEVELS.map(([p,d,m],i)=>{
    const b=document.createElement('button'),s=best(i);
    b.textContent=(i+1)+(s?(s===m?'★':'✓'):'');b.title=`Level ${i+1}: ${p} pegs, ${d} discs`;b.setAttribute('aria-label',b.title);b.setAttribute('aria-current',i===level);
    b.onclick=()=>{level=i;reset()};return b;
  }));
}
function drawPegs(){
  board.querySelectorAll('.rod,.zone').forEach(e=>e.remove());zones=[];
  for(let p=0;p<P;p++){
    const r=document.createElement('div');r.className='rod';r.style.left=x(p)+'%';
    const z=document.createElement('button');z.className='zone';z.textContent=p+1;z.setAttribute('aria-label','Peg '+(p+1));
    z.style.left=p*100/P+'%';z.style.width=100/P+'%';
    z.onclick=e=>{if(e.detail===0)press(p)};
    board.append(r,z);zones.push(z);
  }
}
function layout(){
  const u=Math.max(3,Math.min(36,(board.clientHeight-42)/(n+1.7)));
  board.querySelectorAll('.rod').forEach(r=>r.style.height=(n+.4)*u+'px');
  discs.forEach(el=>{if(el){el.style.height=el.style.lineHeight=Math.max(2,u-1)+'px';el.style.fontSize=Math.min(14,u*.72)+'px'}});
  pegs.forEach((s,p)=>s.forEach((d,i)=>{
    if(drag&&drag.d===d&&drag.moved)return;
    const el=discs[d];el.style.left=x(p)+'%';
    el.style.bottom=34+(sel===p&&i===s.length-1?n+.5:i)*u+'px';
  }));
  zones.forEach((z,p)=>z.classList.toggle('from',sel===p));
  $('moves').textContent=moves;$('min').textContent=LEVELS[level][2];$('best').textContent=best(level)||'–';
  $('undo').disabled=!history.length||!!auto||won;$('hint').disabled=!!auto||won;
  $('solve').textContent=auto?'Stop':'Solve';$('solve').disabled=won;$('solve').hidden=!$('next').hidden;
}
const say=t=>$('msg').textContent=t||`${n} discs: drag or tap to move them all to peg ${P}.`;
const clearHint=()=>zones.forEach(z=>z.classList.remove('hint'));
function stopAuto(){clearInterval(auto);auto=null}
function reset(){
  stopAuto();clearInterval(ticker);ticker=null;drag=null;clearHint();
  [P,n]=LEVELS[level];pegs=Array.from({length:P},()=>[]);drawPegs();drawLevels();$('next').hidden=true;
sel=null;history=[];trail=[];plan=null;moves=0;helped=false;won=false;
  discs.forEach(e=>e&&e.remove());discs=[];
  for(let d=n;d>=1;d--){
    const el=document.createElement('div');el.className='disc';el.textContent=d;
    el.style.width=94/P*(.4+.6*(d-1)/(n-1))+'%';el.style.background=colors[d-1];
    board.appendChild(el);discs[d]=el;pegs[0].push(d);
  }
  $('time').textContent='0:00';say('');layout();
}
function tick(){const s=Math.floor((Date.now()-start)/1000);$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function move(a,b,undoing){
  const d=pegs[a].at(-1),t=pegs[b].at(-1);
  if(d===undefined||a===b)return false;
  if(t!==undefined&&t<d){say(`Disc ${d} can't go on the smaller disc ${t}.`);return false}
  pegs[b].push(pegs[a].pop());clearHint();say('');
  const last=trail.at(-1);
  if(last&&last[0]===b&&last[1]===a)trail.pop();else trail.push([a,b]);
  if(undoing)moves--;else{history.push([a,b]);moves++}
  if(!ticker){start=Date.now();ticker=setInterval(tick,500)}
  if(pegs[P-1].length===n){
    won=true;clearInterval(ticker);tick();stopAuto();
    const min=LEVELS[level][2];
    if(helped)say(`Solved with help in ${moves} moves. Restart to earn a mark for this level.`);
    else{
      if(!best(level)||moves<best(level))try{localStorage.setItem(key(level),moves)}catch(e){}
      say(moves===min?`Perfect! Solved in ${moves} moves, the fewest possible.`:`Solved in ${moves} moves. The fewest possible is ${min}.`);
    }
    $('next').hidden=level===LEVELS.length-1;drawLevels();
  }
  return true;
}
/* Shortest route: search outward from the finished position, once per level.
   A state is a base-P number whose digit i is the peg holding disc i+1. */
function distances(){
  if(distLevel===level)return dist;
  const size=P**n,pow=Array.from({length:n},(_,i)=>P**i),queue=new Int32Array(size),top=new Int8Array(P);
  dist=new Int16Array(size).fill(-1);distLevel=level;
  queue[0]=size-1;dist[size-1]=0;
  for(let head=0,tail=1;head<tail;head++){
    const s=queue[head];top.fill(n);
    for(let d=0,r=s;d<n;d++,r=(r/P)|0){const p=r%P;if(top[p]===n)top[p]=d}
    for(let a=0;a<P;a++){const d=top[a];if(d===n)continue;
      for(let b=0;b<P;b++){if(top[b]<=d)continue;
        const t=s+(b-a)*pow[d];if(dist[t]<0){dist[t]=dist[s]+1;queue[tail++]=t}}}
  }
  return dist;
}
/* Big levels have too many positions to search, so follow the standard
   multi-peg (Frame-Stewart) solution, stepping back to it if you've strayed. */
const memo={};
function cost(n,p){
  if(n<2)return [n,0];
  if(p<3)return [Infinity,0];
  const id=n+','+p;
  if(!memo[id]){let b=[Infinity,0];
    for(let k=1;k<n;k++){const c=2*cost(k,p)[0]+cost(n-k,p-1)[0];if(c<b[0])b=[c,k]}
    memo[id]=b}
  return memo[id];
}
function route(count,from,to,free,out){
  if(!count)return out;
  if(count===1){out.push([from,to]);return out}
  const k=cost(count,free.length+2)[1],mid=free[0];
  route(k,from,mid,[to,...free.slice(1)],out);
  route(count-k,from,to,free.slice(1),out);
  route(k,mid,to,[from,...free.slice(1)],out);
  return out;
}
const code=ps=>ps.map(s=>s.join('.')).join('|');
function planned(){
  if(!plan){
    plan=new Map();const sim=Array.from({length:P},()=>[]);
    for(let d=n;d;d--)sim[0].push(d);
    for(const [a,b] of route(n,0,P-1,[...Array(P-2)].map((_,i)=>i+1),[])){
      plan.set(code(sim),[a,b]);sim[b].push(sim[a].pop())}
  }
  const m=plan.get(code(pegs));if(m)return m;
  const t=trail.at(-1);return t?[t[1],t[0]]:null;
}
function nextMove(){
  if(P**n>2500000)return planned();
  const D=distances();let s=0;
  pegs.forEach((st,p)=>st.forEach(d=>s+=p*P**(d-1)));
  for(let a=0;a<P;a++){const d=pegs[a].at(-1);if(d===undefined)continue;
    for(let b=0;b<P;b++){const t=pegs[b].at(-1);
      if(a===b||t<d)continue;
      if(D[s+(b-a)*P**(d-1)]===D[s]-1)return [a,b];}}
  return null;
}
function press(p){
  if(auto||won)return;
  if(sel===null){if(pegs[p].length){sel=p;say('')}}
  else{const a=sel;sel=null;move(a,p)}
  layout();
}
const pegAt=e=>{const r=board.getBoundingClientRect();return Math.max(0,Math.min(P-1,Math.floor((e.clientX-r.left)/r.width*P)))};
board.addEventListener('pointerdown',e=>{
  if(auto||won||e.button||drag)return;
  const p=pegAt(e);
  if(sel!==null){press(p);return}
  if(!pegs[p].length)return;
  sel=p;drag={d:pegs[p].at(-1),from:p,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  board.setPointerCapture(e.pointerId);say('');layout();
});
board.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  drag.moved=true;const r=board.getBoundingClientRect(),el=discs[drag.d];
  el.classList.add('drag');el.style.left=(e.clientX-r.left)+'px';el.style.bottom=(r.bottom-e.clientY-el.offsetHeight/2)+'px';
});
function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  const g=drag;drag=null;discs[g.d].classList.remove('drag');
  if(g.moved){sel=null;if(e.type==='pointerup')move(g.from,pegAt(e))}
  layout();
}
board.addEventListener('pointerup',endDrag);board.addEventListener('pointercancel',endDrag);
function undo(){
  if(!history.length||auto||won||drag)return;
  sel=null;const [a,b]=history.pop();move(b,a,true);layout();
}
$('undo').onclick=undo;
$('restart').onclick=reset;$('next').onclick=()=>{level++;reset()};
$('hint').onclick=()=>{
  sel=null;layout();clearHint();const [a,b]=nextMove();helped=true;
  zones[a].classList.add('hint');zones[b].classList.add('hint');
  say(`Move disc ${pegs[a].at(-1)} from peg ${a+1} to peg ${b+1}.`);
};
$('solve').onclick=()=>{
  if(auto){stopAuto();layout();return}
  sel=null;drag=null;helped=true;
  auto=setInterval(()=>{const m=nextMove();if(m)move(...m);layout()},LEVELS[level][2]>30?280:420);
  layout();
};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k>='1'&&k<=String(P)&&k.length===1&&!drag)press(+k-1);
  else if(k==='z')undo();else if(k==='r')reset();
});
reset();
new ResizeObserver(()=>{if(!drag)layout()}).observe(board);
