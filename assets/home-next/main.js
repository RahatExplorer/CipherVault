/* Page logic: scroll, typing, layout, quality and pausing. The scene itself is in scene.js. */
import {canEncrypt,encrypt,fit,Tape,CELLS} from './cipher.js';
import {clamp,mix,lin,glide} from './parts.js';
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
root.classList.add('js');

/* ---- message: encrypt while typing ---- */
const input=$('#msg'),hex=$('.hex'),note=$('.note'),status=$('[role=status]'),SAMPLE=input.placeholder;
const listeners=[];let bytes=null,turn=0,say=0;
async function seal(text,quiet){
  const me=++turn,out=await encrypt(text);if(me!==turn)return;   // a newer key press won
  bytes=out;hex.replaceChildren(...Array.from(out,b=>Object.assign(document.createElement('i'),{textContent:b.toString(16).padStart(2,'0')})));
  listeners.forEach(f=>f(out));
  clearTimeout(say);if(!quiet)say=setTimeout(()=>status.textContent=`Encrypted. ${out.length} bytes of ciphertext.`,900);
}
input.value='';
input.addEventListener('input',e=>{
  if(!canEncrypt||e.isComposing)return;
  const v=fit(input.value);if(v!==input.value)input.value=v;
  seal(v||SAMPLE,!v);
});
input.addEventListener('compositionend',()=>input.dispatchEvent(new Event('input')));
$('.send').addEventListener('submit',e=>e.preventDefault());
if(!canEncrypt){input.disabled=true;note.textContent='Encryption needs a secure page. Open this page over https or on localhost.';}

/* ---- grid overlay ---- */
if(location.hash==='#grid'){const o=document.createElement('div');o.className='grid-overlay';o.innerHTML='<div class="grid">'+'<i></i>'.repeat(+getComputedStyle(root).getPropertyValue('--cols'))+'</div>';document.body.append(o);}

