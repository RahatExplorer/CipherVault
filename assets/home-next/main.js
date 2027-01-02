/* Page logic: scroll, typing, layout, quality and pausing.
   The opening is in scene.js, the chamber in hall.js, the press cycle in press.js. */
import {canEncrypt,encrypt,fit,Tape,CELLS} from './cipher.js';
import {clamp,mix,lin,glide} from './parts.js';
import {makePanel} from './panel.js';
import {aesTool,ciphersTool,rsaTool,encoderTool,passwordsTool} from './tools.js';
import {soundSwitch} from './sound.js';
import {makeEnd} from './end.js';
import {makeRows} from './rows.js';
import {S,COUNT,stop as spot,from as holds,to as leaves,at} from './stops.js';
import {holdHeights,makeLine,makeRest,frontOf,PHONE_LEVELS,holdBack,firstLevel,sharpness,makeDebug,cardClock} from './phone.js';
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
root.classList.add('js');
/* the parts of the first home page, by their new names */
const MOVED={features:'#privacy',explore:'#tools',orbital:'#tools',how:'learn.html#symmetric'},moved=()=>{const part=location.hash.slice(1);if(Object.hasOwn(MOVED,part))location.replace(MOVED[part]);};addEventListener('hashchange',moved);

/* ---- one message, one field at the door and one beside each machine that uses it ---- */
const input=$('#msg'),fields=$$('#msg,[data-msg]'),hex=$('.hex'),note=$('.note'),status=$('[role=status]'),SAMPLE=input.placeholder;
const listeners=[],panel=makePanel();let bytes=null,turn=0,say=0,message=SAMPLE,onJob=null,base=null,job=null;
async function seal(text,quiet){
  const me=++turn,out=await encrypt(text);if(me!==turn)return;   // a newer key press won
  bytes=out;hex.replaceChildren(...Array.from(out,b=>Object.assign(document.createElement('i'),{textContent:b.toString(16).padStart(2,'0')})));
  listeners.forEach(f=>f(out));
  clearTimeout(say);if(!quiet)say=setTimeout(()=>status.textContent=`Encrypted. ${out.length} bytes of ciphertext.`,900);
}
const IDS=['hashing','encoder','aes','ciphers','passwords','rsa'];
let asked=0,wakeUp=()=>{},moving=()=>false;
const keys=()=>moving()?setTimeout(keys,400):others[5].begin();
/* the other machines. The one whose field was used speaks; the rest follow quietly */
const announce=t=>{clearTimeout(say);say=setTimeout(()=>status.textContent=t,300);},kit={announce,wake:()=>wakeUp(),screen:v=>toScreen(v),grab:$('.grab'),air:(x,y,r)=>airAt(x,y,r),front:()=>inFront===1};let toScreen=null,airAt=()=>null,inFront=-1;
const others={1:encoderTool($('#encoder'),kit),2:aesTool($('#aes'),kit),3:ciphersTool($('#ciphers'),kit),4:passwordsTool($('#passwords'),kit),5:rsaTool($('#rsa'),kit)},share=me=>{for(const [i,t] of Object.entries(others))t.set?.(message,!me||!$('#'+IDS[i]).contains(me));};
async function print(text,quiet){
  const me=++asked,next=await panel.job(text);if(me!==asked)return;   // only the newest result is ever shown
  if(onJob)onJob(next);                                              // the press decides when colour and count appear
  else{panel.compare(next,quiet?null:base);panel.show(next,true);if(!quiet)base=job;job=next;base=next;}
  if(!quiet){clearTimeout(say);say=setTimeout(()=>status.textContent=panel.words(panel.shown),900);}
}
for(const f of fields)f.value='';
const end=canEncrypt?makeEnd(root):null;end?.set(SAMPLE,false);
const rows=canEncrypt?makeRows(root):null;rows?.set(SAMPLE);
const typed=e=>{
  if(!canEncrypt||e.isComposing)return;
  const me=e.target,v=fit(me.value);if(v!==me.value)me.value=v;for(const f of fields)if(f!==me)f.value=v;
  message=v||SAMPLE;end.set(message,!!v);rows.set(message);seal(message,!v||me!==input);print(message,me.id!=='m-hashing');share(me);
};
for(const f of fields){f.addEventListener('input',typed);f.addEventListener('compositionend',()=>f.dispatchEvent(new Event('input')));f.form.addEventListener('submit',e=>e.preventDefault());}
if(!canEncrypt){fields.forEach(f=>f.disabled=true);note.textContent='Encryption needs a secure page. Open this page over https or on localhost.';}
else{print(SAMPLE,true);share();setTimeout(keys,4000);}     // two RSA keys take a moment, so they wait until the page is calm

