// Everything you would tune or extend: plants, parts, tools, places, neighbours.
const AREAS = {
  lanes:  {name:'Orchard Lanes', max:3, where:'west of your house'},
  meadow: {name:'Humming Meadow', max:5, where:'at the south end of town'},
  woods:  {name:'Bramblewood', max:4, where:'up the north road, past the brambles', tool:'shears'},
  isle:   {name:'Lily Isle', max:3, where:'on the island at the end of the east road', tool:'bridge'},
  hollow: {name:'Moon Hollow', max:3, where:'in the northeast, through Bramblewood', tool:'lantern'},
  dunes:  {name:'Whistling Dunes', max:4, coast:1, where:'on the west side of Tidewick'},
  tide:   {name:'Tidepools', max:3, coast:1, where:'across the shallows east of Tidewick', tool:'waders'},
  cliffs: {name:'Lighthouse Cliffs', max:4, coast:1, where:'up the north road from Tidewick', tool:'ladder'},
  pale:   {name:'Greywater Isle', max:4, coast:1, where:'across the water south of Tidewick', tool:'fogbell'},
  // above the clouds, reached by balloon in the fourth chapter (sky.js)
  terrace:{name:'Kettle Terraces', max:4, sky:1, where:'on the west side of Cloudrest', tool:'balloon'},
  frost:  {name:'Frostfern Slope', max:4, sky:1, where:'on the east side of Cloudrest', tool:'balloon'},
  star:   {name:'Starfall Garden', max:4, sky:1, where:'up the steps north of Cloudrest', tool:'balloon'},
  garden: {name:'Grown in your garden', max:0}
};

// What each plant cannot resist. Tossing one once per meeting makes it look away; its favourite holds it for longer.
const CARE = {
  water:{name:'Water',  toss:'a splash of water'},
  shade:{name:'Shade',  toss:'a big, cool leaf'},
  hum:  {name:'Hum',    toss:'a little brass bell'},
  feed: {name:'Compost',toss:'a pinch of compost'}
};
// How each kind keeps watch while you sneak up on it. Seconds: away = back turned, warn = the rustle before
// it turns, look = how long it stares. fake = chance that a rustle comes to nothing.
const HABITS = {
  dreamy:{name:'Dreamy', away:[1.7,3.2], warn:.7,  look:[.9,1.4],  fake:0,  tip:'It drifts off for a while, and rustles before it turns.'},
  shy:   {name:'Shy',    away:[1.2,2.2], warn:.78, look:[.5,.9],   fake:0,  tip:'It looks round often, but never for long.'},
  sleepy:{name:'Sleepy', away:[2.4,4.4], warn:.42, look:[1.3,2],   fake:0,  tip:'It looks round rarely, but wakes with a start and stares.'},
  nosy:  {name:'Nosy',   away:[1.2,2.4], warn:.6,  look:[.8,1.3],  fake:.4, tip:'It rustles a lot, and does not always turn round.'}
};
const HABIT_OF = {dandelo:'nosy',pipdaisy:'dreamy',cloverly:'nosy',sunnybun:'dreamy',poppet:'sleepy',tuliptoe:'shy',buttoncap:'dreamy',fernling:'sleepy',brambury:'shy',lilypuff:'dreamy',chompsy:'nosy',cattalina:'sleepy',glimmercap:'shy',quartzel:'dreamy',moonbell:'shy',nodwink:'sleepy',puddlewink:'dreamy',wickley:'nosy',dunella:'nosy',thriftle:'shy',rollo:'nosy',anemily:'dreamy',kelpin:'dreamy',pearlpod:'shy',windlass:'dreamy',heatherby:'nosy',beaconbloom:'shy',foglet:'dreamy',foldwin:'nosy',blotchley:'shy',blossomine:'dreamy',melonie:'sleepy',gourdon:'sleepy',snowdrip:'shy',
  kettleby:'dreamy',pepperling:'nosy',bambolo:'sleepy',edelfluff:'dreamy',conifer:'sleepy',icelette:'shy',cometta:'nosy',cloudkin:'dreamy',lanternelle:'shy'};
// Sneaking. pace = how much of the way you cover each second; caught = how far it backs off when it sees you
// move; grace = seconds you have to freeze once it has turned; rush = shorter warnings by rarity.
const SNEAK = {
  easy:{patience:4, pace:.17, caught:.16, grace:.2,  warn:.62, rush:[0,1,.92,.85]},
  keen:{patience:4, pace:.15, caught:.28, grace:.12, warn:.52,  rush:[0,1,.88,.78]},
  miss:.2, treat:1.8, favourite:3.2, head:.34   // step back after a missed lift, seconds a treat buys, head start with a calm companion
};

