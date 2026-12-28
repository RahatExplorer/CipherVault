/* The words beside each machine, and what its buttons do. Every result is computed here in the tab, for real.
   Works without the 3D scene: then `act` is empty and results simply appear. Hashing has its own file, panel.js. */
import {lock,unlock,hex,shift,rsaLock,rsaOpen,makeKeys,b64} from './work.js';
import {split} from './glyphs.js';
import {difference} from './panel.js';
const pair=n=>n.toString(16).padStart(2,'0');

export function aesTool(root,{announce,wake}){
  const $=s=>root.querySelector(s),out=$('[data-out]'),say=$('[data-say]'),bTamper=$('[data-tamper]'),bOpen=$('[data-open]');
  let me=0,box=null,text='',letters=[],bad=null,open=false,act=null,want='';
  const tell=(t,loud)=>{say.textContent=t;if(loud)announce(t);},LOCKED='Locked. The key is random and never leaves this tab.';
  function show(){const h=hex(box.data);out.replaceChildren();if(bad)out.append(h.slice(0,bad.i*2),Object.assign(document.createElement('b'),{textContent:h.slice(bad.i*2,bad.i*2+2)}),h.slice(bad.i*2+2));else out.textContent=h;
    bTamper.textContent=bad?'Undo the change':'Tamper with one byte';bOpen.textContent=open?'Lock it again':'Open the lock';}
  async function set(t,quiet){
    if(t===want&&quiet)return;want=t;const id=++me,b=await lock(t);if(id!==me)return;      // only the newest result is ever shown
    const l=split(t),d=text?difference(letters,l):null;box=b;text=t;letters=l;bad=null;open=false;show();
    if(act){if(!act.waiting)tell('');act.set({text:t,letters:l,hex:hex(b.data),at:d?.at,one:!!d?.one},act.clock?.()??0);wake();}else tell(LOCKED,!quiet);}
  bTamper.addEventListener('click',()=>{if(!box)return;++me;
    if(bad){box.data[bad.i]=bad.was;const i=bad.i;bad=null;show();tell(`Byte ${i+1} is back as it was.`,true);act?.undo(hex(box.data));}
    else{const i=4+crypto.getRandomValues(new Uint8Array(1))[0]%12,was=box.data[i];let x=0;while(!x)x=crypto.getRandomValues(new Uint8Array(1))[0];box.data[i]=was^x;bad={i,was};open=false;show();
      tell(`Byte ${i+1} changed from ${pair(was)} to ${pair(box.data[i])}. Now try to open it.`,true);act?.tamper(i,hex(box.data));}wake();});
  bOpen.addEventListener('click',async()=>{if(!box)return;
    if(open){const t=text;want='';set(t,false);return;}
    const id=++me,plain=await unlock(box);if(id!==me)return;                              // the real decryption decides
    const done=()=>{if(id!==me)return;if(plain===null)tell('Refused. The bytes no longer match their seal, so AES-GCM gives back nothing.',true);else{open=true;show();tell(`Opened. It says: ${plain}`,true);}};
    if(act){tell('');act.turn(plain!==null,done);wake();}else done();});
  return{set,get text(){return text;},attach(a,clock){act=a;if(!a)return;a.clock=clock;a.on('locked',()=>tell(LOCKED));if(box)a.set({text,letters,hex:hex(box.data)},0);tell('');},detach(){act=null;if(box)tell(open?`Opened. It says: ${text}`:LOCKED);}};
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
  const tell=(t,loud)=>{say.textContent=t;if(loud)announce(t);},LOCKED='Locked. The public key can lock, but it cannot open.';
  const show=()=>{const c=b64(box);out.textContent=c.slice(0,72)+'…';bRight.textContent=open?'Lock it again':'Use the private key';};
  async function make(loud){awake=true;const id=++me,t=want;if(!box)out.textContent='Making the keys';const b=await rsaLock(t);if(id!==me)return;box=b;text=t;open=false;show();
    if(act){if(!act.waiting)tell('');act.set({text:t,letters:split(t),code:b64(b)},act.clock());wake();}else tell(LOCKED,loud);makeKeys();}
  const begin=()=>{if(!awake)make(false);};
  async function use(right){if(!box)return;if(right&&open){make(true);return;}
    const id=++me;const plain=await rsaOpen(box,right);if(id!==me)return;open=false;show();                    // the real decryption decides
    const done=()=>{if(id!==me)return;if(plain===null)tell('Refused. This key belongs to another pair, so nothing comes back.',true);else{open=true;show();tell(`Opened. It says: ${plain}`,true);}};
    if(act){tell('');act.turn(right,plain!==null,done);wake();}else done();}
  bWrong.addEventListener('click',()=>use(false));bRight.addEventListener('click',()=>use(true));root.addEventListener('focusin',begin);
  return{set(t,quiet){if(t===want)return;want=t;if(awake)make(!quiet);},begin,attach(a,clock){act=a;if(!a)return;a.clock=clock;a.on('locked',()=>tell(LOCKED));if(box){a.set({text,letters:split(text),code:b64(box)},0);tell('');}},detach(){act=null;if(box)tell(open?`Opened. It says: ${text}`:LOCKED);}};
}
