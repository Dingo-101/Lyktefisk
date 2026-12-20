// Tegner labyrinten, fisken, manetene og sjøstjernene på canvas
function resize(){
  const w=$('stage').clientWidth;dpr=Math.min(window.devicePixelRatio||1,2);
  T=w/W;cv.width=Math.round(W*T*dpr);cv.height=Math.round((H+HB)*T*dpr);cv.style.height=((H+HB)*T)+'px';
  if(grid)drawBg();
}
function drawBg(){
  bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;
  const b=bg.getContext('2d');b.scale(dpr,dpr);
  const g=b.createLinearGradient(0,0,0,H*T);g.addColorStop(0,'#020a18');g.addColorStop(1,'#000');b.fillStyle=g;b.fillRect(0,0,W*T,(H+HB)*T);
  // svake lysstråler
  b.globalAlpha=.035;b.fillStyle='#9fd8ff';for(let i=0;i<4;i++){b.beginPath();const x=(i*5+2)*T;b.moveTo(x,0);b.lineTo(x+2*T,0);b.lineTo(x+5*T,H*T);b.lineTo(x+3*T,H*T);b.fill()}b.globalAlpha=1;
  const isW=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&MAP[y][x]==='#';
  const layer=(col,inset,blur)=>{
    b.save();b.fillStyle=col;b.shadowColor='#ff6f61';b.shadowBlur=blur;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!isW(x,y))continue;
      const X=x*T,Y=y*T,i=T*inset;
      b.beginPath();b.roundRect(X+i,Y+i,T-2*i,T-2*i,T*.3);b.fill();
      if(isW(x+1,y))b.fillRect(X+T/2,Y+i,T,T-2*i);
      if(isW(x,y+1))b.fillRect(X+i,Y+T/2,T-2*i,T);
      if(isW(x+1,y)&&isW(x,y+1)&&isW(x+1,y+1))b.fillRect(X+T/2,Y+T/2,T,T);
    }b.restore()};
  layer('#ff5a8a',.14,T*.45);layer('#000',.24,0);
  // døra til manetenes hjem
  b.fillStyle='#ffd1e8';b.fillRect(9*T,8*T+T*.42,T,T*.16);
  base=document.createElement('canvas');base.width=bg.width;base.height=bg.height;base.getContext('2d').drawImage(bg,0,0);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x]==='.')drawDot(b,x,y);
}
function drawDot(b,x,y){b.fillStyle='#8ff5ff';b.shadowColor='#5ce1ff';b.shadowBlur=T*.3;b.beginPath();b.arc(x*T+T/2,y*T+T/2,T*.1,0,7);b.fill();b.shadowBlur=0}
function clearDot(x,y){const k=T*dpr,X=Math.floor(x*k),Y=Math.floor(y*k),S=Math.ceil(k)+1;const b=bg.getContext('2d');b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(base,X,Y,S,S,X,Y,S,S);b.restore()}