/* ---- grid overlay ---- */
if(location.hash==='#grid'){const o=document.createElement('div');o.className='grid-overlay';o.innerHTML='<div class="grid">'+'<i></i>'.repeat(+getComputedStyle(root).getPropertyValue('--cols'))+'</div>';document.body.append(o);}

/* ---- 3D or still ---- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');reduce.addEventListener('change',()=>location.reload());
/* too little height for the pinned scene: phones on their side, or strong zoom */
const cramped=()=>innerHeight<(innerWidth<1024?540:500),bare=reduce.matches||location.hash==='#still'||cramped()||matchMedia('(forced-colors: active)').matches;
const lite=innerWidth<1024||matchMedia('(pointer:coarse)').matches,debug=location.hash==='#debug',screenSize=lite&&!bare?holdHeights(root):null;
let debugLines=()=>['still page'+(bare?', asked for by the device or too little height':'')],why=[];
if(debug)makeDebug(()=>[...debugLines(),`${innerWidth}x${innerHeight} @${+devicePixelRatio.toFixed(2)}`+(screenSize?` bars ${screenSize.safe}-${screenSize.full}`:'')+' '+(why.at(-1)??'')]);
screen.orientation?.addEventListener('change',()=>{if(!input.value)location.reload();});

/* the page grid places the door: in the focus box and level with the field. The still picture uses the same numbers, so the 3D can fade in over it */
function measure(){
  const h=$('.hero'),s=h.getBoundingClientRect(),rel=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top-s.top,w:r.width,h:r.height};},H=s.height,f=rel($('[data-focus]')),m=rel(input),bar=$('.bar').offsetHeight,turned=innerWidth<1024;let U,cx,cy,port;
  if(turned){U=Math.max(24,Math.min(f.w/2/3.3,f.h/2/4.05));cx=f.x+f.w/2;cy=f.y+f.h/2;port=(rel($('.send label')).y-6-cy)/U;}   // light starts above the label, not behind it
  else{cy=clamp(m.y+m.h/2,H*.44,H*.6);U=Math.min(f.w/2/3.3,(H-bar)/2/3.7);cx=f.x+f.w/2+U*.15;port=(cx-(m.x+m.w))/U;}
  return{U,cx,cy,port,turned,H};
}
/* the stills: where the door is in each picture, and how many pixels one unit has */
const STILL={wide:{w:2620,h:1400,x:1560,y:700,u:96},tall:{w:900,h:1400,x:450,y:640,u:62}},stillImg=$('.still img');
function placeStill(){const m=measure();if(!m.U||!m.H)return;const q=m.turned?STILL.tall:STILL.wide,k=m.U/q.u;stillImg.style.cssText=`object-fit:fill;width:${q.w*k}px;height:${q.h*k}px;left:${m.cx-q.x*k}px;top:${m.cy-q.y*k}px;right:auto;bottom:auto`;}
placeStill();document.fonts.ready.then(placeStill);addEventListener('resize',placeStill);

const still=()=>{root.classList.remove('live','ready','entered');placeStill();if(canEncrypt&&!bytes)seal(SAMPLE,true);};
const clean=()=>$$('.hero,.tool,.pick,.brand,.bar nav,.needle').forEach(e=>e.style.cssText='');
if(bare)still();
else{
  if(canEncrypt)seal(SAMPLE,true);
  root.classList.add('live');
  const parts=Promise.all([import('../vendor/three-0.188.0.min.js'),import('./scene.js'),import('./post.js'),import('./hall.js'),lite?import('./weld.js'):null]);parts.catch(()=>{});
  /* the page is on screen before any 3D work starts */
  requestAnimationFrame(()=>setTimeout(()=>start(parts).catch(e=>{console.warn('3D unavailable, showing the still version',e);onJob=null;Object.values(others).forEach(t=>t.detach());clean();still();})));
}
moved();   // only now has the page its full length, and Firefox scrolls once

