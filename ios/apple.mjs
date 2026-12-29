// Talks to App Store Connect. Needs ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 in the environment.
// `node apple.mjs prepare` registers the app's identifier if it is new, checks that the app exists in
// App Store Connect, and writes ExportOptions.plist for the upload.
// `node apple.mjs listing` puts the words of store/listing.md and store/pictures on the draft store page. It never submits it.
import{createHash,createPrivateKey,sign}from'node:crypto';import{writeFileSync,appendFileSync,readFileSync,readdirSync}from'node:fs';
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
if(process.argv[2]==='listing'){if(!app)stop('There is no app page yet.');await listing();process.exit()}
if(!team)stop('Apple did not say which team the identifier belongs to.');
if(out)appendFileSync(out,`app=${app?'yes':'no'}\n`);
if(!app)stop('Everything else is ready. Create the app in App Store Connect (Apps, +, New App) and pick the bundle ID '+ID+', then run this again.');
console.log('Found the app in App Store Connect:',app.attributes.name);
writeFileSync('ExportOptions.plist',`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>method</key><string>app-store-connect</string><key>destination</key><string>upload</string><key>signingStyle</key><string>automatic</string><key>teamID</key><string>${team}</string><key>manageAppVersionAndBuildNumber</key><false/></dict></plist>
`);

async function listing(){
  const text=readFileSync('store/listing.md','utf8'),line=k=>text.match(new RegExp('^\\*\\*'+k+'[^*]*\\*\\*[ \\n]*(.+)','m'))[1].trim(),part=(a,b)=>text.split('**'+a+':**')[1].split('**'+b)[0].trim(),
    patch=(type,id,attributes,relationships)=>api(type+'/'+id,'PATCH',{data:{type,id,attributes,relationships}}),cat=id=>({data:{type:'appCategories',id}});
  const open=v=>['PREPARE_FOR_SUBMISSION','DEVELOPER_REJECTED','REJECTED','METADATA_REJECTED','INVALID_BINARY'].includes(v.attributes.appVersionState||v.attributes.appStoreState||v.attributes.state);
  const v=(await api(`apps/${app.id}/appStoreVersions?filter[platform]=IOS`)).find(open),info=(await api(`apps/${app.id}/appInfos`)).find(open);if(!v||!info)stop('There is no draft version to fill in.');
  const number=/MARKETING_VERSION: "(.+?)"/.exec(readFileSync('project.yml','utf8'))[1];if(v.attributes.versionString!==number)await patch('appStoreVersions',v.id,{versionString:number});
  await patch('appInfos',info.id,undefined,{primaryCategory:cat('GAMES'),primarySubcategoryOne:cat('GAMES_ROLE_PLAYING'),primarySubcategoryTwo:cat('GAMES_SIMULATION')});
  const en=L=>L.find(l=>l.attributes.locale==='en-US')||stop('The page has no English (U.S.) text to fill in.');
  await patch('appInfoLocalizations',en(await api(`appInfos/${info.id}/appInfoLocalizations`)).id,{subtitle:line('Subtitle'),privacyPolicyUrl:line('Privacy policy')});
  const loc=en(await api(`appStoreVersions/${v.id}/appStoreVersionLocalizations`));
  if(loc.attributes.description&&loc.attributes.description!==part('Description','Notes'))console.log('Someone wrote a description by hand, so the words were left alone.');
  else await patch('appStoreVersionLocalizations',loc.id,{description:part('Description','Notes'),keywords:line('Keywords'),promotionalText:line('Promotional'),supportUrl:line('Support')}).then(()=>console.log('Words are in.'));
  // pictures: only fill an empty set, so anything arranged by hand stays
  const type='APP_IPHONE_67',sets=await api(`appStoreVersionLocalizations/${loc.id}/appScreenshotSets`);let set=sets.find(q=>q.attributes.screenshotDisplayType===type);
  if(!set)set=await api('appScreenshotSets','POST',{data:{type:'appScreenshotSets',attributes:{screenshotDisplayType:type},relationships:{appStoreVersionLocalization:{data:{type:'appStoreVersionLocalizations',id:loc.id}}}}});
  if((await api(`appScreenshotSets/${set.id}/appScreenshots`)).length)return console.log('The page already has pictures, so they were left alone.');
  for(const f of readdirSync('store/pictures').sort()){const d=readFileSync('store/pictures/'+f),shot=await api('appScreenshots','POST',{data:{type:'appScreenshots',attributes:{fileName:f,fileSize:d.length},relationships:{appScreenshotSet:{data:{type:'appScreenshotSets',id:set.id}}}}});
    for(const o of shot.attributes.uploadOperations){const r=await fetch(o.url,{method:o.method,headers:Object.fromEntries(o.requestHeaders.map(h=>[h.name,h.value])),body:d.subarray(o.offset,o.offset+o.length)});if(!r.ok)stop(`Uploading ${f} failed: ${r.status}`)}
    await patch('appScreenshots',shot.id,{uploaded:true,sourceFileChecksum:createHash('md5').update(d).digest('hex')});console.log('Sent',f)}}
