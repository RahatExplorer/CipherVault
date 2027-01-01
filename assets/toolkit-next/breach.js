/* Breach Check, the one tool that asks somebody else. Alone on its page, because only this page may use the network */
import {timesSeen} from './range.js';
import {announcer,field,names,secure,see} from './parts.js';
const root=document.querySelector('#breach'),$=s=>root.querySelector(s),announce=announcer(root),box=$('[data-plate]'),run=$('[data-run]'),answer=$('[data-answer]'),note=$('[data-note]'),pass=$('#br-pass');
const FAILED='Could not check. This says nothing about the password. Check your connection and try again.',NOT='It is not in this list. That does not make it safe or strong.',WAIT=12000;
let now=null;                                                        // the check that is running, if any

function work(on){run.textContent=on?'Checking':'Check';run.setAttribute('aria-disabled',on);box.classList.toggle('busy',on);}
/* count: times seen. null: no answer. undefined: nothing was asked */
function show(count){
  const known=Number.isInteger(count),found=known&&count>0;          // never count>=0: null>=0 is true
  answer.hidden=!known;box.classList.toggle('weak',found);box.classList.toggle('refused',count===null);note.textContent=count===null?FAILED:'';
  const words=found?`Seen ${count.toLocaleString('en')} ${count===1?'time':'times'} in data breaches. Do not use it anywhere.`:known?NOT:'';
  $('[data-verdict]').textContent=found?'Found':known?'Not found':'';$('[data-words]').textContent=words;$('[data-new]').hidden=!found;
  return known?`${found?'Found':'Not found'}. ${words}`:count===null?FAILED:'';}
/* another password: what was asked about the old one no longer counts, also when its answer is still on the way */
function stop(){now?.abort();now=null;work(false);const had=!answer.hidden||note.textContent;show();return had;}
const P=field(pass,{announce,edited(f){f.tell();if(stop())announce('Result cleared');}});

$('form').addEventListener('submit',async e=>{
  e.preventDefault();if(now)return;
  if(!pass.value){P.tell('Enter a password');pass.focus();return;}
  stop();const me=now=new AbortController(),timer=setTimeout(()=>me.abort(),WAIT);work(true);announce('Checking');
  let count=null;try{count=await timesSeen(pass.value,me.signal);}catch{/* no answer: count stays null */}
  clearTimeout(timer);if(now!==me)return;
  now=null;work(false);announce(show(count));see(box);});

/* leave no password behind */
addEventListener('pagehide',()=>{P.set('');P.reveal(false);stop();});
names();P.set('');work(false);show();secure(root,(_,words)=>{note.textContent=words;});
