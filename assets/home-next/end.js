/* The end of the page: the visitor's message is encrypted once more, really decrypted, and opens letter by letter as it is scrolled to.
   In AES-GCM byte n of the ciphertext hides byte n of the message, so each letter can stand above its own bytes. The last 16 are the tag.
   Also here: the top bar gets its dark ground once the chamber is leaving. No 3D, and no loop: work is done only on scroll. */
import {lock,unlock} from './work.js';
const enc=new TextEncoder(),TAG=16,two=b=>b.toString(16).padStart(2,'0');
const make=(tag,cls,text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text});
const letters=t=>globalThis.Intl?.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(t),s=>s.segment):[...t];

export function makeEnd(root){
  const $=s=>document.querySelector(s),part=$('#yours'),line=$('[data-line]'),plain=$('[data-plain]'),title=$('[data-title]'),seal=$('[data-seal]'),track=$('[data-track]');
  let text='',own=false,stale=false,close=false,turn=0,cells=[],on=-1,asked=0;
  async function build(){
    stale=false;const me=++turn,box=await lock(text),open=await unlock(box);if(me!==turn||open===null)return;   // the letters come out of the decryption, not from the field
    let k=0,word=null;cells=[];on=-1;const words=[];
    for(const ch of letters(open)){
      const n=enc.encode(ch).length,cell=make('span','cell'),codes=make('small','');cell.style.setProperty('--n',n);
      for(let i=0;i<n;i++)codes.append(make('i','',two(box.data[k++])));
      cell.append(make('b','',ch),codes);if(!word){word=make('span','word');words.push(word);}word.append(cell);cells.push(cell);if(ch===' ')word=null;}
    line.replaceChildren(...words);seal.replaceChildren(...Array.from(box.data.slice(-TAG),b=>make('i','',two(b))));
    plain.textContent=open;title.textContent=own?'Your message, open again':'The message, open again';draw();
  }
  /* how far it is open follows from the scroll alone. The last letter is always reached, also on very high screens */
  function draw(){
    asked=0;const live=root.classList.contains('live'),H=innerHeight;
    root.classList.toggle('past',live&&track.getBoundingClientRect().bottom<H-2);
    if(!cells.length)return;const r=line.getBoundingClientRect();let n=cells.length;
    if(live){if(r.top>H*1.5&&on===0)return;
      const least=r.top-(document.documentElement.scrollHeight-H-scrollY),from=H*.84,to=Math.max(H*.4,least+24);n=Math.round(Math.min(1,Math.max(0,(from-r.top)/Math.max(1,from-to)))*cells.length);}
    if(n===on)return;cells.forEach((c,i)=>{c.classList.toggle('on',i<n);c.classList.toggle('now',i===n-1&&n<cells.length);});on=n;
  }
  const ask=()=>{asked||=requestAnimationFrame(draw);};
  /* typing far above costs nothing here: the new message is put in place when this part comes near */
  new IntersectionObserver(e=>{close=e.at(-1).isIntersecting;if(close&&stale)build();},{rootMargin:'100% 0px'}).observe(part);
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);new ResizeObserver(ask).observe(document.body);
  return{set(t,mine){if(t===text&&mine===own)return;const first=!text;text=t;own=mine;stale=true;if(first||close)build();}};
}
