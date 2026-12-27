// The state of the game, saving, sound and the camera. The game is split over core, garden, town, screens,
// meet, team, fight, story and play: plain scripts that share one scope and load in that order.
const $=i=>document.getElementById(i), cv=$('world'), cx=cv.getContext('2d');
const KEY=Saves.key('fernwhistle-save'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fresh=gen=>({v:1,gen:gen||0,seen:{},bloom:{},bag:{},parts:{},petals:0,tools:{},gates:{},got:{},plots:Array(8).fill(null),hole:Array(16).fill(0),wire:Array(16).fill(0),pin:[-1,-1,-1,-1],goph:0,help:0,rest:false,track:null,cut:{},orders:[],done:0,own:{},wear:{hat:'straw',coat:'teal'},stock:{},deco:[],pal:null,tod:40,rain:{on:false,left:170},far:false,ended2:false,mode:'keen',sneaks:0,fade:0,clues:[0,0,0],vesper:0,ended3:false,told:{},noArrow:false,wireV:1,pw:{},team:[],wins:{},fights:0,coached:false,q:{},land:{},hands:{},gold:{},gcut:{},goods:{},pots:Array(CRAFT.pots).fill(null),made:0,special:null,specAt:0,mine:{},hues:{},nextU:0,proj:{},hearts:{},gifts:{},tales:{},friend:null,items:{},fish:{},pollen:{},daily:true,lastDay:0,shows:{},rosettes:0,codes:{},buzz:true,cards:[],merch:null,req:null,reqDone:0,ended4:false,alba:0,skyT:0,x:14,y:19.4,t:Date.now(),mute:false,ended:false,planted:false});
const esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');

// ---------- saving: this device first, then the player's account when the page offers it ----------
const hs=Object.fromEntries(HANDS.map(h=>[h.id,{x:h.x,y:h.y,dir:0,step:0,t:0,job:null,path:[]}]));
let awayNote=0, awayWho=[], S=fresh(), playing=false, cloud=null, cloudOk=false, dirty=false;
const good=s=>s&&s.v===1&&Array.isArray(s.plots)&&s.plots.length>=BEDS.start&&s.plots.length<=BEDS.max&&typeof s.seen==='object';
const weight=s=>s.gen*1e6+found(s)*1000+blooms(s)*300+Object.keys(s.tools).length*200+Object.keys(s.got).length*50+Object.keys(s.q).length*50+(s.plots.length-BEDS.start)*50+(s.help||0)*50+(s.done||0)*20+Object.keys(s.own||{}).length*20+(s.deco||[]).length*5+Object.values(s.pw||{}).reduce((n,p)=>n+lvOf(p.xp)*2+p.f*25,0)+Object.keys(s.wins||{}).length*60+Object.keys(s.land||{}).length*150+Object.keys(s.hands||{}).length*50+((s.pots||[]).length-CRAFT.pots)*40*(s.pots?1:0)+(s.made||0)*5+(s.clues||[]).reduce((a,b)=>a+b,0)*50+(s.vesper||0)*100+(s.ended3?300:0)+Object.keys(s.gold||{}).length*40+Object.values(s.mine||{}).reduce((n,m)=>n+10+(m.b||0)*.2+lvOf(m.xp),0)+Object.keys(s.proj||{}).length*150+Object.keys(s.fish||{}).length*10+(s.ended4?300:0);
// a game from before version 2 is copied aside, untouched, before it is turned into the new kind
const keepOld=raw=>{const k=KEY+'-before2';try{if(!localStorage.getItem(k))localStorage.setItem(k,raw)}catch{}};
const load=()=>{try{const raw=localStorage.getItem(KEY),s=JSON.parse(raw);if(!good(s))return null;if(!s.mine)keepOld(raw);return s}catch{return null}};
function save(){if(Saves.locked||visiting)return;S.t=Date.now();dirty=true;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const keen=()=>S.mode!=='easy';
let visiting=null;   // your own game, kept safe while you walk round a friend's garden (friends.js)
function adopt(s){awayNote=0;cameFrom=null;s=JSON.parse(JSON.stringify(s));settleIn(s);S={...fresh(),...s};if(!s.wireV)S.wire=S.wire.map(w=>w?KEEN.wireLasts:0);layBeds(S.plots.length);layLand(S.land);shutGates();for(const g of GATES)if(S.gates[g.id])openGate(g);setLook();
  const away=Math.min(Math.max(0,(Date.now()-S.t)/1000),86400*3);for(const h of HANDS)Object.assign(hs[h.id],{x:h.x,y:h.y,job:null,path:[]});layProj();growAll(away);awayWork(away);if(away>4*3600)S.lateMorning=1;P.x=S.x;P.y=S.y;if(hit(P.x,P.y)){P.x=14;P.y=19.4}snapCam();
  $('bPlay').textContent=found(S)||S.x!==14?'Continue':'Start exploring';hud()}
async function connect(){try{
  const c=window.claude;if(!c?.use)return;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;Cozy.connect(db,id);cloud=db.doc('data/users/'+id+'/save');
  const snap=await cloud.get();if(snap.metadata?.fromCache&&!snap.exists)return;
  if(snap.exists){const s=snap.data();if(good(s)&&(weight(s)>weight(S)||(!playing&&weight(s)===weight(S)&&s.t>S.t)))adopt(s)}
  cloudOk=true;dirty=true}catch{}}
let pushing=false;
setInterval(async()=>{if(!cloudOk||!dirty||pushing||visiting)return;pushing=true;dirty=false;try{await cloud.set(JSON.parse(JSON.stringify(S)))}catch{dirty=true}pushing=false},8000);

// ---------- camera and painting ----------
let vw=0,vh=0,safeT=0,dpr=1,Z=1,cam={x:0,y:0};const chunks=new Map(), CH=8;
function size(){vw=innerWidth;vh=innerHeight;safeT=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;dpr=Math.min(devicePixelRatio||1,2);Z=Math.max(vw/(T*19),vh/(T*19),Math.min(vw,vh)/(T*8.6));cv.width=vw*dpr;cv.height=vh*dpr;chunks.clear();snapCam()}
function camTarget(){const w=vw/Z/T,h=vh/Z/T;return{x:Math.max(0,Math.min(W-w,P.x-w/2)),y:zoneOf(P.x,P.y)==='sky'?Math.max(H1,Math.min(H-h,P.y-.6-h/2)):Math.max(0,Math.min(H1-h,P.y-.6-h/2))}}
const P={x:14,y:19.4,dir:0,step:0,vx:0,vy:0};
function snapCam(){cam=camTarget()}
function chunk(i,j){const k=i+','+j;let c=chunks.get(k);if(c){chunks.delete(k);chunks.set(k,c);return c}
  c=document.createElement('canvas');const s=Z*dpr;c.width=c.height=Math.ceil(CH*T*s);const g=c.getContext('2d');g.setTransform(c.width/(CH*T),0,0,c.height/(CH*T),-i*CH*T*c.width/(CH*T),-j*CH*T*c.height/(CH*T));paintGround(g,i*CH,j*CH,CH);
  chunks.set(k,c);if(chunks.size>24){const f=chunks.keys().next().value;chunks.get(f).width=0;chunks.delete(f)}return c}
// objects are drawn once into small pictures, then stamped
const sprites=new Map(); let sprZ=0;
const BOX={house:[104,176,114,20],fountain:[60,86,66,20],anchor:[60,112,66,20],boat:[74,100,78,16],lighthouse:[60,268,80,16],heart:[108,240,118,26],balloon:[66,208,70,14],stand:[80,130,86,20],mill:[86,184,92,18],vault:[56,96,68,18],dome:[58,130,74,18],gilt:[58,154,62,18],cart:[52,92,68,16],dock:[42,68,70,18],spring:[50,76,50,20],bunting:[48,80,48,8],palm:[40,96,48,14],arch:[40,100,42,12]};
function stamp(kind,o,sx=0){const z=Z*dpr;if(sprZ!==z){sprites.clear();sprZ=z}
  const q=Math.floor((o.v||0)*12),key=kind+(o.sign||o.area||'')+(o.roof||'')+q+(o.spin??'');let s=sprites.get(key);const [l,u,r,d]=BOX[kind]||[36,90,44,14];
  if(!s){s=document.createElement('canvas');s.width=Math.ceil((l+r)*z);s.height=Math.ceil((u+d)*z);const g=s.getContext('2d');g.setTransform(z,0,0,z,l*z,u*z);OBJ[kind](g,{...o,v:(q+.5)/12});sprites.set(key,s)}
  if(sx){cx.save();cx.transform(1,0,sx,1,0,0)}cx.drawImage(s,-l,-u,s.width/z,s.height/z);if(sx)cx.restore()}

// Greywater Isle is grey until the end of chapter 3, so everything painted has to be painted again,
// and the florist's window boxes are grey until all three plants have their colour back.
function setLook(){World.bright=S.ended3;World.heart=S.ended4;World.season=season().id;World.sad=S.ended2&&!S.clues.every(Boolean);chunks.clear();sprites.clear();Paint.clear()}

// grass on the island, and round a plant that has lost its colour, is grey
const lawn=a=>a==='pale'&&World.bright?'bright':a, greyed=o=>o.area==='pale'||(S.ended2&&!S.ended3&&FADED.some((q,i)=>!S.clues[i]&&Math.hypot(q.x-o.x,q.y-o.y)<4.5));
