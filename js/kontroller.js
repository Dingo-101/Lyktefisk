// Styring med tastatur, sveip og knapper – og oppstart av spillet
function loop(ts){const dt=Math.min((ts-lastTs)/1000||0,.05);lastTs=ts;update(dt);draw();requestAnimationFrame(loop)}

function steer(d){
  if(state==='title'||state==='over')start();
  const p=player;p.want=d;const[wx,wy]=DIRS[d];
  if((wx&&wx===-p.dx)||(wy&&wy===-p.dy)){p.dx=wx;p.dy=wy}
}
function togglePause(){if(state==='play'||state==='ready'||state==='eatpause'){state='paused';show('Pause','',[{label:'Fortsett',fn:togglePause},{label:'Start på nytt',sub:D.name,fn:()=>start()},{label:'Meny',fn:menu}])}else if(state==='paused'){state='play';msg.hidden=true}}
function primary(){if(state==='title'||state==='over')start();else if(state==='paused')togglePause()}

const KEYS={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};
addEventListener('keydown',e=>{
  if(KEYS[e.key]){e.preventDefault();if(state==='paused')return;steer(KEYS[e.key])}
  else if(e.key===' '||e.key==='Enter'){if(e.target.tagName==='BUTTON')return;e.preventDefault();primary()}
  else if(e.key==='p'||e.key==='P'||e.key==='Escape')togglePause();
});

// Sveip på mobil
let sx=0,sy=0;
$('stage').addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
$('stage').addEventListener('pointermove',e=>{if(e.buttons===0&&e.pointerType==='mouse')return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>24&&state!=='paused'&&state!=='title'&&state!=='over'){steer(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));sx=e.clientX;sy=e.clientY}});

// Pilknapper og menyknapper
for(const b of document.querySelectorAll('#pad button'))b.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='paused')return;steer(b.dataset.d)});
$('pauseBtn').addEventListener('click',e=>{togglePause();e.currentTarget.blur()});
$('muteBtn').addEventListener('click',e=>{muted=!muted;e.currentTarget.textContent='Lyd: '+(muted?'av':'på');try{localStorage.setItem('lyktefisk-mute',muted?'1':'')}catch(_){}e.currentTarget.blur()});
try{if(localStorage.getItem('lyktefisk-mute')){muted=true;$('muteBtn').textContent='Lyd: av'}}catch(e){}
$('newBtn').addEventListener('click',e=>{menu();e.currentTarget.blur()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause()});

// Start spillet
new ResizeObserver(resize).observe($('stage'));
newLevel();resize();menu();requestAnimationFrame(loop);
