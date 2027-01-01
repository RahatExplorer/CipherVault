/* opens toolkit-next.html, and does AES a second time in Node, so that the page is not its own judge */
require('../base');const C=require('crypto'),{chromium}=require('playwright-core');
exports.ok=(n,v,x='')=>console.log(v?'pass':'FAIL',n,v||x===''?'':JSON.stringify(x).slice(0,400));
exports.launch=()=>chromium.launch({channel:'chrome',headless:true});
/* slow: ms added before each key is made, to see the working state */
exports.page=async(b,{w=1440,h=900,calm=false,slow=0,hash='#aes',...o}={})=>{
  const phone=w<1024,c=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone,reducedMotion:calm?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write'],...o}),p=await c.newPage();p.setDefaultTimeout(8000);
  p.errs=[];p.out=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&p.errs.push(m.text()));p.on('request',r=>{const u=new URL(r.url());if(/^http/.test(u.protocol)&&u.host!==new URL(process.env.BASE).host)p.out.push(r.url());});
  await p.addInitScript(slow=>{window.__n=0;const S=crypto.subtle,d=S.deriveKey.bind(S);S.deriveKey=async(...a)=>{__n++;if(slow)await new Promise(r=>setTimeout(r,slow));return d(...a);};
    window.__moves=[];const f=Element.prototype.animate;Element.prototype.animate=function(k,o){__moves.push({ms:o.duration??o,out:(this.closest?.('.result')?.querySelector('textarea')??document.querySelector('#aes-out')).value.length,note:(this.closest?.('.result')?.querySelector('[data-note]')??document.querySelector('[data-note]')).textContent});return f.call(this,k,o);};},slow);
  await p.goto(process.env.BASE+'/toolkit-next'+hash);await p.waitForFunction(()=>document.querySelector('#aes').dataset.mode);return p;};
exports.fill=async(p,mode,text,pass)=>{await p.check(`[name=mode][value=${mode}]`);await p.fill('#aes-text',text);await p.fill('#aes-pass',pass);};
/* press the button and wait for a result, a refusal or a field error */
exports.run=async p=>{await p.click('[data-run]');await p.waitForFunction(()=>document.querySelector('[data-run]').getAttribute('aria-disabled')!=='true'&&(document.querySelector('#aes-out').value||document.querySelector('[data-note]').textContent||document.querySelector('[aria-invalid]')));return exports.state(p);};
exports.state=p=>p.evaluate(()=>{const $=s=>document.querySelector(s);return{out:$('#aes-out').value,note:$('[data-note]').textContent,locked:$('[data-plate]').classList.contains('locked'),copy:!$('[data-copy]').hidden,text:$('#aes-text').value,pass:$('#aes-pass').value,textHelp:$('#aes-text-help').textContent,passHelp:$('#aes-pass-help').textContent,focus:document.activeElement.id,said:$('[role=status]').textContent,
  y:new DOMMatrix(getComputedStyle($('.shackle g')).transform).f,moves:__moves.length};});
const key=(pass,salt)=>C.pbkdf2Sync(pass,salt,250000,32,'sha256');
exports.nodeOpen=(blob,pass)=>{const p=Buffer.from(blob,'base64'),d=C.createDecipheriv('aes-256-gcm',key(pass,p.subarray(0,16)),p.subarray(16,28));d.setAuthTag(p.subarray(-16));return Buffer.concat([d.update(p.subarray(28,-16)),d.final()]).toString('utf8');};
exports.nodeLock=(text,pass)=>{const s=C.randomBytes(16),iv=C.randomBytes(12),c=C.createCipheriv('aes-256-gcm',key(pass,s),iv);return Buffer.concat([s,iv,c.update(text,'utf8'),c.final(),c.getAuthTag()]).toString('base64');};
