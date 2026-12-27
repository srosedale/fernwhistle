// The quiet garden: one very big garden with nothing to win or lose. It has its own save and shares only
// the plants, the drawings and the list of kinds you have met with the adventure.
const Cozy=(()=>{
const N=64, KEY=Saves.key('fernwhistle-garden'), GROW_FOR=45, WET_FOR=240, MAX_PLANTS=1500, MAX_DECOR=400;
const LOVE=[4,12];                       // love needed for the first and second evolved form
const STARTERS=['dandelo','pipdaisy','poppet','sunnybun','tuliptoe','lilypuff','fernling','buttoncap'];
const FLOATERS=['lilypuff','kelpin','anemily','pearlpod','coralette','mossprite'];   // these may sit in ponds
const GROUNDS=[[PATH,'Dirt path','#ecd0a0'],[PLAZA,'Paving','#f3dcc4'],[WATER,'Pond','#49b0cc'],[BRIDGE,'Planks','#c98a5a'],[SAND,'Sand','#f0dba6'],[WOOD,'Moss','#5fa86c'],[GRASS,'Grass','#93cf77']];
const THINGS=[['tree','Tree'],['willow','Willow'],['pine','Pine'],['palm','Palm'],['seat','Bench'],['lamp','Lamp post'],['pots','Flower pots'],['fence','Fence'],['arch','Rose arch'],['birdbath','Bird bath'],['fountain','Fountain'],['topiary','Topiary'],['gnome','Gnome'],['gopherst','Gopher statue'],['rock','Rock'],['crystal','Crystal'],['house','Cottage']];
const BOX={house:[104,176,114,20],fountain:[60,86,66,20],palm:[40,96,48,14],arch:[40,100,42,12]}, FOOT={house:[-2,-1,4,2],fountain:[-1,0,2,1]};
const TIPS={look:'Drag to wander. Tap a plant to say hello.',plant:'Pick a plant, then tap or drag where it should grow.',water:'Drag over your plants to water them.',ground:'Pick a ground, then drag to paint paths and ponds.',decor:'Pick something, then tap where it should stand.',tidy:'Tap a plant or decoration to take it away. Undo puts it back.'};
const $=i=>document.getElementById(i), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const map={ground:new Uint8Array(N*N),patch:[],at:(x,y)=>y*N+x,inside:(x,y)=>x>=0&&y>=0&&x<N&&y<N};
let hooks={},on=false,ready=false,cv,c,vw=0,vh=0,dpr=1,clock=0;
let plants=new Map(),decor=new Map(),occ=new Uint8Array(N*N),order=[],G,cam={x:32,y:32,z:.9};
let tool='look',seed='dandelo',paint=PATH,thing='tree',strokes=[],stroke=null,resting=false,restTo=null,restT=0;
let bits=[],weeds=[],flies=[],guest=null,guestT=40,weedT=50,secT=0,saveT=0,dirty=false,cloud=null,cloudOk=false,pushing=false,push=false,tipT=0;

// ---------- saving ----------
const start=()=>({v:1,gen:0,acts:0,kinds:[...STARTERS],sky:'auto',wet:'auto',day:60,t:Date.now(),cam:null,gr:'',pl:'',de:''});
const pack=()=>{let s='',i=0;while(i<N*N){let j=i;while(j<N*N&&map.ground[j]===map.ground[i])j++;s+=map.ground[i].toString(36)+(j-i).toString(36)+',';i=j}
  return{...G,t:Date.now(),cam:{...cam},gr:s,pl:[...plants].map(([k,p])=>[k,PLANTS.findIndex(q=>q.id===p.id),Math.round(p.g),Math.round(p.w),p.l].join('.')).join(','),de:[...decor].map(([k,d])=>k+'.'+d).join(',')}};
const good=s=>s&&s.v===1&&typeof s.gr==='string'&&typeof s.pl==='string'&&Array.isArray(s.kinds);
function unpack(s){G={...start(),...s,kinds:[...s.kinds]};let i=0;map.ground.fill(0);for(const r of s.gr.split(','))if(r){const n=parseInt(r.slice(1),36);map.ground.fill(parseInt(r[0],36),i,i+n);i+=n}
  plants=new Map();for(const r of s.pl.split(','))if(r){const[k,p,g,w,l]=r.split('.').map(Number);if(PLANTS[p]&&k<N*N)plants.set(k,{id:PLANTS[p].id,g,w,l,pet:0})}
  decor=new Map();for(const r of s.de.split(','))if(r){const[k,d]=r.split('.');if(THINGS.some(t=>t[0]===d))decor.set(+k,d)}
  if(s.cam)cam={...s.cam};strokes=[];weeds=[];guest=null;clearTiles();layout();grow(Math.min(86400*3,Math.max(0,(Date.now()-G.t)/1000)))}
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return good(s)?s:null}catch{return null}};
function save(){if(!ready||Saves.locked)return;dirty=false;push=true;try{localStorage.setItem(KEY,JSON.stringify(pack()))}catch{}}
const newer=(a,b)=>a.gen!==b.gen?a.gen>b.gen:a.acts>b.acts;
async function connect(db,id){try{cloud=db.doc('data/users/'+id+'/garden');const s=await cloud.get();if(s.metadata?.fromCache&&!s.exists)return;
  if(s.exists){const d=s.data(),mine=ready?pack():load();if(good(d)&&(!mine||newer(d,mine))){try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}if(ready)unpack(d)}}cloudOk=true}catch{}}
