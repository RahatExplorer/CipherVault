/* toolkit: Caesar with any whole shift, and Generate leaves the tested password alone */
require('../base');const {chromium}=require('playwright-core');const ok=(n,v,x='')=>console.log(v?'pass':'FAIL',n,x);
const ref=(t,n)=>[...t].map(c=>{const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ',b=a.toLowerCase(),s=a.includes(c)?a:b.includes(c)?b:'';if(!s)return c;let i=s.indexOf(c),k=Number(((BigInt(n)%26n)+26n)%26n);return s[(i+k)%26];}).join('');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.env.BASE+'/old/toolkit.html#ciphers');await p.waitForTimeout(500);const T='Attack at Dawn, Zebra & xyz! é 9';
const run=async(txt,k,d)=>{await p.click(`[data-dir=${d}]`);await p.fill('#cipKey',String(k));await p.fill('#cipIn',txt);await p.click('#cipRun');return p.inputValue('#cipOut');};
for(const k of['0','3','25','26','30','100','999','-1','-3','-26','-30','-1000','123456789012345678901234567890']){const e=await run(T,k,'enc'),r=/^-?\d{1,15}$/.test(k)?ref(T,k):null,back=await run(e,k,'dec');ok('shift '+k,(r===null||e===r)&&back===T,e);}
await p.fill('#cipKey','-5');await p.selectOption('#cipType','rot13');await p.selectOption('#cipType','caesar');ok('a negative shift survives a change of cipher',await p.inputValue('#cipKey')==='-5');
await p.selectOption('#cipType','vigenere');await p.fill('#cipKey','LEMON');const v=await run('ATTACKATDAWN','LEMON','enc');ok('Vigenere unchanged',v==='LXFOPVEFRNHR'&&await run(v,'LEMON','dec')==='ATTACKATDAWN',v);
await p.goto(process.env.BASE+'/old/toolkit.html?x#passwords');await p.waitForTimeout(500);ok('example password is still there after loading',await p.inputValue('#pwTest')==='Tr0ub4dour&3');
await p.fill('#pwTest','my own test 42');const V=await p.textContent('#pwEntropy'),g0=await p.inputValue('#genOut');await p.click('#genRun');const g1=await p.inputValue('#genOut');ok('Generate makes a new one',g1&&g1!==g0&&g1.length===20,g1);ok('and leaves the tested one and its score alone',await p.inputValue('#pwTest')==='my own test 42'&&await p.textContent('#pwEntropy')===V);
ok('no errors',!errs.length,errs);await b.close();})();
