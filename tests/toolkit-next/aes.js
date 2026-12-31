/* node aes.js W H [calm] : every state of AES Vault at one size, with mouse or finger. calm: reduced motion */
const {ok,launch,page,fill,run,state,nodeOpen,nodeLock}=require('./lib');const [W,H,m]=process.argv.slice(2),N=`${W}x${H}${m?' '+m:''}: `;
(async()=>{const b=await launch(),p=await page(b,{w:+W,h:+H,calm:!!m}),T=(n,v,x)=>ok(N+n,v,x);
/* nothing runs off, nothing overlaps, no text cut, everything big enough to hit */
const tidy=n=>p.evaluate(()=>{const bad=[],vis=e=>e.getClientRects().length&&!e.closest('.sr')&&!e.closest('.names'),E=[...document.querySelectorAll('h1,.options span,.field label,.field textarea,.field input,.small,.help,.btn,.shackle,.plate>label,.window,.learn a,.others,.foot p,.foot a')].filter(e=>vis(e)&&(e.matches('textarea,input,.window,.shackle')||e.textContent.trim())),R=E.map(e=>e.getBoundingClientRect());
  if(document.documentElement.scrollWidth>innerWidth)bad.push('sideways '+document.documentElement.scrollWidth);
  R.forEach((r,i)=>{if(r.left<0||r.right>innerWidth+.5)bad.push('side '+E[i].className+E[i].id);for(let j=i+1;j<R.length;j++){const q=R[j];if(E[i].contains(E[j]))continue;if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)bad.push('over '+(E[i].className||E[i].id||E[i].tagName)+' / '+(E[j].className||E[j].id||E[j].tagName));}});
  for(const e of document.querySelectorAll('button,.btn,.options label,.names a,.field input,.field textarea,.learn a,.others a,.foot a,.bar a')){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.height<43.5||r.width<43.5)bad.push(`small ${e.textContent.trim().slice(0,14)} ${Math.round(r.width)}x${Math.round(r.height)}`);}return bad;}).then(r=>T(n+': tidy',!r.length,r));
