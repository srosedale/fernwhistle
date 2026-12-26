// The installed game: works offline, and fetches new versions by itself.
if(Saves.web&&'serviceWorker'in navigator){(async()=>{
  const sw=navigator.serviceWorker, had=!!sw.controller, $=i=>document.getElementById(i);let waiting=false;
  const onTitle=()=>!$('title').hidden&&$('sheet').hidden;
  $('bUpdate').onclick=()=>{game.save();location.reload()};
  sw.addEventListener('controllerchange',()=>{if(!had||waiting)return;waiting=true;if(onTitle())location.reload();else $('bUpdate').hidden=false});
  try{const reg=await sw.register('sw.js',{updateViaCache:'none'});let last=Date.now();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>60000){last=Date.now();reg.update().catch(()=>{})}})}catch{}
})()}
