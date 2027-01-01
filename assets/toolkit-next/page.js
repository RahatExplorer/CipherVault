/* Shows one tool at a time. The address says which one, with the names of the first toolkit, and never holds a text */
import {announcer,names} from './parts.js';
import {hashing} from './hashing.js';
import {encoder} from './encoder.js';
import {aesVault} from './aes-vault.js';
import {ciphers} from './classic.js';
import {passwords} from './passwords.js';
import {rsaKeys} from './rsa-keys.js';
const $=s=>document.querySelector(s),FIRST='hashing',TOOLS={hashing,encoder,aes:aesVault,ciphers,passwords,rsa:rsaKeys},made={};
let shown='';

function show(id){
  shown=id;for(const s of document.querySelectorAll('.tool'))s.hidden=s.id!==id;
  const tool=$('#'+id),name=tool.querySelector('h1').textContent,[href,words]=tool.dataset.learn.split('|'),learn=$('.learn a');
  document.title=name+': CipherVault toolkit';$('.skip').href='#'+id;learn.href='learn.html'+href;learn.textContent=words;
  for(const a of document.querySelectorAll('.names a'))a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  centre();made[id]?.opened?.();
}
function address(first){
  const id=location.hash.slice(1);if(id==='breach'){location.replace('breach-next.html');return;}                       // it has its own page, as the only one that uses the network
  const next=Object.hasOwn(TOOLS,id)?id:!id||!shown?FIRST:shown;
  if(next===shown)return;
  show(next);
  if(first!==true){scrollTo(0,0);$('#'+next).focus({preventScroll:true});}      // its name is read out, and Tab goes on to its first control
}
const centre=names();
for(const [id,start] of Object.entries(TOOLS)){const root=$('#'+id);made[id]=start(root,{announce:announcer(root)});}
addEventListener('hashchange',address);address(true);
