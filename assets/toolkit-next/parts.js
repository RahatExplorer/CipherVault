/* What the tools share: announcements, fields, copying, the plate, and results that follow the typing.
   Nothing is read from or written to storage. */
const calm=matchMedia('(prefers-reduced-motion: reduce)'),status=document.querySelector('[role=status]');
export const still=()=>calm.matches;

/* one voice for screen readers. Emptied first, so that the same words twice are read twice. A hidden tool stays silent */
let later=0;
export const announcer=root=>(words,wait=120)=>{if(root.hidden)return;clearTimeout(later);status.textContent='';later=setTimeout(()=>status.textContent=words,wait);};

/* Copy, with the old way for browsers that refuse the new one. read() gives null while a newer result is on its way */
export function copier(button,from,announce,read=()=>from.value){
  const word=button.firstChild;let back=0;const reset=()=>{clearTimeout(back);word.textContent='Copy';};
  button.addEventListener('click',async()=>{
    const text=read();if(text===null)return;
    let ok=true;try{await navigator.clipboard.writeText(text);}catch{from.select?from.select():getSelection().selectAllChildren(from);ok=document.execCommand('copy');button.focus();}
    clearTimeout(back);word.textContent=ok?'Copied':'Not copied';announce(ok?'Copied':'Not copied. Select the text and copy it yourself.');back=setTimeout(reset,2000);});
  return reset;
}

/* a field with its line of help. An error takes the place of the help, so nothing moves. Clear and Show belong to the field */
export function field(input,{edited,announce}){
  const box=input.closest('.field'),help=box.querySelector('.help'),clear=box.querySelector('[data-clear]'),show=box.querySelector('[data-show]');
  const f={input,usual:help.textContent,
    tell(words=''){help.textContent=words||f.usual;help.classList.toggle('bad',!!words);words?input.setAttribute('aria-invalid','true'):input.removeAttribute('aria-invalid');},
    set(value){input.value=value;f.sync();},
    sync(){if(clear)clear.hidden=!input.value;},
    reveal(on){input.type=on?'text':'password';show.firstChild.textContent=on?'Hide':'Show';}};
  input.addEventListener('input',()=>{f.sync();edited(f);});
  clear?.addEventListener('click',()=>{f.set('');edited(f);input.focus();announce('Cleared');});
  show?.addEventListener('click',()=>f.reveal(input.type==='password'));
  return f;
}

/* the steel plate with one text in its window: a result, or the reason why there is none */
export function plate(root,announce,ready=()=>true){
  const box=root.querySelector('[data-plate]'),out=box.querySelector('textarea'),note=box.querySelector('[data-note]'),copy=box.querySelector('[data-copy]'),uncopy=copier(copy,out,announce,()=>ready()?out.value:null);
  /* browsers show only the line with the caret when Tab gets here: show the whole window */
  out.addEventListener('keyup',e=>{if(e.key==='Tab')out.scrollIntoView({block:'nearest'});});
  return{box,out,
    put(value,words='',refused=false){out.value=value;out.scrollTop=0;note.textContent=words;box.classList.toggle('refused',refused);copy.hidden=!value;uncopy();},
    get full(){return!!(out.value||note.textContent);}};
}
/* the shackle on a plate that really locks something. lock() puts it where it belongs; the three moves go from where it was to there */
export function shackle(box){
  if(!box.querySelector('.shackle'))box.prepend(document.querySelector('.shackle').cloneNode(true));
  const bar=box.querySelector('.shackle g'),UP=-46;
  const move=(frames,ms)=>{if(!still())bar.animate(frames.map(([y,offset,easing,x=0])=>({transform:`translate(${x}px,${y}px)`,offset,easing})),{duration:ms});};
  return{
    lock(on){for(const a of bar.getAnimations())a.cancel();box.classList.toggle('locked',on);},
    drop:()=>move([[UP,0,'cubic-bezier(.6,0,1,.6)'],[0,.5,'ease-out'],[-6,.68,'ease-in'],[0,.86],[0,1]],400),
    spring:()=>move([[0,0,'cubic-bezier(.2,.7,.3,1)'],[UP-7,.5,'ease-in-out'],[UP+3,.76,'ease-in-out'],[UP,1]],450),
    jolt:()=>move([[0,0,'ease-out'],[-9,.16,'ease-in',1],[0,.34,'ease-out',-1],[-6,.54,'ease-in',1],[0,.72],[0,1]],450)};
}
/* browsers give their cryptography only to secure pages */
export function secure(root,put){
  if(globalThis.crypto?.subtle)return true;
  put('','This tool needs a secure page. Open it over https.');for(const f of root.querySelectorAll('.input :is(textarea,input,button)'))f.disabled=true;return false;
}
/* where the result of a button is out of sight, mostly on phones, it comes into view */
export function see(box){const w=box.querySelector('.window').getBoundingClientRect(),r=box.getBoundingClientRect();if(w.top<0||w.top>innerHeight-140)box.scrollIntoView({block:w.top<0||r.height>innerHeight-40?'start':'end',behavior:still()?'instant':'smooth'});}

/* A result that follows the typing. work() gives it, at once or as a promise; show() puts it on the page.
   Short text is done in the same moment. For long text the old result goes away first, and the work waits for a pause in the typing.
   While .busy is set the old result cannot be seen or copied. */
const LONG=20000;
export function live(box,{size,work,show,working}){
  let turn=0,wait=0,slow=0,ready=false;const busy=on=>{box.classList.toggle('busy',on);working?.(on);};
  async function go(){
    const me=++turn;clearTimeout(wait);clearTimeout(slow);ready=false;
    if(size()>LONG){busy(true);await new Promise(done=>wait=setTimeout(done,150));}
    else slow=setTimeout(()=>busy(true),60);
    let r=work();if(r?.then)r=await r;if(me!==turn)return;
    clearTimeout(slow);busy(false);ready=true;show(r);}
  return{go,ready:()=>ready};
}
/* on phones the names of the tools are one row that scrolls: the open one stands in the middle, and so does one with the focus */
export function names(){
  const nav=document.querySelector('.names'),middle=li=>{li.parentElement.scrollLeft=li.offsetLeft-li.parentElement.offsetWidth/2+li.offsetWidth/2;},centre=()=>middle(nav.querySelector('[aria-current]').parentElement);
  nav.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))middle(e.target.parentElement);});
  if(nav.querySelector('[aria-current]'))centre();
  return centre;
}
/* the choice made in a set of radio buttons */
export const choice=(root,name)=>root.querySelector(`[name=${name}]:checked`).value;
