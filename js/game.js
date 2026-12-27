{
const $=i=>document.getElementById(i), cv=$('world'), cx=cv.getContext('2d');
const KEY=Saves.key('fernwhistle-save'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fresh=gen=>({v:1,gen:gen||0,seen:{},bloom:{},bag:{},parts:{},petals:0,tools:{},gates:{},got:{},plots:Array(8).fill(null),hole:Array(16).fill(0),wire:Array(16).fill(0),pin:[-1,-1,-1,-1],goph:0,help:0,rest:false,track:null,cut:{},orders:[],done:0,own:{},wear:{hat:'straw',coat:'teal'},stock:{},deco:[],pal:null,tod:40,rain:{on:false,left:170},far:false,ended2:false,mode:'keen',sneaks:0,fade:0,clues:[0,0,0],vesper:0,ended3:false,told:{},noArrow:false,wireV:1,pw:{},team:[],wins:{},fights:0,coached:false,q:{},land:{},hands:{},gold:{},gcut:{},goods:{},pots:Array(CRAFT.pots).fill(null),made:0,special:null,specAt:0,x:14,y:19.4,t:Date.now(),mute:false,ended:false,planted:false});
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');

// ---------- saving: this device first, then the player's account when the page offers it ----------
const hs=Object.fromEntries(HANDS.map(h=>[h.id,{x:h.x,y:h.y,dir:0,step:0,t:0,job:null,path:[]}]));
let awayNote=0, awayWho=[], S=fresh(), playing=false, cloud=null, cloudOk=false, dirty=false;
const good=s=>s&&s.v===1&&Array.isArray(s.plots)&&s.plots.length>=BEDS.start&&s.plots.length<=BEDS.max&&typeof s.seen==='object';
const weight=s=>s.gen*1e6+found(s)*1000+blooms(s)*300+Object.keys(s.tools).length*200+Object.keys(s.got).length*50+Object.keys(s.q).length*50+(s.plots.length-BEDS.start)*50+(s.help||0)*50+(s.done||0)*20+Object.keys(s.own||{}).length*20+(s.deco||[]).length*5+Object.values(s.pw||{}).reduce((n,p)=>n+lvOf(p.xp)*2+p.f*25,0)+Object.keys(s.wins||{}).length*60+Object.keys(s.land||{}).length*150+Object.keys(s.hands||{}).length*50+((s.pots||[]).length-CRAFT.pots)*40*(s.pots?1:0)+(s.made||0)*5+(s.clues||[]).reduce((a,b)=>a+b,0)*50+(s.vesper||0)*100+(s.ended3?300:0)+Object.keys(s.gold||{}).length*40;
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return good(s)?s:null}catch{return null}};
function save(){if(Saves.locked)return;S.t=Date.now();dirty=true;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const keen=()=>S.mode!=='easy';
function adopt(s){awayNote=0;cameFrom=null;S={...fresh(),...JSON.parse(JSON.stringify(s))};if(!s.wireV)S.wire=S.wire.map(w=>w?KEEN.wireLasts:0);layBeds(S.plots.length);layLand(S.land);shutGates();for(const g of GATES)if(S.gates[g.id])openGate(g);setLook();
  const away=Math.min(Math.max(0,(Date.now()-S.t)/1000),86400*3);for(const h of HANDS)Object.assign(hs[h.id],{x:h.x,y:h.y,job:null,path:[]});growAll(away);awayWork(away);P.x=S.x;P.y=S.y;if(hit(P.x,P.y)){P.x=14;P.y=19.4}snapCam();
  $('bPlay').textContent=found(S)||S.x!==14?'Continue':'Start exploring';hud()}
async function connect(){try{
  const c=window.claude;if(!c?.use)return;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;Cozy.connect(db,id);cloud=db.doc('data/users/'+id+'/save');
  const snap=await cloud.get();if(snap.metadata?.fromCache&&!snap.exists)return;
  if(snap.exists){const s=snap.data();if(good(s)&&(weight(s)>weight(S)||(!playing&&weight(s)===weight(S)&&s.t>S.t)))adopt(s)}
  cloudOk=true;dirty=true}catch{}}
let pushing=false;
setInterval(async()=>{if(!cloudOk||!dirty||pushing)return;pushing=true;dirty=false;try{await cloud.set(JSON.parse(JSON.stringify(S)))}catch{dirty=true}pushing=false},8000);

// ---------- sound: tiny synth, no files ----------
let ac=null, songT=0, songI=0;
const SONG=[0,4,7,9,7,4,2,-1,0,2,4,7,9,12,9,-1,7,4,2,0,2,4,-1,-1,-3,0,2,4,2,0,-1,-1];
function note(f,d=.18,v=.12,type='triangle',at=0){if(!ac||S.mute)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
const N=n=>392*2**(n/12), sfx={
  pop:()=>note(N(7),.12), yes:()=>[0,4,7,12].forEach((n,i)=>note(N(n),.25,.13,'triangle',i*.09)), no:()=>{note(N(-5),.2,.1);note(N(-8),.25,.1,'triangle',.12)},
  win:()=>[0,4,7,12,16,19].forEach((n,i)=>note(N(n),.4,.13,'triangle',i*.1)), step:()=>note(110+Math.random()*30,.05,.03,'sine'), rustle:()=>[0,.06,.12].forEach(a=>note(900+Math.random()*700,.04,.03,'square',a))};
function music(){if(!ac||S.mute||document.hidden||ac.currentTime<songT)return;const n=SONG[songI++%SONG.length];if(n!==-1){note(N(n-12),.7,.035,'sine');if(songI%4===1)note(N(n-24),1.2,.03,'triangle')}songT=ac.currentTime+.36}

// ---------- camera and painting ----------
let vw=0,vh=0,dpr=1,Z=1,cam={x:0,y:0};const chunks=new Map(), CH=8;
function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);Z=Math.max(vw/(T*19),vh/(T*19),Math.min(vw,vh)/(T*8.6));cv.width=vw*dpr;cv.height=vh*dpr;chunks.clear();snapCam()}
function camTarget(){const w=vw/Z/T,h=vh/Z/T;return{x:Math.max(0,Math.min(W-w,P.x-w/2)),y:Math.max(0,Math.min(H-h,P.y-.6-h/2))}}
const P={x:14,y:19.4,dir:0,step:0,vx:0,vy:0};
function snapCam(){cam=camTarget()}
function chunk(i,j){const k=i+','+j;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
  c=document.createElement('canvas');const s=Z*dpr;c.width=c.height=Math.ceil(CH*T*s);const g=c.getContext('2d');g.setTransform(c.width/(CH*T),0,0,c.height/(CH*T),-i*CH*T*c.width/(CH*T),-j*CH*T*c.height/(CH*T));paintGround(g,i*CH,j*CH,CH);
  chunks.set(k,c);if(chunks.size>24){const f=chunks.keys().next().value;chunks.get(f).width=0;chunks.delete(f)}return c}
// objects are drawn once into small pictures, then stamped
const sprites=new Map(); let sprZ=0;
const BOX={house:[104,176,114,20],fountain:[60,86,66,20],anchor:[60,112,66,20],boat:[74,100,78,16],lighthouse:[60,268,80,16],palm:[40,96,48,14],arch:[40,100,42,12]};
function stamp(kind,o,sx=0){const z=Z*dpr;if(sprZ!==z){sprites.clear();sprZ=z}
  const q=Math.floor((o.v||0)*12),key=kind+(o.sign||o.area||'')+q;let s=sprites.get(key);const [l,u,r,d]=BOX[kind]||[36,90,44,14];
  if(!s){s=document.createElement('canvas');s.width=Math.ceil((l+r)*z);s.height=Math.ceil((u+d)*z);const g=s.getContext('2d');g.setTransform(z,0,0,z,l*z,u*z);OBJ[kind](g,{...o,v:(q+.5)/12});sprites.set(key,s)}
  if(sx){cx.save();cx.transform(1,0,sx,1,0,0)}cx.drawImage(s,-l,-u,s.width/z,s.height/z);if(sx)cx.restore()}

// Greywater Isle is grey until the end of chapter 3, so everything painted has to be painted again,
// and the florist's window boxes are grey until all three plants have their colour back.
function setLook(){World.bright=S.ended3;World.sad=S.ended2&&!S.clues.every(Boolean);chunks.clear();sprites.clear();Paint.clear()}

// grass on the island, and round a plant that has lost its colour, is grey
const lawn=a=>a==='pale'&&World.bright?'bright':a, greyed=o=>o.area==='pale'||(S.ended2&&!S.ended3&&FADED.some((q,i)=>!S.clues[i]&&Math.hypot(q.x-o.x,q.y-o.y)<4.5));

// ---------- hidden plants ----------
let rustles=[], spawnT=0;
const patchTiles={};World.objs.filter(o=>o.kind==='tuft').forEach(o=>(patchTiles[o.area]??=[]).push(o));
const canShow=p=>!p.when||(p.when==='rain'?S.rain.on:p.when==='night'?phase()==='Night':['Dusk','Night'].includes(phase()));
function spawn(){rustles=rustles.filter(r=>canShow(PLANT[r.id]));for(const a in patchTiles){const have=rustles.filter(r=>r.area===a);if(have.length>=AREAS[a].max)continue;
  const free=patchTiles[a].filter(o=>Math.hypot(o.x-P.x,o.y-P.y)>3&&!rustles.some(r=>Math.hypot(r.x-o.x,r.y-o.y)<2));if(!free.length)continue;
  const o=free[Math.floor(Math.random()*free.length)],pool=PLANTS.filter(p=>p.area===a&&canShow(p)),w=pool.map(p=>[0,5,3,1.4][p.rare]*(S.seen[p.id]?1:2.2)*(S.track===p.id?4:1)*(p.when?1.8:1)*(p.rare>1&&pal('luck')?2:1));let r=Math.random()*w.reduce((x,y)=>x+y),i=0;while((r-=w[i])>0)i++;
  rustles.push({x:o.x,y:o.y,tx:o.tx,ty:o.ty,area:a,id:pool[i].id,bold:found(S)>=3&&!!S.seen[pool[i].id]&&S.track!==pool[i].id&&Math.random()<BATTLE.bold,born:clock})}}

// ---------- garden ----------
// Every garden you own: the one at home, then bought land. Beds have one number across all of them,
// 0 to 15 at home and from each plot's base in LAND.
const gardens=()=>[{base:0,P:S.plots,pos:World.plots,hole:S.hole,where:'your garden'},...LAND.filter(l=>S.land[l.id]).map(l=>({base:l.base,P:S.land[l.id],pos:l.beds,hole:[],where:l.glass?'the greenhouse':l.name,land:l}))];
const landOf=i=>i<100?null:LAND.find(l=>i>=l.base&&i<l.base+100), getP=i=>i<100?S.plots[i]:S.land[landOf(i).id][i-landOf(i).base], setP=(i,v)=>{if(i<100)S.plots[i]=v;else S.land[landOf(i).id][i-landOf(i).base]=v}, posOf=i=>i<100?World.plots[i]:landOf(i).beds[i-landOf(i).base];
const eachBed=f=>{for(const g of gardens())g.P.forEach((p,k)=>f(p,g.base+k,g.pos[k],g))};
const homeOf=i=>gardens().find(g=>i>=g.base&&i<g.base+100);
const sprouted=(id)=>({id,g:0,w:WATER_FOR});
function growAll(dt){for(const G_ of gardens())for(const p of G_.P){if(!p)continue;if(S.tools.sprinkler||G_.land?.glass||(playing&&S.rain.on))p.w=WATER_FOR;const wet=Math.min(dt,p.w);p.w=Math.max(0,p.w-dt);const was=p.g;p.g=Math.min(GROW*2,p.g+(wet+(dt-wet)*.5)*(p.f?HELPER.compost:1)*growRate(p,G_.land));
    if(p.g>=GROW*2&&was<GROW*2){const n=PLANT[p.id].name;
      if(!S.bloom[p.id]){S.bloom[p.id]=1;if(playing)toast(n+' is in bloom for the first time!');sfx.yes()}
      if(Math.random()<GOLD.chance*(pal('luck')?2:1)){p.gold=1;if(playing){toast(`A golden ${n} has opened in ${G_.where}! Go and pick it yourself.`);sfx.win()}}}}
  for(const h of PLANTS)if(h.from&&!(S.bag[h.id]>0)){const all=gardens();if(all.some(g=>g.P.some(p=>p&&p.id===h.id)))continue;let pair=false;S.mix??={};
    for(const g of all){const hole=g.P.findIndex((p,k)=>!p&&!g.hole[k]);if(hole<0)continue;
      if(!g.P.some((p,k)=>p&&p.id===h.from[0]&&stageOf(p)===2&&beside(g.base+k).some(j=>{const q=getP(j);return q&&q.id===h.from[1]&&stageOf(q)===2})))continue;
      pair=true;S.mix[h.id]=(S.mix[h.id]||0)+dt;if(S.mix[h.id]>12){S.mix[h.id]=0;g.P[hole]=sprouted(h.id);S.seen[h.id]=(S.seen[h.id]||0)+1;if(playing){toast('A brand new sprout! '+h.name+' has popped up in '+g.where+'.');sfx.win()}save();hud()}break}
    if(!pair)S.mix[h.id]=0}
  brew(dt)}
const growRate=(p,land)=>land?.glass?1:(keen()?KEEN.grow:EASY_GROW)[PLANT[p.id].rare];
const beside=i=>{const a=posOf(i),g=homeOf(i);return g.pos.slice(0,g.P.length).flatMap((b,k)=>Math.abs(b.x-a.x)+Math.abs(b.y-a.y)===1?[g.base+k]:[])};
const bloomPay=p=>Math.round(PAY.rare[PLANT[p.id].rare]*PAY.form[formOf(p.id)])*(p.gold?GOLD.pay:1);
const stageOf=p=>Math.min(2,Math.floor(p.g/GROW));

// ---------- gophers ----------
// One at a time: it tunnels to a planted bed, then digs. Unless something guards the bed or you shoo it, the plant
// is thrown back into your bag and the bed is left with a hole to fill in.
let G=null, gNext=GOPHER.first, raid=0;
// each pinwheel stands where four beds meet
const PINS=[{x:10,name:'second from the house'},{x:12,name:'closest to the house'},{x:8,name:'third from the house'},{x:6,name:'farthest from the house'}];
const half=i=>PINS.findIndex(p=>World.plots[i].x===p.x||World.plots[i].x===p.x-1), bedAt=i=>[World.plots[i].x+.5,World.plots[i].y+.8];
const guardOf=i=>S.wire[i]?'wire':[i,...beside(i)].some(j=>S.plots[j]&&PLANT[S.plots[j].id].guard&&S.plots[j].g>=GROW)?'plant':S.pin[half(i)]>0?'pin':null;
function gopherCome(more,gang=1){const L=S.plots.map((p,i)=>p?i:-1).filter(i=>i>=0);if(!L.length)return;const i=L[Math.floor(Math.random()*L.length)],[x,y]=bedAt(i);
  G={i,x:Math.max(2.2,x-6),y:y+1.6,state:'travel',t:0,up:0,mood:'dig'};S.goph++;sfx.rustle();if(!more)toast(gang>1?`A gang of ${gang} gophers is heading for your garden!`:S.goph===1?'Something is tunnelling to your garden! Shoo it before it digs up a plant.':'A gopher is heading for your garden!');hud()}
function gopherRun(){G.state='run';G.t=0;G.mood='scared';note(1300,.12,.08,'square');note(1700,.15,.07,'square',.09)}
function shoo(){if(!G||G.state==='run')return;S.petals+=GOPHER.reward;gopherRun();puff(G.x,G.y-.3,'#96604a');toast(`Shoo! It dropped ${GOPHER.reward} petals.`+(S.goph===1?' Your workbench has ideas for keeping gophers out.':''));save();hud()}
// Far from home, buttons at the top offer a quick run to the bed (and back again after), or to send the gardener.
let cameFrom=null;
const wrenComes=()=>!!G&&G.state!=='run'&&S.help>0&&(!!G.asked||S.help>2&&!S.rest), guarded=()=>G.state==='travel'&&!!guardOf(G.i);
const farOff=()=>!!G&&G.state!=='run'&&!guarded()&&Math.hypot(G.x-P.x,G.y-P.y)>7;
function jump(x,y,dir){setRake(false);stop();P.x=x;P.y=y;P.dir=dir;trail.length=0;snapCam();sfx.step();save();hud()}
function runHome(){if(!farOff())return;const[x,y]=bedAt(G.i),at=[[0,1],[0,-1.4],[1.1,.8],[-1.1,.8],[1.1,0],[-1.1,0]].map(([a,b])=>[x+a,y+b]).find(q=>!hit(...q))||[14,19.4];cameFrom??={x:P.x,y:P.y,area:areaAt(P.x,P.y),t:30};jump(...at,at[1]>y?3:0)}
function runBack(){if(!cameFrom)return;const b=cameFrom;cameFrom=null;jump(b.x,b.y,0)}
function sendWren(){if(!farOff())return;if(!S.help)return talkWren();G.asked=true;wr.job=null;sfx.yes();toast(`${HELPER.name} is on the way. ${HELPER.name} keeps any petals the gopher drops.`);hud()}
function gopherBar(dt){const far=!busy()&&farOff();if(cameFrom&&!G&&!raid&&!busy()&&((cameFrom.t-=dt)<0||Math.hypot(cameFrom.x-P.x,cameFrom.y-P.y)<4))cameFrom=null;
  const back=!busy()&&!!cameFrom&&!G&&!raid,send=far&&!wrenComes();$('gRun').hidden=!far;$('gSend').hidden=!send;$('gBack').hidden=!back;
  if(send)$('gSend').textContent=(S.help?'Send ':'Hire ')+HELPER.name}
function gophers(dt){
  if(!G){if(S.plots.filter(Boolean).length<2||!blooms(S))return;if(raid>0)gNext=Math.min(gNext,2.5);gNext-=dt;if(gNext<=0){const[a,b]=keen()?KEEN.gopherEvery:GOPHER.every;gNext=(a+Math.random()*(b-a))*(S.tools.scarecrow?2:1);const more=raid>0;if(more)raid--;else raid=keen()&&S.goph?Math.min(KEEN.gangMax-1,Math.floor(S.plots.filter(Boolean).length/KEEN.gang)):0;gopherCome(more,raid+1)}return}
  G.t+=dt;const p=S.plots[G.i],[bx,by]=bedAt(G.i);
  if(G.state==='run'){G.up=Math.max(0,G.t<.7?Math.min(1,G.up+dt*6):G.up-dt*4);if(G.t>1.1){G=null;hud()}return}
  if(!p){gopherRun();return}
  if(G.state==='travel'){const d=Math.hypot(bx-G.x,by-G.y),v=1.25*dt;if(Math.random()<dt*9)bits.push({x:G.x,y:G.y,vx:(Math.random()-.5)*2,vy:-2,t:.8,f:'#96604a'});
    if(d>v){G.x+=(bx-G.x)/d*v;G.y+=(by-G.y)/d*v;return}
    G.x=bx;G.y=by;G.t=0;G.state='dig';const g=guardOf(G.i),n=PLANT[p.id].name;
    if(g){G.up=1;gopherRun();if(g==='pin'){const h=half(G.i);S.pin[h]--;toast('The pinwheel scared a gopher away.'+(S.pin[h]?'':' It is worn out now. Mend it at the workbench.'))}else toast(g==='wire'?(keen()&&--S.wire[G.i]===0?`Gophers have chewed right through the wire under ${n}.`:`A gopher bonked its head on the wire under ${n}.`):'Chompsy snapped at a gopher and sent it packing!');save()}
    return}
  G.up=Math.min(1,G.up+dt*4);if(Math.random()<dt*7){bits.push({x:G.x+(Math.random()-.5)*.6,y:G.y-.2,vx:(Math.random()-.5)*4,vy:-3-Math.random()*2,t:1,f:'#83523f'});if(Math.hypot(P.x-G.x,P.y-G.y)<7)note(90+Math.random()*40,.06,.05,'sine')}
  if(G.t>GOPHER.dig){S.plots[G.i]=null;S.hole[G.i]=p.id;S.bag[p.id]=(S.bag[p.id]||0)+1;sfx.no();toast(`A gopher dug up ${PLANT[p.id].name}! It is safe in your bag, but the bed needs filling in.`);G.up=0;G=null;save();hud()}}

