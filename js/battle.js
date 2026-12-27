// Plant battles: the rules and numbers only. Drawing and buttons live in game.js.
// Each type is strong against the next one in the ring and weak against the one before it.
const RING = ['sun','dew','root','gale','moon'];
const TYPES = {
  sun: {name:'Sun', color:'#ffb703', big:'Sunbeam',   great:'High Noon',  why:'Sun dries up Dew.'},
  dew: {name:'Dew', color:'#3fa9e0', big:'Splash',    great:'Cloudburst', why:'Dew washes out Root.'},
  root:{name:'Root',color:'#a9713f', big:'Root Slam', great:'Landslide',  why:'Root stands firm against Gale.'},
  gale:{name:'Gale',color:'#35b5a0', big:'Gust',      great:'Whirlwind',  why:'Gale blows clouds over Moon.'},
  moon:{name:'Moon',color:'#7a6ae0', big:'Moonglow',  great:'Eclipse',    why:'Moon blots out Sun.'}
};
// id: [type, first evolved name, second evolved name]
const KIN = {
  dandelo:['sun','Dandemane','Dandelord'], pipdaisy:['gale','Daisydell','Daisymajor'], cloverly:['root','Cloverlark','Cloverlord'],
  sunnybun:['sun','Sunnyloaf','Sunnygrand'], poppet:['moon','Poppysnooze','Poppydream'], tuliptoe:['gale','Tulipstep','Tulipirouette'],
  buttoncap:['root','Bucklecap','Baroncap'], fernling:['dew','Fernfurl','Fernwarden'], brambury:['root','Bramblet','Brambaron'],
  lilypuff:['dew','Lilyplume','Lilyregal'], chompsy:['root','Chompler','Chompion'], cattalina:['gale','Cattabelle','Cattarina'],
  glimmercap:['moon','Gleamcap','Lumencap'], quartzel:['root','Quartzine','Quartzar'], moonbell:['moon','Moonchime','Moontoll'],
  emberlily:['sun','Flarelily','Blazelily'], mossprite:['dew','Mosswisp','Mosselder'], starpuff:['moon','Starplume','Starnova'],
  nodwink:['moon','Nodsworth','Nodmajesty'], puddlewink:['dew','Splashwink','Delugewink'], wickley:['sun','Wickburn','Wickbright'],
  dunella:['root','Dunessa','Dunarch'], thriftle:['sun','Thriftuff','Thriftune'], rollo:['gale','Rollick','Rollmaster'],
  anemily:['dew','Anemelle','Anemonarch'], kelpin:['dew','Kelpsway','Kelptide'], pearlpod:['moon','Pearlgleam','Pearlqueen'],
  windlass:['gale','Windmarch','Windmaster'], heatherby:['gale','Heatherglen','Heathermoor'], beaconbloom:['sun','Beaconblaze','Beaconstar'],
  coralette:['dew','Coralorne','Coralcrown'], galewisp:['gale','Galewing','Galestorm'],
  foglet:['gale','Fogmantle','Fogmonarch'], foldwin:['root','Foldswan','Foldregal'], blotchley:['moon','Blotchwell','Blotchmaster'],
  prismelle:['sun','Prismarch','Prismajesty'],
  blossomine:['gale','Blossomelle','Blossomarch'], melonie:['dew','Melonade','Melonarch'], gourdon:['root','Gourdwell','Gourdlord'], snowdrip:['moon','Snowdrift','Snowqueen'],
  kettleby:['dew','Kettlewhist','Kettlegrand'], pepperling:['sun','Pepperflare','Pepperblaze'], bambolo:['gale','Bambold','Bamboss'],
  edelfluff:['gale','Edelmantle','Edelcrown'], conifer:['root','Pineguard','Pinefather'], icelette:['dew','Icelume','Icemajesty'],
  cometta:['moon','Cometail','Cometessa'], cloudkin:['dew','Cloudmere','Cloudmonarch'], lanternelle:['sun','Lanternglow','Lanternstar'],
  auroria:['moon','Aurorelle','Aurorajesty'], solstella:['sun','Solstrella','Solsupreme'], teacosy:['root','Teaquilt','Tearoyal']
};
// The helpful move each plant knows comes from what it does as a companion (its pal).
const KNACKS = {
  calm:  {name:'Lullaby',    cost:2, short:'Heals', does:'Heals a good chunk. Weaker each time.'},
  speed: {name:'Dart',       cost:1, short:'Dodge', does:'A light hit, and the next attack may miss you.'},
  luck:  {name:'Lucky Toss', cost:1, short:'Random hit', does:'Hits for almost nothing, or a great deal.'},
  sniff: {name:'Sniff Out',  cost:1, short:'Expose rival', does:'The other plant takes more damage for 3 turns.'},
  water: {name:'Drink Deep', cost:1, short:'Heals', does:'Heals a little. Weaker each time.'},
  steady:{name:'Dig In',     cost:1, short:'Halve damage', does:'Halves damage for 3 turns.'},
  guard: {name:'Snap Back',  cost:1, short:'Hit back', does:'Softens the next hit, and returns part of any damage for 3 turns.'},
  light: {name:'Dazzle',     cost:1, short:'Rival may miss', does:'The next two attacks against you may miss.'},
  bonus: {name:'Flourish',   cost:1, short:'Hit harder', does:'Hits harder for the rest of the battle.'}
};
const BATTLE = {
  xp:8, maxLv:30, startLv:3,           // a level takes xp * (level - 1) squared in total
  strong:1.55, weak:.65,               // type match
  tap:1, big:1.8, great:2.75, sap:5,   // move power, and the most sap you can hold
  evolve:[{lv:8, spares:[0,3,2,1]}, {lv:18, spares:[0,6,4,2]}],   // spares by rarity: unused, common, uncommon, rare
  spareXp:[0,30,50,90],
  formUp:[1,1.15,1.32], rareUp:[0,1,1.05,1.12],
  bold:.22, boldHp:1.6, rivalHp:1.14,               // chance that a rustle wants to battle, and how tough it and your neighbours' plants are
  wild:{lanes:[3,5],meadow:[4,7],woods:[7,10],isle:[9,12],hollow:[12,15],dunes:[15,18],tide:[18,21],cliffs:[21,25],pale:[23,27],terrace:[22,25],frost:[24,28],star:[26,30]},
  easier:2                             // levels taken off rivals in the relaxed setting
};
const RIVALS = {
  mabel:  {lv:4,  team:['pipdaisy','poppet'], say:'My window box against your garden? Oh, go on then.'},
  otto:   {lv:8,  team:['buttoncap','cloverly','brambury'], say:'Roots hold everything together. Let me show you.'},
  juniper:{lv:12, team:['fernling','dandelo','glimmercap'], say:'Strictly for the field guide, you understand.'},
  isla:   {lv:16, team:['thriftle','dunella','wickley'], say:'Fresh out of the oven and feeling brave.'},
  marlow: {lv:20, team:['kelpin','anemily','pearlpod'], say:'The tide is with me today.'},
  pearl:  {lv:25, team:['windlass','moonbell','beaconbloom'], say:'Nobody has beaten the lighthouse keeper yet.'},
  // the level is set in game.js from how strong your own team is, so the story never gets stuck here
  vesper: {lv:24, team:['foldwin','blotchley','foglet'], say:'For the fun of it, this time.'},
  rook:   {lv:26, team:['conifer','pepperling','edelfluff'], say:'Up here the wind does half the work. The other half is me.'},
  nim:    {lv:28, team:['cometta','cloudkin','bambolo'], say:'I have counted every star. Now I am going to count your plants.'},
  alba:   {lv:30, team:['icelette','kettleby','lanternelle'], say:'Show me how they trust you.'}
};
const lvOf = xp => Math.min(BATTLE.maxLv, Math.floor(Math.sqrt(xp/BATTLE.xp))+1);
const xpFor = lv => BATTLE.xp*(lv-1)**2;
const formName = (id,f) => f ? KIN[id][f] : PLANT[id].name;
const formAt = lv => lv>=BATTLE.evolve[1].lv ? 2 : lv>=BATTLE.evolve[0].lv ? 1 : 0;
const match = (a,b) => {const d=(RING.indexOf(b)-RING.indexOf(a)+5)%5; return d===1?BATTLE.strong:d===4?BATTLE.weak:1};

