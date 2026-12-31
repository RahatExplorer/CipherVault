const {open,ready,ok}=require('./lib');const {createHash}=require('crypto');const sha=t=>createHash('sha256').update(t).digest();const bits=(a,b)=>a.reduce((n,x,i)=>n+((x^b[i]).toString(2).match(/1/g)||[]).length,0);
(async()=>{const {b,p}=await open();await ready(p);const S=()=>p.evaluate(()=>({p:__stage.p,c:__stage.press.c,n:__stage.press.presses,run:__stage.running,txt:document.querySelector('[data-print]').textContent,say:document.querySelector('[data-say]').textContent,on:[...document.querySelectorAll('[data-print] i')].map(i=>i.className==='on'?1:0).join('')}));
await p.mouse.move(700,500);let still=0,last=-1;for(let i=0;i<215;i++){await p.mouse.wheel(0,100);await p.waitForTimeout(16);const q=(await S()).p;if(q===last&&i>3)still++;last=q;}
await p.waitForTimeout(700);let s=await S();const max=await p.evaluate(()=>[scrollY,document.documentElement.scrollHeight-innerHeight]);ok('wheel runs through to the list',max[0]===max[1],max+' unmoved frames while scrolling: '+still);
for(let i=0;i<14;i++){await p.mouse.wheel(0,-100);await p.waitForTimeout(16);}
await p.evaluate(()=>__stage.goTo(.945));await p.waitForTimeout(4600);s=await S();const M='Meet me at the north gate at nine, bring the key',h=sha(M);ok('first fingerprint is real',s.txt===h.toString('hex'),s.txt.slice(0,12));ok('idle stops drawing',!s.run);
await p.click('#m-hashing');await p.keyboard.type('Meet me at the north gate at nine, bring the key');await p.waitForTimeout(2200);await p.keyboard.press('Backspace');await p.keyboard.type('g');await p.waitForTimeout(2200);
s=await S();const h2=sha(M.slice(0,-1)+'g'),want=[...h2.toString('hex')].map((c,i)=>c!==h.toString('hex')[i]?1:0).join('');
ok('one letter: count',s.say===`${bits(h,h2)} of 256 bits changed`,s.say);ok('one letter: lit characters',s.on===want);
/* fast typing: 40 keys at 25 a second */
const n0=s.n,mx=await p.evaluate(()=>{window.__long=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__long.push(Math.round(e.duration)))).observe({entryTypes:['longtask']});__stage.frames.length=0;return 1;});
for(let i=0;i<40;i++){await p.keyboard.press(i%2?'Backspace':'x');await p.waitForTimeout(24);}const lag=await S();const v=await p.inputValue('#m-hashing');ok('text is current right after the last key',lag.txt===sha(v).toString('hex'));
await p.waitForTimeout(2500);s=await S();const f=await p.evaluate(()=>[Math.max(...__stage.frames),__long]);ok('40 fast keys, presses: ',s.n-n0<=2,s.n-n0+' worst frame '+f[0].toFixed(1)+' long tasks '+f[1]);
/* keys during a slam and settle */
const n1=s.n;await p.keyboard.type('ab',{delay:330});await p.waitForTimeout(700);await p.keyboard.type('c');await p.waitForTimeout(2200);s=await S();ok('ends on the newest text',s.txt===sha(await p.inputValue('#m-hashing')).toString('hex')&&s.c===3,'presses '+(s.n-n1));
await p.fill('#m-hashing','');await p.waitForTimeout(2200);s=await S();ok('empty field uses the sample',s.txt===h.toString('hex'));
await p.fill('#m-hashing','naïve 😀 ключ');await p.waitForTimeout(2200);s=await S();ok('other scripts and emoji',s.txt===sha('naïve 😀 ключ').toString('hex'));ok('door field holds the same text',await p.inputValue('#msg')==='naïve 😀 ключ');
/* scroll past, jump, skip */
await p.click('.pick a[href="#encoder"]');await p.waitForTimeout(400);const mid=(await S()).p;await p.waitForTimeout(3000);s=await S();ok('jump to Encoder is a ride',mid>.94&&mid<1.33&&Math.abs(s.p-1.34)<.01,mid.toFixed(3)+' '+s.p.toFixed(3));
await p.click('.pick a[href="#hashing"]');await p.waitForTimeout(500);const y0=await p.evaluate(()=>scrollY);await p.mouse.wheel(0,300);await p.waitForTimeout(900);const y1=await p.evaluate(()=>scrollY);await p.waitForTimeout(700);const y2=await p.evaluate(()=>scrollY);ok('a wheel takes over from a ride',y1===y2,[y0,y1,y2]);
await p.click('.past a');await p.waitForTimeout(500);const t=await p.evaluate(()=>[document.querySelector('#tools').getBoundingClientRect().top,document.activeElement.id]);ok('skip the chamber',Math.abs(t[0])<innerH(t)&&t[1]==='tools',t);
await p.evaluate(()=>__stage.goTo(0));await p.waitForTimeout(3000);s=await S();ok('back at the door the press is reset',s.c===0&&s.p===0,s.c);
ok('no requests while used',!p.reqs.some(r=>!r.startsWith(process.env.BASE)&&!r.startsWith('data:')));const st=await p.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length);ok('nothing stored',st===0);ok('no errors',!p.errs.length,p.errs);await b.close();function innerH(){return 900}})();