setInterval(async()=>{if(!cloudOk||!push||pushing||!ready)return;pushing=true;push=false;try{await cloud.set(JSON.parse(JSON.stringify(pack())))}catch{push=true}pushing=false},8000);

// a small, pretty start, so the first thing you see is a garden and not a field
function firstGarden(){G=start();map.ground.fill(0);plants=new Map();decor=new Map();const g=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map.ground[map.at(i,j)]=v},d=(x,y,k)=>decor.set(map.at(x,y),k),p=(x,y,id,n=GROW_FOR*2)=>plants.set(map.at(x,y),{id,g:n,w:WET_FOR,l:0,pet:0});
  g(31,30,2,3,PATH);g(25,33,15,1,PATH);g(37,35,4,3,WATER);g(38,34,2,5,WATER);d(32,29,'house');d(29,31,'pots');d(35,31,'lamp');d(35,36,'seat');d(26,29,'willow');d(42,33,'tree');d(41,29,'tree');d(24,36,'pine');
  p(28,35,'poppet');p(29,35,'pipdaisy');p(30,35,'dandelo');p(28,36,'sunnybun');p(29,36,'tuliptoe',30);p(38,36,'lilypuff');cam={x:32.5,y:33,z:1}}

// ---------- the garden itself ----------
const stage=p=>Math.min(2,Math.floor(p.g/GROW_FOR)), form=p=>stage(p)<2?0:p.l>=LOVE[1]?2:p.l>=LOVE[0]?1:0, nameOf=p=>formName(p.id,form(p));
const wetNow=()=>G.wet==='rain'||(G.wet==='auto'&&Math.sin((G.day+200)/97)+Math.sin((G.day+200)/41)>1.45);
const frac=()=>G.sky==='day'?.2:G.sky==='dusk'?.62:G.sky==='night'?.8:G.day/600%1;
const dark=()=>{const f=frac();return f<.52?0:f<.68?(f-.52)/.16:f<.92?1:1-(f-.92)/.08};
function layout(){occ.fill(0);for(const[k,d]of decor){const[a,b,w,h]=FOOT[d]||[0,0,1,1],x=k%N,y=k/N|0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(map.inside(x+a+i,y+b+j))occ[map.at(x+a+i,y+b+j)]=1}
  order=[...[...plants].map(([k,p])=>({k,p,x:k%N+.5,y:(k/N|0)+.84})),...[...decor].map(([k,d])=>({k,d,x:k%N+.5,y:(k/N|0)+.9}))];
  for(let i=-1;i<=N;i+=1.45)order.push({d:'tree',x:i,y:-.3,edge:1},{d:'tree',x:i+.7,y:N+1.4,edge:1});for(let j=.8;j<N+1;j+=1.45)order.push({d:'tree',x:-.9,y:j,edge:1},{d:'tree',x:N+.9,y:j,edge:1});
  order.sort((a,b)=>a.y-b.y||a.x-b.x)}
function grow(dt){const rain=wetNow();for(const p of plants.values()){if(rain)p.w=WET_FOR;const w=Math.min(dt,p.w);p.w-=w;p.g=Math.min(GROW_FOR*2,p.g+w+(dt-w)*.5)}}
function care(p,x,y){const was=form(p);p.l++;G.acts++;dirty=true;if(form(p)>was){hooks.sfx.win();for(let i=0;i<14;i++)bit(x+.5,y+.3,i%2?'#ffd23f':'#fff');tip(`${formName(p.id,was)} has grown into ${nameOf(p)}!`,4)}}
const bit=(x,y,f,k='p')=>bits.push({x:x+(Math.random()-.5)*.7,y:y+(Math.random()-.5)*.4,vx:(Math.random()-.5)*1.6,vy:-1-Math.random()*1.4,t:1,f,k});

// ---------- undo: each stroke remembers what every tile held before it ----------
function touch(k){if(stroke&&!stroke.has(k))stroke.set(k,[map.ground[k],plants.get(k),decor.get(k)]);dirty=true;G.acts++}
function undo(){const s=strokes.pop();if(!s){tip('Nothing to undo.');return}for(const[k,[g,p,d]]of s){map.ground[k]=g;p?plants.set(k,p):plants.delete(k);d?decor.set(k,d):decor.delete(k);dirtyTile(k)}dirty=true;G.acts++;layout();hooks.sfx.pop();bar()}

