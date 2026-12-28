/* Page logic: scroll, typing, layout, quality and pausing.
   The opening is in scene.js, the chamber in hall.js, the press cycle in press.js. */
import {canEncrypt,encrypt,fit,Tape,CELLS} from './cipher.js';
import {clamp,mix,lin,glide} from './parts.js';
import {makePanel} from './panel.js';
import {soundSwitch} from './sound.js';
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
root.classList.add('js');

/* ---- one message, two fields: at the door and in the chamber ---- */
const input=$('#msg'),field=$('#m-hashing'),hex=$('.hex'),note=$('.note'),status=$('[role=status]'),SAMPLE=input.placeholder;
const listeners=[],panel=makePanel();let bytes=null,turn=0,say=0,message=SAMPLE,onJob=null,base=null,job=null;
async function seal(text,quiet){
  const me=++turn,out=await encrypt(text);if(me!==turn)return;   // a newer key press won
  bytes=out;hex.replaceChildren(...Array.from(out,b=>Object.assign(document.createElement('i'),{textContent:b.toString(16).padStart(2,'0')})));
  listeners.forEach(f=>f(out));
  clearTimeout(say);if(!quiet)say=setTimeout(()=>status.textContent=`Encrypted. ${out.length} bytes of ciphertext.`,900);
}
let asked=0;
async function print(text,quiet){
  const me=++asked,next=await panel.job(text);if(me!==asked)return;   // only the newest result is ever shown
  if(onJob)onJob(next);                                              // the press decides when colour and count appear
  else{panel.compare(next,quiet?null:base);panel.show(next,true);if(!quiet)base=job;job=next;base=next;}
  if(!quiet){clearTimeout(say);say=setTimeout(()=>status.textContent=panel.words(panel.shown),900);}
}
input.value=field.value='';
const typed=e=>{
  if(!canEncrypt||e.isComposing)return;
  const me=e.target,v=fit(me.value);if(v!==me.value)me.value=v;(me===input?field:input).value=v;
  message=v||SAMPLE;seal(message,!v||me===field);print(message,me===input);
};
for(const f of[input,field]){f.addEventListener('input',typed);f.addEventListener('compositionend',()=>f.dispatchEvent(new Event('input')));f.form.addEventListener('submit',e=>e.preventDefault());}
if(!canEncrypt){input.disabled=field.disabled=true;note.textContent='Encryption needs a secure page. Open this page over https or on localhost.';}
else print(SAMPLE,true);

/* ---- grid overlay ---- */
if(location.hash==='#grid'){const o=document.createElement('div');o.className='grid-overlay';o.innerHTML='<div class="grid">'+'<i></i>'.repeat(+getComputedStyle(root).getPropertyValue('--cols'))+'</div>';document.body.append(o);}

/* ---- 3D or still ---- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');reduce.addEventListener('change',()=>location.reload());
/* without a graphics card the browser would draw this in software, far too slowly: use the still page */
const webgl=()=>{try{
  const gl=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}),i=gl?.getExtension('WEBGL_debug_renderer_info');
  return !!gl&&!/swiftshader|llvmpipe|software|basic render/i.test(i?gl.getParameter(i.UNMASKED_RENDERER_WEBGL):'');
}catch(e){return false;}};
/* too little height for the pinned scene: phones on their side, or strong zoom */
const cramped=()=>innerHeight<(innerWidth<1024?540:500);
screen.orientation?.addEventListener('change',()=>{if(!input.value)location.reload();});
const still=()=>{if(canEncrypt&&!bytes)seal(SAMPLE,true);};
if(reduce.matches||location.hash==='#still'||cramped()||matchMedia('(forced-colors: active)').matches||!webgl())still();else start().catch(e=>{console.warn('3D unavailable, showing the still version',e);root.classList.remove('live','ready','entered');onJob=null;clean();still();});

const clean=()=>$$('.hero,.tool,.pick,.brand,.bar nav,.needle').forEach(e=>e.style.cssText='');

