// Enkle 8-bit lydeffekter laget med Web Audio
let ac=null,muted=false,lastPlip=0;

function beep(f1,f2,dur,type='square',vol=.05,delay=0){
  if(muted)return;try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  const o=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f1,t0);o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+dur+.02)}catch(e){}}

function jingle(){[523,659,784,659,880,1047,880,1319].forEach((f,i)=>beep(f,f,.11,'square',.04,i*.12))}