// ---------- doing things ----------
function plantAt(x,y){const k=map.at(x,y),g=map.ground[k],fl=FLOATERS.includes(seed);if(plants.has(k)||occ[k])return;
  if(g===WATER&&!fl)return tip(`${PLANT[seed].name} likes dry land. Water plants such as Lilypuff can float.`);if(plants.size>=MAX_PLANTS)return tip(`Your garden holds ${MAX_PLANTS} plants, and it is full. Take one away to make room.`);
  touch(k);plants.set(k,{id:seed,g:0,w:WET_FOR,l:0,pet:0});weeds=weeds.filter(w=>w.k!==k);layout();hooks.sfx.pop();for(let i=0;i<4;i++)bit(x+.5,y+.7,'#96604a')}
function waterAt(fx,fy){let n=0;for(let y=Math.floor(fy-1);y<=fy+1;y++)for(let x=Math.floor(fx-1);x<=fx+1;x++){if(!map.inside(x,y)||Math.hypot(x+.5-fx,y+.5-fy)>1.25)continue;const p=plants.get(map.at(x,y));if(p&&p.w<WET_FOR*.75){const dry=p.w<=0;p.w=WET_FOR;n++;bit(x+.5,y+.2,'#7fd3e2','d');if(dry)care(p,x,y);else dirty=true}}
  if(Math.random()<.6)bit(fx,fy-.3,'#bfe8ff','d');if(n)hooks.sfx.pop()}
function paintAt(x,y){const k=map.at(x,y);if(map.ground[k]===paint)return;const p=plants.get(k);if(paint===WATER&&(occ[k]||(p&&!FLOATERS.includes(p.id))))return tip('Something is growing or standing there. Tidy it away first.');touch(k);map.ground[k]=paint;dirtyTile(k);if(Math.random()<.4)hooks.sfx.step()}
function placeAt(x,y){const k=map.at(x,y),[a,b,w,h]=FOOT[thing]||[0,0,1,1];if(decor.size>=MAX_DECOR)return tip(`There is room for ${MAX_DECOR} decorations, and they are all in use.`);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=x+a+i,v=y+b+j,q=map.at(u,v);if(!map.inside(u,v)||occ[q]||plants.has(q)||(map.ground[q]===WATER&&thing!=='rock'))return tip(w>1?'It needs a wider clear space than that.':'That spot is taken. Try the one beside it.')}
  touch(k);decor.set(k,thing);layout();hooks.sfx.pop();for(let i=0;i<8;i++)bit(x+.5,y+.6,'#ffd23f')}
function thingAt(x,y){for(const[k,d]of decor){const[a,b,w,h]=FOOT[d]||[0,0,1,1],u=k%N,v=k/N|0;if(x>=u+a&&x<u+a+w&&y>=v+b&&y<v+b+h)return k}return -1}
function tidyAt(x,y){const k=map.at(x,y),p=plants.get(k);if(p){touch(k);plants.delete(k);layout();hooks.sfx.pop();for(let i=0;i<6;i++)bit(x+.5,y+.6,PLANT[p.id].a);return tip(`${nameOf(p)} is packed away.`)}
  const d=thingAt(x,y);if(d>=0){touch(d);const n=THINGS.find(t=>t[0]===decor.get(d))[1];decor.delete(d);layout();hooks.sfx.pop();tip(`${n} is packed away.`)}}
function hello(fx,fy){if(guest&&Math.hypot(guest.x+.5-fx,guest.y+.4-fy)<1.1)return greet();const w=weeds.find(w=>Math.hypot(w.x+.5-fx,w.y+.6-fy)<.8);if(w)return pull(w);
  let x=Math.floor(fx),y=Math.floor(fy);if(!plants.has(map.at(x,y))&&map.inside(x,y+1)&&fy-y>.35&&plants.has(map.at(x,y+1)))y++;const p=map.inside(x,y)&&plants.get(map.at(x,y));if(!p)return;
  if(p.w<=0){p.w=WET_FOR;for(let i=0;i<5;i++)bit(x+.5,y+.2,'#7fd3e2','d')}
  p.hop=1;hooks.sfx.yes();for(let i=0;i<3;i++)bit(x+.5,y,'#ff7d8e','h');const next=p.l<LOVE[0]?LOVE[0]:p.l<LOVE[1]?LOVE[1]:0;
  tip(`<b>${nameOf(p)}</b>. ${['A new sprout, settling in.','Budding nicely.',PLANT[p.id].note][stage(p)]}${stage(p)===2&&next?` It will change form after ${next-p.l} more bit${next-p.l>1?'s':''} of care.`:''}`,5);
  if(clock-(p.pet||-99)>60){p.pet=clock;care(p,x,y)}}
