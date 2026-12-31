/* The words beside each machine, and what its buttons do. Every result is computed here in the tab, for real.
   Works without the 3D scene: then `act` is empty and results simply appear. Hashing has its own file, panel.js. */
import {lock,unlock,hex,shift,rsaLock,rsaOpen,makeKeys,b64,encode,password} from './work.js';
import {split} from './glyphs.js';
import {difference} from './panel.js';
const pair=n=>n.toString(16).padStart(2,'0');

export function aesTool(root,{announce,wake}){
  const $=s=>root.querySelector(s),out=$('[data-out]'),say=$('[data-say]'),bTamper=$('[data-tamper]'),bOpen=$('[data-open]'),shot=$('.shot');
  let me=0,box=null,text='',letters=[],bad=null,open=false,act=null,want='';
  const tell=(t,loud)=>{say.textContent=t;if(loud)announce(t);},LOCKED='Locked';
  /* without 3D the picture shows the lock as it is. The new one is loaded first, so there is never a gap */
  const picture=async()=>{if(act||!shot)return;const src=`assets/home-next/stills/aes${open?'-open':''}.jpg`;if(shot.getAttribute('src')===src)return;const i=new Image(),was=open;i.src=src;try{await i.decode();}catch{return;}if(!act&&open===was)shot.src=src;};
  function show(){picture();const h=hex(box.data);out.replaceChildren();if(bad)out.append(h.slice(0,bad.i*2),Object.assign(document.createElement('b'),{textContent:h.slice(bad.i*2,bad.i*2+2)}),h.slice(bad.i*2+2));else out.textContent=h;
    bTamper.textContent=bad?'Undo':'Change one byte';bOpen.textContent=open?'Lock it':'Open it';}
  async function set(t,quiet){
    if(t===want&&quiet)return;want=t;const id=++me,b=await lock(t);if(id!==me)return;      // only the newest result is ever shown
    const l=split(t),d=text?difference(letters,l):null;box=b;text=t;letters=l;bad=null;open=false;show();
    if(act){if(!act.waiting)tell('');act.set({text:t,letters:l,hex:hex(b.data),at:d?.at,one:!!d?.one},act.clock?.()??0);wake();}else tell(LOCKED,!quiet);}
  bTamper.addEventListener('click',()=>{if(!box)return;++me;
    if(bad){box.data[bad.i]=bad.was;const i=bad.i;bad=null;show();tell(`Byte ${i+1} is back`,true);act?.undo(hex(box.data));}
    else{const i=4+crypto.getRandomValues(new Uint8Array(1))[0]%12,was=box.data[i];let x=0;while(!x)x=crypto.getRandomValues(new Uint8Array(1))[0];box.data[i]=was^x;bad={i,was};open=false;show();
      tell(`Byte ${i+1}: ${pair(was)} is now ${pair(box.data[i])}`,true);act?.tamper(i,hex(box.data));}wake();});
  bOpen.addEventListener('click',async()=>{if(!box)return;
    if(open){const t=text;want='';set(t,false);return;}
    const id=++me,plain=await unlock(box);if(id!==me)return;                              // the real decryption decides
    const done=()=>{if(id!==me)return;if(plain===null)tell('Refused. A byte was changed',true);else{open=true;show();tell(`Opened: ${plain}`,true);}};
    if(act){tell('');act.turn(plain!==null,done);wake();}else done();});
  return{set,get text(){return text;},attach(a,clock){act=a;if(!a)return;a.clock=clock;a.on('locked',()=>tell(LOCKED));if(box)a.set({text,letters,hex:hex(box.data)},0);tell('');},detach(){act=null;picture();if(box)tell(open?`Opened: ${text}`:LOCKED);}};
}

