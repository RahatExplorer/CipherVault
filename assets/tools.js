/* ============================================================
   CipherVault — cryptography tools (toolkit page only)
   All operations run client-side via the Web Crypto API.
   ============================================================ */
(function(){
'use strict';
if(!document.querySelector('.console')) return;   // safety: only run on the toolkit page

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const enc = new TextEncoder();
const dec = new TextDecoder();
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms);};}

/* ---------- toast + copy ---------- */
let toastT;
function toast(msg){
  const t=$('#toast'); if(!t) return;
  $('#toastMsg').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show'), 2600);
}
async function copy(text, label){
  if(!text){ toast('Nothing to copy yet'); return; }
  try{ await navigator.clipboard.writeText(text); toast((label||'Copied')+' to clipboard'); }
  catch(e){
    const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta);
    ta.select(); try{document.execCommand('copy');toast('Copied to clipboard');}catch(_){toast('Copy failed');}
    ta.remove();
  }
}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copy($('#'+b.dataset.copy).value,'Result')));

/* ---------- tabs ---------- */
const tabs=$$('.tab');
const LINK={hash:'hashing',encode:'encoder',aes:'aes',cipher:'ciphers',pass:'passwords',rsa:'rsa',breach:'breach'};   // toolkit.html#aes and so on
tabs.forEach(tab=>tab.addEventListener('click',()=>pickTab(tab)));
function pickTab(tab){ selectTab(tab); history.replaceState(null,'','#'+LINK[tab.dataset.tab]); }
function openLinked(){
  const tab=tabs.find(t=>'#'+LINK[t.dataset.tab]===location.hash);
  if(!tab) return;
  selectTab(tab);
  $('.console').scrollIntoView({behavior:'instant',block:'start'});
}
window.addEventListener('hashchange',openLinked);
function selectTab(tab){
  tabs.forEach(t=>t.setAttribute('aria-selected', t===tab));
  $$('.panel').forEach(p=>p.classList.remove('active'));
  $('#p-'+tab.dataset.tab).classList.add('active');
  if(tab.dataset.tab==='rsa' && !rsaKeys[rsaPurpose]) rsaGenerate();
}
$('.tabs').addEventListener('keydown',e=>{
  const i=tabs.indexOf(document.activeElement);
  if(i<0) return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    const n=(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;
    tabs[n].focus(); pickTab(tabs[n]);
  }
});

/* ============================================================
   1. HASHING
   ============================================================ */