function pull(w){weeds=weeds.filter(q=>q!==w);hooks.sfx.pop();for(let i=0;i<6;i++)bit(w.x+.5,w.y+.6,'#5aa84f');flies.push(fly(w.x+.5,w.y+.4));G.acts++;dirty=true;tip('All tidy. A butterfly was hiding under it.')}
function greet(){if(guest.done)return;guest.done=1;guest.t=0;const L=PLANTS.filter(p=>!G.kinds.includes(p.id));for(let i=0;i<5;i++)bit(guest.x+.5,guest.y,'#ff7d8e','h');
  if(!L.length){hooks.sfx.yes();return tip('The gopher only came to say hello. It loves what you have done with the place.',5)}
  const p=L.sort((a,b)=>a.rare-b.rare)[Math.floor(Math.random()*Math.min(4,L.length))];G.kinds.push(p.id);G.acts++;dirty=true;hooks.sfx.win();seed=p.id;tip(`The gopher brought you a gift: <b>${p.name}</b> seeds! You can plant as many as you like.`,6);if(tool==='plant')tray();save()}

// ---------- drawing ----------
const tiles=new Map(),stamps=new Map(),SCALES=[.3,.5,.8,1.2,1.8,2.6,3.4],bucket=()=>SCALES.find(s=>s>=cam.z*dpr*.92)||3.4;
const clearTiles=()=>tiles.clear(), CH=8;
function dirtyTile(k){const x=k%N,y=k/N|0;for(const i of new Set([(x-1)>>3,x>>3,(x+1)>>3]))for(const j of new Set([(y-1)>>3,y>>3,(y+1)>>3]))for(const s of SCALES)tiles.delete(i+','+j+','+s)}
function tile(i,j,s){const key=i+','+j+','+s;let t=tiles.get(key);if(t){tiles.delete(key);tiles.set(key,t);return t}t=document.createElement('canvas');t.width=t.height=Math.ceil(CH*T*s);const g=t.getContext('2d'),q=t.width/(CH*T);g.setTransform(q,0,0,q,-i*CH*T*q,-j*CH*T*q);paintGround(g,i*CH,j*CH,CH,map);tiles.set(key,t);
  const cap=s<.6?90:s<1.3?40:18;while(tiles.size>cap){const f=tiles.keys().next().value;tiles.get(f).width=0;tiles.delete(f)}return t}