// ---------- the hired gardener ----------
// Walks a fixed track round the beds, measured from the top of the front path: down, west below the beds,
// up the west side, then east above them.
const wr={d:0,step:0,dir:0,job:null,t:0};
const track=()=>{const w=Math.min(...S.plots.map((_,i)=>World.plots[i].x))-.55;return[[13.4,18.6],[13.4,20.4],[w,20.4],[w,17.75],[11.6,17.75]]};
function onTrack(d){const t=track();for(let i=1;i<t.length;i++){const[a,b]=[t[i-1],t[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i===t.length-1){const u=Math.min(1,d/l);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}d-=l}}
function stopFor(i){const t=track(),b=World.plots[i],w=t[2][0];if(b.y===19)return 1.8+13.4-(b.x+.5);if(b.x===12)return 0;return 1.8+(13.4-w)+2.65+(b.x+.5-w)}
const wrenAt=()=>S.help?onTrack(wr.d):[HELPER.x,HELPER.y];
// leave a pair alone while it could still make a plant you have never seen
const newPair=i=>PLANTS.find(h=>h.from&&!S.seen[h.id]&&h.from.includes(getP(i).id)&&beside(i).some(j=>getP(j)&&getP(j).id!==getP(i).id&&h.from.includes(getP(j).id)));
const promising=i=>!!newPair(i), leaveIt=i=>!!getP(i).keep||!!getP(i).gold||promising(i);
let toldPair={};function tellPair(i){const h=newPair(i);if(!h||toldPair[h.id]||(g=>g.P.some((p,j)=>!p&&!g.hole[j]))(homeOf(i)))return;if(!h.from.every(f=>homeOf(i).P.some(p=>p&&p.id===f&&stageOf(p)===2)))return;toldPair[h.id]=1;toast(`${i<100?HELPER.name:handFor(i).name} is leaving ${PLANT[h.from[0]].name} and ${PLANT[h.from[1]].name} in bloom. Clear a bed, and something new may sprout there.`)}
function jobFor(i){const p=getP(i);if(i<100&&S.hole[i])return 'fill';if(!p)return null;if(stageOf(p)===2){if(!leaveIt(i))return 'pick';if(playing&&!sheetOpen&&!M&&!B)tellPair(i);return null}return p.w<=0?'water':null}
function nextJob(){if(wrenComes()&&G.state==='dig')return{i:G.i,k:'shoo'};if(S.rest)return null;let b=null,bd=1e9;S.plots.forEach((_,i)=>{const k=jobFor(i);if(!k)return;const d=Math.abs(stopFor(i)-wr.d)-(k==='fill'?8:0);if(d<bd){bd=d;b={i,k}}});return b}
const wage=p=>bloomPay(p)-1;
function pickFor(i,compost){const p=getP(i);S.petals+=wage(p);S.cut[p.id]=(S.cut[p.id]||0)+1;S.bloom[p.id]=1;p.g=0;p.f=compost?1:0}
function doJob({i,k}){const p=S.plots[i],b=World.plots[i],fx=c=>{if(!M)puff(b.x+.5,b.y+.4,c)};
  if(k==='shoo'){if(G&&G.i===i&&G.state==='dig'){if(!G.asked)S.petals+=GOPHER.reward;gopherRun();toast(`${HELPER.name} shooed a gopher away.`)}}
  else if(jobFor(i)!==k)return;
  else if(k==='fill'){const id=S.hole[i];S.hole[i]=0;fx('#96604a');if(S.help>2&&PLANT[id]&&S.bag[id]>0){S.bag[id]--;S.plots[i]={id,g:0,w:WATER_FOR}}}
  else if(k==='pick'){pickFor(i,S.help>1);S.wrenPicked=(S.wrenPicked||0)+1;fx(PLANT[p.id].a)}
  else{p.w=WATER_FOR;fx('#7fd3e2')}
  save();hud()}
function stroll(gap,v){const a=onTrack(wr.d);wr.d+=Math.sign(gap)*Math.min(v,Math.abs(gap));const b=onTrack(wr.d),x=b[0]-a[0],y=b[1]-a[1];wr.dir=Math.abs(x)>Math.abs(y)?(x<0?1:2):(y<0?3:0);wr.step+=v*4.5}
let sendT=0;function deliveries(dt){if(S.help<3||sheetOpen||(sendT+=dt)<HELPER.deliver)return;sendT=0;fillOrders();const i=S.orders.findIndex(ready);if(i<0)return;const o=S.orders[i];deliver(i,`${HELPER.name} took ${o.n} ${PLANT[o.id].name} to ${o.who===HELPER.name?'a friend':o.who}. ${o.pay} petals.`)}
function helper(dt){if(!S.help||S.rest&&!wrenComes()){wr.step=0;return}
  if(!S.rest)deliveries(dt);
  if(!wr.job||(wr.job.k!=='shoo'&&wrenComes()&&G.state==='dig')){wr.job=nextJob();wr.t=0}
  if(!wr.job){ // nothing to do: wander along the beds and look at them
    if(wr.to===undefined||(wr.idle-=dt)<0){wr.to=stopFor(Math.floor(Math.random()*S.plots.length));wr.idle=6+Math.random()*4}
    const gap=wr.to-wr.d;if(Math.abs(gap)>.05)stroll(gap,1.1*dt);else{wr.step=0;wr.dir=onTrack(wr.d)[1]>19?3:0}return}
  if(wr.job.k!=='shoo'&&jobFor(wr.job.i)!==wr.job.k){wr.job=null;return}
  const to=stopFor(wr.job.i),gap=to-wr.d,fast=S.help>1?HELPER.quick:1,v=HELPER.walk*(wr.job.k==='shoo'?2.2:fast)*dt;
  if(Math.abs(gap)>v){stroll(gap,v);return}
  wr.d=to;wr.step=0;const pl=World.plots[wr.job.i],me=onTrack(wr.d);wr.dir=me[0]>pl.x+1?1:me[1]>pl.y+1?3:0;
  if((wr.t+=dt)>(wr.job.k==='shoo'?.2:HELPER.work/fast)){doJob(wr.job);wr.job=null;wr.t=0}}
function awayWork(sec){const wren=S.help&&!S.rest;
  if(wren)S.hole.forEach((id,i)=>{if(id&&i<S.plots.length){S.hole[i]=0;if(S.help>2&&PLANT[id]&&S.bag[id]>0&&!S.plots[i]){S.bag[id]--;S.plots[i]=sprouted(id)}}});
  const r=Math.min(HELPER.awayRounds,Math.floor(sec/3600));if(!r)return;let n=0;
  eachBed((p,i)=>{if(!p||leaveIt(i))return;const who=i<100?(wren?HELPER.name:null):S.hands[handFor(i).id]===1?handFor(i).name:null;if(!who)return;
    n+=wage(p)*r;S.cut[p.id]=(S.cut[p.id]||0)+r;if(!awayWho.includes(who))awayWho.push(who)});
  if(!n)return;S.petals+=n;awayNote+=n;S.t=Date.now();if(playing)tellAway()}
function tellAway(){if(awayNote)toast(`While you were away, ${awayWho.length>1?awayWho.slice(0,-1).join(', ')+' and '+awayWho.at(-1):awayWho[0]} picked ${awayNote} petals.`);awayNote=0;awayWho=[]}

// ---------- the people who look after bought land ----------
const handFor=i=>HANDS.find(h=>h.lands.includes(landOf(i).id));
// shortest way over open ground, tile by tile
function route(x,y,tx,ty){const from=World.at(Math.floor(x),Math.floor(y)),to=World.at(tx,ty);if(from===to)return[];const prev=new Map([[from,-1]]),Q=[from];
  for(let i=0;i<Q.length;i++){const k=Q[i];if(k===to){const L=[];for(let c=k;c!==from;c=prev.get(c))L.push([c%W+.5,Math.floor(c/W)+.6]);return L.reverse()}
    for(const d of[1,-1,W,-W]){const n=k+d;if(n<0||n>=W*H||World.solid[n]||prev.has(n))continue;prev.set(n,k);Q.push(n)}}return null}
const standBy=b=>[b.x,b.y===LAND_ROWS[0]||b.y===LAND_ROWS[2]?b.y-1:b.y+1];
function handJob(h,o){let best=null,bd=1e9;for(const g of gardens())if(g.land&&h.lands.includes(g.land.id))g.P.forEach((p,k)=>{const i=g.base+k,j=jobFor(i);if(!j)return;const[x,y]=standBy(g.pos[k]),d=Math.abs(x+.5-o.x)+Math.abs(y+.6-o.y);if(d<bd){bd=d;best={i,k:j}}});return best}
function handsWork(dt){for(const h of HANDS){const o=hs[h.id];if(S.hands[h.id]!==1){o.step=0;continue}
  if(!o.job){o.step=0;if((o.wait=(o.wait||0)-dt)>0)continue;o.wait=.4;o.job=handJob(h,o);o.t=0;if(!o.job)continue;const[x,y]=standBy(posOf(o.job.i)),L=route(o.x,o.y,x,y);if(L)o.path=L;else{o.path=[];o.x=x+.5;o.y=y+.6}}
  let v=HAND.walk*dt;while(o.path.length&&v>0){const[x,y]=o.path[0],dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);if(d>.01)o.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);if(d<=v){o.x=x;o.y=y;v-=d;o.path.shift()}else{o.x+=dx/d*v;o.y+=dy/d*v;v=0}o.step+=dt*9}
  if(o.path.length)continue;o.step=0;const b=posOf(o.job.i);o.dir=b.y+1>o.y?0:3;if((o.t+=dt)<HAND.work)continue;
  const{i,k}=o.job;if(jobFor(i)===k){const p=getP(i);if(k==='pick')pickFor(i);else p.w=WATER_FOR;if(!M&&Math.hypot(b.x-P.x,b.y-P.y)<14)puff(b.x+.5,b.y+.4,k==='pick'?PLANT[p.id].a:'#7fd3e2');S.petals=Math.round(S.petals);dirtyBeds=true}
  o.job=null;o.t=0;o.wait=0}}
let dirtyBeds=false;
function talkHand(h){const on=S.hands[h.id],mine=h.lands.some(l=>S.land[l]);sheet(h.name,`<p>${on?(on===2?'Taking a break.':'All in hand here. Golden blooms and beds you marked are left for you.'):`I can look after ${h.place}: picking, watering, all of it. You pay once, and I keep one petal from each bloom.`}</p>${on?`<button id="rest" class="plain">${on===2?`Ask ${h.name} to start again`:`Ask ${h.name} to take a break`}</button>`:`<div class="tool"><ul><li class="${S.petals>=h.petals?'ok':''}">Petals ${Math.min(S.petals,h.petals)}/${h.petals}</li></ul>${mine?'':'<p>You will need some land first.</p>'}<button id="hire" class="go" ${mine&&S.petals>=h.petals?'':'disabled'}>Hire ${h.name}</button></div>`}`,()=>{
  if($('hire'))$('hire').onclick=()=>{if(S.hands[h.id]||S.petals<h.petals)return;S.petals-=h.petals;S.hands[h.id]=1;sfx.win();save();hud();shut();toast(`${h.name} is getting to work.`)};
  if($('rest'))$('rest').onclick=()=>{S.hands[h.id]=on===2?1:2;hs[h.id].job=null;hs[h.id].path=[];save();shut();toast(on===2?`${h.name} is back at work.`:`${h.name} is taking a break.`)}})}
function openLand(l){S.landSeen=1;const who=HANDS.find(h=>h.lands.includes(l.id));sheet(l.name,`<div class="tool"><h3>For sale</h3><p>${l.about}</p><ul><li>${l.beds.length} beds</li><li class="${S.petals>=l.petals?'ok':''}">Petals ${Math.min(S.petals,l.petals)}/${l.petals}</li></ul><button id="buy" class="go" ${S.petals>=l.petals?'':'disabled'}>Buy ${l.glass?'the greenhouse':l.name}</button></div><p>${who.name}, close by, can be hired to work it.</p>`,()=>$('buy').onclick=()=>{if(S.land[l.id]||S.petals<l.petals)return;S.petals-=l.petals;S.land[l.id]=Array(l.beds.length).fill(null);layLand(S.land);chunks.clear();for(const b of l.beds)puff(b.x+.5,b.y+.4,'#96604a');sfx.win();save();hud();shut();toast(`${l.glass?'The greenhouse':l.name} is yours! ${l.beds.length} beds, ready to plant.`)})}

// ---------- the kitchen: flowers into things to sell ----------
const recipe=id=>RECIPES.find(r=>r.id===id), day=()=>Math.floor(S.tod/DAY.long), fav=()=>RECIPES[(day()*5+2)%RECIPES.length], priceOf=r=>Math.round(r.petals*(fav()===r?CRAFT.favourite:1));
let batch=1;
// which flowers a recipe would use: the most plentiful first, rare ones only when it asks for them
function using(r,n){const c={...S.cut},out={},gold={},score=id=>(c[id]||0)-(PLANT[id].rare===3?1e6:0),take=(id,k)=>{c[id]-=k;out[id]=(out[id]||0)+k};
  for(const q of[...r.need].sort((a,b)=>(a.k==='any')-(b.k==='any'))){
    if(q.k==='gold'){const id=Object.keys(S.gcut).find(k=>S.gcut[k]>0);let left=q.n*n;for(const k in S.gcut){const u=Math.min(left,S.gcut[k]);if(u>0){gold[k]=u;left-=u}}if(left)return null;continue}
    const fits=PLANTS.filter(p=>q.k==='any'||(q.k==='rare'?p.rare===3:KIN[p.id][0]===q.k)).map(p=>p.id);
    if(q.kinds){const L=fits.filter(id=>!out[id]&&c[id]>=n).sort((a,b)=>score(b)-score(a)).slice(0,q.kinds);if(L.length<q.kinds)return null;L.forEach(id=>take(id,n))}
    else for(let i=q.n*n;i>0;i--){const id=fits.filter(id=>c[id]>0).sort((a,b)=>score(b)-score(a))[0];if(!id)return null;take(id,1)}}
  return{out,gold}}
const needText=r=>r.need.map(q=>q.k==='gold'?'1 golden bloom':q.kinds?(q.k==='rare'?`${q.kinds} kinds of rare flower`:`${r.need.length>1?q.kinds+' other kinds':'3 kinds of flower'}`):q.k==='rare'?`${q.n} rare flower${q.n>1?'s':''}`:`${q.n} ${TYPES[q.k].name.toLowerCase()} flowers`).join(', ');
function start(r,n){const k=S.pots.findIndex(p=>!p),u=using(r,n);if(k<0||!u)return;for(const id in u.out)S.cut[id]-=u.out[id];for(const id in u.gold)S.gcut[id]-=u.gold[id];const t=r.secs*(n>1?CRAFT.batchTime:1);S.pots[k]={r:r.id,n,t,of:t};sfx.pop();save();hud()}
function brew(dt){S.pots.forEach((p,k)=>{if(!p||(p.t-=dt)>0)return;S.pots[k]=null;S.goods[p.r]=(S.goods[p.r]||0)+p.n;S.made=(S.made||0)+p.n;if(playing&&!B&&!M){toast(`${recipe(p.r).name}${p.n>1?' ×'+p.n:''} ready. Sell ${p.n>1?'them':'it'} at a shop or the kitchen.`);sfx.yes()}if($('potList'))openKitchen()});
  if($('potList'))potTimes()}
const clockText=t=>t>=60?`${Math.floor(t/60)} min ${Math.ceil(t%60)} s`:`${Math.ceil(t)} s`;
function potTimes(){S.pots.forEach((p,k)=>{const e=$('pot'+k);if(p&&e){e.textContent=clockText(Math.max(0,p.t));e.previousElementSibling.firstChild.style.width=100*(1-p.t/p.of)+'%'}})}
const good_=id=>`<canvas data-o="${id}"></canvas>`;
function sellBlock(){const G1=RECIPES.filter(r=>S.goods[r.id]>0),G2=PLANTS.filter(p=>S.gcut[p.id]>0);return `<h3>Sell</h3><p>Today's favourite is <b>${fav().name.toLowerCase()}</b>, which pays half as much again.</p>${G1.length||G2.length?`<div class="grid">${G1.map(r=>`<button class="card" data-sell="${r.id}">${good_(r.id)}${r.name} ×${S.goods[r.id]}<small>Sell all, ${priceOf(r)*S.goods[r.id]} petals</small></button>`).join('')}${G2.map(p=>`<button class="card" data-sellgold="${p.id}">${pic(p.id,0,'data-g="1"')}Golden ${p.name} ×${S.gcut[p.id]}<small>Sell one, ${GOLD.sell*p.rare} petals</small></button>`).join('')}</div>`:'<p>Nothing to sell yet.</p>'}`}
function sellWire(again){const q=(a,f)=>$('shBody').querySelectorAll('button['+a+']').forEach(b=>b.onclick=()=>{f(b.dataset);save();hud();again()});
  q('data-sell',d=>{const r=recipe(d.sell),n=S.goods[r.id]||0;if(!n)return;S.goods[r.id]=0;S.petals+=n*priceOf(r);sfx.win();toast(`Sold for ${n*priceOf(r)} petals.`)});
  q('data-sellgold',d=>{const p=PLANT[d.sellgold];if(!(S.gcut[p.id]>0))return;S.gcut[p.id]--;S.petals+=GOLD.sell*p.rare;sfx.win();toast(`Sold for ${GOLD.sell*p.rare} petals.`)})}
function openKitchen(){S.cookSeen=1;const again=!$('sheet').hidden&&$('shTitle').textContent==='Kitchen',y=$('shBody').scrollTop,free=S.pots.some(p=>!p),more=CRAFT.more[S.pots.length-CRAFT.pots];
  sheet('Kitchen',`<div id="potList" class="pots">${S.pots.map((p,k)=>p?`<div class="pot">${good_(p.r)}<b>${recipe(p.r).name}${p.n>1?' ×'+p.n:''}</b><i><u></u></i><span id="pot${k}"></span></div>`:'<div class="pot free"><b>Free pot</b></div>').join('')}${more?`<button id="morePot" class="pot" ${S.petals>=more?'':'disabled'}>Add a pot<small>${more} petals</small></button>`:''}</div>
  ${RECIPES.some(r=>S.goods[r.id]>0)||Object.values(S.gcut).some(Boolean)?sellBlock()+'<h3>Make</h3>':''}<div class="row pickN"><button class="${batch===1?'go':'plain'}" data-n="1" aria-pressed="${batch===1}">Make 1</button><button class="${batch>1?'go':'plain'}" data-n="${CRAFT.batch}" aria-pressed="${batch>1}">Make ${CRAFT.batch}</button><button id="kHelp" class="plain q" aria-label="How the kitchen works">?</button></div>
  ${RECIPES.map(r=>{const u=using(r,batch);return `<div class="tool ${u&&free?'have':''}"><div class="order">${good_(r.id)}<div><h3>${r.name}</h3><p>${batch>1?batch+' times: ':''}${needText(r)}</p></div></div><ul><li>Sells for ${priceOf(r)*batch}${fav()===r?', today\'s favourite':''}</li><li>${clockText(r.secs*(batch>1?CRAFT.batchTime:1))}</li>${u?`<li class="ok">Uses ${[...Object.entries(u.gold).map(([k,n])=>`${n} golden ${PLANT[k].name}`),...Object.entries(u.out).map(([k,n])=>`${n} ${PLANT[k].name}`)].join(', ')}</li>`:'<li>Not enough flowers yet</li>'}</ul><button class="go" data-make="${r.id}" ${u&&free?'':'disabled'}>${u&&!free?'All pots are busy':'Make'}</button></div>`}).join('')}`,()=>{
   potTimes();sellWire(openKitchen);$('kHelp').onclick=()=>sheet('How the kitchen works',`<p>Each flower you or your helpers pick is kept. Here you turn them into things that sell for much more.</p><p>Every plant has a type, the same one it has in battles. A recipe uses your most plentiful flowers of that type, and only touches rare ones when it says so.</p><p>${CRAFT.batch} at once takes ${CRAFT.batchTime} times as long as one. Pots keep going while you are away.</p>${Object.keys(TYPES).map(t=>`<p><b>${TYPES[t].name}:</b> ${PLANTS.filter(p=>S.seen[p.id]&&KIN[p.id][0]===t).map(p=>p.name).join(', ')||'none met yet'}.</p>`).join('')}<button id="back" class="go">Back to the kitchen</button>`,()=>$('back').onclick=openKitchen);
   $('shBody').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{batch=+b.dataset.n;openKitchen()});$('shBody').querySelectorAll('[data-make]').forEach(b=>b.onclick=()=>{start(recipe(b.dataset.make),batch);openKitchen()});
   if($('morePot'))$('morePot').onclick=()=>{if(S.petals<more)return;S.petals-=more;S.pots.push(null);sfx.win();save();hud();openKitchen()};if(again)$('shBody').scrollTop=y})}

function talkWren(){const n=S.help,next=HELPER.steps[n];
  sheet(n?`${HELPER.name}, your gardener`:HELPER.name,`<p>${n===0?'Hello! I am looking for garden work. I can start today, and you only pay once.':next?'The garden is coming along nicely. I could take on more, if you like.':'I have the whole garden in hand. Go and explore.'}</p>${n?`<p>${S.rest?'Taking a break.':wr.job&&S.plots[wr.job.i]?'Busy with '+PLANT[S.plots[wr.job.i].id].name+'.':'Waiting for the next bloom.'} Blooms picked for you so far: ${S.wrenPicked||0}.</p>`:''}`
  +HELPER.steps.map((s,i)=>`<div class="tool ${i<n?'have':''}"><h3>${s.name}</h3><p>${s.job}</p>${i===n?`<ul><li class="${S.petals>=s.petals?'ok':''}">Petals ${Math.min(S.petals,s.petals)}/${s.petals}</li></ul><button class="go" id="hire" ${S.petals>=s.petals?'':'disabled'}>${n?'Add this job':'Hire '+HELPER.name}</button>`:i<n?'':'<p>Available after the job above.</p>'}</div>`).join('')
  +(n?`<p>${HELPER.name} also picks one round of petals for every hour you are away, up to ${HELPER.awayRounds}. Pairs that could make a new plant are left alone, and so are beds you have marked to leave in bloom.</p>`:'')
  +(n?`<button id="rest" class="plain">${S.rest?'Ask '+HELPER.name+' to start work again':'Ask '+HELPER.name+' to take a break'}</button>`:''),()=>{
   const h=$('hire');if(h)h.onclick=()=>{if(S.help!==n||S.petals<next.petals)return;S.petals-=next.petals;S.help++;S.rest=false;if(!n)Object.assign(wr,{d:0,job:null});sfx.win();save();hud();shut();toast(n?`${HELPER.name} has learned a new job.`:`${HELPER.name} is off to your garden!`)};
   const r=$('rest');if(r)r.onclick=()=>{S.rest=!S.rest;wr.job=null;save();shut();toast(S.rest?`${HELPER.name} is taking a break.`:`${HELPER.name} is back at work.`)}})}

// ---------- things you can act on ----------
function actions(){const L=[];
  if(G&&G.state!=='run')L.push({x:G.x,y:G.y-.3,r:1.7,first:1,label:'Shoo',go:shoo});
  for(const f of folks())L.push({x:f.x,y:f.y,r:1.5,label:'Talk',go:()=>talk(f)});
  if(fading())FADED.forEach((q,i)=>{if(!S.clues[i])L.push({x:q.x,y:q.y,r:1.6,label:'Sneak up',go:()=>meet({id:q.id,fade:i})})});
  {const[x,y]=wrenAt();L.push({x,y,r:1.4,last:1,label:'Talk',go:talkWren})}
  L.push({x:16.5,y:18.9,r:1.5,label:'Build',go:openBench});
  for(const h of HANDS){const o=hs[h.id];L.push({x:o.x,y:o.y,r:1.3,last:1,label:'Talk',go:()=>talkHand(h)})}
  for(const l of LAND)if(!S.land[l.id])L.push({x:l.gate[1],y:FENCE_Y+.2,r:1.7,label:'Look',go:()=>openLand(l)});
  L.push({x:37,y:45.3,r:1.3,label:'Cook',go:openKitchen});
  for(const [x,y] of BOARDS)L.push({x,y,r:1.5,label:'Orders',go:openOrders});
  for(const [x,y] of SHOPS)L.push({x,y,r:1.2,label:'Shop',go:openShop});
  for(const [x,y] of DOORS)L.push({x,y,r:.95,last:1,label:'Rest',go:openRest});
  for(const [x,y] of POSTS)L.push({x,y,r:1.4,label:S.far?'Travel':'Read',go:openTravel});
  S.deco.forEach((d,i)=>L.push({x:d.x,y:d.y,r:.9,last:2,label:'Pick up',go:()=>{S.deco.splice(i,1);S.stock[d.k]=(S.stock[d.k]||0)+1;sfx.pop();save();toast('Back in your bag.')}}));
  eachBed((q,i,p)=>{if(Math.abs(p.x-P.x)<3&&Math.abs(p.y-P.y)<3||i<100)L.push({x:p.x+.5,y:p.y+.5,r:1.35,plot:i,label:i<100&&S.hole[i]?'Fill in':!q?'Plant':stageOf(q)===2?'Pick petals':q.w<=0?'Water':'Look',go:()=>plotGo(i)})});
  for(const g of GATES)if(!S.gates[g.id])L.push({x:g.x,y:g.y,r:1.5,label:S.tools[g.tool]?{shears:'Cut',bridge:'Bridge',lantern:'Light',key:'Unlock',waders:'Wade in',ladder:'Climb',fogbell:'Ring'}[g.tool]:'Look',go:()=>gate(g)});
  return L}