// form = how it is drawn (see art.js). rare: 1 common, 2 uncommon, 3 rare. fav = the treat it loves.
const PLANTS = [
  {id:'dandelo',pal:'calm',   name:'Dandelo',    area:'lanes', rare:1,fav:'hum',  form:'mane',  a:'#ffc93c',b:'#ff9f1c',c:'#fff0b3',l:'#4f9d4a',note:'Thinks its fluff is a mane. Roars in a whisper.'},
  {id:'pipdaisy',pal:'calm',  name:'Pip Daisy',  area:'lanes', rare:1,fav:'water',form:'daisy', a:'#ffffff',b:'#ffd9e6',c:'#ffd23f',l:'#5aa84f',note:'Turns to face whoever is telling the best story.'},
  {id:'cloverly',pal:'luck',  name:'Cloverly',   area:'lanes', rare:2,fav:'feed', form:'clover',a:'#4fb06a',b:'#a8e0a0',c:'#d9f2b4',l:'#3f8f55',note:'One in every patch has a fourth leaf, and will not stop mentioning it.'},
  {id:'sunnybun',pal:'speed',  name:'Sunnybun',   area:'meadow',rare:1,fav:'water',form:'sun',   a:'#ffb703',b:'#ffd75e',c:'#8a4b2a',l:'#5a9e45',note:'Bakes slowly all day and smells of warm bread by evening.'},
  {id:'poppet',pal:'calm',    name:'Poppet',     area:'meadow',rare:1,fav:'hum',  form:'poppy', a:'#ef3e4a',b:'#ff7a70',c:'#3a2136',l:'#6aa657',note:'Naps standing up. Do not mistake it for bored.'},
  {id:'tuliptoe',pal:'speed',  name:'Tuliptoe',   area:'meadow',rare:2,fav:'shade',form:'tulip', a:'#ff6fa3',b:'#ffa9c6',c:'#ffe3ee',l:'#57a773',note:'Walks on its root tips so it never wakes the beetles.'},
  {id:'buttoncap',pal:'sniff', name:'Buttoncap',  area:'woods', rare:1,fav:'shade',form:'cap',   a:'#d8503f',b:'#fff3df',c:'#fbe6cb',l:'#7a9a4b',note:'Pops off its cap to say good morning.'},
  {id:'fernling',pal:'water',  name:'Fernling',   area:'woods', rare:1,fav:'water',form:'fern',  a:'#3f9b66',b:'#8fd694',c:'#c7e59a',l:'#2f7d57',note:'Uncurls one frond at a time, like someone stretching after a nap.'},
  {id:'brambury',pal:'steady',  name:'Brambury',   area:'woods', rare:2,fav:'feed', form:'berry', a:'#6a3d9a',b:'#b07be0',c:'#4c9a5b',l:'#3b8250',note:'Prickly at first. Shares its berries once it trusts you.'},
  {id:'lilypuff',pal:'water',  name:'Lilypuff',   area:'isle',  rare:1,fav:'shade',form:'lily',  a:'#ff9ecb',b:'#ffd6ea',c:'#fff4c2',l:'#3fa37c',note:'Floats even on dry land, if nobody points it out.'},
  {id:'chompsy',pal:'guard',   name:'Chompsy',    area:'isle',  rare:2,fav:'feed', form:'chomp', a:'#6fc24a',b:'#ff5d73',c:'#fff7e0',l:'#4c9440',guard:1,note:'All bark, no bite. Well, some bite. Mostly bark.'},
  {id:'cattalina',pal:'sniff', name:'Cattalina',  area:'isle',  rare:2,fav:'hum',  form:'cattail',a:'#8c5531',b:'#c98a52',c:'#e8c08a',l:'#6fae5a',note:'Purrs when the wind comes off the pond.'},
  {id:'glimmercap',pal:'light',name:'Glimmercap', area:'hollow',rare:1,fav:'feed', form:'glow',  a:'#25b8c9',b:'#c8fff4',c:'#d9f6ff',l:'#3b8d9a',note:'Glows brighter when it is embarrassed.'},
  {id:'quartzel',pal:'steady',  name:'Quartzel',   area:'hollow',rare:2,fav:'water',form:'crystal',a:'#b79bff',b:'#e9dcff',c:'#6fd3c4',l:'#4aa79c',note:'Grows a new facet every time it learns a secret.'},
  {id:'moonbell',pal:'light',  name:'Moonbell',   area:'hollow',rare:3,fav:'hum',  form:'bell',  a:'#8fa8ff',b:'#e4eaff',c:'#fff6b8',l:'#5a78c9',note:'Rings once when the moon rises. Only gardeners hear it.'},
  {id:'emberlily',pal:'bonus', name:'Emberlily',  area:'garden',rare:3,fav:'water',form:'ember', a:'#ff7043',b:'#ffd166',c:'#fff0c2',l:'#5a9e45',from:['sunnybun','tuliptoe'],note:'Warm to the touch. Ladybirds queue up on cold mornings.'},
  {id:'mossprite',pal:'water', name:'Mossprite',  area:'garden',rare:3,fav:'shade',form:'moss',  a:'#7fd8a6',b:'#d3f7d0',c:'#ffd6ea',l:'#2f8f6b',from:['fernling','lilypuff'],note:'Leaves tiny damp footprints around the watering can.'},
  {id:'starpuff',pal:'bonus',  name:'Starpuff',   area:'garden',rare:3,fav:'hum',  form:'star',  a:'#fff3a8',b:'#a9b8ff',c:'#fffdf0',l:'#6d83d6',from:['dandelo','moonbell'],note:'Blow gently and make as many wishes as you can count.'},
  // these only come out at certain times (when: night, dusk or rain)
  {id:'nodwink',pal:'light',name:'Nodwink',area:'lanes', rare:2,fav:'hum',  when:'night',form:'nod',  a:'#5b5fc7',b:'#c9ccff',c:'#fff3b0',l:'#3f7f77',note:'Opens at bedtime and closes at breakfast. Very hard to have lunch with.'},
  {id:'puddlewink',pal:'water',name:'Puddlewink',area:'meadow',rare:2,fav:'water',when:'rain',form:'drop',a:'#3fa9e0',b:'#bfe8ff',c:'#e4f7ff',l:'#4a9d7c',note:'Holds its own umbrella, then stands out from under it.'},
  {id:'wickley',pal:'light',name:'Wickley',area:'woods', rare:2,fav:'shade',when:'dusk',form:'wick', a:'#ff9a3c',b:'#ffe27a',c:'#fff1d9',l:'#5b8f57',note:'Lights itself at dusk. Please do not make a wish and blow.'},
  // Tidewick
  {id:'dunella',pal:'steady',name:'Dunella',area:'dunes',rare:1,fav:'shade',form:'rosette',a:'#7fc7a8',b:'#c4ecd2',c:'#f6b8c6',l:'#4f9d84',note:'Stores enough water for a month and enough gossip for a year.'},
  {id:'thriftle',pal:'luck',name:'Thriftle',area:'dunes',rare:1,fav:'feed',form:'pom',a:'#f274a8',b:'#ffc0d8',c:'#ffe6ef',l:'#6aa86a',note:'Saves everything. Its bed will be full of buttons.'},
  {id:'rollo',pal:'speed',name:'Rollo',area:'dunes',rare:2,fav:'hum',form:'roll',a:'#c99a5b',b:'#ecd0a0',c:'#f7e6c4',l:'#8f7a3f',note:'Never where you left it.'},
  {id:'anemily',pal:'calm',name:'Anemily',area:'tide',rare:1,fav:'water',form:'anem',a:'#ff7f6b',b:'#ffd0a8',c:'#c65b8f',l:'#8f3f6f',note:'Waves at everybody. It is not always hello.'},
  {id:'kelpin',pal:'speed',name:'Kelpin',area:'tide',rare:1,fav:'hum',form:'kelp',a:'#3f8f5f',b:'#8fd08a',c:'#cbe88f',l:'#2f6f50',note:'Dances to a tide only it can feel.'},
  {id:'pearlpod',pal:'bonus',name:'Pearlpod',area:'tide',rare:2,fav:'shade',form:'pearl',a:'#9a86d8',b:'#e6dcff',c:'#fffaf0',l:'#6f5fb0',note:'Opens for compliments. Closes for criticism.'},
  {id:'windlass',pal:'speed',name:'Windlass',area:'cliffs',rare:1,fav:'hum',form:'wind',a:'#35b5b0',b:'#c8f5ee',c:'#fff7d6',l:'#4d9a6a',note:'Always facing the breeze, always slightly dizzy.'},
  {id:'heatherby',pal:'sniff',name:'Heatherby',area:'cliffs',rare:1,fav:'feed',form:'heath',a:'#a45cc0',b:'#dba8ec',c:'#cfe0a0',l:'#5f8a55',note:'Knows every path on the cliffs, and who took the last scone.'},
  {id:'beaconbloom',pal:'light',name:'Beaconbloom',area:'cliffs',rare:3,fav:'water',when:'night',form:'beacon',a:'#ef4f56',b:'#ffffff',c:'#ffe98a',l:'#3f8f7a',note:'Every ship on the coast has steered by it. It is quite shy about that.'},
  {id:'coralette',pal:'luck',name:'Coralette',area:'garden',rare:3,fav:'water',form:'coral',a:'#ff6f7f',b:'#ffc2b8',c:'#ffe9dc',l:'#d9506a',from:['thriftle','anemily'],note:'Thinks your garden is a very dry reef.'},
  {id:'galewisp',pal:'speed',name:'Galewisp',area:'garden',rare:3,fav:'shade',form:'gale',a:'#8fd8ff',b:'#ffffff',c:'#ffe27a',l:'#5aa88f',from:['pipdaisy','windlass'],note:'Hovers a finger above the soil and hopes nobody checks.'},
  // Greywater Isle. isle marks plants added after Pearl's logbook. Only ever add to the end of this list: the quiet garden saves by position.
  {id:'foglet',pal:'calm',name:'Foglet',area:'pale',isle:1,rare:1,fav:'hum',form:'fog',a:'#c9d8ea',b:'#f4f8fd',c:'#8fb8dc',l:'#7f9f9a',note:'Goes wherever the breeze goes, then pretends that was the plan.'},
  {id:'foldwin',pal:'steady',name:'Foldwin',area:'pale',isle:1,rare:1,fav:'shade',form:'fold',a:'#f3d9c4',b:'#fff8ee',c:'#f7c9b8',l:'#8fa98a',note:'Folded itself out of an old letter. Will not say who it was from.'},
  {id:'blotchley',pal:'sniff',name:'Blotchley',area:'pale',isle:1,rare:2,fav:'water',form:'blot',a:'#4d4a86',b:'#9d9be0',c:'#dcd9f6',l:'#6b8f8a',note:'Leaves a small mark on everything it loves.'},
  {id:'prismelle',pal:'bonus',name:'Prismelle',area:'garden',isle:1,rare:3,fav:'water',form:'prism',a:'#ff8fb0',b:'#ffd84d',c:'#fffdf4',l:'#5fae7f',from:['foglet','sunnybun'],note:'Makes its own colours, and has plenty to spare.'},
  // one for each season
  {id:'blossomine',pal:'luck',name:'Blossomine',area:'lanes',isle:1,rare:2,fav:'hum',when:'spring',form:'cherry',a:'#ffb3cf',b:'#ffe4ee',c:'#fff4f0',l:'#7a5a4a',note:'Drops petals on purpose, for the applause.'},
  {id:'melonie',pal:'water',name:'Melonie',area:'meadow',isle:1,rare:2,fav:'water',when:'summer',form:'melon',a:'#5fae5a',b:'#ff6f7a',c:'#ffe3dc',l:'#3f8a4a',note:'Mostly water, and a little bit of showing off.'},
  {id:'gourdon',pal:'steady',name:'Gourdon',area:'woods',isle:1,rare:2,fav:'feed',when:'autumn',form:'gourd',a:'#ee8a35',b:'#ffc06a',c:'#ffe2b0',l:'#6f8f45',note:'Sits down in October and gets up in November.'},
  {id:'snowdrip',pal:'light',name:'Snowdrip',area:'lanes',isle:1,rare:2,fav:'shade',when:'winter',form:'snowdrop',a:'#f4f9ff',b:'#bcd8f2',c:'#ffffff',l:'#6fa58f',note:'First one up in the new year. Tells everybody.'},
  // Cloudrest, above the clouds
  {id:'kettleby',pal:'calm',name:'Kettleby',area:'terrace',isle:1,rare:1,fav:'water',form:'kettle',a:'#d9826a',b:'#ffd9b8',c:'#fff1df',l:'#6aa06a',note:'Whistles when it is ready. It has not said ready for what.'},
  {id:'pepperling',pal:'bonus',name:'Pepperling',area:'terrace',isle:1,rare:1,fav:'shade',form:'pepper',a:'#e8483f',b:'#ff9d5c',c:'#ffe0c4',l:'#4f9a4f',note:'Small temper, large opinions.'},
  {id:'bambolo',pal:'speed',name:'Bambolo',area:'terrace',isle:1,rare:2,fav:'hum',form:'bamboo',a:'#7fbf6a',b:'#d5ec9f',c:'#f1f7d2',l:'#4a8f55',note:'Grew a whole foot while you were reading this.'},
  {id:'edelfluff',pal:'sniff',name:'Edelfluff',area:'frost',isle:1,rare:1,fav:'hum',form:'edel',a:'#f3f1e6',b:'#dfe6d2',c:'#ffe28a',l:'#8fae8c',note:'Wears a wool coat indoors as well.'},
  {id:'conifer',pal:'guard',name:'Pinecoat',area:'frost',isle:1,rare:1,fav:'feed',form:'cone',guard:1,a:'#9a6a4a',b:'#c99a6a',c:'#f2dcc0',l:'#4a8a6a',note:'Closes up when it rains, like a sensible person.'},
  {id:'icelette',pal:'steady',name:'Icelette',area:'frost',isle:1,rare:2,fav:'shade',form:'ice',a:'#9fdcf2',b:'#e8fbff',c:'#ffffff',l:'#6fb0b8',note:'Tinkles when it laughs. Please do not make it laugh too hard.'},
  {id:'cometta',pal:'speed',name:'Cometta',area:'star',isle:1,rare:1,fav:'hum',form:'comet',a:'#ffcf5c',b:'#8fa8ff',c:'#fff6d8',l:'#5a6fc0',note:'Always just arriving.'},
  {id:'cloudkin',pal:'water',name:'Cloudkin',area:'star',isle:1,rare:2,fav:'water',form:'cloud',a:'#dfeafc',b:'#ffffff',c:'#ffe9f0',l:'#7fa8c8',note:'Rains a little when it is happy. Bring a hat.'},
  {id:'lanternelle',pal:'light',name:'Lanternelle',area:'star',isle:1,rare:3,fav:'shade',when:'night',form:'lantern',a:'#ff9550',b:'#ffd98a',c:'#fff3cf',l:'#6f9a5a',note:'Leaves a light on, in case you are late home.'},
  {id:'auroria',pal:'bonus',name:'Auroria',area:'garden',isle:1,rare:3,fav:'hum',form:'aurora',a:'#7fe0c0',b:'#b79bff',c:'#f4fff8',l:'#4a8fa0',from:['icelette','lanternelle'],note:'Waves its curtains at the whole sky.'},
  {id:'solstella',pal:'luck',name:'Solstella',area:'garden',isle:1,rare:3,fav:'water',form:'solar',a:'#ffb52e',b:'#ff7a4a',c:'#fff3c0',l:'#5f9a5a',from:['sunnybun','cometta'],note:'Half sunflower, half shooting star, entirely late for breakfast.'},
  {id:'teacosy',pal:'calm',name:'Teacosy',area:'garden',isle:1,rare:3,fav:'feed',form:'cosy',a:'#7a9fe0',b:'#ffd6e6',c:'#fff6e8',l:'#5fa070',from:['kettleby','cloverly'],note:'Keeps the pot warm, and the secret of who knitted it.'}
];
const PLANT = Object.fromEntries(PLANTS.map(p=>[p.id,p]));