function stampOf(key,box,s,f){const k=key+s;let t=stamps.get(k);if(!t){if(stamps.size>420)stamps.clear();const[l,u,r,d]=box;t=document.createElement('canvas');t.width=Math.ceil((l+r)*s);t.height=Math.ceil((u+d)*s);const g=t.getContext('2d');g.setTransform(s,0,0,s,l*s,u*s);f(g);stamps.set(k,t)}return t}
function put(t,box,s,x,y,k=1,skew=0){const z=cam.z*dpr;c.setTransform(z*k,0,skew*z*k,z*k,(x-cam.x)*T*z+cv.width/2,(y-cam.y)*T*z+cv.height/2);c.drawImage(t,-box[0],-box[1],t.width/s,t.height/s)}
const PBOX=[62,112,62,20], BIG=[104,178,104,34], HOUSE={wall:'#fff1d6',roof:'#ef7f6b',sign:'Home'};
function drawAll(){const z=cam.z*dpr,s=bucket(),w=vw/cam.z/T,h=vh/cam.z/T,x0=cam.x-w/2,y0=cam.y-h/2;c.setTransform(1,0,0,1,0,0);c.fillStyle='#a9cc80';c.fillRect(0,0,cv.width,cv.height);
  const sx=x=>Math.round((x-cam.x)*T*z+cv.width/2),sy=y=>Math.round((y-cam.y)*T*z+cv.height/2);
  for(let j=Math.max(0,Math.floor(y0/CH));j<8&&j*CH<y0+h;j++)for(let i=Math.max(0,Math.floor(x0/CH));i<8&&i*CH<x0+w;i++)c.drawImage(tile(i,j,s),sx(i*CH),sy(j*CH),sx((i+1)*CH)-sx(i*CH),sy((j+1)*CH)-sy(j*CH));
  const near=(x,y)=>x>x0-2.4&&x<x0+w+2.4&&y>y0-.6&&y<y0+h+4;
  const lay=[];for(const o of order)if(near(o.x,o.y))lay.push(o);for(const q of weeds)if(near(q.x,q.y))lay.push({weed:q,x:q.x+.5,y:q.y+.86});if(guest)lay.push({guest,x:guest.x+.5,y:guest.y+.8});if(guest||weeds.length)lay.sort((a,b)=>a.y-b.y);
  // soil goes under everything
  c.setTransform(z*T,0,0,z*T,cv.width/2-cam.x*T*z,cv.height/2-cam.y*T*z);if(cam.z>.36)for(const o of lay)if(o.p&&map.ground[o.k]!==WATER)ell(c,o.x,o.y-.02,.4,.2,o.p.w>0?'#6e4238':'#b08a6c');
  for(const o of lay){const sway=still?0:Math.sin(clock*1.5+o.x*1.3+o.y)*.035;
    if(o.p){const p=o.p,st=stage(p),f=form(p),blink=(clock+o.x*2.3+o.y)%4>3.8?1:0,k=(st===2?.62:st===1?.66:.8)*(cam.z<.45?1.08:1);p.hop=Math.max(0,(p.hop||0)-1/45);
      const box=f>1?BIG:PBOX,t=stampOf('p'+p.id+st+f+blink,box,s,g=>{drawPlant(g,p.id,{stage:st,form:f,t:blink?3.9:0})});put(t,box,s,o.x,o.y-Math.sin(p.hop*Math.PI)*.3,k,sway)}
    else if(o.d){const b=BOX[o.d]||[36,90,44,14],v=(Math.floor(((o.x*7.3+o.y*3.1)%12+12)%12)+.5)/12;put(stampOf('d'+o.d+(['tree','pine','rock','willow'].includes(o.d)?v:''),b,s,g=>OBJ[o.d](g,{v,...(o.d==='house'?HOUSE:{})})),b,s,o.x,o.y,1,['tree','willow','palm'].includes(o.d)?sway*.4:0)}
    else{c.setTransform(z,0,0,z,(o.x-cam.x)*T*z+cv.width/2,(o.y-cam.y)*T*z+cv.height/2);
      if(o.weed){const g=Math.min(1,o.weed.t);c.scale(g,g);for(const[a,l]of[[-.7,16],[-.25,24],[.25,22],[.7,15]])line(c,a<0?'#6fae4a':'#89c05a',4,`M0 0Q${a*10} ${-l*.6} ${a*l} ${-l}`)}
      else drawGopher(c,{t:clock,up:o.guest.up,mood:'dig'})}}
  c.setTransform(z,0,0,z,cv.width/2-cam.x*T*z,cv.height/2-cam.y*T*z);
  for(const f of flies){const u=Math.abs(Math.sin(clock*9+f.s));if(dark()>.6)continue;for(const d of[-1,1]){ell(c,f.x*T+d*(2+6*u),f.y*T-2,6*u+1.6,7.5,mix(f.f,.12),d*.4);ell(c,f.x*T+d*(1.5+4*u),f.y*T+5,4*u+1.2,4.5,f.f,d*-.3)}ell(c,f.x*T,f.y*T,1.6,6.5,INK)}
  for(const b of bits){c.globalAlpha=Math.min(1,b.t*1.6);const X=b.x*T,Y=b.y*T;if(b.k==='h')shape(c,b.f,`M${X} ${Y+6}C${X-14} ${Y-4} ${X-6} ${Y-13} ${X} ${Y-5}C${X+6} ${Y-13} ${X+14} ${Y-4} ${X} ${Y+6}Z`);else if(b.k==='d')ell(c,X,Y,3,5,b.f);else petals(c,X,Y,4,0,7*b.t,2.6*b.t,b.f,b.t*5);c.globalAlpha=1}
  // evening
  const n=dark();if(n>.01){c.setTransform(1,0,0,1,0,0);const e=Math.sin(n*Math.PI);if(e>.02){c.fillStyle=`rgba(255,120,60,${e*.2})`;c.fillRect(0,0,cv.width,cv.height)}c.fillStyle=`rgba(22,18,78,${n*.5})`;c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='lighter';
    const glow=(x,y,r,a)=>{c.globalAlpha=n*a;const R=r*T*z;c.drawImage(GLOW,(x-cam.x)*T*z+cv.width/2-R,(y-cam.y)*T*z+cv.height/2-R,R*2,R*2)};
    for(const o of lay){if(o.d==='lamp')glow(o.x,o.y-1.45,2.4,1);else if(o.d==='house'){glow(o.x-1.2,o.y-.85,1.5,.8);glow(o.x+1.2,o.y-.85,1.5,.8)}else if(o.d==='crystal')glow(o.x,o.y-.6,1.1,.5);else if(o.p&&stage(o.p)===2&&PLANT[o.p.id].pal==='light')glow(o.x,o.y-.8,1.5,.6)}
    for(const f of flies)glow(f.x,f.y,.42,.6+Math.sin(clock*3+f.s)*.4);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(wetNow()){c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='rgba(70,95,140,.12)';c.fillRect(0,0,vw,vh);c.strokeStyle='rgba(225,240,255,.5)';c.lineWidth=2;c.beginPath();const m=Math.min(80,vw*vh/7000);for(let i=0;i<m;i++){const u=(clock*(still?.3:1.1)+i*.618)%1,x=((i*97.3)%vw)-u*24,y=u*(vh+40)-20;c.moveTo(x,y);c.lineTo(x-4,y+14)}c.stroke()}}
const fly=(x,y)=>({x,y,s:Math.random()*9,f:['#ff9ecb','#ffd23f','#8fd8ff','#ffffff','#c9a6ff'][Math.floor(Math.random()*5)],to:null});

// ---------- time passing ----------
const clampCam=()=>{cam.z=Math.max(.22,Math.min(1.9,cam.z));const w=vw/cam.z/T/2,h=vh/cam.z/T/2,q=(v,r)=>r*2>N+4?N/2:Math.max(r-2,Math.min(N+2-r,v));cam.x=q(cam.x,w);cam.y=q(cam.y,h)};
function tick(dt){clock+=dt;if(G.sky==='auto')G.day+=dt;else G.day+=dt*.25;
  if((secT+=dt)>1){grow(secT);secT=0;const b=[...plants.values()].filter(p=>stage(p)===2).length,want=Math.min(18,2+Math.floor(b/5));while(flies.length<want)flies.push(fly(cam.x+(Math.random()-.5)*8,cam.y+(Math.random()-.5)*8));if(flies.length>26)flies.shift()}
  const L=order;for(const f of flies){if(!f.to||Math.hypot(f.to[0]-f.x,f.to[1]-f.y)<.3||Math.random()<dt*.05){const o=L[Math.floor(Math.random()*L.length)];f.to=o&&o.p&&Math.hypot(o.x-cam.x,o.y-cam.y)<14?[o.x,o.y-.9]:[cam.x+(Math.random()-.5)*12,cam.y+(Math.random()-.5)*9]}const d=Math.hypot(f.to[0]-f.x,f.to[1]-f.y)||1;f.x+=(f.to[0]-f.x)/d*dt*.9+Math.sin(clock*3+f.s)*dt*.5;f.y+=(f.to[1]-f.y)/d*dt*.9+Math.cos(clock*4+f.s)*dt*.6}
  for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.k==='h'?0:5)*dt;b.t-=dt*(b.k==='h'?.8:1.3)}bits=bits.filter(b=>b.t>0);
  const spot=()=>{for(let i=0;i<30;i++){const x=Math.floor(cam.x+(Math.random()-.5)*Math.min(14,vw/cam.z/T*.7)),y=Math.floor(cam.y+(Math.random()-.5)*Math.min(12,vh/cam.z/T*.55));if(map.inside(x,y)&&![WATER,BRIDGE].includes(map.ground[map.at(x,y)])&&!occ[map.at(x,y)]&&!plants.has(map.at(x,y)))return{x,y,k:map.at(x,y)}}return null};
  if(!resting&&(weedT-=dt)<0){weedT=45+Math.random()*40;const q=weeds.length<6&&spot();if(q&&map.ground[q.k]===GRASS)weeds.push({...q,t:0})}for(const w of weeds)w.t+=dt;
  if(!guest&&!resting&&(guestT-=dt)<0){guestT=G.kinds.length<PLANTS.length?100+Math.random()*60:400;const q=spot();if(q){guest={...q,up:0,t:0};hooks.sfx.rustle();tip('A friendly gopher has popped up to visit. Tap it to say hello.',5)}}
  if(guest){guest.t+=dt;guest.up=guest.done?(guest.t>1.6?guest.up-dt*3:1):Math.min(1,guest.up+dt*3);if(guest.up<0)guest=null}
  let px=(keys.r?1:0)-(keys.l?1:0),py=(keys.d?1:0)-(keys.u?1:0);if(px||py){cam.x+=px*dt*9/cam.z;cam.y+=py*dt*9/cam.z}
  if(resting){if((restT-=dt)<0||!restTo){restT=13;const o=order.filter(o=>o.p);restTo=o.length?o[Math.floor(Math.random()*o.length)]:{x:32,y:32}}const d=Math.hypot(restTo.x-cam.x,restTo.y-cam.y);if(d>.2&&!still){cam.x+=(restTo.x-cam.x)/d*dt*.45;cam.y+=(restTo.y-cam.y)/d*dt*.45}}
  clampCam();if(tipT>0&&(tipT-=dt)<=0)$('czTip').hidden=true;if((saveT+=dt)>5){saveT=0;if(dirty)save()}drawAll()}

