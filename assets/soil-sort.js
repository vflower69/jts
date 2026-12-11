if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
const SOILS=[
 {n:'Black',m:'Munsell 10YR 2/1',c:'#2b231e',d:['#0f0c0a','#4a3c30','#7a6248'],dots:150,r:2.2},
 {n:'Red',m:'Munsell 2.5YR 4/6',c:'#a2432a',d:['#7a2c19','#c05c3a','#5e2114'],dots:130,r:2.6},
 {n:'Clay',m:'Gley 1 6/10Y',c:'#8c9a93',d:['#7d8c85','#9ba8a1'],dots:30,r:4,cracks:true},
 {n:'Silt',m:'Munsell 10YR 5/3',c:'#927a55',d:['#a58f6a','#7f6945'],dots:50,r:1,bands:true},
 {n:'Sand',m:'Munsell 10YR 8/4',c:'#e8c67f',d:['#fbe7b4','#c99f55','#a67c3d','#fff3d6'],dots:380,r:1.2}];
function texture(s){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  let seed=s.n.length*977+s.dots;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  g.fillStyle=s.c;g.fillRect(0,0,64,64);
  if(s.bands){for(let y=3;y<64;y+=8){g.fillStyle=s.d[(y>>3)&1];g.fillRect(0,y,64,2)}}
  for(let i=0;i<s.dots;i++){g.fillStyle=s.d[i%s.d.length];g.beginPath();g.arc(rnd()*64,rnd()*64,.4+rnd()*s.r,0,7);g.fill()}
  if(s.cracks){g.strokeStyle='#5f6d66';g.lineWidth=1;for(let i=0;i<7;i++){let x=rnd()*56,y=rnd()*56;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){x+=rnd()*14-4;y+=rnd()*12-6;g.lineTo(x,y)}g.stroke()}}
  return `url(${c.toDataURL()})`;
}
const TEX=SOILS.map(texture);

/* rules */
const CAP=4;
const done=j=>j.length===CAP&&j.every(t=>t===j[0]);
const run=j=>{let n=0;while(n<j.length&&j[j.length-1-n]===j[j.length-1])n++;return n};
function amount(s,a,b){
  const A=s[a],B=s[b];
  if(a===b||!A.length||done(A))return 0;
  const t=A[A.length-1],match=B.length&&B[B.length-1]===t;
  if(B.length&&!match)return 0;
  return Math.min(run(A),CAP-B.length);
}
function apply(s,a,b,n){const x=s.map(j=>j.slice());for(let i=0;i<n;i++)x[b].push(x[a].pop());return x}
const won=s=>s.every(j=>!j.length||done(j));
function moves(s){
  const out=[];
  for(let a=0;a<s.length;a++){let usedEmpty=false;
    for(let b=0;b<s.length;b++){const n=amount(s,a,b);if(!n)continue;
      const empty=!s[b].length;
      if(empty){if(usedEmpty||run(s[a])===s[a].length)continue;usedEmpty=true}
      const next=apply(s,a,b,n);
      const score=(done(next[b])?8:0)+(empty?0:4)+(done(next[a])?3:0)+(!next[a].length?2:0);
      out.push({a,b,n,next,score});
    }}
  return out.sort((x,y)=>y.score-x.score);
}
function solve(start,limit){
  const seen=new Set();let nodes=0;
  function dfs(s,depth){
    if(won(s))return [];
    if(++nodes>limit||depth>150)return null;
    const k=s.map(j=>j.join('')).sort().join('|');
    if(seen.has(k))return null;seen.add(k);
    for(const m of moves(s)){const r=dfs(m.next,depth+1);if(r){r.unshift(m);return r}}
    return null;
  }
  return dfs(start,0);
}
function deal(){
  for(;;){
    const bag=[];for(let t=0;t<5;t++)bag.push(t,t,t,t);
    for(let i=bag.length-1;i>0;i--){const k=Math.random()*(i+1)|0;[bag[i],bag[k]]=[bag[k],bag[i]]}
    const s=[0,1,2,3,4].map(i=>bag.slice(i*4,i*4+4));
    const bad=s.some(j=>j.some((v,i)=>i>1&&v===j[i-1]&&v===j[i-2]));
    if(bad)continue;
    s.push([],[]);
    if(solve(s,20000))return s;
  }
}

