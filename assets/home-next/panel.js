/* The words beside the press: the visitor's message, its real fingerprint and what changed. Works without the 3D scene. */
import {hash,hex,bitsChanged,encode} from './work.js';
import {split} from './glyphs.js';
const $=s=>document.querySelector(s);

/* first letter that differs, and whether exactly one letter was changed, added or removed */
export function difference(a,b){
  let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;let x=a.length-1,y=b.length-1;while(x>=i&&y>=i&&a[x]===b[y]){x--;y--;}
  const gone=x-i+1,came=y-i+1;return{at:Math.min(i,Math.max(0,b.length-1)),one:gone<=1&&came<=1&&gone+came>0};}

export function makePanel(){
  const out=$('[data-print]'),say=$('[data-say]'),b64=$('[data-b64]'),cells=[];
  for(let g=0;g<8;g++){const s=document.createElement('span');for(let i=0;i<8;i++){const c=document.createElement('i');s.append(c);cells.push(c);}out.append(s);}
  let shown=null;
  return {
    async job(text){const letters=split(text),bytes=await hash(text);return{text,letters,bytes,hex:hex(bytes)};},
    /* base: the job it is compared with, or null */
    compare(job,base){
      if(!base){job.marks=null;job.bits=null;job.at=undefined;return job;}
      const d=difference(base.letters,job.letters);job.bits=bitsChanged(base.bytes,job.bytes);job.marks=[...job.hex].map((c,i)=>c!==base.hex[i]);job.one=d.one;job.at=job.bits?d.at:undefined;return job;},
    /* the characters change at once; the colour and the count arrive with the slam */
    show(job,landed){
      shown=job;for(let i=0;i<64;i++){const c=cells[i],v=job.hex[i];if(c.textContent!==v)c.textContent=v;c.className=landed&&job.marks?.[i]?'on':'';}
      b64.textContent=encode(job.text);say.textContent=landed?this.words(job):'';},
    hide(on){for(const c of cells)c.className=on?'wait':'';if(on)say.textContent='';},
    words(job){return job.bits===null||job.bits===undefined?'Change one letter and see what happens':job.bits===0?'Same message, same fingerprint':job.one?`One letter changed: ${job.bits} of 256 bits are different`:`Message changed: ${job.bits} of 256 bits are different`;},
    get shown(){return shown;}};
}
