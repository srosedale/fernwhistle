// The farmland south of both towns: four plots you can buy, and the kitchen.
const FENCE_Y=42, LAND_ROWS=[44,45,47,48];
{
  const {ground,solid,patch,objs,at,block,put,rect}=World;
  rect(ground,W0,H0,14,H-H0,SAND); rect(ground,58,H0,30,H-H0,WATER); rect(solid,58,H0,30,H-H0,1);
  // open the way south, clearing any tree that stands on it
  const clear=(x,y,w,h)=>{rect(solid,x,y,w,h,0);rect(patch,x,y,w,h,null);rect(ground,x,y,w,h,PATH);
    for(let i=objs.length;i--;){const o=objs[i],tx=Math.floor(o.x),ty=Math.floor(o.y);if(tx>=x&&tx<x+w&&ty>=y&&ty<y+h&&o.kind!=='lamp')objs.splice(i,1)}};
  clear(21,37,2,5); clear(5,40,34,2); clear(50,34,2,8); clear(49,40,6,2);
  rect(ground,33,42,2,5,PATH); rect(ground,35,45,4,2,PATH);
  for(let y=H0;y<H;y++)for(let x=0;x<58;x++)if(y>=H-2||x<2||(x>=W0-2&&x<W0+2))block(x>=W0+2?'palm':'tree',x,y);
  rect(solid,35,42,4,3,1); put('house',37,44.95,{roof:'#c9574f',wall:'#fff0d2',sign:'Kitchen'});
  for(const [x,y] of [[24,42],[40,46],[47,48]])put('lamp',x+.5,y+.7);
  put('pots',34.4,48.3); solid[at(34,48)]=1; for(const [x,y] of [[36,49],[40,49],[23,49],[56,48]])block(x>W0?'palm':'tree',x,y);
  for(const l of LAND){
    l.beds=LAND_ROWS.flatMap(y=>Array.from({length:l.cols},(_,i)=>({x:l.x+i,y})));
    l.x0=l.x-2; l.x1=l.x+l.cols+1; l.gate=[l.x+l.cols/2-1,l.x+l.cols/2]; l.wall=[];
    for(let x=l.x0;x<=l.x1;x++)for(const y of [FENCE_Y,50]){solid[at(x,y)]=1;if(y>FENCE_Y||!l.gate.includes(x))l.wall.push({x,y,v:x===l.x0||x===l.x1?2:0})}
    for(let y=FENCE_Y+1;y<50;y++)for(const x of [l.x0,l.x1]){solid[at(x,y)]=1;l.wall.push({x,y,v:1})}
  }
  objs.sort((a,b)=>a.y-b.y);
}
// dig the beds and open the gate of land you own; shut it again on a fresh start
function layLand(owned){const {ground,solid,at}=World;for(const l of LAND){const on=!!owned[l.id];for(const b of l.beds){const k=at(b.x,b.y);ground[k]=on?SOIL:l.id==='shore'?SAND:GRASS;solid[k]=on?1:0}
  for(const x of l.gate){const k=at(x,FENCE_Y);solid[k]=on?0:1;ground[k]=PATH}}}
layLand({});

// ---- art ----
const wallArt=(c,v,glass,front)=>{
  if(!glass){const p='#f7efe2',q='#cdb9a4';
    if(v===1){rr(c,-3,-50,6,50,2,q);rr(c,-4,-26,8,26,2,p);return}
    rr(c,-24,-20,48,4,1,q);rr(c,-24,-10,48,4,1,q);for(const x of[-18,-6,6,18])shape(c,p,`M${x-4} 0V-24L${x}-29L${x+4}-24V0Z`);if(v===2)rr(c,-5,-34,10,34,3,p);return}
  const f='#f4fbf4',h=front?34:92;
  if(v===1){c.fillStyle='rgba(190,238,235,.4)';c.fillRect(-5,-86,10,86);rr(c,-6,-88,3,88,1,f);rr(c,3,-88,3,88,1,f);return}
  c.fillStyle='rgba(176,232,232,.45)';c.fillRect(-24,-h,48,h);line(c,'rgba(255,255,255,.7)',4,`M-12 ${-h*.4}L2 ${-h*.75}`);rr(c,-24,-7,48,7,1,'#a9b8b4');rr(c,-24,-h-3,48,5,2,f);rr(c,-1.5,-h,3,h,1,f);if(!front)rr(c,-24,-50,48,3,1,f);if(v===2)rr(c,-5,-h-4,10,h+4,3,f)};
