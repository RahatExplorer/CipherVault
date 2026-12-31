/* Hashing: five hashes of the text, while it is typed */
import {HASH_ALGS,sha,md5} from './hash.js';
import {copier,field,live} from './parts.js';
const OLD=['SHA-1','MD5'];                                           // these stand last, under their warning

export function hashing(root,{announce}){
  const $=s=>root.querySelector(s),box=$('[data-plate]'),text=$('#hash-text'),bytes=$('[data-bytes]');
  const rows=['SHA-256','SHA-384','SHA-512',...OLD].map(name=>{
    const li=document.createElement('li'),b=document.createElement('b'),copy=document.createElement('button'),value=document.createElement('p');
    b.textContent=name;copy.type='button';copy.className='small';copy.append('Copy',Object.assign(document.createElement('span'),{className:'sr',textContent:' '+name}));value.className='mono';li.append(b,copy,value);
    $(OLD.includes(name)?'[data-old-hashes]':'[data-hashes]').append(li);
    return{name,value,copy,reset:copier(copy,value,announce,()=>result.ready()?value.textContent:null)};});
  const result=live(box,{size:()=>text.value.length,
    work:async()=>{const t=text.value,buf=new TextEncoder().encode(t),r={size:buf.length};
      for(const [,algo] of HASH_ALGS)try{r[algo]=algo==='MD5'?md5(t):await sha(algo,buf);}catch{r[algo]='';}
      return r;},
    show(r){bytes.textContent=`${r.size.toLocaleString('en')} ${r.size===1?'byte':'bytes'}`;
      for(const h of rows){h.value.textContent=r[h.name]||'Not possible for this text';h.copy.hidden=!r[h.name];h.reset();}
      if(typed)announce('Hashes updated',900);}});
  let typed=false;const f=field(text,{announce,edited(){typed=true;result.go();}});
  f.set('');result.go();
}