function nearest(){const[dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][P.dir],fx=P.x+dx*.7,fy=P.y-.1+dy*.7;let b=null,bd=9;for(const a of actions()){if(Math.hypot(a.x-P.x,a.y-P.y)>=a.r)continue;const d=a.first?-1:Math.hypot(a.x-fx,a.y-fy)+(a.last||0)*5;if(d<bd){b=a;bd=d}}return b}
function gate(g){if(!S.tools[g.tool]){sfx.no();return toast(g.no)}S.gates[g.id]=1;openGate(g);chunks.clear();sfx.win();toast(g.yes);save();hud()}
function pickBed(i){const p=getP(i),b=posOf(i),n=bloomPay(p)+(pal('bonus')?1:0),d=PLANT[p.id];S.petals+=n;S.bloom[p.id]=1;
  if(p.gold){const first=!S.gold[p.id];S.gold[p.id]=(S.gold[p.id]||0)+1;S.gcut[p.id]=(S.gcut[p.id]||0)+1;p.gold=0;puff(b.x+.5,b.y+.2,'#ffd23f');puff(b.x+.5,b.y,'#fff6cf');sfx.win();toast(`A golden ${d.name}! ${n} petals${first?', and a new gold star in your guide':''}. Sell the flower, or save it for an elixir.`)}
  else{S.cut[p.id]=(S.cut[p.id]||0)+1;sfx.yes()}
  p.g=0;p.f=0;puff(b.x+.5,b.y+.3,d.a);return n}
function plotGo(i){const p=getP(i),b=posOf(i);if(i<100&&S.hole[i]){S.hole[i]=0;sfx.pop();puff(b.x+.5,b.y+.5,'#96604a');return save()}if(!p)return choosePlant(i);
  if(stageOf(p)===2){const g=p.gold,n=pickBed(i);if(!g)toast(`${n} petals and a cut ${PLANT[p.id].name}. It will bloom again.`);save();hud();return}
  if(p.w<=0){p.w=WATER_FOR;sfx.pop();puff(b.x+.5,b.y+.4,'#7fd3e2');save();return}
  bed(i)}
const bits=[];function puff(x,y,f){for(let i=0;i<12;i++)bits.push({x,y,vx:(Math.random()-.5)*3,vy:-Math.random()*3-1,t:1,f})}

// ---------- companions ----------
const pal=k=>!!S.pal&&PLANT[S.pal].pal===k, trail=[];let palT=0;
function follow(dt){if(!S.pal)return;const l=trail[trail.length-1];if(!l||Math.hypot(l[0]-P.x,l[1]-P.y)>4){trail.length=0;trail.push([P.x-.5,P.y])}else if(Math.hypot(l[0]-P.x,l[1]-P.y)>.12)trail.push([P.x,P.y]);while(trail.length>9)trail.shift();
  if((palT+=dt)<.4)return;palT=0;
  if(pal('water'))eachBed((p,i,b)=>{if(p&&p.w<=0&&stageOf(p)<2&&Math.hypot(b.x+.5-P.x,b.y+.5-P.y)<2){p.w=WATER_FOR;puff(b.x+.5,b.y+.4,'#7fd3e2')}});
  if(pal('guard')&&G&&G.state==='dig'&&G.t>.8&&Math.hypot(G.x-P.x,G.y-P.y)<9){gopherRun();S.petals+=GOPHER.reward;toast(`${PLANT[S.pal].name} chased a gopher away!`);save()}}
function scent(){let b=null,bd=16;const go=(x,y)=>{const d=Math.hypot(x-P.x,y-P.y);if(d<bd&&d>1){bd=d;b=[x,y]}},open=(x,y)=>{const a=areaAt(x,y);return!GATES.some(g=>g.id===a&&!S.gates[a])};
  FINDS.forEach(([,x,y],i)=>{if(!S.got[i]&&open(x,y))go(x+.5,y+.5)});for(const r of rustles)if(!S.seen[r.id]&&open(r.x,r.y))go(r.x,r.y-.3);return b}

// ---------- time of day and weather ----------
const frac=()=>S.tod/DAY.long%1, phase=()=>{const f=frac();return f<DAY.dusk?'Day':f<DAY.night?'Dusk':f<DAY.dawn?'Night':'Dawn'};
const night=()=>{const f=frac();return f<DAY.dusk?0:f<DAY.night?(f-DAY.dusk)/(DAY.night-DAY.dusk):f<DAY.dawn?1:1-(f-DAY.dawn)/(1-DAY.dawn)};
const roll=on=>{const[a,b]=on?RAIN.wet:RAIN.dry;return a+Math.random()*(b-a)};let wasPhase='';
function weather(dt){S.tod+=dt;S.rain.left-=dt;if(S.rain.left<=0){S.rain.on=!S.rain.on;S.rain.left=roll(S.rain.on);if(S.rain.on)toast('It is raining, and your garden is getting a drink.');spawn()}
  const p=phase();if(p!==wasPhase){wasPhase=p;hud();spawn()}}
function drops(c){c.strokeStyle='rgba(225,240,255,.55)';c.lineWidth=2;c.beginPath();const n=Math.min(90,vw*vh/6500);for(let i=0;i<n;i++){const u=(clock*(calm?.4:1.5)+i*.618)%1,x=(i*97.3%1)*vw+((i*53.7)%vw)-u*30,y=u*(vh+40)-20;c.moveTo(x,y);c.lineTo(x-5,y+17)}c.stroke()}
function sky(s,seen){const n=night(),cave=areaAt(P.x,P.y)==='hollow';
  if(n>.01&&!cave){cx.setTransform(1,0,0,1,0,0);const d=phase()==='Dusk'||phase()==='Dawn'?Math.sin(n*Math.PI):0;if(d>.02){cx.fillStyle=`rgba(255,120,60,${d*.2})`;cx.fillRect(0,0,cv.width,cv.height)}cx.fillStyle=`rgba(22,18,78,${n*.52})`;cx.fillRect(0,0,cv.width,cv.height);
    cx.globalCompositeOperation='lighter';const lamp=(x,y,r,a=1)=>{cx.globalAlpha=n*a;cx.drawImage(GLOW,(x-r-cam.x)*s,(y-r-cam.y)*s,r*2*s,r*2*s)};
    for(const o of World.objs)if((o.kind==='lamp'||o.kind==='house'||o.kind==='lighthouse')&&seen(o.x,o.y,5)){if(o.kind==='lamp')lamp(o.x,o.y-1.45,2.4);else if(o.kind==='house'){lamp(o.x-1.2,o.y-.85,1.5,.8);lamp(o.x+1.2,o.y-.85,1.5,.8)}else lamp(o.x,o.y-4.5,S.seen.beaconbloom?6:2)}
    for(const d of S.deco)if(d.k==='lamp'&&seen(d.x,d.y,4))lamp(d.x,d.y-1.45,2.4);lamp(P.x,P.y-.6,pal('light')?4.6:2.1,pal('light')?.9:.45);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  if(S.rain.on&&!cave){cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='rgba(70,95,140,.16)';cx.fillRect(0,0,vw,vh);drops(cx)}
  if(pal('sniff')){const t=scent();if(t){const a=Math.atan2(t[1]-P.y,t[0]-P.x);cx.setTransform(s/T,0,0,s/T,(P.x-cam.x)*s,(P.y-.6-cam.y)*s);cx.rotate(a);const x=62+Math.sin(clock*5)*4;shape(cx,'#4a2f5c',`M${x-6}-13L${x+17} 0L${x-6} 13Q${x-1} 0 ${x-6}-13Z`);shape(cx,'#ffd23f',`M${x-1}-7L${x+11} 0L${x-1} 7Q${x+2} 0 ${x-1}-7Z`)}}}
// the fog over Greywater Isle, until the bell is rung; it lifts over a few seconds
let lifted=0;
function fog(s){lifted=S.gates.pale?Math.min(1,lifted+.012):0;if(lifted>=1)return;const w=vw/Z/T,h=vh/Z/T;if(cam.x+w<57||cam.y+h<31)return;cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1-lifted;
  for(let y=34;y<56;y+=2.4)for(let x=59;x<91;x+=2.8){const i=x*7+y*13,X=x+Math.sin(clock*.25+i)*.8+lifted*(x>72?6:-6),Y=y+Math.cos(clock*.2+i)*.5,r=3.6;if(X+r<cam.x||X-r>cam.x+w||Y+r<cam.y||Y-r>cam.y+h)continue;cx.drawImage(FOG,(X-r-cam.x)*s,(Y-r-cam.y)*s,r*2*s,r*2*s)}cx.globalAlpha=1}
function openRest(){const f=frac(),to=t=>((t-f+1)%1)*DAY.long,opt=[['Until morning',to(0),'Day'],['Until dusk',to(DAY.dusk+.01),'Dusk'],['Until night',to(DAY.night+.01),'Night']].filter(o=>o[2]!==phase()),rainIn=S.rain.on?0:S.rain.left+1;
  sheet('Rest a while',`<p>It is ${phase().toLowerCase()}${S.rain.on?' and raining':''}. Some plants only come out at certain times. Your garden rests too, so nothing grows while you sleep.</p><div class="row">${opt.map((o,i)=>`<button class="go" data-r="${i}">${o[0]}</button>`).join('')}${S.rain.on?'':'<button class="plain" data-r="rain">Until it rains</button>'}</div>`,
  ()=>$('shBody').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const r=b.dataset.r;if(r==='rain'){S.tod+=rainIn;S.rain={on:true,left:roll(true)}}else{const d=opt[+r][1];S.tod+=d;S.rain.left-=d;if(S.rain.left<=0)S.rain={on:false,left:roll(false)}}wasPhase=phase();rustles=[];spawn();sfx.yes();save();hud();shut();toast(S.rain.on?'You wake to the sound of rain.':`You feel rested. It is ${phase().toLowerCase()}.`)}))}

// ---------- orders, shop, signposts ----------
const BOARDS=[[24.5,18.9],[67.5,17.9]],SHOPS=[[29,18.3],[72,18.3]],DOORS=[[14,18.25],[58,28.25]],POSTS=[[19.5,24.9],[62.5,23.9]];
const ready=o=>(S.cut[o.id]||0)>=o.n;
function newOrder(){const L=PLANTS.filter(p=>S.seen[p.id]&&!S.orders.some(o=>o.id===p.id));if(!L.length)return null;const w=L.map(p=>p.rare===3?1:3);let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while((r-=w[i])>0)i++;const p=L[i],n=p.rare===3?1:1+Math.floor(Math.random()*3),who=[...FOLK.filter(f=>S.far||f.x<W0).map(f=>f.name),HELPER.name];
  return{id:p.id,n,pay:n*PAY.rare[p.rare]*2+4,who:who[Math.floor(Math.random()*who.length)],say:Math.floor(Math.random()*ORDER_NOTES.length)}}
function specialOrder(){if(S.special||S.tod<S.specAt)return;const known=PLANTS.filter(p=>S.bloom[p.id]&&p.rare>1),rare=known.filter(p=>p.rare===3),L=rare.length&&Math.random()<.75?rare:known;if(!L.length)return;const p=L[Math.floor(Math.random()*L.length)],n=2+Math.floor(Math.random()*3),F=FOLK.filter(f=>S.far||f.x<W0);S.special={id:p.id,n,pay:n*(p.rare===3?SPECIAL.rare:SPECIAL.uncommon),who:F[Math.floor(Math.random()*F.length)].name};if(playing&&!sheetOpen)toast(`${S.special.who} has a special order on the board.`)}
function fillOrders(){specialOrder();while(S.orders.length<3){const o=newOrder();if(!o)break;S.orders.push(o)}}
function deliver(i,msg){const sp=i===-1,o=sp?S.special:S.orders[i];S.cut[o.id]-=o.n;S.petals+=o.pay;S.done++;if(sp){S.special=null;S.specAt=S.tod+SPECIAL.every}else S.orders.splice(i,1);sfx.win();const un=[...HATS,...COATS,...DECOR].filter(x=>x.orders===S.done);save();hud();toast(msg+(un.length?` New in the shop: ${un.map(x=>x.name.toLowerCase()).join(', ')}.`:''))}
function openOrders(){fillOrders();sheet('Flower orders',(S.orders.length?'':'<p>No orders yet. Meet a plant or two first, so people know what you grow.</p>')+(S.special?(o=>`<div class="tool special"><div class="order">${pic(o.id)}<div><h3>Special: ${o.n} ${PLANT[o.id].name}</h3><p>${o.who} pays extra for these.</p></div></div><ul><li class="${ready(o)?'ok':''}">You have ${S.cut[o.id]||0} cut</li><li>Pays ${o.pay} petals</li></ul><button class="go" data-give="-1" ${ready(o)?'':'disabled'}>Deliver</button></div>`)(S.special):'')+S.orders.map((o,i)=>{const p=PLANT[o.id],h=S.cut[o.id]||0;return `<div class="tool ${ready(o)?'have':''}"><div class="order">${pic(o.id)}<div><h3>${o.n} ${p.name}</h3><p>${o.who} wants ${o.n>1?'them':'one'} ${ORDER_NOTES[o.say]}</p></div></div><ul><li class="${ready(o)?'ok':''}">You have ${h} cut</li><li>Pays ${o.pay} petals</li></ul><div class="row"><button class="go" data-give="${i}" ${ready(o)?'':'disabled'}>Deliver</button><button class="plain" data-swap="${i}">Different order</button></div></div>`}).join('')+`<p>Every bloom you pick also gives you one cut flower. Orders filled so far: ${S.done}.${S.special?'':' A special order for something rare turns up every few minutes.'}</p>`,()=>{
  $('shBody').querySelectorAll('[data-give]').forEach(b=>b.onclick=()=>{const i=+b.dataset.give,o=i<0?S.special:S.orders[i];if(!o||!ready(o))return;deliver(i,`${o.who} loves them! ${o.pay} petals.`);openOrders()});
  $('shBody').querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{const i=+b.dataset.swap,o=newOrder();if(o){S.orders[i]=o;save();openOrders()}else toast('Meet more kinds of plant to get other orders.')})})}
function openShop(){const y=$('shBody').scrollTop,again=!$('sheet').hidden&&$('shTitle').textContent==='Shop',lock=x=>x.orders&&S.done<x.orders,price=(x,own)=>lock(x)?`After ${x.orders} orders`:own?own:`${x.petals} petals`;
  const wear=(L,k)=>L.map(x=>{const own=S.own[x.id]||!x.petals,on=S.wear[k]===x.id;return `<button class="card ${on?'on':''} ${lock(x)&&!own?'un':''}" data-wear="${k}" data-id="${x.id}" ${!own&&(lock(x)||S.petals<x.petals)?'disabled':''}><canvas data-wear='${JSON.stringify(k==='hat'?{hat:x.hat,band:x.band,top:x.top||null}:{coat:x.coat})}'></canvas>${x.name}<small>${on?'Wearing':price(x,own&&'Put on')}</small></button>`}).join('');
  sheet('Shop',`<p>You have <b>${S.petals}</b> petals. Filling orders brings in new stock.</p>${sellBlock()}<h3>Decorations</h3><div class="grid">${DECOR.map(d=>`<button class="card ${lock(d)?'un':''}" data-deco="${d.id}" ${lock(d)||S.petals<d.petals?'disabled':''}><canvas data-o="${d.id}"></canvas>${d.name}<small>${price(d)}</small></button>`).join('')}</div>
  <h3>Hats</h3><div class="grid">${wear(HATS,'hat')}</div><h3>Coats</h3><div class="grid">${wear(COATS,'coat')}</div>
  <h3>Seedlings of plants you know</h3><div class="grid">${PLANTS.filter(p=>S.seen[p.id]).map(p=>`<button class="card" data-seed="${p.id}" ${S.petals<SEED[p.rare]?'disabled':''}>${pic(p.id,0,'data-s="1"')}${p.name}<small>${SEED[p.rare]} petals</small></button>`).join('')||'<p>Meet a plant first.</p>'}</div>`,()=>{
   const q=(a,f)=>$('shBody').querySelectorAll('button['+a+']').forEach(b=>b.onclick=()=>{f(b.dataset);save();hud();openShop()});
   sellWire(openShop);q('data-deco',d=>{const x=DECOR.find(x=>x.id===d.deco);if(lock(x)||S.petals<x.petals)return;S.petals-=x.petals;S.stock[x.id]=(S.stock[x.id]||0)+1;sfx.yes();toast(`${x.name} is in your bag. Open the bag to put it down.`)});
   q('data-seed',d=>{const p=PLANT[d.seed];if(S.petals<SEED[p.rare])return;S.petals-=SEED[p.rare];S.bag[p.id]=(S.bag[p.id]||0)+1;sfx.yes();toast(`${p.name} is in your bag.`)});
   q('data-wear',d=>{const x=(d.wear==='hat'?HATS:COATS).find(x=>x.id===d.id);if(!S.own[x.id]&&x.petals){if(lock(x)||S.petals<x.petals)return;S.petals-=x.petals;S.own[x.id]=1}S.wear[d.wear]=x.id;sfx.yes()});
   if(again)$('shBody').scrollTop=y})}
function putDown(k){if(!(S.stock[k]>0))return;const[dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][P.dir];let x=P.x+dx*.95,y=P.y+dy*.8;x=Math.round(x*2)/2;y=Math.round(y*4)/4;const t=World.at(Math.floor(x),Math.floor(y));shut();
  if(hit(x,y)||World.patch[t]||World.ground[t]===SHALLOW||World.ground[t]===BRIDGE||S.deco.some(d=>Math.hypot(d.x-x,d.y-y)<.45)){sfx.no();return toast('There is no room for that here. Face an open spot and try again.')}
  if(S.deco.length>=60)return toast('You have put down 60 decorations, which is the most there is room for.');
  S.stock[k]--;S.deco.push({k,x,y});sfx.pop();puff(x,y,'#ffd23f');save()}
function openTravel(){if(!S.far)return sheet('Signpost','<p>One arm points to Fernwhistle. The other says Tidewick, by the sea: take the Humming Meadow road east, through the old gate.</p>');
  const home=P.x<W0;sheet('Signpost',`<p>The carrier snail knows the way, and is faster than it looks.</p><button id="ride" class="go">Go to ${home?'Tidewick':'Fernwhistle'}</button>`,()=>$('ride').onclick=()=>{shut();[P.x,P.y]=home?[62.5,25]:[19.5,26];P.dir=0;trail.length=0;snapCam();sfx.win();save()})}

// ---------- the petal rake ----------
let raking=false,rakeLast=null;
function setRake(on){raking=on;rakeLast=null;stop();$('rake').textContent=on?'Done':'Rake';$('rake').setAttribute('aria-pressed',on);if(on)toast('Drag across your beds to pick blooms and water dry beds.')}
function rakeAt(px,py,start){const x=px/Z/T+cam.x,y=py/Z/T+cam.y,a=start||!rakeLast?[x,y]:rakeLast,n=Math.max(1,Math.ceil(Math.hypot(x-a[0],y-a[1])/.2));let got=0;rakeLast=[x,y];
  for(let k=0;k<=n;k++){const u=a[0]+(x-a[0])*k/n,v=a[1]+(y-a[1])*k/n;eachBed((p,i,b)=>{if(!p||u<b.x-.1||u>b.x+1.1||v<b.y-.35||v>b.y+1)return;if(stageOf(p)===2){if(!p.keep){pickBed(i);got++}}else if(p.w<=0){p.w=WATER_FOR;sfx.pop();puff(b.x+.5,b.y+.4,'#7fd3e2');got++}})}
  if(Math.random()<.5)bits.push({x,y,vx:(Math.random()-.5),vy:-1,t:.6,f:'#fff6e6'});if(got){save();hud()}}

// ---------- sheets ----------
let sheetOpen=false, lastFocus=null;
function sheet(title,html,after){lastFocus=document.activeElement;$('shTitle').textContent=title;$('shBody').innerHTML=html;$('shBody').scrollTop=0;$('sheet').hidden=$('shade').hidden=false;sheetOpen=true;stop();
  document.querySelectorAll('#shBody canvas[data-p]').forEach(c=>art(c));document.querySelectorAll('#shBody canvas[data-o],#shBody canvas[data-wear]').forEach(c=>art2(c));after?.();$('shClose').focus({preventScroll:true})}
function shut(){$('sheet').hidden=$('shade').hidden=true;sheetOpen=false;lastFocus?.focus?.({preventScroll:true});if(B?.resume){const f=B.resume;B.resume=null;f()}}
function art(c){const r=2,w=+c.dataset.w||84,h=+c.dataset.h||88;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);g.translate(w/2,h*.92);const z=[1,.8,.68][+c.dataset.f||0];g.scale(h/128*z,h/128*z);
  if(c.dataset.un){drawPlant(g,c.dataset.p,{t:1,form:+c.dataset.f||0});g.globalCompositeOperation='source-atop';g.setTransform(1,0,0,1,0,0);g.fillStyle='#cdb39c';g.fillRect(0,0,c.width,c.height)}else drawPlant(g,c.dataset.p,{t:1,stage:+(c.dataset.s??2),form:+c.dataset.f||0,gold:c.dataset.g,fade:c.dataset.fade})}
function art2(c){c.width=168;c.height=176;const g=c.getContext('2d');g.scale(2,2);g.translate(42,81);if(c.dataset.o){const k=c.dataset.o,z=k==='arch'||k==='lamp'?.78:1.05;g.scale(z,z);OBJ[k](g,{v:.3,area:'lanes'})}else{g.scale(.92,.92);drawPerson(g,{...look(),...JSON.parse(c.dataset.wear),dir:0,step:0,pack:1})}}
const look=()=>{const h=HATS.find(h=>h.id===S.wear.hat)||HATS[0],c=COATS.find(c=>c.id===S.wear.coat)||COATS[0];return{hat:h.hat,band:h.band,top:h.top,coat:c.coat,skin:'#e8b48c',hair:'#6b3a2a'}};
const pic=(id,un,k='')=>`<canvas data-p="${id}" ${un?'data-un="1"':`data-f="${formOf(id)}"`} ${k}></canvas>`;
function openGuide(){sheet('Field guide',`<p>${found(S)} of ${PLANTS.length} kinds found, ${blooms(S)} bloomed.${found(S)<PLANTS.length?' Tap a shadow for a hint.':''} Golden blooms: ${Object.keys(S.gold).length}.</p>`+Object.entries(AREAS).map(([a,o])=>`<h3>${o.name}: ${PLANTS.filter(p=>p.area===a&&S.seen[p.id]).length} of ${PLANTS.filter(p=>p.area===a).length}</h3><div class="grid">`+PLANTS.filter(p=>p.area===a).map(p=>S.seen[p.id]?`<button class="card" data-id="${p.id}">${S.gold[p.id]?'<i class="star" title="Golden bloom found"></i>':''}${pic(p.id)}${p.name}</button>`:`<button class="card un" data-id="${p.id}">${pic(p.id,1)}${S.track===p.id?'Looking':'Hint'}</button>`).join('')+'</div>').join(''),
  ()=>$('shBody').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>entry(b.dataset.id)))}
