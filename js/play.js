// ---------- input ----------
const keys={},stick={id:null,x:0,y:0,dx:0,dy:0};
function stop(){if(M)M.hold=false;stick.id=null;stick.dx=stick.dy=0;$('stick').hidden=true;for(const k in keys)keys[k]=false}
const busy=()=>Cozy.on||!playing||sheetOpen||!!M||!!B||!!Sc;
cv.addEventListener('pointerdown',e=>{if(busy()||stick.id!==null)return;if(raking){stick.id=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch{}rakeAt(e.clientX,e.clientY,true);return}stick.id=e.pointerId;stick.x=e.clientX;stick.y=e.clientY;stick.dx=stick.dy=0;try{cv.setPointerCapture(e.pointerId)}catch{}const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;if(raking)return rakeAt(e.clientX,e.clientY);let x=e.clientX-stick.x,y=e.clientY-stick.y;const d=Math.hypot(x,y),m=Math.min(d,44);if(d){x*=m/d;y*=m/d}stick.dx=m<7?0:x/44;stick.dy=m<7?0:y/44;$('stick').firstChild.style.transform=`translate(${x}px,${y}px)`});
for(const e of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,v=>{if(v.pointerId===stick.id)stop()});
const KM={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'d',s:'d'};
addEventListener('keydown',e=>{if(Sc)return;if(e.key==='Escape'&&sheetOpen)return shut();if(busy())return;const k=KM[e.key]||KM[e.key.toLowerCase()];if(k){keys[k]=true;e.preventDefault()}else if((e.key===' '||e.key==='e')&&!e.repeat){e.preventDefault();cur?.go()}});
addEventListener('keyup',e=>{const k=KM[e.key]||KM[e.key.toLowerCase()];if(k)keys[k]=false});
addEventListener('blur',stop);addEventListener('resize',()=>{size();if(M)meetSize();if(B)fightSize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)save()}else if(playing&&!visiting){const away=(Date.now()-S.t)/1000;if(away>3){growAll(Math.min(away,259200));awayWork(away);S.t=Date.now()}}});
$('goal').onclick=tapNote;$('bMore').onclick=()=>unfold(!$('hud').classList.contains('open'));$('bStory').onclick=()=>openStory();$('hud').querySelector('nav').addEventListener('click',()=>unfold(false));$('world').addEventListener('pointerdown',()=>unfold(false));$('gRun').onclick=runHome;$('gSend').onclick=sendWren;$('gBack').onclick=runBack;$('rake').onclick=()=>setRake(!raking);$('act').onclick=()=>{if(!busy())cur?.go()};$('bBag').onclick=openBag;$('bTeam').onclick=openTeam;$('bGuide').onclick=openGuide;$('bMap').onclick=openMap;$('bMenu').onclick=openMenu;$('bPals').onclick=()=>openFriends();$('gHome').onclick=goHome;$('shClose').onclick=$('shade').onclick=shut;$('mLift').onpointerdown=e=>{e.preventDefault();pull()};$('bStop').onclick=pull;$('bStop').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)pull()}};$('mDone').onclick=leave;
const wake=()=>{if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
function quiet(){wake();goHome();stop();if(playing)save();World.season='summer';sprites.clear();Paint.clear();const from=Date.now();$('title').hidden=true;$('hud').hidden=true;msgs.length=0;msg='';
  Cozy.open({sfx,sheet,shut,known:()=>Object.keys(S.seen),muted:()=>S.mute,mute:()=>{S.mute=!S.mute;save()},left:()=>{setLook();if(playing){const a=Math.min(259200,(Date.now()-from)/1000);growAll(a);awayWork(a);save();$('hud').hidden=false;hud()}else $('title').hidden=false}})}
$('bCozy').onclick=()=>Saves.ask(quiet);
$('bPlay').onclick=()=>Saves.ask(()=>{playing=true;$('title').hidden=true;$('hud').hidden=false;wake();sfx.yes();hud();save();tellAway();whatsNew()});

// ---------- walking ----------
const R=.27, wall=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);if(!World.inside(i,j)||World.solid[World.at(i,j)])return true;return folks().some(f=>Math.hypot(f.x-x,f.y-y)<.38)};
const hit=(x,y)=>wall(x-R,y-.2)||wall(x+R,y-.2)||wall(x-R,y+.12)||wall(x+R,y+.12);
const TOWNS={town:'Fernwhistle',town2:'Tidewick',town3:'Cloudrest',fields:'The Fields',shore:'Seaview'};
let cur=null,area='',stepN=0,saveT=0,dusk=0;
function walk(dt){let x=stick.dx+(keys.r?1:0)-(keys.l?1:0),y=stick.dy+(keys.d?1:0)-(keys.u?1:0);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
  if(m>.05){const v=4.3*(pal('speed')?1.2:1)*dt,nx=P.x+x*v,ny=P.y+y*v;let ok=false;if(visiting&&(nx<2.3||nx>31||ny<13.7||ny>29.6))return toast('The postcard ends here.');if(!hit(nx,P.y)){P.x=nx;ok=true}if(!hit(P.x,ny)){P.y=ny;ok=true}
    P.dir=Math.abs(x)>Math.abs(y)?(x<0?1:2):(y<0?3:0);P.step+=dt*11*Math.min(1,m);const n=Math.floor(P.step/Math.PI);if(n!==stepN){stepN=n;if(ok)sfx.step()}}else P.step=0;
  if(!visiting)FINDS.forEach(([k,fx,fy],i)=>{if(lies(i)&&Math.hypot(fx+.5-P.x,fy+.6-P.y)<.75){S.got[i]=1;S.parts[k]=(S.parts[k]||0)+1;sfx.yes();puff(fx+.5,fy+.4,'#ffd23f');const t=TOOLS.find(t=>t.need[k]);toast(`${PARTS[k]} found! It is for the ${t.name.toLowerCase()}.`);save();hud()}});
  const r=rustles.find(r=>Math.hypot(r.x-P.x,r.y-.3-P.y)<.7);if(r)return r.bold?wildFight(r):meet(r);
  const a=areaAt(P.x,P.y);if(a!==area){area=a;const el=$('place');el.textContent=TOWNS[a]||AREAS[a].name;if(zoneOf(P.x,P.y)==='coast')S.far=true;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1600)}
  follow(dt);S.x=P.x;S.y=P.y}