// ---------- buttons ----------
function tip(s,t=3.2){if(resting)return;const e=$('czTip');e.innerHTML=s;e.hidden=false;tipT=t}
function bar(){document.querySelectorAll('#czTools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool));$('czUndo').disabled=!strokes.length;$('czCount').textContent=plants.size===1?'1 plant':plants.size+' plants'}
function pick(t){tool=t;bar();tray();tip(TIPS[t],4)}
function tray(){const e=$('czTray');const row={plant:()=>PLANTS.filter(p=>G.kinds.includes(p.id)).map(p=>`<button data-k="${p.id}" aria-pressed="${p.id===seed}"><canvas data-plant="${p.id}"></canvas>${p.name}</button>`),ground:()=>GROUNDS.map(([v,n,f])=>`<button data-k="${v}" aria-pressed="${v===paint}"><i style="background:${f}"></i>${n}</button>`),decor:()=>THINGS.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===thing}"><canvas data-thing="${k}"></canvas>${n}</button>`)}[tool];
  e.hidden=!row;if(!row)return;e.innerHTML=row().join('')+(tool==='plant'&&G.kinds.length<PLANTS.length?`<p>${PLANTS.length-G.kinds.length} more kinds to come. Visiting gophers bring them.</p>`:'');
  e.querySelectorAll('canvas').forEach(q=>{q.width=108;q.height=108;const g=q.getContext('2d');if(q.dataset.plant)fitIn(g,108,108,54,98,.8,q.dataset.plant+',0,2,false',c=>drawPlant(c,q.dataset.plant,{t:0}));else{const k=q.dataset.thing,b=BOX[k]||[36,90,44,14],s=Math.min(100/(b[0]+b[2]),100/(b[1]+b[3]));g.translate(54+(b[0]-b[2])/2*s,104-b[3]*s);g.scale(s,s);OBJ[k](g,{v:.3,...(k==='house'?HOUSE:{})})}});
  e.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(tool==='plant')seed=k;else if(tool==='ground')paint=+k;else thing=k;e.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));hooks.sfx.pop()});e.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
