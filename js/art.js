// All drawing is vector code: no image files. Light comes from the top left.
const TAU=Math.PI*2, INK='#33203d';
const ell=(c,x,y,rx,ry,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU);c.fill()};
const rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const shape=(c,f,d)=>{c.fillStyle=f;c.fill(new Path2D(d))};
const line=(c,s,w,d)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d))};
function mix(h,k,to='#2a1840'){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),a=p(h),b=p(to);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const lite=(h,k)=>mix(h,k,'#ffffff');

function face(c,x,y,s,o={}){
  if(o.mood==='away')return; // seen from behind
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
  chomp(c,p,o){line(c,mix(p.l,.2),9,'M0 0Q-14-18 0-34');leaf(c,p.l,4,-3,1,.9);leaf(c,p.l,-4,-3,-1,.9);shape(c,mix(p.a,.25),'M-36-54C-30-26 30-26 36-54Q0-44-36-54Z');shape(c,p.b,'M-34-56Q0-34 34-56Q0-76-34-56Z');const j=o.mood==='happy'?-6:0;c.save();c.translate(0,j);shape(c,p.a,'M-38-56C-40-104 40-104 38-56Q0-74-38-56Z');for(let i=-3;i<4;i++)shape(c,p.c,`M${i*9-4} ${-64+Math.abs(i)*2.2}l4 10l4-10Z`);ell(c,-17,-85,5,3,lite(p.a,.5),-.5);c.translate(0,-78);if(o.mood!=='away')for(const d of[-1,1]){ell(c,d*12,-6,8,9,'#fff');if(o.blink)line(c,INK,2.5,`M${d*12-5}-6h10`);else ell(c,d*12+1,-5,4,5.5,INK)}c.restore();if(o.mood!=='away')for(let i=-2;i<3;i++)shape(c,p.c,`M${i*10-4} ${-45-Math.abs(i)*2}l4-9l4 9Z`)},
  cattail(c,p,o){for(const[d,h]of[[-1,70],[1,82],[-1,46],[1,50]])line(c,h>60?p.l:mix(p.l,.2),6,`M${d*6} 0Q${d*12} ${-h*.7} ${d*(h*.42)} ${-h}`);line(c,p.l,5,'M0-84V-104');rr(c,-17,-90,34,84,17,mix(p.a,.25));rr(c,-17,-91,30,82,15,p.a);rr(c,-12,-84,6,44,3,p.b);shape(c,p.a,'M-15-80L-15-98L-4-88ZM15-80L15-98L4-88Z');ell(c,0,-52,12,10,p.c);face(c,0,-60,.95,o);line(c,INK,1.2,'M-26-52l10 2M-26-46l10-1M26-52l-10 2M26-46l-10-1')},
  glow(c,p,o){c.globalAlpha=.22;ell(c,0,-60,58,52,p.b);c.globalAlpha=1;FORMS.cap(c,{...p,b:p.b},o);line(c,p.b,3,'M-40-51Q0-41 40-51')},
  bell(c,p,o){line(c,p.l,6,'M-22 0C-34-60-20-108 14-100Q22-98 20-88');leaf(c,p.l,-24,-10,1,.9,.3);leaf(c,p.l,-26,-14,-1,.7,.5);c.save();c.translate(18,-86);c.rotate((o.sway||0)*.12);ell(c,0,56,7,7,mix(p.c,.12,'#e08a00'));shape(c,mix(p.a,.2),'M-10 0Q0-8 10 0C24 14 20 34 34 48Q22 58 11 50Q0 60-11 50Q-22 58-34 48C-20 34-24 14-10 0Z');shape(c,p.a,'M-10 0Q0-8 6-2C14 14 10 36 20 52L11 50Q0 60-11 50Q-22 58-34 48C-20 34-24 14-10 0Z');shape(c,p.b,'M-10 8C-16 20-15 32-22 42Q-12 36-10 24Z');face(c,0,28,.95,o);c.restore()},
  crystal(c,p,o){for(const[x,y,r,s]of[[-20,-58,-.5,1],[20,-58,.5,1],[0,-68,0,1.3],[-10,-66,-.2,.9],[11,-66,.22,.9]]){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);shape(c,mix(p.a,.18),'M0 6L9-4V-20L0-32L-9-20V-4Z');shape(c,p.a,'M0 6L-9-4V-20L0-32L2-18Z');shape(c,p.b,'M-9-20L0-32L2-18L-3-8Z');c.restore()}rr(c,-28,-64,56,64,26,mix(p.c,.22));rr(c,-28,-65,50,62,24,p.c);for(const x of[-16,16])line(c,mix(p.c,.14),2.5,`M${x}-56V-10`);rr(c,-42,-44,16,24,8,p.c);rr(c,27,-50,15,26,8,mix(p.c,.18));face(c,0,-34,1.1,o)},
  ember(c,p,o){petals(c,0,-62,12,20,24,7,p.b,0,1);FORMS.tulip(c,p,o)},
  moss(c,p,o){c.save();c.scale(1.05,1.05);c.translate(0,-14);for(const d of[-1,1])line(c,p.l,5,`M${d*8}-20C${d*20}-66 ${d*44}-74 ${d*48}-56q${d*-2} 9 ${d*-10} 4`);c.restore();FORMS.lily(c,{...p,a:p.a,b:p.b},o);petals(c,0,-74,5,3,10,5,p.c);ell(c,0,-74,5,5,'#ffd23f')},
  star(c,p,o){stem(c,p.l,-44);leaf(c,p.l,2,-8,1,.8);leaf(c,p.l,-2,-8,-1,.8);for(let i=0;i<14;i++){const a=i*TAU/14,r=i%2?40:33,x=Math.cos(a)*r,y=-66+Math.sin(a)*r;line(c,p.b,2,`M0-66L${x} ${y}`);petals(c,x,y,5,0,i%2?9:7,2.8,p.a,a,1)}ell(c,0,-66,22,21,p.b);ell(c,-1,-67.5,20,19,p.c);face(c,0,-66,1,o)}
};
function drawPlant(c,id,o={}){
  const p=o.gold?gilded(id):o.fade?faded(id):o.hue?tinted(id,o.hue):PLANT[id], stage=o.stage??2, t=o.t||0;
  c.save();c.fillStyle='rgba(42,24,64,.2)';c.beginPath();c.ellipse(4,1,stage?30:16,stage?8:5,0,0,TAU);c.fill();
  if(!o.still){const sq=Math.sin(t*3)*.022;c.scale(1-sq,1+sq);c.rotate(Math.sin(t*1.7)*.03)}
  if(stage===0){leaf(c,p.l,0,-12,1,.75,.6);leaf(c,lite(p.l,.2),0,-12,-1,.65,.7);line(c,p.l,5,'M0 0V-14');ell(c,0,-22,5,6,p.a)}
  else{if(stage===1)c.scale(.62,.62);if(o.gold)halo(c,t);const cyc=t%4,f=stage===2?o.form||0:0;if(f)grownBack(c,p,f,t);FORMS[p.form](c,p,{mood:o.mood||(stage===2?'happy':'calm'),blink:o.still?o.blink:cyc>3.8,sway:o.still?o.sway:Math.sin(t*2)});if(f){grownFront(c,p,f,t);if(!o.still)orbit(c,f,t)}if(o.gold&&!o.still)twinkle(c,t)}
  c.restore();
}