const PARTS = {
  blade:'Rusty blade', spring:'Copper spring', plank:'Oak plank', rope:'Coil of rope', glass:'Glass pane',
  wick:'Brass wick', handle:'Lantern handle', pipe:'Bent pipe', nozzle:'Spray nozzle', shard:'Gold shard',
  hat:'Floppy hat', coat:'Patched coat', broom:'Old broomstick',
  keyhalf:'Half a key', boot:'Rubber boot', strap:'Leather strap', rung:'Driftwood rung', line:'Ship line',
  bell:'Silver bell piece', silk:'Balloon silk', basket:'Wicker basket', burner:'Brass burner'
};

const TOOLS = [
  {id:'rake',   name:'Petal rake',    need:{},                 petals:10, does:'Press Rake near your garden, then drag across the beds to pick every bloom and water every dry bed you touch.'},
  {id:'shears', name:'Garden shears', need:{blade:2,spring:1}, petals:5,  does:'Snips through the brambles north of town, into Bramblewood.'},
  {id:'bridge', name:'Bridge kit',    need:{plank:3,rope:1},   petals:12, does:'Spans the water east of town, over to Lily Isle.'},
  {id:'lantern',name:'Firefly lantern',need:{glass:1,wick:1,handle:1},petals:18,does:'Lights the dark way into Moon Hollow, past Bramblewood.'},
  {id:'sprinkler',name:'Sprinkler',   need:{pipe:2,nozzle:1},  petals:15, does:'Keeps every bed in your garden watered.'},
  {id:'trowel', name:'Golden trowel', need:{shard:3},          petals:25, does:'Makes lifting a plant out of the ground much easier.'},
  {id:'scarecrow',name:'Scarecrow',   need:{hat:1,coat:1,broom:1}, petals:20, does:'Stands over your garden, so gophers visit half as often.'},
  {id:'key',    name:'Gate key',      need:{keyhalf:2},        petals:40, does:'Opens the old gate at the east end of Humming Meadow, on the road to Tidewick.'},
  {id:'waders', name:'Waders',        need:{boot:2,strap:1},   petals:80, flowers:{thriftle:3,dunella:3}, does:'Lets you walk through the shallows to the Tidepools.'},
  {id:'ladder', name:'Rope ladder',   need:{rung:3,line:1},    petals:120, flowers:{anemily:4,kelpin:4}, does:'Gets you up onto the Lighthouse Cliffs, north of Tidewick.'},
  {id:'fogbell', name:'Fog bell', after:'ended2', need:{bell:3}, petals:150, flowers:{heatherby:4,windlass:4}, does:'Ring it on the beach south of Tidewick to call the fog off the sea.'},
  {id:'balloon', name:'Hot-air balloon', after:'ended3', need:{silk:2,basket:1,burner:1}, petals:1500, flowers:{foglet:6,windlass:6}, does:'Waits in Humming Meadow, ready to carry you above the clouds.'}
];

