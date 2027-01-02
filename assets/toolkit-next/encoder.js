/* Encoder: Base64, Hex, URL and Binary, both ways, while it is typed */
import {encode,decode,FORMATS} from './encode.js';
import {choice,field,live,plate} from './parts.js';

export function encoder(root,{announce}){
  const $=s=>root.querySelector(s),text=$('#enc-text'),swap=$('[data-swap]');let dir='enc',format='base64',late=0;
  const result=live($('[data-plate]'),{size:()=>text.value.length,
    working:on=>swap.setAttribute('aria-disabled',on),                                              // not disabled: it may have the focus, which would be lost
    work:()=>text.value?dir==='enc'?encode(format,text.value):decode(format,text.value):{text:''},
    show(r){out.put(r.text??'');swap.disabled=!r.text;clearTimeout(late);
      if(r.error)late=setTimeout(()=>{f.tell(r.error);announce(r.error);},400);              // not while someone is still typing it
      else{f.tell();if(r.text)announce(r.text.length>80?'Result updated':r.text,900);}}});
  const out=plate(root,announce,result.ready),f=field(text,{announce,edited:()=>result.go()});
  function labels(){
    dir=choice(root,'enc-dir');format=choice(root,'enc-format');const name=FORMATS[format],on=dir==='enc';
    $('[data-text-label]').textContent=on?'Text':name;$('[data-out-label]').textContent=on?name:'Text';
    text.classList.toggle('mono',!on);out.out.classList.toggle('mono',on);}
  for(const r of root.querySelectorAll('[type=radio]'))r.addEventListener('change',()=>{labels();result.go();});
  /* the result becomes the text, and the other direction gives the old text back */
  swap.addEventListener('click',()=>{if(!result.ready()||!out.out.value)return;const v=out.out.value;$(`[name=enc-dir][value=${dir==='enc'?'dec':'enc'}]`).checked=true;f.set(v);labels();result.go();});
  f.set('');labels();result.go();
}