// ---- world objects, drawn in tile pixels with their feet at (0,0) ----
const PEN='#4c4046';
// a loose canopy: one lumpy outline, layered dabs of leaf paint, a few pen squiggles
const CANOPY='M-1-26C-14-16-34-22-34-38C-48-46-40-68-24-68C-24-86 4-92 13-80C30-84 42-68 34-54C46-42 32-24 18-29C12-20 5-20-1-26Z';
const blobTree=(c,g,v,shift=0)=>{ell(c,11,-1,33,9,'rgba(66,48,110,.24)');shape(c,'#a57f63','M-7 2Q-4-16-6-34H8Q5-16 10 2Q0 5-7 2Z');shape(c,'#8a6650','M2 3Q4-16 3-34H8Q5-16 10 2Z');
  shape(c,lite(g,.14),CANOPY);c.save();c.clip(new Path2D(CANOPY));const r=(i,k)=>{const q=Math.sin(i*12.9898+k*78.233+v*37.7)*43758.5453;return q-Math.floor(q)};
  for(let i=0;i<34;i++){const x=-40+r(i,1)*80,y=-86+r(i,2)*66,low=(x*.5+y+92)/72;c.globalAlpha=low>.45?.5:.28;ell(c,x,y,5+r(i,3)*6,3.5+r(i,4)*4,low>.45?mix(g,.12+r(i,5)*.2,'#1f5a5c'):i%3?g:lite(g,.4),r(i,6)*2)}
  c.globalAlpha=.55;for(let i=0;i<11;i++){const x=-27+r(i,7)*50,y=-76+r(i,8)*42;line(c,mix(g,.45,'#1f3a40'),1.3,`M${x} ${y}q2.5-4.5 5 0q2.5-4.5 5 0`)}c.restore();
  if(v>.72)for(const[x,y]of[[-14,-38],[12,-52],[20,-36],[-6,-66]]){ell(c,x,y,4.4,4.4,'#e8604f');ell(c,x-1.2,y-1.5,1.4,1.2,'#ffd9cf')}};
