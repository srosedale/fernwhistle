// The storybook look. Every drawing in art.js is made flat, then passed once through a small
// watercolour shader (paper, pooled paint, ink lines) and kept as a picture. Without WebGL the
// game simply shows the flat drawings.
const Paint=(()=>{
  const PAPER='#fffaf0', cv=document.createElement('canvas');let gl=null,at=null,tex=null,max=4096;
  const FRAG=`precision highp float;uniform sampler2D t;uniform vec2 res,org;uniform float s,land;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
const vec3 paper=vec3(1.,.98,.941);
vec4 at(vec2 p){return texture2D(t,clamp(p,vec2(.5),res-.5)/res);}
vec3 on(vec4 c){return c.rgb+paper*(1.-c.a);}
float gap(vec4 a,vec4 b){return max(length(on(a)-on(b)),smoothstep(.35,.8,abs(a.a-b.a)));}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),w=p/s+org;
  vec2 d=(vec2(n(w*.05+3.),n(w*.05+91.))-.5)*1.6+(vec2(n(w*.19+17.),n(w*.19+57.))-.5)*.8;p+=d*s;
  vec4 c=at(p);float r=max(.45*s,.5);
  float ink=max(gap(at(p-vec2(r,0)),at(p+vec2(r,0))),gap(at(p-vec2(0,r)),at(p+vec2(0,r))));
  float pool=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;pool+=min(1.,gap(c,at(p+vec2(cos(a),sin(a))*3.4*s))*1.6);}pool/=8.;
  float line=smoothstep(.15,.4,ink)*(.5+.35*n(w*.33+7.));
  float b=n(w*.021)*.5+n(w*.055+40.)*.32+n(w*.14+9.)*.18,ridge=1.-smoothstep(0.,.022,abs(b-.52));
  float dens=.96+(b-.5)*mix(.34,.42,land)+pool*.2+ridge*.02;
  vec3 col=c.a>.003?c.rgb/c.a:vec3(0.);
  float lum=dot(col,vec3(.3,.59,.11));if(dens<1.)dens=mix(1.,dens,smoothstep(.12,.62,lum)*.92+.08);col=paper-(paper-col)*dens;col*=1.-pool*.05;col*=.98+.03*n(w*1.7)+.012*(n(w*.7)-.5);col=clamp(col,0.,1.);
  vec3 pen=min(vec3(.38,.32,.34),col*.58);float a=max(c.a,line*step(.02,ink)*.85);
  col=mix(col,pen,clamp(line,0.,1.)*.86);if(c.a<.02)col=pen;gl_FragColor=vec4(col*a,a);}`;
  function start(){gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return;
    const make=(k,src)=>{const q=gl.createShader(k);gl.shaderSource(q,src);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));return q};
    try{const g=gl.createProgram();gl.attachShader(g,make(gl.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));gl.attachShader(g,make(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS))throw new Error('link');gl.useProgram(g);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const v=gl.getAttribLocation(g,'v');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
      at=Object.fromEntries(['res','org','s','land'].map(k=>[k,gl.getUniformLocation(g,k)]));tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const[k,q]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,q);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);max=gl.getParameter(gl.MAX_TEXTURE_SIZE)}catch(e){console.warn('Storybook paint is off:',e.message);gl=null}}
  start();
  // phones drop the graphics context now and then; carry on flat until it is back
  const clear=()=>{for(const v of kept.values())v.width=0;kept.clear();area=0;for(const f of later)f()}, later=[];
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});cv.addEventListener('webglcontextrestored',()=>{start();clear()});
  // paint a flat canvas in place. ox, oy: where its corner sits in the world, so neighbours match up
  function wash(v,s,ox=0,oy=0,land=0){if(!gl||v.width>max||v.height>max)return false;const w=v.width,h=v.height;if(cv.width<w)cv.width=w;if(cv.height<h)cv.height=h;
    gl.viewport(0,0,w,h);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);gl.uniform2f(at.res,w,h);gl.uniform2f(at.org,ox,oy);gl.uniform1f(at.s,s);gl.uniform1f(at.land,land);gl.drawArrays(gl.TRIANGLES,0,3);
    const g=v.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(cv,0,cv.height-h,w,h,0,0,w,h);g.restore();return true}
  const kept=new Map();let area=0;const ROOM=26e6;  // pixels of finished pictures to keep
  // draw f (flat, feet at 0,0, inside box [left,up,right,down]) through the paint, at whatever size c is drawing
  function put(c,key,box,f){if(!gl)return f(c);const m=c.getTransform(),z=Math.hypot(m.a,m.b);if(!z)return;const s=api.coarse?1.3**Math.ceil(Math.log(z)/Math.log(1.3)-.01):Math.ceil(z*24)/24,k=key+'@'+s,[l,u,r,d]=box;let v=kept.get(k);
    if(v){kept.delete(k);kept.set(k,v)}else{v=document.createElement('canvas');v.width=Math.ceil((l+r)*s);v.height=Math.ceil((u+d)*s);const g=v.getContext('2d');g.setTransform(s,0,0,s,l*s,u*s);f(g);let n=0;for(let i=0;i<key.length;i++)n=(n*31+key.charCodeAt(i))%997;wash(v,s,n*3-l,n*7%911-u);kept.set(k,v);area+=v.width*v.height;
      while(area>ROOM&&kept.size>1){const[q,o]=kept.entries().next().value;area-=o.width*o.height;o.width=0;kept.delete(q)}}
    c.drawImage(v,-l,-u,v.width/s,v.height/s)}
  // coarse: things that grow and shrink are painted at a few sizes and scaled between them
  const api={coarse:false,PAPER,wash,put,clear,onClear:f=>later.push(f),get on(){return !!gl},get kept(){return kept.size}};return api})();

