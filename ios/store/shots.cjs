// Takes the App Store pictures (1320 by 2868): node ios/store/shots.cjs <folder>
const {chromium}=require('playwright'),fs=require('fs'),L=require('../../tests/lib.cjs'),out=process.argv[2]||'ios/store/pictures';
(async()=>{fs.mkdirSync(out,{recursive:true});const t=await L.start(),br=await chromium.launch(),c=await br.newContext({viewport:{width:440,height:956},deviceScaleFactor:3,hasTouch:true,isMobile:true,serviceWorkers:'block'}),s=L.load('2026-12-26-late');
  await c.addInitScript(s=>{window.fernApp=true;localStorage.setItem('fernwhistle-players',JSON.stringify({now:'',list:[{id:'',name:'Fern'}]}));localStorage.setItem('fernwhistle-save',s)},JSON.stringify(s));
  let bad=0;const go=async(n,f,w)=>{const p=await c.newPage();p.on('pageerror',e=>{bad=1;console.log(n,e.message)});await p.goto(t.url);await p.waitForFunction(()=>window.game);await p.waitForTimeout(600);
    if(n.includes('quiet'))await p.click('#bCozy');else{await p.click('#bPlay');await p.waitForTimeout(500);await p.evaluate(()=>shut())}
    if(f)await p.evaluate(f);await p.waitForTimeout(w);await p.screenshot({path:`${out}/${n}.png`});await p.close()};
  await Promise.all([
    go('1-town',()=>{game.P.x=14;game.P.y=21},4500),
    go('2-meet',()=>game.meetNow(PLANTS[9].id),2500),
    go('3-battle',()=>{game.wildFight({id:PLANTS[9].id,area:'isle',g:{}});setTimeout(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Start the battle').click(),500)},7000),
    go('4-team',()=>openTeam(),1500),
    go('5-guide',()=>document.getElementById('bGuide').click(),1500),
    go('6-quiet-garden',null,2500)]);
  await br.close();await t.stop();process.exit(bad)})();