const breathe=()=>new Promise(r=>setTimeout(r));          // lets the page answer between two slow steps
async function start(parts){
  const canvas=$('canvas'),track=$('[data-track]'),stage=$('[data-stage]'),hero=$('.hero'),chamber=$('.chamber'),tools=IDS.map(i=>$('#'+i)),pick=$('.pick'),names=$$('.pick a').slice(0,6),needle=$('.needle'),grab=$('.grab'),said=$('.said'),line2=makeLine(said),brand=$('.brand'),nav=$('.bar nav');
  /* without a graphics card the browser would draw this in software, far too slowly: use the still page */
  const gl=canvas.getContext('webgl2',{alpha:!lite,antialias:lite,depth:lite,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true}),info=gl?.getExtension('WEBGL_debug_renderer_info');
  if(!gl||/swiftshader|llvmpipe|software|basic render/i.test(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):''))throw Error('no graphics card');
  const [THREE,{buildVault,FOV},{makePost},{buildHall,JOIN,AXIS},weld]=await parts;   // weld: phones only
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:false,depth:false,stencil:false});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=true;
  const camera=new THREE.PerspectiveCamera(FOV,1,.1,110),door=new THREE.PerspectiveCamera();camera.layers.enable(1);await breathe();
  const vault=buildVault(THREE,renderer,lite,weld),post=lite?weld.makeDirect(renderer):makePost(THREE,renderer),tape=new Tape(),sound=soundSwitch($('.sound'));let hall=null,press=null,slammed=-9,clock=0;
  const tan=Math.tan(FOV*Math.PI/360),WAIT=.5;                // until the chamber is built the flight stops here

  /* quality: five levels. The floor's mirror image is the first thing to go.
     It comes back one level at a time, only while the picture stands still, and waits four times longer after each failed try */
  let lastAvg=0,locked=false,good=0,patience=5,raised=-99,fails=0;
  const LEVELS=lite?PHONE_LEVELS:[{dpr:.7,aa:0,bloom:false},{dpr:1,aa:2,bloom:true},{dpr:1.25,aa:4,bloom:true},{dpr:1.6,aa:4,bloom:true,contact:true},{dpr:1.6,aa:4,bloom:true,contact:true,mirror:true}],BEST=4;
  let open=0,barTo=0,barFrom=0,barT=1,shown=-1,shownAt=-1,level=lite?2:BEST,W=0,H=0,D=16,off={x:0,y:0},dirty=true,mirror=LEVELS[level].mirror?1:0;const buf=new THREE.Vector2();
  const effects=q=>{vault.plain=!q.shadow;vault.fine=q.fine?1:0;if(hall){hall.plain=!q.shadow;hall.fine=q.fine?1:0;hall.C.beam.visible=!!q.haze;}};   // phones: switches only, nothing is made anew
  const applyQuality=()=>{const q=LEVELS[level],r=lite?sharpness(W,H):Math.min(devicePixelRatio||1,q.dpr);
    if(lite){if(buf.x!==Math.floor(W*r)||buf.y!==Math.floor(H*r)){renderer.setPixelRatio(r);renderer.setSize(W,H,false);renderer.getDrawingBufferSize(buf);}effects(q);dirty=true;return;}
    if(renderer.getPixelRatio()!==r||renderer.domElement.width!==Math.floor(W*r)||renderer.domElement.height!==Math.floor(H*r)||applied!==q.aa+'|'+q.bloom+q.contact){renderer.setPixelRatio(r);renderer.setSize(W,H,false);renderer.getDrawingBufferSize(buf);post.size(buf.x,buf.y,q.aa,q.bloom,q.contact);applied=q.aa+'|'+q.bloom+q.contact;}dirty=true;};let applied='';
  /* phones: a level lost on the way to the first picture says nothing about the phone, so judging starts later (see frame) */
  let slow=0;
  function judgePhone(avg,span){const last=!level;
    if(lastAvg&&level>1&&avg>lastAvg*.93&&Math.abs(avg-33.3)<2.5&&!locked){level++;locked=true;lastAvg=0;why.push(`kept level ${level}: the browser caps the frame rate`);applyQuality();return;}
    if(locked&&(avg<25||avg>40))locked=false;
    if(!last&&avg>(level>1?21:34)&&!locked){lastAvg=avg;level--;good=0;why.push(`${avg.toFixed(0)} ms, now ${level}: ${LEVELS[level].name}`);if(clock-raised<12){patience*=4;if(++fails>2)patience=Infinity;}applyQuality();return;}
    if(last&&avg>60){if((slow+=span)>6000)giveUp(`${avg.toFixed(0)} ms a frame`);return;}
    slow=0;lastAvg=0;good=avg<(last?31:18.5)?good+span:0;
  }
  function judge(avg,span){
    if(lite)return judgePhone(avg,span);
    if(locked&&avg<25)locked=false;                         // the cap is gone
    /* a drop that changes nothing means the browser caps the frame rate (battery saver): go back and stay */
    if(lastAvg&&avg>lastAvg*.93&&Math.abs(avg-33.3)<2.5){level++;locked=true;lastAvg=0;applyQuality();return;}
    if(avg>20&&level>0&&!locked){lastAvg=LEVELS[level].mirror?0:avg;level--;good=0;if(clock-raised<12){patience*=4;if(++fails>2)patience=Infinity;}applyQuality();return;}
    lastAvg=0;good=avg<18.5?good+span:0;
  }
  const recover=()=>{if(level>=BEST||locked||good<patience*1000)return false;level++;good=0;raised=clock;applyQuality();return true;};

  /* one camera for both rooms: "camera" is in the chamber's measure, "door" is the same camera in the vault's */
  const place=(s,mx,my)=>{const p=Math.min(s,1);camera.fov=lens;vault.pose(camera,p,D,mx,my,hall?hall.endZ():-12);
    if(hall)hall.place(camera,s,off.x,off.y,mx,my);else{const o=1-glide(s,.05,.2);camera.position.y+=AXIS;camera.position.z+=JOIN;camera.setViewOffset(W,H,-off.x*o,-off.y*o,W,H);camera.updateMatrixWorld();}
    door.position.copy(camera.position);door.position.y-=AXIS;door.position.z-=JOIN;door.quaternion.copy(camera.quaternion);door.projectionMatrix.copy(camera.projectionMatrix);door.projectionMatrixInverse.copy(camera.projectionMatrixInverse);door.updateMatrixWorld();
    const f=vault.scene.fog;f.near=Math.max(13,door.position.z+6);f.far=f.near+26;};
  /* what has to be drawn from here: the vault until the camera has left the passage, the chamber once the shutter moves */
  const rooms=s=>({vault:door.position.z>-11.3,hall:hall&&s>.6});
  /* phones: under the words the page is dark. Once they are fully there, the picture behind them is not drawn. Counted from the top */
  const lower=()=>{hall?.bars(open);chamber.style.setProperty('--low',open*(screenSize.full-screenSize.safe)+'px');};
  const cutAt=()=>{if(!phone||post.silent||!hall||open!==screenSize.hidden||shownAt<0||clock-shownAt<.4)return 0;return tools[shown].offsetTop+screenSize.drop+10;};
  function draw(s){
    if(lite){const y=cutAt();renderer.setScissorTest(!!y);if(y)renderer.setScissor(0,H-y,W,y);}
    const r=rooms(s);renderer.toneMappingExposure=mix(1.1,1,glide(s,.66,.88));
    if(r.hall&&mirror>0&&s>.8)hall.C.reflect(camera,buf.x,buf.y);
    if(r.vault&&r.hall)post.render(vault.scene,door,hall.scene,camera,hall.air,camera);else if(r.hall)post.render(hall.scene,camera,hall.air,camera);else if(hall&&s>.55)post.render(vault.scene,door,hall.air,camera);else post.render(vault.scene,door);
  }
  /* everything in the 3D rooms, from the scroll position alone. The page's own text is not touched here */
  function pose(s){
    let ringHeat=0;for(const h of heat)ringHeat+=h;ringHeat=Math.min(1,ringHeat/12);
    place(s,mx,my);if(rooms(s).vault)vault.update({p:Math.min(s,1),mx,my,tape,ringHeat});
    if(hall&&s>.55)hall.update(s,camera,mirror,clock-slammed<1.2?clock-slammed:0);
  }

  let built='',barShift=0,cols=[],lens=FOV;
  function resize(){
    W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
    camera.aspect=W/H;const m=measure();off={x:m.cx-W/2,y:m.cy-H/2};{const safe=lite?hero.offsetHeight:H;D=safe/(2*m.U*tan);lens=2*Math.atan(tan*H/safe)*180/Math.PI;}phone=lite&&innerWidth<1024;
    const key=[m.U,m.port,m.turned].map(v=>+(+v).toFixed(4)).join();if(key!==built){built=key;vault.layout({U:m.U,port:Math.max(4.02,m.port),turned:m.turned});}
    if(hall){const s=stage.getBoundingClientRect(),b=$('[data-front]').getBoundingClientRect();
      if(phone){/* each machine gets all the room between the message and its own words */
        const l=said.getBoundingClientRect(),top=l.bottom-s.top+6;line2.fit();
        hall.layout(W,H,tools.map(t=>({x:8,y:top,w:W-16,h:Math.max(90,t.offsetTop-10-top)})),hero.offsetHeight,{x:l.left-s.left+l.width/2,y:l.top-s.top+l.height/2},screenSize.full-screenSize.safe);hall.letters([...(line2.key??'')],true,line2.spots());}
      else hall.layout(W,H,[{x:b.left-s.left,y:b.top-s.top,w:b.width,h:b.height}],lite?hero.offsetHeight:H);
      hall.reset();}
    /* the top bar is on the page's columns at the door and as wide as the chamber inside */
    const wide=(W-Math.min(W-2*parseFloat(getComputedStyle(root).getPropertyValue('--margin')),1344))/2,m2=parseFloat(getComputedStyle(chamber).marginLeft);barShift=m.turned?0:wide-m2;cols=names.map(a=>[a.offsetLeft,a.offsetWidth]);
    applyQuality();barBelow();
  }

  /* bytes on their way */
  const heat=new Float32Array(CELLS);let marks=[];
  const put=o=>{const i=o.k*4;vault.ringData[i]=o.byte;vault.ringData[i+2]=o.off?0:255;heat[o.k]=o.quiet?.01:1;vault.stored.image.data[o.k]=o.byte;vault.stored.needsUpdate=true;
    if(o.k===o.len-1)for(let k=o.len;k<CELLS;k++){vault.ringData[k*4+2]=0;vault.stored.image.data[k]=0;}};
  const send=b=>{marks=[...hex.children];
    if(s0()>.5)for(let k=0;k<CELLS;k++)put({k,byte:b[k]??0,len:b.length,quiet:true,off:k>=b.length});else tape.send(b);wake();};   // inside the chamber nobody sees the door: store at once
  const leave=k=>{const e=marks[k];if(e){e.className='on';requestAnimationFrame(()=>requestAnimationFrame(()=>e.className=''));}};

  /* pointer, hover, keyboard */
  let phone=innerWidth<1024&&lite;let mx=0,my=0,tx=0,ty=0,p=0,v=0,target=0,first=true;const s0=()=>p;
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2;wake();},{passive:true});
  document.addEventListener('pointerleave',()=>{tx=ty=0;wake();});
  const rest=makeRest();
  const reach=()=>track.offsetHeight-stage.offsetHeight,progress=()=>clamp(-track.getBoundingClientRect().top/reach())*S.END;
  /* scroll there in a set time. A wheel, a finger or a key takes over at once */
  let ride=0,goal=-1,lead=-1;const stop=()=>{lead=-1;if(ride){cancelAnimationFrame(ride);ride=0;}};
  const goTo=(q,ms=0)=>{stop();goal=q;const to=track.offsetTop+reach()*q/S.END;if(!ms)return scrollTo({top:to,behavior:'instant'});const from=scrollY,t0=performance.now();const go=now=>{const t=clamp((now-t0)/ms);const g0=glide(0,-.12,1.12);scrollTo({top:mix(from,to,(glide(t,-.12,1.12)-g0)/(1-2*g0)),behavior:'instant'});ride=t<1?requestAnimationFrame(go):0;};ride=requestAnimationFrame(go);};
  for(const e of['wheel','touchstart','pointerdown'])addEventListener(e,stop,{passive:true});
  addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| )/.test(e.key)&&!/INPUT/.test(document.activeElement.tagName))stop();});
  let byKey=false;addEventListener('keydown',e=>byKey=e.key==='Tab');addEventListener('pointerdown',()=>byKey=false);
  hero.addEventListener('focusin',()=>{if(progress()>.02&&byKey)goTo(0);});
  const inView=i=>progress()>holds(i)-.02&&progress()<leaves(i)+.02;
  /* Tab, Tab, Tab: a ride that already goes there is left alone, and a new goal during a ride is reached at once, so focus is never ahead of the picture */
  const visit=i=>{if(byKey&&ride){if(goal!==spot(i))goTo(spot(i));lead=i;return;}const far=Math.abs(progress()-spot(i))/S.STEP;goTo(spot(i),progress()>.8&&track.getBoundingClientRect().bottom>H-2?(byKey?900+200*far:1800+700*far):0);if(byKey)lead=i;};
  tools.forEach((t,i)=>t.addEventListener('focusin',()=>{if(byKey&&!inView(i))visit(i);}));
  pick.addEventListener('focusin',()=>{if(byKey&&progress()<S.IN+.03)goTo(S.HASH);});
  names.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();visit(i);if(byKey||e.detail===0)tools[i].focus({preventScroll:true});}));
  /* links down to the list: say where the visitor landed */
  $$('a[href="#tools"],a[href^="#tool-"]').forEach(a=>a.addEventListener('click',()=>{stop();const to=$(a.hash);requestAnimationFrame(()=>to.focus({preventScroll:true}));}));

  /* ---- the message reaches the press ---- */
  const enter=()=>{press=hall.acts[0].run;press.onSlam=p=>{slammed=clock;panel.show(p.cur,true);sound.slam();};press.onTake=next=>{panel.compare(next,press.base);panel.show(next,false);};
    if(job)press.set(job);onJob=take;
    for(const [i,t] of Object.entries(others)){const a=hall.acts[i];a.emit=n=>sound.play(n);t.attach(a,()=>clock);}};
  const take=next=>{
    press.set(next,clock);
    if(press.next!==next)panel.compare(next,press.base);
    panel.show(next,press.printed);if(press.mode==='first'&&!press.printed)panel.hide(true);wake();};
  /* the line in the air: the message, and at Ciphers what the dial makes of it */
  let lineKey='';const line=q=>{const l=(q.t>.5?q.j+1:q.j)===3&&others[3].line()||press.cur?.letters||[],k=l.join('');if(k!==lineKey){lineKey=k;if(phone){line2.set(l);hall.letters(l,true,line2.spots());}else hall.letters(l);}if(phone)line2.mark(hall.glow);};
  airAt=(x,y,r)=>phone?line2.near(x,y,r):hall?.near(x,y,toScreen,r)??null;
  toScreen=v=>{const s=stage.getBoundingClientRect();v.project(camera);return{x:s.left+(v.x+1)/2*W,y:s.top+(1-v.y)/2*H};};

  /* ---- loop: draws only while something changes ---- */
  let raf=0,last=0,visible=true,acc=0,n=0,drawn='',hidden=null,now0=-1,ringWas=0,bolted=0;
  const info3=renderer.info,card=debug?cardClock(gl):null,work=[],chip=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)).replace(/^ANGLE \(|\)$/g,'').split(',').find(s=>/Mali|Adreno|PowerVR|Radeon|GeForce|Intel|Apple/i.test(s))?.trim().slice(0,22)??'':'';if(debug)info3.autoReset=false;moving=()=>lite&&!!raf&&p<2.2;
  const stats=window.__stage={frames:[],renderer,camera,vault,post,measure,tape,sound,goTo,S,spot,get hall(){return hall;},get press(){return press;},get p(){return p;},get level(){return level;},set level(x){level=x;applyQuality();wake();},get best(){return BEST;},get good(){return good;},get patience(){return patience;},get running(){return !!raf;},get mirror(){return mirror;},draws:0,hold:false};
  const show=(e,k)=>{e.style.opacity=phone?'':k;e.classList.toggle('show',k>.5);};
  /* phones: only a yes or no comes from the scroll. The fade itself is CSS, so it takes a quarter of a second at any frame rate and always ends */
  function showPhone(){
    const h=target<.09,i=lead>=0?lead:frontOf(rest.resting?target:p,rest.resting);
    hero.style.opacity=hero.style.transform='';hero.style.pointerEvents=h?'auto':'none';hero.classList.toggle('gone',!h);
    if(i!==shown){shown=i;shownAt=i<0?-1:clock;}
    tools.forEach((e,n)=>show(e,+(n===i)));show(pick,+(p>.84));chamber.classList.toggle('lit',p>.84);
    said.classList.toggle('show',p>.6&&(i<0?at(p).j+(at(p).t>.5?1:0):i)!==4);chamber.style.removeProperty('--shade');
  }
  const moveBar=k=>{const x=k*barShift;brand.style.transform=`translateX(${-x}px)`;nav.style.transform=`translateX(${x}px)`;};
  /* below the chamber nothing is drawn any more, so the bar is put on the chamber's columns once, also after a jump down there or a new window size */
  const barBelow=()=>{if(ready&&!visible&&track.getBoundingClientRect().bottom<=0)moveBar(1);};
  function apply(){
    pose(p);
    if(!phone){const h=1-lin(p,.045,.13);hero.style.opacity=Math.min(h,.999);hero.style.pointerEvents=h>.5?'auto':'none';hero.style.transform=`translateY(${(1-h)*-24}px)`;   // never quite 1: the browser then has the layer ready, and phones do not stall when the fade starts
    }
    const q=at(p),t=glide(q.t,0,1);
    if(lead>=0&&Math.abs(p-spot(lead))<.04)lead=-1;
    if(phone)showPhone();else tools.forEach((e,i)=>show(e,lead>=0?+(i===lead):lin(p,i?holds(i)-.05:.85,i?holds(i)-.01:.9)*(i<COUNT-1?1-lin(p,leaves(i)+.01,leaves(i)+.05):1)));
    if(!phone)show(pick,lin(p,.85,.9));grab.classList.toggle('on',q.j===3&&q.t<.02);inFront=p>.9&&q.t<.02?q.j:-1;others[4].place(inFront===4);if(!phone)chamber.style.setProperty('--shade',Math.max(.004,lin(p,.84,.9)*(1-.6*Math.sin(Math.PI*t))));
    moveBar(glide(p,.62,.86));
    const a=cols[q.j],b=cols[Math.min(q.j+1,COUNT-1)];if(a)needle.style.transform=`translateX(${mix(a[0],b[0],t)}px) scaleX(${mix(a[1],b[1],t)/100})`;
    const now=q.j+(t>.5?1:0);if(now!==now0){now0=now;names.forEach((a,i)=>i===now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
      const ul=pick.firstElementChild;if(ul.scrollWidth>ul.clientWidth+4&&cols[now])ul.scrollTo({left:cols[now][0]+cols[now][1]/2-ul.clientWidth/2,behavior:'smooth'});}
    if(press&&!press.printed!==hidden&&press.mode==='first'){hidden=!press.printed;panel.hide(hidden);if(!hidden)panel.show(press.cur,true);}
    root.classList.toggle('entered',p>.13&&p<.8);
  }
  function frame(now){
    raf=requestAnimationFrame(frame);if(lite&&last&&holdBack(level,now-last))return;
    const raw=last?now-last:16.7,dt=Math.min(raw,lite?120:50)/1000;last=now;           // on phones time never runs slower than the clock, down to 8 frames a second
    if(first&&!hall&&progress()>WAIT)return;                  // reloaded inside the chamber: the still picture stays until it is built
    target=hall?progress():Math.min(progress(),WAIT);if(phone&&hall)target=rest.step(target,now,!!ride);
    if(phone&&screenSize.hidden!==open){                      // the browser bars moved: a quarter of a second, slow at both ends
      if(screenSize.hidden!==barTo){barTo=screenSize.hidden;barFrom=open;barT=0;}
      barT=Math.min(1,barT+Math.min(dt,.034)/.28);open=barT===1?barTo:mix(barFrom,barTo,glide(barT,0,1));lower();dirty=true;}
    if(first)p=target;else{const w=11,x=p-target,t=(v+w*x)*dt,e=Math.exp(-w*dt);p=target+(x+t)*e;v=(v-w*t)*e;if(Math.abs(p-target)<4e-5&&Math.abs(v)<4e-4){p=target;v=0;}}
    const ease=(a,b,k)=>Math.abs(b-a)<.0008?b:mix(a,b,1-Math.exp(-dt*k));
    mx=ease(mx,tx,4);my=ease(my,ty,4);const now3=p+','+mx+','+my;   // compared with what is on screen, so the last step is drawn too
    let busy=now3!==drawn||p!==target||mx!==tx||my!==ty||tape.moving||dirty||first||phone&&rest.waiting;drawn=now3;
    clock+=dt;
    /* the press starts when the message has arrived, and runs back when the visitor leaves */
    const ram=press?.c;if(press){if(!press.inside&&p>S.IN)press.inside=true;else if(press.inside&&p<S.OUT)press.inside=false;
      if(press.moving){press.step(dt,clock);busy=true;}if(p>.55){line(at(p));if(hall.ease(dt))busy=true;}
      hall.acts.forEach((a,i)=>{if(!a.step)return;if(a.waiting&&p>holds(i)-.05&&p<leaves(i)+.05)a.enter();if(a.step(dt,clock))busy=true;});}if(clock-slammed<1.2)busy=true;
    const mk=LEVELS[level].mirror?1:0;if(mirror!==mk){mirror=ease(mirror,mk,5);busy=true;}
    if(sound.on&&hall){const a=hall.ringTurn,sp=Math.abs(a-ringWas)/dt;sound.follow(visible?glide(p,.72,.88):0,sp*1.1,press.inside&&press.c<1&&press.c>ram?(press.c-ram)/dt*1.2:0);if(sp>.02)bolted=1;else if(bolted&&sp<.004&&Math.abs(a-Math.round(a))<.01){bolted=0;sound.bolt();}ringWas=a;}
    tape.step(dt,vault.reach,leave,put);if(tape.dirty){vault.live.image.data.set(tape.data);vault.live.needsUpdate=true;tape.dirty=false;}
    let warm=false;for(let k=0;k<CELLS;k++)if(heat[k]>0){heat[k]=Math.max(0,heat[k]-dt/.9);vault.ringData[k*4+1]=heat[k]**1.6*255;warm=true;}
    if(warm){vault.ringTex.needsUpdate=true;busy=true;}
    if(lite&&(!hall||now-stats.open<1500||raw>400))acc=n=0;                 // still being built
    if(!busy){if(n>=8)judge(acc/n,acc);acc=n=0;if(recover())busy=true;}
    if(!busy){cancelAnimationFrame(raf);raf=0;last=0;acc=n=0;if(sound.on)sound.follow(p>.8?1:0,0,0);return;}
    dirty=false;stats.draws++;stats.frames.push(raw);if(stats.frames.length>900)stats.frames.shift();
    if(!stats.hold){acc+=Math.min(raw,lite&&level?80:250);n++;}
    if(n===45||(acc>900&&n>=8)){const a=acc/n,b=acc;acc=n=0;judge(a,b);}
    if(debug){info3.reset();card.begin();}const c0=debug?performance.now():0;apply();draw(p);if(debug){card.end();work.push(performance.now()-c0);if(work.length>60)work.shift();}
    if(first){first=false;root.classList.add('ready');}
  }
  stats.redraw=()=>{renderer.info.autoReset=false;renderer.info.reset();apply();draw(p);};
  wakeUp=()=>wake();
  function wake(){if(visible&&!document.hidden&&!raf&&ready){last=0;raf=requestAnimationFrame(frame);}}
  const halt=()=>{if(raf){cancelAnimationFrame(raf);raf=0;last=0;}if(sound.on)sound.follow(0,0,0);};let ready=false;
  new IntersectionObserver(es=>{visible=es.at(-1).isIntersecting;visible?wake():halt();barBelow();}).observe(stage);
  document.addEventListener('visibilitychange',()=>document.hidden?halt():wake());
  addEventListener('scroll',wake,{passive:true});
  /* to the still page, at the same machine */
  let over=false;const giveUp=reason=>{if(over)return;over=true;why.push('still page: '+reason);debugLines=()=>['still page'];const i=p>.68?at(p).j+(at(p).t>.5?1:0):-1,typing=document.activeElement,below=track.getBoundingClientRect().bottom<=0,mark=below&&[...document.querySelectorAll('.after section,.foot')].findLast(e=>e.getBoundingClientRect().top<innerHeight*.5),was=mark&&mark.getBoundingClientRect().top;   // where the visitor is, measured before the page gets shorter
    ready=false;halt();onJob=null;root.classList.remove('live','ready','entered');clean();placeStill();Object.values(others).forEach(t=>t.detach());panel.hide(false);if(job)panel.show(job,true);
    if(mark)scrollBy({top:mark.getBoundingClientRect().top-was,behavior:'instant'});else if(i>=0&&!below)tools[i].scrollIntoView({behavior:'instant',block:'start'});if(tools.some(t=>t.contains(typing)))typing.focus({preventScroll:true});
    gl.getExtension('WEBGL_lose_context')?.loseContext();};
  stats.giveUp=giveUp;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();giveUp('the graphics card stopped');});
  const mean=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:0;
  debugLines=()=>{const f=stats.frames.slice(-60);return[`L${level}/${BEST} ${LEVELS[level].name??''} ${buf.x}x${buf.y} ${(buf.x/W).toFixed(2)}x ${chip}`,
    `${mean(f).toFixed(1)}ms worst ${Math.max(0,...f).toFixed(0)}, cpu ${mean(work).toFixed(1)} gpu ${card.ms===null?'?':card.ms.toFixed(1)}, ${info3.render.calls} draws ${Math.round(info3.render.triangles/1000)}k${raf?'':' rest'} @${p.toFixed(3)}`];};

  /* the door first: compiled and on screen while the chamber is still being built */
  const compile=(...l)=>{renderer.setRenderTarget(post.target);const all=l.map(([a,b])=>renderer.compileAsync(a,b));renderer.setRenderTarget(null);return Promise.all(all);};
  await Promise.all([document.fonts.load('600 20px "Martian Mono"','0123456789abcdef'),document.fonts.load('600 20px Archivo'),document.fonts.ready]);
  await breathe();vault.drawGlyphs();resize();pose(0);await compile([vault.scene,door]);
  new ResizeObserver(()=>{resize();wake();}).observe(stage);
  if(screenSize){screenSize.changed=()=>{if(ready){resize();wake();}};screenSize.moved=()=>wake();}
  ready=true;barBelow();wake();
  listeners.push(send);if(canEncrypt)setTimeout(()=>bytes&&send(bytes),700);
  /* the chamber, in small steps. Each place is drawn once out of sight, so scrolling never stalls later */
  const h=await buildHall(THREE,renderer,lite,breathe,weld);if(!ready)return;
  const run=h.acts[0].run,quiet=f=>{hall=h;post.silent=true;f();post.silent=false;hall=null;if(lite){pose(p);draw(p);}};   // not open yet: between two steps the page goes on with the door
  if(job)run.set(job);let built3;quiet(()=>{resize();hall.letters(job?.letters??[],true);pose(1);built3=compile([hall.scene,camera],[hall.air,camera]);});await built3;await breathe();quiet(()=>{pose(1);hall.C.bake();});
  for(const s of[.12,.19,.3,.45,.55,.58,.63,.7,.8,.95,...Array(5).keys()].map(s=>Number.isInteger(s)?1.14+S.STEP*s:s)){await breathe();if(!ready)return;quiet(()=>{run.c=s>.9?2.5:0;pose(s);if(lite)h.warm();draw(s);run.c=0;});}
  /* phones: measure the heaviest place now, so the page starts at a level this phone can keep */
  if(lite){const px=new Uint8Array(4),wait=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px),q=await firstLevel(async l=>{const t=[];for(let i=0;i<5;i++){await breathe();if(!ready)return 0;quiet(()=>{effects(LEVELS[l]);wait();const a=performance.now();pose(1.34+i*.004);const b=performance.now();draw(1.34);const c=performance.now();wait();const d=performance.now();t.push(Math.max(c-a,d-b));});}return t.sort((x,y)=>x-y)[2];});
    if(!ready)return;level=q.level;why.push(`started at ${level}: ${q.ms.toFixed(0)} ms`);}
  hall=h;if(phone){open=barTo=screenSize.hidden;lower();}enter();resize();lineKey=(job?.letters??[]).join('');if(phone){line2.set(job?.letters??[]);resize();}else h.letters(job?.letters??[],true);hidden=null;dirty=true;root.classList.add('open');stats.open=performance.now();wake();
}
