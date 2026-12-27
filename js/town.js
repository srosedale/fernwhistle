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
function actions(){if(visiting)return visitActions();const L=[];
  if(G&&G.state!=='run')L.push({x:G.x,y:G.y-.3,r:1.7,first:1,label:'Shoo',go:shoo});
  for(const f of folks())L.push({x:f.x,y:f.y,r:1.5,label:'Talk',go:()=>talk(f)});
  if(fading())FADED.forEach((q,i)=>{if(!S.clues[i])L.push({x:q.x,y:q.y,r:1.6,label:'Sneak up',go:()=>meet({id:q.id,fade:i})})});
  {const[x,y]=wrenAt();L.push({x,y,r:1.4,last:1,label:'Talk',go:talkWren})}
  L.push({x:16.5,y:18.9,r:1.5,label:'Build',go:openBench});
  for(const h of HANDS){const o=hs[h.id];L.push({x:o.x,y:o.y,r:1.3,last:1,label:'Talk',go:()=>talkHand(h)})}
  for(const l of LAND)if(!S.land[l.id])L.push({x:l.gate[1],y:FENCE_Y+.2,r:1.7,label:'Look',go:()=>openLand(l)});
  if(S.gates.sky){L.push({x:FIELD[0],y:FIELD[1]+.2,r:1.7,label:'Fly',go:openTravel},{x:PAD[0]+2.2,y:PAD[1],r:2,label:'Fly',go:openTravel})}
  if(S.bloom.auroria&&!S.ended4)L.push({x:TREE_AT[0],y:TREE_AT[1],r:2.2,label:'Wake it',go:wakeTree});
  if(showDay()){const[x,y]=showAt();L.push({x,y,r:1.6,label:'Show',go:openShow})}
  if(S.proj.dock)for(const[x,y]of WATERS)L.push({x,y,r:1.6,label:'Fish',go:openFish});
  L.push({x:37,y:45.3,r:1.3,label:'Cook',go:openKitchen});
  for(const [x,y] of BOARDS)L.push({x,y,r:1.5,label:'Orders',go:openOrders});
  for(const [x,y] of SHOPS)L.push({x,y,r:1.2,label:'Shop',go:openShop});
  for(const [x,y] of DOORS)L.push({x,y,r:.95,last:1,label:'Rest',go:openRest});
  for(const [x,y] of POSTS)L.push({x,y,r:1.4,label:S.far||S.gates.sky?'Travel':'Read',go:openTravel});
  S.deco.forEach((d,i)=>L.push({x:d.x,y:d.y,r:.9,last:2,label:'Pick up',go:()=>{S.deco.splice(i,1);S.stock[d.k]=(S.stock[d.k]||0)+1;sfx.pop();save();toast('Back in your bag.')}}));
  eachBed((q,i,p)=>{if(Math.abs(p.x-P.x)<3&&Math.abs(p.y-P.y)<3||i<100)L.push({x:p.x+.5,y:p.y+.5,r:1.35,plot:i,label:i<100&&S.hole[i]?'Fill in':!q?'Plant':q.u&&one(q.u).fresh?'Say hello':stageOf(q)===2?'Pick petals':q.w<=0?'Water':'Look',go:()=>plotGo(i)})});
  for(const g of GATES)if(!S.gates[g.id])L.push({x:g.x,y:g.y,r:1.5,label:S.tools[g.tool]?{shears:'Cut',bridge:'Bridge',lantern:'Light',key:'Unlock',waders:'Wade in',ladder:'Climb',fogbell:'Ring',balloon:'Climb in'}[g.tool]:'Look',go:()=>gate(g)});
  return L}
