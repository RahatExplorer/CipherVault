/* a phone, with browser bars that come and go. bars: the height they take */
const {ok,launch}=require('./lib');exports.ok=ok;
exports.phone=async({w=360,h=800,bars=56,shown=true,dpr=3,slow=1,hash='',arg=[],init}={})=>{
  const b=await launch(arg),c=await b.newContext({viewport:{width:w,height:shown?h-bars:h},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),p=await c.newPage();
  p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||/3D unavailable/.test(m.text()))p.errs.push(m.text().slice(0,400));});
  if(init)await p.addInitScript(init);const cdp=await c.newCDPSession(p);
  /* the bars, as Chrome on Android does it: svh and lvh stay, only the visible height changes */
  const diff=d=>cdp.send('Emulation.setSmallViewportHeightDifferenceOverride',{difference:d});
  const bar=async s=>{if(s)await diff(0);await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:s?h-bars:h,deviceScaleFactor:dpr,mobile:true,screenWidth:w,screenHeight:h});if(!s)await diff(bars);};
  if(slow>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:slow});
  await p.goto(process.env.BASE+'/home-next'+hash,{waitUntil:'commit'});await bar(shown);return{b,c,p,cdp,bar};};
/* a finger-like scroll to progress q, then nothing */
exports.scrollTo=(p,q,ms=500)=>p.evaluate(async([q,ms])=>{const st=document.querySelector('.stage'),tr=document.querySelector('.track'),y=(tr.offsetHeight-st.offsetHeight)*q/2.98,f=scrollY,t0=performance.now();await new Promise(r=>{const g=()=>{const t=Math.min(1,(performance.now()-t0)/ms);scrollTo({top:f+(y-f)*t,behavior:'instant'});t<1?requestAnimationFrame(g):r();};g();});},[q,ms]);