const HASH_ALGS=[['MD5*','MD5'],['SHA-1','SHA-1'],['SHA-256','SHA-256'],['SHA-384','SHA-384'],['SHA-512','SHA-512']];
async function sha(algo, buf){
  const h=await crypto.subtle.digest(algo, buf);
  return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
// Tiny MD5 (legacy demo only) — pure JS
function md5(str){
  function rl(n,c){return(n<<c)|(n>>>(32-c));}
  function au(a,b){const l=(a&0xffff)+(b&0xffff),m=(a>>16)+(b>>16)+(l>>16);return(m<<16)|(l&0xffff);}
  function cmn(q,a,b,x,s,t){return au(rl(au(au(a,q),au(x,t)),s),b);}
  function ff(a,b,c,d,x,s,t){return cmn((b&c)|((~b)&d),a,b,x,s,t);}
  function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&(~d)),a,b,x,s,t);}
  function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t);}
  function ii(a,b,c,d,x,s,t){return cmn(c^(b|(~d)),a,b,x,s,t);}
  function tb(s){const n=s.length,b=[];for(let i=0;i<n*8;i+=8)b[i>>5]|=(s.charCodeAt(i/8)&255)<<(i%32);return b;}
  function th(b){let s='';for(let i=0;i<b.length*4;i++)s+=((b[i>>2]>>((i%4)*8+4))&15).toString(16)+((b[i>>2]>>((i%4)*8))&15).toString(16);return s;}
  const utf8=unescape(encodeURIComponent(str));
  let x=tb(utf8);const len=utf8.length*8;
  x[len>>5]|=0x80<<(len%32);x[(((len+64)>>>9)<<4)+14]=len;
  let a=1732584193,b=-271733879,c=-1732584194,d=271733878;
  for(let i=0;i<x.length;i+=16){
    const oa=a,ob=b,oc=c,od=d;
    a=ff(a,b,c,d,x[i],7,-680876936);d=ff(d,a,b,c,x[i+1],12,-389564586);c=ff(c,d,a,b,x[i+2],17,606105819);b=ff(b,c,d,a,x[i+3],22,-1044525330);
    a=ff(a,b,c,d,x[i+4],7,-176418897);d=ff(d,a,b,c,x[i+5],12,1200080426);c=ff(c,d,a,b,x[i+6],17,-1473231341);b=ff(b,c,d,a,x[i+7],22,-45705983);
    a=ff(a,b,c,d,x[i+8],7,1770035416);d=ff(d,a,b,c,x[i+9],12,-1958414417);c=ff(c,d,a,b,x[i+10],17,-42063);b=ff(b,c,d,a,x[i+11],22,-1990404162);
    a=ff(a,b,c,d,x[i+12],7,1804603682);d=ff(d,a,b,c,x[i+13],12,-40341101);c=ff(c,d,a,b,x[i+14],17,-1502002290);b=ff(b,c,d,a,x[i+15],22,1236535329);
    a=gg(a,b,c,d,x[i+1],5,-165796510);d=gg(d,a,b,c,x[i+6],9,-1069501632);c=gg(c,d,a,b,x[i+11],14,643717713);b=gg(b,c,d,a,x[i],20,-373897302);
    a=gg(a,b,c,d,x[i+5],5,-701558691);d=gg(d,a,b,c,x[i+10],9,38016083);c=gg(c,d,a,b,x[i+15],14,-660478335);b=gg(b,c,d,a,x[i+4],20,-405537848);
    a=gg(a,b,c,d,x[i+9],5,568446438);d=gg(d,a,b,c,x[i+14],9,-1019803690);c=gg(c,d,a,b,x[i+3],14,-187363961);b=gg(b,c,d,a,x[i+8],20,1163531501);
    a=gg(a,b,c,d,x[i+13],5,-1444681467);d=gg(d,a,b,c,x[i+2],9,-51403784);c=gg(c,d,a,b,x[i+7],14,1735328473);b=gg(b,c,d,a,x[i+12],20,-1926607734);
    a=hh(a,b,c,d,x[i+5],4,-378558);d=hh(d,a,b,c,x[i+8],11,-2022574463);c=hh(c,d,a,b,x[i+11],16,1839030562);b=hh(b,c,d,a,x[i+14],23,-35309556);
    a=hh(a,b,c,d,x[i+1],4,-1530992060);d=hh(d,a,b,c,x[i+4],11,1272893353);c=hh(c,d,a,b,x[i+7],16,-155497632);b=hh(b,c,d,a,x[i+10],23,-1094730640);
    a=hh(a,b,c,d,x[i+13],4,681279174);d=hh(d,a,b,c,x[i],11,-358537222);c=hh(c,d,a,b,x[i+3],16,-722521979);b=hh(b,c,d,a,x[i+6],23,76029189);
    a=hh(a,b,c,d,x[i+9],4,-640364487);d=hh(d,a,b,c,x[i+12],11,-421815835);c=hh(c,d,a,b,x[i+15],16,530742520);b=hh(b,c,d,a,x[i+2],23,-995338651);
    a=ii(a,b,c,d,x[i],6,-198630844);d=ii(d,a,b,c,x[i+7],10,1126891415);c=ii(c,d,a,b,x[i+14],15,-1416354905);b=ii(b,c,d,a,x[i+5],21,-57434055);
    a=ii(a,b,c,d,x[i+12],6,1700485571);d=ii(d,a,b,c,x[i+3],10,-1894986606);c=ii(c,d,a,b,x[i+10],15,-1051523);b=ii(b,c,d,a,x[i+1],21,-2054922799);
    a=ii(a,b,c,d,x[i+8],6,1873313359);d=ii(d,a,b,c,x[i+15],10,-30611744);c=ii(c,d,a,b,x[i+6],15,-1560198380);b=ii(b,c,d,a,x[i+13],21,1309151649);
    a=ii(a,b,c,d,x[i+4],6,-145523070);d=ii(d,a,b,c,x[i+11],10,-1120210379);c=ii(c,d,a,b,x[i+2],15,718787259);b=ii(b,c,d,a,x[i+9],21,-343485551);
    a=au(a,oa);b=au(b,ob);c=au(c,oc);d=au(d,od);
  }
  return th([a,b,c,d]);
}
async function renderHashes(){
  const txt=$('#hashInput').value;
  const buf=enc.encode(txt);
  $('#hashBytes').textContent=buf.length;
  const box=$('#hashOut'); box.innerHTML='';
  for(const [label,algo] of HASH_ALGS){
    let val;
    try{ val = algo==='MD5' ? md5(txt) : await sha(algo, buf); }
    catch(e){ val='(unavailable)'; }
    const row=document.createElement('div'); row.className='hashline';
    row.innerHTML=`<span class="algo">${label}</span><span class="val">${val}</span>`;
    const btn=document.createElement('button'); btn.className='copy-ico'; btn.setAttribute('aria-label','Copy '+label+' hash');
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>';
    btn.addEventListener('click',()=>copy(val, label));
    row.appendChild(btn); box.appendChild(row);
  }
}
$('#hashInput').addEventListener('input', debounce(renderHashes, 120));