// Loose parts lying about in the world, in tiles.
const FINDS = [
  ['blade',3,20],['shard',9,27],['blade',13,35],['pipe',39,36],
  ['plank',4,10],['plank',17,3],['plank',25,3],['pipe',11,11],['shard',3,3],
  ['glass',40,16],['wick',39,26],['nozzle',35,26],['shard',41,11],
  // add new parts at the end: saved games remember these by position
  ['hat',18,36],['coat',7,29],['broom',31,33],
  ['keyhalf',33,10],['keyhalf',38,21],['boot',47,20],['boot',59,30],['rung',84,20],['rung',80,26],['rung',54,36]
];

const IN = {lanes:'in Orchard Lanes', meadow:'in Humming Meadow', woods:'in Bramblewood', isle:'on Lily Isle', hollow:'in Moon Hollow', dunes:'in the Whistling Dunes', tide:'in the Tidepools', cliffs:'on the Lighthouse Cliffs', pale:'on Greywater Isle', terrace:'on the Kettle Terraces', frost:'on Frostfern Slope', star:'in Starfall Garden'};
// Parts in a sentence, where adding "a" is not enough.
const PART_SAY = {blade:'rusty blades', plank:'oak planks', keyhalf:'the two halves of a key', boot:'rubber boots', rung:'driftwood rungs', line:'some ship line', silk:'some balloon silk'};
// Where to look for each loose part, for the story page.
const PART_AT = {blade:'in Orchard Lanes and Humming Meadow', plank:'in Bramblewood', glass:'on Lily Isle', wick:'on Lily Isle',
  keyhalf:'on Lily Isle and in Moon Hollow', boot:'around Tidewick', rung:'by the sea', silk:'in the Whistling Dunes and on Greywater Isle', basket:'in Bramblewood', burner:'on the Lighthouse Cliffs'};
