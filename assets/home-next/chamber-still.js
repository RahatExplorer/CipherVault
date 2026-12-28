/* Still frames of the chamber, for review: add #encoder, #aes and so on to the address. No motion yet. */
import * as THREE from '../vendor/three-0.188.0.min.js';
import {buildChamber,RING} from './chamber.js';
import {makePost} from './post.js';
import * as work from './work.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],TAU=Math.PI*2,W=innerWidth,H=innerHeight,phone=W<700;
const IDS=['hashing','encoder','aes','ciphers','passwords','rsa'],T=Math.max(0,IDS.indexOf(location.hash.slice(1))),SAMPLE='Meet me at the north gate at nine, bring the key';
addEventListener('hashchange',()=>location.reload());
const panel=document.getElementById(IDS[T]);panel.classList.add('now');const link=$$('.pick a')[T];link.setAttribute('aria-current','true');link.parentElement.parentElement.scrollLeft=link.offsetLeft-W/2+link.offsetWidth/2;scrollTo(0,0);
const text=T===0?SAMPLE.replace('key','keg'):SAMPLE,put=(s,v)=>{const e=panel.querySelector(s);if(e)e.textContent=v;};if(panel.querySelector('[data-msg]')){const i=panel.querySelector('[data-msg]');i.value=text;if(T===0)i.scrollLeft=1e4;}

/* ---- the real results ---- */
let out='',marks=[];const outE=panel.querySelector('[data-out]');
if(T===0){const a=await work.hash(SAMPLE),b=await work.hash(text),was=work.hex(a);out=work.hex(b);marks=[...out].map((c,i)=>c!==was[i]);
  outE.innerHTML=out.match(/.{8}/g).map((g,j)=>'<span>'+[...g].map((c,i)=>marks[j*8+i]?`<b>${c}</b>`:c).join('')+'</span>').join('');put('[data-say]',`One letter changed: ${work.bitsChanged(a,b)} of 256 bits are different`);}