// ---- the painted view behind battles and meetings: sky, hills, trees and a flowery lawn ----
const TREES={lanes:'tree',meadow:'tree',woods:'pine',isle:'willow',hollow:'crystal',dunes:'palm',tide:'palm',cliffs:'pine',pale:'snag',terrace:'pine',frost:'snowpine',star:'crystal'}, views=new Map();
Paint.onClear(()=>views.clear());
function backdrop(c,area,[s1,s2,g1,g2],w,h,mid){const d=c.getTransform().a;mid=Math.round(mid/16)*16;const key=[area,s1,g1,w,h,mid,d].join();let v=views.get(key);
  if(!v){v=document.createElement('canvas');v.width=w*d;v.height=h*d;const g=v.getContext('2d');g.setTransform(d,0,0,d,0,0);const r=(i,k)=>{const q=Math.sin(i*12.9898+k*78.233)*43758.5453;return q-Math.floor(q)},cave=area==='hollow',ash=area==='pale'&&!World.bright,lawn=cave||ash?g1:mix(g1,.38,'#eee9a4'),far=mix(g2,.45,s2),near=mix(g2,.18,s2);
    const q=g.createLinearGradient(0,0,0,mid);q.addColorStop(0,s1);q.addColorStop(1,mix(s2,.25,'#fff6e0'));g.fillStyle=q;g.fillRect(0,0,w,h);
    const cloud=(x,y,s)=>{g.globalAlpha=.92;for(const[a,b,e]of[[0,0,24],[-26,5,16],[27,4,18],[9,-10,18],[-46,9,9],[46,9,10]])ell(g,x+a*s,y+b*s,e*s,e*.7*s,'#fffdf6');g.globalAlpha=1};if(!cave){cloud(w*.72,mid*.2,1.1);cloud(w*.16,mid*.55,.8);cloud(w*.9,mid*.62,.7);}
    const hill=(y,a,f,k)=>{let p=`M-20 ${h}V${y}`;for(let x=-20;x<=w+20;x+=20)p+=`L${x} ${y-Math.sin(x/k+a)*mid*.05-Math.sin(x/k*2.3+a*2)*mid*.03}`;shape(g,f,p+`V${h}Z`)};hill(mid-mid*.13,1,mix(far,.3,s1),88);hill(mid-mid*.04,3,near,70);shape(g,lawn,`M-20 ${h+20}V${mid+4}Q${w/2} ${mid-12} ${w+20} ${mid+6}V${h+20}Z`);
    for(let i=0;i<22;i++){g.globalAlpha=.3;ell(g,r(i,1)*w,mid+30+r(i,2)*(h-mid),40+r(i,3)*60,10+r(i,4)*14,[lite(lawn,.4),mix(lawn,.35,g2),mix(lawn,.3,ash?'#f4f2f6':'#efe08a')][i%3])}g.globalAlpha=1;
    const n=Math.max(3,Math.round(w/120)),L=[];for(let i=0;i<n;i++)L.push([(i+.15+r(i,5)*.6)/n*w,mid+10+r(i,6)*26,.8+r(i,7)*.5,r(i,8)]);Paint.wash(v,d,0,0,1);
    for(const[x,y,s,u]of L.sort((a,b)=>a[1]-b[1])){g.save();g.translate(x,y);g.scale(s,s);OBJ[TREES[area]](g,{v:u*.7});g.restore()}
    const f=cave?'#6a62ac':ash?'#9a96a2':mix(g2,.2,'#5a8a4a');for(let i=0;i<w*(h-mid)/1500;i++){const y=mid+22+r(i,9)*(h-mid),x=r(i,10)*w,k=.7+(y-mid)/(h-mid)*.7;g.globalAlpha=.75;line(g,f,1.5*k,`M${x-5*k} ${y}q0${-5*k} ${-2*k}${-8*k}M${x} ${y}q0${-7*k} ${k}${-11*k}M${x+5*k} ${y}q0${-5*k} ${4*k}${-8*k}`);g.globalAlpha=1;if(i%4===0&&!cave){const X=x+16*k;petals(g,X,y,5,k,4.6*k,2.4*k,ash?'#f3f1f5':['#f58fb0','#f6c24a','#a994e6','#ffffff'][i/4%4]);ell(g,X,y,1.7*k,1.7*k,ash?'#c9c5ce':'#f0a030')}}
    if(views.size>3){const o=views.keys().next().value;views.get(o).width=0;views.delete(o)}views.set(key,v)}
  c.drawImage(v,0,0,w,h)}
