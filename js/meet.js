// ---------- meeting a plant ----------
let M=null;
const dots=(n,m)=>'●'.repeat(n)+'○'.repeat(Math.max(0,m-n));
// You start a few steps behind it. Hold to creep closer while its back is turned, and freeze when it looks round.
// How close you are is how much it trusts you. M.look: away, warn (a rustle), look (staring) or by (you are beside it).
const sn=()=>keen()?SNEAK.keen:SNEAK.easy, some=([a,b])=>a+Math.random()*(b-a), habit=()=>HABITS[HABIT_OF[M.p.id]]||HABITS.dreamy;
const trustAt=n=>n>=1?3:n>=.66?2:n>=.33?1:0, aName=p=>/^[AEIOU]/.test(p.name)?'An '+p.name:'A '+p.name;
function meet(r){const p=PLANT[r.id],n=pal('calm')?SNEAK.head:0;rustles=rustles.filter(o=>o!==r);
  M={p,g:r.g||rollWild(r.id),fade:r.fade,near:n,view:n,trust:trustAt(n),pat:sn().patience,max:sn().patience,mood:'wary',hop:0,state:'care',t:0,out:0,hold:false,look:'away',left:0,turn:0,treat:1,step:0,pad:0,seen:0};M.left=some(habit().away)+.6;
  stop();sfx.rustle();$('meet').hidden=false;$('hud').hidden=true;$('mDone').hidden=$('mLift').hidden=$('mPick').hidden=true;$('mCare').hidden=false;$('mName').textContent=r.fade!==undefined?'Faded '+p.name:S.seen[p.id]?p.name:'Who is this?';meetSize();
  $('mText').textContent=r.fade!==undefined?'All its colour is gone, and it is badly frightened. Go gently.':`${S.seen[p.id]?aName(p):'A shy new plant'}${M.g.c?' in a rare colour':''}, looking the other way.`;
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
  if(M.hit){const id=M.p.id,first=!S.seen[id],pals=M.trust>2?WARY.friends:0,faded=M.fade!==undefined;S.seen[id]=(S.seen[id]||0)+1;S.bag[id]=(S.bag[id]||0)+pals+(faded?1:0);count('catch');sawHue(id,M.g.c);if(S.track===id)S.track=null;M.state='won';M.mood='happy';M.hop=1;M.first=first;sfx.win();buzz(M.g.c?[40,30,40,30,90]:[30,40,60]);if(M.g.c)sfx.gold();$('mName').textContent=(M.g.c?HUES[M.g.c].name+' ':'')+M.p.name;
    if(faded){S.clues[M.fade]=1;S.parts.bell=(S.parts.bell||0)+1;$('mText').textContent=FADED[M.fade].say+' It goes home with you.'}
    else{$('mText').textContent=`${first?`You found ${M.p.name}!`:'Got it!'} ${NATURES[M.g.nat].name}, with ${M.g.tr.map(t=>TRAITS[t].name).join(' and ')}.${M.g.c?` And look at that colour: ${HUES[M.g.c].name}!`:''}${pals?' A friend came along too.':''}${first?' '+M.p.note:''}`;
      if(!first){$('mPick').hidden=false;$('mKeep').className=M.g.c?'go':'';$('mSeed').className=M.g.c?'':'go';$(M.g.c?'mKeep':'mSeed').focus({preventScroll:true});return save()}M.kept=keepOne(id,M.g)}
    $('mDone').hidden=false;$('mDone').focus({preventScroll:true});save()}
  else{M.pat-=missCost();M.pulled=0;M.mood='wary';sfx.no();pips();if(M.pat<=0)return flee('The roots slip free and it dives underground.');M.state='care';$('mCare').hidden=false;setNear(M.near-SNEAK.miss);turnTo('look',1.2,'Missed! It pulls free and shuffles away. Keep still.');M.seen=0;M.caught=false}}
