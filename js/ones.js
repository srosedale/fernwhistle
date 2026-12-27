// One of a kind: every plant you keep has its own nature, traits, colour, name and trust in you.
// S.mine holds them by a key such as 'p12'. Everything else (S.bag, fields) is seedlings of a kind.
// A key is either one of these or the id of a kind, so most functions take both.
const NATURES={
  bold:    {name:'Bold',    says:'charges straight in', atk:1.1, hp:.95},
  sturdy:  {name:'Sturdy',  says:'is very hard to knock over', atk:.95, hp:1.1},
  quick:   {name:'Quick',   says:'is always first to everything', pace:4},
  gentle:  {name:'Gentle',  says:'is good at looking after others', heal:1.3},
  cheerful:{name:'Cheerful',says:'loves company, and trusts you sooner', bond:1.6},
  curious: {name:'Curious', says:'learns fast', xp:1.25},
  stubborn:{name:'Stubborn',says:'will not give up when it is tired', last:1.25},
  proud:   {name:'Proud',   says:'was born for the flower show', show:8}
};
const TRAITS={
  early:  {name:'Early Riser',  does:'Grows a third faster.', show:1},
  roots:  {name:'Deep Roots',   does:'Never needs watering.', show:1},
  nectar: {name:'Sweet Nectar', does:'Its blooms pay half as much again.', show:2},
  bouquet:{name:'Double Bloom', does:'Gives two cut flowers every time.', show:4},
  lucky:  {name:'Lucky Leaf',   does:'Opens gold four times as often.', show:3},
  owl:    {name:'Night Owl',    does:'Grows twice as fast at night, and hits harder then.', show:2},
  rain:   {name:'Rain Dancer',  does:'Grows twice as fast in the rain, and hits harder then.', show:2},
  bark:   {name:'Thick Bark',   does:'Takes a little less damage in battle.', show:1},
  sap:    {name:'Quick Sap',    does:'Starts every battle with 2 extra sap.', show:1},
  company:{name:'Good Company', does:'The beds beside it grow faster.', show:2},
  vivid:  {name:'Vivid Blood',  does:'Its seedlings are far more likely to come out in a new colour.', show:3},
  scent:  {name:'Heady Scent',  does:'Judges cannot stay away from it at a flower show.', show:9}
};
// Colours. The first five turn up in the wild now and then. The rest only come from pairing two colours.
const HUES={
  dawn:  {name:'Dawn',  a:'#ff9d7a',b:'#ffd9c2',c:'#fff1e0'}, honey:{name:'Honey',a:'#f2b01e',b:'#ffe28c',c:'#fff6d6'}, frost:{name:'Frost',a:'#a9d4f5',b:'#eef8ff',c:'#ffffff'},
  mint:  {name:'Mint',  a:'#7fdcb0',b:'#d8f9e6',c:'#f6fff4'}, dusk: {name:'Dusk', a:'#a07ae0',b:'#dcc8ff',c:'#f6efff'},
  coral: {name:'Coral', a:'#ff6472',b:'#ffb3a0',c:'#fff0dc',of:['dawn','honey']}, midnight:{name:'Midnight',a:'#3b3f86',b:'#8f9af0',c:'#e6e9ff',of:['dusk','frost']},
  lagoon:{name:'Lagoon',a:'#1fa8b8',b:'#a6f0e6',c:'#effffb',of:['mint','frost']}, orchid:{name:'Orchid',a:'#e060b0',b:'#ffc0e6',c:'#fff0fa',of:['dawn','dusk']},
  lime:  {name:'Lime',  a:'#a9d62f',b:'#e8fa9c',c:'#fcffe6',of:['honey','mint']}, opal: {name:'Opal', a:'#f3e4f6',b:'#bfeee6',c:'#fffdf6',of:['two','rare colours']}
};
const WILD_HUES=['dawn','honey','frost','mint','dusk'], BRED=Object.keys(HUES).filter(h=>HUES[h].of);
const ONES={hue:.035, mutate:.06, hearts:[0,12,40,90,170,280], names:['Pip','Moss','Biscuit','Clementine','Nettle','Button','Marzipan','Fig','Tansy','Pickle','Juno','Waffle','Bramble','Olive','Pudding','Sprig','Wren','Toffee','Hazel','Bean','Poppet','Rhubarb','Dot','Sorrel','Crumpet','Maple','Bumble','Peaches','Truffle','Winnie','Sage','Noodle']};
// a dark face stays dark, or the eyes would disappear
const pale=c=>parseInt(c.slice(1,3),16)+parseInt(c.slice(3,5),16)+parseInt(c.slice(5,7),16)>380;
const TINT={}, tinted=(id,h)=>TINT[id+h]??=(p=>({...p,hue:h,a:mix(p.a,.86,HUES[h].a),b:mix(p.b,.86,HUES[h].b),c:pale(p.c)?mix(p.c,.6,HUES[h].c):p.c,l:mix(p.l,.22,HUES[h].a)}))(PLANT[id]);

