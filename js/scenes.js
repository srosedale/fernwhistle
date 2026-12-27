// Little scenes drawn by the game itself: evolving, a seedling opening, a flight. A tap skips to the end.
let Sc=null;const sc_=$('sceneC'),sg=sc_.getContext('2d');
const easeOut=u=>1-(1-u)**3, easeIO=u=>u<.5?4*u**3:1-(-2*u+2)**3/2, part=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const small=document.createElement('canvas');
function play(o){stop();sc_.width=vw*dpr;sc_.height=vh*dpr;Sc={t:0,said:'',...o};$('scT').innerHTML='';$('scT').classList.remove('on');$('scene').hidden=false;$('scSkip').textContent='Tap to skip';$('scene').focus({preventScroll:true})}
function endScene(){if(!Sc)return;const f=Sc.then;Sc=null;$('scene').hidden=true;f?.()}
$('scene').onclick=()=>{if(!Sc)return;if(Sc.t<Sc.end){Sc.t=Sc.end;Sc.skipped=1}else if(Sc.t>Sc.end+.25||Sc.skipped)endScene()};
addEventListener('keydown',e=>{if(Sc&&(e.key===' '||e.key==='Enter'||e.key==='Escape')&&!e.repeat){e.preventDefault();$('scene').onclick()}});
addEventListener('resize',()=>{if(Sc){sc_.width=vw*dpr;sc_.height=vh*dpr}});
function paintScene(dt){const s=Sc;s.t+=dt;sg.setTransform(dpr,0,0,dpr,0,0);s.draw(sg,s.t,s);if(s.t>=s.end&&!s.shown){s.shown=1;if(s.title){$('scT').innerHTML=s.title;$('scT').classList.add('on');$('scSkip').textContent='Tap to carry on'}else endScene()}}
// a plant filled with one colour, for the moment between two shapes
function shapeOf(c,id,form,hue,x,y,k,col,a){const w=small.width=Math.ceil(170*k),h=small.height=Math.ceil(190*k),g=small.getContext('2d');g.translate(w/2,h*.88);g.scale(k,k);drawPlant(g,id,{t:clock,form,hue,mood:'happy'});g.globalCompositeOperation='source-atop';g.setTransform(1,0,0,1,0,0);g.fillStyle=col;g.fillRect(0,0,w,h);c.globalAlpha=a;c.drawImage(small,x-w/2,y-h*.88);c.globalAlpha=1}
function sunrays(c,x,y,r,t,col,a,n=14){c.save();c.translate(x,y);c.rotate(t*.25);c.globalAlpha=a;for(let i=0;i<n;i++){c.rotate(TAU/n);shape(c,col,`M0 0L${-r*.09} ${-r}H${r*.09}Z`)}c.restore();c.globalAlpha=1}
const glow=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
const confetti=(c,t,L,x,y)=>{for(let i=0;i<46;i++){const a=i*2.39,v=90+(i*53%130),u=t*.9,X=x+Math.cos(a)*v*easeOut(Math.min(1,u))*2,Y=y+Math.sin(a)*v*easeOut(Math.min(1,u))*1.3+u*u*70;c.globalAlpha=Math.max(0,1-t/3.4);petals(c,X,Y,4,0,9+i%5,3.4,L[i%L.length],t*3+i)}c.globalAlpha=1};
const scSay=(s,at,f)=>{if(s.t>=at&&!s[at]){s[at]=1;if(!s.skipped)f()}};

