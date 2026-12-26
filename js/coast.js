// Tidewick, the second town: the right half of the map.
{
  const {ground,solid,patch,objs,at,rnd,block,put,rect}=World;
  rect(ground,W0,0,44,13,CLIFF); rect(ground,W0,13,44,27,SAND); rect(ground,54,14,20,15,GRASS);
  rect(ground,76,13,12,27,WATER); rect(solid,76,13,12,27,1); rect(ground,58,32,30,8,WATER); rect(solid,58,32,30,8,1);
  rect(ground,79,16,7,11,SAND); rect(solid,79,16,7,11,0);
  rect(ground,W0,33,8,1,PATH); rect(ground,50,20,2,14,PATH); rect(ground,50,20,26,2,PATH); rect(ground,64,12,2,8,PATH);
  rect(ground,57,18,2,3,PATH); rect(ground,71,18,2,3,PATH); rect(ground,61,17,8,8,PLAZA); rect(ground,57,28,2,1,PATH); rect(ground,64,24,2,7,PATH);
  const P=(a,x,y,w,h)=>rect(patch,x,y,w,h,a);
  P('dunes',46,15,4,3); P('dunes',46,22,4,4); P('dunes',46,28,4,3); P('dunes',53,30,4,3);
  P('tide',80,17,4,2); P('tide',81,23,4,3);
  P('cliffs',47,4,5,3); P('cliffs',56,3,5,3); P('cliffs',69,4,5,3); P('cliffs',78,4,5,4); P('cliffs',72,8,4,2);
  for(let x=W0;x<W;x++)for(let y=0;y<H0;y++){
    if(solid[at(x,y)]||(y===33&&x<46)||(y===12&&(x===64||x===65)))continue;
    if(x<W0+2||y<2||y===12||(y>=H0-2)||(x>=W-2&&y<13))block(y<13?'stone':x<W0+2&&y>27?'tree':'palm',x,y);
  }
  const house=(x,y,roof,wall,sign)=>{rect(solid,x,y,4,3,1);put('house',x+2,y+2.95,{roof,wall,sign})};
  house(56,15,'#2f8f9d','#ffffff','Boats'); house(70,15,'#ef7f6b','#fff6e0','Bakery'); house(56,25,'#5a6fb0','#f4f7fb','Inn');
  rect(solid,71,26,3,2,1); put('lighthouse',72.5,27.9);
  rect(solid,64,20,2,2,1); put('anchor',65,21.8);
  solid[at(67,17)]=1; put('board',67.5,17.86); solid[at(62,23)]=1; put('post',62.5,23.86);
  for(const [x,y] of [[60,17],[69,24],[60,24],[63,28],[53,22]])put('lamp',x+.5,y+.7);
  for(const [x,y] of [[61.6,17.9],[68.3,23.8]])put('pots',x,y);
  for(const [x,y] of [[61,30],[68,30]]){rect(solid,x,y,3,1,1);put('boat',x+1.5,y+.8)}
  const keep=new Set(FINDS.map(f=>at(f[1],f[2])));
  for(let n=0;n<700;n++){
    const x=W0+2+Math.floor(rnd()*42), y=2+Math.floor(rnd()*(H0-4)); let ok=!keep.has(at(x,y));
    for(let i=-1;i<2&&ok;i++)for(let j=-1;j<2;j++){const k=at(x+i,y+j);if(solid[k]||patch[k]||![GRASS,SAND,CLIFF].includes(ground[k])){ok=false;break}}
    if(ok&&(y<13?rnd()<.6:rnd()<.45))block(y<13?(rnd()<.5?'stone':'pine'):ground[at(x,y)]===GRASS?'tree':'palm',x,y);
  }
  for(let y=0;y<H;y++)for(let x=W0;x<W;x++)if(patch[at(x,y)])put('tuft',x+.5,y+.95,{area:patch[at(x,y)],tx:x,ty:y});
  objs.sort((a,b)=>a.y-b.y);
}
shutGates();
