/* The end of the page: the visitor's message is encrypted once more, really decrypted, and opens letter by letter as it is scrolled to.
   In AES-GCM byte n of the ciphertext hides byte n of the message, so each letter can stand above its own bytes. The last 16 are the tag.
   Also here: the five characters that Breach Check sends come loose from their hash, and the top bar gets its dark ground.
   No 3D. Everything follows the scroll through one spring, like the vault door, and nothing runs when the page stands still. */
import {lock,unlock} from './work.js';
import {clamp,glide,lin} from './parts.js';
const enc=new TextEncoder(),TAG=16,two=b=>b.toString(16).padStart(2,'0');
const make=(tag,cls,text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text});
const letters=t=>globalThis.Intl?.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(t),s=>s.segment):[...t];
/* a bolt: barely moves for the first fifth, goes a little past its stop, comes back */
const heavy=x=>{x=clamp(x);return x<.72?1.03*(x/.72)**2.6:x<.88?1.03-.04*glide(x,.72,.88):.99+.01*glide(x,.88,1);};

export function makeEnd(root){
  const $=s=>document.querySelector(s),part=$('#yours'),line=$('[data-line]'),plain=$('[data-plain]'),title=$('[data-title]'),seal=$('[data-seal]'),track=$('[data-track]'),proof=$('[data-proof]'),bar=$('.bar');
  let text='',own=false,stale=false,close=false,turn=0,cells=[],asked=0,then=0;
  const open={p:0,v:0,to:0,was:-1},split={p:0,v:0,to:0,was:-1};
  async function build(){
    stale=false;const me=++turn,box=await lock(text),out=await unlock(box);if(me!==turn||out===null)return;   // the letters come out of the decryption, not from the field
    let k=0,word=null;cells=[];open.was=-1;const words=[];
    for(const ch of letters(out)){
      const n=enc.encode(ch).length,el=make('span','cell'),codes=make('small',''),b=make('b',''),face=make('span','ch',ch),bolt=make('span','bolt');el.style.setProperty('--n',n);
      for(let i=0;i<n;i++)codes.append(make('i','',two(box.data[k++])));
      b.append(face,bolt);el.append(b,codes);if(!word){word=make('span','word');words.push(word);}word.append(el);cells.push({el,face,bolt,was:-1});if(ch===' ')word=null;}
    line.replaceChildren(...words);seal.replaceChildren(...Array.from(box.data.slice(-TAG),b=>make('i','',two(b))));
    plain.textContent=out;title.textContent=own?'Your message, open again':'The message, open again';aim();open.p=open.to;paint();ask();
  }
  /* where the scroll wants things. The last letter is always reached, also on very high screens */
  const share=(el,from,to)=>{const H=innerHeight,r=el.getBoundingClientRect(),least=r.top-(document.documentElement.scrollHeight-H-scrollY);from*=H;return clamp((from-r.top)/Math.max(1,from-Math.max(H*to,least+24)));};
  function aim(){const live=root.classList.contains('live');open.to=live?share(line,.86,.36):1;split.to=live?share(proof,.86,.5):1;}
  function paint(){
    if(open.p!==open.was&&cells.length){open.was=open.p;const n=cells.length,w=.2,q=open.p/.9;           // the last tenth belongs to the light that runs to the button
      cells.forEach((c,i)=>{const x=clamp((q-i/n*(1-w))/w),k=x===1?1:x?heavy(x):0;if(k===c.was)return;c.was=k;
        c.bolt.style.transform=k===1?'':`translateY(${(-104*k).toFixed(1)}%)`;c.bolt.style.visibility=k===1?'hidden':'';c.face.style.transform=k===1?'':`translateY(${(.42*(1-k)).toFixed(3)}em)`;
        c.el.classList.toggle('on',x>=1);c.el.classList.toggle('now',x>.3&&x<1);});
      const g=lin(open.p,.9,1);line.parentNode.style.setProperty('--go',g.toFixed(3));part.classList.toggle('sent',g>0&&g<1);}
    if(split.p!==split.was){split.was=split.p;const k=split.p===1?1:heavy(split.p);proof.style.setProperty('--k',k.toFixed(4));proof.classList.toggle('moves',split.p>.02&&split.p<.98);}
  }
  function frame(now){
    asked=0;const dt=then?Math.min(.05,(now-then)/1000):.016;then=now;const live=root.classList.contains('live');
    bar.classList.toggle('past',live&&track.getBoundingClientRect().bottom<innerHeight-2);aim();let busy=false;
    for(const s of[open,split]){const x=s.p-s.to,w=11;if(!live||Math.abs(x)<4e-4&&Math.abs(s.v)<4e-3){s.p=s.to;s.v=0;continue;}const t=(s.v+w*x)*dt,e=Math.exp(-w*dt);s.p=clamp(s.to+(x+t)*e);s.v=(s.v-w*t)*e;busy=true;}
    paint();if(busy)ask();else then=0;
  }
  const ask=()=>{asked||=requestAnimationFrame(frame);};
  /* typing far above costs nothing here: the new message is put in place when this part comes near */
  new IntersectionObserver(e=>{close=e.at(-1).isIntersecting;if(close&&stale)build();},{rootMargin:'100% 0px'}).observe(part);
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);new ResizeObserver(ask).observe(document.body);
  new MutationObserver(()=>{if(!root.classList.contains('live'))ask();}).observe(root,{attributes:true,attributeFilter:['class']});
  return{set(t,mine){if(t===text&&mine===own)return;const first=!text;text=t;own=mine;stale=true;if(first||close)build();}};
}
