/* The Ciphers dial on the real page, by slider, mouse and finger. Written from what the page should do */
const {open,ready,ok,PHONE}=require('./lib');
const TEXT='Meet me at the north gate at nine, bring the key',LOW='abcdefghijklmnopqrstuvwxyz';
const caesar=(t,n)=>[...t].map(c=>{const i=LOW.indexOf(c.toLowerCase());if(i<0)return c;const m=LOW[(i+n)%26];return c===c.toLowerCase()?m:m.toUpperCase();}).join('');
const read=p=>p.evaluate(()=>{const e=document.querySelector('#ciphers'),r=e.querySelector('input[type=range]');return{n:+r.value,label:+e.querySelector('[data-n]').textContent,out:e.querySelector('[data-out]').textContent,spoken:r.getAttribute('aria-valuetext')};});
const right=(s,n=s.n,t=TEXT)=>s.n===n&&s.label===n&&s.out===caesar(t,n);
const errors=(p,n)=>ok(n+' has no page errors',!p.errs.length,p.errs);
const visit=async p=>{await ready(p);await p.evaluate(()=>__stage.goTo(__stage.spot(3)));await p.waitForTimeout(6500);};
const middle=p=>p.evaluate(()=>{const c=__stage.hall.acts[3].centre().project(__stage.camera),r=document.querySelector('canvas').getBoundingClientRect();return[r.left+(c.x+1)/2*r.width,r.top+(1-c.y)/2*r.height];});
const slider='#ciphers input[type=range]';
const jobs={
 async plain(name,options,hash){const {b,p}=await open(options,hash);await p.waitForTimeout(2500);await p.fill('#m-ciphers','Hello');await p.focus(slider);for(let i=0;i<3;i++)await p.keyboard.press('ArrowRight');const s=await read(p);ok(name+' works without the 3D',right(s,6,'Hello'),s.out);errors(p,name);await b.close();},
 async keys(){const {b,p}=await open();await visit(p);ok('starts at 3',right(await read(p),3));await p.focus(slider);for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight');ok('arrow keys',right(await read(p),7));await p.keyboard.press('End');const s=await read(p);ok('End key',right(s,25));ok('spoken value',s.spoken==='25, A becomes Z',s.spoken);await p.keyboard.press('Home');ok('0 gives the message back',right(await read(p),0));errors(p,'keys');await b.close();},
 async mouse(){const {b,p}=await open();await visit(p);const [x,y]=await middle(p),R=90,seen=[];await p.mouse.move(x+R,y);await p.mouse.down();for(let i=1;i<=36;i++){const a=i*Math.PI/72;await p.mouse.move(x+R*Math.cos(a),y+R*Math.sin(a));await p.waitForTimeout(25);const n=(await read(p)).n;if(n!==seen.at(-1))seen.push(n);}await p.mouse.up();
  const step=seen.slice(1).map((n,i)=>(n-seen[i]+26)%26);ok('mouse drag goes letter by letter',seen.length>4&&step.every(d=>d===step[0]&&(d===1||d===25)),seen.join(','));ok('text follows the drag',right(await read(p)));
  await p.fill('#m-ciphers','Zebra, 9!');const t=await read(p);ok('typed text is shifted',right(t,t.n,'Zebra, 9!'),t.out);await p.evaluate(()=>__stage.goTo(__stage.spot(0)));await p.waitForTimeout(5500);ok('the dial is only held at Ciphers',!await p.evaluate(()=>document.querySelector('.grab').classList.contains('on')));ok('stops drawing',!await p.evaluate(()=>__stage.running));errors(p,'mouse');await b.close();},
 async touch(){const {b,c,p}=await open(PHONE);await visit(p);const cdp=await c.newCDPSession(p),send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]}),[x,y]=await middle(p);
  const drag=async(ax,ay,dx,dy)=>{await send('touchStart',ax,ay);for(let i=1;i<=14;i++){await send('touchMove',ax+dx*i/14,ay+dy*i/14);await p.waitForTimeout(25);}await send('touchEnd');await p.waitForTimeout(900);};
  const y0=await p.evaluate(()=>scrollY);await drag(x-60,y-55,120,0);const s=await read(p);ok('sideways finger turns the dial',s.n!==3&&right(s),s.n);ok('and does not scroll',Math.abs(await p.evaluate(()=>scrollY)-y0)<2);
  await p.waitForTimeout(1500);const air=(await p.evaluate(()=>document.querySelector('.said').textContent)).replace(/\s+/g,'');ok('the message on screen is the shifted one',air===s.out.replace(/\s+/g,''),air);
  await drag(x,y+50,0,-150);const y1=await p.evaluate(()=>scrollY),e=await read(p);ok('up and down scrolls the page',y1-y0>60,y1-y0);ok('and leaves the dial',e.n===s.n,[s.n,e.n]);
  const small=await p.evaluate(()=>[...document.querySelectorAll('#ciphers a,#ciphers input')].map(e=>e.getBoundingClientRect().height).filter(h=>h<43.5));ok('targets are 44 high',!small.length,small);errors(p,'touch');await b.close();}};
Promise.all([jobs.plain('reduced motion',{reducedMotion:'reduce'},''),jobs.plain('still page',{},'#still')]).then(()=>Promise.all([jobs.keys(),jobs.mouse()])).then(jobs.touch).catch(e=>{console.log('FAIL',e.message);process.exit(1);});
