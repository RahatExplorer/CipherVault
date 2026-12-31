/* node headings.js W H : at each of the six machines, reached by its name and by scrolling back, the heading stays clear of the top bar */
const V=require('./lib');const [W,H]=process.argv.slice(2).map(Number);
(async()=>{const b=await V.launch(),p=await V.page(b,{viewport:{width:W,height:H}},true),I=['hashing','encoder','aes','ciphers','passwords','rsa'];
const look=async(i,how)=>{const id=I[i];await p.evaluate(x=>__stage.goTo(x),i?.94+.4*i:.945);await p.waitForTimeout(2300);await p.evaluate(id=>document.querySelector({aes:'#aes [data-open]',rsa:'#rsa [data-right]'}[id]||'x-none')?.click(),id);if(id==='aes'||id==='rsa')await p.waitForTimeout(2600);
 const r=await p.evaluate(id=>{const h=document.querySelector(`#${id} h3`).getBoundingClientRect(),n=[...document.querySelectorAll('.bar,header')].map(e=>e.getBoundingClientRect()).filter(r=>r.height&&r.height<200),bar=Math.max(...n.map(r=>r.bottom));return{bar,top:h.top,shown:h.height>0&&h.bottom<innerHeight,gap:Math.round(h.top-bar)};},id);
 V.ok(`${W}x${H} ${id} ${how}: heading below the bar`,r.bar>30&&r.shown&&r.gap>=0,r);return r.gap;};
const g=[];for(let i=0;i<6;i++)g.push(await look(i,'forwards'));for(let i=5;i>=0;i--)g.push(await look(i,'back'));console.log('space under the bar',g.join(' '));await b.close();})();
