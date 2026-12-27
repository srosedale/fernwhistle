// ---------- heads-up display ----------
// Each step of the story works out what is still missing: {text, to} with to = where to go, in tiles.
const reach=a=>!GATES.some(g=>g.id===a&&!S.gates[a])&&(!AREAS[a]?.coast||!!S.gates.coast)&&(!AREAS[a]?.sky||!!S.gates.sky);
const nearestOf=L=>L.reduce((b,q)=>!b||Math.hypot(q[0]-P.x,q[1]-P.y)<Math.hypot(b[0]-P.x,b[1]-P.y)?q:b,null);
const HOME=[14,19.4], BENCH=[16.5,19.6];
// the nearest grass where a plant you want could be: a rustle if there is one, any clump if not
function grassFor(ok){const r=rustles.filter(r=>!r.bold&&ok(PLANT[r.id])&&reach(r.area));if(r.length)return nearestOf(r.map(r=>[r.x,r.y]));
  const A=[...new Set(PLANTS.filter(p=>!p.from&&ok(p)&&reach(p.area)).map(p=>p.area))];return nearestOf(A.flatMap(a=>patchTiles[a].map(o=>[o.x,o.y])))}
const unmet=p=>!p.from&&!S.seen[p.id];
const sayPart=k=>PART_SAY[k]||'a '+PARTS[k].toLowerCase(), giver=k=>FOLK.find(f=>f.quests.some(q=>q.give?.[k])), WANTS={spring:unmet,handle:unmet,rope:p=>p.id==='buttoncap',strap:p=>p.area==='dunes'&&!S.seen[p.id],line:p=>p.id==='pearlpod'};
function needsOf(t){const L=[];
  for(const[k,n]of Object.entries(t.need)){const have=Math.min(n,S.parts[k]||0),item={label:PARTS[k]+(n>1?` ${have} of ${n}`:''),ok:have>=n};L.push(item);if(item.ok)continue;const f=giver(k);
    if(!f){const o=FINDS.map((q,i)=>({q,i})).filter(({q,i})=>q[0]===k&&lies(i));item.text=`Look for ${sayPart(k)} ${PART_AT[k]}${n>1?` (${have} of ${n})`:''}`;item.to=nearestOf(o.filter(({q})=>reach(areaAt(q[1],q[2]))).map(({q})=>[q[1]+.5,q[2]+.7]))}
    else{const q=f.quests.find(q=>q.give?.[k]);if(q.done(S)){item.text=`See ${f.name}, who has ${sayPart(k)} for you`;item.to=[f.x,f.y]}
      else{item.text={spring:'Catch 3 kinds of plant, then see Mabel',rope:'Catch a Buttoncap in Bramblewood, then see Otto',handle:'Catch 9 kinds of plant, then see Juniper',strap:'Catch all 3 plants of the Whistling Dunes, then see Isla',line:'Catch a Pearlpod in the Tidepools, then see Marlow'}[k]+` (${q.prog(S).toLowerCase().replace('buttoncap','Buttoncap').replace('pearlpod','Pearlpod')})`;item.to=grassFor(WANTS[k])||[f.x,f.y]}}}
  if(keen())for(const[k,n]of Object.entries(t.flowers||{})){const have=Math.min(n,S.cut[k]||0),nm=PLANT[k].name;L.push({label:S.seen[k]?`Cut ${nm} ${have} of ${n}`:'A flower you have not met',ok:have>=n,text:S.seen[k]?`Grow and pick ${nm} (${have} of ${n})`:`Catch ${aName(PLANT[k]).toLowerCase().slice(0,2).trim()} ${nm} ${IN[PLANT[k].area]}`,to:S.seen[k]?HOME:grassFor(p=>p.id===k)})}
  L.push({label:`Petals ${Math.min(S.petals,t.petals)} of ${t.petals}`,ok:S.petals>=t.petals,text:`Pick petals from your garden (${S.petals} of ${t.petals})`,to:HOME});return L}