/* Ciphers: a slider for keys and screen readers, the dial itself for mouse and finger. Both set the same number */
export function ciphersTool(root,{announce,wake,screen,grab}){
  const $=s=>root.querySelector(s),out=$('[data-out]'),num=$('[data-n]'),dial=$('input[type=range]');let text='',letters=[],n=3,act=null,later=0;
  const job=()=>({text,letters,n,shifted:letters.map(c=>shift(c,n))});
  function show(loud){const j=job();out.textContent=j.shifted.join('');num.textContent=n;dial.value=n;dial.setAttribute('aria-valuetext',`${n}, A becomes ${shift('A',n)}`);act?.set(j);wake();
    if(loud){clearTimeout(later);later=setTimeout(()=>announce(`Shifted by ${n}. ${out.textContent}`),700);}}
  dial.addEventListener('input',()=>{n=+dial.value;show(false);});
  /* turning the dial: the ring follows the hand round its own middle */
  let last=null,id=null;const at=e=>{const c=screen(act.centre());return[(e.clientX-c.x)/act.tilt,c.y-e.clientY,c.r];};
  grab.addEventListener('pointerdown',e=>{if(!act||e.button)return;last=at(e);id=e.pointerId;grab.setPointerCapture(id);act.grab();grab.classList.add('held');});
  grab.addEventListener('pointermove',e=>{if(e.pointerId!==id||!last)return;const p=at(e),r2=Math.max(p[0]**2+p[1]**2,2500),d=Math.asin(Math.max(-1,Math.min(1,(last[0]*p[1]-last[1]*p[0])/r2)));last=p;const m=act.pull(d/(Math.PI*2/26));if(m!==n){n=m;show(true);}else wake();});
  const drop=e=>{if(e.pointerId!==id)return;id=last=null;act?.release();grab.classList.remove('held');wake();};
  grab.addEventListener('pointerup',drop);grab.addEventListener('pointercancel',drop);
  return{set(t,quiet){if(t===text)return;text=t;letters=split(t);show(!quiet);},line(){return act?.line();},attach(a){act=a;a?.set(job());},detach(){act=null;}};
}

/* RSA Keys. The two key pairs are made in the background, once the page is calm or as soon as someone needs them */
export function rsaTool(root,{announce,wake}){
  const $=s=>root.querySelector(s),out=$('[data-out]'),say=$('[data-say]'),bWrong=$('[data-wrong]'),bRight=$('[data-right]');
  let me=0,box=null,text='',want='',open=false,act=null,awake=false;
  const tell=(t,loud)=>{say.textContent=t;if(loud)announce(t);},LOCKED='Locked';
  const show=()=>{const c=b64(box);out.textContent=c.slice(0,72)+'…';bRight.textContent=open?'Lock it':'Private key';};
  async function make(loud){awake=true;const id=++me,t=want;if(!box)out.textContent='Making the keys';const b=await rsaLock(t);if(id!==me)return;box=b;text=t;open=false;show();
    if(act){if(!act.waiting)tell('');act.set({text:t,letters:split(t),code:b64(b)},act.clock());wake();}else tell(LOCKED,loud);makeKeys();}
  const begin=()=>{if(!awake)make(false);};
  async function use(right){if(!box)return;if(right&&open){make(true);return;}
    const id=++me;const plain=await rsaOpen(box,right);if(id!==me)return;open=false;show();                    // the real decryption decides
    const done=()=>{if(id!==me)return;if(plain===null)tell('Refused. Not its partner',true);else{open=true;show();tell(`Opened: ${plain}`,true);}};
    if(act){tell('');act.turn(right,plain!==null,done);wake();}else done();}
  bWrong.addEventListener('click',()=>use(false));bRight.addEventListener('click',()=>use(true));root.addEventListener('focusin',begin);
  return{set(t,quiet){if(t===want)return;want=t;if(awake)make(!quiet);},begin,attach(a,clock){act=a;if(!a)return;a.clock=clock;a.on('locked',()=>tell(LOCKED));if(box){a.set({text,letters:split(text),code:b64(box)},0);tell('');}},detach(){act=null;if(box)tell(open?`Opened: ${text}`:LOCKED);}};
}