function nearest(){const[dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][P.dir],fx=P.x+dx*.7,fy=P.y-.1+dy*.7;let b=null,bd=9;for(const a of actions()){if(Math.hypot(a.x-P.x,a.y-P.y)>=a.r)continue;const d=a.first?-1:Math.hypot(a.x-fx,a.y-fy)+(a.last||0)*5;if(d<bd){b=a;bd=d}}return b}
function gate(g){if(!S.tools[g.tool]){sfx.no();return toast(g.no)}S.gates[g.id]=1;openGate(g);chunks.clear();sfx.win();buzz([30,40,60]);toast(g.yes);save();hud();if(g.id==='sky')flyTo('sky')}
function pickBed(i){const p=getP(i),b=posOf(i),n=bloomPay(p)+(pal('bonus')?1:0),d=PLANT[p.id];care(p.u,2);count('pick');S.petals+=n;S.bloom[p.id]=1;
  if(p.gold){const first=!S.gold[p.id];sfx.gold();buzz([20,40,60]);S.gold[p.id]=(S.gold[p.id]||0)+1;S.gcut[p.id]=(S.gcut[p.id]||0)+1;p.gold=0;puff(b.x+.5,b.y+.2,'#ffd23f');puff(b.x+.5,b.y,'#fff6cf');sfx.win();toast(`A golden ${d.name}! ${n} petals${first?', and a new gold star in your guide':''}. Sell the flower, or save it for an elixir.`)}
  else{S.cut[p.id]=(S.cut[p.id]||0)+(has(p.u,'bouquet')?2:1);sfx.bloom();buzz(12)}
  p.g=0;p.f=0;puff(b.x+.5,b.y+.3,d.a);return n}
function plotGo(i){const p=getP(i),b=posOf(i);if(i<100&&S.hole[i]){S.hole[i]=0;sfx.pop();puff(b.x+.5,b.y+.5,'#96604a');return save()}if(!p)return choosePlant(i);if(p.u&&one(p.u).fresh)return meetChild(p.u);
  if(stageOf(p)===2){const g=p.gold,n=pickBed(i);if(!g)toast(`${n} petals and a cut ${PLANT[p.id].name}. ${callIt(p.u||p.id)} will bloom again.`);save();hud();return}
  if(p.w<=0){p.w=WATER_FOR;sfx.pop();care(p.u,1);count('water');puff(b.x+.5,b.y+.4,'#7fd3e2');save();return}
  bed(i)}
const bits=[];function puff(x,y,f){for(let i=0;i<12;i++)bits.push({x,y,vx:(Math.random()-.5)*3,vy:-Math.random()*3-1,t:1,f})}

// ---------- companions ----------
const pal=k=>!!S.pal&&PLANT[K(S.pal)].pal===k, trail=[];let palT=0;
function follow(dt){if(!S.pal)return;const l=trail[trail.length-1];if(!l||Math.hypot(l[0]-P.x,l[1]-P.y)>4){trail.length=0;trail.push([P.x-.5,P.y])}else if(Math.hypot(l[0]-P.x,l[1]-P.y)>.12)trail.push([P.x,P.y]);while(trail.length>9)trail.shift();
  if((palT+=dt)<.4)return;palT=0;
  if(pal('water'))eachBed((p,i,b)=>{if(p&&p.w<=0&&stageOf(p)<2&&Math.hypot(b.x+.5-P.x,b.y+.5-P.y)<2){p.w=WATER_FOR;puff(b.x+.5,b.y+.4,'#7fd3e2')}});
  if(pal('guard')&&G&&G.state==='dig'&&G.t>.8&&Math.hypot(G.x-P.x,G.y-P.y)<9){gopherRun();S.petals+=GOPHER.reward;toast(`${callIt(S.pal)} chased a gopher away!`);save()}}
function scent(){let b=null,bd=16;const go=(x,y)=>{const d=Math.hypot(x-P.x,y-P.y);if(d<bd&&d>1){bd=d;b=[x,y]}},open=(x,y)=>{const a=areaAt(x,y);return!GATES.some(g=>g.id===a&&!S.gates[a])};
  FINDS.forEach(([,x,y],i)=>{if(lies(i)&&open(x,y))go(x+.5,y+.5)});for(const r of rustles)if(!S.seen[r.id]&&open(r.x,r.y))go(r.x,r.y-.3);return b}

