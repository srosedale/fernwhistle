// ---------- hidden plants ----------
let rustles=[], spawnT=0;
const patchTiles={};World.objs.filter(o=>o.kind==='tuft').forEach(o=>(patchTiles[o.area]??=[]).push(o));
const canShow=p=>!p.when||(SEASONS.some(s=>s.id===p.when)?p.when===season().id||!!S.proj.vault:p.when==='rain'?S.rain.on:p.when==='night'?phase()==='Night':['Dusk','Night'].includes(phase()));
function spawn(){if(visiting)return rustles=[];rustles=rustles.filter(r=>canShow(PLANT[r.id]));for(const a in patchTiles){const have=rustles.filter(r=>r.area===a);if(have.length>=AREAS[a].max||(AREAS[a].sky&&!S.gates.sky))continue;
  const free=patchTiles[a].filter(o=>Math.hypot(o.x-P.x,o.y-P.y)>3&&!rustles.some(r=>Math.hypot(r.x-o.x,r.y-o.y)<2));if(!free.length)continue;
  const o=free[Math.floor(Math.random()*free.length)],pool=PLANTS.filter(p=>p.area===a&&canShow(p)),w=pool.map(p=>[0,5,3,1.4][p.rare]*(S.seen[p.id]?1:2.2)*(S.track===p.id?4:1)*(p.when?1.8:1)*(p.rare>1&&pal('luck')?2:1));let r=Math.random()*w.reduce((x,y)=>x+y),i=0;while((r-=w[i])>0)i++;
  rustles.push({x:o.x,y:o.y,tx:o.tx,ty:o.ty,area:a,id:pool[i].id,g:rollWild(pool[i].id),bold:found(S)>=3&&!!S.seen[pool[i].id]&&S.track!==pool[i].id&&Math.random()<BATTLE.bold,born:clock})}}

// ---------- garden ----------
// Every garden you own: the one at home, then bought land. Beds have one number across all of them,
// 0 to 15 at home and from each plot's base in LAND.
const gardens=()=>[{base:0,P:S.plots,pos:World.plots,hole:S.hole,where:'your garden'},...LAND.filter(l=>S.land[l.id]).map(l=>({base:l.base,P:S.land[l.id],pos:l.beds,hole:[],where:l.glass?'the greenhouse':l.name,land:l}))];
const landOf=i=>i<100?null:LAND.find(l=>i>=l.base&&i<l.base+100), getP=i=>i<100?S.plots[i]:S.land[landOf(i).id][i-landOf(i).base], setP=(i,v)=>{if(i<100)S.plots[i]=v;else S.land[landOf(i).id][i-landOf(i).base]=v}, posOf=i=>i<100?World.plots[i]:landOf(i).beds[i-landOf(i).base];
const eachBed=f=>{for(const g of gardens())g.P.forEach((p,k)=>f(p,g.base+k,g.pos[k],g))};
const homeOf=i=>gardens().find(g=>i>=g.base&&i<g.base+100);
const sprouted=(id)=>({id,g:0,w:WATER_FOR});
// how much faster one of your own plants grows because of its traits, or a neighbour's
const boost=(p,i)=>(has(p.u,'early')?1.33:1)*(has(p.u,'owl')&&night()>.5?2:1)*(has(p.u,'rain')&&S.rain.on?2:1)*(beside(i).some(j=>has(getP(j)?.u,'company'))?1.25:1);
function growAll(dt){for(const G_ of gardens())G_.P.forEach((p,k)=>{if(!p)return;if(S.tools.sprinkler||G_.land?.glass||(playing&&S.rain.on)||has(p.u,'roots'))p.w=WATER_FOR;const wet=Math.min(dt,p.w);p.w=Math.max(0,p.w-dt);const was=p.g;p.g=Math.min(GROW*2,p.g+(wet+(dt-wet)*.5)*(p.f?HELPER.compost:1)*growRate(p,G_.land)*boost(p,G_.base+k));
    if(p.g>=GROW*2&&was<GROW*2){const n=callIt(p.u||p.id);
      if(!S.bloom[p.id]){S.bloom[p.id]=1;if(playing)toast(PLANT[p.id].name+' is in bloom for the first time!');sfx.yes()}
      if(Math.random()<GOLD.chance*(pal('luck')?2:1)*(has(p.u,'lucky')?4:1)){p.gold=1;if(playing){toast(`A golden ${n} has opened in ${G_.where}! Go and pick it yourself.`);sfx.win()}}}});
  for(const h of PLANTS)if(h.from&&!(S.bag[h.id]>0)){const all=gardens();if(all.some(g=>g.P.some(p=>p&&p.id===h.id)))continue;let pair=false;S.mix??={};
    for(const g of all){const hole=g.P.findIndex((p,k)=>!p&&!g.hole[k]);if(hole<0)continue;
      if(!g.P.some((p,k)=>p&&p.id===h.from[0]&&stageOf(p)===2&&beside(g.base+k).some(j=>{const q=getP(j);return q&&q.id===h.from[1]&&stageOf(q)===2})))continue;
      pair=true;S.mix[h.id]=(S.mix[h.id]||0)+dt;if(S.mix[h.id]>12){S.mix[h.id]=0;const first=!S.seen[h.id];g.P[hole]=sprouted(h.id);if(first)g.P[hole].u=keepOne(h.id,rollWild(h.id),{fresh:1,par:h.from.map(f=>PLANT[f].name)});S.seen[h.id]=(S.seen[h.id]||0)+1;if(playing){toast('A brand new sprout! '+h.name+' has popped up in '+g.where+'.');sfx.win()}save();hud()}break}
    if(!pair)S.mix[h.id]=0}
  brew(dt*(S.proj.mill?2:1))}