/* ============================================================
   2. ENCODER
   ============================================================ */
let encFmt='base64';
$$('[data-fmt]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed', x===b));
  encFmt=b.dataset.fmt; runEncode();
}));
function toBase64(str){return btoa(unescape(encodeURIComponent(str)));}
function fromBase64(str){return decodeURIComponent(escape(atob(str.trim())));}
function toHex(str){return[...enc.encode(str)].map(b=>b.toString(16).padStart(2,'0')).join(' ');}
function fromHex(str){const h=str.replace(/[^0-9a-fA-F]/g,'');const a=[];for(let i=0;i<h.length;i+=2)a.push(parseInt(h.substr(i,2),16));return dec.decode(new Uint8Array(a));}
function toBin(str){return[...enc.encode(str)].map(b=>b.toString(2).padStart(8,'0')).join(' ');}
function fromBin(str){const parts=str.trim().split(/\s+/);return dec.decode(new Uint8Array(parts.map(p=>parseInt(p,2))));}
function encodeVal(v){
  if(encFmt==='base64')return toBase64(v);
  if(encFmt==='hex')return toHex(v);
  if(encFmt==='url')return encodeURIComponent(v);
  if(encFmt==='binary')return toBin(v);
}
function decodeVal(v){
  if(encFmt==='base64')return fromBase64(v);
  if(encFmt==='hex')return fromHex(v);
  if(encFmt==='url')return decodeURIComponent(v);
  if(encFmt==='binary')return fromBin(v);
}
function runEncode(){try{$('#encOut').value=encodeVal($('#encIn').value);}catch(e){$('#encOut').value='⚠ '+e.message;}}
function runDecode(){try{$('#encOut').value=decodeVal($('#encIn').value);}catch(e){$('#encOut').value='⚠ Invalid '+encFmt+' input';}}
$('#encRun').addEventListener('click',runEncode);
$('#decRun').addEventListener('click',runDecode);
$('#encSwap').addEventListener('click',()=>{const a=$('#encIn'),b=$('#encOut');const t=a.value;a.value=b.value;b.value=t;});
$('#encIn').addEventListener('input',debounce(runEncode,150));

/* ============================================================
   3. AES-GCM VAULT
   ============================================================ */
let aesMode='enc';
$$('[data-aes]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-aes]').forEach(x=>x.setAttribute('aria-pressed', x===b));
  aesMode=b.dataset.aes; syncAesLabels();
}));
function syncAesLabels(){
  const e=aesMode==='enc';
  $('#aesInLbl').textContent=e?'Plaintext':'Ciphertext (Base64)';
  $('#aesOutLbl').textContent=e?'Ciphertext (Base64)':'Plaintext';
  $('#aesBtnLbl').textContent=e?'Encrypt':'Decrypt';
  $('#aesIn').placeholder=e?'Message to encrypt…':'Paste the Base64 blob…';
}
async function deriveKey(pass, salt){
  const base=await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt, iterations:250000, hash:'SHA-256'},
    base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
function b64enc(bytes){let s='';bytes.forEach(b=>s+=String.fromCharCode(b));return btoa(s);}
function b64dec(str){const bin=atob(str.trim());return Uint8Array.from(bin,c=>c.charCodeAt(0));}
async function aesEncrypt(){
  const pass=$('#aesPass').value, msg=$('#aesIn').value;
  if(!pass){toast('Enter a passphrase');return;}
  if(!msg){toast('Enter a message');return;}
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await deriveKey(pass, salt);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, enc.encode(msg)));
  const packed=new Uint8Array(salt.length+iv.length+ct.length);
  packed.set(salt,0);packed.set(iv,16);packed.set(ct,28);
  $('#aesOut').value=b64enc(packed);
}
async function aesDecrypt(){
  const pass=$('#aesPass').value, blob=$('#aesIn').value.trim();
  if(!pass){toast('Enter a passphrase');return;}
  if(!blob){toast('Paste a ciphertext blob');return;}
  try{
    const packed=b64dec(blob);
    const salt=packed.slice(0,16), iv=packed.slice(16,28), ct=packed.slice(28);
    const key=await deriveKey(pass, salt);
    const pt=await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, ct);
    $('#aesOut').value=dec.decode(pt);
  }catch(e){
    $('#aesOut').value='';
    toast('Decryption failed — wrong passphrase or corrupt data');
  }
}
$('#aesRun').addEventListener('click',async function(){
  if(!$('#aesPass').value){toast('Enter a passphrase first');$('#aesPass').focus();return;}
  this.disabled=true; const lbl=$('#aesBtnLbl').textContent; $('#aesBtnLbl').textContent='Working…';
  if(window.CVLoader) window.CVLoader.show(aesMode==='enc'?'Encrypting':'Decrypting');
  try{ aesMode==='enc' ? await aesEncrypt() : await aesDecrypt(); }
  finally{ this.disabled=false; $('#aesBtnLbl').textContent=lbl; if(window.CVLoader) window.CVLoader.hide(); }
});
$('#aesClear').addEventListener('click',()=>{$('#aesIn').value='';$('#aesOut').value='';});
syncAesLabels();

