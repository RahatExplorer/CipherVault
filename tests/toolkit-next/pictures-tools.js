/* node pictures-tools.js [tool ...] : every state of every tool but AES Vault, one sheet for desktop and one for phone each, in docs/toolkit-next/frames */
const {launch,page}=require('./lib'),{SIX,TEXTS}=require('./tools'),breach=require('./breach'),path=require('path'),OUT=path.resolve(__dirname,'../../docs/toolkit-next/frames');
const FIELD={hashing:'#hash-text',encoder:'#enc-text',ciphers:'#cip-text'},want=process.argv.slice(2);
(async()=>{const b=await launch();const one=async(id,n,w,h)=>{
  const o={w,h,deviceScaleFactor:n==='phone'?1.5:1},p=id==='breach'?await breach.open(b,o):await page(b,{...o,hash:'#'+id}),put=(s,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},[s,v]),F=[];
  const snap=async s=>{if(w>1000)await p.mouse.move(5,5);await p.waitForTimeout(150);F.push([s,(await p.screenshot({type:'jpeg',quality:88,fullPage:true})).toString('base64')]);};
  await p.evaluate(()=>document.fonts.ready);
  for(const [s,go] of id==='breach'?breach.STATES(p):SIX(p,put)[id]){await go();await p.waitForTimeout(/^(copied|making keys|checking)$/.test(s)?50:600);await snap(s);}
  /* the working state lasts a sixth of a second: the wait before long text is made longer here */
  if(FIELD[id]){await p.evaluate(()=>{const t=window.setTimeout;window.setTimeout=(f,ms,...a)=>t(f,ms===150?5000:ms,...a);});await put(FIELD[id],TEXTS['very long']);await p.waitForTimeout(100);await snap('working on long text');}
  const c=n==='phone'?5:3,W=n==='phone'?300:640,q=await b.newPage({viewport:{width:c*W+(c+1)*8,height:400}});await q.setContent(`<body style="margin:0;padding:8px;background:#444d51;color:#fff;font:600 16px sans-serif;display:grid;gap:8px;align-items:start;grid-template-columns:repeat(${c},1fr)">`+F.map(([s,f])=>`<div>${s}<img style="display:block;width:100%;margin-top:4px" src="data:image/jpeg;base64,${f}"></div>`).join(''));await q.waitForTimeout(300);await q.screenshot({path:path.join(OUT,`${id}-${n}.jpg`),type:'jpeg',quality:86,fullPage:true});await q.close();await p.close();console.log(id,n,F.length);};
  for(const id of ['hashing','encoder','ciphers','passwords','rsa','breach'].filter(i=>!want.length||want.includes(i)))await Promise.all([one(id,'desktop',1440,900),one(id,'phone',360,717)]);await b.close();})();