const growRate=(p,land)=>land?.glass?1:(keen()?KEEN.grow:EASY_GROW)[PLANT[p.id].rare];
const beside=i=>{const a=posOf(i),g=homeOf(i);return g.pos.slice(0,g.P.length).flatMap((b,k)=>Math.abs(b.x-a.x)+Math.abs(b.y-a.y)===1?[g.base+k]:[])};
const bloomPay=p=>Math.round(PAY.rare[PLANT[p.id].rare]*PAY.form[formOf(p.u||p.id)]*(has(p.u,'nectar')?1.5:1))*(p.gold?GOLD.pay:1);
const stageOf=p=>Math.min(2,Math.floor(p.g/GROW));

// ---------- gophers ----------
// One at a time: it tunnels to a planted bed, then digs. Unless something guards the bed or you shoo it, the plant
// is thrown back into your bag and the bed is left with a hole to fill in.
let G=null, gNext=GOPHER.first, raid=0;
// each pinwheel stands where four beds meet
const PINS=[{x:10,name:'second from the house'},{x:12,name:'closest to the house'},{x:8,name:'third from the house'},{x:6,name:'farthest from the house'}];
const half=i=>PINS.findIndex(p=>World.plots[i].x===p.x||World.plots[i].x===p.x-1), bedAt=i=>[World.plots[i].x+.5,World.plots[i].y+.8];
const guardOf=i=>S.wire[i]?'wire':[i,...beside(i)].some(j=>S.plots[j]&&PLANT[S.plots[j].id].guard&&S.plots[j].g>=GROW)?'plant':S.pin[half(i)]>0?'pin':null;
function gopherCome(more,gang=1){if(visiting)return;const L=S.plots.map((p,i)=>p?i:-1).filter(i=>i>=0);if(!L.length)return;const i=L[Math.floor(Math.random()*L.length)],[x,y]=bedAt(i);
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
    G.x=bx;G.y=by;G.t=0;G.state='dig';const g=guardOf(G.i),n=callIt(p.u||p.id);
    if(g){G.up=1;gopherRun();if(g==='pin'){const h=half(G.i);S.pin[h]--;toast('The pinwheel scared a gopher away.'+(S.pin[h]?'':' It is worn out now. Mend it at the workbench.'))}else toast(g==='wire'?(keen()&&--S.wire[G.i]===0?`Gophers have chewed right through the wire under ${n}.`:`A gopher bonked its head on the wire under ${n}.`):'Chompsy snapped at a gopher and sent it packing!');save()}
    return}
  G.up=Math.min(1,G.up+dt*4);if(Math.random()<dt*7){bits.push({x:G.x+(Math.random()-.5)*.6,y:G.y-.2,vx:(Math.random()-.5)*4,vy:-3-Math.random()*2,t:1,f:'#83523f'});if(Math.hypot(P.x-G.x,P.y-G.y)<7)note(90+Math.random()*40,.06,.05,'sine')}
  if(G.t>GOPHER.dig){S.plots[G.i]=null;S.hole[G.i]=p.u?1:p.id;if(!p.u)S.bag[p.id]=(S.bag[p.id]||0)+1;sfx.no();toast(`A gopher dug up ${callIt(p.u||p.id)}! It is safe with you, but the bed needs filling in.`);G.up=0;G=null;save();hud()}}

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
const promising=i=>!!newPair(i), leaveIt=i=>!!getP(i).keep||!!getP(i).u||!!getP(i).gold||promising(i);
let toldPair={};function tellPair(i){const h=newPair(i);if(!h||toldPair[h.id]||(g=>g.P.some((p,j)=>!p&&!g.hole[j]))(homeOf(i)))return;if(!h.from.every(f=>homeOf(i).P.some(p=>p&&p.id===f&&stageOf(p)===2)))return;toldPair[h.id]=1;toast(`${i<100?HELPER.name:handFor(i).name} is leaving ${PLANT[h.from[0]].name} and ${PLANT[h.from[1]].name} in bloom. Clear a bed, and something new may sprout there.`)}
function jobFor(i){const p=getP(i);if(i<100&&S.hole[i])return 'fill';if(!p)return null;if(stageOf(p)===2){if(!leaveIt(i))return 'pick';if(playing&&!sheetOpen&&!M&&!B)tellPair(i);return null}return p.w<=0?'water':null}
function nextJob(){if(wrenComes()&&G.state==='dig')return{i:G.i,k:'shoo'};if(S.rest)return null;let b=null,bd=1e9;S.plots.forEach((_,i)=>{const k=jobFor(i);if(!k)return;const d=Math.abs(stopFor(i)-wr.d)-(k==='fill'?8:0);if(d<bd){bd=d;b={i,k}}});return b}
const wage=p=>{const n=bloomPay(p);return n-Math.ceil(n/3)};   // whoever picks keeps a third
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
function talkHand(h){const on=S.hands[h.id],mine=h.lands.some(l=>S.land[l]);sheet(h.name,`<p>${on?(on===2?'Taking a break.':'All in hand here. Your own plants, golden blooms and beds you marked are left for you.'):`I can look after ${h.place}: picking, watering, all of it. You pay once, and I keep a third of the petals I pick.`}</p>${on?`<button id="rest" class="plain">${on===2?`Ask ${h.name} to start again`:`Ask ${h.name} to take a break`}</button>`:`<div class="tool"><ul><li class="${S.petals>=h.petals?'ok':''}">Petals ${Math.min(S.petals,h.petals)}/${h.petals}</li></ul>${mine?'':'<p>You will need some land first.</p>'}<button id="hire" class="go" ${mine&&S.petals>=h.petals?'':'disabled'}>Hire ${h.name}</button></div>`}`,()=>{
  if($('hire'))$('hire').onclick=()=>{if(S.hands[h.id]||S.petals<h.petals)return;S.petals-=h.petals;S.hands[h.id]=1;sfx.win();save();hud();shut();toast(`${h.name} is getting to work.`)};
  if($('rest'))$('rest').onclick=()=>{S.hands[h.id]=on===2?1:2;hs[h.id].job=null;hs[h.id].path=[];save();shut();toast(on===2?`${h.name} is back at work.`:`${h.name} is taking a break.`)}})}
function openLand(l){S.landSeen=1;const who=HANDS.find(h=>h.lands.includes(l.id));sheet(l.name,`<div class="tool"><h3>For sale</h3><p>${l.about}</p><ul><li>${l.beds.length} beds</li><li class="${S.petals>=l.petals?'ok':''}">Petals ${Math.min(S.petals,l.petals)}/${l.petals}</li></ul><button id="buy" class="go" ${S.petals>=l.petals?'':'disabled'}>Buy ${l.glass?'the greenhouse':l.name}</button></div><p>${who.name}, close by, can be hired to work it.</p>`,()=>$('buy').onclick=()=>{if(S.land[l.id]||S.petals<l.petals)return;S.petals-=l.petals;S.land[l.id]=Array(l.beds.length).fill(null);layLand(S.land);chunks.clear();for(const b of l.beds)puff(b.x+.5,b.y+.4,'#96604a');sfx.win();save();hud();shut();toast(`${l.glass?'The greenhouse':l.name} is yours! ${l.beds.length} beds, ready to plant.`)})}