// The story, step by step. A step with a tool needs it built and used at its gate; one with a plant needs it found.
const STORY = [
  {name:'The flower that rings', about:'Somewhere past the brambles grows a flower that rings when the moon rises.', steps:[
    {id:'first', name:'Bring home your first plant', why:'Something is rustling in the tall grass west of your house. Catch it and plant it in a bed.'},
    {id:'woods', tool:'shears', name:'Cut a way into Bramblewood', why:'Thick brambles block the road north. Garden shears would cut them.'},
    {id:'isle', tool:'bridge', name:'Cross to Lily Isle', why:'Something rustles on the island at the end of the east road. A bridge would reach it.'},
    {id:'hollow', tool:'lantern', name:'Light the way into Moon Hollow', why:'The dark path starts in Bramblewood. Nobody goes in without a lantern.'},
    {id:'moonbell', plant:'moonbell', name:'Find the Moonbell', why:'It hides in the tall grass of Moon Hollow. It is rare, so keep looking.'}]},
  {name:'The dark lighthouse', about:'The lighthouse at Tidewick went dark years ago. They say a flower used to light it.', steps:[
    {id:'coast', tool:'key', name:'Open the old gate', why:'It stands at the east end of Humming Meadow, on the road to the sea.'},
    {id:'tide', tool:'waders', name:'Wade out to the Tidepools', why:'The shallows east of Tidewick are too cold for shoes.'},
    {id:'cliffs', tool:'ladder', name:'Climb the Lighthouse Cliffs', why:'The cliff is north of Tidewick. A rope ladder would get you up.'},
    {id:'beacon', plant:'beaconbloom', name:'Find the Beaconbloom', why:'It only comes out at night, up on the Lighthouse Cliffs. Rest at the inn to skip to nightfall.'}]},
  {name:'The stolen colours', about:'Flowers in both towns are turning grey overnight. Somebody is taking their colours.', steps:[
    {id:'fade', name:'Ask Mabel about her flowers', why:'Her window boxes were bright red yesterday. This morning they are grey.'},
    {id:'clues', name:'Bring back three stolen colours', why:'Three plants have lost their colour. Sneak up gently, and look for anything the thief left behind.'},
    {id:'pale', tool:'fogbell', name:'Call the fog off the sea', why:'The grey boot prints lead into the fog on the beach south of Tidewick. The silver pieces fit together into a bell.'},
    {id:'vesper', name:'Face whoever is behind it', why:'Somebody lives on Greywater Isle, in the house with the grey roof. Bring your best team.'},
    {id:'foglet', plant:'foglet', name:'Catch a Foglet', why:'Sun shining through mist makes a rainbow. The mist grows here, on Greywater Isle.'},
    {id:'prism', name:'Grow a flower with colours of its own', why:'Put a Foglet and a Sunnybun side by side in your garden, both in bloom, and keep one bed empty for the sprout.'},
    {id:'colour', name:'Take the Prismelle to Vesper', why:'It has more than enough colour for one small island.'}]},
  {name:'The garden above the clouds', about:'A paper lantern has drifted down out of the sky, with a note tied to it: our tree has stopped flowering. Can anybody hear us?', steps:[
    {id:'sky', tool:'balloon', name:'Fly up to Cloudrest', why:'Nothing but a balloon goes that high. The pieces have been lying about for years.'},
    {id:'alba', name:'Find whoever sent the lantern', why:'Somebody up in Cloudrest wrote that note.'},
    {id:'hearts', name:'Raise three plants that trust you', why:'The Heart Tree only stirs for plants that are truly loved. Three of yours need three hearts each. Water them, pick their blooms, walk with them and battle beside them.'},
    {id:'cup', name:'Win the Cloud Cup', why:'Rook, Nim and Alba look after the tree, and want to see your plants in action first.'},
    {id:'lanternelle', plant:'lanternelle', name:'Find the Lanternelle', why:'It leaves a light on in Starfall Garden, but only at night.'},
    {id:'aurora', name:'Grow the northern lights', why:'Put a Lanternelle and an Icelette side by side in your garden, both in bloom, and keep one bed empty for the sprout.'},
    {id:'tree', name:'Take the Auroria to the Heart Tree', why:'The whole village is holding its breath.'}]}
];

