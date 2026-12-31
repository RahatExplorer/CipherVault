/* the ending: every character stands above its own bytes, also accents, Bangla and emoji */
require('../base');const {chromium}=require('playwright-core');const ok=(n,v,x='')=>console.log(v?'pass':'FAIL',n,x);(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
const U=process.env.BASE+'/home-next';const T={sample:null,typed:'Bring 7 lamps at dusk',accents:'Zoë naïve café',bangla:'বাংলা ভাষা',emoji:'Hi 👩‍👩‍👧 👍🏽 ok'};
const jobs=[async()=>{const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(U+'#still');await p.waitForTimeout(1500);const line=p.locator('[data-line]');
 for(const k in T){if(T[k])await p.fill('#m-hashing',T[k]);await line.scrollIntoViewIfNeeded();await p.waitForTimeout(k==='sample'?800:1800);
  const r=await p.evaluate(()=>{const q=[...document.querySelectorAll('.cell')].map(c=>{const t=c.querySelector('.ch').textContent,s=c.querySelector('small'),w=c.getBoundingClientRect(),f=c.querySelector('.ch').getBoundingClientRect();const L=[...s.children].map(i=>i.getBoundingClientRect());return{t,n:s.children.length,want:new TextEncoder().encode(t).length,over:Math.max(...L.map(x=>x.right))-w.right,cut:f.width-w.width};});return{q,side:document.documentElement.scrollWidth-innerWidth,plain:document.querySelector('[data-plain]').textContent};});
  ok('bytes under every character, '+k,r.q.every(c=>c.n===c.want&&c.over<1),JSON.stringify(r.q.slice(0,9).map(c=>c.t+c.n)));ok('nothing overlaps or runs off, '+k,r.side<=0&&r.q.every(c=>c.cut<1.5),r.q.filter(c=>c.cut>=1.5).map(c=>c.t+c.cut.toFixed(1)).join());if(T[k])ok('one text everywhere, '+k,r.plain===T[k]);
  }}];
await Promise.all(jobs.map(f=>f()));await b.close();})();
