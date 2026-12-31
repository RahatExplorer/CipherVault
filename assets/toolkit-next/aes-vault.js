/* AES Vault: reads the two fields, runs the real encryption, puts the result in the plate and moves the shackle */
import {encrypt,decrypt,unpack} from './aes.js';
const REFUSED='Wrong passphrase, or the text was changed.';
const WORDS={
  enc:{text:'Message',out:'Encrypted text',run:'Encrypt',busy:'Encrypting',none:'Enter a message',help:'A lost passphrase cannot be recovered',done:'Encrypted. The text is ready to copy.'},
  dec:{text:'Encrypted text',out:'Message',run:'Decrypt',busy:'Decrypting',none:'Paste the encrypted text',help:'',done:'Opened. The message is ready.'}};

export function aesVault(root,{announce,copier}){
  const $=s=>root.querySelector(s),text=$('#aes-text'),pass=$('#aes-pass'),out=$('#aes-out'),note=$('[data-note]'),plate=$('[data-plate]'),run=$('[data-run]'),copy=$('[data-copy]'),clear=$('[data-clear]'),show=$('[data-show]'),bar=$('.shackle g');
  const calm=matchMedia('(prefers-reduced-motion: reduce)'),kept={enc:'',dec:''},uncopy=copier(copy,out);
  let mode='enc',turn=0,busy=false;

  /* ---- the plate ---- */
  const lock=on=>{for(const a of bar.getAnimations())a.cancel();plate.classList.toggle('locked',on);};
  /* from where the shackle is now to where it already belongs */
  const move=(frames,ms)=>{if(!calm.matches)bar.animate(frames.map(([y,offset,easing,x=0])=>({transform:`translate(${x}px,${y}px)`,offset,easing})),{duration:ms});};
  const UP=-46,drop=()=>move([[UP,0,'cubic-bezier(.6,0,1,.6)'],[0,.5,'ease-out'],[-6,.68,'ease-in'],[0,.86],[0,1]],400),
    spring=()=>move([[0,0,'cubic-bezier(.2,.7,.3,1)'],[UP-7,.5,'ease-in-out'],[UP+3,.76,'ease-in-out'],[UP,1]],450),
    jolt=()=>move([[0,0,'ease-out'],[-9,.16,'ease-in',1],[0,.34,'ease-out',-1],[-6,.54,'ease-in',1],[0,.72],[0,1]],450);
  function put(value,words=''){out.value=value;out.scrollTop=0;note.textContent=words;plate.classList.toggle('refused',words===REFUSED);copy.hidden=!value;uncopy();}
  /* back to an empty plate: when the text, the passphrase or the mode changes */
  function empty(){turn++;work(false);if(out.value||note.textContent){put('');announce('Result cleared');}lock(mode==='dec');}
  function work(on){busy=on;const w=WORDS[mode];run.textContent=on?w.busy:w.run;run.setAttribute('aria-disabled',on);plate.classList.toggle('busy',on);}
  /* where the result is out of sight, mostly on phones, it comes into view */
  const see=()=>{const w=$('.window').getBoundingClientRect(),r=plate.getBoundingClientRect();if(w.top<0||w.top>innerHeight-140)plate.scrollIntoView({block:w.top<0||r.height>innerHeight-40?'start':'end',behavior:calm.matches?'instant':'smooth'});};

  /* ---- the fields ---- */
  const help=f=>root.querySelector('#'+f.id+'-help');
  function tell(f,words){const h=help(f);h.textContent=words||(f===pass?WORDS[mode].help:'');h.classList.toggle('bad',!!words);words?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid');}
  const edited=f=>{tell(f);clear.hidden=!text.value;empty();};
  text.addEventListener('input',()=>edited(text));pass.addEventListener('input',()=>edited(pass));

  function setMode(m){
    kept[mode]=text.value;mode=m;const w=WORDS[m];text.value=kept[m];root.dataset.mode=m;$('[data-text-label]').textContent=w.text;$('[data-out-label]').textContent=w.out;
    text.classList.toggle('mono',m==='dec');out.classList.toggle('mono',m==='enc');clear.hidden=!text.value;tell(text);tell(pass);empty();}
  for(const r of root.querySelectorAll('[name=mode]'))r.addEventListener('change',()=>setMode(r.value));
  clear.addEventListener('click',()=>{text.value='';edited(text);text.focus();announce('Cleared');});
  const reveal=on=>{pass.type=on?'text':'password';show.firstChild.textContent=on?'Hide':'Show';};
  show.addEventListener('click',()=>reveal(pass.type==='password'));

  /* ---- the action ---- */
  $('form').addEventListener('submit',async e=>{
    e.preventDefault();if(busy)return;const w=WORDS[mode],value=text.value,packed=mode==='dec'&&value.trim()?unpack(value):null;
    const wrong=mode==='enc'?(value?'':w.none):!value.trim()?w.none:packed?'':'Not complete encrypted text. Paste all of it.';
    tell(text,wrong);tell(pass,pass.value?'':'Enter a passphrase');
    if(wrong||!pass.value){const f=wrong?text:pass;f.focus();return;}                     // the field reads its own error out
    empty();const me=turn;work(true);announce(w.busy);
    let r;try{r=mode==='enc'?await encrypt(value,pass.value):await decrypt(packed,pass.value);}
    catch{if(me!==turn)return;work(false);put('','The browser could not do this. Try a shorter text.');announce(note.textContent);see();return;}
    if(me!==turn)return;work(false);                                                      // something was changed meanwhile: this result is no longer wanted
    if(r===null){put('',REFUSED);lock(true);jolt();announce(REFUSED);}
    else{put(r,r?'':'The message is empty');lock(mode==='enc');mode==='enc'?drop():spring();announce(w.done);}
    see();});

  /* the browser may bring back old field contents: start empty, and leave no passphrase behind */
  addEventListener('pagehide',()=>{pass.value='';reveal(false);empty();});            // the result was made with that passphrase
  text.value=pass.value=out.value='';$('[name=mode][value=enc]').checked=true;setMode('enc');
  if(!globalThis.crypto?.subtle){put('','This tool needs a secure page. Open it over https.');for(const f of root.querySelectorAll('.input :is(textarea,input,button)'))f.disabled=true;}
}
