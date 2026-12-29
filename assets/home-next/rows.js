/* The six rows under the chamber. Each starts as the visitor's plain message; when it is reached, its own short motion turns that into the
   real result of the tool. One clock for all of them, and it runs only while a row works. Nothing here is stored or sent. */
import {hash,hex,encode,lock,shift,password,rsaLock,b64} from './work.js';
import {clamp,glide,lin} from './parts.js';
const N=64,SHIFT=3,cut=s=>{const l=[...s];return l.length>N?[...l.slice(0,N-1),'…']:l;};
const DOTS=Array(12).fill('•');                                    // a password nobody has made yet
const MAKE={hash:async t=>hex(await hash(t)),code:async t=>encode(t),lock:async t=>hex((await lock(t)).data),shift:async t=>shift(t,SHIFT),random:async()=>password(12),keys:async t=>b64(await rsaLock(t))};
/* steel: barely moves at first, goes 3% past its stop, comes back */
const heavy=x=>{x=clamp(x);return x<.72?1.03*(x/.72)**2.6:x<.88?1.03-.035*glide(x,.72,.88):.995+.005*lin(x,.88,1);};
const hit=(t,at,f=30,d=9)=>t<at?0:Math.sin((t-at)*f)*Math.exp(-(t-at)*d);       // rings out after a blow
const glow=(t,at)=>t<at?0:Math.exp(-(t-at)/.3);
/* what one place in the line shows at time t (seconds): character, height (em), press (1 is full height), light. a: message, b: result */
const PLAY={
  /* the ram comes down, the letters are gone, 64 characters are struck at once */
  hash:{time:1.7,at:(i,t,a,b)=>t<.4?{c:a[i],s:1-.94*(t/.4)**3}:{c:b[i],s:.06+.94*heavy((t-.4)/.34),y:hit(t,.62)*.05,l:glow(t,.55)}},
  /* three letters drop out as four characters, group by group; the rest of the message is pushed along */
  code:{time:2,at:(i,t,a,b)=>{const g=i>>2,s=.12+g*.055;return t>=s?{c:b[i],y:-.42*(1-heavy((t-s)/.24)),l:glow(t,s+.1)}:{c:a[i-clamp(Math.floor((t-.12)/.055)+1,0,16)]??''};}},
  /* two halves close on the message from both ends; then the shackle drops and everything gives once */
  lock:{time:1.9,at:(i,t,a,b,n)=>{const s=.1+Math.min(i,n-1-i)/(n/2)*.6;return{c:t<s?a[i]:b[i],y:hit(t,.8,26,8)*.16,l:t<.8?glow(t,s):Math.max(glow(t,s),.8*glow(t,.8))};}},
  /* the dial clicks three times, and with each click every letter rolls one further */
  shift:{time:1.7,at:(i,t,a,b)=>{let k=0;for(const s of[.15,.42,.69])if(t>=s)k++;const s=[0,.15,.42,.69][k];return{c:k===SHIFT?b[i]:shift(a[i]??'',k),y:k?.62*(1-heavy((t-s)/.2)):0,l:k===SHIFT?glow(t,.8):0};}},
  /* twelve wheels stop from left to right */
  random:{time:2.3,at:(i,t,a,b,n,r)=>{const s=.5+i*.075,v=t*13+i*.37;return t<s?{c:r[(Math.floor(v)*7+i*5)%r.length],y:(v%1-.5)*1.1,d:1}:{c:b[i],y:-.5*(1-heavy((t-s)/.22)),l:glow(t,s+.12)};}},
  /* the key is pushed through: pins ride over its teeth and come to rest behind it */
  keys:{time:2,at:(i,t,a,b)=>{const x=t/.95*(N+9)-i;return x<0?{c:a[i]}:{c:b[i],y:x<9?-[.34,.1,.42,.2,.3,.06,.38,.16][i%8]*Math.sin(Math.PI*Math.min(1,x/9)):0,l:x<9?.55:.55*Math.exp(-(x-9)/16)};}},
};