function mood(){const opt=(k,L)=>L.map(([v,n])=>`<button class="${G[k]===v?'go':'plain'}" data-${k}="${v}">${n}</button>`).join('');
  hooks.sheet('Your quiet garden',`<h3>Time of day</h3><div class="row">${opt('sky',[['auto','Let it pass'],['day','Day'],['dusk','Sunset'],['night','Night']])}</div><h3>Weather</h3><div class="row">${opt('wet',[['auto','Let it change'],['clear','Clear'],['rain','Soft rain']])}</div>
  <h3>Your garden</h3><p>${plants.size} plants and ${decor.size} decorations, on a plot 64 steps wide and 64 deep. You have ${G.kinds.length} of ${PLANTS.length} kinds of seed.</p><p>Nothing here can wilt, break or run out. Plants grow faster when watered, and the ones you care for most grow into new forms.</p>
  <div class="row"><button id="czMute" class="plain">${hooks.muted()?'Turn sound on':'Turn sound off'}</button><button id="czNew" class="plain">Start a new garden</button></div>`,()=>{const B=document.getElementById('shBody');
   for(const k of['sky','wet'])B.querySelectorAll(`[data-${k}]`).forEach(b=>b.onclick=()=>{G[k]=b.dataset[k];if(k==='wet')grow(0);dirty=true;G.acts++;hooks.sfx.pop();mood()});
   $('czMute').onclick=()=>{hooks.mute();mood()};$('czNew').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear this garden';return}const gen=G.gen+1,kinds=G.kinds;firstGarden();G.gen=gen;G.kinds=kinds;strokes=[];weeds=[];guest=null;clearTiles();layout();save();bar();tray();hooks.shut();tip('A fresh garden. Your seeds came with you.')}})}
function rest(v){resting=v;restTo=null;$('cozy').classList.toggle('resting',v);if(!v){tip('Welcome back.',2)}else $('czTip').hidden=true}

// ---------- touch, mouse and keys ----------
const pts=new Map(),keys={};let moved=0,last=null,gap=0;
const where=(x,y)=>[(x-vw/2)/cam.z/T+cam.x,(y-vh/2)/cam.z/T+cam.y];
function endStroke(){if(stroke){if(stroke.size){strokes.push(stroke);if(strokes.length>60)strokes.shift()}stroke=null;bar()}}
function dab(x,y,first){const[a,b]=where(x,y),from=first||!last?[a,b]:last,n=Math.max(1,Math.ceil(Math.hypot(a-from[0],b-from[1])/.35));last=[a,b];
  for(let i=1;i<=n;i++){const u=from[0]+(a-from[0])*i/n,v=from[1]+(b-from[1])*i/n;if(tool==='water'){waterAt(u,v);continue}const X=Math.floor(u),Y=Math.floor(v);if(!map.inside(X,Y))continue;if(tool==='plant')plantAt(X,Y);else if(tool==='ground')paintAt(X,Y);else if(tool==='decor'&&(first||thing==='fence')&&!(thing==='fence'&&occ[map.at(X,Y)]))placeAt(X,Y);else if(tool==='tidy'&&first)tidyAt(X,Y)}}
function wire(){cv=$('czArt');c=cv.getContext('2d');
  cv.addEventListener('pointerdown',e=>{if(resting)return rest(false);try{cv.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1){moved=0;last=null;if(tool!=='look'&&e.button===0)pts.wait={x:e.clientX,y:e.clientY,t:performance.now()};else pts.pan=true}else{pts.wait=null;if(stroke&&moved<14){for(const[k,[g,p,d]]of stroke){map.ground[k]=g;p?plants.set(k,p):plants.delete(k);d?decor.set(k,d):decor.delete(k);dirtyTile(k)}layout();stroke=null}else endStroke();pts.pan=true;const[a,b]=[...pts.values()];gap=Math.hypot(a[0]-b[0],a[1]-b[1])}});
  cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=Math.hypot(dx,dy);
    if(pts.size>1){const[a,b]=[...pts.values()],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;pts.set(e.pointerId,[e.clientX,e.clientY]);const[p,q]=[...pts.values()],g=Math.hypot(p[0]-q[0],p[1]-q[1]);cam.x-=((p[0]+q[0])/2-mx)/cam.z/T;cam.y-=((p[1]+q[1])/2-my)/cam.z/T;if(gap>10)zoom(g/gap,(p[0]+q[0])/2,(p[1]+q[1])/2);gap=g;return}
    pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.pan){if(moved>7){cam.x-=dx/cam.z/T;cam.y-=dy/cam.z/T}return}
    if(pts.wait&&moved>5){stroke=new Map();dab(pts.wait.x,pts.wait.y,true);pts.wait=null}if(stroke)dab(e.clientX,e.clientY)});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(e.type==='pointerup'){if(pts.wait){stroke=new Map();dab(e.clientX,e.clientY,true)}else if(pts.pan&&moved<=7&&!pts.size){const[x,y]=where(e.clientX,e.clientY);hello(x,y)}}pts.wait=null;if(!pts.size){pts.pan=false;endStroke()}};for(const t of['pointerup','pointercancel'])cv.addEventListener(t,up);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0014),e.clientX,e.clientY)},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
  document.querySelectorAll('#czTools button').forEach(b=>b.onclick=()=>pick(b.dataset.tool));$('czIn').onclick=()=>zoom(1.3,vw/2,vh/2);$('czOut').onclick=()=>zoom(1/1.3,vw/2,vh/2);$('czUndo').onclick=undo;$('czMood').onclick=mood;$('czRest').onclick=()=>rest(true);$('czLeave').onclick=leave;
  const K={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'};addEventListener('keydown',e=>{if(!on)return;if(resting)return rest(false);const k=K[e.key];if(k){keys[k]=true;e.preventDefault()}else if((e.ctrlKey||e.metaKey)&&e.key==='z')undo()});addEventListener('keyup',e=>{if(K[e.key])keys[K[e.key]]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
  addEventListener('resize',()=>{if(on)size()});document.addEventListener('visibilitychange',()=>{if(!on)return;if(document.hidden)save();else{const s=(Date.now()-hidAt)/1000;if(s>3)grow(Math.min(s,259200))}hidAt=Date.now()})}
