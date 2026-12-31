/* Passwords: how hard one is to guess, while it is typed, and a generator */
import {analyze,crackTime,verdict,generate,SETS,CHECK_META} from './strength.js';
import {choice,field,live,plate,see,still} from './parts.js';

export function passwords(root,{announce}){
  const $=s=>root.querySelector(s),pass=$('#pw-text'),len=$('#pw-length'),sets=[...root.querySelectorAll('[data-set]')],box=$('[data-plate]'),help=$('#pw-sets-help');let mode='test';

  /* ---- test ---- */
  const checks=CHECK_META.map(([id,good,poor])=>{const li=document.createElement('li');$('[data-checks]').append(li);return{id,good,poor,li};});
  const result=live(box,{size:()=>0,work:()=>analyze(pass.value),show({bits,checks:c}){
    const any=!!pass.value,word=any?verdict(bits):'';
    $('[data-strength]').hidden=!any;if(!any)return;
    $('[data-verdict]').textContent=word;$('[data-bits]').textContent=`About ${bits} ${bits===1?'bit':'bits'}`;$('[data-time]').textContent=crackTime(bits);
    const bar=$('[data-meter]');bar.style.transform=`scaleX(${Math.min(100,bits/1.1)/100})`;box.classList.toggle('weak',word==='Weak');
    for(const x of checks){x.li.textContent=c[x.id]?x.good:x.poor;x.li.className=c[x.id]?'good':'';}
    announce(`${word}. ${$('[data-bits]').textContent}`,900);}});
  const f=field(pass,{announce,edited:()=>result.go()});

  /* ---- generate ---- */
  const out=plate(root,announce);
  function wrong(on){help.textContent=on?'Choose at least one':'';for(const s of sets)on?s.setAttribute('aria-invalid','true'):s.removeAttribute('aria-invalid');}
  function make(){
    const pool=sets.filter(s=>s.checked).map(s=>SETS[s.dataset.set]).join('');
    if(!pool){out.put('');wrong(true);sets[0].focus();announce('Choose at least one');return false;}
    out.put(generate(pool,+len.value));
    if(!still())$('.window').animate({opacity:[1,0]},{duration:300,pseudoElement:'::before'});        // new bytes were made
    return true;}
  /* another setting: the password on the plate was made with the old one */
  function changed(){$('[data-length]').textContent=len.value;wrong(false);if(out.full){out.put('');announce('Password cleared',600);}}
  len.addEventListener('input',changed);for(const s of sets)s.addEventListener('change',changed);
  $('#pw-form').addEventListener('submit',e=>{e.preventDefault();if(mode==='make'&&make()){announce('New password ready');see(box);}});

  function setMode(m){
    mode=m;for(const e of root.querySelectorAll('[data-only]'))e.hidden=e.dataset.only!==m;$('[data-out-label]').textContent=m==='test'?'Strength':'Password';
    if(m==='make'){wrong(false);if(sets.some(s=>s.checked))make();else out.put('');}else{out.put('');result.go();}}
  for(const r of root.querySelectorAll('[name=pw-mode]'))r.addEventListener('change',()=>setMode(choice(root,'pw-mode')));
  /* leave no password behind */
  addEventListener('pagehide',()=>{f.set('');f.reveal(false);out.put('');result.go();});
  f.set('');len.value=20;for(const s of sets)s.checked=true;changed();setMode('test');
}