// ---------- time of day and weather ----------
const frac=()=>S.tod/DAY.long%1, phase=()=>{const f=frac();return f<DAY.dusk?'Day':f<DAY.night?'Dusk':f<DAY.dawn?'Night':'Dawn'};
const night=()=>{const f=frac();return f<DAY.dusk?0:f<DAY.night?(f-DAY.dusk)/(DAY.night-DAY.dusk):f<DAY.dawn?1:1-(f-DAY.dawn)/(1-DAY.dawn)};
const roll=on=>{const[a,b]=on?RAIN.wet:RAIN.dry;return a+Math.random()*(b-a)};let wasPhase='';
function weather(dt){S.tod+=dt;if(day()>S.lastDay||S.lateMorning)newDay();S.rain.left-=dt;if(S.rain.left<=0){S.rain.on=!S.rain.on;S.rain.left=roll(S.rain.on);if(S.rain.on)toast('It is raining, and your garden is getting a drink.');spawn()}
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
const BOARDS=[[24.5,18.9],[67.5,17.9]],SHOPS=[[29,18.3],[72,18.3],[27,88.3]],DOORS=[[14,18.25],[58,28.25],[39,88.3]],POSTS=[[19.5,24.9],[62.5,23.9]];
const ready=o=>(S.cut[o.id]||0)>=o.n;
function newOrder(){const L=PLANTS.filter(p=>S.seen[p.id]&&!S.orders.some(o=>o.id===p.id));if(!L.length)return null;const w=L.map(p=>p.rare===3?1:3);let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while((r-=w[i])>0)i++;const p=L[i],n=p.rare===3?1:1+Math.floor(Math.random()*3),who=[...FOLK.filter(f=>S.far||f.x<W0).map(f=>f.name),HELPER.name];
  return{id:p.id,n,pay:n*PAY.rare[p.rare]*2+4,who:who[Math.floor(Math.random()*who.length)],say:Math.floor(Math.random()*ORDER_NOTES.length)}}
function specialOrder(){if(S.special||S.tod<S.specAt)return;const known=PLANTS.filter(p=>S.bloom[p.id]&&p.rare>1),rare=known.filter(p=>p.rare===3),L=rare.length&&Math.random()<.75?rare:known;if(!L.length)return;const p=L[Math.floor(Math.random()*L.length)],n=2+Math.floor(Math.random()*3),F=FOLK.filter(f=>S.far||f.x<W0);S.special={id:p.id,n,pay:n*(p.rare===3?SPECIAL.rare:SPECIAL.uncommon),who:F[Math.floor(Math.random()*F.length)].name};if(playing&&!sheetOpen)toast(`${S.special.who} has a special order on the board.`)}
function fillOrders(){specialOrder();while(S.orders.length<3){const o=newOrder();if(!o)break;S.orders.push(o)}}
function deliver(i,msg){const sp=i===-1,o=sp?S.special:S.orders[i];S.cut[o.id]-=o.n;S.petals+=o.pay;S.done++;if(sp){S.special=null;S.specAt=S.tod+SPECIAL.every}else S.orders.splice(i,1);sfx.win();const un=[...HATS,...COATS,...DECOR].filter(x=>x.orders===S.done);save();hud();toast(msg+(un.length?` New in the shop: ${un.map(x=>x.name.toLowerCase()).join(', ')}.`:''))}
function openOrders(){fillOrders();tabbed('Notice board',[{id:'orders',name:'Orders',html:()=>(S.orders.length?'':'<p>No orders yet. Meet a plant or two first, so people know what you grow.</p>')+(S.special?(o=>`<div class="tool special"><div class="order">${pic(o.id)}<div><h3>Special: ${o.n} ${PLANT[o.id].name}</h3><p>${o.who} pays extra for these.</p></div></div><ul><li class="${ready(o)?'ok':''}">You have ${S.cut[o.id]||0} cut</li><li>Pays ${o.pay} petals</li></ul><button class="go" data-give="-1" ${ready(o)?'':'disabled'}>Deliver</button></div>`)(S.special):'')+S.orders.map((o,i)=>{const p=PLANT[o.id],h=S.cut[o.id]||0;return `<div class="tool ${ready(o)?'have':''}"><div class="order">${pic(o.id)}<div><h3>${o.n} ${p.name}</h3><p>${o.who} wants ${o.n>1?'them':'one'} ${ORDER_NOTES[o.say]}</p></div></div><ul><li class="${ready(o)?'ok':''}">You have ${h} cut</li><li>Pays ${o.pay} petals</li></ul><div class="row"><button class="go" data-give="${i}" ${ready(o)?'':'disabled'}>Deliver</button><button class="plain" data-swap="${i}">Different order</button></div></div>`}).join('')+`<p>Every bloom you pick also gives you one cut flower. Orders filled so far: ${S.done}.${S.special?'':' A special order for something rare turns up every few minutes.'}</p>`,wire:()=>{
  $('shBody').querySelectorAll('[data-give]').forEach(b=>b.onclick=()=>{const i=+b.dataset.give,o=i<0?S.special:S.orders[i];if(!o||!ready(o))return;deliver(i,`${o.who} loves them! ${o.pay} petals.`);openOrders()});
  $('shBody').querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{const i=+b.dataset.swap,o=newOrder();if(o){S.orders[i]=o;save();openOrders()}else toast('Meet more kinds of plant to get other orders.')})}},
  {id:'req',name:'Today',html:requestHtml,wire:requestWire},{id:'plan',name:'Town plans',html:plansHtml,wire:plansWire}])}
