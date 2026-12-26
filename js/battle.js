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
  prismelle:['sun','Prismarch','Prismajesty']
};
// The helpful move each plant knows comes from what it does as a companion (its pal).
const KNACKS = {
  calm:  {name:'Lullaby',    cost:2, short:'Heals', does:'Heals a good chunk. Weaker each time.'},
  speed: {name:'Dart',       cost:1, short:'Dodge', does:'A light hit, and the next attack may miss you.'},
  luck:  {name:'Lucky Toss', cost:1, short:'Random hit', does:'Hits for almost nothing, or a great deal.'},
  sniff: {name:'Sniff Out',  cost:1, short:'Expose rival', does:'The other plant takes more damage for 3 turns.'},
  water: {name:'Drink Deep', cost:1, short:'Heals', does:'Heals a little. Weaker each time.'},
  steady:{name:'Dig In',     cost:1, short:'Halve damage', does:'Halves damage for 2 turns.'},
  guard: {name:'Snap Back',  cost:1, short:'Hit back', does:'Softens the next hit, and returns half of any damage for 2 turns.'},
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
  wild:{lanes:[3,5],meadow:[4,7],woods:[7,10],isle:[9,12],hollow:[12,15],dunes:[15,18],tide:[18,21],cliffs:[21,25],pale:[23,27]},
  easier:3                             // levels taken off rivals in the relaxed setting
};
const RIVALS = {
  mabel:  {lv:4,  team:['pipdaisy','poppet'], say:'My window box against your garden? Oh, go on then.'},
  otto:   {lv:8,  team:['buttoncap','cloverly','brambury'], say:'Roots hold everything together. Let me show you.'},
  juniper:{lv:12, team:['fernling','dandelo','glimmercap'], say:'Strictly for the field guide, you understand.'},
  isla:   {lv:16, team:['thriftle','dunella','wickley'], say:'Fresh out of the oven and feeling brave.'},
  marlow: {lv:20, team:['kelpin','anemily','pearlpod'], say:'The tide is with me today.'},
  pearl:  {lv:25, team:['windlass','moonbell','beaconbloom'], say:'Nobody has beaten the lighthouse keeper yet.'},
  // the level is set in game.js from how strong your own team is, so the story never gets stuck here
  vesper: {lv:24, team:['foldwin','blotchley','foglet'], say:'For the fun of it, this time.'}
};
const lvOf = xp => Math.min(BATTLE.maxLv, Math.floor(Math.sqrt(xp/BATTLE.xp))+1);
const xpFor = lv => BATTLE.xp*(lv-1)**2;
const formName = (id,f) => f ? KIN[id][f] : PLANT[id].name;
const formAt = lv => lv>=BATTLE.evolve[1].lv ? 2 : lv>=BATTLE.evolve[0].lv ? 1 : 0;
const match = (a,b) => {const d=(RING.indexOf(b)-RING.indexOf(a)+5)%5; return d===1?BATTLE.strong:d===4?BATTLE.weak:1};

