// Spillogikken: fisken, manetene, poeng, liv og nivåer
const cv=$('cv'),cx=cv.getContext('2d');
const msg=$('msg');
let mode='lett',D=MODES.lett,PHASES=D.phases;
try{const m=localStorage.getItem('lyktefisk-mode');if(MODES[m]){mode=m;D=MODES[m];PHASES=D.phases}}catch(e){}
let grid,dots,score=0,lives=3,level=1,best=0,state='title',player,ghosts,fright=0,frightMax=0,eatChain=0,phaseT=0,phaseI=0,levelT=0,deathT=0,flashT=0,popups=[],T=24,dpr=1,bg=null,base=null,bonus=null,eaten=0,extra=false,pauseT=0,HB=1.6,lastTs=0,t=0;

function getBest(m){try{return +localStorage.getItem(m==='lett'?'lyktefisk-best':'lyktefisk-best-'+m)||0}catch(e){return 0}}
best=getBest(mode);$('best').textContent=best;$('modeLbl').textContent=D.name;

function tile(x,y){x=((x%W)+W)%W;if(y<0||y>=H)return'#';return grid[y][x]}
function passable(e,x,y){const c=tile(x,y);if(c==='#')return false;if(c==='-')return e.ghost&&(e.mode==='leave'||e.mode==='eaten');if(c==='G')return e.ghost&&e.mode!=='run'&&e.mode!=='fright';return true}

function newLevel(){eaten=0;bonus=null;grid=MAP.map(r=>r.replace('P',' ').split(''));dots=grid.flat().filter(c=>c==='.'||c==='o').length;resetActors();drawBg()}
function resetActors(){
  player={x:9,y:15,dx:-1,dy:0,want:null,face:Math.PI,moving:true,mouth:0};
  ghosts=JELLY.map((j,i)=>({ghost:true,i,c:j.c,corner:j.corner,x:i===0?9:7+i,y:i===0?7:9,dx:-1,dy:0,mode:i===0?'run':'house',release:D.rel[i]*Math.max(.4,1-(level-1)*.15)}));
  ghosts[1].x=8;ghosts[2].x=9;ghosts[3].x=10;
  fright=0;phaseT=0;phaseI=0;levelT=0;eatChain=0;
}
function newGame(){score=0;lives=D.lives;level=1;extra=false;jingle();newLevel();hud();state='play';msg.hidden=true}
function hud(){$('score').textContent=score;$('level').textContent=level;if(!extra&&score>=10000){extra=true;lives++;[880,1175,1568].forEach((f,i)=>beep(f,f,.1,'square',.05,i*.1))}if(score>best){best=score;$('best').textContent=best;try{localStorage.setItem(mode==='lett'?'lyktefisk-best':'lyktefisk-best-'+mode,best)}catch(e){}}}
function show(a,b,btns,c){msg.innerHTML='<strong></strong><span></span><div class="menu"></div><small></small>';msg.children[0].textContent=a;msg.children[1].textContent=b||'';msg.children[3].textContent=c||'';
  const m=msg.children[2];for(const x of btns||[]){const bt=document.createElement('button');if(x.cls)bt.className=x.cls;bt.innerHTML='<b></b><i></i>';bt.children[0].textContent=x.label;bt.children[1].textContent=x.sub||'';if(!x.sub)bt.children[1].remove();bt.addEventListener('click',e=>{e.stopPropagation();x.fn()});m.appendChild(bt)}
  msg.hidden=false;const f=m.querySelector('button');if(f&&matchMedia('(pointer:fine)').matches)f.focus({preventScroll:true})}
function setMode(m){mode=m;D=MODES[m];PHASES=D.phases;try{localStorage.setItem('lyktefisk-mode',m)}catch(e){}best=getBest(m);$('best').textContent=best;$('modeLbl').textContent=D.name}
function start(m){if(m)setMode(m);newGame();state='ready';deathT=0}
function menu(){state='title';
  show('Lyktefisk','Velg vanskelighetsgrad',[
    {label:'Lett',sub:MODES.lett.desc+' · rekord '+getBest('lett'),fn:()=>start('lett')},
    {label:'Vanskelig',sub:MODES.vanskelig.desc+' · rekord '+getBest('vanskelig'),cls:'hard',fn:()=>start('vanskelig')}],
    'Piltaster / WASD · sveip eller pilknapper på mobil · P for pause')}