const high=()=>p.evaluate(()=>[document.documentElement.scrollHeight,document.querySelector('[data-run]').getBoundingClientRect().top+scrollY].join());
let s=await state(p);T('empty: no example, no result, shackle raised',!s.text&&!s.pass&&!s.out&&!s.note&&!s.copy&&!s.locked&&s.y<-20,s);T('empty: the warning about a lost passphrase is there',/lost passphrase cannot be recovered/.test(s.passHelp));await tidy('empty');const h0=await high();
/* missing */
s=await run(p);T('both fields missing: each says so, focus on the first',s.textHelp==='Enter a message'&&s.passHelp==='Enter a passphrase'&&s.focus==='aes-text',s);await tidy('missing');
await p.fill('#aes-text','x');s=await run(p);T('only the passphrase missing: focus there',!s.textHelp&&s.focus==='aes-pass',s);T('a missing field moves nothing, on the page or in the lock',!s.moves&&await high()===h0,[s.moves,h0,await high()]);
/* lock */
const M='Meet me at the north gate at nine, bring the key',P='correct horse battery';await fill(p,'enc',M,P);s=await run(p);T('typing takes the error away and brings the warning back',/cannot be recovered/.test(s.passHelp));
T('encrypted: Node opens it',nodeOpen(s.out,P)===M);T('encrypted: shackle closed, Copy there',s.locked&&s.copy,s);const mv=await p.evaluate(()=>__moves);
T(m?'reduced motion: no movement at all':'one movement, under a second, started after the result was there',m?!mv.length:mv.length===1&&mv[0].ms<1000&&mv[0].out>0,mv);await p.waitForTimeout(700);s=await state(p);T('shackle rests closed, result announced',Math.abs(s.y)<.1&&/^Encrypted/.test(s.said),s);await tidy('locked');
T('result is in view',await p.evaluate(()=>{const r=document.querySelector('.window').getBoundingClientRect();return r.top>=0&&r.top<innerHeight-80;}),await p.evaluate(()=>[document.querySelector('.window').getBoundingClientRect().top,scrollY,innerHeight]));const a=s.out;
/* copy */
await p.click('[data-copy]');T('Copy says Copied',await p.textContent('[data-copy]')==='Copied');T('and it is copied',await p.evaluate(()=>navigator.clipboard.readText())===a);await tidy('copied');await p.waitForTimeout(2200);T('and says Copy again',await p.textContent('[data-copy]')==='Copy');
s=await run(p);T('again: a new salt and IV',s.out!==a&&s.out.slice(0,20)!==a.slice(0,20));
/* editing */
await p.type('#aes-pass','!');s=await state(p);T('changing the passphrase clears the result',!s.out&&!s.copy&&!s.locked,s);
/* open */
await fill(p,'dec',a,P);s=await state(p);T('Decrypt: shackle closed, no warning',s.locked&&!s.passHelp&&s.y===0,s);T('Decrypt: button and page stay in place',await high()===h0,[h0,await high()]);await p.waitForTimeout(300);
const n0=(await state(p)).moves;s=await run(p);T('opened: the message',s.out===M&&!s.locked&&s.moves===n0+(m?0:1),s);await p.waitForTimeout(700);T('shackle rests raised',(await state(p)).y<-20);await tidy('opened');
s=(await fill(p,'dec','\n  '+nodeLock('From Node, żółć 👋',P)+' \n',P),await run(p));T('locked by Node, pasted with spaces round it',s.out==='From Node, żółć 👋',s.out);
/* refuse: a wrong passphrase and changed text cannot be told apart, so the words are the same */
await fill(p,'dec',a,'wrong');const r1=await run(p);await p.waitForTimeout(600);await tidy('refused');const k=Buffer.from(a,'base64');k[40]^=1;await fill(p,'dec',k.toString('base64'),P);const r2=await run(p);
T('wrong passphrase and changed text: the same one message',r1.note===r2.note&&/passphrase/.test(r1.note)&&/changed/.test(r1.note),[r1.note,r2.note]);T('refused: nothing shown, stays locked',!r1.out&&!r1.copy&&r1.locked&&!r2.out&&r2.locked);await p.waitForTimeout(600);s=await state(p);T('refused: announced, shackle at rest',s.said===r1.note&&Math.abs(s.y)<.1,s);
for(const [n,t] of [['cut short',a.slice(0,50)],['other characters',a.slice(0,40)+'§'+a.slice(41)]]){await fill(p,'dec',t,P);s=await run(p);T(n+': said at the field, before AES is asked',/Not complete/.test(s.textHelp)&&!s.note&&s.focus==='aes-text',s);}
/* each mode keeps its text; Clear */
await p.check('[value=enc]');T('each mode keeps its own text',(await state(p)).text===M);s=await run(p);await p.click('[data-clear]');s=await state(p);T('Clear empties text and result, keeps the passphrase, focus in the field',!s.text&&!s.out&&!!s.pass&&s.focus==='aes-text'&&!s.locked,s);
/* show */
await p.click('[data-show]');T('Show shows the passphrase, Hide hides it',await p.getAttribute('#aes-pass','type')==='text'&&/^Hide/.test(await p.textContent('[data-show]')));await p.click('[data-show]');T('hidden again',await p.getAttribute('#aes-pass','type')==='password');
/* very long */
const L='Plain words, then żółć. '.repeat(10000),put=(m,t)=>fill(p,m,'',P).then(()=>p.evaluate(t=>{const e=document.querySelector('#aes-text');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}));},t));await put('enc',L);const t0=Date.now();s=await run(p);T('very long text: right, and quick',nodeOpen(s.out,P)===L&&Date.now()-t0<4000,Date.now()-t0);await tidy('very long');T('very long text: the page keeps its height, the window scrolls',await high()===h0&&await p.evaluate(()=>{const e=document.querySelector('#aes-out');return e.scrollHeight>e.clientHeight*5;}),[h0,await high()]);
await put('dec',s.out);s=await run(p);T('very long text: and back',s.out===L);await fill(p,'enc','W'.repeat(400),P);await run(p);await tidy('one very long word');
T('nothing stored, nothing asked from other sites, no errors',!p.out.length&&!p.errs.length&&await p.evaluate(()=>localStorage.length+sessionStorage.length+document.cookie.length)===0,[p.out,p.errs]);await b.close();
})().catch(e=>{console.log('FAIL',N+e.message.slice(0,400));process.exit(1);});