function openShop(){const lock=x=>(x.orders&&S.done<x.orders)||(x.show&&!S.shows[x.show]),price=(x,own)=>x.orders&&S.done<x.orders?`After ${x.orders} orders`:own?own:`${x.petals} petals`;
  const wear=(L,k)=>L.map(x=>{const own=S.own[x.id]||!x.petals,on=S.wear[k]===x.id;return `<button class="card ${on?'on':''} ${lock(x)&&!own?'un':''}" data-wear="${k}" data-id="${x.id}" ${!own&&(lock(x)||S.petals<x.petals)?'disabled':''}><canvas data-wear='${JSON.stringify(k==='hat'?{hat:x.hat,band:x.band,top:x.top||null}:{coat:x.coat})}'></canvas>${x.name}<small>${on?'Wearing':price(x,own&&'Put on')}</small></button>`});
  const q=(a,f,again)=>each('button['+a+']',d=>{f(d);save();hud();again()});
  const dress=k=>({html:()=>paged(k,wear(k==='hat'?HATS:COATS,k),x=>x),wire:a=>q('data-wear',d=>{const x=(d.wear==='hat'?HATS:COATS).find(x=>x.id===d.id);if(!S.own[x.id]&&x.petals){if(lock(x)||S.petals<x.petals)return;S.petals-=x.petals;S.own[x.id]=1}S.wear[d.wear]=x.id;sfx.yes()},a)});
  tabbed('Shop',[{id:'sell',name:'Sell',html:sellBlock,wire:sellWire},
   {id:'seed',name:'Seedlings',html:()=>paged('shopseed',PLANTS.filter(p=>S.seen[p.id]),p=>`<button class="card" data-seed="${p.id}" ${S.petals<SEED[p.rare]?'disabled':''}>${pic(p.id,0,'data-s="1"')}${p.name}<small>${SEED[p.rare]} petals</small></button>`,'<p>Meet a plant first.</p>'),wire:a=>q('data-seed',d=>{const p=PLANT[d.seed];if(S.petals<SEED[p.rare])return;S.petals-=SEED[p.rare];S.bag[p.id]=(S.bag[p.id]||0)+1;sfx.yes();toast(`${p.name} is in your bag.`)},a)},
   {id:'deco',name:'Garden',html:()=>paged('shopdeco',DECOR.filter(d=>!d.stall),d=>`<button class="card ${lock(d)?'un':''}" data-deco="${d.id}" ${lock(d)||S.petals<d.petals?'disabled':''}><canvas data-o="${d.id}"></canvas>${d.name}<small>${S.stock[d.id]?`You have ${S.stock[d.id]}`:price(d)}</small></button>`),wire:a=>q('data-deco',d=>{const x=DECOR.find(x=>x.id===d.deco);if(lock(x)||S.petals<x.petals)return;S.petals-=x.petals;S.stock[x.id]=(S.stock[x.id]||0)+1;sfx.yes();toast(`${x.name} is in your bag. Open the bag to put it down.`)},a)},
   {id:'hat',name:'Hats',...dress('hat')},{id:'coat',name:'Coats',...dress('coat')}],()=>`<p class="purse">You have <b>${S.petals}</b> petals.</p>`)}