// ---------- the frame ----------
let clock=0,last=0,growT=0;
function draw(){cx.setTransform(1,0,0,1,0,0);const s=Z*dpr*T,w=vw/Z/T,h=vh/Z/T;
  for(let j=Math.floor(cam.y/CH);j*CH<cam.y+h;j++)for(let i=Math.floor(cam.x/CH);i*CH<cam.x+w;i++){const x=Math.round((i*CH-cam.x)*s),y=Math.round((j*CH-cam.y)*s);if(i<0||j<0||i*CH>=W||j*CH>=H)continue;cx.drawImage(chunk(i,j),x,y,Math.round(((i+1)*CH-cam.x)*s)-x,Math.round(((j+1)*CH-cam.y)*s)-y)}
  // paint one piece of ground just out of sight per frame, so walking never waits for paint
  ahead:for(let j=Math.floor((cam.y-2.5)/CH);j*CH<cam.y+h+2.5;j++)for(let i=Math.floor((cam.x-2.5)/CH);i*CH<cam.x+w+2.5;i++)if(i>=0&&j>=0&&i*CH<W&&j*CH<H&&!chunks.has(i+','+j)){chunk(i,j);break ahead}
  const L=[],seen=(x,y,m=2.4)=>x>cam.x-m&&x<cam.x+w+m&&y>cam.y-.5&&y<cam.y+h+5.6;
  for(const o of World.objs)if(!o.gone&&seen(o.x,o.y))L.push([o.y,()=>{if(o.kind!=='tuft')return stamp(o.kind,o);const o2=greyed(o)?{...o,area:lawn('pale')}:o;const r=rustles.find(r=>r.tx===o.tx&&r.ty===o.ty),d=Math.hypot(o.x-P.x,o.y-.2-P.y);
      const sx=r?Math.sin(clock*(calm?4:16))*.2*(Math.sin(clock*2.3+r.x)>-.2?1:0):d<.6?(o.x-P.x)*.5:Math.sin(clock*1.4+o.x+o.y)*.04;stamp('tuft',o2,sx);
      if(r){for(let i=0;i<3;i++){const u=(clock*.9+i/3)%1;cx.globalAlpha=1-u;petals(cx,-16+i*16+Math.sin(u*6+i)*5,-24-u*26,4,0,r.g?.c?9:6,r.g?.c?3.2:2.2,r.g?.c?HUES[r.g.c].a:PLANT[r.id].a,clock*2);cx.globalAlpha=1}if(r.bold){const y=-60+Math.sin(clock*5)*4;ell(cx,0,y,14,14,'#4a2f5c');ell(cx,0,y,11.5,11.5,'#ef4f56');rr(cx,-2.2,y-7.5,4.4,9,2,'#fff');ell(cx,0,y+5,2.5,2.5,'#fff')}else if(r.id===S.track){const y=-58+Math.sin(clock*4)*4;ell(cx,0,y,14,14,'#4a2f5c');petals(cx,0,y+1,5,2,8,3.4,'#ffd23f',0,1);ell(cx,0,y+1,4,4,'#ffd23f')}}},o.x]);
  for(const g of GATES)if(!S.gates[g.id])for(const [x,y]of g.tiles)if(seen(x,y)){if(g.id==='coast')L.push([y+.98,()=>gateArt(cx),x+.5]);if(g.id==='cliffs')L.push([y+.9,()=>stamp('stone',{v:.7}),x+.5]);if(g.id==='woods')L.push([y+.9,()=>stamp('bramble',{}),x+.5]);if(g.id==='hollow')L.push([y+.98,()=>{rr(cx,-24,-50,48,50,0,'rgba(18,8,44,.86)');for(const d of[-9,9])ell(cx,d+Math.sin(clock)*3,-28,3,Math.sin(clock*1.3+x)>.9?.6:3.6,'#ffe08a')},x+.5])}
  if(!visiting)FINDS.forEach(([,x,y],i)=>{if(lies(i)&&seen(x,y))L.push([y+.8,()=>{cx.save();cx.translate(0,-2-Math.abs(Math.sin(clock*2.4))*5);OBJ.part(cx,{});cx.restore();const k=(clock*.7+i*.3)%1;petals(cx,9,-24,4,0,10*Math.sin(k*Math.PI),2,'#fff',.4,1)},x+.5])});
  eachBed((p,i,b)=>{if(p&&seen(b.x,b.y))L.push([b.y+.78,()=>{const st=stageOf(p);cx.save();const k=st===2?.6:st===1?.66:.8;cx.scale(k,k);drawPlant(cx,p.id,{t:clock+i,stage:st,form:formOf(p.u||p.id),hue:hue(p.u),gold:st===2&&p.gold});cx.restore();if(p.u&&st===2&&!visiting&&!one(p.u).fresh){const h=heartsOf(p.u);if(h>2)shape(cx,'#e8705c','M20-8C12-13 15-18 20-14C25-18 28-13 20-8Z')}if(p.w<=0&&st<2&&!visiting){ell(cx,16,-34,9,9,'#fff');shape(cx,'#2f8fb5','M16-41Q22-33 16-29Q10-33 16-41Z')}if(st===2&&p.gold){const y=-76+Math.sin(clock*4)*4;ell(cx,0,y,14,14,'#4a2f5c');petals(cx,0,y+1,5,2,8,3.4,'#ffd23f',0,1);ell(cx,0,y+1,4,4,'#ffd23f')}else if(p.u&&one(p.u)?.fresh&&!visiting){const y=-70+Math.sin(clock*4)*4;ell(cx,0,y,14,14,'#4a2f5c');shape(cx,'#ff9aae',`M0 ${y+8}C-13 ${y-1}-7 ${y-10}0 ${y-4}C7 ${y-10}13 ${y-1}0 ${y+8}Z`)}else if(st===2&&!p.keep)petals(cx,19,-46+Math.sin(clock*4+i)*3,4,0,8,2.6,'#fff',0,1);if(p.keep){rr(cx,12,-20,3,20,1,'#7d4a35');rr(cx,4,-30,19,13,4,'#fff6e6');shape(cx,'#ef4f56','M13.5-19.5C7-24 10-28.5 13.5-25.5C17-28.5 20-24 13.5-19.5Z')}},b.x+.5])});
  for(const l of LAND){const own=!!S.land[l.id],glass=!!l.glass&&own;for(const q of l.wall)if(seen(q.x,q.y))L.push([q.y+.9,()=>wallArt(cx,q.v,glass,q.y===50),q.x+.5]);
    if(!own&&seen(l.x,46,9)){L.push([FENCE_Y+.95,()=>saleArt(cx),l.gate[1]]);for(const b of l.beds)if((b.x+b.y)%2)L.push([b.y+.95,()=>stamp('tuft',{area:l.id==='shore'?'dunes':'meadow',v:(b.x*7%10)/10}),b.x+.5])}
    if(glass&&seen(l.x,46,9))L.push([60,()=>roofArt(cx,l),l.x0,FENCE_Y])}
  if(!visiting)for(const h of HANDS){const o=hs[h.id];if(seen(o.x,o.y))L.push([o.y,()=>{drawPerson(cx,{dir:o.dir,step:o.step,hat:h.hat,coat:h.coat,skin:h.skin,hair:h.hair});if(S.hands[h.id]!==1){ell(cx,0,-86,11,11,'#4a2f5c');shape(cx,'#4a2f5c','M-4-77L0-69L5-77Z');for(const d of[-4.5,0,4.5])ell(cx,d,-86,1.6,1.6,'#fff')}},o.x])}
  S.plots.forEach((_,i)=>{const b=World.plots[i];if(S.wire[i])L.push([-2,()=>drawWire(cx),b.x,b.y]);if(S.hole[i])L.push([-2,()=>drawHole(cx),b.x,b.y])});
  S.pin.forEach((n,h)=>{if(n>=0)L.push([19.04,()=>drawPinwheel(cx,{on:n>0,t:calm?0:clock}),PINS[h].x])});
  for(const d of S.deco)if(seen(d.x,d.y))L.push([d.y,()=>stamp(d.k,{v:.3}),d.x]);
  for(const[x,y]of BOARDS)if(!visiting&&seen(x,y)&&((S.req?.d===today()&&!S.req.done&&reqGot(S.req)>=S.req.n)||S.orders.some(ready)||(S.special&&ready(S.special))))L.push([y+.4,()=>{const q=-84+Math.sin(clock*3)*3;ell(cx,0,q,11,11,'#ef4f56');petals(cx,0,q,5,1,6,2.4,'#fff')},x]);
  if(S.pal&&trail.length){const q=trail[0],mv=stick.dx||stick.dy||Object.values(keys).some(Boolean);L.push([q[1]+.02,()=>{cx.save();cx.translate(0,mv?-Math.abs(Math.sin(clock*9))*7:0);cx.scale(.44,.44);drawPlant(cx,K(S.pal),{t:clock,form:formOf(S.pal),hue:hue(S.pal)});cx.restore()},q[0]])}
  if(S.tools.scarecrow)L.push([17.85,()=>drawScarecrow(cx,calm?0:clock),10.9]);
  if(G)L.push([G.y+.06,()=>{if(G.state==='travel')mound(cx,15+Math.sin(clock*12)*2);else{drawGopher(cx,{t:clock,up:G.up,mood:G.mood});if(G.state==='dig'){const u=1-G.t/GOPHER.dig;rr(cx,-24,-68,48,9,4.5,'#4a2f5c');rr(cx,-22,-66,44*u,5,2.5,u>.35?'#ffd23f':'#ef4f56')}}},G.x]);
  skyThings(L,seen);planThings(L,seen);
  if(fading()&&!visiting)FADED.forEach((q,i)=>{if(!S.clues[i]&&seen(q.x,q.y))L.push([q.y,()=>{cx.save();cx.scale(.62,.62);drawPlant(cx,q.id,{t:clock+i,mood:'wary',fade:1});cx.restore();const y=-84+Math.sin(clock*3)*3;ell(cx,0,y,11,11,PEN);petals(cx,0,y,5,1,6,2.4,'#d8d4dc')},q.x])});
  for(const f of folks())if(seen(f.x,f.y))L.push([f.y,()=>{const near=Math.hypot(f.x-P.x,f.y-P.y)<2.5;drawPerson(cx,{dir:near?(Math.abs(P.x-f.x)>Math.abs(P.y-f.y)?(P.x<f.x?1:2):(P.y<f.y?3:0)):f.dir||0,step:near?0:f.step||0,...(f===VESPER&&S.ended3?{hat:'#c86fb0',coat:'#4f9fc0'}:f===HOST?look(visiting.card.wear):{hat:f.hat,coat:f.coat}),skin:f.skin||'#e8b48c',hair:f.hair||'#6b3a2a'});const q=markOn(f);if(q){const y=-84+Math.sin(clock*3)*3;ell(cx,0,y,11,11,q.done(S)?'#ef4f56':'#4a2f5c');shape(cx,q.done(S)?'#4a2f5c':'#4a2f5c',`M-4 ${y+9}L0 ${y+17}L5 ${y+9}Z`);if(q.done(S))petals(cx,0,y,5,1,6,2.4,'#fff');else for(const d of[-4.5,0,4.5])ell(cx,d,y,1.6,1.6,'#fff')}},f.x]);
  if(!visiting){const[x,y]=wrenAt();L.push([y,()=>{drawPerson(cx,{dir:wr.dir,step:S.help?wr.step:0,hat:HELPER.hat,coat:HELPER.coat,skin:HELPER.skin,hair:HELPER.hair});if(S.help&&wr.t>0){rr(cx,-16,-82,32,8,4,'#4a2f5c');rr(cx,-14,-80,28*Math.min(1,wr.t/HELPER.work),4,2,'#9bd873')}else if(!S.help||S.rest){ell(cx,0,-86,11,11,'#4a2f5c');shape(cx,'#4a2f5c','M-4-77L0-69L5-77Z');for(const d of[-4.5,0,4.5])ell(cx,d,-86,1.6,1.6,'#fff')}},x])}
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
function tick(dt){clock+=dt;music();if(Cozy.on)return Cozy.tick(dt);if(Sc)return paintScene(dt);act_?.tick(dt);if(playing&&!visiting){helper(dt);handsWork(dt);townLife(dt);if(!sheetOpen)weather(dt)}if(M){paintMeet(dt)}else if(B){paintFight(dt)}else{
    if(!busy()&&S.ended2&&!S.fade&&!S.told.ch3){S.told.ch3=1;setLook();save();sheet('Chapter 3: The stolen colours',`<p>${STORY[2].about}</p><p>Mabel, in Fernwhistle, is asking for you. Her window boxes were bright red yesterday. This morning they are grey.</p><button id="ch3" class="go">Go and see</button>`,()=>$('ch3').onclick=shut)}
    if(!busy()&&S.ended3&&!S.told.ch4){S.told.ch4=1;save();sheet('Chapter 4: '+STORY[3].name,`<p>${STORY[3].about}</p><button id="ch4" class="go">Look up</button>`,()=>$('ch4').onclick=shut)}
    news_(dt);if(!busy())walk(dt);if(!busy()&&!visiting)gophers(dt);gopherBar(dt);lead(dt);const c=camTarget(),k=1-Math.exp(-dt*7);cam.x+=(c.x-cam.x)*k;cam.y+=(c.y-cam.y)*k;dusk+=((areaAt(P.x,P.y)==='hollow'?1:0)-dusk)*k*.5;
    for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=7*dt;b.t-=dt*1.3}for(let i=bits.length;i--;)if(bits[i].t<=0)bits.splice(i,1);
    cur=busy()?null:nearest();const a=$('act');a.hidden=!cur;if(cur&&a.textContent!==cur.label)a.textContent=cur.label;
    if(!M&&!B)draw()}
  if((growT+=dt)>1){if(playing&&!visiting){growAll(growT);specialOrder();dailies()}growT=0;hud();if(dirtyBeds){dirtyBeds=false;save()}}
  {const r=!visiting&&S.tools.rake&&(Math.hypot(P.x-9.5,P.y-19)<8.5||LAND.some(l=>S.land[l.id]&&P.x>l.x0-2&&P.x<l.x1+3&&P.y>40&&P.y<51));$('rake').hidden=!r;if(!r&&raking)setRake(false)}
  if((spawnT-=dt)<0){spawnT=2.5;spawn()}
  if((saveT+=dt)>6&&playing){saveT=0;save()}}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;requestAnimationFrame(frame);if(innerWidth!==vw||innerHeight!==vh)dispatchEvent(new Event('resize'));if(!window.__hold)tick(dt)}

