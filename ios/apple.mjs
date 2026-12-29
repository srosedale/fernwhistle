// Talks to App Store Connect. Needs ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 in the environment.
// `node apple.mjs prepare` registers the app's identifier if it is new, checks that the app exists in
// App Store Connect, and writes ExportOptions.plist for the upload.
import{createPrivateKey,sign}from'node:crypto';import{writeFileSync,appendFileSync}from'node:fs';
const{ASC_KEY_ID:kid,ASC_ISSUER_ID:iss,ASC_KEY_P8:p8,GITHUB_OUTPUT:out}=process.env,ID='com.fernwhistle.game';
const stop=m=>{console.log('::error::'+m);process.exit(1)};
if(!kid||!iss||!p8)stop('Add the three repository secrets first: ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8.');
const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),now=Math.floor(Date.now()/1000);
let key;try{key=createPrivateKey(p8.trim()+'\n')}catch{stop('ASC_KEY_P8 is not a whole key. Paste the full text of the .p8 file, with its BEGIN and END lines.')}
const head=b({alg:'ES256',kid:kid.trim(),typ:'JWT'})+'.'+b({iss:iss.trim(),iat:now,exp:now+900,aud:'appstoreconnect-v1'}),jwt=head+'.'+sign('sha256',Buffer.from(head),{key,dsaEncoding:'ieee-p1363'}).toString('base64url');
async function api(path,method='GET',body){const r=await fetch('https://api.appstoreconnect.apple.com/v1/'+path,{method,headers:{authorization:'Bearer '+jwt,'content-type':'application/json'},body:body&&JSON.stringify(body)}),j=await r.json().catch(()=>({}));
  if(!r.ok)stop(`Apple answered ${r.status} to ${method} ${path}: ${(j.errors||[]).map(e=>e.title+'. '+e.detail).join(' ')}`);return j.data}
let id=(await api(`bundleIds?filter[identifier]=${ID}&limit=200`)).find(x=>x.attributes.identifier===ID);
if(!id){id=await api('bundleIds','POST',{data:{type:'bundleIds',attributes:{identifier:ID,name:'Fernwhistle',platform:'IOS'}}});console.log('Registered',ID)}
const app=(await api(`apps?filter[bundleId]=${ID}`)).find(x=>x.attributes.bundleId===ID),team=id.attributes.seedId;
if(!team)stop('Apple did not say which team the identifier belongs to.');
if(out)appendFileSync(out,`app=${app?'yes':'no'}\n`);
if(!app)stop('Everything else is ready. Create the app in App Store Connect (Apps, +, New App) and pick the bundle ID '+ID+', then run this again.');
console.log('Found the app in App Store Connect:',app.attributes.name);
writeFileSync('ExportOptions.plist',`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>method</key><string>app-store-connect</string><key>destination</key><string>upload</string><key>signingStyle</key><string>automatic</string><key>teamID</key><string>${team}</string><key>manageAppVersionAndBuildNumber</key><false/></dict></plist>
`);