async function start(){
  const [THREE,{buildVault,FOV},{makePost},{buildHall,S,JOIN,AXIS},{Press}]=await Promise.all([import('../vendor/three-0.188.0.min.js'),import('./scene.js'),import('./post.js'),import('./hall.js'),import('./press.js')]);
  const canvas=$('canvas'),track=$('[data-track]'),stage=$('[data-stage]'),hero=$('.hero'),chamber=$('.chamber'),tools=[$('#hashing'),$('#encoder')],pick=$('.pick'),names=$$('.pick a'),needle=$('.needle'),brand=$('.brand'),nav=$('.bar nav');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=true;
  root.classList.add('live');
  const lite=innerWidth<1024||matchMedia('(pointer:coarse)').matches;
  const camera=new THREE.PerspectiveCamera(FOV,1,.1,110),door=new THREE.PerspectiveCamera(),mark=t=>marksT.push([t,Math.round(performance.now())]),marksT=[];mark('three');camera.layers.enable(1);const vault=buildVault(THREE,renderer,lite),post=makePost(THREE,renderer),tape=new Tape();
  await Promise.all([document.fonts.load('600 20px "Martian Mono"','0123456789abcdef'),document.fonts.load('600 20px Archivo'),document.fonts.ready]);
  await new Promise(r=>setTimeout(r));                          // let the page answer between the two big steps
  mark('vault+fonts');const hall=buildHall(THREE,renderer,lite),sound=soundSwitch($('.sound'));let slammed=-9,clock=0;
  mark('hall');const press=new Press(p=>{slammed=clock;panel.show(p.cur,true);sound.slam();});
  const tan=Math.tan(FOV*Math.PI/360);

  /* quality: five levels, only ever goes down. The floor's mirror image is the first thing to go */
  let lastAvg=0,locked=false;
  const LEVELS=[{dpr:.7,aa:0,bloom:false},{dpr:1,aa:2,bloom:true},{dpr:1.25,aa:4,bloom:true},{dpr:1.6,aa:4,bloom:true},{dpr:1.6,aa:4,bloom:true,mirror:true}];
  let level=lite?3:4,W=0,H=0,D=16,off={x:0,y:0},dirty=true,mirror=LEVELS[level].mirror?1:0;const buf=new THREE.Vector2();
  const applyQuality=()=>{const q=LEVELS[level],r=Math.min(devicePixelRatio||1,q.dpr);if(renderer.getPixelRatio()!==r||renderer.domElement.width!==Math.floor(W*r)||renderer.domElement.height!==Math.floor(H*r)||applied!==q.aa+'|'+q.bloom){renderer.setPixelRatio(r);renderer.setSize(W,H,false);renderer.getDrawingBufferSize(buf);post.size(buf.x,buf.y,q.aa,q.bloom);applied=q.aa+'|'+q.bloom;}dirty=true;};let applied='';
  /* one camera for both rooms: "camera" is in the chamber's measure, "door" is the same camera in the vault's */
  const place=(s,mx,my)=>{const p=Math.min(s,1);camera.fov=FOV;vault.pose(camera,p,D,mx,my,hall.endZ());hall.place(camera,s,off.x,off.y,mx,my);
    door.position.copy(camera.position);door.position.y-=AXIS;door.position.z-=JOIN;door.quaternion.copy(camera.quaternion);door.projectionMatrix.copy(camera.projectionMatrix);door.projectionMatrixInverse.copy(camera.projectionMatrixInverse);door.updateMatrixWorld();
    const f=vault.scene.fog;f.near=Math.max(13,door.position.z+6);f.far=f.near+26;};
  /* what has to be drawn from here: the vault until the camera has left the passage, the chamber once the shutter moves */
  const rooms=s=>({vault:door.position.z>-11.3,hall:s>.6});
  function draw(s){
    const r=rooms(s);renderer.toneMappingExposure=mix(1.1,1,glide(s,.66,.88));
    if(r.hall&&mirror>0&&s>.8)hall.C.reflect(camera,buf.x,buf.y);
    if(r.vault&&r.hall)post.render(vault.scene,door,hall.scene,camera,hall.air,camera);else if(r.hall)post.render(hall.scene,camera,hall.air,camera);else if(s>.55)post.render(vault.scene,door,hall.air,camera);else post.render(vault.scene,door);
  }

  /* the page grid places the 3D: door in the focus box and level with the field, machine in the front box */
  let built='',barShift=0,cols=[];
  function resize(){
    W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
    camera.aspect=W/H;const s=stage.getBoundingClientRect(),rel=e=>{const r=e.getBoundingClientRect();return{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height};};
    const f=rel($('[data-focus]')),m=rel(input),bar=$('.bar').offsetHeight,turned=innerWidth<1024;let U,cx,cy,port;
    if(turned){U=Math.max(26,Math.min(f.w/2/3.3,f.h/2/3.6));cx=f.x+f.w/2;cy=f.y+f.h/2;port=(rel($('.send label')).y-6-cy)/U;}   // light starts above the label, not behind it
    else{cy=clamp(m.y+m.h/2,H*.44,H*.6);U=Math.min(f.w/2/3.3,(H-bar)/2/3.7);cx=f.x+f.w/2+U*.15;port=(cx-(m.x+m.w))/U;}
    off={x:cx-W/2,y:cy-H/2};D=H/(2*U*tan);
    const key=[U,port,turned].map(v=>+(+v).toFixed(4)).join();if(key!==built){built=key;vault.layout({U,port:Math.max(4.02,port),turned});}
    hall.layout(W,H,rel($('[data-front]')));hall.reset();
    /* the top bar is on the page's columns at the door and as wide as the chamber inside */
    const wide=(W-Math.min(W-2*parseFloat(getComputedStyle(root).getPropertyValue('--margin')),1344))/2,m2=parseFloat(getComputedStyle(chamber).marginLeft);barShift=turned?0:wide-m2;cols=names.slice(0,6).map(a=>[a.offsetLeft,a.offsetWidth]);
    applyQuality();
  }

  /* bytes on their way */
  const heat=new Float32Array(CELLS);let marks=[];
  const put=o=>{const i=o.k*4;vault.ringData[i]=o.byte;vault.ringData[i+2]=o.off?0:255;heat[o.k]=o.quiet?.01:1;vault.stored.image.data[o.k]=o.byte;vault.stored.needsUpdate=true;
    if(o.k===o.len-1)for(let k=o.len;k<CELLS;k++){vault.ringData[k*4+2]=0;vault.stored.image.data[k]=0;}};
  const send=b=>{marks=[...hex.children];
    if(s0()>.5)for(let k=0;k<CELLS;k++)put({k,byte:b[k]??0,len:b.length,quiet:true,off:k>=b.length});else tape.send(b);wake();};   // inside the chamber nobody sees the door: store at once
  const leave=k=>{const e=marks[k];if(e){e.className='on';requestAnimationFrame(()=>requestAnimationFrame(()=>e.className=''));}};

  /* pointer, hover, keyboard */
  let mx=0,my=0,tx=0,ty=0,p=0,v=0,target=0,first=true;const s0=()=>p;
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2;wake();},{passive:true});
  document.addEventListener('pointerleave',()=>{tx=ty=0;wake();});
  const reach=()=>track.offsetHeight-H,progress=()=>clamp(-track.getBoundingClientRect().top/reach())*S.END;
  /* scroll there in a set time. A wheel, a finger or a key takes over at once */
  let ride=0;const stop=()=>{if(ride){cancelAnimationFrame(ride);ride=0;}};
  const goTo=(q,ms=0)=>{stop();const to=track.offsetTop+reach()*q/S.END;if(!ms)return scrollTo({top:to,behavior:'instant'});const from=scrollY,t0=performance.now();const go=now=>{const t=clamp((now-t0)/ms);scrollTo({top:mix(from,to,glide(t,-.12,1.12)),behavior:'instant'});ride=t<1?requestAnimationFrame(go):0;};ride=requestAnimationFrame(go);};
  for(const e of['wheel','touchstart','pointerdown'])addEventListener(e,stop,{passive:true});
  addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| )/.test(e.key)&&!/INPUT/.test(document.activeElement.tagName))stop();});
  let byKey=false;addEventListener('keydown',e=>byKey=e.key==='Tab');addEventListener('pointerdown',()=>byKey=false);
  hero.addEventListener('focusin',()=>{if(progress()>.02&&byKey)goTo(0);});
  const STOPS=[S.HASH,S.ENC],inView=i=>i?progress()>S.TURN1-.02:progress()>S.IN+.03&&progress()<S.TURN0+.02;
  const visit=i=>goTo(STOPS[i],progress()>.8&&track.getBoundingClientRect().bottom>H-2?1500:0);
  tools.forEach((t,i)=>t.addEventListener('focusin',()=>{if(byKey&&!inView(i))visit(i);}));
  pick.addEventListener('focusin',()=>{if(byKey&&progress()<S.IN+.03)goTo(S.HASH);});
  names.slice(0,2).forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();visit(i);if(byKey||e.detail===0)tools[i].focus({preventScroll:true});}));
  /* links down to the list: say where the visitor landed */
  $$('a[href="#tools"],a[href^="#tool-"]').forEach(a=>a.addEventListener('click',()=>{stop();const to=$(a.hash);requestAnimationFrame(()=>to.focus({preventScroll:true}));}));

  /* ---- the message reaches the press ---- */
  onJob=next=>{
    press.set(next,clock);
    if(press.next!==next)panel.compare(next,press.base);
    panel.show(next,press.printed);if(press.mode==='first'&&!press.printed)panel.hide(true);hall.letters(next.letters);later=clock+.3;wake();};
  press.onTake=next=>{panel.compare(next,press.base);panel.show(next,false);};
  let later=0;

  /* ---- loop: draws only while something changes ---- */
  let raf=0,last=0,visible=true,acc=0,n=0,drawn='',hidden=null,at=-1,ringWas=0,bolted=0;
  const stats=window.__stage={marksT,frames:[],renderer,camera,vault,hall,press,tape,sound,goTo,S,get p(){return p;},get level(){return level;},set level(x){level=x;applyQuality();wake();},get running(){return !!raf;},get mirror(){return mirror;},draws:0,hold:false};
  const show=(e,k)=>{e.style.opacity=k;e.classList.toggle('show',k>.5);};
  function apply(){
    let ringHeat=0;for(const h of heat)ringHeat+=h;ringHeat=Math.min(1,ringHeat/12);
    place(p,mx,my);const r=rooms(p);if(r.vault)vault.update({p:Math.min(p,1),mx,my,tape,ringHeat});
    if(p>.55)hall.update(p,camera,press,mirror,clock-slammed<1.2?clock-slammed:0);
    const h=1-lin(p,.045,.13);hero.style.opacity=h;hero.style.pointerEvents=h>.5?'auto':'none';hero.style.transform=`translateY(${(1-h)*-24}px)`;
    show(tools[0],lin(p,.85,.9)*(1-lin(p,S.TURN0+.01,S.TURN0+.05)));show(tools[1],lin(p,S.TURN1-.06,S.TURN1-.015));show(pick,lin(p,.85,.9));chamber.style.setProperty('--shade',lin(p,.84,.9)*(1-.6*Math.sin(Math.PI*glide(p,S.TURN0,S.TURN1))));
    const x=glide(p,.62,.86)*barShift;brand.style.transform=`translateX(${-x}px)`;nav.style.transform=`translateX(${x}px)`;
    const t=glide(p,S.TURN0,S.TURN1);if(cols.length)needle.style.transform=`translateX(${mix(cols[0][0],cols[1][0],t)}px) scaleX(${mix(cols[0][1],cols[1][1],t)/100})`;
    const now=t>.5?1:0;if(now!==at){at=now;names.forEach((a,i)=>i===now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));}
    if(!press.printed!==hidden&&press.mode==='first'){hidden=!press.printed;panel.hide(hidden);if(!hidden)panel.show(press.cur,true);}
    root.classList.toggle('entered',p>.13&&p<.8);
  }
  function frame(now){
    raf=requestAnimationFrame(frame);const raw=last?now-last:16.7,dt=Math.min(raw,50)/1000;last=now;
    target=progress();
    if(first)p=target;else{const w=11,x=p-target,t=(v+w*x)*dt,e=Math.exp(-w*dt);p=target+(x+t)*e;v=(v-w*t)*e;if(Math.abs(p-target)<4e-5&&Math.abs(v)<4e-4){p=target;v=0;}}
    const ease=(a,b,k)=>Math.abs(b-a)<.0008?b:mix(a,b,1-Math.exp(-dt*k));
    mx=ease(mx,tx,4);my=ease(my,ty,4);const now3=p+','+mx+','+my;   // compared with what is on screen, so the last step is drawn too
    let busy=now3!==drawn||p!==target||mx!==tx||my!==ty||tape.moving||dirty||first;drawn=now3;
    clock+=dt;
    /* the press starts when the message has arrived, and runs back when the visitor leaves */
    if(!press.inside&&p>S.IN)press.inside=true;else if(press.inside&&p<S.OUT)press.inside=false;
    const ram=press.c;if(press.moving){press.step(dt,clock);busy=true;}if(p>.55&&hall.ease(dt))busy=true;if(clock-slammed<1.2)busy=true;
    const mk=LEVELS[level].mirror?1:0;if(mirror!==mk){mirror=ease(mirror,mk,5);busy=true;}
    if(later&&clock>later){later=0;hall.encoder(message);busy=true;}else if(later)busy=true;
    if(sound.on){const a=hall.ringTurn,sp=Math.abs(a-ringWas)/dt;sound.follow(visible?glide(p,.72,.88):0,sp*1.1,press.inside&&press.c<1&&press.c>ram?(press.c-ram)/dt*1.2:0);if(sp>.02)bolted=1;else if(bolted&&sp<.004&&(a<.01||a>.99)){bolted=0;sound.bolt();}ringWas=a;}
    tape.step(dt,vault.reach,leave,put);if(tape.dirty){vault.live.image.data.set(tape.data);vault.live.needsUpdate=true;tape.dirty=false;}
    let warm=false;for(let k=0;k<CELLS;k++)if(heat[k]>0){heat[k]=Math.max(0,heat[k]-dt/.9);vault.ringData[k*4+1]=heat[k]**1.6*255;warm=true;}
    if(warm){vault.ringTex.needsUpdate=true;busy=true;}
    if(!busy){cancelAnimationFrame(raf);raf=0;last=0;acc=n=0;if(sound.on)sound.follow(p>.8?1:0,0,0);return;}
    dirty=false;stats.draws++;stats.frames.push(raw);if(stats.frames.length>900)stats.frames.shift();
    if(!stats.hold){acc+=Math.min(raw,250);n++;}
    if(n===45||(acc>900&&n>=8)){
      const avg=acc/n;acc=n=0;
      /* a drop that changes nothing means the browser caps the frame rate (battery saver): go back and stay */
      if(lastAvg&&avg>lastAvg*.93&&Math.abs(avg-33.3)<2.5){level++;locked=true;lastAvg=0;applyQuality();}
      else if(avg>20&&level>0&&!locked){lastAvg=LEVELS[level].mirror?0:avg;level--;applyQuality();}else lastAvg=0;
    }
    apply();draw(p);
    if(first){first=false;root.classList.add('ready');}
  }
  stats.redraw=()=>{renderer.info.autoReset=false;renderer.info.reset();apply();draw(p);};
  function wake(){if(visible&&!document.hidden&&!raf&&ready){last=0;raf=requestAnimationFrame(frame);}}
  const halt=()=>{if(raf){cancelAnimationFrame(raf);raf=0;last=0;}if(sound.on)sound.follow(0,0,0);};let ready=false;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;visible?wake():halt();}).observe(stage);
  document.addEventListener('visibilitychange',()=>document.hidden?halt():wake());
  addEventListener('scroll',wake,{passive:true});
  canvas.addEventListener('webglcontextlost',()=>{ready=false;halt();onJob=null;root.classList.remove('live','ready','entered');clean();panel.hide(false);panel.show(press.cur,true);});

  vault.drawGlyphs();if(job)press.set(job);hall.letters(press.cur?.letters??[]);resize();hall.encoder(message);
  /* compile and upload everything before the first frame, so scrolling never stalls */
  const tmp=p;for(const q of [0,.3,.55,.58,.7,.8,.95,1.08,1.2]){p=q;press.c=q>.9?2.5:0;apply();if(!q){renderer.setRenderTarget(post.target);await Promise.all([renderer.compileAsync(vault.scene,door),renderer.compileAsync(hall.scene,camera),renderer.compileAsync(hall.air,camera)]);}draw(q);mark(q);await new Promise(r=>setTimeout(r));}
  p=tmp;press.c=0;hidden=null;
  new ResizeObserver(()=>{resize();wake();}).observe(stage);
  ready=true;wake();
  listeners.push(send);if(canEncrypt)setTimeout(()=>bytes?send(bytes):seal(SAMPLE,true),700);
}