function hint(id){const p=PLANT[id],a=AREAS[p.area],t=TOOLS.find(t=>t.id===a.tool),shut_=t&&!S.gates[p.area],on=S.track===id;let h;
  if(p.from){const say=f=>S.seen[f]?`<b>${PLANT[f].name}</b>`:`a plant you have not met yet, from ${AREAS[PLANT[f].area].name}`;
    h=`<p>This one never grows wild. It sprouts by itself when two blooms stand side by side in your garden: ${say(p.from[0])}, and ${say(p.from[1])}.</p><p>Leave both in bloom without picking them, and keep one bed empty for the sprout. ${HELPER.name} will not pick a pair that could make something new. For any other pair, choose Look at a growing bed, then Leave this one in bloom.</p>`}
  else h=`<p>It hides in <b>${a.name}</b>, ${a.where}. ${['','It is common there.','It is a little harder to come by.','It is rare, so be patient.'][p.rare]}${p.when?` It only comes out <b>${WHEN[p.when]}</b>.`:''}</p>${shut_?t.after&&!S[t.after]?'<p>Nobody has been there for years. The story will show you the way.</p>':`<p>You cannot get there yet. You need the <b>${t.name.toLowerCase()}</b>${S.tools[t.id]?', which you have built. Use it at the way in.':', which you build at your workbench.'}</p>`:''}
    <p class="swatch"><i style="background:${p.a}"></i>Watch for rustling grass that throws up petals of this colour.</p>
    <div class="row"><button id="seek" class="go">${on?'Stop looking for it':'Look for this one'}</button><button id="where" class="plain">Show me on the map</button></div><p>Looking for a plant makes it turn up more often, and puts a star over its hiding place.</p>`;
  sheet('Not found yet',`${pic(id,1,'class="big" data-w="200" data-h="210"')}${h}<button id="back" class="plain">Back to the guide</button>`,()=>{$('back').onclick=openGuide;
    if(!p.from){$('where').onclick=()=>openMap(p.area);$('seek').onclick=()=>{S.track=on?null:id;if(!on&&!shut_&&canShow(p)&&!rustles.some(r=>r.id===id)){const r=rustles.find(r=>r.area===p.area&&Math.hypot(r.x-P.x,r.y-P.y)>6);if(r){r.id=id;r.bold=false}}save();if(on)hint(id);else{shut();toast(`Keep an eye out for a star in ${a.name}${p.when?', '+WHEN[p.when]:''}.`)}}}})}
function entry(id){if(!S.seen[id])return hint(id);const p=PLANT[id];sheet(formName(id,formOf(id)),`${pic(id,0,'class="big" data-w="200" data-h="210"')}<p>${p.note}</p><button id="train" class="go">Train it, level ${lvl(id)}</button><p>${HABIT_OF[id]?`Habit: <b>${HABITS[HABIT_OF[id]].name}</b>. ${HABITS[HABIT_OF[id]].tip} Favourite treat: ${CARE[p.fav].toss}. `:''} ${['','Common','Uncommon','Rare'][p.rare]}, found in ${p.area==='garden'?'your garden':AREAS[p.area].name}.</p><p>${S.bloom[id]?'You have seen it bloom.':'You have not seen it bloom yet.'} In your bag: ${S.bag[id]||0}.</p><p>${S.gold[id]?`<i class="star"></i> You have picked ${S.gold[id]} golden one${S.gold[id]>1?'s':''}.`:'Any bloom has a small chance of opening gold. You have not picked a golden one of these.'}</p>${p.guard?'<p>Gophers will not go near a bed beside it.</p>':''}${S.bloom[id]?`<div class="tool"><h3>As a companion</h3><p>${PALS[p.pal]}</p><button id="walk" class="${S.pal===id?'plain':'go'}">${S.pal===id?'Send home':'Walk with me'}</button></div>`:`<p>Grow one to full bloom and it can walk with you. ${PALS[p.pal]}</p>`}<button id="back" class="plain">Back to the guide</button>`,()=>{$('back').onclick=openGuide;$('train').onclick=()=>train(id);const w=$('walk');if(w)w.onclick=()=>{S.pal=S.pal===id?null:id;trail.length=0;sfx.yes();save();shut();toast(S.pal?p.name+' is coming with you. '+PALS[p.pal]:p.name+' has gone home.')}})}
function openBag(){const pl=PLANTS.filter(p=>S.bag[p.id]>0),pa=Object.keys(S.parts).filter(k=>S.parts[k]>0),tl=TOOLS.filter(t=>S.tools[t.id]);
  sheet('Bag',`<h3>Plants to put in your garden</h3>${pl.length?'<div class="grid">'+pl.map(p=>`<div class="card">${pic(p.id)}${p.name} ×${S.bag[p.id]}</div>`).join('')+'</div>':'<p>None yet. Walk into rustling grass to meet one.</p>'}
  <h3>Cut flowers for orders and the kitchen</h3><div class="tool"><ul>${PLANTS.filter(p=>S.cut[p.id]>0).map(p=>`<li>${p.name} ×${S.cut[p.id]}</li>`).join('')||'<li>None yet. Pick blooms in your garden.</li>'}</ul></div>
  ${RECIPES.some(r=>S.goods[r.id]>0)||Object.values(S.gcut).some(Boolean)?'<h3>To sell at a shop or the kitchen</h3><div class="tool"><ul>'+RECIPES.filter(r=>S.goods[r.id]>0).map(r=>`<li>${r.name} ×${S.goods[r.id]}</li>`).join('')+PLANTS.filter(p=>S.gcut[p.id]>0).map(p=>`<li>Golden ${p.name} ×${S.gcut[p.id]}</li>`).join('')+'</ul></div>':''}
  ${DECOR.some(d=>S.stock[d.id]>0)?'<h3>Decorations to put down</h3><div class="grid">'+DECOR.filter(d=>S.stock[d.id]>0).map(d=>`<button class="card" data-put="${d.id}"><canvas data-o="${d.id}"></canvas>${d.name} ×${S.stock[d.id]}</button>`).join('')+'</div>':''}
  <h3>Parts</h3><div class="tool"><ul>${pa.length?pa.map(k=>`<li>${PARTS[k]} ×${S.parts[k]}</li>`).join(''):'<li>None yet. Look for gold glints on the ground.</li>'}</ul></div>
  <h3>Tools</h3>${tl.length?tl.map(t=>`<div class="tool have"><b>${t.name}</b><p>${t.does}</p></div>`).join(''):'<p>None yet. Build them at the bench beside your house.</p>'}`,()=>$('shBody').querySelectorAll('[data-put]').forEach(b=>b.onclick=()=>putDown(b.dataset.put)))}
function defences(){const u=GOPHER.pinUses,cost=h=>S.pin[h]<0?GOPHER.pinPetals:GOPHER.pinMend;
  const nb=S.plots.length,bc=BEDS.cost(nb);
  return (nb<BEDS.max?`<div class="tool"><h3>Another garden bed</h3><p>Adds one bed to the west side of your garden. You have ${nb}, with room for ${BEDS.max}.</p><ul><li class="${S.petals>=bc?'ok':''}">Petals ${Math.min(S.petals,bc)}/${bc}</li></ul><button class="go" data-t="bed" ${S.petals>=bc?'':'disabled'}>Build</button></div>`:'<div class="tool have"><h3>Garden beds</h3><p>All 16 beds are built. For more, buy land: follow the road south through Humming Meadow.</p></div>')
  +'<h3>Keeping gophers out</h3>'+[1,0,2,3].filter(h=>S.plots.some((_,i)=>half(i)===h)).map(h=>{const n=S.pin[h],c=cost(h);return `<div class="tool ${n===u?'have':''}"><h3>Pinwheel, ${PINS[h].name}</h3><p>${n<0?`Guards the four beds around it. Scares off ${u} gophers before it needs mending.`:n?`Will scare off ${n} more gopher${n>1?'s':''}.`:'Worn out. It needs mending.'}</p>${n===u?'':`<ul><li class="${S.petals>=c?'ok':''}">Petals ${Math.min(S.petals,c)}/${c}</li></ul><button class="go" data-t="pin${h}" ${S.petals>=c?'':'disabled'}>${n<0?'Build':'Mend'}</button>`}</div>`}).join('')
  +`<div class="tool"><h3>Wire lining</h3><p>${keen()?`Protects one bed from ${KEEN.wireLasts} gophers before they chew through it.`:'Protects one bed for good.'} Stand at an empty or growing bed to add it, for ${GOPHER.wirePetals} petals. Lined so far: ${S.wire.filter(Boolean).length} of ${nb}.</p></div>`
  +(S.seen.chompsy?'<div class="tool"><h3>Chompsy</h3><p>Once it is budding, Chompsy guards its own bed and the beds touching it.</p></div>':'')}
function buildBed(){const n=S.plots.length,c=BEDS.cost(n);if(n>=BEDS.max||S.petals<c)return;S.petals-=c;S.plots.push(null);layBeds(n+1);chunks.clear();const b=World.plots[n];puff(b.x+.5,b.y+.4,'#96604a');sfx.win();save();hud();const y=$('shBody').scrollTop;openBench();$('shBody').scrollTop=y;toast('A new bed is ready on the west side of your garden.')}
function buildPin(h){const c=S.pin[h]<0?GOPHER.pinPetals:GOPHER.pinMend;if(S.petals<c||S.pin[h]===GOPHER.pinUses)return;S.petals-=c;S.pin[h]=GOPHER.pinUses;sfx.win();save();hud();shut();toast('The pinwheel is spinning over your garden.')}
const wireBtn=i=>S.wire[i]?`<p>This bed is lined with wire. ${keen()?`It will stop ${S.wire[i]} more gopher${S.wire[i]>1?'s':''}.`:'Gophers cannot get in.'}</p>`:`<button id="wire" class="plain" ${S.petals>=GOPHER.wirePetals?'':'disabled'}>Line with wire for ${GOPHER.wirePetals} petals</button>`;
function wireUp(i){const b=$('wire');if(b)b.onclick=()=>{if(S.wire[i]||S.petals<GOPHER.wirePetals)return;S.petals-=GOPHER.wirePetals;S.wire[i]=KEEN.wireLasts;sfx.yes();save();hud();shut();toast(keen()?`Lined with wire. It will stop ${KEEN.wireLasts} gophers.`:'Lined with wire. No gopher is getting in there.')}}
const canBuild=t=>!S.tools[t.id]&&(!keen()||Object.entries(t.flowers||{}).every(([k,n])=>(S.cut[k]||0)>=n))&&S.petals>=t.petals&&Object.entries(t.need).every(([k,n])=>(S.parts[k]||0)>=n);
function openBench(){sheet('Workbench','<button id="cook" class="go">Make things from flowers</button>'+TOOLS.filter(t=>!t.after||S[t.after]).map(t=>S.tools[t.id]?`<div class="tool have"><h3>${t.name}</h3><p>Built. ${t.does}</p></div>`:`<div class="tool"><h3>${t.name}</h3><p>${t.does}</p><ul>${Object.entries(t.need).map(([k,n])=>`<li class="${(S.parts[k]||0)>=n?'ok':''}">${PARTS[k]} ${Math.min(n,S.parts[k]||0)}/${n}</li>`).join('')}${keen()?Object.entries(t.flowers||{}).map(([k,n])=>`<li class="${(S.cut[k]||0)>=n?'ok':''}">Cut ${S.seen[k]?PLANT[k].name:'flower not met yet'} ${Math.min(n,S.cut[k]||0)}/${n}</li>`).join(''):''}<li class="${S.petals>=t.petals?'ok':''}">Petals ${Math.min(S.petals,t.petals)}/${t.petals}</li></ul><button class="go" data-t="${t.id}" ${canBuild(t)?'':'disabled'}>Build</button></div>`).join('')+defences(),
  ()=>{$('cook').onclick=openKitchen;$('shBody').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(b.dataset.t==='bed')return buildBed();if(b.dataset.t.startsWith('pin'))return buildPin(+b.dataset.t[3]);const t=TOOLS.find(t=>t.id===b.dataset.t);if(!canBuild(t))return;for(const k in t.need)S.parts[k]-=t.need[k];if(keen())for(const k in t.flowers||{})S.cut[k]-=t.flowers[k];S.petals-=t.petals;S.tools[t.id]=1;sfx.win();save();hud();shut();toast(`You built the ${t.name.toLowerCase()}! ${t.does}`)})})}
let fillAll=false;
function choosePlant(i){const g=homeOf(i),L=PLANTS.filter(p=>S.bag[p.id]>0),K=PLANTS.filter(p=>S.seen[p.id]),free=g.P.flatMap((p,k)=>p||g.hole[k]?[]:[g.base+k]),all=fillAll&&free.length>1,beds=all?[i,...free.filter(j=>j!==i)]:[i];
  const card=(p,buy)=>`<button class="card" data-${buy?'buy':'id'}="${p.id}" ${buy&&S.petals<SEED[p.rare]?'disabled':''}>${pic(p.id)}${p.name}${buy?'':' ×'+S.bag[p.id]}${buy?`<small>${SEED[p.rare]} petals${all?' each':''}</small>`:''}</button>`;
  sheet('Plant something',(free.length>1?`<div class="row"><button class="${all?'plain':'go'}" id="one" aria-pressed="${!all}">This bed</button><button class="${all?'go':'plain'}" id="all" aria-pressed="${all}">All ${free.length} empty beds</button></div>`:'')
  +(L.length?`<h3>From your bag</h3><div class="grid">${L.map(p=>card(p)).join('')}</div>`:K.length?'':'<p>Your bag has no plants in it. Walk into rustling grass to meet some, then bring them back here.</p>')
  +(K.length?`<h3>Buy a seedling and plant it</h3><p>You have ${S.petals} petals.</p><div class="grid">${K.map(p=>card(p,1)).join('')}</div>`:'')+(i<100?wireBtn(i):''),
  ()=>{if(i<100)wireUp(i);if($('one')){$('one').onclick=()=>{fillAll=false;choosePlant(i)};$('all').onclick=()=>{fillAll=true;choosePlant(i)}}
    const put=(id,buy)=>{let n=0;for(const j of beds){if(getP(j))continue;if(buy){if(S.petals<SEED[PLANT[id].rare])break;S.petals-=SEED[PLANT[id].rare]}else{if(!(S.bag[id]>0))break;S.bag[id]--}setP(j,sprouted(id));n++}if(!n)return;S.planted=true;sfx.yes();save();hud();shut();if(n>1)toast(`Planted ${n} ${PLANT[id].name}.`)};
    $('shBody').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>put(b.dataset.id));$('shBody').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>put(b.dataset.buy,1))})}
function bed(i){const p=getP(i),who=i<100?HELPER.name:handFor(i).name,d=PLANT[p.id],left=Math.ceil((GROW*2-p.g)/((p.w>0?1:.5)*(p.f?HELPER.compost:1)*growRate(p,landOf(i))));sheet(d.name,`${pic(p.id,0,`class="big" data-w="200" data-h="210" data-s="${stageOf(p)}"`)}<p>${stageOf(p)?'Budding':'Just a sprout'}. About ${left} seconds to bloom while ${p.w>0?'watered':'dry'}.</p>${i<100?wireBtn(i):''}<button id="keep" class="plain">${p.keep?'Pick this one as usual':'Leave this one in bloom'}</button>${p.keep?`<p>${who} and the rake will not pick it. You still can.</p>`:'<p>Use this for pairs you want to grow a combo plant from.</p>'}<button id="dig" class="plain">Dig up and put in bag</button>`,
  ()=>{if(i<100)wireUp(i);$('keep').onclick=()=>{p.keep=p.keep?0:1;sfx.pop();save();bed(i)};$('dig').onclick=()=>{if(getP(i)!==p)return shut();setP(i,null);S.bag[p.id]=(S.bag[p.id]||0)+1;save();shut()}})}
// ---------- chapter 3: the stolen colours ----------
const folks=()=>S.gates.pale?[...FOLK,VESPER]:FOLK, fading=()=>S.ended2&&S.fade>0&&!S.clues.every(Boolean);
const wantsMabel=f=>f.id==='mabel'&&S.ended2&&!S.fade;
const markOn=f=>wantsMabel(f)||(f===VESPER&&!S.ended3&&(S.vesper<2||S.bloom.prismelle))?{done:()=>true}:f.quests?.[S.q[f.id]||0];
function talkMabel(){S.fade=1;sfx.no();save();hud();sheet('Mabel',`<p>My window boxes were bright red last night. Now look at them. Grey, every one!</p><p>And it is not only mine. There is a <b>faded Dandelo</b> in Orchard Lanes, a <b>faded Sunnybun</b> in Humming Meadow, and Marlow has seen a <b>faded Thriftle</b> in the Whistling Dunes.</p><div class="trio">${FADED.map(q=>`<div class="card"><canvas data-p="${q.id}" data-fade="1"></canvas>${PLANT[q.id].name}</div>`).join('')}</div><p>Something is taking their colours. Sneak up gently, will you? They have had a fright.</p>`)}
// Vesper is about as strong as your own team, so nobody has to stop the story to train
const vesperLv=()=>{const t=[...PLANTS].filter(p=>S.seen[p.id]).map(p=>lvl(p.id)).sort((a,b)=>b-a).slice(0,3),n=Math.round(t.reduce((a,b)=>a+b,0)/Math.max(1,t.length));return keen()?Math.max(3,Math.min(27,n)):Math.max(5,Math.min(28,n+BATTLE.easier+1))};
function talkVesper(){RIVALS.vesper.lv=vesperLv();const duel=(t,b)=>`<div class="tool"><h3>${t}</h3><p>3 plants, level ${rivalTeam('vesper',S.vesper<2?0:S.wins.vesper||0,!keen()).at(-1).lv}.</p><button id="duel" class="go">${b}</button></div>`,go=()=>{const b=$('duel');if(b)b.onclick=()=>{shut();rivalFight(VESPER)}};
  if(S.vesper<2){S.vesper=1;save();return sheet('Vesper',`<p>Somebody in grey puts down a jar. It is full of golden light.</p><p>You followed my boots, then. Yes, I took the colours. This island has been lost in the fog for thirty years, and every flower on it went grey. Then your lighthouse came on, and I remembered what red looks like.</p><p>I am not giving them back. Not without a battle.</p>${duel('Battle Vesper','Battle Vesper')}`,go)}
  if(!S.ended3&&S.bloom.prismelle)return brighten();
  if(!S.ended3)return sheet('Vesper',rainbow());
  sheet('Vesper',`<p>${['I counted eleven kinds of green this morning.','Mabel sent me a red window box. I have not stopped looking at it.','The Foglets have started a queue to see the Prismelle.'][Math.floor(S.tod/60)%3]}</p>${duel('Battle again',"Battle Vesper")}`,go)}
const rainbow=()=>`<p>Take the jars. They were fading anyway. A colour will not live in a jar.</p><p>All I wanted was one flower here with a colour of its own. My old book says <b>sun shining through mist</b> makes a rainbow. The mist grows here. I never had the sun.</p><div class="trio">${['foglet','sunnybun'].map(id=>`<div class="card">${pic(id)}${PLANT[id].name}</div>`).join('')}<div class="card un">${pic('prismelle',1)}?</div></div><p>Catch a <b>Foglet</b> on this island. Grow it beside a <b>Sunnybun</b> in your garden, both in bloom, with one bed empty next to them.</p>`;
function brighten(){S.ended3=true;S.petals+=200;setLook();sfx.win();for(let i=0;i<14;i++)puff(P.x+(Math.random()-.5)*8,P.y+(Math.random()-.5)*6,['#ff6b6b','#ffd84d','#6fcf7f','#4fb8e8','#c77be8'][i%5]);save();hud();
  sheet('The colours come home',`${pic('prismelle',0,'class="big" data-w="200" data-h="210"')}<p>Vesper plants the Prismelle beside the grey house. Red runs along the path. Green climbs the trees. By evening the whole island is in colour, and Vesper is laughing.</p><div class="tool have"><ul><li>200 petals</li></ul></div><p>That is the end of the third chapter. Vesper would be glad of a visit now and then, and there is still a guide to fill.</p>`)}
function talk(f){if(f===VESPER)return talkVesper();if(wantsMabel(f))return talkMabel();const i=S.q[f.id]||0,q=f.quests[i];let html;
  if(q&&q.done(S)){S.q[f.id]=i+1;if(q.petals)S.petals+=q.petals;for(const k in q.give||{})S.parts[k]=(S.parts[k]||0)+q.give[k];sfx.win();save();hud();
    html=`<p>${q.thanks}</p><div class="tool have"><ul>${Object.keys(q.give||{}).map(k=>`<li>${PARTS[k]} ×${q.give[k]}</li>`).join('')}${q.petals?`<li>${q.petals} petals</li>`:''}</ul></div>`}
  else html=q?`<p>${q.ask}</p><p><b>${q.prog(S)}</b></p><p>${f.chat}</p>`:`<p>${f.chat}</p>`;
  const w=S.wins[f.id]||0,r=RIVALS[f.id];if(found(S)>=3)html+=`<div class="tool"><h3>${w?'Battle again':'A friendly battle'}</h3><p>${r.say} ${r.team.length} plants, level ${rivalTeam(f.id,w,!keen()).at(-1).lv}.${w?` You have won ${w} time${w>1?'s':''}.`:' Win to earn a ribbon.'}</p><button id="duel" class="go">Battle ${f.name}</button></div>`;
  sheet(f.name,html,()=>{const b=$('duel');if(b)b.onclick=()=>{shut();rivalFight(f)}})}
function openMap(area,side){area=typeof area==='string'?area:null;const far=side??(area?!!AREAS[area].coast:P.x>=W0),ox=far?W0:0;
 sheet(far?'Map of Tidewick':'Map of Fernwhistle','<canvas id="mapc" style="width:100%;border-radius:16px"></canvas><p>You are the red dot. The star is your next step. Gold dots are neighbours with something to say.'+(LAND.some(l=>!S.land[l.id]&&(l.id==='shore')===!!far)?' Pale plots are for sale.':'')+(area?` The yellow patches are ${AREAS[area].name}.`:'')+'</p>'+(S.far?`<button id="flip" class="plain">Show ${far?'Fernwhistle':'Tidewick'}</button>`:''),()=>{if($('flip'))$('flip').onclick=()=>openMap(null,!far);
  const c=$('mapc'),k=16;c.width=W0*k;c.height=H*k;const g=c.getContext('2d'),col=['#c0d98a','#f1dcb2','#86cbdc','#8fbd8a','#6a62a4','#e9d6cf','#8d6252','#c98a5a','#f3e2b6','#d6d2c6','#b5e4e6',World.bright?'#bcdca0':'#d3d0d6'];g.translate(-ox*k,0);
  for(let y=0;y<H;y++)for(let x=ox;x<ox+W0;x++){const lost=!S.gates.pale&&areaAt(x,y)==='pale',a=!lost&&World.patch[World.at(x,y)],f=col[lost?WATER:World.ground[World.at(x,y)]];g.fillStyle=a?(a===area?'#ffd23f':mix(f,.2)):f;g.fillRect(x*k,y*k,k,k)}
  for(const o of World.objs)if(!S.gates.pale&&areaAt(o.x,o.y)==='pale')continue;else if(['tree','snag','pine','rock','willow','crystal','palm','stone'].includes(o.kind))ell(g,o.x*k,(o.y-.4)*k,k*.6,k*.6,{rock:'#2f2a5c',crystal:'#2f2a5c',stone:'#8f8a9c',snag:World.bright?'#86b862':'#a39fa8',palm:'#5fae80'}[o.kind]||'#6a9f6c');else if(o.kind==='house')rr(g,(o.x-2)*k,(o.y-3)*k,4*k,3*k,6,o.roof);else if(o.kind==='lighthouse')rr(g,(o.x-1)*k,(o.y-4)*k,2*k,4*k,6,'#ef4f56');
  Paint.wash(c,2);g.font='700 30px Gaegu, Nunito, sans-serif';g.textAlign='center';g.lineJoin='round';const tag=(t,x,y)=>{g.lineWidth=7;g.strokeStyle='#fffdf6';g.strokeText(t,x*k,y*k);g.fillStyle=PEN;g.fillText(t,x*k,y*k)};
  if(far){tag('Seaview Field',51,46.6);tag('Whistling Dunes',50,21.2);tag('Shop',72,14.6);tag('Boats',58,14.6);tag('Inn',58,24.6);tag('Lighthouse',72.5,30);tag(S.gates.tide?'Tidepools':'Shallows',82,22);tag(S.gates.cliffs?'Lighthouse Cliffs':'Cliffs',65,8.4)}
  else{tag('Fields',11,46.6);tag('Greenhouse',28.5,49);tag('Kitchen',37,41.8);tag('Home',14,14.6);tag('Shop',29,14.6);tag('Orchard Lanes',7,23.6);tag('Humming Meadow',21,32.6);tag(S.gates.woods?'Bramblewood':'Brambles',13.5,6);tag(S.gates.isle?'Lily Isle':'Island',37.6,20.8);tag(S.gates.hollow?'Moon Hollow':'Dark hollow',36,7.5);if(S.tools.key||S.gates.coast)tag('Gate',41,32.6)}
  for(const l of LAND)if(!S.land[l.id]&&(l.id==='shore')===!!far)rr(g,(l.x0+.5)*k,(FENCE_Y+.5)*k,(l.x1-l.x0)*k,8*k,8,'rgba(255,246,230,.5)');
  if(far){if(S.gates.pale)tag('Greywater Isle',73,49.4);else if(S.ended2)tag('Fog',73,45)}
  if(fading())FADED.forEach((q,i)=>{if(!S.clues[i]){ell(g,q.x*k,q.y*k,11,11,PEN);ell(g,q.x*k,q.y*k,8,8,'#d8d4dc')}});
  for(const f of FOLK)if(f.quests[S.q[f.id]||0]||wantsMabel(f)){ell(g,f.x*k,f.y*k,11,11,'#4a2f5c');ell(g,f.x*k,f.y*k,8,8,'#ffd23f')}
  {const to=nextStep().to;if(to&&(to[0]>=W0)===!!far){petals(g,to[0]*k,to[1]*k,5,4,20,10,PEN,0,1);petals(g,to[0]*k,to[1]*k,5,3,16,7,'#ffd23f',0,1);ell(g,to[0]*k,to[1]*k,6,6,'#ffd23f')}}
  ell(g,P.x*k,P.y*k,14,14,'#fff');ell(g,P.x*k,P.y*k,10,10,'#ef4f56')})}
