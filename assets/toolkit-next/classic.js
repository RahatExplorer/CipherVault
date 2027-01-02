/* Ciphers: five classic ones, both ways, while it is typed */
import {caesar,atbash,vigenere,xorHex} from './ciphers.js';
import {hexOnly,isText} from './encode.js';
import {choice,field,live,plate} from './parts.js';
/* each cipher keeps its own key. key: the label. wrong: what is not usable as a key */
const CIPHERS={
  caesar:{key:'Shift',start:'3',wrong:k=>/^\s*[+-]?\d+\s*$/.test(k)?'':'Use a whole number',run:(t,k,d)=>caesar(t,d==='dec'?-parseInt(k,10):parseInt(k,10))},
  rot13:{run:t=>caesar(t,13)},
  atbash:{run:t=>atbash(t)},
  vigenere:{key:'Keyword',start:'LEMON',wrong:k=>/[a-z]/i.test(k)?'':'Use letters A to Z',run:vigenere},
  xor:{key:'Key',start:'secret',wrong:k=>!k?'Enter a key':/[^\0-\xff]/.test(k)?'Use letters A to Z':'',run:xorHex}};
const SAFE='Not safe for secrets';

export function ciphers(root,{announce}){
  const $=s=>root.querySelector(s),text=$('#cip-text'),type=$('#cip-type'),key=$('#cip-key'),kept=Object.fromEntries(Object.entries(CIPHERS).map(([k,c])=>[k,c.start]));let now='caesar',dir='enc',late=0;
  function work(){
    const c=CIPHERS[now],t=text.value,wrong=c.key?c.wrong(key.value):'';
    if(wrong)return{key:wrong};if(!t)return{out:''};
    if(now==='xor'&&dir==='dec'){const h=hexOnly(t);if(h===null)return{text:'Not valid hex'};
      /* a wrong key can give text too, so a result says nothing about the key. Only bytes that are no text at all are an error */
      const bytes=Uint8Array.from(h.match(/../g)||[],(x,i)=>parseInt(x,16)^key.value.charCodeAt(i%key.value.length));
      return isText(bytes)?{out:xorHex(h,key.value,'dec')}:{note:'This gives no text. Check the key and the hex.'};}
    return{out:c.run(t,key.value,dir)};}
  const result=live($('[data-plate]'),{size:()=>text.value.length,work,
    show(r){out.put(r.out??'',r.note,!!r.note);clearTimeout(late);
      f.usual=SAFE+(now!=='xor'&&/(?![a-z])\p{L}/iu.test(text.value)?'. Changes only A to Z':'');
      const say=()=>{f.tell(r.text);k.tell(r.key);const w=r.text||r.key||r.note;if(w)announce(w);};
      if(r.text||r.key)late=setTimeout(say,400);else{say();if(r.out)announce(r.out.length>80?'Result updated':r.out,900);}}});
  const out=plate(root,announce,result.ready),f=field(text,{announce,edited:()=>result.go()}),k=field(key,{announce,edited(){kept[now]=key.value;result.go();}});
  function labels(){
    dir=choice(root,'cip-dir');now=type.value;const c=CIPHERS[now],on=dir==='enc',hex=now==='xor';
    $('[data-key]').hidden=!c.key;if(c.key){$('[data-key-label]').textContent=c.key;key.value=kept[now];}
    $('[data-text-label]').textContent=on?'Text':hex?'Hex':'Cipher text';$('[data-out-label]').textContent=on?hex?'Hex':'Cipher text':'Text';
    text.classList.toggle('mono',hex&&!on);out.out.classList.toggle('mono',hex&&on);f.tell();k.tell();}
  for(const e of [type,...root.querySelectorAll('[type=radio]')])e.addEventListener('change',()=>{labels();result.go();});
  f.set('');labels();result.go();
}