function speed(e){
  const tun=e.y===9&&(e.x<4.5||e.x>13.5);
  if(!e.ghost)return (fright>0?D.ps+.4:D.ps)+Math.min(level-1,5)*.2;
  if(e.mode==='eaten')return 15;
  if(tun)return 3.5;
  if(e.mode==='fright')return D.frSpd;
  if(e.mode==='leave')return 4;
  return (D.gs+Math.min(level-1,6)*D.gl)*(e.i===0&&dots<D.elroy?D.elroyX:1);
}
function advance(e,dist,onCenter){
  let guard=0;
  while(dist>1e-6&&guard++<20){
    if(!e.dx&&!e.dy){onCenter(e);if(!e.dx&&!e.dy)return}
    const ax=e.dx?'x':'y',d=e.dx||e.dy;let p=e[ax];const r=Math.round(p);
    if(p!==r&&Math.abs(p-r)<1e-6){e[ax]=r;if(e.x<0)e.x+=W;if(e.x>=W)e.x-=W;onCenter(e);continue}
    if(p===r&&!passable(e,e.x+e.dx,e.y+e.dy)){onCenter(e);if(!passable(e,e.x+e.dx,e.y+e.dy)){if(!e.ghost&&(e.dx||e.dy))e.face=Math.atan2(e.dy,e.dx);e.dx=0;e.dy=0;return}continue}
    let tgt;if(p===r)tgt=r+d;else tgt=d>0?Math.ceil(p):Math.floor(p);
    const rem=Math.abs(tgt-p);
    if(dist>=rem){e[ax]=tgt;dist-=rem;if(e.x<0)e.x+=W;if(e.x>=W)e.x-=W;onCenter(e)}
    else{e[ax]=p+d*dist;dist=0}
  }
}
function eatAt(x,y){
  x=((x%W)+W)%W;const c=grid[y]&&grid[y][x];
  if(c==='.'||c==='o'){grid[y][x]=' ';dots--;eaten++;clearDot(x,y);
    if(c==='.'){score+=10;beep(lastPlip?620:480,lastPlip?480:620,.07,'triangle',.06);lastPlip^=1}
    else{score+=50;frighten();beep(250,900,.3,'square',.05)}
    if(eaten===60||eaten===140)bonus={t:9.5,pts:[100,300,500,700,1000,2000,3000,5000][Math.min(level-1,7)]};
    hud();if(dots===0){state='clear';flashT=0}}
}
function playerCenter(p){
  eatAt(p.x,p.y);
  if(p.want){const[wx,wy]=DIRS[p.want];if(passable(p,p.x+wx,p.y+wy)){p.dx=wx;p.dy=wy}}
  if(!passable(p,p.x+p.dx,p.y+p.dy)){if(p.dx||p.dy)p.face=Math.atan2(p.dy,p.dx);p.dx=0;p.dy=0}
}
function frighten(){frightMax=Math.max(D.frMin,D.fr-(level-1)*D.frStep);fright=frightMax;eatChain=0;for(const g of ghosts){if(g.mode==='run'){g.mode='fright';g.dx=-g.dx;g.dy=-g.dy}}}

