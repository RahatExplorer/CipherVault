/* One still frame of the chamber, for review. No motion yet. */
import * as THREE from '../vendor/three-0.188.0.min.js';
import {buildChamber} from './chamber.js';
import {makePost} from './post.js';
const $=s=>document.querySelector(s),TAU=Math.PI*2,W=innerWidth,H=innerHeight,phone=W<700,lite=false;
const text=$('[data-message]').textContent,hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');
$('.result').replaceChildren(...hash.match(/.{8}/g).map(t=>Object.assign(document.createElement('span'),{textContent:t})));
await Promise.all([document.fonts.load('600 20px Archivo'),document.fonts.load('600 20px "Martian Mono"')]);await document.fonts.ready;
const renderer=new THREE.WebGLRenderer({canvas:$('canvas'),antialias:false,depth:false,preserveDrawingBuffer:true});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.setPixelRatio(phone?2:1);renderer.setSize(W,H,false);
const C=buildChamber(THREE,renderer,lite),{scene,machines,lights:L,M4}=C;

/* the page says where the front machine goes, and how big */
const box=$('[data-front]').getBoundingClientRect(),FOV=phone?46:38,tan=Math.tan(FOV*Math.PI/360),RING=6.6;
const cam=new THREE.PerspectiveCamera(FOV,W/H,.1,80),size=Math.min(box.height/(phone?3.7:4),box.width/3.4),d=H/(2*tan*size);
const A0=phone?-.03:-.2,front=new THREE.Vector3(Math.sin(A0)*RING,1.9,Math.cos(A0)*RING);
cam.position.set(front.x*.55,phone?4.1:3.7,front.z+d);cam.lookAt(front.x*.55,phone?2.5:2.45,0);cam.updateMatrixWorld();
const v=front.clone().project(cam),sx=(v.x+1)/2*W,sy=(1-v.y)/2*H;cam.setViewOffset(W,H,sx-(box.x+box.width/2),sy-(box.y+box.height/2),W,H);cam.updateMatrixWorld();
/* the others stand closer together at the back */
const at=phone?[0,1.25,2.2,2.95,-2.1,-1.2]:[0,1.55,2.2,2.95,-2.25,-1.5];
machines.forEach(({g},i)=>{const a=A0+at[i];g.position.set(Math.sin(a)*RING,0,Math.cos(a)*RING);g.rotation.y=i?Math.atan2(cam.position.x-g.position.x,cam.position.z-g.position.z)*.75+(i%2?.25:-.25):A0+.22;C.dim(i,i?.85:1);});

/* message: an arc of light in the middle of the room, set with the font's own letter widths */
const chars=[...text],per=19,lines=[];if(phone){let l='';for(const w of text.split(' ')){if((l+' '+w).trim().length>per){lines.push(l);l=w;}else l=(l+' '+w).trim();}lines.push(l);}else lines.push(text);
const FONT='600 92px Archivo',mc=document.createElement('canvas').getContext('2d');mc.font=FONT;mc.fontStretch='expanded';
const ms=phone?.42:.5,LINE=phone?.45:0,mr=3.2,arcR=phone?4.4:6.4,my=phone?5.16:5.35,face=phone?A0:A0*.9,list=[];
lines.forEach((l,r)=>{const w=t=>mc.measureText(t).width/128*ms*1.04,all=w(l);[...l].forEach((ch,i)=>{if(ch===' ')return;const x=w(l.slice(0,i))+w(ch)/2-all/2,a=face+x/arcR;
  list.push({ch,x,gain:1,p:new THREE.Vector3(Math.sin(a)*arcR-Math.sin(face)*(arcR-mr),my-r*LINE,Math.cos(a)*arcR-Math.cos(face)*(arcR-mr)),a});});});
list.forEach(l=>l.m=M4(l.p.x,l.p.y,l.p.z,l.a,ms));scene.add(C.writing(list,FONT));
/* a copy of every letter leaves its own place and runs into the press */
const P=machines[0],ST=C.STAND,mouth=new THREE.Vector3(front.x,ST+P.body.userData.throat,front.z),drop=[],letters=list.map(l=>l.ch),low=my-(lines.length-1)*LINE,s0=new THREE.Vector3(Math.sin(face)*mr,low,Math.cos(face)*mr);
const order=list.map((l,i)=>[Math.abs(l.x),i]).filter(([,i])=>!phone||list[i].p.y<low+.01).sort((p,q)=>p[0]-q[0]).slice(0,phone?99:28);
order.forEach(([,i],n)=>{const l=list[i],t=1-n/order.length,e=t*t*(3-2*t),st=l.p.clone().setY(low-.12),c1=st.clone().lerp(mouth,.3).setY(low-.75),c2=mouth.clone().add(new THREE.Vector3((l.x>0?1:-1)*.1,1.1,0));
  const q=new THREE.CubicBezierCurve3(st,c1,c2,mouth.clone().add(new THREE.Vector3(0,-.2,0))).getPoint(.1+e*.9),z=ms*(.62-.22*e);drop.push({ch:l.ch,m:M4(q.x,q.y,q.z,l.a*(1-e)+A0*e,z,z,0,(l.x>0?-1:1)*.5*Math.sin(e*3.1)),gain:.35+.5*e});});
scene.add(C.writing(drop,FONT));
/* crushed between platen and die */
const [g0,g1]=P.body.userData.gap,crush=[];for(let r=0;r<5;r++)for(let i=0;i<30;i++){const a=(i+r*.37)/30*TAU,R=.62-r*.02;crush.push({ch:letters[(i*7+r*3)%letters.length],m:M4(Math.sin(a)*R,g0+.035+(r+.5)*(g1-g0-.05)/5,Math.cos(a)*R,a,.15,.085),gain:.5});}
P.body.add(C.writing(crush,'600 100px Archivo'));
/* and written round the ring as the fingerprint */
const [hr,hy]=P.body.userData.ring,out=[...hash].map((ch,i)=>{const a=(i-14)/64*TAU;return{ch,m:M4(Math.sin(a)*(hr+.006),hy,Math.cos(a)*(hr+.006),a,.185),gain:.62};});
P.body.add(C.writing(out,'600 104px "Martian Mono"'));

const place=(l,p,t,i)=>{l.position.set(...p);if(l.target)l.target.position.set(...t);l.intensity=i;};
place(L.key,[front.x-4,6.6,front.z+7.6],[front.x,1.7,front.z],185);
place(L.rim,[front.x+5,8.2,front.z-7],[front.x,1.8,front.z],62);
place(L.wash,[0,3.2,-2],[1.5,4.6,-18],230);place(L.up,[0,6.6,-5],0,60);
place(L.dataA,[s0.x,my-.2,s0.z+.3],0,12);const gp=P.g.position;place(L.dataB,[gp.x+Math.sin(A0)*.9,ST+1.2,gp.z+1.15],0,.8);
const post=makePost(THREE,renderer),s=renderer.getDrawingBufferSize(new THREE.Vector2());post.size(s.x,s.y,4,true);
C.reflect(cam,s.x,s.y);post.render(scene,cam);document.documentElement.classList.add('ready');
window.__c={C,cam,renderer,hash};
