// Copies the game into ios/web, which goes inside the app. The list of files is the one tools/stamp.mjs wrote into sw.js.
import{cpSync,readFileSync,rmSync}from'node:fs';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),out=root+'ios/web/';
const files=JSON.parse(/const FILES=(\[.*?\]);/.exec(readFileSync(root+'sw.js','utf8'))[1]);
rmSync(out,{recursive:true,force:true});for(const f of files)cpSync(root+f,out+f);console.log(files.length,'files copied to ios/web');
