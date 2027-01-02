/* RSA Keys: a pair of keys, and the four things it can do. The shackle is there only for locking and opening; a signature locks nothing */
import {makePair,readKey,tidy,room,bytesOf,unpack,encrypt,decrypt,sign,verify} from './rsa.js';
import {isText} from './encode.js';
import {choice,copier,field,plate,secure,see,shackle} from './parts.js';
const REFUSED='The key does not fit, or the text was changed.',VALID=['Valid','The message is unchanged, and the matching private key signed it.'],INVALID=['Not valid','The message, the signature or the key does not fit.'];
/* next: where the result can go on. text: which text the mode keeps */
const MODES={
  enc:{use:'enc',side:'pub',keeps:'enc',text:'Message',out:'Encrypted text',run:'Encrypt',busy:'Encrypting',next:['dec','Decrypt this'],help:'Up to 190 bytes (2048-bit key)',done:'Encrypted. The text is ready to copy.'},
  dec:{use:'enc',side:'priv',keeps:'dec',text:'Encrypted text',out:'Message',run:'Decrypt',busy:'Decrypting',next:['enc','Encrypt this'],help:'',done:'Opened. The message is ready.'},
  sign:{use:'sig',side:'priv',keeps:'msg',text:'Message',out:'Signature',run:'Sign',busy:'Signing',next:['verify','Verify this'],help:'Signing does not hide the message',done:'Signed. The signature is ready to copy.'},
  verify:{use:'sig',side:'pub',keeps:'msg',text:'Message',out:'Result',run:'Verify',busy:'Verifying',help:''}};
const HELP={enc:{pub:'Share it. It encrypts',priv:'Keep secret. It decrypts'},sig:{pub:'Share it. It verifies',priv:'Keep secret. It signs'}};

