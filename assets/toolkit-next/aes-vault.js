/* AES Vault: reads the two fields, runs the real encryption, puts the result in the plate and moves the shackle */
import {encrypt,decrypt,unpack} from './aes.js';
import {field,plate,see,still} from './parts.js';
const REFUSED='Wrong passphrase, or the text was changed.';
const WORDS={
  enc:{text:'Message',out:'Encrypted text',run:'Encrypt',busy:'Encrypting',none:'Enter a message',help:'A lost passphrase cannot be recovered',done:'Encrypted. The text is ready to copy.'},
  dec:{text:'Encrypted text',out:'Message',run:'Decrypt',busy:'Decrypting',none:'Paste the encrypted text',help:'',done:'Opened. The message is ready.'}};

export function aesVault(root,{announce}){
  const $=s=>root.querySelector(s),result=plate(root,announce),{box,out,put}=result,run=$('[data-run]'),bar=$('.shackle g'),kept={enc:'',dec:''};
  let mode='enc',turn=0,busy=false;

  /* ---- the lock ---- */
  const lock=on=>{for(const a of bar.getAnimations())a.cancel();box.classList.toggle('locked',on);};
  /* from where the shackle is now to where it already belongs */
  const move=(frames,ms)=>{if(!still())bar.animate(frames.map(([y,offset,easing,x=0])=>({transform:`translate(${x}px,${y}px)`,offset,easing})),{duration:ms});};
  const UP=-46,drop=()=>move([[UP,0,'cubic-bezier(.6,0,1,.6)'],[0,.5,'ease-out'],[-6,.68,'ease-in'],[0,.86],[0,1]],400),
    spring=()=>move([[0,0,'cubic-bezier(.2,.7,.3,1)'],[UP-7,.5,'ease-in-out'],[UP+3,.76,'ease-in-out'],[UP,1]],450),
    jolt=()=>move([[0,0,'ease-out'],[-9,.16,'ease-in',1],[0,.34,'ease-out',-1],[-6,.54,'ease-in',1],[0,.72],[0,1]],450);
  /* back to an empty plate: when the text, the passphrase or the mode changes */
  function empty(){turn++;work(false);if(result.full){put('');announce('Result cleared');}lock(mode==='dec');}
  function work(on){busy=on;const w=WORDS[mode];run.textContent=on?w.busy:w.run;run.setAttribute('aria-disabled',on);box.classList.toggle('busy',on);}

  /* ---- the fields ---- */
  const edited=f=>{f.tell();empty();},T=field($('#aes-text'),{edited,announce}),P=field($('#aes-pass'),{edited,announce}),text=T.input,pass=P.input;
  function setMode(m){
    kept[mode]=text.value;mode=m;const w=WORDS[m];T.set(kept[m]);root.dataset.mode=m;$('[data-text-label]').textContent=w.text;$('[data-out-label]').textContent=w.out;
    text.classList.toggle('mono',m==='dec');out.classList.toggle('mono',m==='enc');P.usual=w.help;T.tell();P.tell();empty();}
  for(const r of root.querySelectorAll('[name=mode]'))r.addEventListener('change',()=>setMode(r.value));

  /* ---- the action ---- */
  $('form').addEventListener('submit',async e=>{
    e.preventDefault();if(busy)return;const w=WORDS[mode],value=text.value,packed=mode==='dec'&&value.trim()?unpack(value):null;
    const wrong=mode==='enc'?(value?'':w.none):!value.trim()?w.none:packed?'':'Not complete encrypted text. Paste all of it.';
    T.tell(wrong);P.tell(pass.value?'':'Enter a passphrase');
    if(wrong||!pass.value){const f=wrong?text:pass;f.focus();return;}                     // the field reads its own error out
    empty();const me=turn;work(true);announce(w.busy);
    let r;try{r=mode==='enc'?await encrypt(value,pass.value):await decrypt(packed,pass.value);}
    catch{if(me!==turn)return;work(false);put('','The browser could not do this. Try a shorter text.');announce('The browser could not do this. Try a shorter text.');see(box);return;}
    if(me!==turn)return;work(false);                                                      // something was changed meanwhile: this result is no longer wanted
    if(r===null){put('',REFUSED,true);lock(true);jolt();announce(REFUSED);}
    else{put(r,r?'':'The message is empty');lock(mode==='enc');mode==='enc'?drop():spring();announce(w.done);}
    see(box);});

  /* the browser may bring back old field contents: start empty, and leave no passphrase behind */
  addEventListener('pagehide',()=>{pass.value='';P.reveal(false);empty();});            // the result was made with that passphrase
  text.value=pass.value=out.value='';$('[name=mode][value=enc]').checked=true;setMode('enc');
  if(!globalThis.crypto?.subtle){put('','This tool needs a secure page. Open it over https.');for(const f of root.querySelectorAll('.input :is(textarea,input,button)'))f.disabled=true;}
}