function openMenu(){sheet('Settings',`<div class="row"><button id="mMute" class="plain">${S.mute?'Turn sound on':'Turn sound off'}</button><button id="mNew" class="plain">Start over</button></div><div class="tool"><h3>Difficulty: ${keen()?'challenging':'relaxed'}</h3><p>${keen()?'Plants give less warning before they look round, rare ones fight back, and gophers come in gangs and chew through wire.':'Plants give plenty of warning, lifts are generous, and gophers come one at a time.'}</p><button id="mMode" class="plain">Switch to ${keen()?'relaxed':'challenging'}</button></div><div class="tool"><h3>Quiet garden</h3><p>A separate, very big garden with no goals, no battles and nothing to protect. This game waits for you.</p><button id="mCozy" class="go">Visit the quiet garden</button></div><div class="row">${Saves.web?'<button id="mWho" class="plain">Change player</button>':''}<button id="mMove" class="plain">${Saves.web?'Back up or move':'Copy my save'}</button></div><p>Your game saves by itself. Your garden keeps growing while you are away.</p>${Saves.web?'':'<claude-share></claude-share>'}`,()=>{
  if(Saves.web)$('mWho').onclick=Saves.players;$('mMove').onclick=Saves.move;
  $('mCozy').onclick=()=>{shut();quiet()};$('mMode').onclick=()=>{S.mode=keen()?'easy':'keen';raid=0;save();hud();openMenu()};
  $('mMute').onclick=()=>{S.mute=!S.mute;save();openMenu()};
  $('mNew').onclick=e=>{const b=e.currentTarget;if(b.dataset.sure){const m=S.mode;G=null;raid=0;gNext=GOPHER.first;adopt({...fresh(S.gen+1),mode:m});save();rustles=[];shut();toast('A fresh start.')}else{b.dataset.sure=1;b.textContent='Tap again to erase this game'}}})}

// ---------- meeting a plant ----------
let M=null;
const dots=(n,m)=>'●'.repeat(n)+'○'.repeat(Math.max(0,m-n));
// You start a few steps behind it. Hold to creep closer while its back is turned, and freeze when it looks round.
// How close you are is how much it trusts you. M.look: away, warn (a rustle), look (staring) or by (you are beside it).
const sn=()=>keen()?SNEAK.keen:SNEAK.easy, some=([a,b])=>a+Math.random()*(b-a), habit=()=>HABITS[HABIT_OF[M.p.id]]||HABITS.dreamy;
const trustAt=n=>n>=1?3:n>=.66?2:n>=.33?1:0, aName=p=>/^[AEIOU]/.test(p.name)?'An '+p.name:'A '+p.name;
function meet(r){const p=PLANT[r.id],n=pal('calm')?SNEAK.head:0;rustles=rustles.filter(o=>o!==r);
  M={p,fade:r.fade,near:n,view:n,trust:trustAt(n),pat:sn().patience,max:sn().patience,mood:'wary',hop:0,state:'care',t:0,out:0,hold:false,look:'away',left:0,turn:0,treat:1,step:0,pad:0,seen:0};M.left=some(habit().away)+.6;
  stop();sfx.rustle();$('meet').hidden=false;$('hud').hidden=true;$('mDone').hidden=$('mLift').hidden=true;$('mCare').hidden=false;$('mName').textContent=r.fade!==undefined?'Faded '+p.name:S.seen[p.id]?p.name:'Who is this?';meetSize();
  $('mText').textContent=r.fade!==undefined?'All its colour is gone, and it is badly frightened. Go gently.':`${S.seen[p.id]?aName(p):'A shy new plant'}, looking the other way.`;
  $('mCare').innerHTML='<button id="bSneak" class="go">Hold to sneak</button><button class="lift" id="bLift"></button><button id="bTreat">Toss a treat</button>';
  const b=$('bSneak'),off=()=>{if(M)M.hold=false};b.onpointerdown=e=>{e.preventDefault();if(M){M.hold=true;try{b.setPointerCapture(e.pointerId)}catch{}}};b.onpointerup=b.onpointercancel=b.onlostpointercapture=b.onblur=off;b.oncontextmenu=e=>e.preventDefault();
  b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(M)M.hold=true}};b.onkeyup=off;b.focus({preventScroll:true});$('bLift').onclick=lift;$('bTreat').onclick=treat;pips();
  if(!S.sneaks){S.sneaks=1;save();sneakHelp()}}
function turnTo(k,t,s){M.look=k;M.left=t;if(s)$('mText').textContent=s}
function lookAway(s){turnTo('away',some(habit().away),s||'It has turned away again.')}
function setNear(n){M.near=Math.max(0,Math.min(1,n));const t=trustAt(M.near);if(t!==M.trust){if(t>M.trust)sfx.pop();M.trust=t}pips()}
function sneak(dt){if(sheetOpen){M.hold=false;return}if(M.look==='by')return;const h=habit(),c=sn();M.left-=dt;
  if(M.look==='look'){M.seen+=dt;if(M.hold&&M.seen>c.grace&&!M.caught){M.caught=true;M.pat--;M.hop=1;sfx.no();setNear(M.near-c.caught);
      if(M.pat<=0)return flee('It saw you once too often, and burrows away.');$('mText').textContent='It saw you move! It shuffles away from you.';M.left=Math.max(M.left,.9)}}
  if(M.left<=0){
    if(M.look==='away'){turnTo('warn',h.warn*c.warn*c.rush[M.p.rare],'It heard something...');sfx.rustle()}
    else if(M.look==='warn'){if(Math.random()<h.fake)lookAway('It was nothing. It did not turn round.');else{turnTo('look',some(h.look),'It is looking! Keep still.');M.seen=0;M.caught=false;note(N(12),.12,.08,'square')}}
    else lookAway()}
  if(M.hold&&!(M.look==='look'&&(M.seen>c.grace||M.caught))){setNear(M.near+c.pace*dt);M.step+=dt*7;if((M.pad+=dt)>.42){M.pad=0;sfx.step()}
    if(M.near>=1){M.look='by';M.hold=false;M.hop=1;M.mood='happy';sfx.yes();$('mText').textContent='You are right beside it, and it trusts you completely. Lift it now, and a friend will come along too.';pips();$('bLift').focus({preventScroll:true})}}}
function treat(){if(!M||M.state!=='care'||!M.treat||M.look==='by')return;M.treat=0;const known=S.seen[M.p.id];sfx.pop();M.toss=0;
  turnTo('away',known?SNEAK.favourite:SNEAK.treat,known?`You toss ${CARE[M.p.fav].toss}. Its favourite! It cannot look away.`:'You toss a treat. It turns to see what that was.');pips()}
const pullsFor=()=>(keen()?KEEN.pulls[M.p.rare]:1)+WARY.pulls[M.trust], missCost=()=>(keen()?KEEN.miss[M.p.rare]:1)+WARY.miss[M.trust];
function pips(){const n=pullsFor(),b=$('bLift');if(b){b.textContent=M.trust>2?'Lift it out':`Grab it, ${n} pull${n>1?'s':''}`;$('bSneak').disabled=M.trust>2;$('bTreat').disabled=!M.treat||M.trust>2}$('mTrust').textContent=dots(M.trust,3);$('mPat').textContent=dots(Math.max(0,M.pat),M.max);$('mTrust').setAttribute('aria-label',M.trust+' of 3');$('mPat').setAttribute('aria-label',M.pat+' of '+M.max)}
function lift(){if(!M||M.state!=='care')return;M.hold=false;M.mood=M.trust>2?'happy':'wary';if(!M.pulled)M.pulls=pullsFor();M.state='lift';M.t=0;const hd=keen(),w=hd?KEEN.green[M.p.rare]*KEEN.trust[M.trust]*(M.pulled?.85:1)+(S.tools.trowel?KEEN.help:0)+(pal('steady')?KEEN.help:0):LIFT.green[M.trust]*LIFT.size[M.p.rare]+((S.tools.trowel?LIFT.trowel:0)+(pal('steady')?.045:0))*M.trust/3;M.w=w;M.drift=hd?KEEN.drift[M.p.rare]:0;M.z0=.08+M.drift+Math.random()*(.84-w-M.drift*2);M.z=M.z0;$('zone').style.left=M.z*100+'%';$('zone').style.width=w*100+'%';$('mCare').hidden=true;$('mLift').hidden=false;$('mText').textContent=M.pulls>1?`It is holding on tight. Press on the green ${M.pulls} times in a row.`:'Press when the marker is on the green to lift it, roots and all.';$('bStop').focus({preventScroll:true})}
const markAt=(t=M.t)=>{const u=(Math.max(0,t)*(keen()?KEEN:LIFT).speed[M.p.rare]*WARY.rush[M.trust])%2;return u<1?u:2-u};
const zoneAt=t=>M.z0+Math.sin(t*1.7)*M.drift, inZone=t=>{const m=markAt(t),z=zoneAt(t),e=keen()?.008:.015;return m>=z-e&&m<=z+M.w+e};
// Judged on the press, not the release. What the player saw is a few frames old by the time the
// press arrives, so any marker position from the last 50 ms (35 when challenging) counts.
function pull(){if(!M||M.state!=='lift'||M.t<.2)return;const past=(keen()?[0,.018,.035]:[0,.025,.05]).map(d=>M.t-d),at=past.find(inZone),m=at===undefined?undefined:markAt(at);
  M.hit=m!==undefined;M.state='stopped';M.wait=.55;$('mark').style.left=(M.hit?m:markAt(past[0]))*100+'%';$('bar').className=M.hit?'hit':'miss';$('bStop').textContent=M.hit?'Got it!':'Missed'}
function settle(){$('mLift').hidden=true;$('bar').className='';$('bStop').textContent='Lift now';
  if(M.hit&&--M.pulls>0){M.pulled=1;M.mood='wary';M.hop=1;M.state='care';sfx.yes();lift();$('mText').textContent=M.pulls>1?`It is coming loose! ${M.pulls} more.`:'It is nearly out, and pulling back! One more.';return}
  if(M.hit){const id=M.p.id,first=!S.seen[id];S.seen[id]=(S.seen[id]||0)+1;const pals=M.trust>2?WARY.friends:0;S.bag[id]=(S.bag[id]||0)+1+pals;if(S.track===id)S.track=null;M.state='won';M.mood='happy';M.hop=1;sfx.win();$('mName').textContent=M.p.name;$('mText').textContent=(first?`You found ${M.p.name}! `:`${M.p.name} hops into your bag. `)+(pals?'It trusts you so much that a friend came along. That makes 2 for your bag. ':'')+(first||!pals?M.p.note:'');if(M.fade!==undefined){S.clues[M.fade]=1;S.parts.bell=(S.parts.bell||0)+1;$('mText').textContent=FADED[M.fade].say+' It goes home with you.'}$('mDone').hidden=false;$('mDone').focus({preventScroll:true});save()}
  else{M.pat-=missCost();M.pulled=0;M.mood='wary';sfx.no();pips();if(M.pat<=0)return flee('The roots slip free and it dives underground.');M.state='care';$('mCare').hidden=false;setNear(M.near-SNEAK.miss);turnTo('look',1.2,'Missed! It pulls free and shuffles away. Keep still.');M.seen=0;M.caught=false}}
function sneakHelp(){const n=S.seen[M.p.id],h=habit();sheet('Sneaking up',`<div class="tool have"><h3>Creep and freeze</h3><p>Hold the button to creep closer while its back is turned. It rustles before it looks round. Let go and keep still until it turns away.</p></div><div class="tool"><h3>Trust</h3><p>The closer you get, the more it trusts you. Grab it whenever you like, but from far away it takes several good pulls in a row. Get right beside it for one easy pull, and a friend comes along too.</p></div><div class="tool"><h3>Patience</h3><p>Being seen moving uses 1, and so does a missed pull${keen()&&KEEN.miss[M.p.rare]>1?` (${KEEN.miss[M.p.rare]} with this plant)`:''}. A miss with no trust uses 1 more. When it runs out, the plant burrows away.</p></div>${n?`<p><b>${h.name}.</b> ${h.tip} Its favourite treat is ${CARE[M.p.fav].toss}.</p>`:'<p>You can toss one treat to make it look away. Once you have caught a kind, you know its habits and its favourite treat.</p>'}`)}
$('mHelp').onclick=()=>{if(M&&M.state==='care'&&!sheetOpen)sneakHelp()};
function flee(s){M.state='gone';$('mCare').hidden=$('mLift').hidden=true;$('mText').textContent=s+(M.fade!==undefined?' It has not gone far. Try again when you are ready.':' There will be others.');$('mDone').hidden=false;$('mDone').focus({preventScroll:true})}
function leave(){if(!M)return;const won=M.state==='won',id=M.p.id;const last=won&&M.fade!==undefined&&S.clues.every(Boolean);M=null;$('meet').hidden=true;$('hud').hidden=false;hud();
  if(last){setLook();toast('Three pieces of silver, and they fit together. It looks like a bell.')}
  if(won&&found(S)===1&&S.seen[id]===1)toast('Take it home and plant it in a bed beside your house.');
  if(won&&id==='beaconbloom'&&!S.ended2){S.ended2=true;save();sheet('The lighthouse is lit',`${pic(id,0,'class="big" data-w="200" data-h="210"')}<p>The Beaconbloom opens, and far below the great lamp catches. Boats turn for home. In Tidewick, somebody starts to cheer.</p><p>That is the end of the second chapter. But the light reaches a long way out to sea, and somebody else has seen it.</p>`)}
  if(won&&id==='moonbell'&&!S.ended){S.ended=true;save();sheet('The Moonbell rings',`${pic('moonbell',0,'class="big" data-w="200" data-h="210"')}<p>All over Fernwhistle, windows open. You have found the rarest flower in Moon Hollow, and the whole town heard it.</p><p>That is the end of the first chapter. Beyond the old gate at the east end of Humming Meadow lies another town, Tidewick. You will need a key.</p>`)}}
