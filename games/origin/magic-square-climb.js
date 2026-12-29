/*! © 2026 Jimothytracker.org. All rights reserved
 * Magic square climb, game code, artwork and design are protected by copyright.
 * Copying, reproducing, redistributing or hosting this code elsewhere without
 * written permission from Jimothytracker.org is prohibited. */
(function(){var h=String(location.hostname).toLowerCase();if(h!=='jimothytracker.org'&&!h.endsWith('.jimothytracker.org')){location.replace('https://jimothytracker.org/');throw new Error('x')}})();
const LEVELS=[{n:3,given:4,hints:1},{n:4,given:7,hints:2},{n:5,given:11,hints:3},{n:6,given:18,hints:4}];
const BASE={3:[8,1,6,3,5,7,4,9,2],4:[16,2,3,13,5,11,10,8,9,7,6,12,4,14,15,1],
5:[17,24,1,8,15,23,5,7,14,16,4,6,13,20,22,10,12,19,21,3,11,18,25,2,9],
6:[35,1,6,26,19,24,3,32,7,21,23,25,31,9,2,22,27,20,8,28,33,17,10,15,30,5,34,12,14,16,4,36,29,13,18,11]};
const $=id=>document.getElementById(id);
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function solution(n){
  let s=BASE[n].slice();
  const at=(r,c)=>s[r*n+c], build=f=>Array.from({length:n*n},(_,i)=>f(Math.floor(i/n),i%n));
  if(rnd(2))s=build((r,c)=>at(c,r));
  if(rnd(2))s=build((r,c)=>at(r,n-1-c));
  if(rnd(2))s=build((r,c)=>at(n-1-r,c));
  if(rnd(2))s=s.map(v=>n*n+1-v);
  return s;
}
let lvl=0,sol,cells,given,sel,hints,unlocked=0,won;
try{unlocked=Math.min(3,Math.max(0,+localStorage.getItem('ms-unlocked')||0))}catch(e){}
const target=n=>n*(n*n+1)/2;
function lines(n){
  const R=[...Array(n).keys()];
  return{rows:R.map(r=>R.map(c=>r*n+c)),cols:R.map(c=>R.map(r=>r*n+c)),d1:R.map(i=>i*n+i),d2:R.map(i=>i*n+n-1-i)};
}
function start(l){
  lvl=l;const{n,given:g,hints:h}=LEVELS[l];
  sol=solution(n);
  const keep=new Set(shuffle([...sol.keys()]).slice(0,g));
  given=sol.map((_,i)=>keep.has(i));
  cells=sol.map((v,i)=>keep.has(i)?v:0);
  hints=h;won=false;sel=cells.indexOf(0);
  say('');draw();
}
function say(t){$('msg').textContent=t}
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function sumBox(ids,label){
  const n=LEVELS[lvl].n,t=target(n),s=ids.reduce((a,i)=>a+cells[i],0),full=ids.every(i=>cells[i]);
  const state=full&&s===t?'good':(s>t||full)?'bad':'';
  const e=el('div',s+(state==='good'?' ✓':''),'sum '+state);e.title=label;e.setAttribute('aria-label',label+' total '+s);return e;
}
function draw(){
  const n=LEVELS[lvl].n,L=lines(n);
  $('levels').replaceChildren(...LEVELS.map((v,i)=>{
    const b=el('button',v.n+'×'+v.n+(i>unlocked?' 🔒':''));b.disabled=i>unlocked;
    b.setAttribute('aria-pressed',i===lvl);b.onclick=()=>start(i);return b}));
  $('goal').textContent=`Use 1 to ${n*n}. Every row, column and diagonal must total ${target(n)}.`;
  const B=$('board');B.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr)) 2.6rem`;B.replaceChildren();
  L.rows.forEach((row,r)=>{
    row.forEach(i=>{
      const b=el('button',cells[i]||'',given[i]?'given':'mine');
      if(i===sel&&!won)b.classList.add('sel');
      b.setAttribute('aria-label',`Row ${r+1} column ${i%n+1}, ${cells[i]||'empty'}${given[i]?', fixed':''}`);
      b.disabled=false;
      b.onclick=()=>{if(given[i]||won)return;if(sel===i&&cells[i])cells[i]=0;sel=i;say('');draw()};
      B.append(b)});
    B.append(sumBox(row,'Row '+(r+1)));
  });
  L.cols.forEach((c,i)=>B.append(sumBox(c,'Column '+(i+1))));
  B.append(sumBox(L.d1,'Diagonal from top left'));
  const d=el('p','');d.style.gridColumn='1 / -1';
  const s2=L.d2.reduce((a,i)=>a+cells[i],0);
  d.textContent=`Diagonals: ↘ ${L.d1.reduce((a,i)=>a+cells[i],0)} · ↙ ${s2}${L.d2.every(i=>cells[i])&&s2===target(n)?' ✓':''}`;
  B.append(d);
  const T=$('tray');T.replaceChildren();
  for(let v=1;v<=n*n;v++){
    const b=el('button',v);b.disabled=won||cells.includes(v);b.style.opacity=b.disabled?.3:1;
    b.onclick=()=>place(v);T.append(b)}
  $('hint').textContent=`Hint (${hints} left)`;$('hint').disabled=won||!hints;
  $('clear').disabled=won;
}
function place(v){
  if(won||sel<0||given[sel]||cells.includes(v))return;
  cells[sel]=v;
  const next=cells.findIndex((c,i)=>!c&&i>sel);
  sel=next>=0?next:cells.indexOf(0)>=0?cells.indexOf(0):sel;
  check();draw();
}
function check(){
  if(cells.includes(0))return say('');
  const n=LEVELS[lvl].n,L=lines(n);
  if(![...L.rows,...L.cols,L.d1,L.d2].every(l=>l.reduce((a,i)=>a+cells[i],0)===target(n)))
    return say('Not magic yet. Look for the totals in red.');
  won=true;
  if(lvl<3){unlocked=Math.max(unlocked,lvl+1);try{localStorage.setItem('ms-unlocked',unlocked)}catch(e){}
    say(`Solved! The ${n+1}×${n+1} level is unlocked. Tap it above.`)}
  else say('Solved! You have mastered all four levels.');
}
$('hint').onclick=()=>{
  if(won||!hints)return;
  let i=sel;
  if(i<0||given[i]||cells[i]===sol[i])i=cells.findIndex((c,k)=>c!==sol[k]);
  if(i<0)return;
  const j=cells.indexOf(sol[i]);if(j>=0)cells[j]=0;
  cells[i]=sol[i];given[i]=true;hints--;sel=cells.indexOf(0);
  say('One correct number placed and locked.');check();draw();
};
$('clear').onclick=()=>{cells=cells.map((c,i)=>given[i]?c:0);sel=cells.indexOf(0);say('');draw()};
$('new').onclick=()=>start(lvl);
let typed='',timer;
addEventListener('keydown',e=>{
  if(won||sel<0||given[sel])return;
  if(e.key==='Backspace'||e.key==='Delete'){cells[sel]=0;say('');draw();return}
  if(!/^\d$/.test(e.key))return;
  clearTimeout(timer);typed+=e.key;
  const max=LEVELS[lvl].n**2;
  const commit=()=>{const v=+typed;typed='';if(v>=1&&v<=max)place(v)};
  if(+typed*10>max)commit();else timer=setTimeout(commit,700);
});
start(0);