if(T===1){out=work.encode(text);outE.innerHTML='<b>'+out.slice(0,4)+'</b>'+out.slice(4);panel.querySelector('[data-bits]').textContent=[...'Mee'].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ');}
if(T===2){const c=await work.lock(text);out=work.hex(c.data);put('[data-out]',out);put('[data-say]',await work.unlock(c)===text?'Locked. Nothing has been changed.':'');}
if(T===3){out=work.shift(text,3);put('[data-out]',out);}
if(T===4){out=work.password();outE.style.fontSize='1.5em';outE.style.display='block';put('[data-out]',out);}
if(T===5){const c=await work.rsaLock(text),wrong=await work.rsaOpen(c,false),right=await work.rsaOpen(c);out=work.b64(c);put('[data-out]',out.slice(0,phone?60:92)+'…');put('[data-say]',wrong===null&&right===text?'A wrong key was refused. The private key opened it.':'');}

await Promise.all([document.fonts.load('600 20px Archivo'),document.fonts.load('600 20px "Martian Mono"')]);await document.fonts.ready;
const renderer=new THREE.WebGLRenderer({canvas:$('canvas'),antialias:false,depth:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.setPixelRatio(phone?2:1);renderer.setSize(W,H,false);
const C=await buildChamber(THREE,renderer,false),{scene,machines,lights:L,M4}=C,ST=C.STAND,m=machines[T],U=m.body.userData;

/* ---- a camera for each machine: height, where it looks, lens, and how the machine is turned to it ---- */
const VIEW=[{h:3.9,look:1.9,fov:38,turn:.24,mid:1.75},{h:1.5,look:2.15,fov:40,turn:-.36,mid:1.75},{h:1.05,look:2.3,fov:44,turn:.42,mid:1.7},{h:2.5,look:1.8,fov:34,turn:-.52,mid:1.75},{h:4.7,look:1.6,fov:36,turn:.34,mid:1.6},{h:2.0,look:1.9,fov:36,turn:-.6,mid:1.6}][T];
const box=$('[data-front]').getBoundingClientRect(),FOV=phone?46:VIEW.fov,tan=Math.tan(FOV*Math.PI/360),cam=new THREE.PerspectiveCamera(FOV,W/H,.1,110);cam.layers.enable(1);
const size=phone?Math.min(box.height/3.55,box.width/3.35):box.height/3.9,d=H/(2*tan*size),front=new THREE.Vector3(0,VIEW.mid,RING);
cam.position.set(0,phone?mixH(VIEW.h):VIEW.h,RING+d);cam.lookAt(0,VIEW.look-(VIEW.h-VIEW.look)*.35*(phone?.4:1),RING-2);cam.updateMatrixWorld();function mixH(h){return h*.7+1.1;}
const fv=front.clone().project(cam);cam.setViewOffset(W,H,(fv.x+1)/2*W-(box.x+box.width/2),(1-fv.y)/2*H-(box.y+box.height/2),W,H);cam.updateMatrixWorld();cam.updateProjectionMatrix();
/* the others stand on the same round track, each at the angle that gives it a clear place in the picture */
const sx=a=>new THREE.Vector3(Math.sin(a)*RING,1.5,Math.cos(a)*RING).project(cam).x*.5+.5;
const find=(x,lo,hi)=>{let best=lo,e=9;for(let a=lo;a<=hi;a+=.004){const q=Math.abs(sx(a)-x);if(q<e){e=q;best=a;}}return best;};
const spots=phone?[0,find(1.03,.3,1.5),2.3,3.14,-2.3,-find(1.03,.3,1.5)]:[0,find(W/H<1.8?.845:.868,1.0,W/H<1.8?2.1:1.65),find(.765,1.65,2.5),find(.675,2.1,2.8),find(.6,2.5,3.1),-find(1-.0,2.4,3.1)];
if(!phone)spots[5]=find(T===5?.308:.325,-3.1,-2.2);if(!phone&&T===5){spots[4]=find(.632,2.4,3.1);spots[3]=find(.705,2.1,2.8);spots[2]=find(.785,1.65,2.5);}
machines.forEach((q,i)=>{const s=(i-T+6)%6,a=spots[s];q.g.position.set(Math.sin(a)*RING,0,Math.cos(a)*RING);
  if(phone&&(s===1||s===5))q.g.position.set(s===1?3.25:-3.25,0,RING-2.1);
  q.g.rotation.y=s?Math.atan2(cam.position.x-q.g.position.x,cam.position.z-q.g.position.z)+(s%2?.3:-.3):VIEW.turn;C.dim(i,s?.7:1);q.rim.rimK.value=s?.55:1.15;q.rim.rimD.value.set(s?.55:.72,.5,s?-.3:-.42).normalize();});

/* ---- message: an arc of light in the middle of the room, with the font's own letter widths ---- */
const lines=[];if(phone){let l='';for(const w of text.split(' ')){if((l+' '+w).trim().length>27){lines.push(l);l=w;}else l=(l+' '+w).trim();}lines.push(l);}else lines.push(text);
const FONT='600 92px Archivo',MONO='600 100px "Martian Mono"',ctx=document.createElement('canvas').getContext('2d');ctx.font=FONT;ctx.fontStretch='expanded';
/* its place on screen is given, its depth is the middle of the room */
const spot=(x,y,z)=>{const p=new THREE.Vector3(x/W*2-1,1-y/H*2,.5).unproject(cam).sub(cam.position);return p.multiplyScalar((z-cam.position.z)/p.z).add(cam.position);};
const mz=phone?RING-3.2:RING-5,mid=phone?spot(W/2,88,mz):spot(W*.60,H*.17,mz),per=(cam.position.z-mz)*2*tan/H,width=(phone?W-56:W*.52)*per;
const widest=Math.max(...lines.map(l=>ctx.measureText(l).width)),ms=width/widest*128,LINE=ms*.98,arcR=width*1.05,list=[];
lines.forEach((l,r)=>{const w=t=>ctx.measureText(t).width/128*ms,all=w(l);[...l].forEach((ch,i)=>{if(ch===' ')return;const x=w(l.slice(0,i))+w(ch)/2-all/2,a=x/arcR;list.push({ch,x,r,a,gain:T===4?.16:T===0&&r===lines.length-1&&i===l.length-1?1.5:1,p:new THREE.Vector3(mid.x+Math.sin(a)*arcR,mid.y-r*LINE,mz-arcR+Math.cos(a)*arcR)});});});
list.forEach(l=>l.m=M4(l.p.x,l.p.y,l.p.z,l.a,ms));scene.add(C.writing(list,FONT));
/* copies of the letters on their way into the machine */
m.g.updateMatrixWorld(true);const world=(x,y,z)=>m.body.localToWorld(new THREE.Vector3(x,y,z));
function pour(mouths,letters=list,each=.3){const drop=[];const order=letters.map((l,i)=>[Math.abs(l.x-(mouths[0].x-mid.x)*.4),i]).sort((p,q)=>p[0]-q[0]).slice(0,phone?14:21);
  order.forEach(([,i],n)=>{const l=letters[i],t=1-n/order.length,e=t*t*(3-2*t),to=mouths[n%mouths.length],st=l.p.clone();st.y-=ms*.55;const c1=st.clone().lerp(to,.25).setY(st.y-(st.y-to.y)*.35),c2=to.clone();c2.y+=(st.y-to.y)*.45;
    const q=new THREE.CubicBezierCurve3(st,c1,c2,to).getPoint(.06+e*.92),z=ms*.55*(1-e)+each*e;drop.push({ch:l.ch,m:M4(q.x,q.y,q.z,l.a*(1-e),z,z,0,(l.x>0?-1:1)*.4*Math.sin(e*3.1)),gain:.3+.5*e});});scene.add(C.writing(drop,FONT));}
const row=(s,{x=0,y,z,h,pitch,gain=.8,font=MONO,rx=0})=>[...s].map((ch,i)=>({ch,m:M4(x+(i-(s.length-1)/2)*pitch,y,z,0,h,h,rx),gain:typeof gain==='function'?gain(i):gain})).filter(q=>q.ch!==' ');
/* results are written round the band on the stand, or on the press's own ring */
const band=(s,{r=1.722,y=.23,h=.2,pitch=.118,gain=.7,font=MONO,par=m.g}={})=>{const list=[...s].map((ch,i)=>{const a=(i-(s.length-1)/2)*pitch/r-VIEW.turn;return{ch,m:M4(Math.sin(a)*r,y,Math.cos(a)*r,a,h),gain:typeof gain==='function'?gain(i):gain};}).filter(q=>q.ch!==' ');const o=C.writing(list,font);o.layers.set(1);par.add(o);};   // not mirrored: the tool names sit over that part of the floor

if(T===0){pour([world(0,U.throat-.1,0)]);const [a,b]=U.gap,c=[],ls=list.map(l=>l.ch);for(let r=0;r<5;r++)for(let i=0;i<30;i++){const t=(i+r*.37)/30*TAU,R=.62-r*.02;c.push({ch:ls[(i*7+r*3)%ls.length],m:M4(Math.sin(t)*R,a+.035+(r+.5)*(b-a-.05)/5,Math.cos(t)*R,t,.15,.085),gain:.5});}m.body.add(C.writing(c,FONT));
  band(out,{r:U.ring[0]+.006,y:U.ring[1],h:.185,pitch:U.ring[0]*TAU/64,gain:i=>marks[i]?.8:.16,par:m.body});}
if(T===1){pour(U.ins.map(x=>world(x,2.75,.1)));const bits=[...'Mee'].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('');
  m.body.add(C.writing([...'Mee'].map((ch,i)=>({ch,m:M4(U.ins[i],2.42,.412,0,.62),gain:.8})),FONT));m.body.add(C.writing([...out.slice(0,4)].map((ch,i)=>({ch,m:M4(U.outs[i],.52,.722,0,.46),gain:.8})),MONO));
  const q=[];[...bits].forEach((b,i)=>{if(b==='0')return;q.push({ch:'\u2588',m:M4(U.up(i),1.72,.112,0,.036,.16),gain:.75},{ch:'\u2588',m:M4(U.down(i),1.0,.112,0,.036,.16),gain:.75});for(const t of[.25,.6]){const x=U.up(i)*(1-t)+U.down(i)*t;q.push({ch:'\u2588',m:M4(x,1.5-t*.3,.118,0,.022,.12),gain:.7});}});m.body.add(C.writing(q,MONO));band(out.slice(0,40));}
if(T===2){pour([world(0,U.throat+.05,0)]);const [y,z]=U.window,q=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)q.push(...row(out.slice(r*16+c*4,r*16+c*4+4),{x:(c-1.5)*.348,y:y+(1-r)*.155,z,h:.16,pitch:.076,gain:.6}));m.body.add(C.writing(q,MONO));band(out.slice(0,40));}
if(T===3){const M=text.toUpperCase().charCodeAt(0)-65;U.outer.rotation.z=M/26*TAU;U.inner.rotation.z=(M+3)/26*TAU;pour([world(0,U.Y+1.35,.3)]);
  m.body.add(C.writing([{ch:'M',m:M4(0,U.Y+1.02,.225,0,.3),gain:.85},{ch:'P',m:M4(0,U.Y+.608,.32,0,.27),gain:.85}],FONT));band(out,{font:FONT,h:.24,pitch:.125});}
if(T===4){U.wheels.forEach((w,i)=>w.rotation.x=0);const tilt=-.2;m.body.add(C.writing([...out].map((ch,i)=>({ch,m:M4((i-5.5)*U.P,U.Y+Math.sin(.2)*(U.R+.012),Math.cos(.2)*(U.R+.012),0,.2,.2,tilt),gain:.85})),MONO));band(out,{pitch:.16,h:.22});}
if(T===5){pour([world(-1.66,U.Y+.6,U.F)]);U.b.position.x+=.0;const cyan=[];for(let i=0;i<13;i++)cyan.push({ch:'\u2588',m:M4((i-6)*.155,U.Y-.1,U.F+.075,0,.09,.024),gain:i<6?.8:.45});m.body.add(C.writing(cyan,MONO));
  m.body.add(C.writing([...row(out.slice(0,14),{y:.943,z:.41,h:.15,pitch:.08,gain:.5}),...row('Meet me at the',{y:.817,z:.41,h:.15,pitch:.08,gain:.85})],MONO));const s=out.slice(0,17)+' '+text.slice(0,17);band(s,{pitch:.112});}

/* ---- light: one strong key, a thin rim, haze ---- */
const at=(x,y,z)=>new THREE.Vector3(x,y,RING+z);
const K=[[-5,7.4,5.6,205],[5.2,7.2,5.4,185],[-5.6,6.6,4.8,225],[4.6,7.6,6,220],[-4.6,8,5.4,270],[-4.4,6.6,6.2,170]][T];
C.shine(at(K[0],K[1],K[2]),at(0,1.7,0),K[3]*(phone?.6:1),.27);C.beam.material.uniforms.k.value=.075;
L.wash.position.set(-2,5,2);L.wash.target.position.set(7,5.5,-20);L.wash.intensity=125;L.up.position.set(0,8,-6);L.up.intensity=22;
L.dataA.position.copy(mid).add(new THREE.Vector3(0,-.3,.6));L.dataA.intensity=T===4?1:11;const g=world(0,[1.2,1.4,1.3,2.3,1.6,1.1][T],1.25);L.dataB.position.copy(g);L.dataB.intensity=T===4?.2:.8;
const post=makePost(THREE,renderer),s=renderer.getDrawingBufferSize(new THREE.Vector2());post.size(s.x,s.y,4,true,true);
renderer.shadowMap.needsUpdate=true;C.bake();C.reflect(cam,s.x,s.y);post.render(scene,cam);document.documentElement.classList.add('ready');
window.__c={frame({mirror=true}={}){C.mirror.on.value=mirror?1:0;renderer.shadowMap.needsUpdate=true;if(mirror)C.reflect(cam,s.x,s.y);post.render(scene,cam);},size(w,h,dpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);renderer.getDrawingBufferSize(s);post.size(s.x,s.y,4,true);},THREE,C,cam,renderer,post,scene,out,
  boxes:()=>machines.map(q=>{const b=new THREE.Box3().setFromObject(q.body),v=new THREE.Vector3();let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);x0=Math.min(x0,(v.x+1)/2*W);x1=Math.max(x1,(v.x+1)/2*W);y0=Math.min(y0,(1-v.y)/2*H);y1=Math.max(y1,(1-v.y)/2*H);}return[x0,x1,y0,y1].map(Math.round)})};