const DONE={fade:()=>S.fade>0,clues:()=>S.clues.every(Boolean),vesper:()=>S.vesper>1,prism:()=>!!S.bloom.prismelle,colour:()=>S.ended3,...DONE4};
// what to do in the steps that are neither a tool to build nor a plant to find
const TODO={
  fade:()=>({text:'See Mabel in Fernwhistle: her flowers have gone grey',to:[26.5,19.8]}),
  clues:()=>{const L=FADED.filter((_,i)=>!S.clues[i]),to=nearestOf(L.map(q=>[q.x,q.y+.6])),q=L.find(q=>q.x===to[0]&&q.y+.6===to[1]);return{text:`Sneak up on the faded ${PLANT[q.id].name} ${IN[PLANT[q.id].area]} (${3-L.length} of 3)`,to}},
  vesper:()=>({text:S.vesper?'Beat Vesper on Greywater Isle':'Follow the path to the house on Greywater Isle',to:[VESPER.x,VESPER.y+.7]}),
  prism:()=>S.seen.prismelle?{text:'Keep your Prismelle planted and watered until it blooms',to:HOME}:!S.seen.sunnybun?{text:'Catch a Sunnybun in Humming Meadow',to:grassFor(p=>p.id==='sunnybun')}:{text:'Grow a Foglet beside a Sunnybun, next to an empty bed',to:HOME},
  colour:()=>({text:'Take the Prismelle to Vesper on Greywater Isle',to:[VESPER.x,VESPER.y+.7]}),
  alba:()=>({text:'Say hello to Alba in Cloudrest',to:folkAt('alba')}),
  hearts:()=>loved()>=3?{text:'Show your plants to Alba in Cloudrest',to:folkAt('alba')}:{text:`Earn three hearts with three of your plants (${loved()} of 3). Water them, pick their blooms and walk with them`,to:HOME},
  cup:()=>S.alba<2?{text:'Show your plants to Alba in Cloudrest',to:folkAt('alba')}:(f=>({text:`Win the Cloud Cup: battle ${f.name} (${cupWon()} of 3)`,to:folkAt(f.id)}))(CLOUDFOLK.filter(f=>!S.wins[f.id]).sort((a,b)=>RIVALS[a.id].lv-RIVALS[b.id].lv)[0]),
  aurora:()=>S.seen.auroria?{text:'Keep your Auroria planted and watered until it blooms',to:HOME}:!S.seen.icelette?{text:'Catch an Icelette on Frostfern Slope',to:grassFor(p=>p.id==='icelette')}:{text:'Grow a Lanternelle beside an Icelette, next to an empty bed',to:HOME},
  tree:()=>({text:'Show the Auroria to the Heart Tree in Cloudrest',to:[TREE_AT[0],TREE_AT[1]+1]})};
const folkAt=id=>(f=>[f.x,f.y+.7])(CLOUDFOLK.find(f=>f.id===id));
const stepDone=q=>DONE[q.id]?DONE[q.id]():q.id==='first'?found(S)>0&&(S.planted||found(S)>2):q.plant==='moonbell'?!!S.ended:q.plant==='beaconbloom'?!!S.ended2:q.plant?!!S.seen[q.plant]:!!S.gates[q.id];
// What to do next: {name, why, text, to, needs, extra}. extra = the story is over and this is a side goal.
function nextStep(){for(const c of STORY)for(const q of c.steps){if(stepDone(q))continue;const o={step:q,chapter:c,name:q.name,why:q.why,needs:[]};
    if(q.id==='first'){const has=family().length>0||Object.values(S.bag).some(v=>v>0);return Object.assign(o,has?{text:'Plant your find in a bed beside your house',to:[11.5,20.6]}:{text:'Walk into the rustling grass west of your house',to:grassFor(p=>p.area==='lanes')})}
    if(TODO[q.id])return Object.assign(o,TODO[q.id]());
    if(q.plant)return Object.assign(o,{text:`Find the ${PLANT[q.plant].name} ${IN[PLANT[q.plant].area]}${['beaconbloom','lanternelle'].includes(q.plant)?', at night':''}`,to:grassFor(p=>p.id===q.plant)});
    const g=GATES.find(g=>g.id===q.id),t=TOOLS.find(t=>t.id===q.tool);if(S.tools[t.id])return Object.assign(o,{text:{woods:'Cut the brambles on the road north',isle:'Bridge the water at the end of the east road',hollow:'Take the lantern to the dark path in Bramblewood',coast:'Unlock the old gate at the east end of Humming Meadow',tide:'Wade through the shallows east of Tidewick',cliffs:'Hang the rope ladder at the cliff north of Tidewick',pale:'Ring the fog bell on the beach south of Tidewick',sky:'Climb into the balloon in Humming Meadow'}[q.id],to:[g.x,g.y]});
    o.tool=t;o.needs=needsOf(t);const m=o.needs.find(n=>!n.ok);return Object.assign(o,m?{text:m.text,to:m.to}:{text:`Build the ${t.name.toLowerCase()} at your workbench`,to:BENCH})}
  const x=extras().find(x=>!x.done&&x.text);return x?{extra:1,name:x.name,why:'',text:x.text,to:x.to,needs:[]}:{extra:1,name:'Everything is done',why:'',text:'You have done everything there is, for now!',to:null,needs:[]}}