const oneOf=L=>L[Math.floor(Math.random()*L.length)], K=k=>S.mine?.[k]?.id??k, one=k=>S.mine?.[k];
const callIt=k=>{const m=one(k);return m?m.n||formName(m.id,m.f):formName(k,formOf(k))};
const heartsOf=k=>{const b=one(k)?.b||0;let n=0;while(n<5&&b>=ONES.hearts[n+1])n++;return n};
const has=(k,t)=>!!one(k)?.tr.includes(t), hue=k=>one(k)?.c||'';
const heartRow=n=>`<span class="hearts" aria-label="${n} of 5 hearts">${'♥'.repeat(n)}<i>${'♥'.repeat(5-n)}</i></span>`;
// what a wild plant is like. Rolled when it appears, so an unusual colour shows in the grass.
const rollWild=id=>{const odds=ONES.hue*(pal('luck')?2:1)*(S.proj?.dome?2:1)*(S.track===id?1.5:1),tr=[oneOf(Object.keys(TRAITS))];if(Math.random()<.22){const t=oneOf(Object.keys(TRAITS));if(t!==tr[0])tr.push(t)}return{nat:oneOf(Object.keys(NATURES)),tr,c:Math.random()<odds?oneOf(WILD_HUES):''}};
function keepOne(id,g={},more={}){const u='p'+(S.nextU=(S.nextU||0)+1);S.mine[u]={id,n:'',nat:'cheerful',tr:[],c:'',xp:xpFor(BATTLE.startLv),f:0,b:0,mv:null,...g,...more};if(g.c)sawHue(id,g.c);return u}
function sawHue(id,c){if(c)(S.hues[id]??={})[c]=1}
// trust grows with care you give by hand
function care(k,n){const m=one(k);if(!m)return;const was=heartsOf(k);m.b=Math.min(400,m.b+n*(NATURES[m.nat].bond||1));const now=heartsOf(k);if(now>was&&playing){sfx.heart();toast(`${callIt(k)} trusts you more: ${now} heart${now>1?'s':''}.${now===3?` It has learned ${Battle.charm(KIN[m.id][0]).name}.`:now===5?' It has learned Together.':''}`)}}
// levels are kept for each plant, and the best of a kind is what your seedlings of that kind grow up to look like
function learnXp(k,n){const m=one(k);if(!m){own(k).xp+=n;return}m.xp+=Math.round(n*(NATURES[m.nat].xp||1));best(m)}
function best(m){const o=own(m.id);o.xp=Math.max(o.xp,m.xp);o.f=Math.max(o.f,m.f)}
const bedOf=k=>{let b=-1;eachBed((p,i)=>{if(p?.u===k)b=i});return b};
const family=()=>Object.keys(S.mine);
// ---------- turning a game from before this into one with plants of its own ----------
// Every kind you had met becomes one plant with the level and form that kind had. Nothing is taken from the bag or the beds.
function settleIn(s){if(s.mine)return;s.mine={};s.hues={};s.nextU=0;const key={};
  for(const p of PLANTS)if(s.seen[p.id]){const w=s.pw?.[p.id]||{xp:xpFor(BATTLE.startLv),f:0},u='p'+(++s.nextU);key[p.id]=u;s.mine[u]={id:p.id,n:'',nat:oneOf(Object.keys(NATURES)),tr:[oneOf(Object.keys(TRAITS))],c:'',xp:w.xp,f:w.f,b:s.bloom?.[p.id]?ONES.hearts[1]:0,mv:null}}
  if(s.pal===undefined)s.pal=null;s.team=(s.team||[]).map(id=>key[id]).filter(Boolean);if(s.pal)s.pal=key[s.pal]||null;if(Object.keys(key).length)s.converted=1}

// ---------- pollen: two plants of yours in bloom side by side make a seedling by morning ----------
const recipeOf=(a,b)=>PLANTS.find(h=>h.from&&(h.from[0]===a&&h.from[1]===b||h.from[0]===b&&h.from[1]===a));
function childHue(A,B){const a=A.c||'',b=B.c||'',vivid=A.tr.includes('vivid')||B.tr.includes('vivid'),dust=A.dust||B.dust;if(dust){A.dust=B.dust='';return dust}
  if(a&&b&&a!==b){const made=BRED.find(h=>HUES[h].of.includes(a)&&HUES[h].of.includes(b))||(BRED.includes(a)&&BRED.includes(b)?'opal':'');if(made&&Math.random()<(vivid?.8:.5))return made;return oneOf([a,b])}
  if(a&&a===b)return Math.random()<.85?a:'';if(a||b)return Math.random()<.5?a||b:'';return Math.random()<ONES.mutate*(vivid?4:1)?oneOf(WILD_HUES):''}
