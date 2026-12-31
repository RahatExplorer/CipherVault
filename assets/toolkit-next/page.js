/* What every tool shares: its address, announcements, copying. Nothing is read from or written to storage. */
import {aesVault} from './aes-vault.js';
const $=s=>document.querySelector(s),status=$('[role=status]');

let later=0;
/* one voice for screen readers. Emptied first, so that the same words twice are read twice */
const announce=t=>{clearTimeout(later);status.textContent='';later=setTimeout(()=>status.textContent=t,120);};

/* Copy, with the old way for browsers that refuse the new one */
function copier(button,from){
  let back=0;const reset=()=>{clearTimeout(back);button.textContent='Copy';};
  button.addEventListener('click',async()=>{
    let ok=true;try{await navigator.clipboard.writeText(from.value);}catch{from.select();ok=document.execCommand('copy');button.focus();}
    clearTimeout(back);button.textContent=ok?'Copied':'Not copied';announce(ok?'Copied':'Not copied. Select the text and copy it yourself.');back=setTimeout(reset,2000);});
  return reset;
}

/* the addresses of the first toolkit. A tool that is not built yet is still found there */
const NAMES={hashing:'Hashing',encoder:'Encoder',ciphers:'Ciphers',passwords:'Passwords',rsa:'RSA Keys',breach:'Breach Check'};
function address(){
  const id=location.hash.slice(1),name=Object.hasOwn(NAMES,id)?NAMES[id]:'',line=$('.others'),old=$('[data-old]');
  old.href='toolkit.html'+(name?'#'+id:'');line.firstChild.textContent=name?name+' is still in the ':'Other tools are still in the ';line.classList.toggle('asked',!!name);
}
addEventListener('hashchange',address);address();
$('.names ul').scrollLeft=(e=>e.offsetLeft-e.parentElement.offsetWidth/2+e.offsetWidth/2)($('.names [aria-current]').parentElement);

aesVault($('#aes'),{announce,copier});