/* ============================================================
   4. CLASSIC CIPHERS
   ============================================================ */
let cipDir='enc';
$$('[data-dir]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-dir]').forEach(x=>x.setAttribute('aria-pressed', x===b));
  cipDir=b.dataset.dir; runCipher();
}));
$('#cipType').addEventListener('change',()=>{
  const t=$('#cipType').value, kf=$('#keyField'), lbl=$('#cipKeyLbl'), key=$('#cipKey');
  const hideKey = (t==='rot13'||t==='atbash');
  kf.style.display=hideKey?'none':'flex';
  if(t==='caesar'){lbl.textContent='Shift (any whole number)';key.value=/^-?\d+$/.test(key.value)?key.value:'3';}
  else if(t==='vigenere'){lbl.textContent='Keyword';key.value=/[a-z]/i.test(key.value)?key.value:'LEMON';}
  else if(t==='xor'){lbl.textContent='Key';key.value='secret';}
  runCipher();
});
function shiftChar(c, n){
  n=((n%26)+26)%26||0;                                              // any whole number: 30 is 4, -3 is 23
  const code=c.charCodeAt(0);
  if(code>=65&&code<=90)return String.fromCharCode((code-65+n)%26+65);
  if(code>=97&&code<=122)return String.fromCharCode((code-97+n)%26+97);
  return c;
}
function caesar(str,n){return str.split('').map(c=>shiftChar(c,n)).join('');}
function atbash(str){return str.split('').map(c=>{
  const code=c.charCodeAt(0);
  if(code>=65&&code<=90)return String.fromCharCode(90-(code-65));
  if(code>=97&&code<=122)return String.fromCharCode(122-(code-97));
  return c;}).join('');}
function vigenere(str,key,dir){
  key=key.replace(/[^a-z]/gi,'');if(!key)return str;
  let ki=0;
  return str.split('').map(c=>{
    if(!/[a-z]/i.test(c))return c;
    let k=key[ki%key.length].toLowerCase().charCodeAt(0)-97;
    if(dir==='dec')k=-k;
    ki++;
    return shiftChar(c,k);
  }).join('');
}
function xorHex(str,key,dir){
  if(!key)return str;
  if(dir==='enc'){
    const bytes=enc.encode(str);
    return [...bytes].map((b,i)=>(b^key.charCodeAt(i%key.length)).toString(16).padStart(2,'0')).join('');
  }else{
    const h=str.replace(/[^0-9a-f]/gi,'');const out=[];
    for(let i=0;i<h.length;i+=2)out.push(parseInt(h.substr(i,2),16)^key.charCodeAt((i/2)%key.length));
    return dec.decode(new Uint8Array(out));
  }
}
function runCipher(){
  const t=$('#cipType').value, v=$('#cipIn').value, k=$('#cipKey').value;
  let out='';
  try{
    if(t==='caesar'){let n=parseInt(k,10)||0;if(cipDir==='dec')n=-n;out=caesar(v,n);}
    else if(t==='rot13'){out=caesar(v,13);}
    else if(t==='atbash'){out=atbash(v);}
    else if(t==='vigenere'){out=vigenere(v,k,cipDir);}
    else if(t==='xor'){out=xorHex(v,k,cipDir);}
  }catch(e){out='⚠ '+e.message;}
  $('#cipOut').value=out;
}
$('#cipRun').addEventListener('click',runCipher);
$('#cipIn').addEventListener('input',debounce(runCipher,150));
$('#cipKey').addEventListener('input',debounce(runCipher,150));

/* ============================================================
   5. PASSWORD STRENGTH + GENERATOR
   ============================================================ */
/* A small estimate, not a proof. It looks for the things people really do (common words, look-alike digits,
   keyboard runs, repeats, years) and finds the cheapest way to build the password from them.
   A checker this small knows few words, so a password can always be weaker than it says. */