// Hver manet har sin egen måte å jage fisken på
function chaseTarget(g){
  const p=player,fx=p.dx||Math.round(Math.cos(p.face)),fy=p.dy||Math.round(Math.sin(p.face));
  const px=Math.round(p.x),py=Math.round(p.y);
  const scatter=phaseI%2===0;
  if(scatter)return g.corner;
  if(g.i===0)return[px,py];
  if(g.i===1)return[px+fx*4,py+fy*4];
  if(g.i===2){const a=ghosts[0];return[2*(px+fx*2)-a.x,2*(py+fy*2)-a.y]}
  return mode==='vanskelig'||Math.hypot(g.x-px,g.y-py)>7?[px,py]:g.corner;
}
function ghostCenter(g){
  if(g.mode==='leave'&&g.x===9&&g.y===7){g.mode=fright>0&&g.wasScared?'fright':'run';g.dx=-1;g.dy=0;g.wasScared=false;return}
  if(g.mode==='eaten'&&g.x===9&&g.y===9){g.mode='leave'}
  let target;
  if(g.mode==='leave')target=[9,7];
  else if(g.mode==='eaten')target=[9,9];
  else if(g.mode==='run')target=chaseTarget(g);
  const opts=[];
  for(const[nm,[dx,dy]]of Object.entries(DIRS)){
    if(dx===-g.dx&&dy===-g.dy&&(g.dx||g.dy))continue;
    if(passable(g,g.x+dx,g.y+dy))opts.push([dx,dy]);
  }
  if(!opts.length){g.dx=-g.dx;g.dy=-g.dy;return}
  let pick;
  if(g.mode==='fright')pick=opts[Math.floor(Math.random()*opts.length)];
  else{let bd=1e9;for(const o of opts){const d=(g.x+o[0]-target[0])**2+(g.y+o[1]-target[1])**2;if(d<bd){bd=d;pick=o}}}
  g.dx=pick[0];g.dy=pick[1];
}
function update(dt){
  t+=dt;
  for(const p of popups)p.t+=dt;popups=popups.filter(p=>p.t<1);
  if(state==='dying'){deathT+=dt;if(deathT>1.4){if(lives<=0){state='over';show('Spillet er over','Du fikk '+score+' poeng på '+D.name.toLowerCase()+'.',[{label:'Spill igjen',sub:D.name,cls:mode==='vanskelig'?'hard':'',fn:()=>start()},{label:'Meny',fn:menu}])}else{resetActors();state='ready';deathT=0}}return}
  if(state==='ready'){deathT+=dt;if(deathT>1)state='play';return}
  if(state==='clear'){flashT+=dt;if(flashT>2){level++;hud();newLevel();state='ready';deathT=0}return}
  if(state==='eatpause'){pauseT-=dt;if(pauseT<=0)state='play';return}
  if(state!=='play')return;
  levelT+=dt;
  if(bonus){bonus.t-=dt;if(bonus.t<=0)bonus=null;else if(Math.abs(player.x-9)<.6&&Math.abs(player.y-11)<.6){score+=bonus.pts;popups.push({x:9,y:11,s:bonus.pts,t:0});bonus=null;beep(700,1600,.25,'square',.05);hud()}}
  if(fright>0){fright-=dt;if(fright<=0){fright=0;for(const g of ghosts)if(g.mode==='fright')g.mode='run'}}
  else{phaseT+=dt;if(phaseT>PHASES[phaseI]){phaseT=0;phaseI++;for(const g of ghosts)if(g.mode==='run'){g.dx=-g.dx;g.dy=-g.dy}}}
  const p=player;
  if(p.want){const[wx,wy]=DIRS[p.want];if((wx&&p.dy)||(wy&&p.dx)){const rx=Math.round(p.x),ry=Math.round(p.y);
    if(rx>=0&&rx<W&&Math.abs(p.x-rx)+Math.abs(p.y-ry)<D.corner&&passable(p,rx+wx,ry+wy)){p.x=rx;p.y=ry;playerCenter(p)}}}
  advance(p,speed(p)*dt,playerCenter);
  eatAt(Math.round(p.x),Math.round(p.y));if(state!=='play')return;
  p.moving=!!(p.dx||p.dy);if(p.moving){p.face=Math.atan2(p.dy,p.dx);p.mouth+=dt*14}
  for(const g of ghosts){
    if(g.mode==='house'){if(levelT>g.release){g.mode='leave';if(fright>0)g.wasScared=true;g.dx=0;g.dy=0}continue}
    advance(g,speed(g)*dt,ghostCenter);
  }
  for(const g of ghosts){
    if(Math.hypot(((g.x-p.x+W*1.5)%W)-W/2,g.y-p.y)<D.hit){
      if(g.mode==='fright'){eatChain++;const pts=200*2**(eatChain-1);score+=pts;popups.push({x:g.x,y:g.y,s:pts,t:0});g.mode='eaten';hud();beep(180,1500,.4,'sawtooth',.05);state='eatpause';pauseT=.55;return}
      else if(g.mode==='run'){state='dying';deathT=0;lives--;hud();beep(900,60,1.2,'square',.06);return}
    }
  }
}