const TREE_LOOK={spring:['#9fcf72','#b4d678','#8fc284','#a9d080'],summer:['#8fbf62','#a3c866','#7fb377','#97c270'],autumn:['#e0a04a','#d9814a','#c9a04f','#e6bb5a'],winter:['#a9bfae','#b8ccb8','#9fb6b0','#b0c4b4']};
const OBJ={
  tree(c,o){blobTree(c,TREE_LOOK[World.season||'summer'][Math.floor(o.v*4)],o.v);if(World.season==='spring'&&o.v>.35)for(let i=0;i<9;i++){const x=-30+(i*29%60),y=-74+(i*17%44);petals(c,x,y,5,1,4.4,2.3,i%2?'#ffc4d8':'#fff',i);ell(c,x,y,1.4,1.4,'#f0a030')}if(World.season==='winter')for(const[x,y,w]of[[-22,-66,12],[8,-79,14],[26,-54,9],[-30,-45,8]])ell(c,x,y,w,4.6,'#fbfdff',-.1)},
  willow(c,o){blobTree(c,'#a9cf74',0);for(let i=-3;i<4;i++)line(c,i%2?'#86b862':'#b9d982',3.5,`M${i*8}-44q${i*2} 16 ${i*1.5} ${26+Math.abs(i%2)*5}`)},
  pine(c,o){ell(c,8,-2,24,8,'rgba(30,14,50,.22)');rr(c,-5,-16,10,16,3,'#94705a');const g=['#5f9f80','#6ba883','#55937c'][Math.floor(o.v*3)];for(const[y,w]of[[-10,27],[-30,22],[-50,16]]){shape(c,mix(g,.25),`M${-w} ${y}Q0 ${y+9} ${w} ${y}Q${w*.4} ${y-14} 0 ${y-33}Q${-w*.4} ${y-14} ${-w} ${y}Z`);shape(c,g,`M${-w} ${y}Q${-w*.2} ${y+6} ${w*.3} ${y+1}Q${w*.2} ${y-16} 0 ${y-33}Q${-w*.4} ${y-14} ${-w} ${y}Z`);for(const[u,v]of[[-.5,-3],[-.1,-8],[.35,-4],[.05,-17]])line(c,mix(g,.4,'#1f3a40'),1.1,`M${u*w} ${y+v}q2 4 4 0`)}},
  rock(c,o){const k=o.v*8;shape(c,'#3a3563',`M-27 2L-25 ${-36-k}L-8 ${-54-k}L14 ${-50-k}L27 -30L27 2Z`);shape(c,'#57508c',`M-27 2L-25 ${-36-k}L-8 ${-54-k}L2 -34L-6 2Z`);shape(c,'#7a72b5',`M-25 ${-36-k}L-8 ${-54-k}L14 ${-50-k}L2 -36Z`)},
  crystal(c,o){ell(c,4,-2,24,8,'rgba(12,6,40,.35)');for(const[x,h,w,f]of[[-10,30,9,'#4cc3cf'],[9,40,10,'#7f8bff'],[0,24,9,'#9ff0e6']]){shape(c,mix(f,.25),`M${x-w} 0V${-h}L${x} ${-h-12}L${x+w} ${-h}V0Z`);shape(c,f,`M${x-w} 0V${-h}L${x} ${-h-12}L${x+1} 0Z`)}},
  house(c,o){const w=92,R=o.roof;ell(c,14,-2,w+6,13,'rgba(66,48,110,.22)');
    const dull=o.sign==='Florist'?World.sad:o.sign==='Vesper'&&!World.bright;rr(c,-w+6,-84,2*w-12,84,3,o.wall);shape(c,mix(o.wall,.1,'#8a6a9a'),`M50-84H${w-6}V0H62Z`);for(const[x,y]of[[-34,-20],[-28,-14],[24,-30],[30,-24],[-82,-66],[72,-16]])line(c,mix(o.wall,.3),1.3,`M${x} ${y}h9v5h-9z`);
    rr(c,-w+5,-10,2*w-10,11,2,'#cbbab4');for(let x=-78;x<80;x+=19)line(c,'#a8949a',1.4,`M${x}-9v9`);
    rr(c,50,-166,22,40,2,'#d08a70');line(c,'#a9644e',1.4,'M50-156h22M50-147h22M60-166v10M66-156v9M56-156v9');rr(c,46,-172,30,8,2,'#b0685a');
    const roof=`M${-w-5}-74Q${-w+10}-112 ${-w+21}-150Q0-155 ${w-21}-150Q${w-10}-112 ${w+5}-74Q48-70 0-72Q-48-70 ${-w-5}-74Z`;shape(c,lite(R,.14),roof);c.save();c.clip(new Path2D(roof));c.globalAlpha=.4;ell(c,50,-86,64,32,mix(R,.22));ell(c,-46,-138,44,16,lite(R,.5));c.globalAlpha=1;
    for(let r=0;r<7;r++)for(let i=-11;i<12;i++){const y=-145+r*11.4,sp=8.4+r*.5,x=i*sp+(r%2?sp/2:0),q=Math.sin(i*7.1+r*3.3);if(q>.72){c.globalAlpha=.4;ell(c,x,y+4,4,4,i&1?mix(R,.3):lite(R,.4));c.globalAlpha=1}if(q>-.8)line(c,mix(R,.27),1.3,`M${x-sp/2} ${y}q${sp/2} 8.5 ${sp} 0`)}c.restore();
    shape(c,mix(R,.35),'M-17 0V-40Q-16-55 0-56Q16-55 17-40V0Z');shape(c,lite(R,.05),'M-13 0V-39Q-12-51 0-52Q12-51 13-39V0Z');line(c,mix(R,.35),1.4,'M-5-50V0M5-50V0');ell(c,9,-22,2.4,2.4,'#ffd23f');
    for(const x of[-58,58]){for(const d of[-1,1])rr(c,x+d*21-5,-58,10,33,1,mix(lite(R,.25),.45,'#7fb0a0'));rr(c,x-16,-58,32,32,3,'#fffaf0');rr(c,x-13,-55,26,26,2,'#ffe39a');ell(c,x+4,-36,9,7,'#fbc668');line(c,'#fffaf0',2.6,`M${x}-55v26M${x-13}-44h26`);rr(c,x-20,-28,40,9,2,'#b07a56');for(let i=0;i<9;i++)ell(c,x-17+i*4.2,-29-(i%2)*2,4,3.4,dull?(i%3?'#b3afb8':'#99949f'):i%3?'#7fb562':'#5f9f6a');for(let i=0;i<6;i++)ell(c,x-15+i*6,-33-(i%2)*2,2.7,2.7,(dull?['#cfcbd4','#ffffff','#dad6de']:['#f5709b','#ffffff','#f6b93a'])[i%3])}
    rr(c,-35,-80,70,18,4,'#fff6e2');c.fillStyle=PEN;c.font='700 18px Gaegu, Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.sign,0,-70)},
  fountain(c){const a='#ece4e6',b='#c3b5cc';ell(c,10,-10,58,26,'rgba(66,48,110,.22)');shape(c,b,'M-52-24V-8A52 25 0 0 0 52-8V-24Z');shape(c,a,'M-52-24V-8A52 25 0 0 0 22 14V-24Z');ell(c,0,-25,52,25,a);ell(c,0,-25,43,19,'#5fb0cf');ell(c,-10,-29,28,10,'#9adbe6');for(const[x,y,r]of[[-18,-22,9],[14,-17,12],[20,-31,7]])line(c,'#e4f7f8',1.6,`M${x-r} ${y}q${r} 5 ${r*2} 0`);
    shape(c,b,'M-7-26Q-3-46-8-64H8Q3-46 7-26Z');shape(c,a,'M-7-26Q-3-46-8-64H3Q0-46 2-26Z');shape(c,b,'M-25-70Q-18-58 0-58T25-70Z');ell(c,0,-70,25,9.5,a);ell(c,0,-71,19,6,'#86cfdf');for(const d of[-1,-.5,.5,1])line(c,'#a9dbe6',2,`M${d*22}-67Q${d*34}-56 ${d*33}-${28-Math.abs(d)*3}`);shape(c,a,'M-4-71Q-2-84 0-88Q2-84 4-71Z')},
  bench(c){ell(c,4,0,30,8,'rgba(42,24,64,.2)');for(const x of[-20,14])rr(c,x,-22,7,22,2,'#7a4a3a');rr(c,-27,-32,54,13,4,'#b5764f');rr(c,-27,-33,54,7,3,'#d99a68');rr(c,-18,-41,17,9,2,'#ef5d60');rr(c,-15,-44,11,4,2,'#b9404a');line(c,'#5d6b86',4,'M8-36l14-9');rr(c,18,-50,9,8,2,'#8fa0bd')},
  lamp(c){ell(c,4,0,12,4,'rgba(66,48,110,.24)');rr(c,-3,-62,6,62,2,'#847a94');shape(c,'#847a94','M-8 2Q0-6 8 2Z');shape(c,'#ffe08a','M-8-62L-10-80H10L8-62Z');ell(c,-3,-72,3,6,'#fff6cf');shape(c,'#847a94','M-14-79Q0-84 14-79L2-92H-2Z');rr(c,-9,-64,18,4,2,'#847a94')},
  pots(c,o){for(const[x,f]of[[-11,'#ff6fa3'],[10,'#ffc93c']]){ell(c,x+2,0,11,4,'rgba(42,24,64,.2)');for(const[a,b]of[[-5,-20],[5,-21],[0,-26]])ell(c,x+a,b,6,6,'#4fa35c');for(const[a,b]of[[-5,-23],[5,-24],[0,-30]])ell(c,x+a,b,3.6,3.6,f);shape(c,'#c9674a',`M${x-9}-16H${x+9}L${x+6} 0H${x-6}Z`);rr(c,x-10,-18,20,5,2,'#e08562')}},
  tuft(c,o){const pal={lanes:['#79b363','#a9cf74'],meadow:['#8fb552','#c6d96c'],woods:['#4f8f70','#7fb585'],isle:['#5faa8c','#98d3ac'],hollow:['#4a4a9c','#6fb7c9'],dunes:['#a9a24e','#d8cf7a'],tide:['#2f8f7f','#7fd0b0'],cliffs:['#6f9a5a','#b3cf86'],pale:['#a5a0ac','#cbc7d0'],terrace:['#a9854f','#d9b878'],frost:['#7fb0b0','#d6ecee'],star:['#4f6f9c','#8fb0d8'],bright:['#8a86c4','#b9d99a']}[o.area];
    for(let i=0;i<9;i++){const x=-22+i*5.5,h=20+((i*7+o.v*20)%11),d=(i%3-1)*5;shape(c,i%2?pal[1]:pal[0],`M${x-4} 2Q${x-1} ${-h*.6} ${x+d} ${-h}Q${x+4} ${-h*.5} ${x+4} 2Z`)}
    if(o.area==='meadow'&&o.v>.55)ell(c,-8,-24,3.4,3.4,o.v>.8?'#ff8fa9':'#fff');if(o.area==='lanes'&&o.v>.75)ell(c,9,-22,3,3,'#ffd23f')},
  bramble(c){for(const[x,y,r]of[[-14,-14,16],[13,-14,16],[0,-28,17]])ell(c,x,y,r,r*.9,'#4a2f5c');line(c,'#8a4f86',5,'M-26-4C-18-44 4-6 8-34S26-24 26-2');line(c,'#6b3d72',5,'M-24-26C-6-46 6 4 26-28');for(const[x,y]of[[-18,-22],[-4,-30],[10,-18],[20,-26],[2,-10]])shape(c,'#ffc4d6',`M${x-3} ${y}l3-8l3 8Z`)},
  part(c,o){ell(c,2,0,11,4,'rgba(42,24,64,.25)');shape(c,'#c2620a','M-10-10L0-20L10-10L0 0Z');shape(c,'#ffd23f','M-10-10L0-20L3-9L0 0Z');shape(c,'#fff6cf','M-10-10L0-20L-1-11Z')}
};
let mound=(c,w=20)=>{ell(c,2,1,w+3,7,'rgba(42,24,64,.25)');ell(c,0,-3,w,8,'#6e4238');ell(c,-3,-5,w*.75,5.5,'#96604a');for(const[x,y]of[[-w*.7,1],[w*.75,-1],[w*.2,2]])ell(c,x,y,4,3,'#83523f')};
// up: 0 hidden to 1 fully out. mood: 'dig' or 'scared'
function drawGopher(c,o){const t=o.t,f='#a8703f',b=o.mood==='scared';mound(c,22);c.save();c.beginPath();c.rect(-40,-80,80,78);c.clip();c.translate(b?Math.sin(t*40)*1.5:0,44*(1-o.up)+(b?0:Math.abs(Math.sin(t*9))*4));
  for(const d of[-1,1]){ell(c,d*12,-41,5,5,mix(f,.25));ell(c,d*12,-41,2.6,2.6,'#e9a58f')}
  rr(c,-17,-44,34,54,16,mix(f,.2));rr(c,-17,-45,30,54,15,f);ell(c,0,-9,10,13,'#e8c39a');ell(c,-6,-25,7,5.5,'#e8c39a');ell(c,6,-25,7,5.5,'#e8c39a');
  for(const d of[-1,1]){ell(c,d*7.5,-33,b?4.4:2.6,b?5:3.4,b?'#fff':INK);if(b)ell(c,d*7.5,-33,1.8,2,INK);const a=b?-30:-12+Math.sin(t*18+d)*6;ell(c,d*17,a,5,6,mix(f,.12))}
  ell(c,0,-28.5,3,2.2,INK);rr(c,-4,-24,3.7,7,1,'#fff');rr(c,.3,-24,3.7,7,1,'#fff');c.restore();ell(c,0,1,18,4,'#6e4238')}
function drawPinwheel(c,o){ell(c,2,0,8,3,'rgba(42,24,64,.25)');rr(c,-2,-34,4,34,2,'#fff6e6');c.save();c.translate(0,-34);c.scale(.85,.85);c.rotate(o.on?o.t*2.6:.5);for(let i=0;i<4;i++){c.rotate(TAU/4);shape(c,o.on?['#ef4f56','#ffd23f'][i%2]:'#b9a7a0','M0 0L0-20Q14-18 12-6Z')}ell(c,0,0,3.4,3.4,'#4a2f5c');c.restore()}
function drawScarecrow(c,t){ell(c,3,0,14,5,'rgba(42,24,64,.25)');rr(c,-2.5,-46,5,46,2,'#8b5140');rr(c,-26,-39,52,5,2,'#8b5140');for(const d of[-1,1])line(c,'#ffd75e',2.5,`M${d*24}-37l${d*9}-4M${d*24}-36l${d*10} 1M${d*24}-35l${d*8} 5`);shape(c,'#7a4e9e','M-23-44H23V-32H13L15-10H-15L-13-32H-23Z');rr(c,2,-26,9,9,1,'#ffd23f');rr(c,-11,-20,7,7,1,'#ef5d60');c.save();c.translate(0,-54);c.rotate(Math.sin(t*1.3)*.06);ell(c,0,0,13,12,'#f3d9a4');for(const d of[-1,1])line(c,INK,2,`M${d*5-2}-3l4 4m0-4l-4 4`);line(c,INK,1.8,'M-5 5h10M-3 3.5v3M0 3.5v3M3 3.5v3');ell(c,0,-8,21,6,'#9a5a3c');shape(c,'#b5764f','M-12-8C-12-26 12-28 13-8Q0-4-12-8Z');c.restore()}
let drawHole=c=>{ell(c,24,24,18,13,'#96604a');ell(c,24,25,14,10,'#2f1a22');for(const[x,y]of[[7,12],[41,14],[10,38],[38,39]])ell(c,x,y,4,3,'#96604a')};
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
const GROUND_LOOK={
  spring:{lawn:'#cde49a',south:'#d8e69a',wood:'#a3cc92',wash:['#a9d684','#c4e2a6','#f0d6d8','#9fd09a'],tip:'#8fbe6e',tip2:'#a6c662',bloom:['#ffb3cf','#ffffff','#ffd9e6','#f6c24a']},
  summer:{lawn:'#c6dd8f',south:'#d3e08f',wood:'#93bf8c',wash:['#9fcb7c','#b4d99a','#e3e08a','#8fc48c'],tip:'#86b567',tip2:'#9dbd58',bloom:['#f58fb0','#f6c24a','#a994e6','#ffffff']},
  autumn:{lawn:'#dcd08c',south:'#e4c983',wood:'#c9ad72',wash:['#d9b05c','#e8d08a','#e0a868','#c4c47c'],tip:'#b59a52',tip2:'#bd9848',bloom:['#e07a3a','#d9a02a','#c9583a','#f0c060']},
  winter:{lawn:'#e6eeee',south:'#ebf1ec',wood:'#cfdfdc',wash:['#d3e2ea','#f7fbfc','#dfe9e4','#c9dbe4'],tip:'#a9c0be',tip2:'#b0c4b8',bloom:['#ffffff','#e6eefc','#ffffff','#f7dfe6']}
};
function paintGround(c,x0,y0,n,map=World){
  const G=(x,y)=>map.inside(x,y)?map.ground[map.at(x,y)]:-1, Q_=GROUND_LOOK[map===World&&y0<H1&&World.season||'summer'];
  const h=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5;return v-Math.floor(v)};
  const each=(f,m=1)=>{for(let y=y0-m;y<y0+n+m;y++)for(let x=x0-m;x<x0+n+m;x++)if(map.inside(x,y))f(x,y)};
  rr(c,x0*T-20,y0*T-20,n*T+40,n*T+40,0,Q_.lawn);
  each((x,y)=>{if(map.inside(x,y)&&map===World&&y>=29&&y<H1&&x<W0){c.fillStyle=Q_.south;c.fillRect(x*T,y*T,T+1,T+1)}});
  const blob=(set,f,grow,dy=0,rad=20)=>{c.fillStyle=f;const I=(x,y)=>set.includes(G(x,y));each((x,y)=>{if(!I(x,y))return;const u=I(x,y-1),d=I(x,y+1),l=I(x-1,y),r=I(x+1,y),q=(a,b)=>a||b?0:rad;
    c.beginPath();c.roundRect(x*T-(l?.5:grow),y*T-(u?.5:grow)+dy,T+(l?.5:grow)+(r?.5:grow),T+(u?.5:grow)+(d?.5:grow),[q(u,l),q(u,r),q(d,r),q(d,l)]);c.fill()})};
  // loose washes of a second green, so the lawn is never one flat colour
  each((x,y)=>{const v=h(x+31,y+17);if([GRASS,WOOD].includes(G(x,y))&&v>.72){c.globalAlpha=.3;ell(c,x*T+20,y*T+24,34+v*26,17+v*12,G(x,y)===WOOD?mix(Q_.wood,.2,'#3f7a60'):Q_.wash[Math.floor(v*97%4)],(v-.86)*4);c.globalAlpha=1}},2);
  blob([WOOD],Q_.wood,6);if(y0+n>=H1-2){blob([TERR],'#ecc9a6',3);blob([SNOW],'#eef4f9',5);blob([STAR],'#8fb0bf',4);blob([CLOUD],'#b9cbe2',5,4,24);blob([CLOUD],'#e8f0fa',0,0,24);each((x,y)=>{const v=h(x,y);if(G(x,y)===CLOUD&&v>.45){c.globalAlpha=.75;ell(c,x*T+v*40,y*T+h(y,x)*40,16+v*20,8+v*9,'#ffffff');c.globalAlpha=1}},1)}blob([CAVE],'#4d4788',0);blob([CLIFF],'#d6d2c6',0);blob([ASH],World.bright?'#bcdca0':'#d3d0d6',0);blob([SAND],'#f3e2b6',0);
  each((x,y)=>{const g=G(x,y),v=h(x,y);if(g===SAND){if(v>.4)line(c,'#dfc485',3,`M${x*T+6+v*14} ${y*T+12+h(y,x)*24}q7-5 14 0t14 0`);if(v>.93)petals(c,x*T+30,y*T+34,5,0,7,3,'#ffb3a0',v*9,1);return}if(![GRASS,WOOD,CAVE,CLIFF,ASH,SNOW,STAR,TERR].includes(g))return;const f=g===SNOW?'#b4cbd8':g===STAR?'#6688a4':g===TERR?'#c99a72':g===ASH?(World.bright?'#7fae6c':'#a9a5af'):g===CLIFF?'#a9b893':g===WOOD?mix(Q_.wood,.4,'#2f7a50'):g===CAVE?'#6a62ac':map===World&&y>=29&&y<H1?Q_.tip2:Q_.tip,X=x*T+v*30+6,Y=y*T+h(y,x)*30+12;
    if(v>.35)line(c,f,1.8,`M${X-5} ${Y}q0-5-2-8M${X} ${Y}q0-7 1-11M${X+5} ${Y}q0-5 4-8`);if(v>.86&&g!==CAVE&&(g!==GRASS&&g!==WOOD||Q_.lots!==0)){const F=g===ASH&&!World.bright?'#f3f1f5':(g===STAR?['#fff3c0','#c9d6ff','#ffffff','#ffe08a']:Q_.bloom)[Math.floor(v*631%4)];line(c,f,1.6,`M${X+8} ${Y+11}v7`);petals(c,X+8,Y+8,5,1,4.6,2.3,F);ell(c,X+8,Y+8,1.8,1.8,F==='#f6c24a'?'#e8874a':'#f0b03a')};if(v>.9&&g===CAVE)ell(c,X,Y+8,3,2,'#7ce0e0')});
  {const Q=[WATER,BRIDGE,SHALLOW];blob(Q,'#fbf0d2',9);blob(Q,'#5aa9c8',0,0,26);blob(Q,'#86cbdc',-7,3,24)}each((x,y)=>{if(G(x,y)===SHALLOW){rr(c,x*T,y*T,T+1,T+1,0,'#8fdbe0');line(c,'#d6f5f2',3,`M${x*T+8} ${y*T+16}q8-5 16 0t16 0M${x*T+4} ${y*T+34}q8-5 16 0`)}});
  each((x,y)=>{if(G(x,y)===WATER&&h(x,y)>.45){const X=x*T+8+h(y,x)*14,Y=y*T+14+h(x,y)*18;line(c,'#c8ecf0',2.4,`M${X} ${Y}q7-5 14 0`)}});
  blob([PATH],'#d3ae7f',4,2);blob([PATH],'#f1dcb2',3);
  each((x,y)=>{if(G(x,y)===PATH&&h(x,y)>.5)ell(c,x*T+8+h(y,x)*30,y*T+10+h(x,y)*26,4,2.6,'#d5b186')});
  blob([PLAZA],'#b79aa2',5,3,26);blob([PLAZA],'#e9d6cf',4,0,26);
  // round cobbles, no two the same
  const STONES=['#f3dcc0','#e8c4b6','#d9c9de','#f6e8cf','#dfbfae','#e4d0d6'];each((x,y)=>{if(G(x,y)!==PLAZA)return;for(let j=0;j<3;j++)for(let i=0;i<2;i++){const a=h(x*2+i,y*3+j),b=h(y*3+j,x*2+i),X=x*T+i*24+12+(j+y*3&1?12:0),Y=y*T+j*16+8;if(X>x*T+T-6&&G(x+1,y)!==PLAZA)continue;c.save();c.translate(X+a*3-1.5,Y+b*2-1);c.rotate((a-.5)*.3);const w=9.4+b*1.8,t=6+a*1.1,p=`M${-w} ${a*2-1}Q${-w} ${-t} ${b*4-2} ${-t}T${w} ${b*2-1}Q${w} ${t} ${2-a*4} ${t}T${-w} ${a*2-1}Z`;shape(c,STONES[Math.floor(a*6)],p);line(c,'rgba(110,84,104,.3)',1,p);c.restore()}});
  each((x,y)=>{const a=map.patch[map.at(x,y)];if(a)ell(c,x*T+24,y*T+28,32,29,{dunes:'#e2ca90',tide:'#d6c69a',cliffs:'#b6c29f',hollow:'#443c7a',woods:'#7fb07c',meadow:'#b5cd74',pale:World.bright?'#a4cc94':'#c2bec8'}[a]||'#a9cc80')});
  each((x,y)=>{const g=G(x,y);if(g===SOIL){rr(c,x*T+2,y*T+2,T-4,T-4,9,'#bb8a68');rr(c,x*T+5,y*T+5,T-10,T-12,7,'#8d6252');for(let i=0;i<3;i++)line(c,'#a37763',3,`M${x*T+11} ${y*T+14+i*9}h26`)}
    if(g===BRIDGE){rr(c,x*T,y*T+(y%2?3:0),T+1,T-3,0,'#7d4a35');for(let i=0;i<3;i++)rr(c,x*T+i*16+1,y*T+(y%2?2:0),14,T-6,2,i%2?'#c98a5a':'#d99c69')}});
}