const COMMON=('password passwort passwd pass word letmein welcome login admin administrator root guest user default changeme secret master hello '+
  'iloveyou love baby angel princess sunshine shadow dragon monkey football baseball basketball soccer hockey superman batman spiderman starwars pokemon '+
  'michael jennifer jordan jessica ashley daniel andrew joshua matthew thomas robert charlie george hannah michelle nicole anthony william maggie '+
  'summer winter spring autumn january february march april june july august september october november december '+
  'monday tuesday wednesday thursday friday saturday sunday freedom whatever trustno computer internet samsung google facebook amazon apple '+
  'cheese pepper ginger cookie flower banana chocolate orange purple yellow silver golden diamond black white green blue '+
  'killer hunter ranger tiger eagle falcon phoenix buster harley mustang ferrari mercedes corvette yankees liverpool chelsea arsenal barcelona '+
  'london paris berlin america canada india liverpool access server system test temp demo sample company office qwerty azerty abcdef money '+
  'correct horse battery staple correcthorsebatterystaple the and you for not this that with from your have').split(' ');
const RUNS=['abcdefghijklmnopqrstuvwxyz','01234567890','qwertyuiop','asdfghjkl','zxcvbnm','azertyuiop','!@#$%^&*()','qazwsxedcrfvtgbyhnujm','1qaz2wsx3edc4rfv5tgb','1q2w3e4r5t6y7u8i9o0p']
  .flatMap(r=>[r,[...r].reverse().join('')]);
