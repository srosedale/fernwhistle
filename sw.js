// Made by tools/stamp.mjs. Do not edit by hand.
const VERSION='fe126ff6843b', CACHE='fernwhistle-'+VERSION;
const FILES=["index.html","manifest.webmanifest","css/style.css","fonts/gaegu.woff2","fonts/nunito.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","js/app.js","js/art-more.js","js/art-new.js","js/art.js","js/battle.js","js/coast.js","js/core.js","js/cozy.js","js/data.js","js/fight.js","js/friends.js","js/garden.js","js/land.js","js/life.js","js/meet.js","js/ones.js","js/paint.js","js/pale.js","js/play.js","js/saves.js","js/scenes.js","js/screens.js","js/sky.js","js/sound.js","js/story.js","js/team.js","js/town.js","js/world.js","js/version.js"];
const url=f=>new URL(f,registration.scope).href;
// The version in the address keeps a cache on the way from handing back an older file.
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);
  await Promise.all(FILES.map(async f=>{const r=await fetch(url(f)+'?v='+VERSION,{cache:'reload'});if(!r.ok)throw new Error(f+' '+r.status);await c.put(url(f),r)}));await skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('fernwhistle-')&&k!==CACHE)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(registration.scope))return;
  if(q.mode==='navigate'&&/\/(privacy|support)\.html$/.test(new URL(q.url).pathname))return;   // plain pages, not part of the game
  e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(q.mode==='navigate'?url('index.html'):q,{ignoreSearch:true})||fetch(q)})())});
