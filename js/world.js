// The town map. Built from rectangles so it is easy to move things around.
const W=88, H=100, T=48, W0=44;  // the first town is the left half, Tidewick (coast.js) the right
const H0=40, H1=53;  // the towns end here; the farmland south of them is in land.js
const GRASS=0, PATH=1, WATER=2, WOOD=3, CAVE=4, PLAZA=5, SOIL=6, BRIDGE=7, SAND=8, CLIFF=9, SHALLOW=10, ASH=11, CLOUD=12, SNOW=13, STAR=14, TERR=15;
const World = (()=>{
  const ground=new Uint8Array(W*H), solid=new Uint8Array(W*H), patch=new Array(W*H).fill(null), objs=[];
  const at=(x,y)=>y*W+x, inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const rect=(a,x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(inside(i,j))a[at(i,j)]=v};
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const put=(kind,x,y,o={})=>{objs.push({kind,x,y,v:rnd(),...o})};
  const block=(kind,x,y)=>{solid[at(x,y)]=1;put(kind,x+.5,y+.86)};

  // ground
  rect(ground,0,0,28,13,WOOD); rect(ground,28,0,16,13,CAVE);
  rect(ground,31,14,11,15,WATER); rect(solid,31,14,11,15,1);
  rect(ground,35,16,6,11,GRASS); rect(solid,35,16,6,11,0);
  rect(ground,4,21,27,2,PATH); rect(ground,21,7,2,30,PATH); rect(ground,21,6,6,2,PATH);
  rect(ground,18,18,8,8,PLAZA); rect(ground,13,18,2,3,PATH); rect(ground,28,18,2,3,PATH); rect(ground,28,23,2,1,PATH);
  rect(ground,35,21,3,2,PATH); rect(ground,8,33,36,1,PATH); 

  // tall grass where plants hide
  const P=(a,x,y,w,h)=>rect(patch,x,y,w,h,a);
  P('lanes',4,14,5,2); P('lanes',4,16,4,2); P('lanes',4,24,5,3); P('lanes',8,17,2,2);
  P('meadow',5,30,8,3); P('meadow',15,34,5,3); P('meadow',25,30,5,3); P('meadow',33,34,6,2); P('meadow',25,35,4,2); P('meadow',34,30,5,2);
  P('woods',5,4,5,4); P('woods',12,6,5,4); P('woods',19,3,4,2); P('woods',23,9,3,3);
  P('isle',36,17,4,3); P('isle',36,24,4,2);
  P('hollow',30,3,4,3); P('hollow',36,3,4,3); P('hollow',34,8,5,2);

  // edges of the world and the walls between places
  for(let x=0;x<W0;x++)for(let y=0;y<H0;y++){
    if(y===33&&x>=W0-2)continue;                  // the old gate
    const edge=x<2||y<2||x>=W0-2||y>=H0-2, wallN=y===13||(y===12&&x>27), wallC=(x===27||x===28)&&y<13;
    if(!(edge||wallN||wallC))continue;
    if(y===13&&(x===21||x===22))continue;         // bramble gate
    if(wallC&&!edge&&y===7)continue;               // way into the hollow
    block(x>=27&&y<13?'rock':y<14?'pine':'tree',x,y);
  }
  const house=(x,y,roof,wall,sign)=>{rect(solid,x,y,4,3,1);put('house',x+2,y+2.95,{roof,wall,sign})};
  house(12,15,'#d9583b','#fff0d2','Home'); house(27,15,'#e08a1e','#ffe3e0','Florist');
  house(27,24,'#3d7ea6','#fdf0c8','Mender'); house(12,24,'#7a4e9e','#e4f1ee','Library');
  rect(solid,21,21,2,2,1); put('fountain',22,22.9);
  solid[at(16,18)]=1; put('bench',16.5,18.85);
  solid[at(24,18)]=1; put('board',24.5,18.86); solid[at(19,24)]=1; put('post',19.5,24.86);
  // garden beds: two rows of four, west of the front door path
  const plots=[]; for(let j=0;j<2;j++)for(let i=0;i<4;i++){const x=9+i, y=18+j; plots.push({x,y})}
  // room for more beds to the west, built from the house outwards
  for(let i=8;i>4;i--)for(let j=0;j<2;j++)plots.push({x:i,y:18+j});
  return {ground,solid,patch,objs,plots,at,inside,rnd,put,block,rect};
})();
{
  const {ground,solid,patch,objs,plots,at,rnd,block,put,rect}=World;
  // clear the space the garden needs, then lay soil
  for(const p of plots){patch[at(p.x,p.y)]=null;solid[at(p.x,p.y)]=1}
  for(let x=8;x<13;x++)for(let y=17;y<21;y++)patch[at(x,y)]=null;
  for(const f of [[17,18.2],[26,18.2],[17,26.4],[26,26.4],[21,30],[24,20.2]])put('lamp',f[0]+.5,f[1]+.7);
  for(const [x,y] of [[18.6,19],[25.4,25],[18.6,25],[25.2,18.9]])put('pots',x,y);
  // scatter single trees with space on every side, so nothing gets walled in
  const keep=new Set(FINDS.map(f=>at(f[1],f[2])));
  for(let n=0;n<900;n++){
    const x=2+Math.floor(rnd()*(W0-4)), y=2+Math.floor(rnd()*(H0-4)); let ok=!keep.has(at(x,y));
    for(let i=-1;i<2&&ok;i++)for(let j=-1;j<2;j++){const k=at(x+i,y+j);
      if(solid[k]||patch[k]||![GRASS,WOOD,CAVE].includes(ground[k])||(x>9&&x<33&&y>13&&y<29)){ok=false;break}}
    if(ok&&!(y>28&&rnd()>.35))block(y<13?(x>27?'crystal':'pine'):(x>33&&y<28?'willow':'tree'),x,y);
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(patch[at(x,y)])put('tuft',x+.5,y+.95,{area:patch[at(x,y)],tx:x,ty:y});
  objs.sort((a,b)=>a.y-b.y);
}
const GATES = [
  {id:'woods', tool:'shears', tiles:[[21,13],[22,13]], x:22,y:14, label:'Brambles', no:'Thick brambles block the way north. Garden shears would cut through.', yes:'Snip, snip! Bramblewood is open.'},
  {id:'isle', tool:'bridge', ground:[WATER,BRIDGE], tiles:[[31,21],[31,22],[32,21],[32,22],[33,21],[33,22],[34,21],[34,22]], x:30.6,y:22, label:'Water', no:'Something is rustling on the island. A bridge kit would get you across.', yes:'You lay the planks and tie them off. Lily Isle is open.'},
  {id:'hollow', tool:'lantern', tiles:[[27,7],[28,7]], x:26.6,y:7.5, label:'Dark path', no:'It is pitch black in there. You would need a lantern.', yes:'The fireflies wake up and light the way. Moon Hollow is open.'},
  {id:'coast', tool:'key', tiles:[[42,33],[43,33]], x:41.5,y:33.5, label:'Gate', no:'An old gate, locked. The road beyond smells of the sea. It needs a key.', yes:'The key turns. The road to Tidewick is open.'},
  {id:'tide', tool:'waders', ground:[WATER,SHALLOW], tiles:[[76,20],[76,21],[77,20],[77,21],[78,20],[78,21]], x:75.5,y:21, label:'Shallows', no:'The water is shallow here, but far too cold for shoes. Waders would do it.', yes:'In you go. The Tidepools are open.'},
  {id:'cliffs', tool:'ladder', tiles:[[64,12],[65,12]], x:65,y:13.2, label:'Cliff', no:'A sheer little cliff. A rope ladder would get you up.', yes:'You hook the ladder over the top. The Lighthouse Cliffs are open.'}
];
// turn the first n bed sites into real beds; the rest stay grass you can walk on
function layBeds(n){World.plots.forEach((p,i)=>{const k=World.at(p.x,p.y);World.ground[k]=i<n?SOIL:GRASS;World.solid[k]=i<n?1:0})}
layBeds(BEDS.start);
function openGate(g){for(const [x,y] of g.tiles){const k=World.at(x,y);World.solid[k]=0;if(g.ground)World.ground[k]=g.ground[1]}}
function shutGates(){for(const g of GATES)for(const [x,y] of g.tiles){const k=World.at(x,y);World.solid[k]=1;if(g.ground)World.ground[k]=g.ground[0]}}
function areaAt(x,y){if(y>=H1)return y<71?'star':x<24?'terrace':x>=42?'frost':'town3';if(x>=59&&y>=32)return 'pale';if(y>=39)return x>=W0?'shore':'fields';if(x>=W0)return y<12.4?'cliffs':x>=78.5?'tide':x<53?'dunes':'town2';return y<13?(x>=28?'hollow':'woods'):x>=35&&y<28&&y>15?'isle':y>=29?'meadow':x<11?'lanes':'town'}