function drawFish(x,y,face,mouth,scale=1,alpha=1){
  const c=cx;c.save();c.translate(x*T+T/2,y*T+T/2);c.globalAlpha=alpha;
  let flip=Math.abs(face)>Math.PI/2;c.rotate(face);if(flip)c.scale(1,-1);c.scale(scale,scale);
  const r=T*.46,m=Math.abs(Math.sin(mouth))*.5;
  // hale
  c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(-r*.6,0);c.lineTo(-r*1.15,-r*.55+Math.sin(t*12)*r*.08);c.lineTo(-r*1.15,r*.55+Math.sin(t*12)*r*.08);c.closePath();c.fill();
  // kropp med munn
  c.fillStyle='#ffc93c';c.shadowColor='#ffd45c';c.shadowBlur=T*.4;
  c.beginPath();c.moveTo(r*.2,0);c.ellipse(0,0,r*.85,r*.7,0,m,Math.PI*2-m);c.closePath();c.fill();c.shadowBlur=0;
  // finne
  c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(-r*.2,-r*.62);c.quadraticCurveTo(r*.1,-r*1.05,r*.3,-r*.6);c.fill();
  // øye
  c.fillStyle='#fff';c.beginPath();c.arc(r*.3,-r*.32,r*.2,0,7);c.fill();c.fillStyle='#10131a';c.beginPath();c.arc(r*.36,-r*.32,r*.1,0,7);c.fill();
  // lykta
  c.strokeStyle='#ffb347';c.lineWidth=T*.05;c.beginPath();c.moveTo(r*.1,-r*.68);c.quadraticCurveTo(r*.5,-r*1.45,r*1,-r*1.05);c.stroke();
  c.fillStyle='#fffbe0';c.shadowColor='#fff3a0';c.shadowBlur=T*.8;c.beginPath();c.arc(r*1,-r*1.05,r*.17+Math.sin(t*6)*r*.03,0,7);c.fill();
  c.restore();
}
function drawJelly(g){
  const c=cx,X=g.x*T+T/2,Y=g.y*T+T/2+Math.sin(t*4+g.i)*T*.06,r=T*.44;
  const scared=g.mode==='fright',eyesOnly=g.mode==='eaten';
  let col=g.c;if(scared)col=(fright<2&&Math.floor(t*6)%2)?'#f2f6ff':'#6f8fff';
  c.save();c.translate(X,Y);
  if(!eyesOnly){
    c.globalAlpha=.85;c.strokeStyle=col;c.lineWidth=T*.07;c.lineCap='round';
    for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(k*r*.32,0);for(let s=1;s<=4;s++)c.lineTo(k*r*.32+Math.sin(t*8+s+k+g.i)*r*.12,s*r*.22);c.stroke()}
    c.globalAlpha=1;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=T*.5;
    c.beginPath();c.arc(0,0,r,Math.PI,0);c.quadraticCurveTo(r*.5,r*.25,0,r*.12);c.quadraticCurveTo(-r*.5,r*.25,-r,0);c.fill();c.shadowBlur=0;
    c.fillStyle='#ffffff55';c.beginPath();c.ellipse(-r*.35,-r*.5,r*.18,r*.1,-.6,0,7);c.fill();
  }
  if(scared){c.fillStyle='#1b1f4a';for(const s of[-1,1]){c.beginPath();c.arc(s*r*.3,-r*.35,r*.09,0,7);c.fill()}
    c.strokeStyle='#1b1f4a';c.lineWidth=T*.04;c.beginPath();for(let k=0;k<=4;k++)c.lineTo(-r*.4+k*r*.2,-r*.08+(k%2?-1:1)*r*.06);c.stroke()}
  else{for(const s of[-1,1]){c.fillStyle='#fff';c.beginPath();c.ellipse(s*r*.32,-r*.38,r*.17,r*.22,0,0,7);c.fill();
    c.fillStyle='#132040';c.beginPath();c.arc(s*r*.32+g.dx*r*.08,-r*.38+g.dy*r*.1,r*.09,0,7);c.fill()}}
  c.restore();
}
function drawStar(x,y,s){const c=cx;c.save();c.translate(x*T+T/2,y*T+T/2);c.rotate(Math.sin(t*3)*.25);c.scale(s,s);
  c.fillStyle='#ff8a3d';c.shadowColor='#ffb36b';c.shadowBlur=T*.4;c.beginPath();
  for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?T*.2:T*.46;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fill();c.shadowBlur=0;
  c.fillStyle='#ffd9a8';for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;c.beginPath();c.arc(Math.cos(a)*T*.22,Math.sin(a)*T*.22,T*.04,0,7);c.fill()}c.restore()}
function draw(){
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(bg,0,0);cx.setTransform(dpr,0,0,dpr,0,0);
  // perler
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x]==='o'){const s=1+Math.sin(t*5)*.15;cx.fillStyle='#ffffff';cx.shadowColor='#bfe9ff';cx.shadowBlur=T*.8;cx.beginPath();cx.arc(x*T+T/2,y*T+T/2,T*.26*s,0,7);cx.fill();cx.shadowBlur=0}
  if(bonus&&(bonus.t>2||Math.floor(t*8)%2))drawStar(9,11,1);
  for(let i=0;i<Math.min(lives,6);i++)drawFish(.2+i*1.3,H+.3,Math.PI,.6,.75);
  for(let i=0;i<Math.min(level,6);i++)drawStar(W-1.2-i*1.2,H+.3,.75);
  if(state==='clear'&&Math.floor(flashT*5)%2){cx.fillStyle='#ffffff18';cx.fillRect(0,0,W*T,H*T)}
  if(state!=='clear')for(const g of ghosts)drawJelly(g);
  const p=player;
  if(state==='dying'){const k=Math.min(deathT/1.2,1);drawFish(p.x,p.y,p.face+k*12,0,1-k,1-k)}
  else drawFish(p.x,p.y,p.face,p.moving?p.mouth:.6);
  cx.font=`${T*.42}px 'Press Start 2P', monospace`;cx.textAlign='center';
  for(const q of popups){cx.fillStyle=`rgba(143,245,255,${1-q.t})`;cx.fillText(q.s,q.x*T+T/2,q.y*T+T/2-q.t*T)}
  if(state==='ready'){cx.fillStyle='#ffd45c';cx.font=`${T*.62}px 'Press Start 2P', monospace`;cx.fillText('KLAR!',9.5*T,11.8*T)}
}
