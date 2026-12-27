// Cloudrest, the village above the clouds: the bottom of the map, reached only by balloon in the fourth chapter.
const SKY_Y=57, zoneOf=(x,y)=>y>=H1?'sky':x>=W0?'coast':'home';
const PAD=[33.5,88.4], FIELD=[24.5,31.4], TREE_AT=[32.5,81];   // the landing pad, where the balloon waits at home, the Heart Tree
const CLOUDFOLK=[
  {id:'alba',name:'Alba',x:27.5,y:77.5,hat:'#f6cf62',coat:'#8f9ad0',skin:'#8a5a3c',hair:'#e8e4ee',quests:[{ask:'I keep the lanterns, and a list of everything that grows up here. There are 12 kinds in all. Will you help me tick them off?',done:s=>SKY_KINDS.filter(k=>s.seen[k]).length>=12,prog:s=>SKY_KINDS.filter(k=>s.seen[k]).length+' of 12 found',petals:900,thanks:'Every line ticked. I shall have to start a new list, and I could not be happier.'}],chat:'Lanterns fall up here, if you let go of them. It takes some getting used to.'},
  {id:'rook',name:'Rook',x:40.5,y:81.5,hat:'#5a6f78',coat:'#c9574f',skin:'#f0c39a',hair:'#3a2a30',quests:[{ask:'I cut paths through the snow. Bring me word of all three plants on Frostfern Slope, so I know where not to dig.',done:s=>['edelfluff','conifer','icelette'].every(k=>s.seen[k]),prog:s=>['edelfluff','conifer','icelette'].filter(k=>s.seen[k]).length+' of 3 found',petals:500,thanks:'Then I shall dig around them. All three of them.'}],chat:'The snow never melts up here. It just gets bored and moves.'},
  {id:'nim',name:'Nim',x:37.5,y:77.4,hat:'#33306a',coat:'#f3a3b4',skin:'#c98f65',hair:'#5a2f22',quests:[{ask:'I write down every star that lands in the garden. Could you find me a Cometta? They never stay still long enough for me.',done:s=>!!s.seen.cometta,prog:()=>'No Cometta yet',petals:400,thanks:'It waved! Or it sneezed. I am writing down that it waved.'}],chat:'If you hear tinkling at night, that is the stars settling. Or Icelette, laughing.'}
];
const SKY_KINDS=['kettleby','pepperling','bambolo','edelfluff','conifer','icelette','cometta','cloudkin','lanternelle','auroria','solstella','teacosy'];
{
  const {ground,solid,patch,objs,at,put,rect}=World;let seed=77;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,block=(k,x,y)=>{solid[at(x,y)]=1;put(k,x+.5,y+.86)};
  for(let y=H1;y<H;y++)for(let x=0;x<W;x++){ground[at(x,y)]=CLOUD;solid[at(x,y)]=1}
  // an island with a soft edge: each row is pulled in by a little
  const land=(x,y,w,h,g)=>{for(let j=0;j<h;j++){const edge=Math.min(j,h-1-j),a=Math.max(0,2-edge)+(rnd()<.3?1:0),b=Math.max(0,2-edge)+(rnd()<.3?1:0);for(let i=a;i<w-b;i++){ground[at(x+i,y+j)]=g;solid[at(x+i,y+j)]=0}}};
  land(5,70,20,21,TERR);land(41,70,20,21,SNOW);land(17,57,32,14,STAR);land(22,71,22,20,GRASS);
  rect(ground,32,66,2,24,PATH);rect(ground,12,80,43,2,PATH);rect(solid,12,80,43,2,0);rect(ground,28,77,10,8,PLAZA);rect(solid,32,64,2,27,0);rect(ground,32,69,2,8,PATH);
  const P=(a,x,y,w,h)=>rect(patch,x,y,w,h,a);
  P('terrace',8,73,4,3);P('terrace',15,74,4,2);P('terrace',8,84,4,3);P('terrace',16,84,4,3);
  P('frost',45,73,4,3);P('frost',52,74,4,3);P('frost',46,84,4,3);P('frost',53,84,3,3);
  P('star',20,60,4,3);P('star',27,60,3,3);P('star',36,60,4,3);P('star',42,61,3,3);
  const house=(x,y,roof,wall,sign)=>{rect(solid,x,y,4,3,1);put('house',x+2,y+2.95,{roof,wall,sign})};
  house(25,73,'#e0a04a','#fff6e6','Lanterns');house(37,73,'#5f6fb0','#f4f0fa','Stars');house(25,85,'#c9574f','#fff6e6','Shop');house(37,85,'#5a8f8a','#f4fbf6','Inn');
  rect(solid,31,79,3,2,1);
  for(const[x,y]of[[28,76],[37,76],[29,84],[36,84],[24,82],[42,79],[31,69],[34,69],[13,79],[52,79]])put('lamp',x+.5,y+.7);
  for(const[x,y]of[[13,77],[20,78],[12,88]]){if(ground[at(x,y)]===TERR){rect(solid,x-1,y,2,1,1);put('spring',x+.0,y+.95)}}
  for(let n=0;n<900;n++){const x=6+Math.floor(rnd()*55),y=57+Math.floor(rnd()*34);let ok=true;for(let i=-1;i<2&&ok;i++)for(let j=-1;j<2;j++){const k=at(x+i,y+j);if(solid[k]||patch[k]||![GRASS,TERR,SNOW,STAR].includes(ground[k])){ok=false;break}}
    const g=ground[at(x,y)];if(!ok||(g===GRASS&&y>71)||rnd()>.5)continue;block(g===SNOW?(rnd()<.75?'snowpine':'stone'):g===STAR?(rnd()<.5?'crystal':'willow'):rnd()<.5?'stone':'pine',x,y)}
  for(let y=H1;y<H;y++)for(let x=0;x<W;x++)if(patch[at(x,y)])put('tuft',x+.5,y+.95,{area:patch[at(x,y)],tx:x,ty:y});
  objs.sort((a,b)=>a.y-b.y);
  GATES.push({id:'sky',tool:'balloon',tiles:[],x:FIELD[0],y:FIELD[1],label:'Balloon',no:'',yes:'Up you go! The road up to Cloudrest is open.'});
  // the balloon's pieces, which only show once the third chapter is over. Added last, so saves keep their order.
  FINDS.push(['silk',46,20,'ended3'],['silk',71,46,'ended3'],['basket',8,10,'ended3'],['burner',62,6,'ended3']);
}
const lies=i=>!S.got[i]&&(!FINDS[i][3]||!!S[FINDS[i][3]]);
// things that belong to the story, not the scenery: the balloon and the Heart Tree
function skyThings(L,seen){if(S.tools.balloon&&seen(...FIELD,5))L.push([FIELD[1],()=>stamp('balloon',{v:.3}),FIELD[0]]);
  if(seen(...PAD,5))L.push([PAD[1],()=>stamp('balloon',{v:.3}),PAD[0]+2.2]);if(seen(...TREE_AT,7))L.push([TREE_AT[1],()=>stamp('heart',{v:.3}),TREE_AT[0]])}