// things to do beside the story
function extras(){const L=[];
  for(const f of [...FOLK,...(S.gates.sky?CLOUDFOLK:[])]){if(f.x>=W0&&f.y<H1&&!S.gates.coast)continue;const q=f.quests[S.q[f.id]||0];if(q&&(q.done(S)||S.ended2))L.push({name:q.done(S)?`${f.name} has a reward for you`:`Help ${f.name}`,note:q.done(S)?(q.petals?q.petals+' petals':'Go and say hello'):q.prog(S),text:q.done(S)?`See ${f.name} for your reward`:null,to:[f.x,f.y]})}
  const wild=PLANTS.filter(unmet),mix=PLANTS.filter(p=>p.from&&!S.seen[p.id]&&(!p.isle||S.vesper>1)&&(!p.from.some(f=>AREAS[PLANT[f].area]?.sky)||S.gates.sky)),w=wild.find(p=>reach(p.area)&&canShow(p))||wild.find(p=>reach(p.area));
  L.push({name:'Fill the field guide',note:`${found(S)} of ${PLANTS.length} found`,done:found(S)===PLANTS.length,text:w?`Find ${wild.length} more wild plant${wild.length>1?'s':''}: try ${IN[w.area].replace(/^(in|on) (the )?/,'')}${w.when?' '+WHEN[w.when]:''}`:mix.length?`Grow a new plant: put ${PLANT[mix[0].from[0]].name} beside ${PLANT[mix[0].from[1]].name}, next to an empty bed`:null,to:w?grassFor(p=>p.id===w.id):HOME});
  const RF=ribbonsOf(),rib=RF.filter(f=>S.wins[f.id]).length,foe=RF.find(f=>!S.wins[f.id]&&(f.x<W0||f.y>=H1||S.gates.coast));L.push({name:'Win a ribbon from every neighbour',note:`${rib} of ${RF.length} won`,done:rib===RF.length,text:foe?`Battle ${foe.name} for a ribbon`:null,to:foe&&[foe.x,foe.y+.6]});
  if(S.gates.woods){const l=LAND.filter(l=>!S.land[l.id]&&(l.id!=='shore'||S.gates.coast)).sort((a,b)=>a.petals-b.petals)[0];L.push({name:'Buy more land to grow on',note:`${Object.keys(S.land).length} of ${LAND.length} bought`,done:!l,text:l&&S.petals>=l.petals?`Buy ${l.name}, south of ${l.id==='shore'?'Tidewick':'Humming Meadow'}`:null,to:l&&[l.gate[1],FENCE_Y+1.2]})}
  {const n=everyone().filter(f=>warmth(f.id)===4).length,p=PLANS.filter(p=>S.proj[p.id]).length,h=PLANTS.reduce((a,p)=>a+Object.keys(S.hues[p.id]||{}).length,0),pl=PLANS.find(p=>!S.proj[p.id]);
    L.push({name:'Make firm friends',note:`${n} of ${everyone().length} at four hearts`,done:n===everyone().length});
    if(found(S)>5)L.push({name:'Finish the town plans',note:`${p} of ${PLANS.length} built`,done:!pl,text:pl&&S.petals>=pl.petals?`Build the ${pl.name.toLowerCase()}: see the notice board`:null,to:[24.5,19.6]},{name:'Collect colours',note:`${h} seen`},{name:'Win rosettes at the flower show',note:`${S.rosettes} won`});if(S.proj.dock)L.push({name:'Fill the pond book',note:`${Object.keys(S.fish).length} of ${FISH.length}`,done:Object.keys(S.fish).length===FISH.length})}
  return L}
// a new thing gets the top line for a while, then the story has it back
const NEWS=[['fight',()=>found(S)>=5&&!S.fights,'New: challenge Mabel to a plant battle, or open Team'],
  ['land',()=>!S.landSeen&&!Object.keys(S.land).length&&S.gates.woods&&S.petals>=LAND[0].petals,'New: there is land for sale at the south end of Humming Meadow'],
  ['cook',()=>!S.cookSeen&&!S.made&&Object.values(S.cut).reduce((a,b)=>a+b,0)>=20,'New: turn flowers into things to sell, at your workbench'],
  ['plans',()=>found(S)>=6&&S.petals>=PLANS[0].petals&&!Object.keys(S.proj).length,'New: the notice board in Fernwhistle has plans for the town']], newsAt={};
function news(){for(const[k,on,t]of NEWS){if(S.told[k]||!on())continue;newsAt[k]??=clock;if(clock-newsAt[k]>30){S.told[k]=1;continue}return t}}
function goal(){if(visiting)return `Visiting ${visiting.card.who}`;if(G&&G.state!=='run')return guarded()?'A gopher is coming, but that bed is protected':wrenComes()?`A gopher is after your garden. ${HELPER.name} is on the way`:'A gopher is after your garden! Shoo it away';
  if(S.hole.some(Boolean))return 'Fill in the hole the gopher left in your garden';
  return playing&&news()||nextStep().text}