function childOf(ua,ub,id){const A=one(ua),B=one(ub);if(!id){const h=recipeOf(A.id,B.id);id=h&&Math.random()<.4?h.id:oneOf([A.id,B.id])}
  const pool=[...new Set([...A.tr,...B.tr])].filter(()=>Math.random()<.62);if(!pool.length)pool.push(oneOf([...A.tr,...B.tr,'early']));if(Math.random()<.15)pool.push(oneOf(Object.keys(TRAITS)));
  const lv=Math.max(BATTLE.startLv,Math.min(12,Math.round((lvOf(A.xp)+lvOf(B.xp))/4)));
  return keepOne(id,{nat:Math.random()<.1?oneOf(Object.keys(NATURES)):oneOf([A.nat,B.nat]),tr:[...new Set(pool)].slice(0,3),c:childHue(A,B)},{xp:xpFor(lv),par:[callIt(ua),callIt(ub)],fresh:1})}
// every pair that could make a seedling tonight, as [bed, bed, garden]
function pairs(){const L=[];for(const g of gardens()){const ok=k=>{const p=getP(k);return p?.u&&stageOf(p)===2},B_=g.P.map((_,k)=>g.base+k).filter(ok);
    for(const a of B_)for(const b of beside(a))if(b>a&&ok(b))L.push([a,b,g]);
    if(S.proj.hive&&B_.length>1)for(let n=0;n<2;n++){const a=oneOf(B_),b=oneOf(B_.filter(x=>x!==a));L.push([a,b,g,1])}}return L}
const roomIn=g=>g.P.findIndex((p,k)=>!p&&!g.hole[k]);
function morning(){const L=pairs();let made=0,full=0;const used=new Set(),most=S.proj.hive?3:2;
  for(const[a,b,g]of L.sort((x,y)=>(x[3]||0)-(y[3]||0)||Math.random()-.5)){if(made>=most)break;if(used.has(a)||used.has(b))continue;const k=roomIn(g);if(k<0){full=1;continue}
    const u=childOf(getP(a).u,getP(b).u);used.add(a);used.add(b);g.P[k]={id:S.mine[u].id,g:0,w:WATER_FOR,u};S.seen[S.mine[u].id]=(S.seen[S.mine[u].id]||0)+1;made++}
  if(playing){if(made){sfx.win();toast(made>1?`${made} new seedlings came up in the night! Go and see them.`:'A new seedling came up in the night! Go and see it.')}else if(full&&!S.told.full){S.told.full=1;toast('Two of your plants would like a seedling. Leave one bed empty for it.')}}
  if(made)save();return made}
// meeting a seedling for the first time
function meetChild(u){const m=one(u);if(!m)return;delete m.fresh;save();hud();reveal(u,`A new ${PLANT[m.id].name}`,()=>naming(u))}
const aboutOne=u=>{const m=one(u),n=NATURES[m.nat];return `<div class="facts"><p><b>${n.name}.</b> It ${n.says}.</p>${m.tr.map(t=>`<p><b>${TRAITS[t].name}.</b> ${TRAITS[t].does}</p>`).join('')}${m.c?`<p><i class="dot" style="background:${HUES[m.c].a}"></i><b>${HUES[m.c].name}.</b> ${HUES[m.c].of?'A colour that never grows wild.':'A rare colour.'}</p>`:''}</div>`};
function naming(u,then=()=>plantPage(u)){const m=one(u),idea=()=>{const used=family().map(k=>S.mine[k].n),L=ONES.names.filter(n=>!used.includes(n));return oneOf(L.length?L:ONES.names)};
  sheet(m.n?'A new name':'What will you call it?',`${pic(u,0,'class="big" data-w="150" data-h="158"')}${m.n?'':aboutOne(u)}<form id="nmForm" class="svform"><input id="nm" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Its name" value="${esc(m.n||idea())}"><button class="go">Done</button></form><button id="nmMore" class="plain">Another idea</button>`,()=>{
    const done=()=>{m.n=$('nm').value.trim().slice(0,14);save();sfx.yes();then()};$('nmForm').onsubmit=e=>{e.preventDefault();done()};$('nmMore').onclick=()=>$('nm').value=idea()})}