window.claude?.hot?.snapshot?.(()=>({save:S,playing}));
function boot(d){size();const s=good(d?.save)?d.save:load();if(s)adopt(s);for(let i=0;i<5;i++)spawn();hud();if(d?.playing)$('bPlay').click();connect();requestAnimationFrame(frame)}
document.fonts?.ready?.then(()=>sprites.clear());
window.game={evoPlan,canEvolve,vesperLv,finish,brighten,lvlOf:lvl,nextStep,extras,openStory,findWay,guide:()=>guide,gardens,getP,setP,openLand,openKitchen,using,start,brew,talkHand,hs,handsWork,choosePlant,pickBed,bed,specialOrder,fav,route,quiet,B:()=>B,suggest,rivalFight,wildFight,choose,plantPage,openTeam,lvl,settle,raid:()=>raid,flee,hired:()=>wr,helper,canShow,openOrders,openShop,openRest,openTravel,putDown,setRake,phase,night,get S(){return S},P,rustles:()=>rustles,meetNow:id=>meet({id,g:rollWild(id)}),M:()=>M,tick,hit,adopt,fresh,growAll,actions,sneak,treat,lift,pull,leave,talk,save,goal,markAt,gopherCome,gophers,guardOf,G:()=>G,next:v=>gNext=v,wr,awayWork,talkWren,hint};
Saves.ready({sheet,shut,save:()=>{if(playing)save();if(Cozy.on)Cozy.save()},town:()=>visiting?visiting.own:S,garden:Cozy.copy,goodTown:good,goodGarden:Cozy.good,begun:()=>playing||!!load()||!!Cozy.copy()});
const hot=window.claude?.hot;if(hot?.ready)hot.ready(boot);else boot(hot?.data);