// The move a plant learns at three hearts. It is the plant's own type and leaves something behind.
const CHARMS = {
  sun: {name:'Scorch',  fx:'wilt', turns:3, tail:'It starts to wilt.',       short:'then wilting', does:'A Sun hit. The rival wilts, losing a little health for 3 turns.'},
  dew: {name:'Drench',  fx:'soak', turns:3, tail:'It is soaked through.',    short:'then soaked',  does:'A Dew hit. The rival is soaked, and hits a third weaker for 3 turns.'},
  root:{name:'Tangle',  fx:'root', turns:3, tail:'Its roots are tied up.',   short:'then rooted',  does:'A Root hit. The rival is rooted: no sap by itself and no swapping for 3 turns.'},
  gale:{name:'Updraft', fx:'steal',turns:0, tail:'It snatches some sap.',    short:'and takes sap',does:'A Gale hit that takes up to 2 sap from the rival.'},
  moon:{name:'Hush',    fx:'daze', turns:3, tail:'It is getting drowsy.',    short:'then drowsy',  does:'A Moon hit. The rival is drowsy, and may miss its turn for 3 turns.'}
};
const MOVE_LV = {burst:12}, SLOTS = 4;   // Leaf Tap is always there; four more are chosen
// What a neighbour does when you ask for help, once a battle. It does not use up your turn.
const HELPS = {
  mabel:  {name:'Tea and sympathy', does:'heals your plant by a third'},
  otto:   {name:'Good solid pots',  does:'halves damage for 3 turns'},
  juniper:{name:'Look it up',       does:'finds the rival\'s weak spot for 4 turns'},
  isla:   {name:'Fresh scones',     does:'gives your plant 3 sap'},
  marlow: {name:'Bucket of sea',    does:'soaks the rival for 3 turns'},
  pearl:  {name:'The big lamp',     does:'dazzles the rival: two attacks may miss'},
  vesper: {name:'A little fog',     does:'makes the rival drowsy for 3 turns'},
  rook:   {name:'Mountain wind',    does:'blows away 3 of the rival\'s sap'},
  nim:    {name:'Lucky star',       does:'makes your plant hit harder'},
  alba:   {name:'Lantern light',    does:'heals your whole team a little'}
};

