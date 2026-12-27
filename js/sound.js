// ---------- sound: tiny synth, no files. Effects, and a tune for each place ----------
let ac=null;
function note(f,d=.18,v=.12,type='triangle',at=0){if(!ac||S.mute)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
// a short puff of noise: wind, splashes, rustles
let hiss=null;function puffNoise(f,d,v,at=0,to=f){if(!ac||S.mute)return;if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const c=hiss.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
  const t=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;q.type='bandpass';q.Q.value=.8;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.2);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(q).connect(g).connect(ac.destination);s.start(t);s.stop(t+d+.02)}
const N=n=>392*2**(n/12), run_=(L,gap,d,v,type)=>L.forEach((n,i)=>note(N(n),d,v,type||'triangle',i*gap));
const sfx={
  pop:()=>note(N(7),.12), yes:()=>run_([0,4,7,12],.09,.25,.13), no:()=>{note(N(-5),.2,.1);note(N(-8),.25,.1,'triangle',.12)},
  win:()=>{run_([0,4,7,12,16,19],.1,.4,.13);run_([-12,-5,0],.2,.6,.06)}, step:()=>note(110+Math.random()*30,.05,.03,'sine'), rustle:()=>[0,.06,.12].forEach(a=>note(900+Math.random()*700,.04,.03,'square',a)),
  bloom:()=>{note(N(12),.16,.09);note(N(16),.22,.08,'sine',.06)}, gold:()=>run_([12,16,19,24,28,31],.07,.5,.09,'sine'), heart:()=>{note(N(4),.2,.12,'sine');note(N(9),.4,.12,'sine',.14)},
  sun:()=>{puffNoise(600,.35,.1,0,2600);note(N(12),.3,.06,'sawtooth')}, dew:()=>{puffNoise(1800,.4,.16,0,400);run_([14,9,5],.06,.14,.08,'sine')}, root:()=>{note(70,.35,.24,'sine');note(52,.4,.2,'sine',.09);puffNoise(200,.3,.2)}, gale:()=>puffNoise(500,.55,.2,0,1800), moon:()=>run_([12,11,7,3],.08,.5,.06,'sine'), tap:()=>puffNoise(2400,.12,.1),
  hit:big=>{note(big?120:190,.18,.14,'square');puffNoise(big?300:700,.16,big?.22:.12)}, rise:()=>{for(let i=0;i<14;i++)note(N(-12+i*2),.3,.03+i*.004,'triangle',i*.13)}, burst:()=>{run_([0,7,12,16,19,24],.05,1.2,.1);puffNoise(3000,.8,.08)}
};
// the phone's little buzz; can be turned off in Settings
const buzz=p=>{if(S.buzz!==false&&!calm)try{navigator.vibrate?.(p)}catch{}};
// One tune for each place. b: length of a step in seconds, m: melody, l: low notes (one for every four steps), _ is a rest.
const _=null, SONGS={
  home:{b:.36,m:[0,4,7,9,7,4,2,_,0,2,4,7,9,12,9,_,7,4,2,0,2,4,_,_,-3,0,2,4,2,0,_,_, 4,7,12,11,9,7,9,_,7,4,5,7,4,2,0,_,2,5,9,7,5,4,2,_,0,_,4,2,0,_,_,_],l:[-12,-5,-3,-8,-7,-5,-3,-5,-12,-8,-7,-5,-10,-5,-12,-12]},
  coast:{b:.27,m:[7,_,4,7,12,_,11,9,7,_,4,2,4,_,_,_,5,_,2,5,9,_,7,5,4,_,2,0,2,_,_,_,7,_,4,7,14,_,12,11,9,_,7,5,7,_,_,_,5,4,2,_,4,2,0,_,-1,_,2,_,0,_,_,_],l:[-12,-5,-8,-5,-7,-10,-12,-5,-12,-5,-3,-8,-7,-5,-5,-12]},
  sky:{b:.46,m:[12,_,_,7,_,_,14,_,11,_,_,7,_,_,_,_,9,_,_,4,_,_,12,_,7,_,_,_,_,_,_,_,5,_,9,_,16,_,_,14,_,_,12,_,11,_,_,_,9,_,12,_,14,_,_,7,_,_,_,_,12,_,_,_],l:[-12,-1,-5,-5,-3,-8,-7,-7,-7,-3,-12,-8,-10,-7,-5,-12]},
  woods:{b:.4,m:[-3,_,0,4,_,3,0,_,-3,_,-4,_,-3,_,_,_,2,_,5,9,_,8,5,_,4,_,3,_,4,_,_,_,9,_,8,4,_,0,3,_,4,_,0,_,-3,_,_,_,-1,_,2,_,-4,_,_,_,-3,_,_,_,_,_,_,_],l:[-15,-15,-20,-15,-10,-10,-8,-8,-15,-12,-15,-15,-13,-8,-15,-15]},
  night:{b:.52,m:[7,_,_,4,_,_,0,_,2,_,_,_,_,_,_,_,9,_,_,7,_,_,4,_,2,_,_,_,_,_,_,_,5,_,_,4,_,_,2,_,0,_,-3,_,_,_,_,_,-5,_,_,0,_,_,2,_,0,_,_,_,_,_,_,_],l:[-12,-12,-5,-5,-3,-3,-8,-8,-7,-7,-3,-3,-5,-5,-12,-12]},
  quiet:{b:.62,m:[4,_,_,_,7,_,_,_,2,_,_,_,_,_,_,_,0,_,_,_,4,_,_,_,9,_,_,_,_,_,_,_,7,_,_,_,5,_,_,_,4,_,_,2,_,_,_,_,0,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_],l:[-12,_,-5,_,-3,_,-7,_,-5,_,-7,_,-12,_,_,_],v:.03},
  fest:{b:.21,m:[0,4,7,12,7,4,7,_,9,_,7,5,4,_,2,_,5,9,12,14,12,9,5,_,7,_,5,4,2,_,_,_,4,7,12,16,12,7,4,_,14,_,12,11,9,_,7,_,5,7,9,5,4,5,7,4,2,_,-1,_,0,_,_,_],l:[-12,-5,-3,-5,-7,-7,-5,-5,-12,-5,-3,-3,-7,-5,-5,-12]},
  battle:{b:.19,m:[-3,-3,0,_,4,_,3,0,-3,_,-3,0,2,_,3,_,4,4,7,_,9,_,7,4,3,_,0,_,-1,_,_,_,-3,-3,0,_,4,_,9,8,9,_,7,4,5,_,4,_,2,_,0,2,3,_,-1,_,-3,_,_,-3,-3,_,_,_],l:[-15,-15,-12,-13,-8,-8,-13,-8,-15,-15,-10,-10,-12,-13,-15,-15],d:1},
  scene:{b:.4,m:[],l:[]}
};
const song=()=>{if(Cozy.on)return'quiet';if(Sc)return'scene';if(B)return'battle';if(!playing)return'home';if(M)return'woods';const z=zoneOf(P.x,P.y),a=areaAt(P.x,P.y);if(a==='woods'||a==='hollow')return'woods';if(night()>.6)return'night';if(festive()&&['town','town2','town3'].includes(a))return'fest';return z==='home'?'home':a==='pale'&&!S.ended3?'night':z};
let songT=0,songI=0,songK='';
function music(){if(!ac||S.mute||document.hidden||ac.currentTime<songT)return;const k=song();if(k!==songK){songK=k;songI=0;songT=ac.currentTime+.25;return}
  const s=SONGS[k],i=songI++%Math.max(1,s.m.length),n=s.m[i],v=s.v||.035;if(n!=null)note(N(n-(k==='battle'?0:12)),s.b*(k==='sky'||k==='night'||k==='quiet'?3.4:1.9),k==='battle'?.03:v,k==='battle'?'triangle':'sine');
  if(i%4===0){const l=s.l[i/4];if(l!=null)note(N(l-12),s.b*3.4,v*.85,'triangle')}
  if(k==='sky'&&n!=null)note(N(n),.5,.008,'sine',.12);if(s.d&&i%2===0)puffNoise(i%8===4?1700:5200,.05,i%8===4?.03:.01);if(k==='fest'&&i%2)puffNoise(5000,.04,.012);songT=ac.currentTime+s.b}
