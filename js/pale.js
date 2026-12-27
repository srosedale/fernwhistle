// Greywater Isle, south of Tidewick: hidden in fog until the third chapter. Everything on it is grey
// until the story gives it its colour back (World.bright).
const VESPER={id:'vesper',name:'Vesper',x:74.55,y:44.4,hat:'#8d8a99',coat:'#5c5870',skin:'#e6c3ad',hair:'#d8d4dc'};
// The faded plants of chapter 3: who, where it stands, and what it gives away once it has its colour back.
const FADED=[
  {id:'dandelo', x:6.5, y:23.6,say:'Its gold comes flooding back! Tangled in its fluff is a piece of a silver bell, cold and wet with fog.'},
  {id:'sunnybun',x:21.5,y:35.6,say:'Warm again, right to the tips! Beneath it are boot prints, grey as ash, and a second piece of the bell.'},
  {id:'thriftle',x:51.5,y:27.6,say:'Pink all over! It had saved the last piece of the bell. The grey boot prints run down to the sea.'}
];
{
  const {ground,solid,patch,objs,at,rnd,block,put,rect}=World,X0=61,X1=86,Y0=39,Y1=50;
  // an uneven coastline: rows are pulled in at the corners
  const inset=[4,2,1,0,0,1,0,0,1,2,3,6];
  for(let y=Y0;y<=Y1;y++)for(let x=X0+inset[y-Y0];x<=X1-inset[(y-Y0+2)%8<4?y-Y0:Math.min(11,y-Y0+1)];x++){ground[at(x,y)]=ASH;solid[at(x,y)]=0}
  rect(ground,64,Y0,2,6,PATH);rect(ground,64,45,14,1,PATH);rect(ground,75,44,2,1,PATH);
  const P=(x,y,w,h)=>rect(patch,x,y,w,h,'pale');
  P(68,40,4,3);P(80,41,4,3);P(67,47,5,2);P(76,47,4,2);P(62,46,2,2);
  rect(solid,74,41,4,3,1);put('house',76,43.95,{roof:'#8f86a8',wall:'#ece8ee',sign:'Vesper'});
  for(const[x,y]of[[72,44],[79,44]])put('lamp',x+.5,y+.7);
  // clear the beach where the sandbar comes ashore
  rect(solid,64,29,2,3,0);for(let i=objs.length;i--;){const o=objs[i];if(o.x>=64&&o.x<66&&o.y>=29&&o.y<32)objs.splice(i,1)}
  for(let n=0;n<400;n++){const x=X0+Math.floor(rnd()*26),y=Y0+Math.floor(rnd()*12);let ok=true;
    for(let i=-1;i<2&&ok;i++)for(let j=-1;j<2;j++){const k=at(x+i,y+j);if(solid[k]||patch[k]||ground[k]!==ASH){ok=false;break}}
    if(ok&&rnd()<.6)block(rnd()<.75?'snag':'stone',x,y)}
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++)if(patch[at(x,y)])put('tuft',x+.5,y+.95,{area:'pale',tx:x,ty:y});
  objs.sort((a,b)=>a.y-b.y);
  const tiles=[];for(let y=32;y<Y0;y++)tiles.push([64,y],[65,y]);
  GATES.push({id:'pale',tool:'fogbell',ground:[WATER,SAND],tiles,x:65,y:31.2,label:'Fog',no:'Fog lies on the water, too thick to see through. Something out there is making it.',yes:'The bell rings out over the sea. The fog rolls back, and a path of sand comes up from the water.'});
  World.bright=false;shutGates();
}

