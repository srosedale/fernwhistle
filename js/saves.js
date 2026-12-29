// Who is playing on this device, and moving a save from one device to another.
// Each player has a town save and a quiet garden save. The first player uses the plain key names,
// so games saved before there were players still load. Inside Claude the account already separates
// people, so only the "copy my save" half is shown there.
if(navigator.standalone)document.documentElement.classList.add('ios-app');   // see the top of style.css
const Saves=(()=>{
const web=!window.claude, LIST='fernwhistle-players', TOWN='fernwhistle-save', GARDEN='fernwhistle-garden';
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let who=get(LIST);if(!who||!Array.isArray(who.list))who={now:'',list:[]};
const me=()=>who.list.find(p=>p.id===who.now), of=(base,id)=>id?base+':'+id:base, key=base=>of(base,mine);
const mine=web?who.now:'';                      // fixed until the page reloads, so a late save can't land in someone else's game
let locked=false, hooks=null;

// ---------- a save as text ----------
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const run=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
async function write(o){const u=new TextEncoder().encode(JSON.stringify(o));try{return'FERN1.'+b64(await run(u,new CompressionStream('deflate-raw')))}catch{return'FERN0.'+b64(u)}}
async function open(text){const m=/FERN([01])\.([A-Za-z0-9+/=]+)/.exec(text.replace(/\s+/g,''));if(!m)return null;
  try{let u=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));if(m[1]==='1')u=await run(u,new DecompressionStream('deflate-raw'));return JSON.parse(new TextDecoder().decode(u))}catch{return null}}
async function read(text){try{const o=await open(text);
    const town=hooks.goodTown(o.town)?o.town:null,garden=hooks.goodGarden(o.garden)?o.garden:null;return town||garden?{town,garden}:null}catch{return null}}

// ---------- screens ----------
const reload=()=>{locked=true;location.reload()};
function name(then){hooks.sheet('What is your name?',`<form id="svForm" class="svform"><input id="svName" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="go" aria-label="Your name" placeholder="Your name"><button class="go">Play</button></form><button id="svHave" class="plain">I already have a save</button>`,()=>{
  $('svForm').onsubmit=e=>{e.preventDefault();const n=$('svName').value.trim();if(!n)return $('svName').focus();add(n,mine);hooks.shut();label();then()};
  $('svHave').onclick=()=>move()})}
function add(n,id){who.list.push({id,name:n});who.now=id;put(LIST,who)}
function players(){const rows=who.list.map(p=>`<div class="row svrow"><button class="${p.id===who.now?'go':'plain'}" data-go="${esc(p.id)}">${esc(p.name)}</button>${p.id===who.now?'':`<button class="plain svdel" data-del="${esc(p.id)}">Remove</button>`}</div>`).join('');
  hooks.sheet('Who is playing?',`${rows}<form id="svForm" class="svform"><input id="svName" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="go" aria-label="New player's name" placeholder="New player"><button class="go">Add</button></form><button id="svMove" class="plain">Back up or move a save</button>`,()=>{
    document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go===who.now)return hooks.shut();hooks.save();who.now=b.dataset.go;put(LIST,who);reload()});
    document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to erase';return}const id=b.dataset.del;who.list=who.list.filter(p=>p.id!==id);put(LIST,who);for(const k of[of(TOWN,id),of(TOWN,id)+'-before2',of(GARDEN,id)])try{localStorage.removeItem(k)}catch{}players()});
    $('svForm').onsubmit=e=>{e.preventDefault();const n=$('svName').value.trim();if(!n)return $('svName').focus();hooks.save();add(n,who.list.length?Date.now().toString(36):mine);reload()};
    $('svMove').onclick=()=>move()})}
async function move(){hooks.save();const garden=hooks.garden(),code=await write({town:hooks.town(),garden});
  hooks.sheet(web?'Back up or move':'Copy my save',`<div class="tool"><h3>Take this save with you</h3><p>${web?'Copy it and keep it somewhere safe, such as Notes, or paste it into the game on another device.':'Copy this, then paste it into the installed game under “Back up or move”.'}${garden?'':' Your quiet garden is not in it yet. Visit the garden once, then come back.'}</p><textarea id="svOut" readonly rows="3" aria-label="Your save">${code}</textarea><button id="svCopy" class="go">Copy my save</button></div>${web?`<div class="tool"><h3>Bring a save here</h3><textarea id="svIn" rows="3" aria-label="Paste a save" placeholder="Paste a save"></textarea><p id="svSay" role="status" hidden></p><button id="svLoad" class="plain">Use this save</button></div>`:''}`,()=>{
    $('svCopy').onclick=async()=>{const t=$('svOut');let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch{t.focus();t.setSelectionRange(0,code.length);try{ok=document.execCommand('copy')}catch{}}$('svCopy').textContent=ok?'Copied':'Hold the text above to copy it'};
    if(!web)return;const say=s=>{$('svSay').textContent=s;$('svSay').hidden=false};$('svIn').oninput=()=>{delete $('svLoad').dataset.sure;$('svLoad').textContent='Use this save'};
    $('svLoad').onclick=async()=>{const s=await read($('svIn').value);if(!s)return say('That does not look like a whole save. Copy it again and paste all of it.');
      if(hooks.begun()&&!$('svLoad').dataset.sure){$('svLoad').dataset.sure=1;$('svLoad').textContent=`Tap again to replace ${me()?.name||'this player'}'s game`;return}
      locked=true;const ok=(!s.town||put(key(TOWN),s.town))&(!s.garden||put(key(GARDEN),s.garden));if(!ok){locked=false;return say('This device would not store the save.')}reload()}})}

// ---------- the title screen ----------
function label(){const b=$('bWho');if(!web||!me())return;b.hidden=false;b.textContent='Playing as '+me().name+' · Change'}
function ready(h){hooks=h;label();$('bWho').onclick=players;if(!web)return;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('install').hidden=!ios||!!window.fernApp||navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;navigator.storage?.persist?.().catch(()=>{})}
const ask=then=>web&&!me()?name(then):then();
return{web,key,ready,ask,players,move,read,write,open,name:()=>me()?.name||'',get locked(){return locked}}
})();