function flyTo(z){shut();const to=z==='sky'?[PAD[0],PAD[1]]:z==='coast'?[62.5,25]:P.y>=H1?[FIELD[0],FIELD[1]+1]:[19.5,26];balloonScene(z,()=>{P.x=to[0];P.y=to[1];P.dir=0;trail.length=0;snapCam();spawn();save();hud()})}
// ---------- chapter 4: the garden above the clouds ----------
const loved=()=>family().filter(u=>heartsOf(u)>=3).length, cupWon=()=>CLOUDFOLK.filter(f=>S.wins[f.id]).length;
const DONE4=({alba:()=>S.alba>0,hearts:()=>loved()>=3||S.alba>1,cup:()=>cupWon()===3,aurora:()=>!!S.bloom.auroria,tree:()=>S.ended4});
function talkAlba(){if(!S.alba){S.alba=1;save();hud();return sheet('Alba',`<p>You came. You really came! I have been sending lanterns down for a year.</p><p>That is the <b>Heart Tree</b>. It flowered every spring for three hundred years, and then it stopped. My grandmother used to say it only wakes for plants that are loved.</p><p>Bring me <b>three plants with three hearts each</b>. Look after them by hand: water them, pick their blooms, walk with them.</p>`)}
  if(S.alba===1&&loved()>=3){S.alba=2;save();hud();sfx.win();return sheet('Alba',`<p>Look at them, leaning on you like that. Did you see? The tree shivered!</p><p>It is listening. Now it needs to see what they can do. Rook, Nim and I hold the <b>Cloud Cup</b> under its branches. Beat all three of us.</p>`)}
  if(S.alba>1&&cupWon()===3&&S.alba<3){S.alba=3;save();return sheet('Alba',`<p>Three wins, and there is a bud on the lowest branch. One bud!</p><p>It needs the light it remembers: the <b>northern lights</b>. They say an Icelette and a <b>Lanternelle</b> can make them between them. The Lanternelle only comes out at night, in Starfall Garden.</p>`)}
  return false}
function wakeTree(){if(!S.bloom.auroria||S.ended4)return;S.ended4=true;S.petals+=1000;for(const h of ['midnight','lagoon'])S.pollen[h]=(S.pollen[h]||0)+1;setLook();sfx.win();buzz([30,60,30,60,120]);for(let i=0;i<30;i++)puff(TREE_AT[0]+(Math.random()-.5)*6,TREE_AT[1]-3+(Math.random()-.5)*4,['#ffb3cf','#ffd9e6','#fff'][i%3]);save();hud();
  sheet('The Heart Tree wakes',`<canvas data-o="heart" data-z=".36" class="big"></canvas><p>The Auroria lifts its curtains. Green light runs up the trunk and out along every branch, and the whole tree breaks into flower at once.</p><p>Nobody says anything for a while. Then Rook blows their nose, very loudly.</p><div class="tool have"><ul><li>1000 petals</li><li>Midnight pollen</li><li>Lagoon pollen</li></ul></div><p>That is the end of the fourth chapter. Dust a plant with pollen, and its next seedling will come out in that colour.</p>`)}