/* Encoder: which bits belong to which letter, and in which characters they end up */
export function encoderTool(root,{announce,wake,screen,air,front}){
  const $=s=>root.querySelector(s),out=$('[data-out]'),say=$('[data-say]'),bits=$('[data-bits]'),dial=$('input[type=range]'),enc=new TextEncoder();
  let text=null,job=null,i=0,act=null,later=0;const name=c=>c===' '?'Space':c;
  function show(loud){
    const a=job.at[i],b=job.at[i+1]??job.bytes.length,own=job.bytes.subarray(a,b),lo=Math.floor(a*8/6),hi=Math.ceil(b*8/6),o=job.out;
    out.replaceChildren(o.slice(0,lo),Object.assign(document.createElement('b'),{textContent:o.slice(lo,hi)}),o.slice(hi));
    bits.textContent=Array.from(own,x=>x.toString(2).padStart(8,'0')).join(' ');say.textContent=`${name(job.letters[i])} goes into ${[...o.slice(lo,hi)].join(' and ').replace(/ and (?=.* and )/g,', ')}`;
    dial.max=job.letters.length-1;dial.value=i;dial.setAttribute('aria-valuetext',`${name(job.letters[i])}, bits ${bits.textContent}, ${say.textContent}`);
    if(loud){clearTimeout(later);later=setTimeout(()=>announce(say.textContent),500);}}
  function choose(n,loud){if(!job||n===null||n<0||n===i&&!act?.running)return;i=n;act?.choose(i);show(loud);wake();}
  dial.addEventListener('input',()=>choose(+dial.value));
  /* pointing: at a letter in the air or at a block on the machine. A finger taps, a mouse only has to be there */
  const find=(x,y,r)=>{let n=air(x,y,r);if(n===null)for(const q of act.blocks()){const s=screen(q.v);if(Math.hypot(s.x-x,s.y-y)<r*1.6)n=q.i;}return n;};let down=null;
  addEventListener('pointermove',e=>{if(act&&e.pointerType==='mouse'&&front()&&!e.buttons&&!e.target.closest?.('a,button,input,label'))choose(find(e.clientX,e.clientY,22));},{passive:true});
  addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];},{passive:true});
  addEventListener('pointerup',e=>{if(act&&down&&front()&&e.pointerType!=='mouse'&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<10&&!e.target.closest?.('a,button,input,label'))choose(find(e.clientX,e.clientY,30),true);down=null;},{passive:true});
  return{set(t,quiet){if(t===text)return;const letters=split(t),d=job?difference(job.letters,letters):null;text=t;let n=0;const at=letters.map(c=>{const q=n;n+=enc.encode(c).length;return q;});job={letters,at,bytes:enc.encode(t),out:encode(t)};
      i=Math.min(letters.length-1,d?.at??0);show(!quiet);act?.set(job,i);wake();},
    attach(a){act=a;if(job)a?.set(job,i);},detach(){act=null;}};
}

/* Passwords: has nothing to do with the message, so it is never given it. Every pull asks the browser for twelve new random bytes */
export function passwordsTool(root,{announce,wake,screen}){
  const $=s=>root.querySelector(s),out=$('[data-out]'),knob=document.querySelector('.knob');let act=null,now=password();
  const show=n=>{out.textContent=now.slice(0,n)+'\u00b7'.repeat(12-n);if(n===12)announce(`New password: ${[...now].join(' ')}`);};
  function pull(){now=password();if(act){show(0);act.spin(now);wake();}else show(12);}
  $('[data-pull]').addEventListener('click',pull);
  /* the lever itself: pull it down, or just press it */
  let y0=null,id=null,done=false;const reach=()=>Math.max(60,innerHeight*.14),move=e=>(e.clientY-y0)/reach();
  knob.addEventListener('pointerdown',e=>{if(!act||e.button)return;id=e.pointerId;y0=e.clientY;done=false;knob.setPointerCapture(id);knob.classList.add('held');act.hold(0);wake();});
  knob.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const x=move(e);act.hold(x);if(x>.92&&!done){done=true;pull();}wake();});
  const drop=e=>{if(e.pointerId!==id)return;const tap=e.type==='pointerup'&&Math.abs(e.clientY-y0)<8;id=null;knob.classList.remove('held');act?.release();if(tap)pull();wake();};
  knob.addEventListener('pointerup',drop);knob.addEventListener('pointercancel',drop);
  out.textContent=now;
  return{place(on){knob.classList.toggle('on',on);if(on&&act&&id===null){const s=screen(act.ball());knob.style.transform=`translate(${s.x-knob.offsetParent.getBoundingClientRect().left}px,${s.y-knob.offsetParent.getBoundingClientRect().top}px) translate(-50%,-50%)`;}},
    attach(a){act=a;if(!a)return;a.on('stop',i=>show(i+1));a.set(now);if(a.waiting)out.textContent='\u00b7'.repeat(12);},detach(){act=null;out.textContent=now;}};
}