export function rsaKeys(root,{announce}){
  const $=s=>root.querySelector(s),result=plate(root,announce),{box,out,put}=result,bar=shackle(box),run=$('[data-run]'),next=$('[data-next]'),maker=$('[data-make]'),pairBox=$('.keys'),answer=$('[data-answer]'),sure=$('[data-sure]');
  const kept={enc:'',dec:'',msg:''},keys={enc:{pub:'',priv:'',turn:0},sig:{pub:'',priv:'',turn:0}};
  let mode='enc',turn=0,busy=false,open=false;
  const now=()=>keys[MODES[mode].use];

  function empty(){turn++;work(false);ask(false);if(result.full||!answer.hidden){put('');verdict();announce('Result cleared');}next.disabled=true;bar.lock(mode==='dec');}
  function work(on){busy=on;const w=MODES[mode];run.textContent=on?w.busy:w.run;box.classList.toggle('busy',on);hold();}
  /* no work without keys: while they are made the button waits. Not disabled for the browser, so that it keeps the focus */
  const hold=()=>run.setAttribute('aria-disabled',busy||!!now().making);
  /* the answer of Verify: a word as large as in Breach Check, and what it means */
  function verdict(words){answer.hidden=!words;box.classList.toggle('weak',words===INVALID);$('[data-verdict]').textContent=words?.[0]??'';$('[data-words]').textContent=words?.[1]??'';}

  /* ---- the fields. The private key has two: one line of dots, and the whole key after Show ---- */
  const edited=f=>{f.tell();empty();},T=field($('#rsa-text'),{edited,announce}),S=field($('#rsa-sig'),{edited,announce});
  const typed=side=>f=>{const k=now();k[side]=f.input.value;k.turn++;k.making=null;k.dear=true;draw();edited(f);};           // a key of one's own wins over one still being made
  const pub=field($('#rsa-pub'),{edited:typed('pub'),announce}),dots=field($('#rsa-priv'),{edited:typed('priv'),announce}),whole=field($('#rsa-priv-open'),{edited:typed('priv'),announce});
  const keyField=side=>side==='pub'?pub:open?whole:dots;
  /* a key is replaced as a whole, so the first click or Tab selects it all */
  for(const f of [pub,dots,whole])f.input.addEventListener('focus',()=>requestAnimationFrame(()=>{if(document.activeElement===f.input)f.input.select();}));
  const copies={pub:$('[data-copy-pub]'),priv:$('[data-copy-priv]')},reset={pub:copier(copies.pub,pub.input,announce,()=>tidy(now().pub)),priv:copier(copies.priv,dots.input,announce,()=>tidy(now().priv))};
  const show=$('[data-show-key]');
  show.addEventListener('click',()=>{open=!open;draw();});

  /* the keys as they are now */
  function draw(){
    const k=now(),help=HELP[MODES[mode].use],put=(e,v)=>{if(e.value!==v)e.value=v;};
    put(pub.input,k.pub);put(dots.input,open?'':k.priv);put(whole.input,open?tidy(k.priv):'');
    dots.input.hidden=open;whole.input.hidden=!open;$('#rsa-priv-label').htmlFor=open?'rsa-priv-open':'rsa-priv';
    show.firstChild.textContent=open?'Hide':'Show';show.setAttribute('aria-controls',open?'rsa-priv-open':'rsa-priv');
    pub.usual=help.pub;dots.usual=whole.usual=help.priv;
    for(const side of ['pub','priv'])copies[side].hidden=!k[side];
    maker.textContent=k.making?'Making keys':k.pub||k.priv?'Make new keys':'Make keys';maker.setAttribute('aria-disabled',!!k.making);pairBox.classList.toggle('making',!!k.making);hold();}
  const calm=()=>{for(const f of [T,S,pub,dots,whole])f.tell();};

  /* ---- making keys: the old ones go at once, so that nobody copies them by mistake ---- */
  function make(){
    const use=MODES[mode].use,k=keys[use];if(k.making)return;
    const me=++k.turn;k.pub=k.priv='';k.made=true;k.dear=false;open=false;reset.pub();reset.priv();empty();
    k.making=(async()=>{let r=null;try{r=await makePair(use);}catch{/* said below */}
      if(me!==k.turn)return;k.making=null;if(r)Object.assign(k,r);
      if(now()!==k)return;draw();calm();
      if(!r)pub.tell('The browser could not make keys');announce(r?'New keys ready':'The browser could not make keys');})();
    draw();calm();announce('Making keys');}
  /* dear: keys that were put in, copied or used. Losing them can hurt, so the page asks. Fresh ones are replaced at once */
  function ask(on){sure.hidden=!on;maker.hidden=on;$('#rsa-pair').hidden=on;}
  maker.addEventListener('click',()=>{const k=now();if(k.dear&&(k.pub||k.priv)&&!k.making){ask(true);$('[data-no]').focus();}else make();});
  $('[data-yes]').addEventListener('click',()=>{make();maker.focus();});
  const keep=()=>{ask(false);maker.focus();};$('[data-no]').addEventListener('click',keep);sure.addEventListener('keydown',e=>{if(e.key==='Escape')keep();});
  for(const e of Object.values(copies))e.addEventListener('click',()=>{now().dear=true;});
  for(const f of [pub,whole])f.input.addEventListener('copy',()=>{now().dear=true;});

  /* ---- the four modes ---- */
  function setMode(m){
    kept[MODES[mode].keeps]=T.input.value;mode=m;const w=MODES[m];T.set(kept[w.keeps]);
    for(const e of root.querySelectorAll('[data-only]'))e.hidden=e.dataset.only!==m;
    $('[data-text-label]').textContent=w.text;$('[data-out-label]').textContent=w.out;T.input.classList.toggle('mono',m==='dec');out.classList.toggle('mono',m!=='dec');
    root.classList.toggle('plain',w.use==='sig');out.hidden=m==='verify';
    next.hidden=!w.next;if(w.next)next.textContent=w.next[1];
    T.usual=w.help;draw();calm();reset.pub();reset.priv();empty();root.dataset.mode=m;if(!now().made&&!root.hidden)first();}
  const first=()=>{const k=now();if(!k.made&&!k.pub&&!k.priv)make();};                                             // as before: the first look at a purpose makes its keys
  const radios=[...root.querySelectorAll('[name=rsa-mode]')];for(const r of radios)r.addEventListener('change',()=>setMode(choice(root,'rsa-mode')));
  /* the result goes on to the opposite job */
  next.addEventListener('click',()=>{
    const value=out.value,[to]=MODES[mode].next;if(!value)return;
    if(to==='verify')S.set(value);else kept[to]=value;
    radios.find(r=>r.value===to).checked=true;setMode(to);run.focus({preventScroll:true});announce(MODES[to].run+': the text is filled in');});

  /* ---- the action ---- */
  $('form').addEventListener('submit',async e=>{
    e.preventDefault();if(busy||now().making)return;const w=MODES[mode],text=T.input.value,sealed=mode==='dec'?unpack(text):mode==='verify'?unpack(S.input.value):null;
    empty();const me=turn;work(true);
    const k=await readKey(now()[w.side],w.use,w.side);if(me!==turn)return;
    const size=mode==='enc'&&k.key?bytesOf(text).length:0,K=keyField(w.side);
    const wrong=[[T,mode==='dec'?(!text.trim()?'Paste the encrypted text':sealed?'':'Not complete encrypted text. Paste all of it.'):!text?'Enter a message':size>room(k.size)?`Too long: ${size} of ${room(k.size)} bytes`:''],
      [S,mode!=='verify'?'':!S.input.value.trim()?'Paste the signature':sealed?'':'Not a complete signature. Paste all of it.'],[K,k.wrong||'']];
    for(const [f,words] of wrong)f.tell(words);
    const bad=wrong.find(x=>x[1]);if(bad){work(false);bad[0].input.focus();return;}                                   // the field reads its own error out
    announce(w.busy);let r;
    try{r=mode==='enc'?await encrypt(text,k.key):mode==='dec'?await decrypt(sealed,k.key):mode==='sign'?await sign(text,k.key):await verify(text,sealed,k.key);}
    catch{if(me!==turn)return;work(false);K.tell(`Not a working ${w.side==='pub'?'public':'private'} key`);K.input.focus();return;}
    if(me!==turn)return;work(false);if(r)now().dear=true;
    if(mode==='verify'){const v=r?VALID:INVALID;verdict(v);announce(v.join('. '));}
    else if(r===null){put('',REFUSED,true);bar.lock(true);bar.jolt();announce(REFUSED);}
    else if(mode==='dec'&&!isText(r)){put('','Opened, but this is not text.');bar.lock(false);bar.spring();announce('Opened, but this is not text.');}
    else{
      const words=mode==='dec'?new TextDecoder().decode(r):r;put(words,words?'':'The message is empty');next.disabled=!words;
      if(mode==='enc'){bar.lock(true);bar.drop();}if(mode==='dec'){bar.lock(false);bar.spring();}announce(w.done);}
    see(box);});

  /* leave no key behind, and no result that was made with one */
  function forget(){for(const k of Object.values(keys)){k.turn++;k.pub=k.priv='';k.making=null;k.made=k.dear=false;}open=false;draw();empty();}
  addEventListener('pagehide',forget);
  addEventListener('pageshow',e=>{if(e.persisted&&!root.hidden)first();});
  T.set('');S.set('');radios[0].checked=true;const safe=secure(root,put);setMode('enc');
  return{opened(){if(safe)first();}};
}