const Battle = {
  // m: one of your own plants, with its nature, traits and chosen moves. Left out for rivals and wild plants.
  fighter(id,lv,form=0,tough=1,m=null,o={}){const k=BATTLE.formUp[form]*BATTLE.rareUp[PLANT[id].rare],n=m&&NATURES[m.nat]||{},t=m?.tr||[],hearts=o.hearts||0,max=Math.round((30+4.6*lv)*k*tough*(n.hp||1)*(1+hearts*.01));
    return {id,key:o.key||id,lv,form,c:m?.c||o.c||'',name:m?.n||formName(id,form),type:KIN[id][0],pal:PLANT[id].pal,max,hp:max,atk:(5+.9*lv)*k*(n.atk||1)*((o.night&&t.includes('owl'))||(o.rain&&t.includes('rain'))?1.15:1),sap:t.includes('sap')?3:1,
      pace:n.pace||0,heal:n.heal||1,last:n.last||1,bark:t.includes('bark')?.92:1,hearts,mv:m?.mv||null,mine:!!m,heals:0,up:0,dodge:0,dodges:0,guard:0,snap:0,open:0,wilt:0,soak:0,root:0,daze:0}},
  charm:type=>({k:'charm',cost:2,power:1.25,type,...CHARMS[type]}),
  // everything it could use, whether or not it is chosen
  knows(f){const t=TYPES[f.type],L=[{k:'big',name:t.big,cost:2,power:BATTLE.big,type:f.type,does:`A strong ${t.name} hit.`},{k:'knack',...KNACKS[f.pal]}];
    if(f.form)L.push({k:'great',name:t.great,cost:4,power:BATTLE.great,type:f.type,does:`A huge ${t.name} hit.`});
    if(f.mine?f.hearts>=3:f.lv>=14)L.push(this.charm(f.type));
    if(f.mine&&f.lv>=MOVE_LV.burst)L.push({k:'burst',name:'Full Bloom',cost:3,power:1.9,does:'A hit of no type, so nothing resists it. Heals you a little.'});
    if(f.mine&&f.hearts>=5)L.push({k:'pact',name:'Together',cost:5,power:3.7,does:'Everything the two of you have. Nothing resists it.'});return L},
  moves(f){const all=this.knows(f),mine=f.mv?all.filter(m=>f.mv.includes(m.k)):[],pick=[...mine,...(f.mv?[]:all)].slice(0,SLOTS);if(!pick.length)pick.push(all[0]);
    return[{k:'tap',name:'Leaf Tap',cost:0,power:BATTLE.tap,does:'A plain hit. Gives you 2 sap this turn instead of 1.'},...pick]},
  power(a,b,power,type){return a.atk*power*(type?match(type,b.type):1)*(1+.35*a.up)*(a.soak?.67:1)*(a.hp<a.max*.35?a.last:1)*(b.open?1.4:1)*(b.guard?.5:1)*b.bark},
  // Works out one attack. Returns whether it landed; damage is already taken.
  hit(a,b,power,type,rnd,out,say,mv='tap'){
    if(b.dodges>0){b.dodges--;if(rnd()<b.dodge){out.push({who:a,on:b,miss:1,mv,ty:type,text:`${say} It misses!`});return false}}
    const m=type?match(type,b.type):1,d=Math.max(1,Math.round(this.power(a,b,power,type)*(.9+rnd()*.2)));b.hp=Math.max(0,b.hp-d);
    out.push({who:a,on:b,dmg:d,m,mv,ty:type,text:say+(m>1?' It hits hard!':m<1?' It barely stings.':'')});
    if(b.snap&&b.hp>0){const r=Math.max(1,Math.round(d*.6));a.hp=Math.max(0,a.hp-r);out.push({who:b,on:a,dmg:r,m:1,mv:'tap',text:`${b.name} snaps back!`})}return true},
  use(a,b,mv,rnd,out){
    if(a.daze&&rnd()<.35){out.push({who:a,on:a,buff:1,text:`${a.name} is too drowsy to move.`});return}
    if(a.sap<mv.cost)mv=this.moves(a)[0];   // its sap was taken before it could move
    a.sap-=mv.cost;if(mv.k==='tap')a.sap+=1;const say=`${a.name} uses ${mv.name}.`;
    const heal=(k,s=say)=>{const h=Math.min(a.max-a.hp,Math.round(a.max*k*a.heal*.7**a.heals));a.heals++;a.hp+=h;out.push({who:a,on:a,heal:h,text:s})},note=t=>out.push({who:a,on:a,buff:1,text:`${say} ${t}`});
    if(mv.k!=='knack'){const ok=this.hit(a,b,mv.power,mv.type,rnd,out,say,mv.k);
      if(ok&&mv.k==='burst'&&a.hp>0&&a.hp<a.max)heal(.12,`${a.name} opens every petal.`);
      if(ok&&mv.k==='charm'&&b.hp>0){if(mv.fx==='steal'){const n=Math.min(2,b.sap);b.sap-=n;a.sap=Math.min(BATTLE.sap,a.sap+n)}else b[mv.fx]=mv.turns+1;out.push({who:a,on:b,buff:1,bad:1,text:`${b.name}: ${mv.tail[0].toLowerCase()+mv.tail.slice(1)}`})}return}
    switch(a.pal){
      case 'calm':heal(.5);break;
      case 'water':heal(.33);break;
      case 'speed':a.dodge=.5;a.dodges=1;this.hit(a,b,.95,null,rnd,out,say);break;
      case 'luck':this.hit(a,b,.5+rnd()*2.4,null,rnd,out,say);break;
      case 'sniff':b.open=4;note(`${b.name} has nowhere to hide.`);break;
      case 'steady':a.guard=4;note('It is hard to budge.');break;
      case 'guard':a.snap=4;a.guard=Math.max(a.guard,2);note('Careful, it bites.');break;
      case 'light':a.dodge=.55;a.dodges=2;note(`${b.name} is seeing spots.`);break;
      case 'bonus':a.up=Math.min(2,a.up+1);note('It is showing off now.');break;
    }},
  // a neighbour's help: changes the fighters and returns what to say
  help(id,me,foe,team){switch(id){
    case 'mabel':{const h=Math.min(me.max-me.hp,Math.round(me.max/3));me.hp+=h;return h}
    case 'otto':me.guard=4;return;case 'juniper':foe.open=5;return;case 'isla':me.sap=Math.min(BATTLE.sap,me.sap+3);return;case 'marlow':foe.soak=4;return;
    case 'pearl':me.dodge=.55;me.dodges=2;return;case 'vesper':foe.daze=4;return;case 'rook':foe.sap=Math.max(0,foe.sap-3);return;case 'nim':me.up=Math.min(2,me.up+1);return;
    case 'alba':{const h=Math.min(me.max-me.hp,Math.round(me.max*.2));for(const f of team)if(f.hp>0)f.hp=Math.min(f.max,f.hp+Math.round(f.max*.2));return h}}},
  // the damage a move will do, before the small random part; null if it is not an attack
  guess(a,b,m){const pw=m.k==='knack'?{speed:.95}[a.pal]:m.power;return pw?Math.max(1,Math.round(this.power(a,b,pw,m.type))):null},
  // short names for whatever is still working on a plant
  effects(f){return [f.guard&&(f.pal==='guard'&&f.snap?null:'Dug in'),f.snap&&'Snapping back',f.dodges&&'Hard to hit',f.up&&'Stronger',f.open&&'Exposed',f.wilt&&'Wilting',f.soak&&'Soaked',f.root&&'Rooted',f.daze&&'Drowsy'].filter(Boolean)},
  // skill 0 to 1: how often the rival picks its best move instead of any move it can afford
  choose(a,b,skill,rnd){const L=this.moves(a).filter(m=>m.cost<=a.sap);if(rnd()>skill)return L[Math.floor(rnd()*L.length)];
    const score=m=>{if(m.k!=='knack'){const d=this.power(a,b,m.power,m.type),left=b.hp/b.max;return d>=b.hp?3-m.cost*.1:Math.min(1,d/b.max)-m.cost*.035+(m.k==='charm'&&m.fx!=='steal'&&!b[m.fx]&&left>.4?.09:0)}
      const hurt=1-a.hp/a.max;switch(a.pal){case 'calm':case 'water':return hurt>.45&&a.heals<3?.55+hurt*.3:0;case 'speed':return a.dodges?.1:.36;case 'luck':return .34;case 'sniff':return b.open?0:b.hp>b.max*.5?.45:.1;case 'steady':return a.guard?0:.36;case 'guard':return a.snap?0:.38;case 'light':return a.dodges?0:.42;case 'bonus':return a.up>1||hurt>.5?0:.42}};
    return L.reduce((x,y)=>score(y)>score(x)?y:x)},
  // One turn. mine is a move, or null if you spent the turn swapping plants.
  turn(me,foe,mine,theirs,rnd=Math.random){const out=[],pace=f=>f.lv+(f.pal==='speed'?6:0)+f.pace-(f.root?8:0)+rnd()*3,order=mine&&pace(me)>=pace(foe)?[[me,foe,mine],[foe,me,theirs]]:mine?[[foe,me,theirs],[me,foe,mine]]:[[foe,me,theirs]];
    for(const[a,b,m]of order)if(a.hp>0&&b.hp>0)this.use(a,b,m,rnd,out);
    for(const f of[me,foe]){if(f.wilt&&f.hp>0){const d=Math.min(f.hp-1,Math.max(1,Math.round(f.max*.06)));if(d>0){f.hp-=d;out.push({who:f,on:f,dmg:d,m:1,dot:1,text:`${f.name} is wilting.`})}}
      if(!f.root)f.sap=Math.min(BATTLE.sap,f.sap+1);else f.sap=Math.min(BATTLE.sap,f.sap);for(const k of['guard','snap','open','wilt','soak','root','daze'])if(f[k])f[k]--}
    return out},
  spoils:foes=>foes.reduce((n,f)=>n+12+f.lv*6,0)
};
// Everything a neighbour brings to a battle, given how many times you have beaten them.
const rivalTeam = (id,wins,easy) => {const r=RIVALS[id],lv=Math.max(2,Math.min(BATTLE.maxLv,r.lv+wins*2)-(easy?BATTLE.easier:0));return r.team.map((p,i)=>Battle.fighter(p,lv-(i===r.team.length-1?0:1),formAt(lv),easy?1:BATTLE.rivalHp))};
