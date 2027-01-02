/* Runs every check:   node tests/run.js
   Only some of them:  node tests/run.js aes toolkit/
   It starts its own server. Up to four browsers work at the same time; checks of speed run alone.
   A check that fails is run once more, alone, and both results are shown. */
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const missing=['playwright-core','axe-core'].filter(m=>{try{require.resolve(m);}catch{return true;}});
if(missing.length){console.log('First install the two test packages:  npm install --prefix tests');process.exit(1);}
/* [file and its arguments, browsers it opens at once]. 9 means alone */
const L=[
  ...['toolkit/safety desktop','toolkit/safety phone','toolkit/safety links','toolkit/ciphers-passwords','home/dial','home/focus','home/sound','home/stills-page','home/tap','switch files','home/letters','home/drawn','home/narrow'].map(f=>[f,1]),
  ...['320 640','360 717','768 1024','1440 900'].flatMap(s=>[['toolkit-next/aes '+s,1],['toolkit-next/aes '+s+' calm',1]]),['toolkit-next/aes 1100 650',1],
  ...['keyboard','old_result','working','old','address','home','clipboard','zoom','quiet'].map(p=>['toolkit-next/keys '+p,1]),['toolkit-next/axe',1],
  ...['source known','stale','old_hashing','old_encoder','old_ciphers','old_passwords','change','swap','hover','zoom','keys 1440 900','keys 360 717'].map(p=>['toolkit-next/tools '+p,1]),
  ...['320 640','360 717','768 1024','1024 768','1440 900'].map(s=>['toolkit-next/tools look '+s,1]),...['320 640','360 717','768 1024','1440 900'].map(s=>['toolkit-next/tools look '+s+' calm',1]),
  ...['old','refused','change','making','asking','plate','secret','keyboard'].map(p=>['toolkit-next/rsa '+p,1]),
  ...['sent','answers','late','page','keyboard'].map(p=>['toolkit-next/breach '+p,1]),...['320 640','360 717','768 1024','1024 768','1440 900'].flatMap(s=>[['toolkit-next/breach look '+s,1],['toolkit-next/breach look '+s+' calm',1]]),
  ...['hashing','encoder','ciphers','passwords','rsa','breach'].map(t=>['toolkit-next/axe '+t,1]),
  ...['edges','message','still','links','keys','scroll'].map(p=>['home/below '+p,1]),
  ...['results','layout','phone','hand','split','quiet'].map(p=>['home/rows '+p,1]),
  ...['320 640','360 717','768 1024','1440 900'].flatMap(s=>[['home/words '+s+' live',1],['home/words '+s+' still',1]]),
  ...['1024 768','1100 650','1366 768'].map(s=>['home/words '+s+' live',1]),
  ...['360 717 shown','360 717 hidden','412 915 shown'].map(s=>['home/phone-room '+s,1]),
  ...['addresses','links','back'].flatMap(k=>['360 717','1440 900'].map(s=>[`switch ${k} ${s}`,1])),
  ...['firefox','webkit'].flatMap(e=>['360 717','1440 900'].flatMap(s=>[...['tools','breach','still'].map(k=>[`browsers ${k} ${s} ${e}`,1]),[`browsers moving ${s} ${e}`,2],...['addresses','back'].map(k=>[`switch ${k} ${s} ${e}`,1])])),
  ['home/headings 1100 650',1],['home/headings 1024 600',1],
  ['home/phone-more',1],['home/skip',2],['home/links',3],['home/accessibility',3],
  ...['aes','rsa','encoder','passwords','mouse','keys','touch','still','contrast','axe'].map(f=>['home/'+f,4]),
  ...['load','leave','quality','quality-drop','reverse','phone-bars','phone-grow','phone-slow','phone-stops 360 717 1','phone-start 8 4','phone-start 20 1','phone-start 36 0'].map(f=>['home/'+f,9]),
];
const want=process.argv.slice(2),todo=L.filter(([n])=>!want.length||want.some(w=>n.includes(w)));
const one=(name,base)=>new Promise(done=>{
  const [f,...a]=name.split(' '),file=path.join(__dirname,f+'.js');if(!fs.existsSync(file))return done({name,bad:['the file is missing']});
  let out='';const t=Date.now(),c=spawn(process.execPath,[file,...a],{cwd:__dirname,env:{...process.env,BASE:base}}),stop=setTimeout(()=>{out+='\nFAIL not finished after 4 minutes';c.kill();},240000);
  c.stdout.on('data',d=>out+=d);c.stderr.on('data',d=>out+=d);
  c.on('close',code=>{clearTimeout(stop);const l=out.split('\n'),good=l.filter(x=>/^pass /.test(x)).length,bad=l.filter(x=>/^FAIL/.test(x));
    if(code&&!bad.length)bad.push('stopped with an error: '+out.trim().slice(-400));if(!good&&!bad.length)bad.push('checked nothing');done({name,good,bad,s:Math.round((Date.now()-t)/1000)});});});
const tell=r=>console.log(`${r.bad.length?'FAIL':'ok  '} ${r.name}  ${r.good??0} passed${r.bad.length?`, ${r.bad.length} failed`:''}, ${r.s??0} s${r.bad.map(x=>'\n       '+x.slice(0,400)).join('')}`);
(async()=>{
  const server=await require('./server').start(),base='http://localhost:'+server.address().port,all=[],t=Date.now();let busy=0,i=0;
  await new Promise(done=>{const go=()=>{
    if(i===todo.length&&!busy)return done();
    while(i<todo.length&&(!busy||busy+Math.min(4,todo[i][1])<=4&&todo[i][1]<9)){const [n,k]=todo[i++],w=k>4?9:k;busy+=w;one(n,base).then(r=>{busy-=w;tell(r);all.push(r);go();});if(k>4)break;}};go();});
  const again=all.filter(r=>r.bad.length);if(again.length)console.log(`\nOnce more, each alone: ${again.length}`);
  let bad=0;for(const r of again){const q=await one(r.name,base);tell(q);if(q.bad.length)bad++;}
  console.log(`\n${all.reduce((n,r)=>n+(r.good||0),0)} checks passed in ${all.length} runs, ${Math.round((Date.now()-t)/60000)} min. ${bad?bad+' still fail':again.length?again.length+' failed at first and passed alone':'None failed'}`);
  server.close();process.exit(bad?1:0);})();