function putDown(k){if(!(S.stock[k]>0))return;const[dx,dy]=[[0,1],[-1,0],[1,0],[0,-1]][P.dir];let x=P.x+dx*.95,y=P.y+dy*.8;x=Math.round(x*2)/2;y=Math.round(y*4)/4;const t=World.at(Math.floor(x),Math.floor(y));shut();
  if(hit(x,y)||World.patch[t]||World.ground[t]===SHALLOW||World.ground[t]===BRIDGE||S.deco.some(d=>Math.hypot(d.x-x,d.y-y)<.45)){sfx.no();return toast('There is no room for that here. Face an open spot and try again.')}
  if(S.deco.length>=60)return toast('You have put down 60 decorations, which is the most there is room for.');
  S.stock[k]--;S.deco.push({k,x,y});sfx.pop();puff(x,y,'#ffd23f');save()}
const AT={home:'Fernwhistle',coast:'Tidewick',sky:'Cloudrest'};
function openTravel(){const z=zoneOf(P.x,P.y),L=['home','coast','sky'].filter(k=>k!==z&&(k==='coast'?S.far:k==='sky'?S.gates.sky:1));if(!S.far&&!S.gates.sky)return sheet('Signpost','<p>One arm points to Fernwhistle. The other says Tidewick, by the sea: take the Humming Meadow road east, through the old gate.</p>');
  sheet('Where to?',`<div class="row">${L.map(k=>`<button class="go" data-to="${k}">${AT[k]}</button>`).join('')}</div><p>${z==='sky'||S.gates.sky?'The balloon goes wherever you like. ':''}${z==='sky'?'':'The carrier snail knows the way between the towns, and is faster than it looks.'}</p>`,()=>each('[data-to]',d=>{if(z==='sky'||d.to==='sky')return flyTo(d.to);shut();[P.x,P.y]=d.to==='coast'?[62.5,25]:[19.5,26];P.dir=0;trail.length=0;snapCam();sfx.win();save()}))}

// ---------- the petal rake ----------
let raking=false,rakeLast=null;
function setRake(on){raking=on;rakeLast=null;stop();$('rake').textContent=on?'Done':'Rake';$('rake').setAttribute('aria-pressed',on);if(on)toast('Drag across your beds to pick blooms and water dry beds.')}
function rakeAt(px,py,start){const x=px/Z/T+cam.x,y=py/Z/T+cam.y,a=start||!rakeLast?[x,y]:rakeLast,n=Math.max(1,Math.ceil(Math.hypot(x-a[0],y-a[1])/.2));let got=0;rakeLast=[x,y];
  for(let k=0;k<=n;k++){const u=a[0]+(x-a[0])*k/n,v=a[1]+(y-a[1])*k/n;eachBed((p,i,b)=>{if(!p||u<b.x-.1||u>b.x+1.1||v<b.y-.35||v>b.y+1)return;if(stageOf(p)===2){if(!p.keep){pickBed(i);got++}}else if(p.w<=0){p.w=WATER_FOR;sfx.pop();puff(b.x+.5,b.y+.4,'#7fd3e2');got++}})}
  if(Math.random()<.5)bits.push({x,y,vx:(Math.random()-.5),vy:-1,t:.6,f:'#fff6e6'});if(got){save();hud()}}