// how much room there is between the title of a scene and the ground at y
const underTitle=y=>y-Math.max(vh*.09,safeT)-100;
function evolveScene(u,was,then){const m=one(u),id=m.id,p=m.c?tinted(id,m.c):PLANT[id],old=callIt_(m,was);let[a,b,g1,g2]=scene(PLANT[id].area)||SCENE.lanes;
  play({end:calm?1.2:4.1,then,title:`<h2>${esc(old)} evolved!</h2><p>${KIN[id][m.f]}</p>`,draw(c,t,s){const x=vw/2,y=vh*(vh<560?.82:.66),K=Math.min(vw/190,vh/230,underTitle(y)/140)*(m.f>1?.84:1),go=calm?part(t,.2,.8):part(t,.6,3.4),done=go>=1;
    scSay(s,.5,()=>{sfx.rise();buzz([20,300,20,220,20,160,30,100,30,80,40])});if(done&&!s.pop){s.pop=1;s.at=t;sfx.burst();buzz([90,40,60])}
    const dark=easeIO(part(t,0,.8))*(done?1-part(t-s.at,0,.7):1);backdrop(c,PLANT[id].area,[a,b,g1,g2],vw,vh,vh*.5);c.fillStyle=`rgba(46,30,72,${dark*.78})`;c.fillRect(0,0,vw,vh);
    const since=done?t-s.at:0;if(done)sunrays(c,x,y-50*K,Math.hypot(vw,vh),t,'#fff3b8',.5*Math.min(1,since*2));glow(c,x,y-48*K,(60+go*90)*K,'#fffbe6',done?.75:go*.85);
    // petals wind in towards it, faster and faster
    if(!done)for(let i=0;i<26;i++){const q=(t*(.35+go*.9)+i/26)%1,r=(1-q)*Math.max(vw,vh)*.55,A=i*2.4+q*5;c.globalAlpha=q*Math.min(1,go*4);petals(c,x+Math.cos(A)*r,y-48*K+Math.sin(A)*r*.7,5,0,11*(1-q*.4),4,i%3?p.a:'#fff6cf',A)}c.globalAlpha=1;
    ell(c,x,y+3,46*K,10*K,'rgba(60,40,70,.25)');const wob=done?0:Math.sin(t*(14+go*30))*go*3,hop=done?Math.abs(Math.sin(since*5))*16*K*.5*Math.max(0,1-since*.5):0;
    if(done){c.save();c.translate(x,y-hop);const z=K*(1+.25*Math.max(0,1-since*3));c.scale(z,z);drawPlant(c,id,{t:clock,form:m.f,hue:m.c,mood:'happy'});c.restore();if(since<.35)shapeOf(c,id,m.f,m.c,x,y-hop,K,'#fff',1-since/.35);confetti(c,since,[p.a,p.b,'#f6cf62','#fff'],x,y-60*K)}
    else{const flick=go>.35&&Math.sin(t*t*4.2)>0,wh=part(go,.05,.4);c.save();c.translate(x+wob,y);c.scale(K,K);if(!flick)drawPlant(c,id,{t:clock,form:was,hue:m.c,mood:'happy'});c.restore();if(wh>0||flick)shapeOf(c,id,flick?m.f:was,m.c,x+wob,y,K*(flick?.94:1),'#fffdf0',flick?1:wh)}
    if(done&&since<.3){c.fillStyle=`rgba(255,255,255,${1-since/.3})`;c.fillRect(0,0,vw,vh)}}})}
const callIt_=(m,f)=>m.n||formName(m.id,f);
// a seedling opens for the first time
function reveal(u,title,then){const m=one(u),p=m.c?tinted(m.id,m.c):PLANT[m.id],a=scene(PLANT[m.id].area)||SCENE.lanes;
  play({end:calm?.8:2.7,then,title:`<h2>${esc(title)}</h2><p>${m.c?HUES[m.c].name+', ':''}${NATURES[m.nat].name.toLowerCase()}</p>`,draw(c,t,s){const x=vw/2,y=vh*(vh<560?.82:.64),K=Math.min(vw/200,vh/240,underTitle(y)/140),o=calm?1:part(t,1.7,2);backdrop(c,PLANT[m.id].area,a,vw,vh,vh*.5);glow(c,x,y-40*K,110*K,'#fffbe6',.4+.5*part(t,.5,1.7));if(o)sunrays(c,x,y-44*K,Math.hypot(vw,vh),t,m.c?HUES[m.c].b:'#fff3b8',.45);
    scSay(s,.35,()=>{sfx.pop();buzz(15)});scSay(s,.8,()=>{sfx.pop();buzz(15)});scSay(s,1.25,()=>{sfx.pop();buzz(25)});if(o&&!s.pop){s.pop=1;s.at=t;m.c?sfx.gold():sfx.burst();buzz(m.c?[60,40,60,40,100]:[70,30,40])}
    ell(c,x,y+3,44*K,10*K,'#a97a5a');ell(c,x,y,40*K,8*K,'#c0906a');c.save();c.translate(x,y);
    if(!o){const w=[.35,.8,1.25].reduce((n,q)=>n+(t>q&&t<q+.3?Math.sin((t-q)*40)*.12*(1-(t-q)/.3):0),0),g=.5+.5*part(t,0,.9)+(t>1.25?.12:0);c.rotate(w);c.scale(K*g,K*g);line(c,'#5f9f4c',5,'M0 0Q3-14 0-26');shape(c,'#7dbb5c','M0-10Q-20-26-24-8Q-10-2 0-6Z');shape(c,'#8ecb6a','M0-10Q20-28 26-10Q12-2 0-6Z');ell(c,0,-42,15,20,p.b);shape(c,p.a,'M-15-40Q-14-64 0-66Q-6-46-2-24Q-14-26-15-40Z');shape(c,mix(p.a,.15,'#fff'),'M15-40Q14-64 0-66Q6-46 2-24Q14-26 15-40Z')}
    else{const q=t-(s.at??t),k=K*(1+.4*Math.max(0,1-q*3));c.translate(0,-Math.abs(Math.sin(q*5))*12*Math.max(0,1-q*.6));c.scale(k,k);drawPlant(c,m.id,{t:clock,form:m.f,hue:m.c,mood:'happy'})}c.restore();if(o)confetti(c,t-(s.at??t),[p.a,p.b,'#fff','#f6cf62'],x,y-50*K)}})}