const Battle = {
  fighter(id,lv,form=0,tough=1){const k=BATTLE.formUp[form]*BATTLE.rareUp[PLANT[id].rare],max=Math.round((30+4.6*lv)*k*tough);
    return {id,lv,form,name:formName(id,form),type:KIN[id][0],pal:PLANT[id].pal,max,hp:max,atk:(5+.9*lv)*k,sap:1,heals:0,up:0,dodge:0,dodges:0,guard:0,snap:0,open:0}},
  moves(f){const t=TYPES[f.type],k=KNACKS[f.pal];
    const L=[{k:'tap',name:'Leaf Tap',cost:0,power:BATTLE.tap,does:'A plain hit. Gives you 2 sap this turn instead of 1.'},{k:'big',name:t.big,cost:2,power:BATTLE.big,type:f.type,does:`A strong ${t.name} hit.`},{k:'knack',...k}];
    if(f.form)L.push({k:'great',name:t.great,cost:4,power:BATTLE.great,type:f.type,does:`A huge ${t.name} hit.`});return L},
  // Works out one attack. Returns what happened; damage is already taken.
  hit(a,b,power,type,rnd,out,say){
    if(b.dodges>0){b.dodges--;if(rnd()<b.dodge){out.push({who:a,on:b,miss:1,text:`${say} It misses!`});return}}
    const m=type?match(type,b.type):1;let d=a.atk*power*m*(1+.35*a.up)*(b.open?1.4:1)*(b.guard?.5:1)*(.9+rnd()*.2);d=Math.max(1,Math.round(d));b.hp=Math.max(0,b.hp-d);
    out.push({who:a,on:b,dmg:d,m,text:say+(m>1?' It hits hard!':m<1?' It barely stings.':'')});
    if(b.snap&&b.hp>0){const r=Math.max(1,Math.round(d*.5));a.hp=Math.max(0,a.hp-r);out.push({who:b,on:a,dmg:r,m:1,text:`${b.name} snaps back!`})}},
  use(a,b,mv,rnd,out){a.sap-=mv.cost;if(mv.k==='tap')a.sap+=1;const say=`${a.name} uses ${mv.name}.`;
    if(mv.k!=='knack')return this.hit(a,b,mv.power,mv.type,rnd,out,say);
    const heal=k=>{const h=Math.min(a.max-a.hp,Math.round(a.max*k*.7**a.heals));a.heals++;a.hp+=h;out.push({who:a,on:a,heal:h,text:say})},note=t=>out.push({who:a,on:a,buff:1,text:`${say} ${t}`});
    switch(a.pal){
      case 'calm':heal(.42);break;
      case 'water':heal(.27);break;
      case 'speed':a.dodge=.45;a.dodges=1;this.hit(a,b,.7,null,rnd,out,say);break;
      case 'luck':this.hit(a,b,.3+rnd()*2.3,null,rnd,out,say);break;
      case 'sniff':b.open=4;note(`${b.name} has nowhere to hide.`);break;
      case 'steady':a.guard=3;note('It is hard to budge.');break;
      case 'guard':a.snap=3;if(!a.guard)a.guard=1;note('Careful, it bites.');break;
      case 'light':a.dodge=.5;a.dodges=2;note(`${b.name} is seeing spots.`);break;
      case 'bonus':a.up=Math.min(2,a.up+1);note('It is showing off now.');break;
    }},
  // the damage a move will do, before the small random part; null if it is not an attack
  guess(a,b,m){const pw=m.k==='knack'?{speed:.7}[a.pal]:m.power;if(!pw)return null;return Math.max(1,Math.round(a.atk*pw*(m.type?match(m.type,b.type):1)*(1+.35*a.up)*(b.open?1.4:1)*(b.guard?.5:1)))},
  // short names for whatever is still working on a plant
  effects(f){return [f.guard&&(f.pal==='guard'?null:'Dug in'),f.snap&&'Snapping back',f.dodges&&'Hard to hit',f.up&&'Stronger',f.open&&'Exposed'].filter(Boolean)},
  // skill 0 to 1: how often the rival picks its best move instead of any move it can afford
  choose(a,b,skill,rnd){const L=this.moves(a).filter(m=>m.cost<=a.sap);if(rnd()>skill)return L[Math.floor(rnd()*L.length)];
    const score=m=>{if(m.k!=='knack'){const d=a.atk*m.power*(m.type?match(m.type,b.type):1)*(1+.35*a.up)*(b.open?1.4:1)*(b.guard?.5:1);return (d>=b.hp?3-m.cost*.1:Math.min(1,d/b.max)-m.cost*.035)}
      const hurt=1-a.hp/a.max;switch(a.pal){case 'calm':case 'water':return hurt>.45&&a.heals<3?.55+hurt*.3:0;case 'speed':return a.dodges?.1:.36;case 'luck':return .34;case 'sniff':return b.open?0:b.hp>b.max*.5?.45:.1;case 'steady':return a.guard?0:.36;case 'guard':return a.snap?0:.38;case 'light':return a.dodges?0:.42;case 'bonus':return a.up>1||hurt>.5?0:.42}};
    return L.reduce((x,y)=>score(y)>score(x)?y:x)},
  // One turn. mine is a move, or null if you spent the turn swapping plants.
  turn(me,foe,mine,theirs,rnd=Math.random){const out=[],pace=f=>f.lv+(f.pal==='speed'?6:0)+rnd()*3,order=mine&&pace(me)>=pace(foe)?[[me,foe,mine],[foe,me,theirs]]:mine?[[foe,me,theirs],[me,foe,mine]]:[[foe,me,theirs]];
    for(const[a,b,m]of order)if(a.hp>0&&b.hp>0)this.use(a,b,m,rnd,out);
    for(const f of[me,foe]){f.sap=Math.min(BATTLE.sap,f.sap+1);for(const k of['guard','snap','open'])if(f[k])f[k]--}
    return out},
  spoils:foes=>foes.reduce((n,f)=>n+12+f.lv*6,0)
};
// Everything a neighbour brings to a battle, given how many times you have beaten them.
const rivalTeam = (id,wins,easy) => {const r=RIVALS[id],lv=Math.max(2,Math.min(BATTLE.maxLv,r.lv+wins*2)-(easy?BATTLE.easier:0));return r.team.map((p,i)=>Battle.fighter(p,lv-(i===r.team.length-1?0:1),formAt(lv),easy?1:BATTLE.rivalHp))};
