/* a finger leaves no hover colour behind on the home page; a mouse still has one, and the keyboard its ring */
const {launch,page,ok}=require('./lib');(async()=>{const b=await launch();
const look=(p,s)=>p.evaluate(s=>{const c=getComputedStyle(document.querySelector(s));return[c.backgroundColor,c.borderColor,c.color,c.textDecorationLine,c.textDecorationColor].join(' ');},s);
const L=['.bar nav a','.sound','#msg','#hashing .btn.main','#aes [data-tamper]','#aes [data-open]','.pick a','.after a.why','summary','.next .btn'];
for(const touch of [true,false]){const n=touch?'touch':'mouse',p=await page(b,touch?{viewport:{width:360,height:717},isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}});
  await p.evaluate(()=>document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();}));
  for(const s of L){if(!await p.locator(s).first().isVisible()){console.log(n,s,'is not on this page');continue;}const q=p.locator(s).first();await q.scrollIntoViewIfNeeded();if(!touch)await p.mouse.move(1,1);await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(250);const a=await look(p,s);
    if(touch){await q.tap();if(/sound|summary/.test(s)){await p.waitForTimeout(300);await q.tap();}await p.waitForTimeout(400);const held=await q.evaluate(e=>e.matches(':hover'));await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(250);const z=await look(p,s);ok(`touch ${s}: looks as before the tap${held?' (the browser still calls it hovered)':''}`,a===z,a===z?'':a+' | '+z);}
    else{await q.hover();await p.waitForTimeout(250);if(s==='.sound')continue;const z=await look(p,s);ok(`mouse ${s}: has a hover colour`,a!==z,a);}}
  await p.focus('.next .btn');await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');ok(n+': the keyboard still has its ring',await p.evaluate(()=>{const c=getComputedStyle(document.activeElement);return c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>=2;}));
  /* and no rule was forgotten, also those of states not seen here */
  const bare=await p.evaluate(()=>{const out=[],go=(R,ok)=>{for(const r of R)if(r.cssRules?.length&&r.media)go(r.cssRules,ok||/hover:\s*hover/.test(r.media.mediaText));else if(!ok&&/:hover/.test(r.selectorText||''))out.push(r.selectorText);};for(const s of document.styleSheets)go(s.cssRules,false);return out;});ok(n+': every hover rule is for a mouse only',!bare.length,bare.join());ok(n+': no errors',!p.errs.length,p.errs);}
await b.close();})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
