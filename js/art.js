// All drawing is vector code: no image files. Light comes from the top left.
const TAU=Math.PI*2, INK='#33203d';
const ell=(c,x,y,rx,ry,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);c.fill()};
const rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const shape=(c,f,d)=>{c.fillStyle=f;c.fill(new Path2D(d))};
const line=(c,s,w,d)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d))};
function mix(h,k,to='#2a1840'){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),a=p(h),b=p(to);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const lite=(h,k)=>mix(h,k,'#ffffff');

function face(c,x,y,s,o={}){
  const ink=o.ink||INK, blink=o.blink;
  for(const d of [-1,1]){
    if(blink)line(c,ink,2.2*s,`M${x+d*8*s-3*s} ${y}h${6*s}`);
    else{ell(c,x+d*8*s,y,3.3*s,4.5*s,ink);ell(c,x+d*8*s-1.1*s,y-1.8*s,1.3*s,1.6*s,ink===INK?'#fff':'#3a2136')}
    c.globalAlpha=.55;ell(c,x+d*14*s,y+5.5*s,3.4*s,2.2*s,'#ff7d8e');c.globalAlpha=1;
  }
  const m=o.mood||'calm', my=y+6*s;
  if(m==='happy'){c.fillStyle=ink;c.beginPath();c.arc(x,my-1*s,4.6*s,0,Math.PI);c.fill();ell(c,x,my+1.8*s,2.2*s,1.2*s,'#ff7d8e')}
  else if(m==='wary')ell(c,x,my+1*s,1.9*s,2.3*s,ink);
  else line(c,ink,1.9*s,`M${x-3*s} ${my}q${3*s} ${3.4*s} ${6*s} 0`);
}
const petals=(c,x,y,n,r,len,wid,f,rot=0,tip=0)=>{for(let i=0;i<n;i++){c.save();c.translate(x,y);c.rotate(rot+i*TAU/n);c.fillStyle=f;c.beginPath();
  if(tip){c.moveTo(-wid,-r);c.quadraticCurveTo(-wid*1.1,-r-len*.6,0,-r-len);c.quadraticCurveTo(wid*1.1,-r-len*.6,wid,-r)}else c.ellipse(0,-r-len/2,wid,len/2+2,0,0,TAU);
  c.fill();c.restore()}};
const stem=(c,l,top)=>{line(c,mix(l,.22),8,`M0 0Q3 ${top/2} 0 ${top}`);line(c,l,5,`M-1 0Q2 ${top/2} -1 ${top}`)};
const leaf=(c,l,x,y,d,s=1,up=0)=>{c.save();c.translate(x,y);c.scale(d*s,s);c.rotate(-up);shape(c,l,'M0 0C8-16 26-16 34-6C24 6 10 8 0 0Z');shape(c,mix(l,.2),'M0 0C10-3 22-5 34-6C24 6 10 8 0 0Z');c.restore()};
const bulb=(c,f,w=24,h=22)=>{ell(c,0,-h,w,h,mix(f,.18));ell(c,-2,-h-1.5,w-3,h-3,f);ell(c,-w*.4,-h*1.5,w*.22,h*.16,lite(f,.55),-.6);for(const d of[-1,1])ell(c,d*w*.45,-2,7,4,mix(f,.35))};