export function makeRows(root){
  const list=document.querySelector('#tools ul'),rows=[...list.querySelectorAll('[data-row]')].map(out=>{
    const li=out.closest('li'),kind=out.dataset.row,line=out.querySelector('.cells'),n=kind==='random'?12:N,cells=Array.from({length:n},()=>{const c=document.createElement('i'),b=document.createElement('b'),t=document.createTextNode('');b.append(t);c.append(b);return{c,b,t,was:''};});
    const pulse=document.createElement('span');pulse.className='pulse';pulse.setAttribute('aria-hidden','true');pulse.append(document.createElement('i'));li.append(pulse);
    line.append(...cells.map(q=>q.c));return{li,beam:pulse.firstChild,kind,line,cells,n,said:out.querySelector('.sr').appendChild(document.createTextNode('')),t:-1,done:false,plain:[],made:null,asked:0,last:0};});
  const live=()=>root.classList.contains('live'),phone=()=>innerWidth<1024;
  let text='',raf=0,before=0,active=null,wait=0,seen=false,cool='',lit='';
  /* always the same text nodes: putting in new ones makes the browser style the whole page again */
  /* a line of 32 on phones: a word is not cut in two if there is room for that */
  const lay=(s,per)=>{const l=[...s];if(per<N&&l.length>per&&l[per]!==' '){const k=l.lastIndexOf(' ',per-1);if(k>0&&l.length+per-k-1<=N)l.splice(k+1,0,...Array(per-k-1).fill(' '));}else if(per<N&&l[per]===' ')l.splice(per,1);return l;};
  const per=()=>+getComputedStyle(list).getPropertyValue('--per')||N;
  const put=(q,o)=>{const l=o.l>.02?Math.round(o.l*20):0,y=o.y?Math.round(o.y*200)/200:0,s=o.s===undefined?1:Math.round(o.s*100)/100,k=(o.c??'')+y+'|'+s+'|'+l+(o.d??'');if(k===q.was)return;q.was=k;
    if(q.ch!==o.c)q.t.data=q.ch=o.c??'';q.b.style.transform=y||s!==1?`translateY(${y}em) scaleY(${s})`:'';q.b.style.color=l?`color-mix(in srgb,${lit} ${l*5}%,${cool})`:'';};
  const rest=r=>{const b=r.done&&r.made?r.made:r.plain;r.cells.forEach((q,i)=>put(q,{c:b[i]}));r.li.classList.toggle('done',r.done);r.li.classList.remove('runs');};
  async function make(r,fresh){
    const me=++r.asked,t=text,s=await MAKE[r.kind](t);if(me!==r.asked)return false;
    r.made=cut(r.kind==='shift'?lay(s,per()).join(''):s);r.said.data=r.kind==='shift'||r.kind==='random'?s:`Starts with ${s.slice(0,8)}`;return true;
  }
  /* play: from the message to the result. Without motion the result is simply there */
  async function run(r){
    if(r.t>=0||r.busy)return;r.busy=true;const ok=await make(r).catch(()=>false);r.busy=false;if(!ok){if(live())return;return;}
    if(!live()){r.done=true;rest(r);return;}
    r.done=true;r.t=0;r.last=performance.now();r.wide=r.li.offsetWidth;r.li.classList.add('runs','done');wake();
  }
  function frame(now){
    raf=0;const dt=before?Math.min(.05,(now-before)/1000):.016;before=now;let any=false;
    for(const r of rows){if(r.t<0)continue;r.t+=dt;const p=PLAY[r.kind];
      if(r.t>=p.time){r.t=-1;rest(r);continue;}
      any=true;for(let i=0;i<r.n;i++)put(r.cells[i],p.at(i,r.t,r.plain,r.made,Math.min(N,r.made.length),r.reel));
      r.beam.style.transform=`translateX(${Math.min(1,r.t/(p.time*.62))*(r.wide+160)-160}px)`;}
    if(any)wake();else before=0;
  }
  const wake=()=>{raf||=requestAnimationFrame(frame);};
  const show=r=>{if(active===r)return;active?.li.classList.remove('on');active=r;r?.li.classList.add('on');};
  /* finished without anyone looking: the result, no motion */
  const settle=r=>{if(!r.done&&!r.busy&&r.t<0)make(r).then(ok=>{if(ok&&r.t<0){r.done=true;rest(r);}}).catch(()=>{});};
  /* which rows are reached. Wide pages: each once, as it comes into view. Phones: only the one in the middle, once the page has slowed down */
  let y0=0,due=0,turn=0;{const c=getComputedStyle(root);lit=c.getPropertyValue('--data');cool=c.getPropertyValue('--ink');}
  function look(){
    due=0;if(!live()||!seen)return;const H=innerHeight,box=rows.map(r=>r.li.getBoundingClientRect());
    if(phone()){
      clearTimeout(wait);let best=0,d=1e9;box.forEach((b,i)=>{const e=Math.abs((b.top+b.bottom)/2-H*.5);if(e<d-(rows[i]===active?24:0)){d=e;best=i;}});
      if(d>H*.6){show(null);return;}
      const fast=Math.abs(scrollY-y0)>70;y0=scrollY;rows.forEach((r,i)=>{if(i<best&&box[i].bottom<H*.3)settle(r);});
      wait=setTimeout(()=>{const r=rows[best];if(r===active&&r.done)return;const first=!r.done||r.kind==='random';show(r);if(first)run(r);},fast?160:60);return;}
    const now=performance.now();rows.forEach((r,i)=>{const b=box[i];if(r.done||r.busy||r.timer)return;if(b.bottom<64)settle(r);else if(b.top<H*.84){turn=Math.max(now,turn+420);r.timer=setTimeout(()=>{r.timer=0;if(!r.done)run(r);},turn-now);}});
  }
  const ask=()=>{due||=requestAnimationFrame(look);};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{for(const r of rows){r.plain=r.kind==='random'?DOTS:lay(text,per());if(r.t<0)rest(r);}ask();});
  /* hand or keyboard: the row works again, with fresh random numbers where the tool uses them */
  const again=r=>{show(r);if(r.t<0&&(!r.done||performance.now()-r.last>900))run(r);};
  for(const r of rows){let over=0;
    r.li.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&live())over=setTimeout(()=>again(r),70);});
    r.li.addEventListener('pointerleave',()=>{clearTimeout(over);if(!phone()&&active===r&&!r.li.contains(document.activeElement))show(null);});
    r.li.addEventListener('focusin',()=>{if(live()&&active!==r)again(r);});r.li.addEventListener('focusout',e=>{if(!phone()&&!r.li.contains(e.relatedTarget)&&active===r)show(null);});
    r.reel=[...password(36)];}
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen){if(!live())for(const r of rows)settle(r);ask();}else{clearTimeout(wait);show(null);}},{rootMargin:'10% 0px'}).observe(list);
  /* a new message: every row starts again from it */
  const set=t=>{text=t;for(const r of rows){r.asked++;clearTimeout(r.timer);r.timer=0;r.t=-1;r.busy=false;r.done=false;r.made=null;r.plain=r.kind==='random'?DOTS:lay(t,per());rest(r);}setTimeout(()=>{if(!live())rows.forEach(settle);});if(seen)ask();};
  /* the page became still: every result is simply there */
  new MutationObserver(()=>{if(!live()){clearTimeout(wait);show(null);for(const r of rows){clearTimeout(r.timer);r.timer=0;if(r.t>=0){r.t=-1;rest(r);}settle(r);}}}).observe(root,{attributes:true,attributeFilter:['class']});
  return{set,rows};
}