// the patch of bare ground a plant stands on; hot marks whose turn it is
const patch=(c,area,x,y,k,hot)=>{c.save();c.translate(x,y);c.scale(k,k);Paint.put(c,'patch'+area+!!hot,[92,34,92,38],g=>{const cave=area==='hollow',ash=area==='pale'&&!World.bright;ell(g,0,4,80,23,cave?'#6d64ae':hot?'#f8e08c':ash?'#e6e2ea':'#f1dcae');g.globalAlpha=.4;ell(g,24,9,40,11,cave?'#544c96':ash?'#c4bfca':'#dcb083');g.globalAlpha=1;for(let i=0;i<30;i++){const a=i/30*TAU,X=Math.cos(a)*81,Y=4+Math.sin(a)*24;line(g,cave?'#8f86cc':ash?'#a5a0ac':['#79ae62','#97bd62','#5f9f70'][i%3],2,`M${X-3} ${Y+3}q-1-6-3-9M${X+1} ${Y+3}q0-8 1-12M${X+4} ${Y+3}q1-6 4-8`)}});c.restore()};

// ---- the world's objects ----
const ROOMY={house:[106,186,116,22],fountain:[64,100,72,26],anchor:[62,116,70,24],boat:[76,104,82,18],lighthouse:[64,276,86,20],palm:[44,102,54,16],arch:[44,104,46,14],tree:[46,96,58,18],willow:[46,96,58,18],snag:[46,96,58,18],pine:[40,102,48,16],snowpine:[40,102,48,16],heart:[112,246,122,28],balloon:[70,214,74,16],stand:[84,136,90,24],mill:[90,190,96,22],vault:[60,100,72,20],dome:[62,136,78,22],gilt:[62,160,66,20],cart:[56,96,72,18],dock:[46,72,74,20],spring:[54,80,54,22],bunting:[52,84,52,10]};
for(const k in OBJ){const flat=OBJ[k];OBJ[k]=(c,o={})=>{const q=Math.floor((o.v||0)*12);Paint.put(c,'o'+k+q+(k==='snag'&&World.bright||k==='heart'&&World.heart?'b':'')+(k==='tree'?World.season||'':'')+(o.spin??'')+(o.area||'')+(o.sign||'')+(o.roof||''),ROOMY[k]||[42,96,50,18],g=>flat(g,o))}}
{const w=wallArt;wallArt=(c,v,glass,front)=>glass?w(c,v,glass,front):Paint.put(c,'wall'+v,[30,56,30,8],g=>w(g,v,glass,front));
 const s=saleArt;saleArt=c=>Paint.put(c,'sale',[38,64,38,10],s);const a=gateArt;gateArt=c=>Paint.put(c,'gate',[30,64,30,8],a);
 const h=drawHole;drawHole=c=>Paint.put(c,'hole',[4,4,54,54],h);const m=mound;mound=(c,w=20)=>Paint.put(c,'mound'+Math.round(w),[32,20,34,12],g=>m(g,Math.round(w)))}