const FOLK = [
  {id:'mabel', name:'Mabel', x:26.5,y:19.2, hat:'#ef5d60', coat:'#fff1d6', skin:'#f0c39a',
   quests:[
    {ask:'My window boxes are empty and I would love to know what is growing out there. Could you find 3 kinds of plant? I have a copper spring you could use.',done:s=>found(s)>=3,prog:s=>found(s)+' of 3 kinds found',give:{spring:1},thanks:'Three already! Here is that copper spring. It would make a fine pair of shears.'},
    {ask:'Now I want colour. Get 5 different kinds to bloom in your garden and I will share my petal jar.',done:s=>blooms(s)>=5,prog:s=>blooms(s)+' of 5 kinds bloomed',petals:25,thanks:'Look at them all! The petal jar is yours.'}],
   chat:'Try planting two different blooms side by side with an empty bed free. Sunnybun next to Tuliptoe is a lovely match.'},
  {id:'otto', name:'Otto', x:26.4,y:24.4, hat:'#3d7ea6', coat:'#f4a259', skin:'#c98f65',
   quests:[
    {ask:'I mend things. Trouble is, I dream about mushrooms. Find me a Buttoncap in Bramblewood and I will trade you a good coil of rope.',done:s=>!!s.seen.buttoncap,prog:()=>'No Buttoncap yet',give:{rope:1},thanks:'It tipped its cap at me! Here, one coil of rope. Handy for a bridge.'},
    {ask:'There is a gold shard in each wild place that glints when nobody looks. Build something splendid and come and show me.',done:s=>!!s.tools.trowel,prog:()=>'Golden trowel not built yet',petals:30,thanks:'Now that is a trowel. Take these petals, I have no garden.'}],
   chat:'If it squeaks, it wants oil. If it squeaks and has leaves, it wants water.'},
  {id:'juniper', name:'Juniper', x:17.3,y:24.6, hat:'#6a4c93', coat:'#8ecae6', skin:'#8a5a3c',
   quests:[
    {ask:'I am writing the field guide, but I keep getting lost. Bring me notes on 9 kinds of plant and you can have my old lantern handle.',done:s=>found(s)>=9,prog:s=>found(s)+' of 9 kinds found',give:{handle:1},thanks:'Nine pages! Here is the handle. Moon Hollow is far too dark without a lantern.'},
    {ask:'One page is still blank: a flower that rings when the moon rises. Will you find the Moonbell?',done:s=>!!s.seen.moonbell,prog:()=>'Moonbell not found yet',petals:40,thanks:'I heard it. I really heard it. Thank you.'}],
   chat:'Every plant has a habit and a favourite treat. The guide writes them down once you have met one.'},
  {id:'isla', name:'Isla', x:69.6,y:19.4, hat:'#ffb703', coat:'#ef7f6b', skin:'#a86b48',
   quests:[
    {ask:'Welcome to Tidewick! I bake with whatever the dunes give me. Meet all 3 dune plants and I will find you a good leather strap.',done:s=>['dunella','thriftle','rollo'].every(k=>s.seen[k]),prog:s=>['dunella','thriftle','rollo'].filter(k=>s.seen[k]).length+' of 3 dune plants found',give:{strap:1},thanks:'You found Rollo standing still? Here is the strap. It will hold a pair of waders up nicely.'},
    {ask:'The whole coast is talking about your flowers. Fill 10 orders from the board and I will bake you something in petals.',done:s=>s.done>=10,prog:s=>s.done+' of 10 orders filled',petals:80,thanks:'Ten! That is a proper business. Eighty petals, still warm.'}],
   chat:'Rest at the inn if you want to skip to nightfall. Some plants only come out then.'},
  {id:'marlow', name:'Marlow', x:60.3,y:19.4, hat:'#2f6f8f', coat:'#e9edf2', skin:'#f0c39a',
   quests:[
    {ask:'There is a pod in the Tidepools with a pearl for a face. Prove I did not dream it and I will give you a length of ship line.',done:s=>!!s.seen.pearlpod,prog:()=>'Pearlpod not found yet',give:{line:1},thanks:'Ha! I knew it. Here is the line. Strong enough for a rope ladder.'},
    {ask:'My boat needs a figurehead. Something that grew from the sea and the sand together. You will have to grow it yourself.',done:s=>!!s.seen.coralette,prog:()=>'Coralette not grown yet',petals:70,thanks:'Would you look at that. She will be the finest boat in the harbour.'}],
   chat:'Wade in at low tide, wade out at high tide. Or the other way round.'},
  {id:'pearl', name:'Pearl', x:70.2,y:26.6, hat:'#ef4f56', coat:'#5a4a8f', skin:'#8a5a3c',
   quests:[
    {ask:'The lighthouse has been dark for years. My grandmother said a flower used to light it, up on the cliffs, at night. Will you look?',done:s=>!!s.seen.beaconbloom,prog:()=>'Beaconbloom not found yet',petals:100,thanks:'It is lit. After all this time, it is lit. Thank you, gardener.'},
    {ask:'I keep a logbook of every plant on both sides of the gate. Will you help me finish it?',done:s=>logged(s)>=PLANTS.filter(p=>!p.isle).length,prog:s=>logged(s)+' of '+PLANTS.filter(p=>!p.isle).length+' found',petals:200,thanks:'Every page is full. I do not think anyone has ever done that.'}],
   chat:'The signpost will carry you between the two towns, now that the road is open.'}
];