/* ---- 3D or still ---- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');reduce.addEventListener('change',()=>location.reload());
const webgl=()=>{try{return !!document.createElement('canvas').getContext('webgl2');}catch(e){return false;}};
const still=()=>{if(canEncrypt&&!bytes)seal(SAMPLE,true);};
if(reduce.matches||location.hash==='#still'||!webgl())still();else start().catch(e=>{console.warn('3D unavailable, showing the still version',e);root.classList.remove('live','ready','entered');still();});

async function start(){
  const [THREE,{buildVault,FOV,TOOL_Z,END_Z},{makePost}]=await Promise.all([import('../vendor/three-0.188.0.min.js'),import('./scene.js'),import('./post.js')]);
  const canvas=$('canvas'),track=$('[data-track]'),stage=$('[data-stage]'),hero=$('.hero'),inside=$('.inside'),slots=$$('.slot'),items=$$('.tools li'),links=$$('.tools a');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=true;
  root.classList.add('live');
  const lite=innerWidth<1024||matchMedia('(pointer:coarse)').matches;
  const camera=new THREE.PerspectiveCamera(FOV,1,.1,90),vault=buildVault(THREE,renderer,lite),post=makePost(THREE,renderer),tape=new Tape();
  const tan=Math.tan(FOV*Math.PI/360);

  /* quality: four levels, only ever goes down */
  const LEVELS=[{dpr:.7,aa:0,bloom:false},{dpr:1,aa:2,bloom:true},{dpr:1.25,aa:4,bloom:true},{dpr:1.6,aa:4,bloom:true}];
  let level=lite?2:3,W=0,H=0,D=16,off={x:0,y:0},dirty=true;
  const applyQuality=()=>{const q=LEVELS[level];renderer.setPixelRatio(Math.min(devicePixelRatio||1,q.dpr));renderer.setSize(W,H,false);const s=renderer.getDrawingBufferSize(new THREE.Vector2());post.size(s.x,s.y,q.aa,q.bloom);dirty=true;};
  const place=(p,mx,my)=>{const k=1-glide(p,.05,.2);camera.setViewOffset(W,H,-off.x*k,-off.y*k,W,H);vault.pose(camera,p,D,mx,my);camera.updateMatrixWorld();
    const f=vault.scene.fog;f.near=Math.max(13,camera.position.z+6);f.far=f.near+26;};

  /* the page grid places the 3D: door in the focus box and level with the field, tools over their labels */
  function resize(){
    W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
    camera.aspect=W/H;const s=stage.getBoundingClientRect(),rel=e=>{const r=e.getBoundingClientRect();return{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height};};
    const f=rel($('[data-focus]')),m=rel(input),bar=$('.bar').offsetHeight,turned=innerWidth<1024;let U,cx,cy,port;
    if(turned){U=Math.max(26,Math.min(f.w/2/3.3,f.h/2/3.3));cx=f.x+f.w/2;cy=f.y+f.h/2;port=(m.y-cy)/U;}
    else{cy=clamp(m.y+m.h/2,H*.44,H*.6);U=Math.min(f.w/2/3.3,(H-bar)/2/3.7);cx=f.x+f.w/2+U*.15;port=(cx-(m.x+m.w))/U;}
    off={x:cx-W/2,y:cy-H/2};D=H/(2*U*tan);
    const at=(px,py,z)=>{const d=END_Z-z;return[(px/W*2-1)*tan*W/H*d,(1-py/H*2)*tan*d];},pp=2*tan*(END_Z-TOOL_Z)/H,F=TOOL_Z+.65,pf=2*tan*(END_Z-F)/H;
    const li=items.map(rel),sl=slots.map(rel),pitch=li[1].x-li[0].x,cols=li.filter(r=>Math.abs(r.y-li[0].y)<2).length,last=li.length-cols;
    const bays=sl.map((r,i)=>{const [x]=at(li[i].x+li[i].w/2,0,TOOL_Z),[,y]=at(0,r.y+r.h/2,TOOL_Z),[,top]=at(0,r.y+r.h+(li[i].h-r.h>90?14:6),F);
      return{x,y,size:Math.min(r.w,r.h)*pp/2.3,top,bottom:cols===6||i>=last?-6:at(0,li[i].y+li[i].h+6,F)[1],pitch:pitch*pp};});
    vault.layout({U,port:Math.max(4.02,port),turned,bays});
    applyQuality();
  }

  /* bytes on their way */
  const heat=new Float32Array(CELLS);let marks=[];
  const put=o=>{const i=o.k*4;vault.ringData[i]=o.byte;vault.ringData[i+2]=255;heat[o.k]=1;vault.stored.image.data[o.k]=o.byte;vault.stored.needsUpdate=true;
    if(o.k===o.len-1)for(let k=o.len;k<CELLS;k++){vault.ringData[k*4+2]=0;vault.stored.image.data[k]=0;}};
  const send=b=>{marks=[...hex.children];tape.send(b);wake();};
  const leave=k=>{const e=marks[k];if(e){e.className='on';requestAnimationFrame(()=>requestAnimationFrame(()=>e.className=''));}};

  /* pointer, hover, keyboard */
  let mx=0,my=0,tx=0,ty=0,p=0,v=0,target=0,first=true;
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2;wake();},{passive:true});
  document.addEventListener('pointerleave',()=>{tx=ty=0;wake();});
  const hot=links.map(()=>0),want=links.map(()=>0);
  links.forEach((a,i)=>{const on=()=>{want[i]=1;wake();},no=()=>{want[i]=0;wake();};a.addEventListener('pointerenter',on);a.addEventListener('pointerleave',no);a.addEventListener('focus',on);a.addEventListener('blur',no);});
  const progress=()=>clamp(-track.getBoundingClientRect().top/(track.offsetHeight-H)),goTo=q=>scrollTo({top:track.offsetTop+(track.offsetHeight-H)*q});
  let byKey=false;addEventListener('keydown',e=>byKey=e.key==='Tab'||(e.key==='Enter'&&document.activeElement.className==='skip'));addEventListener('pointerdown',()=>byKey=false);
  hero.addEventListener('focusin',()=>{if(progress()>.02)goTo(0);});
  inside.addEventListener('focusin',()=>{if(byKey&&progress()<.97)goTo(1);});
  $('.skip').addEventListener('click',e=>{e.preventDefault();inside.focus({preventScroll:true});goTo(1);});

  /* ---- loop: draws only while something changes ---- */
  let raf=0,last=0,visible=true,acc=0,n=0,shown=-1;
  const stats=window.__stage={frames:[],renderer,camera,vault,tape,goTo,get p(){return p;},get level(){return level;},set level(x){level=x;applyQuality();wake();},get running(){return !!raf;},draws:0,hold:false};
  function apply(){
    let ringHeat=0;for(const h of heat)ringHeat+=h;ringHeat=Math.min(1,ringHeat/12);
    place(p,mx,my);vault.update({p,mx,my,tape,ringHeat,hot});
    const h=1-lin(p,.045,.13),i=lin(p,.92,.98);
    if(h!==shown||i){hero.style.opacity=h;hero.style.visibility=h<.01?'hidden':'visible';hero.style.pointerEvents=h>.5?'auto':'none';hero.style.transform=`translateY(${(1-h)*-24}px)`;}
    shown=h;inside.style.opacity=i;inside.style.pointerEvents=i>.5?'auto':'none';
    root.classList.toggle('entered',p>.4);
  }
  function frame(now){
    raf=requestAnimationFrame(frame);const raw=last?now-last:16.7,dt=Math.min(raw,50)/1000;last=now;
    target=progress();
    if(first)p=target;else{const w=11,x=p-target,t=(v+w*x)*dt,e=Math.exp(-w*dt);p=target+(x+t)*e;v=(v-w*t)*e;if(Math.abs(p-target)<4e-5&&Math.abs(v)<4e-4){p=target;v=0;}}
    const ease=(a,b,k)=>Math.abs(b-a)<.0008?b:mix(a,b,1-Math.exp(-dt*k));
    const pm=mx,qm=my;mx=ease(mx,tx,4);my=ease(my,ty,4);let busy=pm!==mx||qm!==my||p!==target||tape.moving||dirty||first;
    hot.forEach((h,i)=>{hot[i]=ease(h,want[i],9);if(hot[i]!==h)busy=true;});
    tape.step(dt,vault.reach,leave,put);if(tape.dirty){vault.live.image.data.set(tape.data);vault.live.needsUpdate=true;tape.dirty=false;}
    let warm=false;for(let k=0;k<CELLS;k++)if(heat[k]>0){heat[k]=Math.max(0,heat[k]-dt/.9);vault.ringData[k*4+1]=heat[k]**1.6*255;warm=true;}
    if(warm){vault.ringTex.needsUpdate=true;busy=true;}
    if(!busy){cancelAnimationFrame(raf);raf=0;last=0;acc=n=0;return;}
    dirty=false;stats.draws++;stats.frames.push(raw);if(stats.frames.length>900)stats.frames.shift();
    if(raw<250&&!stats.hold){acc+=raw;n++;}
    if(n===45){if(acc/n>20&&level>0){level--;applyQuality();}acc=n=0;}
    apply();post.render(vault.scene,camera);
    if(first){first=false;root.classList.add('ready');}
  }
  function wake(){if(visible&&!document.hidden&&!raf&&ready){last=0;raf=requestAnimationFrame(frame);}}
  const halt=()=>{if(raf){cancelAnimationFrame(raf);raf=0;last=0;}};let ready=false;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;visible?wake():halt();}).observe(stage);
  document.addEventListener('visibilitychange',()=>document.hidden?halt():wake());
  addEventListener('scroll',wake,{passive:true});
  canvas.addEventListener('webglcontextlost',()=>{ready=false;halt();root.classList.remove('live','ready','entered');hero.style.cssText=inside.style.cssText='';});

  await Promise.all([document.fonts.load('600 20px "Martian Mono"','0123456789abcdef'),document.fonts.ready]);
  vault.drawGlyphs();resize();
  /* compile and upload everything before the first frame, so scrolling never stalls */
  place(0,0,0);vault.update({p:0,mx:0,my:0,tape,ringHeat:0,hot});await renderer.compileAsync(vault.scene,camera);
  for(const q of [.3,.55,.7,1]){place(q,0,0);vault.update({p:q,mx:0,my:0,tape,ringHeat:0,hot});post.render(vault.scene,camera);}
  new ResizeObserver(()=>{resize();wake();}).observe(stage);
  ready=true;wake();
  listeners.push(send);if(canEncrypt)setTimeout(()=>bytes?send(bytes):seal(SAMPLE,true),700);
}