// Plants are drawn standing on (0,0), about 100 units tall.
const FORMS={
  mane(c,p,o){stem(c,p.l,-44);leaf(c,p.l,2,-8,1,.9);leaf(c,p.l,-2,-8,-1,.9);petals(c,0,-64,30,12,31,2.6,p.b,0);petals(c,0,-64,26,12,24,2.8,p.a,.1);petals(c,0,-64,20,12,15,3,lite(p.a,.45),.2);ell(c,0,-64,20,19,p.c);face(c,0,-64,.95,o)},
  daisy(c,p,o){stem(c,p.l,-44);leaf(c,p.l,2,-10,1,.8,.3);leaf(c,p.l,-2,-4,-1,.9);petals(c,1.5,-60,11,13,22,8.5,p.b);petals(c,0,-63,11,13,22,8,p.a);ell(c,1,-62,19,18.5,mix(p.c,.2,'#e0560a'));ell(c,-.5,-63.5,17.5,17,p.c);face(c,0,-63,.9,o)},
  clover(c,p,o){line(c,p.l,6,'M0-36Q4-52 0-66');for(const [r,f] of [[0,p.a],[-1.6,p.a],[1.6,p.a],[3.14,p.a]]){c.save();c.translate(0,-66);c.rotate(r);const h='M0 0C-26-8-24-36-9-33C-4-32 0-27 0-25C0-27 4-32 9-33C24-36 26-8 0 0Z';shape(c,mix(f,.18),h);c.scale(.88,.88);shape(c,f,h);line(c,p.b,3,'M-9-20Q0-12 9-20');c.restore()}bulb(c,p.c,25,20);face(c,0,-22,1,o)},
  sun(c,p,o){stem(c,p.l,-50);leaf(c,p.l,2,-14,1,1,.2);leaf(c,p.l,-2,-8,-1,1,.1);petals(c,1,-66,14,18,20,7.5,mix(p.a,.2,'#d1420a'),.22,1);petals(c,0,-67,14,17,18,7,p.a,0,1);ell(c,1,-66,23,22,mix(p.c,.3));ell(c,-.5,-67.5,21,20,lite(p.c,.12));face(c,0,-67,1,{...o,ink:'#fff3d6'})},
  poppy(c,p,o){line(c,p.l,5,'M0 0Q-8-24 0-46');leaf(c,p.l,-2,-8,-1,.7,.5);leaf(c,p.l,0,-12,1,.7,.6);ell(c,-19,-70,21,20,mix(p.a,.22));ell(c,20,-70,21,20,mix(p.a,.22));ell(c,0,-82,25,17,p.b);ell(c,0,-58,30,20,p.a);ell(c,-12,-50,12,5,p.b,.3);ell(c,0,-66,19,16,p.c);face(c,0,-66,.9,{...o,ink:'#ffe9d6'})},
  tulip(c,p,o){stem(c,p.l,-40);leaf(c,p.l,2,-4,1,1.05,.7);leaf(c,p.l,-2,-4,-1,1.05,.7);shape(c,mix(p.a,.2),'M-10-90Q0-104 10-90V-50H-10Z');shape(c,mix(p.a,.12),'M-26-92C-14-88-6-80 0-72C6-80 14-88 26-92C32-60 24-36 0-36C-24-36-32-60-26-92Z');shape(c,p.a,'M-26-92C-14-88-8-80-2-74C2-60 14-50 24-54C18-40 10-36 0-36C-24-36-32-60-26-92Z');shape(c,p.b,'M-22-84C-14-80-12-70-14-56C-22-62-24-74-22-84Z');face(c,0,-56,1,o)},
  cap(c,p,o){leaf(c,p.l,10,-2,1,.6);leaf(c,p.l,-10,-2,-1,.6);shape(c,mix(p.c,.16),'M-17-52H17C15-30 22-12 19-2Q0 5-19-2C-22-12-15-30-17-52Z');shape(c,p.c,'M-17-52H10C8-30 14-12 11 0Q-8 3-19-2C-22-12-15-30-17-52Z');face(c,0,-26,1,o);shape(c,mix(p.a,.25),'M-42-50C-44-104 44-104 42-50C24-40-24-40-42-50Z');shape(c,p.a,'M-42-52C-42-102 38-104 40-56C22-48-24-46-42-52Z');for(const [x,y,r]of[[-22,-64,7],[2,-80,9],[24,-64,6],[-6,-57,4.5]])ell(c,x,y,r,r*.8,p.b)},
  fern(c,p,o){for(const [d,h,k]of[[-1,1,1],[1,1,1],[-1,.7,1.25],[1,.7,1.25],[.12,1.25,.8]]){c.save();c.translate(0,-34);c.scale(d<0?-1:1,1);const e=30*k*Math.abs(d)+(Math.abs(d)<.5?2:0),t=-52*h;line(c,p.a,5,`M0 0Q${e*.3} ${t} ${e} ${t}q12 4 7 13q-7 6-10-2`);for(let i=1;i<6;i++){const u=i/6,x=2*u*(1-u)*e*.3+u*u*e,y=2*u*(1-u)*t+u*u*t;ell(c,x+6,y+3,8,3.4,p.b,.5);ell(c,x-6,y-1,8,3.4,p.a,-.5)}c.restore()}bulb(c,p.c,24,20);face(c,0,-22,1,o)},
  berry(c,p,o){for(const [x,y,r]of[[-20,-24,20],[20,-24,20],[0,-46,24],[-16,-44,17],[17,-44,17]])ell(c,x+1,y+2,r,r*.95,mix(p.c,.28));for(const [x,y,r]of[[-20,-26,18],[18,-26,18],[-2,-48,22]])ell(c,x,y,r,r*.92,p.c);ell(c,0,-26,22,18,p.c);for(const[x,y]of[[-28,-44],[25,-46],[2,-68],[-14,-60],[31,-24],[-33,-22]]){ell(c,x+1,y+1,8,8,mix(p.a,.25));ell(c,x,y,7,7,p.a);ell(c,x-2,y-3,2.4,2,p.b)}leaf(c,lite(p.l,.2),2,-72,1,.6,.6);leaf(c,p.l,0,-72,-1,.6,.6);face(c,0,-30,1.05,{...o,ink:'#1f1430'})},
  lily(c,p,o){ell(c,0,-5,46,12,mix(p.l,.25));ell(c,-1,-8,45,11,p.l);line(c,lite(p.l,.3),2,'M-34-8H32');c.save();for(const r of[-1.25,1.25,-.8,.8,-.35,.35]){c.save();c.translate(0,-12);c.rotate(r);shape(c,Math.abs(r)>1?mix(p.a,.12):Math.abs(r)>.5?p.a:p.b,'M0 0C-20-20-14-46 0-58C14-46 20-20 0 0Z');c.restore()}c.restore();shape(c,lite(p.b,.35),'M0-8C-28-18-24-44 0-54C24-44 28-18 0-8Z');face(c,0,-29,.95,o)},
  chomp(c,p,o){line(c,mix(p.l,.2),9,'M0 0Q-14-18 0-34');leaf(c,p.l,4,-3,1,.9);leaf(c,p.l,-4,-3,-1,.9);shape(c,mix(p.a,.25),'M-36-54C-30-26 30-26 36-54Q0-44-36-54Z');shape(c,p.b,'M-34-56Q0-34 34-56Q0-76-34-56Z');const j=o.mood==='happy'?-6:0;c.save();c.translate(0,j);shape(c,p.a,'M-38-56C-40-104 40-104 38-56Q0-74-38-56Z');for(let i=-3;i<4;i++)shape(c,p.c,`M${i*9-4} ${-64+Math.abs(i)*2.2}l4 10l4-10Z`);ell(c,-17,-85,5,3,lite(p.a,.5),-.5);c.translate(0,-78);for(const d of[-1,1]){ell(c,d*12,-6,8,9,'#fff');if(o.blink)line(c,INK,2.5,`M${d*12-5}-6h10`);else ell(c,d*12+1,-5,4,5.5,INK)}c.restore();for(let i=-2;i<3;i++)shape(c,p.c,`M${i*10-4} ${-45-Math.abs(i)*2}l4-9l4 9Z`)},
  cattail(c,p,o){for(const[d,h]of[[-1,70],[1,82],[-1,46],[1,50]])line(c,h>60?p.l:mix(p.l,.2),6,`M${d*6} 0Q${d*12} ${-h*.7} ${d*(h*.42)} ${-h}`);line(c,p.l,5,'M0-84V-104');rr(c,-17,-90,34,84,17,mix(p.a,.25));rr(c,-17,-91,30,82,15,p.a);rr(c,-12,-84,6,44,3,p.b);shape(c,p.a,'M-15-80L-15-98L-4-88ZM15-80L15-98L4-88Z');ell(c,0,-52,12,10,p.c);face(c,0,-60,.95,o);line(c,INK,1.2,'M-26-52l10 2M-26-46l10-1M26-52l-10 2M26-46l-10-1')},
  glow(c,p,o){c.globalAlpha=.22;ell(c,0,-60,58,52,p.b);c.globalAlpha=1;FORMS.cap(c,{...p,b:p.b},o);line(c,p.b,3,'M-40-51Q0-41 40-51')},
  bell(c,p,o){line(c,p.l,6,'M-22 0C-34-60-20-108 14-100Q22-98 20-88');leaf(c,p.l,-24,-10,1,.9,.3);leaf(c,p.l,-26,-14,-1,.7,.5);c.save();c.translate(18,-86);c.rotate((o.sway||0)*.12);ell(c,0,56,7,7,mix(p.c,.12,'#e08a00'));shape(c,mix(p.a,.2),'M-10 0Q0-8 10 0C24 14 20 34 34 48Q22 58 11 50Q0 60-11 50Q-22 58-34 48C-20 34-24 14-10 0Z');shape(c,p.a,'M-10 0Q0-8 6-2C14 14 10 36 20 52L11 50Q0 60-11 50Q-22 58-34 48C-20 34-24 14-10 0Z');shape(c,p.b,'M-10 8C-16 20-15 32-22 42Q-12 36-10 24Z');face(c,0,28,.95,o);c.restore()},
  crystal(c,p,o){for(const[x,y,r,s]of[[-20,-58,-.5,1],[20,-58,.5,1],[0,-68,0,1.3],[-10,-66,-.2,.9],[11,-66,.22,.9]]){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);shape(c,mix(p.a,.18),'M0 6L9-4V-20L0-32L-9-20V-4Z');shape(c,p.a,'M0 6L-9-4V-20L0-32L2-18Z');shape(c,p.b,'M-9-20L0-32L2-18L-3-8Z');c.restore()}rr(c,-28,-64,56,64,26,mix(p.c,.22));rr(c,-28,-65,50,62,24,p.c);for(const x of[-16,16])line(c,mix(p.c,.14),2.5,`M${x}-56V-10`);rr(c,-42,-44,16,24,8,p.c);rr(c,27,-50,15,26,8,mix(p.c,.18));face(c,0,-34,1.1,o)},
  ember(c,p,o){petals(c,0,-62,12,20,24,7,p.b,0,1);FORMS.tulip(c,p,o)},
  moss(c,p,o){c.save();c.scale(1.05,1.05);c.translate(0,-14);for(const d of[-1,1])line(c,p.l,5,`M${d*8}-20C${d*20}-66 ${d*44}-74 ${d*48}-56q${d*-2} 9 ${d*-10} 4`);c.restore();FORMS.lily(c,{...p,a:p.a,b:p.b},o);petals(c,0,-74,5,3,10,5,p.c);ell(c,0,-74,5,5,'#ffd23f')},
  star(c,p,o){stem(c,p.l,-44);leaf(c,p.l,2,-8,1,.8);leaf(c,p.l,-2,-8,-1,.8);for(let i=0;i<14;i++){const a=i*TAU/14,r=i%2?40:33,x=Math.cos(a)*r,y=-66+Math.sin(a)*r;line(c,p.b,2,`M0-66L${x} ${y}`);petals(c,x,y,5,0,i%2?9:7,2.8,p.a,a,1)}ell(c,0,-66,22,21,p.b);ell(c,-1,-67.5,20,19,p.c);face(c,0,-66,1,o)}
};
function drawPlant(c,id,o={}){
  const p=o.gold?gilded(id):PLANT[id], stage=o.stage??2, t=o.t||0;
  c.save();c.fillStyle='rgba(42,24,64,.2)';c.beginPath();c.ellipse(4,1,stage?30:16,stage?8:5,0,0,TAU);c.fill();
  const sq=Math.sin(t*3)*.022;c.scale(1-sq,1+sq);c.rotate(Math.sin(t*1.7)*.03);
  if(stage===0){leaf(c,p.l,0,-12,1,.75,.6);leaf(c,lite(p.l,.2),0,-12,-1,.65,.7);line(c,p.l,5,'M0 0V-14');ell(c,0,-22,5,6,p.a)}
  else{if(stage===1)c.scale(.62,.62);if(o.gold)halo(c,t);const cyc=t%4,f=stage===2?o.form||0:0;if(f)grownBack(c,p,f,t);FORMS[p.form](c,p,{mood:o.mood||(stage===2?'happy':'calm'),blink:cyc>3.8,sway:Math.sin(t*2)});if(f)grownFront(c,p,f,t);if(o.gold)twinkle(c,t)}
  c.restore();
}