const LOOKALIKE={'0':'o','1':'i','!':'i','3':'e','4':'a','@':'a','5':'s','$':'s','7':'t'};
function cheapest(pw,charBits,depth){
  const n=pw.length, low=Array.from({length:n},(_,i)=>{                // one character in, one out: lower case, without accents
    const c=pw[i].normalize('NFD')[0].toLowerCase(); return c.length===1?c:pw[i]; }).join('');
  const plain=[...Array(n).keys()].map(i=>LOOKALIKE[low[i]]||low[i]).join(''), plainL=plain.replace(/i/g,(c,i)=>low[i]==='1'?'l':c);
  const best=[{bits:0,found:new Set()}];
  const offer=(i,j,bits,kind)=>{ const total=best[i].bits+bits;
    if(!best[j]||total<best[j].bits){ const found=new Set(best[i].found); if(kind)found.add(kind); best[j]={bits:total,found}; } };
  for(let i=0;i<n;i++){
    offer(i,i+1,/[\s._-]/.test(pw[i])&&i?2:charBits);
    for(const w of COMMON){
      const j=i+w.length; if(j>n||w.length<3) continue;
      if([low,plain,plainL].some(t=>t.startsWith(w,i)))
        offer(i,j,8+(pw.slice(i,j)!==low.slice(i,j)?1:0)+(low.startsWith(w,i)?0:1.5), w.length>3?'word':'');
    }
    for(const r of RUNS){ let len=0; while(i+len<n&&r.includes(low.slice(i,i+len+1))) len++; for(let k=3;k<=len;k++) offer(i,i+k,5+Math.log2(k),k>3?'run':''); }
    const rest=pw.slice(i), date=/^(?:(?:0[1-9]|[12]\d|3[01])[./-]?(?:0[1-9]|1[0-2])[./-]?)?(?:19|20)\d\d/.exec(rest);
    if(date){ offer(i,i+date[0].length,date[0].length>4?15:7,'year'); if(date[0].length>4&&/^(?:19|20)\d\d/.test(rest)) offer(i,i+4,7,'year'); }
    // an ordinary-looking word that is not in the list: letters that can be spoken, standing on their own
    const m=/^[A-Za-z][A-Za-z013457@$!]*[A-Za-z]/.exec(rest), before=i&&/\p{L}/u.test(pw[i-1]);
    const other=!before&&/^(?=.*[^\x00-\x7f])\p{L}{2,}/u.exec(rest);   // the same for accents and other alphabets
    if(other) offer(i,i+other[0].length,Math.min(14,2.6*other[0].length)+(other[0]!==other[0].toLowerCase()?1:0));
    if(m&&!before){ const w=m[0], t=plain.slice(i,i+w.length), v=(t.match(/[aeiouy]/g)||[]).length/t.length;
      if((w.length>3||/\s/.test(pw))&&/^[a-z]+$/.test(t)&&w.replace(/[^a-z]/gi,'').length>=w.length*.7&&/^([A-Z]?[^A-Z]+|[^a-z]+)$/.test(w)&&v>=.25&&v<=.7&&!/[^aeiouy]{5}/.test(t))
        offer(i,i+w.length,(w.length<=12?Math.min(14,2.6*w.length):2.6*w.length)+(w!==w.toLowerCase()?1:0)+(/[^a-z]/i.test(w)?2:0)); }
    if(depth<2) for(let size=1;size<=(n-i)/2;size++){                 // the same piece again and again
      const piece=pw.slice(i,i+size); if((piece+piece).indexOf(piece,1)<size) continue;   // itself a repeat of something shorter
      let times=1; while(pw.startsWith(piece,i+times*size)) times++;
      if(times>1&&times*size>=3){ const one=cheapest(piece,charBits,depth+1).bits; for(let k=2;k<=times;k++) if(k*size>=3) offer(i,i+k*size,one+Math.log2(k),k*size>3?'repeat':''); }
    }
  }
  return best[n];
}
function analyze(pw){
  if(!pw)return{bits:0,checks:{}};
  const t=pw.slice(0,72);                                           // longer than this changes nothing in the verdict
  const pool=(/[a-z]/.test(t)?26:0)+(/[A-Z]/.test(t)?26:0)+(/[0-9]/.test(t)?10:0)+(/[^A-Za-z0-9]/.test(t)?33:0);
  const {bits,found}=cheapest(t,Math.log2(pool),0);
  return{bits:Math.round(bits),checks:{len:pw.length>=12,word:!found.has('word'),run:!found.has('run'),repeat:!found.has('repeat'),year:!found.has('year')}};
}
function crackTime(bits){
  const guesses=Math.pow(2,bits)/2;
  const perSec=1e10; // 10B/s offline attacker
  let s=guesses/perSec;
  if(s<1)return'under a second';
  const units=[['years',3.154e7],['days',86400],['hours',3600],['minutes',60],['seconds',1]];
  for(const [name,secs] of units){
    if(s>=secs){const v=s/secs; if(name==='years'&&v>1e6)return'centuries+';const n=Math.round(v);return n.toLocaleString()+' '+(n===1?name.slice(0,-1):name);}
  }
  return'under a second';
}
const CHECK_META=[['len','12 or more characters','Shorter than 12 characters'],['word','No common word found','Contains a common word'],['run','No run like 1234 or qwerty','Contains a run like 1234 or qwerty'],['repeat','No repeats','Repeats itself'],['year','No year or date','Contains a year or date']];
function renderStrength(){
  const pw=$('#pwTest').value;
  const {bits,checks}=analyze(pw);
  const bar=$('#pwBar');
  let pct=Math.min(100, bits/1.1), color, verdict;
  if(bits===0){color='var(--muted)';verdict='—';pct=0;}
  else if(bits<45){color='var(--danger)';verdict='Weak';}
  else if(bits<65){color='var(--warn)';verdict='Fair';}
  else if(bits<90){color='var(--accent-2)';verdict='Strong';}
  else{color='var(--accent)';verdict='Very strong';}
  bar.style.width=pct+'%'; bar.style.background=color;
  $('#pwVerdict').textContent=verdict; $('#pwVerdict').style.color=color;
  $('#pwEntropy').textContent=bits?'about '+bits:0;
  $('#pwCrack').textContent=bits?crackTime(bits):'—';
  const box=$('#pwChecks'); box.innerHTML='';
  if(pw) CHECK_META.forEach(([k,good,poor])=>{
    const ok=checks[k];
    const el=document.createElement('div'); el.className='check'+(ok?' ok':'');
    el.innerHTML=(ok
      ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>'
      :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/></svg>')
      +'<span>'+(ok?good:poor)+'</span>';
    box.appendChild(el);
  });
}
$('#pwTest').addEventListener('input',renderStrength);

const genLen=$('#genLen');
genLen.addEventListener('input',()=>{$('#genLenVal').textContent='length '+genLen.value;});
function generate(){
  let pool='';
  if($('#gU').checked)pool+='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if($('#gL').checked)pool+='abcdefghijklmnopqrstuvwxyz';
  if($('#gN').checked)pool+='0123456789';
  if($('#gS').checked)pool+='!@#$%^&*()-_=+[]{};:,.<>?';
  if(!pool){toast('Select at least one character set');return;}
  const len=parseInt(genLen.value,10);
  const rnd=crypto.getRandomValues(new Uint32Array(len));
  let out='';
  for(let i=0;i<len;i++)out+=pool[rnd[i]%pool.length];
  $('#genOut').value=out;
  $('#pwTest').value=out; renderStrength();
}
$('#genRun').addEventListener('click',generate);

/* ============================================================
   6. RSA (RSA-OAEP encrypt/decrypt · RSA-PSS sign/verify)
   ============================================================ */
let rsaPurpose='enc';
const rsaKeys={enc:null, sig:null};
function pem(b64, label){
  const body=(b64.match(/.{1,64}/g)||[b64]).join('\n');
  return '-----BEGIN '+label+'-----\n'+body+'\n-----END '+label+'-----';
}
async function exportPub(key){const b=await crypto.subtle.exportKey('spki',key);return pem(b64enc(new Uint8Array(b)),'PUBLIC KEY');}
async function exportPriv(key){const b=await crypto.subtle.exportKey('pkcs8',key);return pem(b64enc(new Uint8Array(b)),'PRIVATE KEY');}
function rsaStatus(msg,color){const el=$('#rsaStatus');el.textContent=msg;el.style.color=color||'var(--fg-faint)';}

$$('[data-rsa]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-rsa]').forEach(x=>x.setAttribute('aria-pressed', x===b));
  rsaPurpose=b.dataset.rsa; syncRsa();
  if(!rsaKeys[rsaPurpose]) rsaGenerate();
}));
function syncRsa(){
  const e=rsaPurpose==='enc';
  $('#rsaEncControls').style.display=e?'flex':'none';
  $('#rsaSigControls').style.display=e?'none':'flex';
  $('#rsaInLbl').textContent=e?'Message':'Message to sign';
  $('#rsaOutLbl').textContent=e?'Ciphertext (Base64)':'Signature (Base64)';
  $('#rsaOut').value='';
  rsaStatus('');
  const k=rsaKeys[rsaPurpose];
  $('#rsaPub').value=k?k.pubPem:'';
  $('#rsaPriv').value=k?k.privPem:'';
}
async function rsaGenerate(){
  const btn=$('#rsaGen'); btn.disabled=true; const html=btn.innerHTML; btn.innerHTML='Generating…';
  if(window.CVLoader) window.CVLoader.show('Generating');
  rsaStatus('Generating 2048-bit key pair…');
  try{
    const algo = rsaPurpose==='enc'
      ? {name:'RSA-OAEP', modulusLength:2048, publicExponent:new Uint8Array([1,0,1]), hash:'SHA-256'}
      : {name:'RSA-PSS',  modulusLength:2048, publicExponent:new Uint8Array([1,0,1]), hash:'SHA-256'};
    const usages = rsaPurpose==='enc' ? ['encrypt','decrypt'] : ['sign','verify'];
    const pair=await crypto.subtle.generateKey(algo, true, usages);
    const pubPem=await exportPub(pair.publicKey), privPem=await exportPriv(pair.privateKey);
    rsaKeys[rsaPurpose]={pair, pubPem, privPem};
    $('#rsaPub').value=pubPem; $('#rsaPriv').value=privPem;
    rsaStatus('✓ 2048-bit '+(rsaPurpose==='enc'?'RSA-OAEP':'RSA-PSS')+' key pair ready','var(--accent)');
  }catch(e){ rsaStatus('⚠ Key generation failed: '+e.message,'var(--danger)'); }
  finally{ btn.disabled=false; btn.innerHTML=html; if(window.CVLoader) window.CVLoader.hide(); }
}
$('#rsaGen').addEventListener('click',rsaGenerate);
$('#rsaSwap').addEventListener('click',()=>{const a=$('#rsaIn'),b=$('#rsaOut');const t=a.value;a.value=b.value;b.value=t;});

