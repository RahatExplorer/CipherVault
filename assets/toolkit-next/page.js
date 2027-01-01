/* Shows one tool at a time. The address says which one, with the names of the first toolkit, and never holds a text */
import {announcer} from './parts.js';
import {hashing} from './hashing.js';
import {encoder} from './encoder.js';
import {aesVault} from './aes-vault.js';
import {ciphers} from './classic.js';
import {passwords} from './passwords.js';
import {rsaKeys} from './rsa-keys.js';
const $=s=>document.querySelector(s),FIRST='hashing',TOOLS={hashing,encoder,aes:aesVault,ciphers,passwords,rsa:rsaKeys},made={};
/* not built yet: still found in the first toolkit */
const OLD={breach:'Breach Check'};
let shown='';

/* on phones the names are one row that scrolls: bring one to the middle */
function centre(li){li.parentElement.scrollLeft=li.offsetLeft-li.parentElement.offsetWidth/2+li.offsetWidth/2;}
$('.names').addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))centre(e.target.parentElement);});

function show(id){
  shown=id;for(const s of document.querySelectorAll('.tool'))s.hidden=s.id!==id;
  const tool=$('#'+id),name=tool.querySelector('h1').textContent,[href,words]=tool.dataset.learn.split('|'),learn=$('.learn a');
  document.title=name+': CipherVault toolkit';$('.skip').href='#'+id;learn.href='learn.html'+href;learn.textContent=words;
  for(const a of document.querySelectorAll('.names a'))a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  centre($('.names [aria-current]').parentElement);made[id]?.opened?.();
}
function address(first){
  const id=location.hash.slice(1),name=Object.hasOwn(OLD,id)?OLD[id]:'',old=$('[data-old]'),next=Object.hasOwn(TOOLS,id)?id:!id||!shown?FIRST:shown;
  old.href='toolkit.html'+(name?'#'+id:'');$('.others').firstChild.textContent=name?name+' is still in the ':'Other tools are still in the ';$('.others').classList.toggle('asked',!!name);
  if(next===shown)return;
  show(next);
  if(first!==true){scrollTo(0,0);$('#'+next).focus({preventScroll:true});}      // its name is read out, and Tab goes on to its first control
}
for(const [id,start] of Object.entries(TOOLS)){const root=$('#'+id);made[id]=start(root,{announce:announcer(root)});}
addEventListener('hashchange',address);address(true);
