/* node pictures.js : saves every state of AES Vault to docs/toolkit-next/frames, for desktop and phone, and one sheet of each */
const {launch,page,fill,run}=require('./lib'),fs=require('fs'),path=require('path'),OUT=path.resolve(__dirname,'../../docs/toolkit-next/frames');
const M='Meet me at the north gate at nine, bring the key',P='correct horse battery',S={
  'empty':async()=>{},'empty-decrypt':async p=>p.check('[value=dec]'),'missing':async p=>run(p),
  'working':async p=>{await fill(p,'enc',M,P);await p.click('[data-run]');await p.waitForTimeout(400);},
  'locked':async p=>{await fill(p,'enc',M,P);await run(p);},
  'copied':async p=>{await S.locked(p);await p.waitForTimeout(700);await p.click('[data-copy]');},
  'opened':async p=>{await S.locked(p);const v=await p.inputValue('#aes-out');await fill(p,'dec',v,P);await run(p);},
  'refused':async p=>{await S.locked(p);const v=await p.inputValue('#aes-out');await fill(p,'dec',v,'wrong');await run(p);},
  'incomplete':async p=>{await fill(p,'dec','q83vEjRWeJA',P);await run(p);},
  'very-long':async p=>{await fill(p,'enc','The vault opens at nine and closes at noon. '.repeat(600),P);await run(p);}};
(async()=>{const b=await launch();await Promise.all([['desktop',1440,900],['phone',360,717]].map(async([n,w,h])=>{const F=[];
  for(const s in S){const p=await page(b,{w,h,slow:s==='working'?3000:0,deviceScaleFactor:n==='phone'?2:1});await p.evaluate(()=>document.fonts.ready);await S[s](p);await p.waitForTimeout(s==='copied'||s==='working'?250:900);if(n==='desktop')await p.mouse.move(5,5);await p.waitForTimeout(200);const f=path.join(OUT,`${n}-${s}.jpg`);await p.screenshot({path:f,type:'jpeg',quality:86,fullPage:true});F.push([s,f]);await p.close();}
  const q=await b.newPage({viewport:{width:n==='phone'?5*300+48:3*640+32,height:400}});await q.setContent(`<body style="margin:0;padding:8px;background:#444d51;color:#fff;font:600 16px sans-serif;display:grid;gap:8px;grid-template-columns:repeat(${n==='phone'?5:3},1fr)">`+F.map(([s,f])=>`<div>${s}<img style="display:block;width:100%;margin-top:4px" src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"></div>`).join(''));await q.waitForTimeout(300);await q.screenshot({path:path.join(OUT,`all-${n}.jpg`),type:'jpeg',quality:86,fullPage:true});}));await b.close();console.log(fs.readdirSync(OUT).length+' pictures');})();
