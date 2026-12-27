// Shared by the tests: a small web server for the game, a browser, and helpers.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/json'};
exports.start=async()=>{const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)});
  await new Promise(ok=>server.listen(0,ok));const url=`http://localhost:${server.address().port}/`,browser=await chromium.launch();
  // open the game with a save already on the device; every page error counts as a failure
  const open=async({save,size=[384,750],begin=true}={})=>{const c=await browser.newContext({viewport:{width:size[0],height:size[1]},hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(e.stack||e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))p.errors.push(m.text())});
    if(save)await p.addInitScript(s=>{if(!localStorage.getItem('fernwhistle-players')){localStorage.setItem('fernwhistle-players',JSON.stringify({now:'',list:[{id:'',name:'Test'}]}));localStorage.setItem('fernwhistle-save',s)}},JSON.stringify(save));
    await p.goto(url);await p.waitForFunction(()=>window.game,null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(300);
    if(begin&&!p.errors.length){await p.click('#bPlay');if(!save){await p.fill('#svName','Test');await p.click('#svForm button')}await p.waitForTimeout(400)}return p};
  return{open,url,stop:async()=>{await browser.close();server.close()}}};
exports.load=n=>{const s=JSON.parse(fs.readFileSync(path.join(__dirname,'saves',n+'.json')));s.t=Date.now();return s};
exports.saves=fs.readdirSync(path.join(__dirname,'saves')).map(f=>f.replace('.json',''));