// ---- world objects, drawn in tile pixels with their feet at (0,0) ----
const blobTree=(c,g,v)=>{ell(c,8,-2,26,9,'rgba(42,24,64,.18)');rr(c,-6,-26,12,26,4,'#7a4a3a');rr(c,-6,-26,6,26,3,'#96604a');
  const L=[[-15,-38,17],[15,-38,17],[0,-54,21],[-1,-36,18]];for(const[x,y,r]of L)ell(c,x+2,y+3,r,r,mix(g,.3));for(const[x,y,r]of L)ell(c,x,y,r-1.5,r-2,g);ell(c,-9,-60,9,6,lite(g,.28),-.5);ell(c,-20,-43,6,4,lite(g,.22),-.5);
  if(v>.72)for(const[x,y]of[[-12,-34],[10,-48],[16,-32],[-4,-58]]){ell(c,x,y,4,4,'#ef5d4a');ell(c,x-1,y-1.4,1.3,1.1,'#ffd9cf')}};
const OBJ={
  tree(c,o){blobTree(c,['#4fa35c','#62b05a','#3f9763','#58a868'][Math.floor(o.v*4)],o.v)},
  willow(c,o){blobTree(c,'#7cc46b',0);for(let i=-3;i<4;i++)line(c,i%2?'#64ad5c':'#94d67c',3.5,`M${i*8}-44q${i*2} 16 ${i*1.5} ${26+Math.abs(i%2)*5}`)},
  pine(c,o){ell(c,8,-2,24,8,'rgba(30,14,50,.22)');rr(c,-5,-16,10,16,3,'#6b4038');const g=['#2f7f62','#37896a','#28755f'][Math.floor(o.v*3)];for(const[y,w]of[[-10,27],[-30,22],[-50,16]]){shape(c,mix(g,.25),`M${-w} ${y}Q0 ${y+9} ${w} ${y}Q${w*.4} ${y-14} 0 ${y-33}Q${-w*.4} ${y-14} ${-w} ${y}Z`);shape(c,g,`M${-w} ${y}Q${-w*.2} ${y+6} ${w*.3} ${y+1}Q${w*.2} ${y-16} 0 ${y-33}Q${-w*.4} ${y-14} ${-w} ${y}Z`)}},
  rock(c,o){const k=o.v*8;shape(c,'#3a3563',`M-27 2L-25 ${-36-k}L-8 ${-54-k}L14 ${-50-k}L27 -30L27 2Z`);shape(c,'#57508c',`M-27 2L-25 ${-36-k}L-8 ${-54-k}L2 -34L-6 2Z`);shape(c,'#7a72b5',`M-25 ${-36-k}L-8 ${-54-k}L14 ${-50-k}L2 -36Z`)},
  crystal(c,o){ell(c,4,-2,24,8,'rgba(12,6,40,.35)');for(const[x,h,w,f]of[[-10,30,9,'#4cc3cf'],[9,40,10,'#7f8bff'],[0,24,9,'#9ff0e6']]){shape(c,mix(f,.25),`M${x-w} 0V${-h}L${x} ${-h-12}L${x+w} ${-h}V0Z`);shape(c,f,`M${x-w} 0V${-h}L${x} ${-h-12}L${x+1} 0Z`)}},
  house(c,o){const w=92;ell(c,10,-2,w+4,12,'rgba(42,24,64,.18)');
    rr(c,-w+6,-84,2*w-12,84,3,mix(o.wall,.14));rr(c,-w+6,-84,2*w-40,84,3,o.wall);rr(c,-w+6,-10,2*w-12,10,2,'#b79a8c');
    rr(c,52,-164,20,40,2,'#a9604e');rr(c,49,-168,26,8,2,'#7d4238');
    shape(c,mix(o.roof,.3),`M${-w-4}-72L${-w+22}-146H${w-22}L${w+4}-72Z`);shape(c,o.roof,`M${-w-4}-78L${-w+22}-150H${w-22}L${w+4}-78Z`);
    for(let r=0;r<4;r++)for(let i=0;i<9;i++){const y=-138+r*17,sp=(2*w-40+r*12)/9;line(c,mix(o.roof,.16),2.4,`M${(-w+20-r*6)+i*sp} ${y}q${sp/2} 9 ${sp} 0`)}
    shape(c,lite(o.roof,.25),`M${-w+22}-150H${w-22}l2 6H${-w+20}Z`);
    rr(c,-17,-52,34,52,[17,17,0,0],'#5b3345');rr(c,-13,-48,26,48,[13,13,0,0],mix(o.roof,.12));ell(c,7,-20,2.6,2.6,'#ffd23f');
    for(const x of[-58,58]){rr(c,x-17,-56,34,30,5,'#fff');rr(c,x-14,-53,28,24,3,'#ffd98a');rr(c,x-14,-53,28,9,3,'#fff0c4');rr(c,x-1.5,-53,3,24,0,'#fff');rr(c,x-19,-27,38,9,3,'#8b5140');for(let i=-2;i<3;i++){ell(c,x+i*7.4,-29,5,4,'#4fa35c');ell(c,x+i*7.4,-32,3.4,3.4,i%2?'#ff6fa3':'#fff')}}
    rr(c,-32,-74,64,17,5,'#5b3345');c.fillStyle='#fff0d2';c.font='800 13px Grandstander, system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.sign,0,-64.5)},
  fountain(c){ell(c,6,-14,54,30,'rgba(42,24,64,.2)');ell(c,0,-18,50,28,'#a893a8');ell(c,0,-26,50,28,'#efe3e6');ell(c,0,-27,42,22,'#3fa9c9');ell(c,-8,-31,26,10,'#7fd3e2');rr(c,-7,-66,14,40,4,'#d9c8d0');ell(c,0,-66,23,10,'#a893a8');ell(c,0,-69,23,10,'#efe3e6');ell(c,0,-70,17,6,'#7fd3e2')},
  bench(c){ell(c,4,0,30,8,'rgba(42,24,64,.2)');for(const x of[-20,14])rr(c,x,-22,7,22,2,'#7a4a3a');rr(c,-27,-32,54,13,4,'#b5764f');rr(c,-27,-33,54,7,3,'#d99a68');rr(c,-18,-41,17,9,2,'#ef5d60');rr(c,-15,-44,11,4,2,'#b9404a');line(c,'#5d6b86',4,'M8-36l14-9');rr(c,18,-50,9,8,2,'#8fa0bd')},
  lamp(c){ell(c,3,0,10,4,'rgba(42,24,64,.2)');rr(c,-2.5,-62,5,62,2,'#4a3558');rr(c,-6,-4,12,5,2,'#4a3558');rr(c,-8,-80,16,18,5,'#ffe08a');rr(c,-10,-83,20,5,2,'#4a3558');rr(c,-9,-64,18,4,2,'#4a3558')},
  pots(c,o){for(const[x,f]of[[-11,'#ff6fa3'],[10,'#ffc93c']]){ell(c,x+2,0,11,4,'rgba(42,24,64,.2)');for(const[a,b]of[[-5,-20],[5,-21],[0,-26]])ell(c,x+a,b,6,6,'#4fa35c');for(const[a,b]of[[-5,-23],[5,-24],[0,-30]])ell(c,x+a,b,3.6,3.6,f);shape(c,'#c9674a',`M${x-9}-16H${x+9}L${x+6} 0H${x-6}Z`);rr(c,x-10,-18,20,5,2,'#e08562')}},
  tuft(c,o){const pal={lanes:['#5fae55','#86cb6b'],meadow:['#74ad3f','#b3d458'],woods:['#256e55','#46976a'],isle:['#3f9b7c','#7ccfa0'],hollow:['#4a4a9c','#6fb7c9'],dunes:['#a9a24e','#d8cf7a'],tide:['#2f8f7f','#7fd0b0'],cliffs:['#6f9a5a','#b3cf86']}[o.area];
    for(let i=0;i<9;i++){const x=-22+i*5.5,h=20+((i*7+o.v*20)%11),d=(i%3-1)*5;shape(c,i%2?pal[1]:pal[0],`M${x-4} 2Q${x-1} ${-h*.6} ${x+d} ${-h}Q${x+4} ${-h*.5} ${x+4} 2Z`)}
    if(o.area==='meadow'&&o.v>.55)ell(c,-8,-24,3.4,3.4,o.v>.8?'#ff8fa9':'#fff');if(o.area==='lanes'&&o.v>.75)ell(c,9,-22,3,3,'#ffd23f')},
  bramble(c){for(const[x,y,r]of[[-14,-14,16],[13,-14,16],[0,-28,17]])ell(c,x,y,r,r*.9,'#4a2f5c');line(c,'#8a4f86',5,'M-26-4C-18-44 4-6 8-34S26-24 26-2');line(c,'#6b3d72',5,'M-24-26C-6-46 6 4 26-28');for(const[x,y]of[[-18,-22],[-4,-30],[10,-18],[20,-26],[2,-10]])shape(c,'#ffc4d6',`M${x-3} ${y}l3-8l3 8Z`)},
  part(c,o){ell(c,2,0,11,4,'rgba(42,24,64,.25)');shape(c,'#c2620a','M-10-10L0-20L10-10L0 0Z');shape(c,'#ffd23f','M-10-10L0-20L3-9L0 0Z');shape(c,'#fff6cf','M-10-10L0-20L-1-11Z')}
};
const mound=(c,w=20)=>{ell(c,2,1,w+3,7,'rgba(42,24,64,.25)');ell(c,0,-3,w,8,'#6e4238');ell(c,-3,-5,w*.75,5.5,'#96604a');for(const[x,y]of[[-w*.7,1],[w*.75,-1],[w*.2,2]])ell(c,x,y,4,3,'#83523f')};
// up: 0 hidden to 1 fully out. mood: 'dig' or 'scared'
function drawGopher(c,o){const t=o.t,f='#a8703f',b=o.mood==='scared';mound(c,22);c.save();c.beginPath();c.rect(-40,-80,80,78);c.clip();c.translate(b?Math.sin(t*40)*1.5:0,44*(1-o.up)+(b?0:Math.abs(Math.sin(t*9))*4));
  for(const d of[-1,1]){ell(c,d*12,-41,5,5,mix(f,.25));ell(c,d*12,-41,2.6,2.6,'#e9a58f')}
  rr(c,-17,-44,34,54,16,mix(f,.2));rr(c,-17,-45,30,54,15,f);ell(c,0,-9,10,13,'#e8c39a');ell(c,-6,-25,7,5.5,'#e8c39a');ell(c,6,-25,7,5.5,'#e8c39a');
  for(const d of[-1,1]){ell(c,d*7.5,-33,b?4.4:2.6,b?5:3.4,b?'#fff':INK);if(b)ell(c,d*7.5,-33,1.8,2,INK);const a=b?-30:-12+Math.sin(t*18+d)*6;ell(c,d*17,a,5,6,mix(f,.12))}
  ell(c,0,-28.5,3,2.2,INK);rr(c,-4,-24,3.7,7,1,'#fff');rr(c,.3,-24,3.7,7,1,'#fff');c.restore();ell(c,0,1,18,4,'#6e4238')}
function drawPinwheel(c,o){ell(c,2,0,8,3,'rgba(42,24,64,.25)');rr(c,-2,-34,4,34,2,'#fff6e6');c.save();c.translate(0,-34);c.scale(.85,.85);c.rotate(o.on?o.t*2.6:.5);for(let i=0;i<4;i++){c.rotate(TAU/4);shape(c,o.on?['#ef4f56','#ffd23f'][i%2]:'#b9a7a0','M0 0L0-20Q14-18 12-6Z')}ell(c,0,0,3.4,3.4,'#4a2f5c');c.restore()}
function drawScarecrow(c,t){ell(c,3,0,14,5,'rgba(42,24,64,.25)');rr(c,-2.5,-46,5,46,2,'#8b5140');rr(c,-26,-39,52,5,2,'#8b5140');for(const d of[-1,1])line(c,'#ffd75e',2.5,`M${d*24}-37l${d*9}-4M${d*24}-36l${d*10} 1M${d*24}-35l${d*8} 5`);shape(c,'#7a4e9e','M-23-44H23V-32H13L15-10H-15L-13-32H-23Z');rr(c,2,-26,9,9,1,'#ffd23f');rr(c,-11,-20,7,7,1,'#ef5d60');c.save();c.translate(0,-54);c.rotate(Math.sin(t*1.3)*.06);ell(c,0,0,13,12,'#f3d9a4');for(const d of[-1,1])line(c,INK,2,`M${d*5-2}-3l4 4m0-4l-4 4`);line(c,INK,1.8,'M-5 5h10M-3 3.5v3M0 3.5v3M3 3.5v3');ell(c,0,-8,21,6,'#9a5a3c');shape(c,'#b5764f','M-12-8C-12-26 12-28 13-8Q0-4-12-8Z');c.restore()}
const drawHole=c=>{ell(c,24,24,18,13,'#96604a');ell(c,24,25,14,10,'#2f1a22');for(const[x,y]of[[7,12],[41,14],[10,38],[38,39]])ell(c,x,y,4,3,'#96604a')};
const drawWire=c=>{for(let i=0;i<5;i++){line(c,'#c9d2e0',1.5,`M${7+i*8.5} 6V41M6 ${8+i*8}H42`)}c.strokeStyle='#e7edf5';c.lineWidth=2.5;c.beginPath();c.roundRect(5,5,T-10,T-12,6);c.stroke()};
function drawPerson(c,o){ // o: dir(0 down,1 left,2 right,3 up), step, hat, coat, skin, pack
  const b=Math.abs(Math.sin(o.step))*3, s=Math.sin(o.step)*5, side=o.dir===1?-1:o.dir===2?1:0, up=o.dir===3;
  ell(c,2,0,16,6,'rgba(42,24,64,.25)');ell(c,-6+(side?s:0),-3-(side?0:Math.max(0,s)),6,4.5,'#5b3345');ell(c,6-(side?s:0),-3-(side?0:Math.max(0,-s)),6,4.5,'#5b3345');
  c.save();c.translate(0,-b);
  if(o.pack&&!up)rr(c,side?-side*15-6:-15,-31,side?12:30,20,6,'#8a5a3c');
  shape(c,mix(o.coat,.2),'M-12-28Q0-34 12-28L15-6Q0-1-15-6Z');shape(c,o.coat,'M-12-28Q-2-33 6-30L7-5Q-6-3-15-6Z');
  ell(c,-14*(side?.2:1),-17+s*.4,4.2,5,o.skin);ell(c,14*(side?.2:1),-17-s*.4,4.2,5,o.skin);
  if(o.pack&&up){rr(c,-11,-29,22,21,6,'#8a5a3c');rr(c,-11,-29,22,9,5,'#a9724e');leaf(c,'#4fa35c',0,-29,1,.4,.7)}
  ell(c,0,-41,14.5,14,o.skin);
  if(!up){for(const d of side?[side*.2,side*1.15]:[-1,1])ell(c,d*5.5,-39,2,2.9,INK);c.globalAlpha=.5;ell(c,-9+side*3,-34.5,2.8,1.8,'#ff7d8e');ell(c,9+side*3,-34.5,2.8,1.8,'#ff7d8e');c.globalAlpha=1}
  else ell(c,0,-40,14.5,13.5,o.hair||'#6b3a2a');
  c.translate(0,-5);ell(c,0,-47,23,8.5,mix(o.hat,.25));ell(c,-1,-49,22,7.5,o.hat);shape(c,mix(o.hat,.12),'M-13-49C-13-68 13-68 13-49Q0-44-13-49Z');shape(c,lite(o.hat,.15),'M-13-49C-13-66 4-67 5-62Q3-52 2-47Q-8-46-13-49Z');line(c,o.band||'#fff',3.5,'M-13-50.5Q0-45 13-50.5');if(o.top)hatTop(c,o.top);
  c.restore();
}

// ---- ground, painted once per 8x8 block of tiles ----
function paintGround(c,x0,y0,n,map=World){
  const G=(x,y)=>map.inside(x,y)?map.ground[map.at(x,y)]:-1;
  const h=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5;return v-Math.floor(v)};
  const each=(f,m=1)=>{for(let y=y0-m;y<y0+n+m;y++)for(let x=x0-m;x<x0+n+m;x++)if(map.inside(x,y))f(x,y)};
  rr(c,x0*T,y0*T,n*T,n*T,0,'#93cf77');
  each((x,y)=>{if(map.inside(x,y)&&map===World&&y>=29&&x<W0){c.fillStyle='#a9d46f';c.fillRect(x*T,y*T,T+1,T+1)}});
  const blob=(set,f,grow,dy=0,rad=20)=>{c.fillStyle=f;const I=(x,y)=>set.includes(G(x,y));each((x,y)=>{if(!I(x,y))return;const u=I(x,y-1),d=I(x,y+1),l=I(x-1,y),r=I(x+1,y),q=(a,b)=>a||b?0:rad;
    c.beginPath();c.roundRect(x*T-(l?.5:grow),y*T-(u?.5:grow)+dy,T+(l?.5:grow)+(r?.5:grow),T+(u?.5:grow)+(d?.5:grow),[q(u,l),q(u,r),q(d,r),q(d,l)]);c.fill()})};
  blob([WOOD],'#5fa86c',6);blob([CAVE],'#3f3a78',0);blob([CLIFF],'#c9c6bd',0);blob([SAND],'#f0dba6',0);
  each((x,y)=>{const g=G(x,y),v=h(x,y);if(g===SAND){if(v>.4)line(c,'#dfc485',3,`M${x*T+6+v*14} ${y*T+12+h(y,x)*24}q7-5 14 0t14 0`);if(v>.93)petals(c,x*T+30,y*T+34,5,0,7,3,'#ffb3a0',v*9,1);return}if(![GRASS,WOOD,CAVE,CLIFF].includes(g))return;const f=g===CLIFF?'#a9b893':g===WOOD?'#4f975f':g===CAVE?'#4d4790':map===World&&y>=29?'#98c65f':'#82c169',X=x*T+v*30+6,Y=y*T+h(y,x)*30+12;
    if(v>.35)line(c,f,3,`M${X-5} ${Y-5}l3 6l3-8l3 8l4-6`);if(v>.86&&g!==CAVE)petals(c,X+8,Y+10,5,1,5,2.2,v>.93?'#fff':'#ffd0dd');if(v>.9&&g===CAVE)ell(c,X,Y+8,3,2,'#7ce0e0')});
  {const Q=[WATER,BRIDGE,SHALLOW];blob(Q,'#fff3cf',9);blob(Q,'#2f8fb5',0,0,26);blob(Q,'#49b0cc',-7,3,24)}each((x,y)=>{if(G(x,y)===SHALLOW){rr(c,x*T,y*T,T+1,T+1,0,'#8fdbe0');line(c,'#d6f5f2',3,`M${x*T+8} ${y*T+16}q8-5 16 0t16 0M${x*T+4} ${y*T+34}q8-5 16 0`)}});
  each((x,y)=>{if(G(x,y)===WATER&&h(x,y)>.45){const X=x*T+8+h(y,x)*14,Y=y*T+14+h(x,y)*18;line(c,'#8fdbe6',3,`M${X} ${Y}q7-5 14 0`)}});
  blob([PATH],'#c79a68',4,3);blob([PATH],'#ecd0a0',3);
  each((x,y)=>{if(G(x,y)===PATH&&h(x,y)>.5)ell(c,x*T+8+h(y,x)*30,y*T+10+h(x,y)*26,4,2.6,'#d9b57f')});
  blob([PLAZA],'#b08a84',5,4,26);blob([PLAZA],'#f3dcc4',4,0,26);
  each((x,y)=>{if(G(x,y)!==PLAZA)return;for(let j=0;j<2;j++)for(let i=0;i<2;i++)rr(c,x*T+i*24+2+(j?0:1),y*T+j*24+2,21,20,5,['#ecccb4','#f8e6d2','#efd3bd'][Math.floor(h(x*2+i,y*2+j)*3)])});
  each((x,y)=>{const a=map.patch[map.at(x,y)];if(a)ell(c,x*T+24,y*T+28,32,29,{dunes:'#dcc07f',tide:'#cdbb8c',cliffs:'#a9b893',hollow:'#37316b',woods:'#4b925f',meadow:'#93bd58'}[a]||'#7cba66')});
  each((x,y)=>{const g=G(x,y);if(g===SOIL){rr(c,x*T+2,y*T+2,T-4,T-4,9,'#8a5a48');rr(c,x*T+5,y*T+5,T-10,T-12,7,'#6e4238');for(let i=0;i<3;i++)line(c,'#83523f',3,`M${x*T+11} ${y*T+14+i*9}h26`)}
    if(g===BRIDGE){rr(c,x*T,y*T+(y%2?3:0),T+1,T-3,0,'#7d4a35');for(let i=0;i<3;i++)rr(c,x*T+i*16+1,y*T+(y%2?2:0),14,T-6,2,i%2?'#c98a5a':'#d99c69')}});
}
