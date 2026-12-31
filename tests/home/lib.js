/* opens home-next.html in a fresh Chrome */
require('../base');const {chromium}=require('playwright-core');const GPU=['--use-angle=d3d11','--ignore-gpu-blocklist'];
exports.ok=(n,v,x='')=>console.log(v?'pass':'FAIL',n,x);
exports.PHONE={viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true};
exports.launch=(arg=[])=>chromium.launch({channel:'chrome',headless:true,args:[...GPU,...arg]});
exports.open=async(o={},hash='',arg=[])=>{
  const b=await exports.launch(['--enable-precise-memory-info',...arg]),c=await b.newContext({viewport:{width:1440,height:900},...o}),p=await c.newPage();
  p.errs=[];p.reqs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&p.errs.push(m.text().slice(0,300)));p.on('request',r=>p.reqs.push(r.url()));
  await p.goto(process.env.BASE+'/home-next'+hash);return{b,c,p};};
/* the moving page has loaded and may be used */
exports.ready=async p=>{await p.waitForSelector('html.open',{timeout:20000});await p.waitForTimeout(1500);};
/* one page in a browser that is already open: size, and moving or still */
exports.page=async(b,o,live)=>{
  const p=await(await b.newContext(o)).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto(process.env.BASE+'/home-next'+(live?'':'#still'));if(live){await p.waitForSelector('html.open',{timeout:30000});await p.waitForTimeout(1500);}else await p.waitForTimeout(6000);return p;};