$('#rsaEncrypt').addEventListener('click',async()=>{
  const k=rsaKeys.enc; if(!k){toast('Generate a key pair first');return;}
  const msg=$('#rsaIn').value; if(!msg){toast('Enter a message');return;}
  try{
    const ct=await crypto.subtle.encrypt({name:'RSA-OAEP'}, k.pair.publicKey, enc.encode(msg));
    $('#rsaOut').value=b64enc(new Uint8Array(ct));
    rsaStatus('Encrypted with the public key.');
  }catch(e){ rsaStatus('⚠ '+(e.name==='OperationError'?'Message too long for a 2048-bit RSA key (max ~190 bytes).':e.message),'var(--danger)'); }
});
$('#rsaDecrypt').addEventListener('click',async()=>{
  const k=rsaKeys.enc; if(!k){toast('Generate a key pair first');return;}
  const blob=$('#rsaIn').value.trim(); if(!blob){toast('Paste a ciphertext blob into the input');return;}
  try{
    const pt=await crypto.subtle.decrypt({name:'RSA-OAEP'}, k.pair.privateKey, b64dec(blob));
    $('#rsaOut').value=dec.decode(pt);
    rsaStatus('✓ Decrypted with the private key.','var(--accent)');
  }catch(e){ rsaStatus('✗ Decryption failed — wrong key or invalid ciphertext.','var(--danger)'); }
});
$('#rsaSign').addEventListener('click',async()=>{
  const k=rsaKeys.sig; if(!k){toast('Generate a key pair first');return;}
  const msg=$('#rsaIn').value; if(!msg){toast('Enter a message to sign');return;}
  try{
    const sig=await crypto.subtle.sign({name:'RSA-PSS', saltLength:32}, k.pair.privateKey, enc.encode(msg));
    $('#rsaOut').value=b64enc(new Uint8Array(sig));
    rsaStatus('Signed. Edit the message, then Verify to see tamper-detection.');
  }catch(e){ rsaStatus('⚠ '+e.message,'var(--danger)'); }
});
$('#rsaVerify').addEventListener('click',async()=>{
  const k=rsaKeys.sig; if(!k){toast('Generate a key pair first');return;}
  const sig=$('#rsaOut').value.trim(); if(!sig){toast('Sign a message first to produce a signature');return;}
  try{
    const ok=await crypto.subtle.verify({name:'RSA-PSS', saltLength:32}, k.pair.publicKey, b64dec(sig), enc.encode($('#rsaIn').value));
    ok ? rsaStatus('✓ Signature valid — message is authentic and untampered.','var(--accent)')
       : rsaStatus('✗ Invalid signature — message was altered or key mismatch.','var(--danger)');
  }catch(e){ rsaStatus('✗ Verification error — signature is malformed.','var(--danger)'); }
});