const mc=$('meetArt'),mg=mc.getContext('2d');function meetSize(){mc.width=vw*dpr;mc.height=vh*dpr}
const SCENE={lanes:['#ffe2b8','#ffc58a','#8ccf6e','#5fae55'],meadow:['#bfe9f2','#ffe9a8','#b4d95c','#7fb443'],woods:['#a9dcc0','#5fae8c','#3f8f63','#256e55'],isle:['#b9ecf0','#6cc7d6','#74cfa2','#3f9b7c'],hollow:['#241d52','#4a3f94','#4a4a9c','#2b2766'],dunes:['#bfeaf2','#ffeec2','#ecd392','#cdb463'],tide:['#c3eef0','#8fd6dc','#e6d3a0','#3f9d8c'],cliffs:['#cfe6f7','#f4f0e0','#b7c99a','#7f9f6a'],pale:['#dedbe4','#efedf2','#c9c5d0','#a09ca8'],bright:['#cfe6f7','#ffe3ea','#bcdca0','#7fae6c']};
const scene=a=>SCENE[a==='pale'&&World.bright?'bright':a];
function paintMeet(dt){let [s1,s2,g1,g2]=scene(M.p.area);const c=mg,nt=M.p.area==='hollow'?0:night();if(nt>.05)[s1,s2,g1,g2]=[mix(s1,nt*.8,'#1c1a4a'),mix(s2,nt*.65,'#3a3478'),mix(g1,nt*.5,'#1c1a4a'),mix(g2,nt*.55,'#1c1a4a')];M.t+=dt;M.hop=Math.max(0,M.hop-dt*2);if(M.state==='care')sneak(dt);const ease=1-Math.exp(-dt*6);M.view+=((M.state==='care'?M.near:1)-M.view)*ease;const faced=M.state!=='care'||M.look==='look'||M.look==='by'?1:0;M.turn+=Math.sign(faced-M.turn)*Math.min(Math.abs(faced-M.turn),dt*7);c.setTransform(dpr,0,0,dpr,0,0);  const box=$('meetBox').getBoundingClientRect().top,base=box-Math.min(70,box*.12),dark=M.p.area==='hollow'||nt>.5;
  backdrop(c,M.p.area,[s1,s2,g1,g2],vw,vh,base*.62);if(dark)ell(c,vw*.78,base*.42,46,46,dark?'#e4eaff':'#fff6d0');if(dark)ell(c,vw*.78+16,base*.42-8,40,40,mix(s1,.3,s2));
  const K=Math.min(2.6,(base-120)/115,vw/140),e=.3+.7*M.view**1.4,k=K*e,y=base*.7+(base*.3)*(M.view**1.2);
  // clumps of grass slide past as you creep, far to near
  const tuft=(x,y,s,i)=>{c.save();c.translate(x,y);c.scale(s,s);c.transform(1,0,Math.sin(clock*1.5+i)*.07,1,0,0);OBJ.tuft(c,{area:lawn(M.p.area),v:(i*5%12+.5)/12});c.restore()};
  Paint.coarse=true;const G_=[];for(let i=0;i<9;i++){const u=(i/9+M.view*1.6)%1,side=i%2?1:-1;G_.push([base*.66+u*u*(base*.5),vw/2+side*(vw*(.16+(i*37%10)/34)+u*vw*.28),.35+u*.95,i])}
  G_.sort((a,b)=>a[0]-b[0]);for(const[Y,X,s,i]of G_)if(Y<=y)tuft(X,Y,s,i);
  patch(c,M.p.area,vw/2,y,Math.min(2.2,(base-120)/115,vw/170)*e);
  if(M.state==='gone')M.out=Math.min(1,M.out+dt*1.6);const up=M.state==='won'?Math.abs(Math.sin(clock*5))*16:Math.sin(M.hop*Math.PI)*24*e,warn=M.state==='care'&&M.look==='warn';
  c.save();c.beginPath();c.rect(0,0,vw,y+16*e);c.clip();c.translate(vw/2+(warn?Math.sin(clock*38)*2.4*e:0),y-up+M.out*k*130);const flip=Math.max(.1,Math.abs(1-2*M.turn));c.scale(k*flip,k);drawPlant(c,M.p.id,{t:clock,mood:M.turn>.5?M.mood:'away',fade:M.fade!==undefined&&M.state!=='won'});c.restore();
  if(M.state==='care'&&(warn||M.look==='look')){const s=.7+e*.6,X=vw/2+k*52,Y=Math.max(130,y-k*96);c.font=`700 ${Math.round(46*s)}px Gaegu, Nunito, sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#fffdf6';c.strokeText(warn?'?':'!',X,Y);c.fillStyle=warn?PEN:'#d25a49';c.fillText(warn?'?':'!',X,Y)}
  for(const[Y,X,s,i]of G_)if(Y>y)tuft(X,Y,s,i);
  if(M.toss!==undefined&&(M.toss+=dt)<1){const u=M.toss,X=vw*.3+(vw*.36+k*20)*u,Y=base-(base-y+20)*u-Math.sin(u*Math.PI)*90;petals(c,X,Y,5,0,11,5,PEN,u*9);petals(c,X,Y,5,0,9,4,'#f8dfa0',u*9)}
  if(M.state!=='gone'&&M.state!=='won'){const s=Math.min(1.7,Math.max(1,K*.75)),low=M.hold?.9:.82;c.save();c.translate(vw/2-Math.max(k*58,vw*.17),base+30);c.scale(s,s*low);drawPerson(c,{dir:3,step:M.step,...look(),pack:1});c.restore()}Paint.coarse=false;
  for(let i=0;i<14;i++)tuft((i+.5)/14*vw,base+58+(i*37%14),1.25,i);
  if(S.rain.on&&M.p.area!=='hollow')drops(c);
  if(M.state==='won')for(let i=0;i<10;i++){const a=i/10*TAU+clock,r=K*70+Math.sin(clock*4+i)*8;petals(c,vw/2+Math.cos(a)*r,base-K*48+Math.sin(a)*r*.8,5,0,9,3.4,i%2?'#ffd23f':'#fff',a)}
  if(M.state==='lift'){$('mark').style.left=markAt()*100+'%';if(M.drift){M.z=zoneAt(M.t);$('zone').style.left=M.z*100+'%'}}if(M.state==='stopped'&&(M.wait-=dt)<=0)settle()}

// ---------- raising plants: levels, spares and evolving ----------
// Every kind you have met has one level, shared by all of that kind. Spares in your bag teach it.
const START={xp:xpFor(BATTLE.startLv),f:0}, pw=id=>S.pw[id]||START, own=id=>S.pw[id]??={...START};
const formOf=id=>pw(id).f, lvl=id=>lvOf(pw(id).xp), rareOf=id=>PLANT[id].rare;
const nextForm=id=>BATTLE.evolve[formOf(id)], evoPlan=id=>{const e=nextForm(id);if(!e)return null;
  // everything it takes from here: spares to teach it up to the level, then spares to evolve
  const learn=Math.max(0,Math.ceil((xpFor(e.lv)-pw(id).xp)/BATTLE.spareXp[rareOf(id)])),need=e.spares[rareOf(id)],have=S.bag[id]||0;return{lv:e.lv,learn,need,have,total:learn+need,missing:Math.max(0,learn+need-have)}}, canEvolve=id=>evoPlan(id)?.missing===0;
const typeTag=t=>`<span class="type" style="background:${TYPES[t].color}">${TYPES[t].name}</span>`;
const beats=t=>TYPES[RING[(RING.indexOf(t)+1)%5]].name, fears=t=>TYPES[RING[(RING.indexOf(t)+4)%5]].name;
function team(){S.team=S.team.filter(id=>S.seen[id]).slice(0,3);if(!S.team.length)S.team=PLANTS.filter(p=>S.seen[p.id]).sort((a,b)=>lvl(b.id)-lvl(a.id)||b.rare-a.rare).slice(0,3).map(p=>p.id);return S.team}
const byReady=(a,b)=>canEvolve(b)-canEvolve(a)||lvl(b)-lvl(a), metIds=()=>PLANTS.filter(p=>S.seen[p.id]).map(p=>p.id);
// a card in the team list: ready to evolve, on its way (the bar), or fully grown
const teamCard=id=>{const q=evoPlan(id);return `<button class="card ${canEvolve(id)?'ready':''}" data-id="${id}">${pic(id)}${formName(id,formOf(id))}<small>Level ${lvl(id)}</small>${!q?'<small class="grown">Fully grown</small>':q.missing?`<span class="bar" role="img" aria-label="${q.have} of ${q.total} spares to evolve"><i style="width:${q.have/q.total*100}%"></i></span>`:'<span class="evo">Evolve</span>'}</button>`};
function openTeam(){if(!found(S))return sheet('Your team','<p>Meet a plant in the rustling grass first. Then it can join your battle team.</p>');
  S.fights||=1;hud();const t=team(),rib=FOLK.filter(f=>S.wins[f.id]).length,rest=metIds().filter(id=>!t.includes(id)).sort(byReady),ready=rest.filter(canEvolve),others=rest.filter(id=>!canEvolve(id));
  sheet('Your team',`<div class="trio">${t.map(teamCard).join('')}</div>
  ${ready.length?`<h3>Ready to evolve</h3><div class="grid">${ready.map(teamCard).join('')}</div>`:''}
  ${others.length?`<h3>${ready.length?'Still growing':'Everyone else'}</h3>${others.some(evoPlan)?'<p>The bar fills up as you collect spares of a plant.</p>':''}<div class="grid">${others.map(teamCard).join('')}</div>`:''}
  <details><summary>Ribbons: ${rib} of ${FOLK.length}</summary><p>Talk to a neighbour to battle them. Out in the wild, a red mark over rustling grass means that plant wants a battle.</p><ul>${FOLK.filter(f=>S.far||f.x<W0).map(f=>`<li class="${S.wins[f.id]?'ok':''}">${f.name}, level ${rivalTeam(f.id,S.wins[f.id]||0,!keen()).at(-1).lv}</li>`).join('')}</ul></details>
  <details><summary>What beats what</summary><p>${RING.map(k=>TYPES[k].why).join(' ')}</p></details>`,()=>$('shBody').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>train(b.dataset.id)))}
// One plant on one screen: what it is, what it can become, and one button that does it.
function train(id,open){const p=PLANT[id],w=pw(id),L=lvl(id),f=w.f,q=evoPlan(id),n=S.bag[id]||0,t=team(),inT=t.includes(id),ty=KIN[id][0],me=Battle.fighter(id,L,f),top=L>=BATTLE.maxLv,a=xpFor(L),z=xpFor(L+1),cost=q?q.missing*SEED[p.rare]:0;
  const order=[...t,...metIds().filter(k=>!t.includes(k)).sort(byReady)],at=order.indexOf(id),turn=d=>order[(at+d+order.length)%order.length],s=(k,w)=>`${k} ${w}${k===1?'':'s'}`;
  sheet(formName(id,f),`<div class="become"><button id="prev" class="plain" aria-label="Previous plant">‹</button><div class="now">${pic(id)}<small>Level ${L}</small></div>${q?`<span class="to" aria-hidden="true">›</span><div class="next"><canvas data-p="${id}" data-f="${f+1}" ${q.missing?'data-un="1"':''}></canvas><small>${KIN[id][f+1]}</small></div>`:''}<button id="next" class="plain" aria-label="Next plant">›</button></div>
  ${q?`<div class="tool evolve ${q.missing?'':'have'}"><div class="count"><h3>Spares in your bag</h3><b>${Math.min(q.have,q.total)} of ${q.total}</b></div><div class="bar"><i style="width:${Math.min(1,q.have/q.total)*100}%"></i></div><p>${q.learn?`${q.learn} to teach it up to level ${q.lv}${q.need?`, and ${q.need} to evolve`:''}. Battles raise its level too.`:'Its level is high enough. It only needs spares.'}</p>
    ${q.missing?`<button class="go" id="buy" ${S.petals>=cost?'':'disabled'}>Buy the missing ${q.missing} for ${cost} petals</button><p>${p.from?`Or let a ${PLANT[p.from[0]].name} and a ${PLANT[p.from[1]].name} bloom side by side again.`:`Or catch more ${IN[p.area]}${p.when?', '+WHEN[p.when]:''}.`}</p>`:`<button class="go" id="evo">Evolve into ${KIN[id][f+1]}</button>`}</div>`:`<div class="tool have"><h3>Fully grown</h3><p>This is its grandest form.</p></div>`}
  <div class="row"><button id="join" class="plain">${inT?'Take out of the team':'Add to the team'}</button><button id="back" class="plain">All plants</button></div>
  <details ${open?'open':''}><summary>Level, strength and moves</summary>${top?'<p>Level 30, the highest there is.</p>':`<div class="bar"><i style="width:${(w.xp-a)/(z-a)*100}%"></i></div>`}<p>${typeTag(ty)} Strong against ${beats(ty)}, weak against ${fears(ty)}. ${me.max} health, ${Math.round(me.atk)} strength.</p>
  ${top?'':`<p>You have ${s(n,'spare')}. Teaching with them raises its level.</p><div class="row"><button class="plain" id="one" ${n?'':'disabled'}>Teach with 1</button><button class="plain" id="all" ${n>1?'':'disabled'}>Teach with all ${n>1?n:''}</button></div>`}
  ${Battle.moves(me).map(m=>`<p><b>${m.name}</b> ${m.cost?`(${m.cost} sap)`:'(free)'}. ${m.does}</p>`).join('')}</details>`,()=>{
   $('back').onclick=openTeam;$('prev').onclick=()=>train(turn(-1));$('next').onclick=()=>train(turn(1));$('prev').disabled=$('next').disabled=order.length<2;
   const learn=k=>{if(!teach(id,k))return;save();const y=$('shBody').scrollTop;train(id,1);$('shBody').scrollTop=y};
   if($('one')){$('one').onclick=()=>learn(1);$('all').onclick=()=>learn(S.bag[id]||0)}
   if($('buy'))$('buy').onclick=()=>{const q=evoPlan(id),c=q?q.missing*SEED[p.rare]:0;if(!c||S.petals<c)return;S.petals-=c;S.bag[id]=(S.bag[id]||0)+q.missing;sfx.yes();save();hud();train(id)};
   if($('evo'))$('evo').onclick=()=>{const q=evoPlan(id);if(!q||q.missing)return;teach(id,q.learn);S.bag[id]-=q.need;own(id).f++;sfx.win();save();hud();const nm=KIN[id][f+1];sheet(`It became ${nm}!`,`${pic(id,0,'class="big" data-w="200" data-h="210"')}<p>${formName(id,f)} shakes out new leaves, and the whole garden turns to look. ${f?'This is its grandest form.':`It has learned ${TYPES[ty].great}.`} Its blooms pay more petals too.</p><button class="go" id="ok">Wonderful</button>`,()=>$('ok').onclick=()=>metIds().some(canEvolve)?openTeam():train(id))};
   $('join').onclick=()=>{const t=team();if(inT){if(t.length<2){$('join').textContent='A team needs one plant';return}S.team=t.filter(x=>x!==id)}else if(t.length>2)return swapIn(id);else S.team=[...t,id];sfx.pop();save();train(id)}})}
// spares teach a plant: returns how many it took
function teach(id,k){const o=own(id),was=lvl(id);let u=0;while(k-->0&&S.bag[id]>0&&lvl(id)<BATTLE.maxLv){S.bag[id]--;o.xp+=BATTLE.spareXp[rareOf(id)];u++}if(u)lvl(id)>was?sfx.win():sfx.yes();return u}
function swapIn(id){sheet('Your team is full',`<p>Who should ${formName(id,formOf(id))} replace?</p><div class="trio">${team().map(k=>`<button class="card" data-id="${k}">${pic(k)}${formName(k,formOf(k))}<small>Level ${lvl(k)}</small></button>`).join('')}</div><button id="back" class="plain">Never mind</button>`,()=>{$('back').onclick=()=>train(id);$('shBody').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{S.team=S.team.map(k=>k===b.dataset.id?id:k);sfx.yes();save();openTeam()})})}

// ---------- battles ----------
let B=null;const fc=$('fightArt'),fg=fc.getContext('2d');
function fightSize(){fc.width=vw*dpr;fc.height=vh*dpr}
const me=()=>B.mine[B.i], foe=()=>B.foes[B.j], isMine=f=>B.mine.includes(f), rival=()=>B.folk?B.folk.name:'The wild plant';
const called=f=>isMine(f)?`Your ${f.name}`:B.folk?`${B.folk.name}'s ${f.name}`:`The wild ${f.name}`;
function turnTag(side){B.turn=side==='theirs'?1:side?0:-1;$('fText').className=side==='pick'?'mine':side}
function wildFight(r){stop();rustles=rustles.filter(o=>o!==r);const[a,b]=BATTLE.wild[r.area]||[4,6],lv=Math.max(2,a+Math.floor(Math.random()*(b-a+1))-(keen()?0:BATTLE.easier));
  prep({foes:[Battle.fighter(r.id,lv,formAt(lv),keen()?BATTLE.boldHp:1)],wild:r.id,area:r.area,hello:`A bold ${formName(r.id,formAt(lv))} jumps out and wants a battle!`})}
function rivalFight(f){prep({foes:rivalTeam(f.id,S.wins[f.id]||0,!keen()),folk:f,area:f===VESPER?'pale':f.x<W0?'meadow':'dunes',hello:`${f.name} sends out ${formName(RIVALS[f.id].team[0],rivalTeam(f.id,S.wins[f.id]||0,!keen())[0].form)}.`})}
// before a battle: who you face, and which three plants go in what order
const strongOn=(id,foes)=>foes.filter(f=>match(KIN[id][0],f.type)>1), weakTo=(id,foes)=>foes.filter(f=>match(f.type,KIN[id][0])>1);
// level counts most; a good match is worth about three levels, and beating the first rival is worth a little more
const suit=(id,foes)=>lvl(id)+formOf(id)*2+(strongOn(id,foes).length-weakTo(id,foes).length)*3/foes.length;
function suggest(foes){const L=PLANTS.filter(p=>S.seen[p.id]).map(p=>p.id),t=L.sort((a,b)=>suit(b,foes)-suit(a,foes)).slice(0,3),lead=id=>suit(id,foes)+(match(KIN[id][0],foes[0].type)-match(foes[0].type,KIN[id][0]))*3;return t.sort((a,b)=>lead(b)-lead(a))}
function prep(o,slot=0,y=0){const t=team(),n=o.foes.length;
  const tip=id=>{const g=strongOn(id,o.foes),w=weakTo(id,o.foes),say=(L,word)=>L.length?`<small class="${word}">${word==='good'?'Strong':'Weak'} vs ${n===1||L.length===n?(n===1?'it':'all'):L.map(f=>f.name).join(', ')}</small>`:'';return say(g,'good')+say(w,'bad')};
  const card=(id,k)=>`<button class="card ${k===slot?'on picked':''}" data-${k===undefined?'id':'slot'}="${k===undefined?id:k}" ${k===undefined?'':`aria-pressed="${k===slot}"`}>${k===undefined?'':`<small><b>${['Goes first','Second','Third'][k]}</b></small>`}${pic(id)}${formName(id,formOf(id))}<small>Level ${lvl(id)}</small>${typeTag(KIN[id][0])}${tip(id)}</button>`;
  const rest=PLANTS.filter(p=>S.seen[p.id]&&!t.includes(p.id)).map(p=>p.id).sort((a,b)=>suit(b,o.foes)-suit(a,o.foes));
  sheet(o.folk?`Battle ${o.folk.name}`:'Wild battle',`<div class="versus"><h3>${o.folk?`${o.folk.name}'s plants, in order`:'You are facing'}</h3><div class="trio">${o.foes.map(f=>`<div class="card"><canvas data-p="${f.id}" data-f="${f.form}"></canvas>${f.name}<small>Lv ${f.lv} ${typeTag(f.type)}</small></div>`).join('')}</div></div>
  <div class="ours"><h3>Your team</h3><div class="trio">${t.map(card).join('')}${t.length<3&&rest.length?`<button class="card un ${slot===t.length?'picked':''}" data-slot="${t.length}"><small><b>Empty place</b></small>Add a plant</button>`:''}</div><p>Tap one, then who it should trade with.</p><button id="best" class="plain">Suggest a team</button></div>
  ${rest.length?`<h3>Best of the rest</h3><div class="grid">${rest.map(id=>card(id)).join('')}</div>`:''}
  <div class="starter"><button id="begin" class="go">Start the battle</button></div>`,()=>{$('shBody').scrollTop=y;const again=k=>{save();prep(o,k,$('shBody').scrollTop)};
   $('begin').onclick=()=>{shut();startFight(o)};
   $('best').onclick=()=>{const was=S.team.join();S.team=suggest(o.foes);sfx.yes();save();prep(o);if(was===S.team.join())toast('This is already the best team I can see.')};
   $('shBody').querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const k=+b.dataset.slot;if(k!==slot&&k<t.length&&slot<t.length&&prep.tapped){[t[k],t[slot]]=[t[slot],t[k]];S.team=[...t];prep.tapped=false;sfx.yes();return again(k)}prep.tapped=!prep.tapped||k!==slot;sfx.pop();again(k)});
   $('shBody').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const T=[...t];T[Math.min(slot,T.length)]=b.dataset.id;S.team=T;prep.tapped=false;sfx.yes();prep(o,Math.min(2,slot),0);save()})})}
function startFight(o){prep.tapped=false;stop();setRake(false);S.fights++;B={...o,mine:team().map(id=>Battle.fighter(id,lvl(id),formOf(id))),i:0,j:0,queue:[],wait:0,phase:'say',pops:[],t:0,shots:[],fx:['',''],shake:[0,0],lunge:[0,0],sink:[0,0]};B.show=[me().hp,foe().hp];
  $('fight').hidden=false;$('hud').hidden=true;$('fDone').hidden=true;$('fMoves').innerHTML='';fightSize();sfx.rustle();cards();const go=()=>say([{text:o.hello,side:'theirs'},{text:`Go, ${me().name}!`,side:'mine'}],ask);if(S.coached)go();else{B.phase='coach';turnTag('');$('fText').textContent=o.hello;coach(()=>{S.coached=true;save();go()})}}
function coach(then){const ty=k=>`${typeTag(k)} beats ${typeTag(RING[(RING.indexOf(k)+1)%5])}`;sheet('How battles work',`<div class="tool have"><h3>Which plant is yours</h3><p>Yours is at the <b>bottom</b>, in the green box. The rival is at the top, in the red box.</p></div><div class="tool"><h3>Taking turns</h3><p>Pick one move. Then both plants act, one after the other. Wear out all the rival's plants before yours are worn out.</p></div><div class="tool"><h3>Sap is energy</h3><p><span class="sap">◆◆◇◇◇</span> You gain 1 sap every turn, or 2 when you use <b>Leaf Tap</b>, which is free. Strong moves spend sap. Tap to save up, then hit hard.</p></div><div class="tool"><h3>Types</h3><p>${RING.map(ty).join('<br>')}</p><p>A <b>yellow</b> move is extra strong against this rival.</p></div><button id="okay" class="go">${B.phase==='coach'?'Start the battle':'Back to the battle'}</button>`,()=>{$('okay').onclick=shut;B.resume=then})}
function cards(){const card=(f,hp,L,x)=>{const mine=isMine(f),left=L.map((q,k)=>(k===x?hp:q.hp)>0?'●':'○').join('');
    return `<p><span class="whose tag">${mine?'Your plant':B.folk?B.folk.name+"'s plant":'Wild plant'}</span>${L.length>1?`<span class="whose" aria-label="${left.split('●').length-1} plants left">${left}</span>`:''}</p><p><b class="nm">${f.name}</b>${typeTag(f.type)}</p><div class="hp ${hp<f.max*.3?'low':''}"><i style="width:${hp/f.max*100}%"></i></div><p><span>${B.fx[mine?0:1]||'Level '+f.lv}</span><span>${hp}/${f.max}</span></p>${mine?`<p class="sap" aria-label="${f.sap} sap"><b>Sap ${f.sap}</b><span>${'◆'.repeat(f.sap)}${'◇'.repeat(BATTLE.sap-f.sap)}</span></p>`:''}`};
  $('foeCard').innerHTML=card(foe(),B.show[1],B.foes,B.j);$('myCard').innerHTML=card(me(),B.show[0],B.mine,B.i)}
// play a list of messages one after another, then go on
function say(list,then){B.queue=list.slice();B.then=then;B.wait=0;B.phase='say';B.log=[];$('fSide').innerHTML='';$('fMoves').querySelectorAll('button').forEach(b=>b.disabled=true)}
function beat(){const e=B.queue.shift();if(!e){const f=B.then;B.then=null;B.phase='ask';f?.();return}
  $('fText').textContent=e.text;B.wait=1.1+e.text.length*.022;turnTag(e.side||(e.who?isMine(e.who)?'mine':'theirs':''));if(!e.who)return;const a=e.who===me()?0:1,b=e.on===me()?0:1;
  if((e.dmg||e.miss)&&!e.landed){B.lunge[a]=1;B.shots.push({a,b,t:0,f:TYPES[e.who.type].color,miss:e.miss});sfx.rustle();B.wait=.62;B.queue.unshift({...e,landed:1});return}
  if(e.dmg)$('fText').textContent+=` ${e.dmg} damage.`;
  if(e.dmg){B.show[b]=Math.max(0,B.show[b]-e.dmg);B.shake[b]=1;B.pops.push({s:b,t:0,text:'-'+e.dmg,f:e.m>1?'#ffd23f':'#fff'});note(e.m>1?150:210,.16,.12,'square');if(B.show[b]<=0){B.sink[b]=.001}}
  else if(e.heal!==undefined){B.show[b]=Math.min(e.on.max,B.show[b]+e.heal);B.pops.push({s:b,t:0,text:'+'+e.heal,f:'#c9f2a4'});sfx.yes()}else if(e.miss){B.pops.push({s:b,t:0,text:'Miss',f:'#fff'});note(500,.1,.06)}else{sfx.pop();B.pops.push({s:b,t:0,text:'★',f:'#ffd23f'})}cards()}
const alive=()=>B.mine.filter(f=>f.hp>0);
function ask(){const f=me(),o=foe();B.phase='ask';B.fx=[f,o].map(x=>Battle.effects(x).join(', '));cards();turnTag('pick');$('fText').textContent='Your move';
  $('fMoves').innerHTML=Battle.moves(f).map((m,k)=>{const x=m.type?match(m.type,o.type):1,d=Battle.guess(f,o,m);return `<button data-m="${k}" class="${x>1?'hot':''}" aria-label="${m.name}, ${d?d+' damage':m.short}${x>1?', strong':x<1?', weak':''}, ${m.cost?'costs '+m.cost+' sap':'free'}" ${m.cost>f.sap?'disabled':''}>${m.name}<small>${m.cost?`<i>${'◆'.repeat(m.cost)}</i>`:'Free,'} ${d?`${d} damage${x<1?', weak':''}`:m.short}</small></button>`}).join('');
  $('fSide').innerHTML=(alive().length>1?'<button data-m="swap">Swap</button>':'')+`<button data-m="run">${B.wild?'Leave':'Give up'}</button><button id="fHelp" aria-label="How battles work">?</button>`;$('fHelp').onclick=()=>{if(B&&!sheetOpen)coach(()=>{})};
  $('fightBox').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>choose(b.dataset.m))}
function choose(k){if(!B||B.phase!=='ask')return;if(k==='run')return finish(false,true);if(k==='swap')return pickNext(false);
  const mv=Battle.moves(me())[+k];if(!mv||mv.cost>me().sap)return;round(mv)}
function round(mv,first=[]){const theirs=Battle.choose(foe(),me(),keen()?.88:.45,Math.random);const L=Battle.turn(me(),foe(),mv,theirs).map(e=>({...e,text:(e.text.startsWith(e.who.name)?called(e.who)+e.text.slice(e.who.name.length):e.text)+(e.heal!==undefined?` It gets back ${e.heal} health.`:'')}));say([...first,...L],after)}
function after(){if(foe().hp<=0){B.beaten=(B.beaten||0)+1;if(B.j+1>=B.foes.length)return say([{text:`${called(foe())} is worn out.`}],()=>finish(true));const was=called(foe());return say([{text:`${was} is worn out.`}],()=>{if(me().hp<=0&&!alive().length)return finish(false);B.j++;B.show[1]=foe().hp;B.sink[1]=0;cards();B.fx[1]='';say([{text:`${B.folk.name} sends out ${foe().name}.`,side:'theirs'}],()=>me().hp<=0?pickNext(true):ask())})}
  if(me().hp<=0){if(!alive().length)return say([{text:`${called(me())} is worn out.`}],()=>finish(false));return say([{text:`${called(me())} is worn out.`}],()=>pickNext(true))}ask()}
function pickNext(must){$('fText').textContent=must?'Who goes next?':'Swap to who? Your rival gets a free hit.';B.phase='ask';turnTag('pick');
  $('fMoves').innerHTML=B.mine.map((f,k)=>k===B.i||f.hp<=0?'':`<button class="pick" data-k="${k}">${`<canvas data-p="${f.id}" data-f="${f.form}"></canvas>`}<span>${f.name}</span><small>${f.hp}/${f.max}${match(f.type,foe().type)>1?', strong':match(foe().type,f.type)>1?', weak':''}</small></button>`).join('');$('fSide').innerHTML=must?'':'<button id="fBack">Back</button>';
  $('fMoves').querySelectorAll('canvas').forEach(c=>art(c));if($('fBack'))$('fBack').onclick=ask;
  $('fMoves').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(B.phase!=='ask')return;B.i=+b.dataset.k;B.show[0]=me().hp;B.sink[0]=0;cards();const go={text:`Go, ${me().name}!`,side:'mine'};must?say([go],ask):round(null,[go])})}
function finish(won,ran){turnTag('');const down=B.foes.slice(0,won?B.foes.length:B.beaten||0),xp=Math.round(won?Battle.spoils(B.foes):Battle.spoils(down)*.6+(ran?0:8)),out=[],ids=B.mine.map(f=>f.id);let petals=0,rib=0;B.phase='end';turnTag('');
  if(xp&&!(ran&&!down.length))for(const id of ids){const was=lvl(id);own(id).xp+=xp;const now=lvl(id),z=xpFor(now+1),a=xpFor(now),top=now>=BATTLE.maxLv;out.push(`<li><b>${formName(id,formOf(id))}</b><small>${top?'Top level':now>was?`Now level ${now}!`:`${z-pw(id).xp} to level ${now+1}`}</small><span class="bar"><i style="width:${top?100:(pw(id).xp-a)/(z-a)*100}%"></i></span></li>`)}
  if(won){sfx.win();if(B.wild){const id=B.wild;petals=4+foe().lv;S.seen[id]=(S.seen[id]||0)+1;S.bag[id]=(S.bag[id]||0)+2;S.fightWon=(S.fightWon||0)+1}else{const f=B.folk,w=S.wins[f.id]||0;petals=w?8+foe().lv:20+foe().lv*2;rib=!w&&f!==VESPER;S.wins[f.id]=w+1;if(f===VESPER&&S.vesper<2){S.vesper=2;B.truth=1}}S.petals+=petals}else sfx.no();
  $('fSide').innerHTML='';B.last=won&&rib&&FOLK.every(f=>S.wins[f.id]);
  $('fMoves').innerHTML=out.length?`<ul id="fLog" class="gain">${out.join('')}</ul>`:'';$('fText').textContent=[won?(B.wild?`You won! Two ${PLANT[B.wild].name}s hop into your bag.`:`You beat ${B.folk.name}!${rib?' Here is your ribbon.':''}`):ran?'You step back from the battle.':'You lost this one, but nothing is gone.',petals?`You earn ${petals} petals.`:'',out.length?`Each plant gains ${xp} experience.`:''].filter(Boolean).join(' ');$('fDone').hidden=false;$('fDone').focus({preventScroll:true});save()}
function leaveFight(){if(!B||B.phase!=='end')return;const ready=B.mine.find(f=>canEvolve(f.id)),last=B.last,truth=B.truth;B=null;$('fight').hidden=true;$('hud').hidden=false;hud();
  if(truth)sheet('Vesper',rainbow());
  else if(last)sheet('Champion of both towns',`<div class="trio">${team().map(id=>`<div class="card on">${pic(id)}${formName(id,formOf(id))}</div>`).join('')}</div><p>Six ribbons, one very proud garden. Everyone you beat is already training for the rematch, and they get stronger every time you win.</p>`);
  else if(ready)toast(`${ready.name} is ready to evolve. Open Team to see.`)}
// Two rows, rival above and you below. Each row holds a plant and its own card, so nothing can overlap.
function stage(){$('fight').classList.toggle('tight',vh<470);const r=$('fightBox').getBoundingClientRect(),W=Math.min(vw,640),X=(vw-W)/2,H=r.top,h=(H-24)/2;
  const rows=[{x:X+8,y:16+h,w:W-16,h},{x:X+8,y:8,w:W-16,h}],cw=Math.min(280,Math.max(176,(W-16)*.56));
  rows.forEach((q,s)=>{const el=$(s?'foeCard':'myCard'),room=q.w-cw-8;el.style.width=cw+'px';el.style.left=(s?q.x+8:q.x+q.w-cw-8)+'px';el.style.top=q.y+Math.max(4,(h-el.offsetHeight)/2)+'px';q.k=Math.max(.3,Math.min(2.1,(h-16)/136,room/128));q.px=s?q.x+q.w-room/2:q.x+room/2;q.py=q.y+h/2+62*q.k});return{rows,top:H,X,W}}
function paintFight(dt){const c=fg;B.t+=dt;if(B.phase==='say'&&!sheetOpen&&(B.wait-=dt)<=0)beat();if(!B)return;
  let[s1,s2,g1,g2]=scene(B.area);const nt=B.area==='hollow'?0:night();if(nt>.05)[s1,s2,g1,g2]=[mix(s1,nt*.8,'#1c1a4a'),mix(s2,nt*.65,'#3a3478'),mix(g1,nt*.5,'#1c1a4a'),mix(g2,nt*.55,'#1c1a4a')];
  const st=stage(),spots=st.rows.map(q=>[q.px,q.py,q.k]),k0=1,mid=st.rows[0].y-4;c.setTransform(dpr,0,0,dpr,0,0);backdrop(c,B.area,[s1,s2,g1,g2],vw,vh,mid*.6);
  for(const s of[1,0]){$(s?'foeCard':'myCard').classList.toggle('turn',B.turn===s);patch(c,B.area,...spots[s],B.turn===s)}
  for(const s of[1,0]){const[x,y,z]=spots[s],f=s?foe():me(),k=k0*z*(f.form>1?.84:1),dir=s?-1:1;for(const q of['shake','lunge'])B[q][s]=Math.max(0,B[q][s]-dt*3);if(B.sink[s]>0)B.sink[s]=Math.min(1,B.sink[s]+dt*1.8);
    if(B.sink[s]>=1)continue;const l=Math.sin(B.lunge[s]*Math.PI)*28,h=B.shake[s]?Math.sin(B.shake[s]*30)*7*B.shake[s]:0;
    c.save();c.beginPath();c.rect(0,0,vw,y+8*k);c.clip();c.translate(x+dir*l+h,y-l*.4+B.sink[s]*110*k);c.scale(k,k);drawPlant(c,f.id,{t:clock+s*2,form:f.form,mood:B.shake[s]>.05||B.sink[s]?'wary':'happy'});c.restore();
    if(f.guard)line(c,'rgba(255,255,255,.75)',4,`M${x-46*k} ${y-10*k}Q${x-56*k} ${y-70*k} ${x} ${y-112*k}Q${x+56*k} ${y-70*k} ${x+46*k} ${y-10*k}`)}
  for(const q of B.shots){q.t+=dt/.55;const A=spots[q.a],Z=spots[q.b],u=Math.min(1,q.t),far=q.miss?1.25:1;for(let i=0;i<6;i++){const v=Math.max(0,u-i*.05)*far,x=A[0]+(Z[0]-A[0])*v,y=A[1]-60*k0*A[2]+(Z[1]-55*k0*Z[2]-A[1]+60*k0*A[2])*v-Math.sin(v*Math.PI)*46;petals(c,x,y,5,0,(17-i*1.7)*k0,(7.4-i*.6)*k0,PEN,clock*9+i);petals(c,x,y,5,0,(15-i*1.7)*k0,(6-i*.6)*k0,i%2?'#fffaf0':q.f,clock*9+i)}}B.shots=B.shots.filter(q=>q.t<1.1);
  if(S.rain.on&&B.area!=='hollow')drops(c);
  c.font='700 38px Gaegu, Nunito, sans-serif';c.textAlign='center';c.lineJoin='round';for(const p of B.pops){p.t+=dt;const[x,y,z]=spots[p.s],Y=y-90*k0*z-p.t*46;c.globalAlpha=Math.max(0,1-p.t/1.1);c.lineWidth=7;c.strokeStyle=PEN;c.strokeText(p.text,x,Y);c.fillStyle=p.f;c.fillText(p.text,x,Y);c.globalAlpha=1}B.pops=B.pops.filter(p=>p.t<1.1)}
$('fightBox').onclick=e=>{if(B&&B.phase==='say'&&!e.target.closest('button'))B.wait=0};$('fDone').onclick=leaveFight;

// ---------- heads-up display ----------
// Each step of the story works out what is still missing: {text, to} with to = where to go, in tiles.
const reach=a=>!GATES.some(g=>g.id===a&&!S.gates[a])&&(!AREAS[a]?.coast||!!S.gates.coast);
const nearestOf=L=>L.reduce((b,q)=>!b||Math.hypot(q[0]-P.x,q[1]-P.y)<Math.hypot(b[0]-P.x,b[1]-P.y)?q:b,null);
const HOME=[14,19.4], BENCH=[16.5,19.6];
// the nearest grass where a plant you want could be: a rustle if there is one, any clump if not
function grassFor(ok){const r=rustles.filter(r=>!r.bold&&ok(PLANT[r.id])&&reach(r.area));if(r.length)return nearestOf(r.map(r=>[r.x,r.y]));
  const A=[...new Set(PLANTS.filter(p=>!p.from&&ok(p)&&reach(p.area)).map(p=>p.area))];return nearestOf(A.flatMap(a=>patchTiles[a].map(o=>[o.x,o.y])))}
const unmet=p=>!p.from&&!S.seen[p.id];
const sayPart=k=>PART_SAY[k]||'a '+PARTS[k].toLowerCase(), giver=k=>FOLK.find(f=>f.quests.some(q=>q.give?.[k])), WANTS={spring:unmet,handle:unmet,rope:p=>p.id==='buttoncap',strap:p=>p.area==='dunes'&&!S.seen[p.id],line:p=>p.id==='pearlpod'};
function needsOf(t){const L=[];
  for(const[k,n]of Object.entries(t.need)){const have=Math.min(n,S.parts[k]||0),item={label:PARTS[k]+(n>1?` ${have} of ${n}`:''),ok:have>=n};L.push(item);if(item.ok)continue;const f=giver(k);
    if(!f){const o=FINDS.map((q,i)=>({q,i})).filter(({q,i})=>q[0]===k&&!S.got[i]);item.text=`Look for ${sayPart(k)} ${PART_AT[k]}${n>1?` (${have} of ${n})`:''}`;item.to=nearestOf(o.filter(({q})=>reach(areaAt(q[1],q[2]))).map(({q})=>[q[1]+.5,q[2]+.7]))}
    else{const q=f.quests.find(q=>q.give?.[k]);if(q.done(S)){item.text=`See ${f.name}, who has ${sayPart(k)} for you`;item.to=[f.x,f.y]}
      else{item.text={spring:'Catch 3 kinds of plant, then see Mabel',rope:'Catch a Buttoncap in Bramblewood, then see Otto',handle:'Catch 9 kinds of plant, then see Juniper',strap:'Catch all 3 plants of the Whistling Dunes, then see Isla',line:'Catch a Pearlpod in the Tidepools, then see Marlow'}[k]+` (${q.prog(S).toLowerCase().replace('buttoncap','Buttoncap').replace('pearlpod','Pearlpod')})`;item.to=grassFor(WANTS[k])||[f.x,f.y]}}}
  if(keen())for(const[k,n]of Object.entries(t.flowers||{})){const have=Math.min(n,S.cut[k]||0),nm=PLANT[k].name;L.push({label:S.seen[k]?`Cut ${nm} ${have} of ${n}`:'A flower you have not met',ok:have>=n,text:S.seen[k]?`Grow and pick ${nm} (${have} of ${n})`:`Catch ${aName(PLANT[k]).toLowerCase().slice(0,2).trim()} ${nm} ${IN[PLANT[k].area]}`,to:S.seen[k]?HOME:grassFor(p=>p.id===k)})}
  L.push({label:`Petals ${Math.min(S.petals,t.petals)} of ${t.petals}`,ok:S.petals>=t.petals,text:`Pick petals from your garden (${S.petals} of ${t.petals})`,to:HOME});return L}
const DONE={fade:()=>S.fade>0,clues:()=>S.clues.every(Boolean),vesper:()=>S.vesper>1,prism:()=>!!S.bloom.prismelle,colour:()=>S.ended3};
// what to do in the steps that are neither a tool to build nor a plant to find
const TODO={
  fade:()=>({text:'See Mabel in Fernwhistle: her flowers have gone grey',to:[26.5,19.8]}),
  clues:()=>{const L=FADED.filter((_,i)=>!S.clues[i]),to=nearestOf(L.map(q=>[q.x,q.y+.6])),q=L.find(q=>q.x===to[0]&&q.y+.6===to[1]);return{text:`Sneak up on the faded ${PLANT[q.id].name} ${IN[PLANT[q.id].area]} (${3-L.length} of 3)`,to}},
  vesper:()=>({text:S.vesper?'Beat Vesper on Greywater Isle':'Follow the path to the house on Greywater Isle',to:[VESPER.x,VESPER.y+.7]}),
  prism:()=>S.seen.prismelle?{text:'Keep your Prismelle planted and watered until it blooms',to:HOME}:!S.seen.sunnybun?{text:'Catch a Sunnybun in Humming Meadow',to:grassFor(p=>p.id==='sunnybun')}:{text:'Grow a Foglet beside a Sunnybun, next to an empty bed',to:HOME},
  colour:()=>({text:'Take the Prismelle to Vesper on Greywater Isle',to:[VESPER.x,VESPER.y+.7]})};
const stepDone=q=>DONE[q.id]?DONE[q.id]():q.id==='first'?found(S)>0&&(S.planted||found(S)>2):q.plant?!!S.seen[q.plant]:!!S.gates[q.id];
// What to do next: {name, why, text, to, needs, extra}. extra = the story is over and this is a side goal.
function nextStep(){for(const c of STORY)for(const q of c.steps){if(stepDone(q))continue;const o={step:q,chapter:c,name:q.name,why:q.why,needs:[]};
    if(q.id==='first'){const has=Object.values(S.bag).some(v=>v>0);return Object.assign(o,has?{text:'Plant your find in a bed beside your house',to:[11.5,20.6]}:{text:'Walk into the rustling grass west of your house',to:grassFor(p=>p.area==='lanes')})}
    if(TODO[q.id])return Object.assign(o,TODO[q.id]());
    if(q.plant)return Object.assign(o,{text:`Find the ${PLANT[q.plant].name} ${IN[PLANT[q.plant].area]}${q.plant==='beaconbloom'?', at night':''}`,to:grassFor(p=>p.id===q.plant)});
    const g=GATES.find(g=>g.id===q.id),t=TOOLS.find(t=>t.id===q.tool);if(S.tools[t.id])return Object.assign(o,{text:{woods:'Cut the brambles on the road north',isle:'Bridge the water at the end of the east road',hollow:'Take the lantern to the dark path in Bramblewood',coast:'Unlock the old gate at the east end of Humming Meadow',tide:'Wade through the shallows east of Tidewick',cliffs:'Hang the rope ladder at the cliff north of Tidewick',pale:'Ring the fog bell on the beach south of Tidewick'}[q.id],to:[g.x,g.y]});
    o.tool=t;o.needs=needsOf(t);const m=o.needs.find(n=>!n.ok);return Object.assign(o,m?{text:m.text,to:m.to}:{text:`Build the ${t.name.toLowerCase()} at your workbench`,to:BENCH})}
  const x=extras().find(x=>!x.done&&x.text);return x?{extra:1,name:x.name,why:'',text:x.text,to:x.to,needs:[]}:{extra:1,name:'Everything is done',why:'',text:'You have done everything there is, for now!',to:null,needs:[]}}
// things to do beside the story
function extras(){const L=[];
  for(const f of FOLK){if(f.x>=W0&&!S.gates.coast)continue;const q=f.quests[S.q[f.id]||0];if(q&&(q.done(S)||S.ended2))L.push({name:q.done(S)?`${f.name} has a reward for you`:`Help ${f.name}`,note:q.done(S)?(q.petals?q.petals+' petals':'Go and say hello'):q.prog(S),text:q.done(S)?`See ${f.name} for your reward`:null,to:[f.x,f.y]})}
  const wild=PLANTS.filter(unmet),mix=PLANTS.filter(p=>p.from&&!S.seen[p.id]&&(!p.isle||S.vesper>1)),w=wild.find(p=>reach(p.area)&&canShow(p))||wild.find(p=>reach(p.area));
  L.push({name:'Fill the field guide',note:`${found(S)} of ${PLANTS.length} found`,done:found(S)===PLANTS.length,text:w?`Find ${wild.length} more wild plant${wild.length>1?'s':''}: try ${IN[w.area].replace(/^(in|on) (the )?/,'')}${w.when?' '+WHEN[w.when]:''}`:mix.length?`Grow a new plant: put ${PLANT[mix[0].from[0]].name} beside ${PLANT[mix[0].from[1]].name}, next to an empty bed`:null,to:w?grassFor(p=>p.id===w.id):HOME});
  const rib=FOLK.filter(f=>S.wins[f.id]).length,foe=FOLK.find(f=>!S.wins[f.id]&&(f.x<W0||S.gates.coast));L.push({name:'Win a ribbon from every neighbour',note:`${rib} of ${FOLK.length} won`,done:rib===FOLK.length,text:foe?`Battle ${foe.name} for a ribbon`:null,to:foe&&[foe.x,foe.y+.6]});
  if(S.gates.woods){const l=LAND.filter(l=>!S.land[l.id]&&(l.id!=='shore'||S.gates.coast)).sort((a,b)=>a.petals-b.petals)[0];L.push({name:'Buy more land to grow on',note:`${Object.keys(S.land).length} of ${LAND.length} bought`,done:!l,text:l&&S.petals>=l.petals?`Buy ${l.name}, south of ${l.id==='shore'?'Tidewick':'Humming Meadow'}`:null,to:l&&[l.gate[1],FENCE_Y+1.2]})}
  return L}
// a new thing gets the top line for a while, then the story has it back
const NEWS=[['fight',()=>found(S)>=5&&!S.fights,'New: challenge Mabel to a plant battle, or open Team'],
  ['land',()=>!S.landSeen&&!Object.keys(S.land).length&&S.gates.woods&&S.petals>=LAND[0].petals,'New: there is land for sale at the south end of Humming Meadow'],
  ['cook',()=>!S.cookSeen&&!S.made&&Object.values(S.cut).reduce((a,b)=>a+b,0)>=20,'New: turn flowers into things to sell, at your workbench']], newsAt={};
function news(){for(const[k,on,t]of NEWS){if(S.told[k]||!on())continue;newsAt[k]??=clock;if(clock-newsAt[k]>30){S.told[k]=1;continue}return t}}
function goal(){if(G&&G.state!=='run')return guarded()?'A gopher is coming, but that bed is protected':wrenComes()?`A gopher is after your garden. ${HELPER.name} is on the way`:'A gopher is after your garden! Shoo it away';
  if(S.hole.some(Boolean))return 'Fill in the hole the gopher left in your garden';
  return playing&&news()||nextStep().text}
function openStory(){const n=nextStep(),at=n.step&&STORY.indexOf(n.chapter),over=!n.step;
  sheet('Your story',`<div class="tool special"><h3>${over?'The story so far is finished':'Next: '+n.name}</h3>${n.why?`<p>${n.why}</p>`:''}${over?`<p>You found the Moonbell, lit the lighthouse and brought the colours home. Here is something else to do.</p>`:''}<p><b>${n.text}.</b></p>
   ${n.needs.length?`<p>For the ${n.tool.name.toLowerCase()} you need:</p><ul>${n.needs.map(q=>`<li class="${q.ok?'ok':''}">${q.ok?'✓ ':''}${q.label}</li>`).join('')}</ul>`:''}
   ${n.to?`<div class="row"><button id="stMap" class="go">Show me on the map</button><button id="stArrow" class="plain">${S.noArrow?'Show the arrow':'Hide the arrow'}</button></div>`:''}</div>`
  +STORY.map((c,i)=>!over&&i>at?`<div class="tool"><h3>Chapter ${i+1}</h3><p>Starts when you finish chapter ${i}.</p></div>`:`<div class="tool ${over||i<at?'have':''}"><h3>Chapter ${i+1}: ${c.name}</h3><p>${c.about}</p><ol class="steps">${c.steps.map(q=>stepDone(q)?`<li class="ok">${q.name}</li>`:q===n.step?`<li class="now">${q.name}</li>`:'<li class="later">Not yet known</li>').join('')}</ol></div>`).join('')
  +`<h3>When you feel like it</h3><ul class="extras">${extras().map(x=>`<li class="${x.done?'ok':''}"><span>${x.name}</span><small>${x.done?'Done':x.note}</small></li>`).join('')}</ul>`,()=>{
    if(n.to){$('stMap').onclick=()=>openMap(null,n.to[0]>=W0);$('stArrow').onclick=()=>{S.noArrow=!S.noArrow;save();openStory()}}})}

// ---------- the arrow that leads the way ----------
// Follows the paths you can really walk: a flood fill from where you stand, a few times a second at most.
let guide=null,guideT=0;
function findWay(to){const sx=Math.floor(P.x),sy=Math.floor(P.y),from=new Int32Array(W*H).fill(-1),Q=[World.at(sx,sy)];from[Q[0]]=Q[0];let best=Q[0],bd=1e9;
  for(let q=0;q<Q.length;q++){const k=Q[q],x=k%W,y=(k-x)/W,d=Math.hypot(x+.5-to[0],y+.5-to[1]);if(d<bd-.01){bd=d;best=k}if(d<.8)break;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const n=World.at(u,v);if(from[n]<0&&!World.solid[n]){from[n]=k;Q.push(n)}}}
  const way=[];for(let k=best;k!==from[k];k=from[k])way.push(k);const k=way[Math.max(0,way.length-5)];return k===undefined?null:[k%W+.5,Math.floor(k/W)+.6]}