// ---- plants: painted once per pose; the sway is added when they are stamped ----
const SWAYS=new Set(['snowdrop','kettle','comet','cloud','lantern','aurora','bell','wick','roll','anem','kelp','wind','gale','fog']), PLANTBOX=[62,122,66,22], BIGBOX=[86,150,86,30], GRANDBOX=[108,184,108,36];
{const flat=drawPlant;drawPlant=function(c,id,o={}){if(!Paint.on)return flat(c,id,o);
  const t=o.t||0,st=o.stage??2,f=st===2?o.form||0:0,mood=o.mood||(st===2?'happy':'calm'),blink=st&&t%4>3.8?1:0,sway=st&&SWAYS.has(PLANT[id].form)?Math.round(Math.sin(t*2)*4):0,gold=o.gold?1:0,fade=o.fade?1:0,hue=o.hue||'';
  c.save();const sq=Math.sin(t*3)*.022;c.scale(1-sq,1+sq);c.rotate(Math.sin(t*1.7)*.03);
  Paint.put(c,`p${id}${st}${f}${mood}${blink}${sway}${gold}${fade?'f':''}${hue}`,[PLANTBOX,BIGBOX,GRANDBOX][f],g=>flat(g,id,{stage:st,form:f,mood,gold,fade,hue,still:1,blink,sway:sway/4}));
  if(f)orbit(c,f,t);if(gold&&st)twinkle(c,t);c.restore()}}
// ---- people: eight steps to a stride ----
{const flat=drawPerson;drawPerson=function(c,o){if(!Paint.on)return flat(c,o);const q=((Math.round(o.step/TAU*8)%8)+8)%8;
  Paint.put(c,['m',o.dir,q,o.hat,o.coat,o.skin,o.hair,o.band,o.top,o.pack].join(),[34,98,34,14],g=>flat(g,{...o,step:q/8*TAU}))}}
{const flat=drawGopher;drawGopher=function(c,o){const u=Math.round(o.up*8)/8,k=Math.floor(o.t*8)%6;Paint.put(c,`g${u}${k}${o.mood}`,[44,86,44,14],g=>flat(g,{...o,up:u,t:k/8}))}}
{const flat=drawPinwheel;drawPinwheel=function(c,o){const k=o.on?Math.floor(o.t*12)%7:0;Paint.put(c,'w'+!!o.on+k,[28,62,28,10],g=>flat(g,{on:o.on,t:k*TAU/4/2.6/7}))}}
{const flat=drawScarecrow;drawScarecrow=function(c,t){const k=Math.round(Math.sin(t*1.3)*3);Paint.put(c,'s'+k,[42,86,42,12],g=>flat(g,Math.asin(k/3)/1.3))}}

// ---- the ground: painted with a margin, so the wobble has something to reach for ----
{const flat=paintGround,M=14;let v=null;paintGround=function(c,x0,y0,n,map=World){if(!Paint.on)return flat(c,x0,y0,n,map);const s=c.getTransform().a;v??=document.createElement('canvas');const side=n*T+M*2;v.width=v.height=Math.ceil(side*s);
  const g=v.getContext('2d');g.setTransform(s,0,0,s,(M-x0*T)*s,(M-y0*T)*s);flat(g,x0,y0,n,map);Paint.wash(v,s,x0*T-M,y0*T-M,1);c.drawImage(v,x0*T-M,y0*T-M,v.width/s,v.height/s)}}