// roof beams and a faint shine, drawn over whoever is inside
function roofArt(c,l){const w=(l.x1-l.x0)*T,h=8*T;c.fillStyle='rgba(214,250,248,.10)';c.fillRect(24,-34,w,h);c.globalAlpha=.6;for(let i=0;i<4;i++)rr(c,24,-34+i*h/3-1.5,w,3,1,'#f4fbf4');rr(c,24+w/2-2,-34,4,h,1,'#f4fbf4');c.save();c.beginPath();c.rect(24,-34,w,h);c.clip();c.globalAlpha=.16;for(const x of[.3,.75])shape(c,'#ffffff',`M${24+w*x} -34h34L${24+w*x-60} ${h-34}h-34Z`);c.restore();c.globalAlpha=1}
const saleArt=c=>{ell(c,3,0,20,6,'rgba(42,24,64,.25)');for(const x of[-15,11])rr(c,x,-34,5,34,2,'#7a4a3a');rr(c,-31,-58,62,32,6,'#7a4a3a');rr(c,-28,-55,56,26,4,'#fff0d2');c.fillStyle='#4a2f5c';c.font='800 13px Grandstander, system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('For sale',0,-41.5)};
const tied=(c,f,n,k=1)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.5:0,x=u*44*k,y=-52-(1-Math.abs(u)*2)*13*k;line(c,'#4f9d4a',3,`M${x*.12}-18L${x} ${y}`);petals(c,x,y,7,3,8,3.6,f[i%f.length],i);ell(c,x,y,4.5,4.5,'#fff3b0')}shape(c,'#fff6e6','M-19-36H19L8 0H-8Z');shape(c,'#ecd9c0','M4-36H19L8 0H2Z');rr(c,-13,-20,26,6,2,'#ef4f56')};
const bottle=(c,f,w,h,cap)=>{ell(c,2,0,w+3,5,'rgba(42,24,64,.2)');rr(c,-w,-h,w*2,h,9,mix(f,.25));rr(c,-w,-h,w*2-5,h,9,f);rr(c,-w+4,-h+6,5,h-18,2.5,lite(f,.55));rr(c,-7,-h-9,14,11,2,mix(f,.1));rr(c,-9,-h-17,18,10,3,cap);rr(c,-w+5,-h*.55,w*2-14,h*.34,3,'#fff6e6')};
Object.assign(OBJ,{
  posy(c){tied(c,['#ff6fa3','#ffc93c','#8fa8ff'],3)},
  grand(c){tied(c,['#ff7043','#ffffff','#b79bff','#ffd23f','#ff6fa3'],5,1.35)},
  tea(c){ell(c,2,0,30,6,'rgba(42,24,64,.2)');ell(c,0,-4,30,7,'#ef9f3a');c.strokeStyle='#ffd98a';c.lineWidth=6;c.beginPath();c.arc(24,-24,10,0,TAU);c.stroke();shape(c,'#ffd98a','M-25-38H25Q25-6 8-5H-8Q-25-6-25-38Z');ell(c,0,-38,25,7,'#fff0c4');ell(c,0,-37,20,5,'#d9711f');for(const x of[-8,6])line(c,'rgba(255,255,255,.9)',3.5,`M${x}-48q-6-7 0-13t0-12`)},
  cordial(c){bottle(c,'#49b0cc',16,50,'#a9724e');shape(c,'#49b0cc','M-2-29Q4-20-2-16Q-8-20-2-29Z')},
  balm(c){ell(c,2,0,28,6,'rgba(42,24,64,.2)');rr(c,-26,-28,52,28,8,'#5d8f4f');rr(c,-26,-28,42,28,8,'#7fb56a');rr(c,-29,-39,58,13,5,'#e8c08a');rr(c,-29,-39,58,5,3,'#f7dcb0');leaf(c,'#fff6e6',-10,-12,1,.6,.2)},
  honey(c){ell(c,2,0,25,6,'rgba(42,24,64,.2)');rr(c,-23,-44,46,44,12,'#c9760a');rr(c,-23,-44,39,44,12,'#f5a81c');rr(c,-18,-38,6,26,3,'#ffd98a');rr(c,-21,-56,42,14,5,'#fff6e6');for(let i=-2;i<3;i++)ell(c,i*9,-42,6,5,'#fff6e6');rr(c,-10,-29,24,16,4,'#fff6e6');petals(c,2,-21,5,1,4,2,'#ef9f3a')},
  perfume(c){ell(c,2,0,24,6,'rgba(42,24,64,.2)');shape(c,'#5a5fb0','M0-46L24-24L14 0H-14L-24-24Z');shape(c,'#8f8fe8','M0-46L-24-24L-14 0H2Z');shape(c,'#d9d6ff','M0-46L-24-24L-8-22Z');rr(c,-6,-56,12,12,2,'#ffd23f');ell(c,0,-62,8,8,'#ffe98a')},
  elixir(c){petals(c,0,-26,12,26,10,2.5,'#ffe98a',0,1);bottle(c,'#ffb81c',19,44,'#ef4f56');petals(c,-2,-17,5,1,6,2.8,'#ffb81c')}
});
const GILT={};  // golden versions of each plant's colours
const gilded=id=>GILT[id]??=(p=>({...p,a:'#ffc21f',b:'#fff0a0',c:'#fffbe6',l:'#b3a13c'}))(PLANT[id]);
const twinkle=(c,t,r=34,y0=-58)=>{for(let i=0;i<4;i++){const u=(t*.7+i*.25)%1,a=i*2.4+Math.floor(t*.7+i*.25)*1.7;petals(c,Math.cos(a)*r,y0+Math.sin(a)*r*.8,4,0,9*Math.sin(u*Math.PI),2.4,'#fff',0,1)}};
const halo=(c,t)=>{c.globalAlpha=.55;petals(c,0,-52,10,20,40,8,'#ffe27a',t*.35,1);c.globalAlpha=.5;ell(c,0,-52,44,44,'#fff0a8');c.globalAlpha=1};