let hidAt=Date.now();
function zoom(k,x,y){const a=where(x,y);cam.z=Math.max(.22,Math.min(1.9,cam.z*k));const b=where(x,y);cam.x+=a[0]-b[0];cam.y+=a[1]-b[1];clampCam()}
function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=vw*dpr;cv.height=vh*dpr;clampCam()}
function open(h){hooks=h;if(!cv)wire();if(!ready){const s=load();if(s)unpack(s);else{firstGarden();layout();if(vw=innerWidth,innerWidth<500)cam.z=.85}ready=true}else grow(Math.min(259200,Math.max(0,(Date.now()-hidAt)/1000)));
  for(const id of h.known())if(!G.kinds.includes(id)){G.kinds.push(id);dirty=true}on=true;resting=false;$('cozy').classList.remove('resting');$('cozy').hidden=false;size();pick('look')}
function leave(){save();hidAt=Date.now();on=false;$('cozy').hidden=true;hooks.left()}
return{good,copy:()=>ready?pack():load(),get on(){return on},open,leave,tick,connect,save,test:{map,get plants(){return plants},get decor(){return decor},get G(){return G},get cam(){return cam},get weeds(){return weeds},get guest(){return guest},set guestT(v){guestT=v},set weedT(v){weedT=v},form,stage,layout,where,pack,unpack}}
})();