function openStory(){if(visiting)return;const n=nextStep(),at=n.step&&STORY.indexOf(n.chapter),over=!n.step;
  tabbed('Your story',[{id:'now',name:'Now',html:()=>`<div class="tool special"><h3>${over?'The story so far is finished':'Next: '+n.name}</h3>${n.why?`<p>${n.why}</p>`:''}${over?`<p>You found the Moonbell, lit the lighthouse, brought the colours home and woke the Heart Tree. Here is something else to do.</p>`:''}<p><b>${n.text}.</b></p>
   ${n.needs.length?`<p>For the ${n.tool.name.toLowerCase()} you need:</p><ul>${n.needs.map(q=>`<li class="${q.ok?'ok':''}">${q.ok?'✓ ':''}${q.label}</li>`).join('')}</ul>`:''}
   ${n.to?`<div class="row"><button id="stMap" class="go">Show me on the map</button><button id="stArrow" class="plain">${S.noArrow?'Show the arrow':'Hide the arrow'}</button></div>`:''}</div>`,wire:a=>{if(n.to){$('stMap').onclick=()=>openMap(null,zoneOf(...n.to));$('stArrow').onclick=()=>{S.noArrow=!S.noArrow;save();a()}}}},
   {id:'past',name:'Chapters',html:()=>STORY.map((c,i)=>!over&&i>at?`<p>Chapter ${i+1} starts when you finish chapter ${i}.</p>`:`<details ${i===at||(over&&i===STORY.length-1)?'open':''}><summary>Chapter ${i+1}: ${c.name}</summary><p>${c.about}</p><ol class="steps">${c.steps.map(q=>stepDone(q)?`<li class="ok">${q.name}</li>`:q===n.step?`<li class="now">${q.name}</li>`:'<li class="later">Not yet known</li>').join('')}</ol></details>`).join('')},
   {id:'more',name:'Whenever you like',html:()=>`<ul class="extras">${extras().sort((a,b)=>!!a.done-!!b.done).slice(0,vh<560?5:9).map(x=>`<li class="${x.done?'ok':''}"><span>${x.name}</span><small>${x.done?'Done':x.note}</small></li>`).join('')}</ul>`}])}

// ---------- the arrow that leads the way ----------
// Follows the paths you can really walk: a flood fill from where you stand, a few times a second at most.
let guide=null,guideT=0;
function findWay(to){const sx=Math.floor(P.x),sy=Math.floor(P.y),from=new Int32Array(W*H).fill(-1),Q=[World.at(sx,sy)];from[Q[0]]=Q[0];let best=Q[0],bd=1e9;
  for(let q=0;q<Q.length;q++){const k=Q[q],x=k%W,y=(k-x)/W,d=Math.hypot(x+.5-to[0],y+.5-to[1]);if(d<bd-.01){bd=d;best=k}if(d<.8)break;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const n=World.at(u,v);if(from[n]<0&&!World.solid[n]){from[n]=k;Q.push(n)}}}
  const way=[];for(let k=best;k!==from[k];k=from[k])way.push(k);const k=way[Math.max(0,way.length-5)];return k===undefined?null:[k%W+.5,Math.floor(k/W)+.6]}
function lead(dt){if((guideT-=dt)>0)return;guideT=.4;if(S.noArrow||visiting||busy()||G||S.hole.some(Boolean)){guide=null;return}
  let to=nextStep().to;if(!to){guide=null;return}const z=zoneNow(),tz=zoneOf(...to);if(z!==tz){if(z==='sky')to=[PAD[0]+1,PAD[1]];else if(tz==='sky'&&z==='home')to=[FIELD[0],FIELD[1]+.6];else if(S.far)to=[POSTS[z==='coast'?1:0][0],POSTS[z==='coast'?1:0][1]+.5]}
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
const DROPS='<path class="wet" d="M8 19l-1.4 3M13 19l-1.4 3M18 19l-1.4 3"/>', CLOUDY='<path class="cl" d="M7 17.5a4 4 0 0 1-.4-8A5.4 5.4 0 0 1 17 8.6a4.5 4.5 0 0 1 .4 8.9z"/>';
function skyIcon(){const p=phase(),moon='<path class="moon" d="M15.5 3.5a8.7 8.7 0 1 0 5.2 12.2A7.3 7.3 0 0 1 15.5 3.5z"/>',sun='<circle class="sun" cx="12" cy="12" r="4.6"/><path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M5.2 18.8l1.7-1.7M17.1 6.9l1.7-1.7"/>',low='<path class="sun low" d="M6 17a6 6 0 0 1 12 0z"/><path d="M2.5 17h19M12 5.5V8M4.6 9.6l1.8 1.6M19.4 9.6l-1.8 1.6"/>';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${p.toLowerCase()}">${S.rain.on?CLOUDY+DROPS:p==='Day'?sun:p==='Night'?moon:low}</svg>`}