const GROW = 30;          // seconds per growth stage when watered; half speed when dry
const WATER_FOR = 60;     // seconds a watering lasts
// The challenging setting. Lists by rarity run: unused, common, uncommon, rare.
const KEEN = {
  miss:[0,1,2,2],                      // what a missed lift costs in patience
  green:[0,.135,.1,.085],               // width of the green at full trust
  trust:[.5,.65,.82,1],                // how much of that you get at trust 0, 1, 2, 3
  speed:[0,1.1,1.3,1.4],
  drift:[0,0,.07,.1],                  // how far the green slides from side to side
  pulls:[0,1,1,2],                     // good pulls needed
  help:.015,                           // extra green from the golden trowel or a steady companion
  grow:[0,1,.65,.4],                   // growing speed
  gopherEvery:[70,120], gang:6, gangMax:3, wireLasts:4   // one extra gopher for every 6 planted beds
};
// How hard the lift is in the relaxed setting. Widths are fractions of the bar; speed is bar lengths per second.
const LIFT = {
  green: [.04,.10,.18,.27],   // width of the green at trust 0, 1, 2, 3
  size:  [0,1,.86,.72],       // narrower for common, uncommon, rare
  speed: [0,.85,1.05,1.25],   // faster for common, uncommon, rare
  trowel:.07                  // extra width from the golden trowel, at full trust
};
// Trust matters in both settings: a wary plant has to be pulled more times in a row, moves faster and
// takes a miss badly. One that trusts you completely brings a friend along. Lists run trust 0, 1, 2, 3.
const WARY = { pulls:[2,1,0,0], rush:[1.5,1.2,1,1], miss:[1,0,0,0], friends:1 };
// Gophers only come while you are playing. Times are in seconds.
const GOPHER = {
  first:20, every:[100,170],  // wait before the first visit, then between visits (doubled by the scarecrow)
  dig:25,                     // how long you have to shoo one once it reaches a bed
  reward:2,                   // petals for shooing one
  pinPetals:8, pinMend:4, pinUses:3,   // pinwheel: cost, cost to mend, gophers scared before it wears out
  wirePetals:10               // lining one bed with wire, for good
};
// The gardener you can hire. Each step is paid for once and adds a job.
const HELPER = {
  name:'Wren', x:19.5, y:20.6, hat:'#4fa35c', coat:'#ffd98a', skin:'#d9a07a', hair:'#3a2430',
  steps:[
    {petals:25, name:'Picking and watering', job:'Picks petals from every seedling in bloom, and keeps a third as wages. Your own plants are left for you. Also waters dry beds, fills in holes, and shoos a gopher when you ask.'},
    {petals:40, name:'Compost and quick boots', job:'Works much faster, and composts every plant after picking it so it blooms again in two thirds of the time.'},
    {petals:60, name:'Deliveries and gopher watch', job:'Takes cut flowers to anyone on the orders board who wants them. Also shoos gophers without being asked, and replants what they dig up.'}],
  walk:2.2, work:1.5,            // tiles per second, seconds per job
  quick:1.8, compost:1.5,        // from the second step: speed and growth boosts
  deliver:45,                    // seconds between deliveries
  awayRounds:8                   // while you are away: one round of picking an hour, up to this many
};
// What a companion does while it walks with you.
const PALS = {
  calm:  'You start closer when you sneak up on a plant.',
  speed: 'You walk faster.',
  luck:  'Uncommon and rare plants turn up more often.',
  sniff: 'Points to hidden parts and plants you have not met.',
  water: 'Waters dry beds as you walk past them.',
  steady:'Makes the green wider when you lift a plant.',
  guard: 'Chases gophers off when you are near your garden.',
  light: 'Lights up the dark around you.',
  bonus: 'One extra petal every time you pick a bloom.'
};
// One full day in seconds, and where each part of it starts (as a fraction).
const DAY = {long:480, dusk:.55, night:.68, dawn:.92};
const RAIN = {dry:[150,260], wet:[75,110]};
const WHEN = {night:'at night', dusk:'at dusk and at night', rain:'while it is raining', spring:'in spring', summer:'in summer', autumn:'in autumn', winter:'in winter'};
const SEED = [0,10,25,120];   // price of a seedling: common, uncommon, rare
const HATS = [
  {id:'straw', name:'Straw hat',   petals:0,  hat:'#ffd75e',band:'#ef4f56'},
  {id:'fern',  name:'Forest hat',  petals:30, hat:'#4fa35c',band:'#fff1d6',top:'leaf'},
  {id:'berry', name:'Berry hat',   petals:40, hat:'#8a4fb0',band:'#ffd23f',top:'bow'},
  {id:'daisy', name:'Daisy hat',   petals:55, hat:'#ff8fb0',band:'#ffffff',top:'flower'},
  {id:'frog',  name:'Frog hat',    petals:80, hat:'#7ac74f',band:'#4d9a3a',top:'frog',orders:3},
  {id:'cat',   name:'Cat hat',     petals:80, hat:'#4a3a5c',band:'#ff8fb0',top:'cat',orders:6},
  {id:'crown', name:'Golden crown',petals:200,hat:'#ffd23f',band:'#ef4f56',top:'crown',orders:12}
];
const COATS = [
  {id:'teal',name:'Teal coat',petals:0,coat:'#3d9a8b'},{id:'red',name:'Poppy coat',petals:25,coat:'#e0525a'},
  {id:'plum',name:'Plum coat',petals:25,coat:'#7a5aa8'},{id:'sun',name:'Sunny coat',petals:25,coat:'#f2b632'},
  {id:'sky',name:'Sky coat',petals:25,coat:'#4a9fd0'},{id:'snow',name:'White coat',petals:45,coat:'#f4eee6',orders:4}
];
const DECOR = [
  {id:'pots',name:'Flower pots',petals:15},{id:'fence',name:'Picket fence',petals:8},{id:'gnome',name:'Garden gnome',petals:30},
  {id:'lamp',name:'Lamp post',petals:35},{id:'birdbath',name:'Bird bath',petals:40},{id:'topiary',name:'Topiary',petals:35,orders:2},
  {id:'arch',name:'Rose arch',petals:70,orders:5},{id:'gopherst',name:'Gopher statue',petals:90,orders:8}
];
const ORDER_NOTES = ['for a windowsill that needs cheering up.','for a birthday. Do not tell anyone.','to say sorry to a neighbour.','because it has been that sort of week.','for the table on Sunday.','to press inside a book.','for my hat.','for someone I like.'];
const BEDS = {start:8, max:16, cost:n=>6+2*(n-8)};  // price of the next bed when you already have n
const found = s => Object.keys(s.seen).length;
const logged = s => Object.keys(s.seen).filter(k=>!PLANT[k].isle).length;  // Pearl's logbook covers the two towns only
const blooms = s => Object.keys(s.bloom).length;
// ---------- land, prices, crafting and golden blooms ----------
// Growing speed in the relaxed setting, by rarity. The greenhouse ignores both this and KEEN.grow.
const EASY_GROW = [0,1,.8,.55];
const PAY = {rare:[0,3,6,16], form:[1,1.25,1.5]};     // petals for picking a bloom: by rarity, times its evolved form
const GOLD = {chance:.004, pay:5, sell:100};          // golden blooms: chance per bloom, times the petals, price per rarity step
// Land you can buy. Beds sit at (x,y) in two double rows; base numbers its beds, so keep it once saved.
const LAND = [
  {id:'field', name:'South Field', base:100, x:15, cols:4, petals:300,  about:'Sixteen beds in good soil, with a fence no gopher has ever got past.'},
  {id:'acre',  name:'Long Acre',   base:200, x:5,  cols:6, petals:2000, about:'Twenty-four beds, the biggest field for miles. Fenced against gophers.'},
  {id:'glass', name:'Greenhouse',  base:300, x:27, cols:4, petals:900,  glass:1, about:'Sixteen beds under glass. Rare and uncommon plants grow at full speed in here, and gophers cannot get in.'},
  {id:'shore', name:'Seaview Field',base:400,x:50, cols:4, petals:700,  about:'Sixteen beds with a view of the water. Gophers do not like sand.'}
];
// People who look after bought land. Paid once, then a third of the petals they pick.
const HANDS = [
  {id:'tansy', name:'Tansy', x:22.9, y:43.5, petals:300, lands:['field','acre','glass'], place:'the three fields south of Humming Meadow', hat:'#e08a1e', coat:'#8fb7e8', skin:'#8a5a3c', hair:'#2f1c22'},
  {id:'kit',   name:'Kit',   x:47,   y:41.8, petals:200, lands:['shore'], place:'Seaview Field', hat:'#2f8f9d', coat:'#ffd0a8', skin:'#f0c39a', hair:'#b5532f'}
];
const HAND = {walk:4.2, work:.4};                     // tiles per second, seconds per bed
// need: k is a battle type, 'any', 'rare' or 'gold'. n of them in total, or kinds: that many different ones.
const RECIPES = [
  {id:'posy',   name:'Posy',          need:[{k:'any',kinds:3}],              petals:14, secs:30},
  {id:'tea',    name:'Sun tea',       need:[{k:'sun',n:4}],                  petals:22, secs:40},
  {id:'cordial',name:'Dew cordial',   need:[{k:'dew',n:4}],                  petals:24, secs:45},
  {id:'balm',   name:'Root balm',     need:[{k:'root',n:5}],                 petals:32, secs:55},
  {id:'honey',  name:'Meadow honey',  need:[{k:'gale',n:6}],                 petals:38, secs:60},
  {id:'perfume',name:'Moon perfume',  need:[{k:'moon',n:3},{k:'rare',n:1}],  petals:95, secs:90},
  {id:'grand',  name:'Grand bouquet', need:[{k:'rare',kinds:2},{k:'any',kinds:3}], petals:140, secs:120},
  {id:'elixir', name:'Golden elixir', need:[{k:'gold',n:1},{k:'rare',n:2}],  petals:700, secs:180}
];
const CRAFT = {pots:2, more:[600,1200], batch:5, batchTime:3, favourite:1.5};  // starting pots, price of the next ones, a big batch and how much longer it takes
const SPECIAL = {every:360, rare:60, uncommon:25};    // seconds between special orders, petals per flower
