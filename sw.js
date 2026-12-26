// Made by tools/stamp.mjs. Do not edit by hand.
const VERSION='96c66895f60d', CACHE='fernwhistle-'+VERSION;
const FILES=["index.html","manifest.webmanifest","css/style.css","fonts/gaegu.woff2","fonts/grandstander.woff2","fonts/nunito.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","js/app.js","js/art-more.js","js/art.js","js/battle.js","js/coast.js","js/cozy.js","js/data.js","js/game.js","js/land.js","js/paint.js","js/saves.js","js/world.js"];
const url=f=>new URL(f,registration.scope).href;
// The version in the address keeps a cache on the way from handing back an older file.
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.all(FILES.map(async f=>{const r=await fetch(url(f)+'?v='+VERSION,{cache:'reload'});if(!r.ok)throw new Error(f+' '+r.status);await c.put(url(f),r)}));await skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('fernwhistle-')&&k!==CACHE)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(registration.scope))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(q.mode==='navigate'?url('index.html'):q,{ignoreSearch:true})||fetch(q)})())});