/* ============================================================
   7. BREACH CHECK (Have I Been Pwned · Pwned Passwords, k-anonymity)
   ============================================================ */
const BR_WARN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
const BR_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>';
async function sha1hex(str){
  const buf=await crypto.subtle.digest('SHA-1', enc.encode(str));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
}
/* Only a real answer counts. The service lists every known ending for the five characters we send, hundreds of them,
   one "35 hex characters:count" per line. A login page, an empty or cut-off reply is not an answer. */
const BR_MIN_LINES=100;
function readRange(text){
  const lines=text.split(/\r?\n/).filter(Boolean);
  if(lines.length<BR_MIN_LINES||!lines.every(l=>/^[0-9A-F]{35}:\d+$/i.test(l))) throw new Error('bad reply');
  return new Map(lines.map(l=>[l.slice(0,35).toUpperCase(),Number(l.slice(36))]));
}
let breachRun=null;                                                 // the check now running, if any
function breachStop(){
  if(breachRun) breachRun.abort();
  breachRun=null;
  const box=$('#breachResult'); box.className='breach-result'; box.innerHTML='';
  $('#breachRun').disabled=false;
}
async function checkBreach(){
  const pw=$('#breachInput').value;
  if(!pw){ toast('Enter a password to check'); return; }
  if(breachRun) return;
  const run=breachRun=new AbortController(), box=$('#breachResult'), btn=$('#breachRun');
  const show=(kind,color,icon,head,text)=>{ box.className='breach-result show'+kind; box.style.borderColor=kind?'':color;
    box.innerHTML='<div class="br-head"'+(kind?'':' style="color:'+color+'"')+'>'+icon+head+'</div>'+(text?'<p>'+text+'</p>':''); };
  btn.disabled=true;
  show('','var(--fg-dim)','','Checking with Have I Been Pwned…','');
  const timer=setTimeout(()=>run.abort(),12000);
  let count=-1;                                                     // below zero: we do not know
  try{
    const hash=await sha1hex(pw);
    const res=await fetch('https://api.pwnedpasswords.com/range/'+hash.slice(0,5),
      {signal:run.signal,redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok) throw new Error('HTTP '+res.status);
    count=readRange(await res.text()).get(hash.slice(5))||0;
  }catch(e){ /* count stays unknown */ }
  clearTimeout(timer);
  if(breachRun!==run) return;                                       // the password was changed meanwhile
  breachRun=null; btn.disabled=false;
  if(count>0) show(' pwned','',BR_WARN,'Found in a breach',
    'This password appears <b>'+count.toLocaleString()+'</b> times in known data breaches, so attackers will try it early. Do not use it anywhere. You can make a new one in the <b>Passwords</b> tab.');
  else if(count===0) show(' safe','',BR_CHECK,'Not found in this list',
    'Have I Been Pwned does not list this password. That does not prove it is strong or that nobody knows it.');
  else show('','var(--warn)',BR_WARN,'The check failed',
    'No usable answer came back from Have I Been Pwned, so this says <b>nothing</b> about your password. Check your connection and try again.');
}
$('#breachInput').addEventListener('input',breachStop);
$('#breachRun').addEventListener('click',checkBreach);
$('#breachInput').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); checkBreach(); } });

/* ---------- init all tools ---------- */
renderHashes(); runEncode(); runCipher(); renderStrength(); generate(); openLinked();
})();