/* interface */
const $=id=>document.getElementById(id),board=$('board');
let G,sel=null,busy=false;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
function newGame(level){const s=deal();G={level,s,start:s,hist:[],extra:false};sel=null;render();say('')}
const say=t=>$('msg').textContent=t;
function layerEl(t){const d=document.createElement('div');d.className='layer';d.style.backgroundImage=TEX[t];d.innerHTML=`<span>${SOILS[t].n}</span>`;return d}
function render(){
  const focus=document.activeElement?.dataset?.i;
  board.replaceChildren(...G.s.map((j,i)=>{
    const b=document.createElement('button');b.type='button';b.dataset.i=i;
    b.className='jar'+(done(j)?' done':'')+(sel===i?' sel':'');
    b.setAttribute('aria-label',`Jar ${i+1}: `+(j.length?j.map(t=>SOILS[t].n).join(', ')+', bottom to top':'empty'));
    b.setAttribute('aria-pressed',sel===i);
    const g=document.createElement('div');g.className='glass';g.append(...j.map(layerEl));b.append(g);
    b.onclick=()=>tap(i);return b;
  }));
  fit();
  if(focus!==undefined)board.children[focus]?.focus({preventScroll:true});
  $('level').textContent=G.level;$('moves').textContent=G.hist.length;
  $('sorted').textContent=G.s.filter(done).length+'/5';
  $('undo').disabled=!G.hist.length;$('extra').disabled=G.extra;
}
/* pick the number of columns that gives the biggest jars in the space left over */
function fit(){
  const stage=$('stage'),W=stage.clientWidth,H=stage.clientHeight,n=G.s.length;
  let jw=0,cols=n;
  for(let c=1;c<=n;c++){
    const rows=Math.ceil(n/c);
    const size=Math.min(W/(c*1.25-.25),(H-14*rows-2)/(rows*2.88+(rows-1)*.45+.35),92);
    if(size>jw){jw=size;cols=c}
  }
  jw=Math.floor(jw);
  const m=board.parentElement.parentElement.style;
  m.setProperty('--jw',jw+'px');m.setProperty('--lh',Math.floor(jw*.72)+'px');
  board.style.width=Math.ceil(cols*jw+(cols-1)*jw*.25)+1+'px';
}
new ResizeObserver(()=>{if(G&&!busy)fit()}).observe($('stage'));
function shake(i){const e=board.children[i];e.classList.remove('no');void e.offsetWidth;e.classList.add('no')}
async function tap(i){
  if(busy||won(G.s))return;
  board.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));
  if(sel===null){
    if(!G.s[i].length)return;
    if(done(G.s[i])){say('That jar is sorted and corked. Use Undo to reopen it.');return}
    sel=i;say('');render();return;
  }
  if(sel===i){sel=null;render();return}
  const a=sel,n=amount(G.s,a,i);
  if(!n){
    const A=G.s[a],B=G.s[i];
    say(B.length===CAP?'That jar is full.':`Rejected. ${SOILS[A[A.length-1]].n} can't go on ${SOILS[B[B.length-1]].n.toLowerCase()}.`);
    shake(i);
    if(B.length&&!done(B)){sel=i}else sel=null;
    render();return;
  }
  busy=true;sel=null;say('');
  await pour(a,i,n);
  G.hist.push(G.s);G.s=apply(G.s,a,i,n);render();busy=false;
  if(won(G.s)){say(`All 5 soils sorted in ${G.hist.length} moves. Tap New puzzle for level ${G.level+1}.`);$('next').classList.add('primary')}
  else if(!moves(G.s).length)say('No pours left. Undo or add a jar.');
}
async function pour(a,b,n){
  if(calm)return;
  const src=board.children[a],dst=board.children[b];
  const t=G.s[a][G.s[a].length-1];
  const sx=src.offsetLeft,sy=src.offsetTop,dx=dst.offsetLeft,dy=dst.offsetTop;
  const w=src.offsetWidth,h=src.offsetHeight,dir=dx>=sx?1:-1,ang=70*Math.PI/180;
  /* put the pouring lip just above the target's mouth */
  const lx=dir*w/2,ly=-h/2+4;
  const rx=lx*Math.cos(dir*ang)-ly*Math.sin(dir*ang),ry=lx*Math.sin(dir*ang)+ly*Math.cos(dir*ang);
  const tx=dx+w/2-(sx+w/2+rx),ty=(dy-14)-(sy+h/2+ry);
  src.style.zIndex=20;src.style.transform=`translate(${tx}px,${ty}px) rotate(${dir*70}deg)`;
  await wait(300);
  const r=dst.getBoundingClientRect(),lh=src.querySelector('.layer').offsetHeight;
  const st=document.createElement('div');st.className='stream';
  Object.assign(st.style,{left:r.left+r.width/2-4.5+'px',top:r.top-14+'px',height:h-G.s[b].length*lh+8+'px',backgroundImage:TEX[t]});
  document.body.append(st);
  const glass=dst.querySelector('.glass');
  const added=Array.from({length:n},()=>{const e=layerEl(t);e.style.height='0px';glass.append(e);return e});
  const gone=[...src.querySelectorAll('.layer')].slice(-n);
  void glass.offsetHeight;
  added.forEach(e=>e.style.height='');gone.forEach(e=>e.style.height='0px');
  await wait(340);
  st.remove();src.style.transform='';
  await wait(260);
}
$('undo').onclick=()=>{if(busy||!G.hist.length)return;G.s=G.hist.pop();if(G.extra&&G.s.length<8)G.s=[...G.s,[]];sel=null;$('next').classList.remove('primary');say('');render()};
$('restart').onclick=()=>{if(busy)return;G={...G,s:G.start,hist:[],extra:false};sel=null;$('next').classList.remove('primary');say('');render()};
$('next').onclick=()=>{if(busy)return;const up=won(G.s)?1:0;$('next').classList.remove('primary');newGame(G.level+up)};
$('extra').onclick=()=>{if(busy||G.extra)return;G.extra=true;G.s=[...G.s,[]];sel=null;say('Extra jar added.');render()};
$('hint').onclick=()=>{
  if(busy||won(G.s))return;sel=null;render();
  const path=solve(G.s,60000);
  if(!path){say('No route found from here. Try Undo or add a jar.');return}
  const m=path[0];board.children[m.a].classList.add('hint');board.children[m.b].classList.add('hint');
  say(`Pour jar ${m.a+1} into jar ${m.b+1}.`);
};
$('key').replaceChildren(...SOILS.map((s,i)=>{const li=document.createElement('li');li.innerHTML=`<i></i><span><b>${s.n}</b><small>${s.m}</small></span>`;li.firstChild.style.backgroundImage=TEX[i];return li}));
newGame(1);