function lead(dt){if((guideT-=dt)>0)return;guideT=.4;if(S.noArrow||busy()||G||S.hole.some(Boolean)){guide=null;return}
  let to=nextStep().to;if(!to){guide=null;return}if(S.far&&(to[0]>=W0)!==(P.x>=W0))to=[POSTS[P.x>=W0?1:0][0],POSTS[P.x>=W0?1:0][1]+.5];
  guide=Math.hypot(to[0]-P.x,to[1]-P.y)<1.6?{to}:{to,via:findWay(to)}}
function drawLead(s,seen){if(!guide)return;cx.setTransform(1,0,0,1,0,0);const u=s/T,px=x=>(x-cam.x)*s,py=y=>(y-cam.y)*s;
  const chev=(x,y,a,k)=>{cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(k,k);shape(cx,PEN,'M15 0L-9-14L-3 0L-9 14Z');shape(cx,'#ffd23f','M11 0L-5-9L-.5 0L-5 9Z');cx.restore()};
  // somebody with a mark over their head needs no second one
  if(seen(guide.to[0],guide.to[1],0)&&!folks().some(f=>markOn(f)&&Math.hypot(f.x-guide.to[0],f.y-guide.to[1])<1)&&!(fading()&&FADED.some((q,i)=>!S.clues[i]&&Math.hypot(q.x-guide.to[0],q.y-guide.to[1])<1)))chev(px(guide.to[0]),py(guide.to[1]-1.9)+Math.sin(clock*4)*5*u,Math.PI/2,u*1.1);
  if(guide.via){const a=Math.atan2(guide.via[1]-P.y,guide.via[0]-P.x);guide.a=lastLead+=Math.atan2(Math.sin(a-lastLead),Math.cos(a-lastLead))*.12;const r=(1.45+Math.sin(clock*4)*.1)*s;chev(px(P.x)+Math.cos(guide.a)*r,py(P.y-.55)+Math.sin(guide.a)*r,guide.a,u*1.15)}}