// up to Cloudrest and down again
function balloonScene(z,then){const up=z==='sky';play({end:calm?.8:3.6,then,draw(c,t,s){const u=easeIO(part(t,0,3.6)),h=up?u:1-u;scSay(s,.1,()=>{puffNoise(300,1.6,.2,0,900);buzz([30,80,30])});scSay(s,1.8,()=>run_(up?[0,4,7,11,14]:[14,11,7,4,0],.16,.8,.07,'sine'));
    const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,mix('#8fd0ea',h,'#5f7fd0'));g.addColorStop(1,mix('#e4f4ee',h,'#ffd9c8'));c.fillStyle=g;c.fillRect(0,0,vw,vh);
    // the town shrinks away below
    c.save();c.translate(0,h*vh*1.4);shape(c,'#a9cf7c',`M0 ${vh*.74}Q${vw*.3} ${vh*.6} ${vw*.6} ${vh*.72}T${vw} ${vh*.68}V${vh*1.2}H0Z`);shape(c,'#8fbf68',`M0 ${vh*.86}Q${vw*.4} ${vh*.74} ${vw} ${vh*.86}V${vh*1.2}H0Z`);for(let i=0;i<5;i++){const X=vw*(.12+i*.19),Y=vh*(.82+(i%2)*.05);rr(c,X-15,Y-22,30,22,2,'#fff6e6');shape(c,['#d9583b','#e08a1e','#7a4e9e','#3d7ea6','#c9574f'][i],`M${X-20} ${Y-20}L${X} ${Y-42}L${X+20} ${Y-20}Z`)}c.restore();
    const cl=(x,y,k,a)=>{c.globalAlpha=a;for(const[X,Y,r]of[[-50,0,30],[-14,-16,42],[34,-6,34],[66,4,22]])ell(c,x+X*k,y+Y*k,r*k,r*k*.8,'#fffdf6');c.globalAlpha=1};
    for(let i=0;i<9;i++){const d=.5+i%3*.45,Y=((i*.37+h*d*2.4)%1.5-.25)*vh;if(i%2)cl(vw*((i*.29)%1),Y,d*1.1,.75)}
    c.save();c.translate(vw/2+Math.sin(t*1.3)*14,vh*(.72-.06*Math.sin(t*1.1)));c.rotate(Math.sin(t*1.3)*.05);const k=Math.min(2,vh/330);c.scale(k,k);OBJ.balloon(c,{v:.3});c.restore();
    for(let i=0;i<9;i++){const d=.6+i%3*.5,Y=((i*.61+h*d*3.4)%1.6-.3)*vh;if(!(i%2))cl(vw*((i*.43+.1)%1),Y,d*1.5,.9)}
    const f=Math.max(1-part(t,0,.35),part(t,3.2,3.6));if(f>0){c.fillStyle=`rgba(255,253,246,${f})`;c.fillRect(0,0,vw,vh)}}})}
