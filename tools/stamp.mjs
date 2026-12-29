// Run before every publish: node tools/stamp.mjs
// Lists the game's files in sw.js with a version made from their contents. Phones fetch a new
// version when sw.js changes, so a publish without this step never reaches them.
import{readdirSync,readFileSync,writeFileSync}from'node:fs';import{createHash}from'node:crypto';import{fileURLToPath}from'node:url';
const NAME='2.0';   // the number players see in Settings, before a few letters of the contents
const root=fileURLToPath(new URL('..',import.meta.url)),files=['index.html','manifest.webmanifest'];
for(const d of['css','fonts','icons','js'])for(const f of readdirSync(root+d).sort())if(!f.startsWith('.')&&f!=='version.js')files.push(d+'/'+f);
files.push('js/version.js');writeFileSync(root+'js/version.js','');
const h=createHash('sha256');for(const f of files)h.update(f).update(readFileSync(root+f));const v=h.digest('hex').slice(0,12);
writeFileSync(root+'js/version.js',`// Made by tools/stamp.mjs.\nconst VERSION_='${NAME} (${v.slice(0,4)})';\n`);
writeFileSync(root+'sw.js',`// Made by tools/stamp.mjs. Do not edit by hand.
const VERSION='${v}', CACHE='fernwhistle-'+VERSION;
const FILES=${JSON.stringify(files)};
const url=f=>new URL(f,registration.scope).href;
// The version in the address keeps a cache on the way from handing back an older file.
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.all(FILES.map(async f=>{const r=await fetch(url(f)+'?v='+VERSION,{cache:'reload'});if(!r.ok)throw new Error(f+' '+r.status);await c.put(url(f),r)}));await skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('fernwhistle-')&&k!==CACHE)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(registration.scope))return;
  if(q.mode==='navigate'&&/\\/(privacy|support)\\.html$/.test(new URL(q.url).pathname))return;   // plain pages, not part of the game
  e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(q.mode==='navigate'?url('index.html'):q,{ignoreSearch:true})||fetch(q)})())});
`);console.log('version',v,files.length,'files');