// ---- art ----
const FADE={};  // the same plant with nearly all its colour gone
const faded=id=>FADE[id]??=(p=>({...p,a:mix(p.a,.84,'#c4bfc8'),b:mix(p.b,.84,'#dedae0'),c:mix(p.c,.84,'#ebe8ec'),l:mix(p.l,.84,'#a39fa8')}))(PLANT[id]);
const flatWillow=OBJ.willow;
Object.assign(OBJ,{
  // a bare grey tree, which comes into leaf when the colour returns
  snag(c,o){if(World.bright)return flatWillow(c,{v:.2});ell(c,9,-1,24,7,'rgba(66,60,80,.2)');for(const[f,w]of[['#8d8794',9],['#aea8b4',5]]){line(c,f,w,'M0 0Q-4-26 2-48');line(c,f,w*.6,'M0-26Q-14-38-24-58M1-38Q14-46 24-68M2-46Q-4-62-8-80M-14-42Q-24-44-32-42M15-52Q26-52 33-48')}}
});
Object.assign(FORMS,{
  fog(c,p,o){const s=(o.sway||0)*2;stem(c,p.l,-40);leaf(c,p.l,2,-10,1,.8,.2);leaf(c,p.l,-2,-6,-1,.8);const P=[[-26,-56,17],[25,-57,18],[-15,-76,18],[13,-79,20],[0,-60,25]];for(const[x,y,r]of P)ell(c,x+s+1,y+3,r,r*.9,mix(p.a,.16));for(const[x,y,r]of P)ell(c,x+s,y,r-1.5,r*.9-1.5,p.a);for(const[x,y,r]of[[-18,-82,7],[10,-88,8],[-30,-60,5]])ell(c,x+s,y,r,r*.6,p.b);for(const[x,y]of[[-22,-34],[20,-33],[30,-40]])shape(c,p.c,`M${x} ${y-7}q5 7 0 11q-5-4 0-11Z`);face(c,s,-62,1,o)},
  fold(c,p,o){line(c,p.l,5,'M0 0L-3-24L0-44');shape(c,p.l,'M-2-12L-30-26L-20-6Z');shape(c,mix(p.l,.22),'M-2-12L-20-6L-30-26L-24-12Z');shape(c,p.l,'M0-16L28-30L20-8Z');for(let i=0;i<8;i++){c.save();c.translate(0,-64);c.rotate(i*TAU/8);shape(c,i%2?p.a:mix(p.a,.1),'M0 0L-13-20L0-40Z');shape(c,i%2?mix(p.b,.12):p.b,'M0 0L13-20L0-40Z');line(c,mix(p.a,.25),1.4,'M0-4V-38');c.restore()}shape(c,mix(p.c,.12),'M-20-64L-10-82H10L20-64L10-46H-10Z');shape(c,p.c,'M-20-64L-10-82H10L16-64L8-46H-10Z');face(c,0,-63,.9,o)},
  blot(c,p,o){leaf(c,p.l,8,-3,1,.8);leaf(c,p.l,-8,-3,-1,.8);for(const[x,y,r]of[[-30,-74,6],[29,-80,7],[-20,-96,5],[12,-102,6],[38,-60,4]]){line(c,p.a,4,`M0-52L${x} ${y}`);ell(c,x,y,r,r,p.a)}shape(c,mix(p.a,.25),'M0-94C12-70 34-58 34-34A34 32 0 0 1-34-34C-34-58-12-70 0-94Z');shape(c,p.a,'M-1-91C8-70 28-58 28-35A30 29 0 0 1-33-35C-33-58-12-70-1-91Z');ell(c,-17,-50,4,9,p.b,.5);ell(c,0,-32,20,18,p.c);face(c,0,-32,1,o)},
  prism(c,p,o){const R=['#ff6b6b','#ff9f45','#ffd84d','#6fcf7f','#4fb8e8','#7a7ff0','#c77be8'].map(f=>FADE[p.id]===p?mix(f,.84,'#c4bfc8'):f);stem(c,p.l,-42);leaf(c,p.l,2,-10,1,1,.2);leaf(c,p.l,-2,-6,-1,1,.1);for(let i=0;i<7;i++){const a=i*TAU/7-TAU/4;for(const[r,w,f]of[[25,15,mix(R[i],.2)],[24,13,R[i]],[27,6,lite(R[i],.5)]])ell(c,Math.cos(a)*r,-66+Math.sin(a)*r,w,w*.72,f,a)}ell(c,0,-65,20,19,mix(p.c,.14));ell(c,-1,-66.5,18.5,17.5,p.c);face(c,0,-66,.95,o)}
});
// a soft bank of fog, drawn once
const FOG=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,8,64,64,64);r.addColorStop(0,'rgba(240,238,244,.95)');r.addColorStop(.55,'rgba(236,234,242,.6)');r.addColorStop(1,'rgba(236,234,242,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return c})();