function sneakHelp(){const n=S.seen[M.p.id],h=habit();sheet('Sneaking up',`<div class="tool have"><h3>Creep and freeze</h3><p>Hold the button to creep closer while its back is turned. It rustles before it looks round. Let go and keep still until it turns away.</p></div><div class="tool"><h3>Trust</h3><p>The closer you get, the more it trusts you. Grab it whenever you like, but from far away it takes several good pulls in a row. Get right beside it for one easy pull, and a friend comes along too.</p></div><div class="tool"><h3>Patience</h3><p>Being seen moving uses 1, and so does a missed pull${keen()&&KEEN.miss[M.p.rare]>1?` (${KEEN.miss[M.p.rare]} with this plant)`:''}. A miss with no trust uses 1 more. When it runs out, the plant burrows away.</p></div>${n?`<p><b>${h.name}.</b> ${h.tip} Its favourite treat is ${CARE[M.p.fav].toss}.</p>`:'<p>You can toss one treat to make it look away. Once you have caught a kind, you know its habits and its favourite treat.</p>'}`)}
$('mHelp').onclick=()=>{if(M&&M.state==='care'&&!sheetOpen)sneakHelp()};
function flee(s){M.state='gone';$('mCare').hidden=$('mLift').hidden=true;$('mText').textContent=s+(M.fade!==undefined?' It has not gone far. Try again when you are ready.':' There will be others.');$('mDone').hidden=false;$('mDone').focus({preventScroll:true})}
// keep it as one of your own, or let it join the seedlings that teach and sell
function pickKeep(keep){if(!M||M.state!=='won'||$('mPick').hidden)return;$('mPick').hidden=true;if(keep)M.kept=keepOne(M.p.id,M.g);else S.bag[M.p.id]=(S.bag[M.p.id]||0)+1;save();leave()}
$('mKeep').onclick=()=>pickKeep(true);$('mSeed').onclick=()=>pickKeep(false);
function leave(){if(!M)return;const won=M.state==='won',id=M.p.id,kept=M.kept;const last=won&&M.fade!==undefined&&S.clues.every(Boolean);M=null;$('meet').hidden=true;$('hud').hidden=false;hud();
  if(last){setLook();toast('Three pieces of silver, and they fit together. It looks like a bell.')}
  if(won&&found(S)===1&&S.seen[id]===1)toast('Take it home and plant it in a bed beside your house.');
  if(won&&id==='beaconbloom'&&!S.ended2){S.ended2=true;save();sheet('The lighthouse is lit',`${pic(id,0,'class="big" data-w="200" data-h="210"')}<p>The Beaconbloom opens, and far below the great lamp catches. Boats turn for home. In Tidewick, somebody starts to cheer.</p><p>That is the end of the second chapter. But the light reaches a long way out to sea, and somebody else has seen it.</p>`);return}
  if(won&&id==='moonbell'&&!S.ended){S.ended=true;save();sheet('The Moonbell rings',`${pic('moonbell',0,'class="big" data-w="200" data-h="210"')}<p>All over Fernwhistle, windows open. You have found the rarest flower in Moon Hollow, and the whole town heard it.</p><p>That is the end of the first chapter. Beyond the old gate at the east end of Humming Meadow lies another town, Tidewick. You will need a key.</p>`);return}
  if(kept)naming(kept,()=>{shut();if(found(S)===2)first('keep','Plants of your own','<p>Each plant you <b>keep</b> has a name, a nature, traits and trust in you. It can fight, evolve, and have seedlings.</p><p>The rest are <b>seedlings</b>: use them to fill beds and to teach your own plants.</p>')})}
const mc=$('meetArt'),mg=mc.getContext('2d');function meetSize(){mc.width=vw*dpr;mc.height=vh*dpr}
const SCENE={lanes:['#ffe2b8','#ffc58a','#8ccf6e','#5fae55'],meadow:['#bfe9f2','#ffe9a8','#b4d95c','#7fb443'],woods:['#a9dcc0','#5fae8c','#3f8f63','#256e55'],isle:['#b9ecf0','#6cc7d6','#74cfa2','#3f9b7c'],hollow:['#241d52','#4a3f94','#4a4a9c','#2b2766'],dunes:['#bfeaf2','#ffeec2','#ecd392','#cdb463'],tide:['#c3eef0','#8fd6dc','#e6d3a0','#3f9d8c'],cliffs:['#cfe6f7','#f4f0e0','#b7c99a','#7f9f6a'],pale:['#dedbe4','#efedf2','#c9c5d0','#a09ca8'],bright:['#cfe6f7','#ffe3ea','#bcdca0','#7fae6c'],terrace:['#bfe3ee','#ffe6d2','#cfd9a0','#a8b86f'],frost:['#cfe2f6','#f6f2fb','#e9f1f8','#bcd0e4'],star:['#4f58a8','#b79ad6','#8f86c4','#5f5aa0']};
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
  c.save();c.beginPath();c.rect(0,0,vw,y+16*e);c.clip();c.translate(vw/2+(warn?Math.sin(clock*38)*2.4*e:0),y-up+M.out*k*130);const flip=Math.max(.1,Math.abs(1-2*M.turn));c.scale(k*flip,k);drawPlant(c,M.p.id,{t:clock,hue:M.g.c,mood:M.turn>.5?M.mood:'away',fade:M.fade!==undefined&&M.state!=='won'});c.restore();
  if(M.state==='care'&&(warn||M.look==='look')){const s=.7+e*.6,X=vw/2+k*52,Y=Math.max(130,y-k*96);c.font=`700 ${Math.round(46*s)}px Gaegu, Nunito, sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#fffdf6';c.strokeText(warn?'?':'!',X,Y);c.fillStyle=warn?PEN:'#d25a49';c.fillText(warn?'?':'!',X,Y)}
  for(const[Y,X,s,i]of G_)if(Y>y)tuft(X,Y,s,i);
  if(M.toss!==undefined&&(M.toss+=dt)<1){const u=M.toss,X=vw*.3+(vw*.36+k*20)*u,Y=base-(base-y+20)*u-Math.sin(u*Math.PI)*90;petals(c,X,Y,5,0,11,5,PEN,u*9);petals(c,X,Y,5,0,9,4,'#f8dfa0',u*9)}
  if(M.state!=='gone'&&M.state!=='won'){const s=Math.min(1.7,Math.max(1,K*.75)),low=M.hold?.9:.82;c.save();c.translate(vw/2-Math.max(k*58,vw*.17),base+30);c.scale(s,s*low);drawPerson(c,{dir:3,step:M.step,...look(),pack:1});c.restore()}Paint.coarse=false;
  for(let i=0;i<14;i++)tuft((i+.5)/14*vw,base+58+(i*37%14),1.25,i);
  if(S.rain.on&&M.p.area!=='hollow')drops(c);
  if(M.state==='won')for(let i=0;i<10;i++){const a=i/10*TAU+clock,r=K*70+Math.sin(clock*4+i)*8;petals(c,vw/2+Math.cos(a)*r,base-K*48+Math.sin(a)*r*.8,5,0,9,3.4,i%2?'#ffd23f':'#fff',a)}
  if(M.state==='lift'){$('mark').style.left=markAt()*100+'%';if(M.drift){M.z=zoneAt(M.t);$('zone').style.left=M.z*100+'%'}}if(M.state==='stopped'&&(M.wait-=dt)<=0)settle()}