let lastLead=0;
let shown='';function hud(){const k=phase()+(S.rain.on?', rain':'');if($('sky').ariaLabel!==k){$('sky').ariaLabel=k;$('sky').innerHTML=skyIcon()}$('nPetal').textContent=S.petals;const g=goal();if(g!==want){want=g;openT=7}note_()}
// One place says both what to do and what just happened. News takes the line for a few seconds, one piece at
// a time, and waits while a menu or a battle is open.
let want='',msg='',msgT=0,openT=7;const msgs=[];
function toast(s){if(s===msg||msgs.includes(s))return;msgs.push(s);if(msgs.length>3)msgs.shift()}
function note_(){const s=msg||want,b=$('goal');if(s!==shown)$('goT').textContent=shown=s;b.classList.toggle('news',!!msg);b.classList.toggle('shut',!msg&&openT<=0)}
function news_(dt){if(busy())return;if(msg&&(msgT-=dt)<=0)msg='';if(!msg&&msgs.length){msg=msgs.shift();msgT=2+msg.length*.045}if(!msg)openT-=dt;note_()}
function unfold(o){$('hud').classList.toggle('open',o);$('bMore').ariaExpanded=o;$('bMore').textContent=o?'Close':'Menu'}
function tapNote(){if(msg){msg='';note_()}else if(openT<=0){openT=7;note_()}else openStory()}
const DROPS='<path class="wet" d="M8 19l-1.4 3M13 19l-1.4 3M18 19l-1.4 3"/>', CLOUD='<path class="cl" d="M7 17.5a4 4 0 0 1-.4-8A5.4 5.4 0 0 1 17 8.6a4.5 4.5 0 0 1 .4 8.9z"/>';
function skyIcon(){const p=phase(),moon='<path class="moon" d="M15.5 3.5a8.7 8.7 0 1 0 5.2 12.2A7.3 7.3 0 0 1 15.5 3.5z"/>',sun='<circle class="sun" cx="12" cy="12" r="4.6"/><path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M5.2 18.8l1.7-1.7M17.1 6.9l1.7-1.7"/>',low='<path class="sun low" d="M6 17a6 6 0 0 1 12 0z"/><path d="M2.5 17h19M12 5.5V8M4.6 9.6l1.8 1.6M19.4 9.6l-1.8 1.6"/>';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${p.toLowerCase()}">${S.rain.on?CLOUD+DROPS:p==='Day'?sun:p==='Night'?moon:low}</svg>`}

// ---------- input ----------
const keys={},stick={id:null,x:0,y:0,dx:0,dy:0};
function stop(){if(M)M.hold=false;stick.id=null;stick.dx=stick.dy=0;$('stick').hidden=true;for(const k in keys)keys[k]=false}
const busy=()=>Cozy.on||!playing||sheetOpen||!!M||!!B;
cv.addEventListener('pointerdown',e=>{if(busy()||stick.id!==null)return;if(raking){stick.id=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch{}rakeAt(e.clientX,e.clientY,true);return}stick.id=e.pointerId;stick.x=e.clientX;stick.y=e.clientY;stick.dx=stick.dy=0;try{cv.setPointerCapture(e.pointerId)}catch{}const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;if(raking)return rakeAt(e.clientX,e.clientY);let x=e.clientX-stick.x,y=e.clientY-stick.y;const d=Math.hypot(x,y),m=Math.min(d,44);if(d){x*=m/d;y*=m/d}stick.dx=m<7?0:x/44;stick.dy=m<7?0:y/44;$('stick').firstChild.style.transform=`translate(${x}px,${y}px)`});
for(const e of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,v=>{if(v.pointerId===stick.id)stop()});
const KM={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'d',s:'d'};
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheetOpen)return shut();if(busy())return;const k=KM[e.key]||KM[e.key.toLowerCase()];if(k){keys[k]=true;e.preventDefault()}else if((e.key===' '||e.key==='e')&&!e.repeat){e.preventDefault();cur?.go()}});
addEventListener('keyup',e=>{const k=KM[e.key]||KM[e.key.toLowerCase()];if(k)keys[k]=false});
addEventListener('blur',stop);addEventListener('resize',()=>{size();if(M)meetSize();if(B)fightSize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)save()}else if(playing){const away=(Date.now()-S.t)/1000;if(away>3){growAll(Math.min(away,259200));awayWork(away);S.t=Date.now()}}});
$('goal').onclick=tapNote;$('bMore').onclick=()=>unfold(!$('hud').classList.contains('open'));$('bStory').onclick=()=>openStory();$('hud').querySelector('nav').addEventListener('click',()=>unfold(false));$('world').addEventListener('pointerdown',()=>unfold(false));$('gRun').onclick=runHome;$('gSend').onclick=sendWren;$('gBack').onclick=runBack;$('rake').onclick=()=>setRake(!raking);$('act').onclick=()=>{if(!busy())cur?.go()};$('bBag').onclick=openBag;$('bTeam').onclick=openTeam;$('bGuide').onclick=openGuide;$('bMap').onclick=openMap;$('bMenu').onclick=openMenu;$('shClose').onclick=$('shade').onclick=shut;$('mLift').onpointerdown=e=>{e.preventDefault();pull()};$('bStop').onclick=pull;$('bStop').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)pull()}};$('mDone').onclick=leave;
const wake=()=>{if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
function quiet(){wake();stop();if(playing)save();const from=Date.now();$('title').hidden=true;$('hud').hidden=true;msgs.length=0;msg='';
  Cozy.open({sfx,sheet,shut,known:()=>Object.keys(S.seen),muted:()=>S.mute,mute:()=>{S.mute=!S.mute;save()},left:()=>{if(playing){const a=Math.min(259200,(Date.now()-from)/1000);growAll(a);awayWork(a);save();$('hud').hidden=false;hud()}else $('title').hidden=false}})}
$('bCozy').onclick=()=>Saves.ask(quiet);
$('bPlay').onclick=()=>Saves.ask(()=>{playing=true;$('title').hidden=true;$('hud').hidden=false;wake();sfx.yes();hud();save();tellAway()});

// ---------- walking ----------
const R=.27, wall=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);if(!World.inside(i,j)||World.solid[World.at(i,j)])return true;return folks().some(f=>Math.hypot(f.x-x,f.y-y)<.38)};
const hit=(x,y)=>wall(x-R,y-.2)||wall(x+R,y-.2)||wall(x-R,y+.12)||wall(x+R,y+.12);
let cur=null,area='',stepN=0,saveT=0,dusk=0;
function walk(dt){let x=stick.dx+(keys.r?1:0)-(keys.l?1:0),y=stick.dy+(keys.d?1:0)-(keys.u?1:0);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
  if(m>.05){const v=4.3*(pal('speed')?1.2:1)*dt,nx=P.x+x*v,ny=P.y+y*v;let ok=false;if(!hit(nx,P.y)){P.x=nx;ok=true}if(!hit(P.x,ny)){P.y=ny;ok=true}
    P.dir=Math.abs(x)>Math.abs(y)?(x<0?1:2):(y<0?3:0);P.step+=dt*11*Math.min(1,m);const n=Math.floor(P.step/Math.PI);if(n!==stepN){stepN=n;if(ok)sfx.step()}}else P.step=0;
  FINDS.forEach(([k,fx,fy],i)=>{if(!S.got[i]&&Math.hypot(fx+.5-P.x,fy+.6-P.y)<.75){S.got[i]=1;S.parts[k]=(S.parts[k]||0)+1;sfx.yes();puff(fx+.5,fy+.4,'#ffd23f');const t=TOOLS.find(t=>t.need[k]);toast(`${PARTS[k]} found! It is for the ${t.name.toLowerCase()}.`);save();hud()}});
  const r=rustles.find(r=>Math.hypot(r.x-P.x,r.y-.3-P.y)<.7);if(r)return r.bold?wildFight(r):meet(r);
  const a=areaAt(P.x,P.y);if(a!==area){area=a;const el=$('place');el.textContent=a==='town'?'Fernwhistle':a==='town2'?'Tidewick':a==='fields'?'The Fields':a==='shore'?'Seaview':AREAS[a].name;if(P.x>=W0)S.far=true;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1600)}
  follow(dt);S.x=P.x;S.y=P.y}

// ---------- the frame ----------
let clock=0,last=0,growT=0;
function draw(){cx.setTransform(1,0,0,1,0,0);const s=Z*dpr*T,w=vw/Z/T,h=vh/Z/T;
  for(let j=Math.floor(cam.y/CH);j*CH<cam.y+h;j++)for(let i=Math.floor(cam.x/CH);i*CH<cam.x+w;i++){const x=Math.round((i*CH-cam.x)*s),y=Math.round((j*CH-cam.y)*s);if(i<0||j<0||i*CH>=W||j*CH>=H)continue;cx.drawImage(chunk(i,j),x,y,Math.round(((i+1)*CH-cam.x)*s)-x,Math.round(((j+1)*CH-cam.y)*s)-y)}
  // paint one piece of ground just out of sight per frame, so walking never waits for paint
  ahead:for(let j=Math.floor((cam.y-2.5)/CH);j*CH<cam.y+h+2.5;j++)for(let i=Math.floor((cam.x-2.5)/CH);i*CH<cam.x+w+2.5;i++)if(i>=0&&j>=0&&i*CH<W&&j*CH<H&&!chunks.has(i+','+j)){chunk(i,j);break ahead}
  const L=[],seen=(x,y,m=2.4)=>x>cam.x-m&&x<cam.x+w+m&&y>cam.y-.5&&y<cam.y+h+5.6;
  for(const o of World.objs)if(seen(o.x,o.y))L.push([o.y,()=>{if(o.kind!=='tuft')return stamp(o.kind,o);const o2=greyed(o)?{...o,area:lawn('pale')}:o;const r=rustles.find(r=>r.tx===o.tx&&r.ty===o.ty),d=Math.hypot(o.x-P.x,o.y-.2-P.y);
      const sx=r?Math.sin(clock*(calm?4:16))*.2*(Math.sin(clock*2.3+r.x)>-.2?1:0):d<.6?(o.x-P.x)*.5:Math.sin(clock*1.4+o.x+o.y)*.04;stamp('tuft',o2,sx);
      if(r){for(let i=0;i<3;i++){const u=(clock*.9+i/3)%1;cx.globalAlpha=1-u;petals(cx,-16+i*16+Math.sin(u*6+i)*5,-24-u*26,4,0,6,2.2,PLANT[r.id].a,clock*2);cx.globalAlpha=1}if(r.bold){const y=-60+Math.sin(clock*5)*4;ell(cx,0,y,14,14,'#4a2f5c');ell(cx,0,y,11.5,11.5,'#ef4f56');rr(cx,-2.2,y-7.5,4.4,9,2,'#fff');ell(cx,0,y+5,2.5,2.5,'#fff')}else if(r.id===S.track){const y=-58+Math.sin(clock*4)*4;ell(cx,0,y,14,14,'#4a2f5c');petals(cx,0,y+1,5,2,8,3.4,'#ffd23f',0,1);ell(cx,0,y+1,4,4,'#ffd23f')}}},o.x]);
  for(const g of GATES)if(!S.gates[g.id])for(const [x,y]of g.tiles)if(seen(x,y)){if(g.id==='coast')L.push([y+.98,()=>gateArt(cx),x+.5]);if(g.id==='cliffs')L.push([y+.9,()=>stamp('stone',{v:.7}),x+.5]);if(g.id==='woods')L.push([y+.9,()=>stamp('bramble',{}),x+.5]);if(g.id==='hollow')L.push([y+.98,()=>{rr(cx,-24,-50,48,50,0,'rgba(18,8,44,.86)');for(const d of[-9,9])ell(cx,d+Math.sin(clock)*3,-28,3,Math.sin(clock*1.3+x)>.9?.6:3.6,'#ffe08a')},x+.5])}
  FINDS.forEach(([,x,y],i)=>{if(!S.got[i]&&seen(x,y))L.push([y+.8,()=>{cx.save();cx.translate(0,-2-Math.abs(Math.sin(clock*2.4))*5);OBJ.part(cx,{});cx.restore();const k=(clock*.7+i*.3)%1;petals(cx,9,-24,4,0,10*Math.sin(k*Math.PI),2,'#fff',.4,1)},x+.5])});
  eachBed((p,i,b)=>{if(p&&seen(b.x,b.y))L.push([b.y+.78,()=>{const st=stageOf(p);cx.save();const k=st===2?.6:st===1?.66:.8;cx.scale(k,k);drawPlant(cx,p.id,{t:clock+i,stage:st,form:formOf(p.id),gold:st===2&&p.gold});cx.restore();if(p.w<=0&&st<2){ell(cx,16,-34,9,9,'#fff');shape(cx,'#2f8fb5','M16-41Q22-33 16-29Q10-33 16-41Z')}if(st===2&&p.gold){const y=-76+Math.sin(clock*4)*4;ell(cx,0,y,14,14,'#4a2f5c');petals(cx,0,y+1,5,2,8,3.4,'#ffd23f',0,1);ell(cx,0,y+1,4,4,'#ffd23f')}else if(st===2&&!p.keep)petals(cx,19,-46+Math.sin(clock*4+i)*3,4,0,8,2.6,'#fff',0,1);if(p.keep){rr(cx,12,-20,3,20,1,'#7d4a35');rr(cx,4,-30,19,13,4,'#fff6e6');shape(cx,'#ef4f56','M13.5-19.5C7-24 10-28.5 13.5-25.5C17-28.5 20-24 13.5-19.5Z')}},b.x+.5])});
  for(const l of LAND){const own=!!S.land[l.id],glass=!!l.glass&&own;for(const q of l.wall)if(seen(q.x,q.y))L.push([q.y+.9,()=>wallArt(cx,q.v,glass,q.y===50),q.x+.5]);
    if(!own&&seen(l.x,46,9)){L.push([FENCE_Y+.95,()=>saleArt(cx),l.gate[1]]);for(const b of l.beds)if((b.x+b.y)%2)L.push([b.y+.95,()=>stamp('tuft',{area:l.id==='shore'?'dunes':'meadow',v:(b.x*7%10)/10}),b.x+.5])}
    if(glass&&seen(l.x,46,9))L.push([60,()=>roofArt(cx,l),l.x0,FENCE_Y])}
  for(const h of HANDS){const o=hs[h.id];if(seen(o.x,o.y))L.push([o.y,()=>{drawPerson(cx,{dir:o.dir,step:o.step,hat:h.hat,coat:h.coat,skin:h.skin,hair:h.hair});if(S.hands[h.id]!==1){ell(cx,0,-86,11,11,'#4a2f5c');shape(cx,'#4a2f5c','M-4-77L0-69L5-77Z');for(const d of[-4.5,0,4.5])ell(cx,d,-86,1.6,1.6,'#fff')}},o.x])}
  S.plots.forEach((_,i)=>{const b=World.plots[i];if(S.wire[i])L.push([-2,()=>drawWire(cx),b.x,b.y]);if(S.hole[i])L.push([-2,()=>drawHole(cx),b.x,b.y])});
  S.pin.forEach((n,h)=>{if(n>=0)L.push([19.04,()=>drawPinwheel(cx,{on:n>0,t:calm?0:clock}),PINS[h].x])});
  for(const d of S.deco)if(seen(d.x,d.y))L.push([d.y,()=>stamp(d.k,{v:.3}),d.x]);
  for(const[x,y]of BOARDS)if(seen(x,y)&&(S.orders.some(ready)||(S.special&&ready(S.special))))L.push([y+.4,()=>{const q=-84+Math.sin(clock*3)*3;ell(cx,0,q,11,11,'#ef4f56');petals(cx,0,q,5,1,6,2.4,'#fff')},x]);
  if(S.pal&&trail.length){const q=trail[0],mv=stick.dx||stick.dy||Object.values(keys).some(Boolean);L.push([q[1]+.02,()=>{cx.save();cx.translate(0,mv?-Math.abs(Math.sin(clock*9))*7:0);cx.scale(.44,.44);drawPlant(cx,S.pal,{t:clock,form:formOf(S.pal)});cx.restore()},q[0]])}
  if(S.tools.scarecrow)L.push([17.85,()=>drawScarecrow(cx,calm?0:clock),10.9]);
  if(G)L.push([G.y+.06,()=>{if(G.state==='travel')mound(cx,15+Math.sin(clock*12)*2);else{drawGopher(cx,{t:clock,up:G.up,mood:G.mood});if(G.state==='dig'){const u=1-G.t/GOPHER.dig;rr(cx,-24,-68,48,9,4.5,'#4a2f5c');rr(cx,-22,-66,44*u,5,2.5,u>.35?'#ffd23f':'#ef4f56')}}},G.x]);
  if(fading())FADED.forEach((q,i)=>{if(!S.clues[i]&&seen(q.x,q.y))L.push([q.y,()=>{cx.save();cx.scale(.62,.62);drawPlant(cx,q.id,{t:clock+i,mood:'wary',fade:1});cx.restore();const y=-84+Math.sin(clock*3)*3;ell(cx,0,y,11,11,PEN);petals(cx,0,y,5,1,6,2.4,'#d8d4dc')},q.x])});
  for(const f of folks())if(seen(f.x,f.y))L.push([f.y,()=>{const near=Math.hypot(f.x-P.x,f.y-P.y)<2.5;drawPerson(cx,{dir:near?(Math.abs(P.x-f.x)>Math.abs(P.y-f.y)?(P.x<f.x?1:2):(P.y<f.y?3:0)):0,step:0,...(f===VESPER&&S.ended3?{hat:'#c86fb0',coat:'#4f9fc0'}:{hat:f.hat,coat:f.coat}),skin:f.skin,hair:f.hair});const q=markOn(f);if(q){const y=-84+Math.sin(clock*3)*3;ell(cx,0,y,11,11,q.done(S)?'#ef4f56':'#4a2f5c');shape(cx,q.done(S)?'#4a2f5c':'#4a2f5c',`M-4 ${y+9}L0 ${y+17}L5 ${y+9}Z`);if(q.done(S))petals(cx,0,y,5,1,6,2.4,'#fff');else for(const d of[-4.5,0,4.5])ell(cx,d,y,1.6,1.6,'#fff')}},f.x]);
  {const[x,y]=wrenAt();L.push([y,()=>{drawPerson(cx,{dir:wr.dir,step:S.help?wr.step:0,hat:HELPER.hat,coat:HELPER.coat,skin:HELPER.skin,hair:HELPER.hair});if(S.help&&wr.t>0){rr(cx,-16,-82,32,8,4,'#4a2f5c');rr(cx,-14,-80,28*Math.min(1,wr.t/HELPER.work),4,2,'#9bd873')}else if(!S.help||S.rest){ell(cx,0,-86,11,11,'#4a2f5c');shape(cx,'#4a2f5c','M-4-77L0-69L5-77Z');for(const d of[-4.5,0,4.5])ell(cx,d,-86,1.6,1.6,'#fff')}},x])}
  L.push([P.y+.1,()=>drawPerson(cx,{dir:P.dir,step:P.step,...look(),pack:1}),P.x]);
  // the chosen bed: an outline on the ground, under everyone's feet
  const bed=cur?.plot!==undefined&&!busy()?posOf(cur.plot):null;
  if(bed){L.push([-1,()=>{cx.strokeStyle='#fff6e6';cx.lineWidth=5;cx.beginPath();cx.roundRect(1,1,T-2,T-2,10);cx.stroke()},bed.x,bed.y]);}
  L.sort((a,b)=>a[0]-b[0]);for(const[o,f,x,y=o]of L){cx.setTransform(s/T,0,0,s/T,(x-cam.x)*s,(y-cam.y)*s);f()}
  cx.setTransform(s/T,0,0,s/T,-cam.x*s,-cam.y*s);
  for(const b of bits)petals(cx,b.x*T,b.y*T,4,0,7*b.t,2.6*b.t,b.f,b.t*5);
  fog(s);sky(s,seen);
  if(dusk>.01){cx.setTransform(dpr,0,0,dpr,0,0);const x=(P.x-cam.x)*s/dpr,y=(P.y-.5-cam.y)*s/dpr,g=cx.createRadialGradient(x,y,T*Z*1.3,x,y,T*Z*(pal('light')?8:5));g.addColorStop(0,'rgba(255,190,80,.07)');g.addColorStop(1,`rgba(20,8,52,${.74*dusk})`);cx.fillStyle=g;cx.fillRect(0,0,vw,vh)}
  drawLead(s,seen)}
function tick(dt){clock+=dt;music();if(Cozy.on)return Cozy.tick(dt);if(playing){helper(dt);handsWork(dt);if(!sheetOpen)weather(dt)}if(M){paintMeet(dt)}else if(B){paintFight(dt)}else{
    if(!busy()&&S.ended2&&!S.fade&&!S.told.ch3){S.told.ch3=1;setLook();save();sheet('Chapter 3: The stolen colours',`<p>${STORY[2].about}</p><p>Mabel, in Fernwhistle, is asking for you. Her window boxes were bright red yesterday. This morning they are grey.</p><button id="ch3" class="go">Go and see</button>`,()=>$('ch3').onclick=shut)}
    news_(dt);if(!busy())walk(dt);if(!busy())gophers(dt);gopherBar(dt);lead(dt);const c=camTarget(),k=1-Math.exp(-dt*7);cam.x+=(c.x-cam.x)*k;cam.y+=(c.y-cam.y)*k;dusk+=((areaAt(P.x,P.y)==='hollow'?1:0)-dusk)*k*.5;
    for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=7*dt;b.t-=dt*1.3}for(let i=bits.length;i--;)if(bits[i].t<=0)bits.splice(i,1);
    cur=busy()?null:nearest();const a=$('act');a.hidden=!cur;if(cur&&a.textContent!==cur.label)a.textContent=cur.label;
    if(!M&&!B)draw()}
  if((growT+=dt)>1){if(playing){growAll(growT);specialOrder()}growT=0;hud();if(dirtyBeds){dirtyBeds=false;save()}}
  {const r=S.tools.rake&&(Math.hypot(P.x-9.5,P.y-19)<8.5||LAND.some(l=>S.land[l.id]&&P.x>l.x0-2&&P.x<l.x1+3&&P.y>40&&P.y<51));$('rake').hidden=!r;if(!r&&raking)setRake(false)}
  if((spawnT-=dt)<0){spawnT=2.5;spawn()}
  if((saveT+=dt)>6&&playing){saveT=0;save()}}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;requestAnimationFrame(frame);if(!window.__hold)tick(dt)}

window.claude?.hot?.snapshot?.(()=>({save:S,playing}));
function boot(d){size();const s=good(d?.save)?d.save:load();if(s)adopt(s);for(let i=0;i<5;i++)spawn();hud();if(d?.playing)$('bPlay').click();connect();requestAnimationFrame(frame)}
document.fonts?.ready?.then(()=>sprites.clear());
window.game={evoPlan,canEvolve,vesperLv,finish,brighten,lvlOf:lvl,nextStep,extras,openStory,findWay,guide:()=>guide,gardens,getP,setP,openLand,openKitchen,using,start,brew,talkHand,hs,handsWork,choosePlant,pickBed,bed,specialOrder,fav,route,quiet,B:()=>B,suggest,rivalFight,wildFight,choose,train,openTeam,lvl,settle,raid:()=>raid,flee,hired:()=>wr,helper,canShow,openOrders,openShop,openRest,openTravel,putDown,setRake,phase,night,get S(){return S},P,rustles:()=>rustles,meetNow:id=>meet({id}),M:()=>M,tick,hit,adopt,fresh,growAll,actions,sneak,treat,lift,pull,leave,talk,save,goal,markAt,gopherCome,gophers,guardOf,G:()=>G,next:v=>gNext=v,wr,awayWork,talkWren,hint};
Saves.ready({sheet,shut,save:()=>{if(playing)save();if(Cozy.on)Cozy.save()},town:()=>S,garden:Cozy.copy,goodTown:good,goodGarden:Cozy.good,begun:()=>playing||!!load()||!!Cozy.copy()});
const hot=window.claude?.hot;if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
