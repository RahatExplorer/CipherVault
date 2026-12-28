/* The six tools as machines. Each stands on y 0, faces +z, is about 2.6 wide and 2.9 tall.
   Built from bevelled plates and turned parts, with screws and engraved marks, in the door's steel. */
import {kit} from './parts.js';
const TAU=Math.PI*2;

export function machineKit(THREE,lite,env){
  const base=kit(THREE,lite),K={...base,lathe:pts=>base.lathe([...pts].reverse())};   // profiles here run from the top, out and down
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d');cx.fillStyle='#b4b4b4';cx.fillRect(0,0,1024,1024);
  for(let i=0;i<15000;i++){const v=95+rnd()*160|0,y=rnd()*1024|0,x=rnd()*1024,w=80+rnd()*700;cx.fillStyle=`rgba(${v},${v},${v},${.12+rnd()*.38})`;cx.fillRect(x,y,w,1);cx.fillRect(x-1024,y,w,1);}
  const brush=new THREE.CanvasTexture(cv);brush.wrapS=brush.wrapT=THREE.RepeatWrapping;brush.anisotropy=16;brush.repeat.set(.18,.8);
  const steel=(color,roughness,bump=.5)=>new THREE.MeshPhysicalMaterial({color,roughness,metalness:1,roughnessMap:brush,bumpMap:brush,bumpScale:bump*.35,anisotropy:lite?0:.7,envMap:env});
  const set=()=>({plate:steel('#7f8b91',.5),dark:steel('#3f494e',.52),bright:steel('#a3adb1',.4,.3),
    pipe:new THREE.MeshStandardMaterial({color:'#5d686e',roughness:.34,metalness:1,envMap:env}),
    black:new THREE.MeshStandardMaterial({color:'#0b0f11',roughness:.6,metalness:.6,envMap:env}),
    brass:new THREE.MeshPhysicalMaterial({color:'#b98a42',roughness:.36,metalness:1,roughnessMap:brush,envMap:env})});
  const add=(g,m,par,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
  const inst=(g,m,par,n,fn)=>{const o=K.many(g,m,n,fn);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
  /* solid of revolution round the vertical. Points run from the top centre, out, and down */
  const turned=pts=>K.lathe(pts).rotateX(-Math.PI/2);
  const box=(w,h,d,b=.03,r=.05)=>K.plate(w,h,d,b,r).translate(0,0,-d/2);
  const slab=(w,d,h,b=.03,r=.1)=>{const s=new THREE.Shape(),x=w/2-r,y=d/2-r;s.absarc(x,-y,r,-Math.PI/2,0);s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.closePath();
    return base.grain(base.extrude(s,h,b,lite?2:5,lite?6:16)).rotateX(-Math.PI/2);};           // lies flat, bottom at y 0
  const rod=(r,h)=>turned([[0,h],[r-.012,h],[r,h-.012],[r,.012],[r-.012,0],[0,0]]);
  /* socket screws: list of [x,y,z], facing z or y */
  const head=K.lathe([[0,.03],[.55,.03],[.56,.62],[.62,.7],[.9,.7],[1,.6],[1,0]]);
  const screws=(par,m,list,r=.045,dir='z')=>{const f=(o,i)=>{o.position.set(...list[i]);o.scale.setScalar(r);if(dir==='y')o.rotation.x=-Math.PI/2;if(dir==='x')o.rotation.y=Math.PI/2;};
    inst(head,m.bright,par,list.length,f);inst(new THREE.CylinderGeometry(.5,.5,.1,6).rotateX(Math.PI/2).translate(0,0,.05),m.black,par,list.length,f);};
  /* engraving: dark cut with a thin lit lower edge */
  const cut=(w,h,draw,px=256,pale)=>{const c=document.createElement('canvas');c.width=Math.round(w*px);c.height=Math.round(h*px);const x=c.getContext('2d');
    const run=(style,dy)=>{x.save();x.translate(0,dy);x.fillStyle=x.strokeStyle=style;draw(x,c.width,c.height);x.restore();};
    if(pale){run('#020304',-Math.max(1,px/110));run('#aebbc1',0);}else{run('rgba(214,226,232,.5)',Math.max(1,px/130));run('#070a0c',0);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t;};
  const mark=t=>new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.75,metalness:.35,envMap:env,envMapIntensity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const word=(text,w,h,size=.72,font='600 {}px Archivo')=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),mark(cut(w,h,(x,W,H)=>{x.font=font.replace('{}',H*size);if('fontStretch' in x)x.fontStretch='expanded';x.textAlign='center';x.textBaseline='middle';x.fillText(text,W/2,H*.54);},320,true)));
  const put=(o,par,x,y,z)=>{o.position.set(x,y,z);par.add(o);o.receiveShadow=true;return o;};
  return {...K,THREE,set,add,inst,turned,box,slab,rod,screws,cut,mark,word,put,steel,brush};
}

const MONO='600 {}px "Martian Mono"';

/* Hashing: a press. The message drops in at the top and is crushed between platen and die */
export function press(k,m){
  const {THREE,add,inst,turned,box,slab,rod,screws,word,put}=k,g=new THREE.Group();
  add(turned([[0,.3],[1.05,.3],[1.07,.27],[1.36,.27],[1.4,.23],[1.4,0]]),m.plate,g);
  /* the ring that the fingerprint is written on */
  add(turned([[1.0,.62],[1.2,.62],[1.23,.59],[1.23,.56],[1.2,.545],[1.2,.335],[1.23,.32],[1.23,.3],[1.2,.27]]),m.dark,g);
  add(turned([[0,.99],[.66,.99],[.7,.95],[.7,.9],[.66,.87],[.66,.8],[.78,.74],[.86,.66],[.98,.61],[1.02,.56],[1.02,.3]]),m.plate,g);
  add(turned([[0,1.035],[.55,1.035],[.58,1.01],[.58,.98]]),m.dark,g);
  const C=[[.93,.62],[-.93,.62],[.93,-.62],[-.93,-.62]];
  for(const [x,z] of C){
    add(rod(.125,1.95),m.bright,g,x*.86,.3,z*.86);
    for(const y of[.62,2.0])add(turned([[0,.12],[.17,.12],[.19,.1],[.19,.02],[.17,0],[0,0]]),m.dark,g,x*.86,y,z*.86);
    add(turned([[0,.2],[.1,.2],[.12,.18],[.12,.09],[.2,.09],[.21,.075],[.21,0]]),m.dark,g,x*.86,2.62,z*.86);
  }
  /* crown */
  add(slab(2.24,1.62,.5,.05,.26),m.plate,g,0,2.12,0);
  add(box(1.5,.3,.06,.018,.04),m.dark,g,0,2.37,.81);
  put(word('SHA-256',1.1,.2,.8),g,0,2.37,.843);
  screws(g,m,[[-.66,2.46,.838],[.66,2.46,.838],[-.66,2.28,.838],[.66,2.28,.838]],.032);
  screws(g,m,[[-.98,2.37,.8],[.98,2.37,.8]],.06);
  /* throat: an open turned funnel */
  add(turned([[.3,2.2],[.3,2.72],[.52,2.93],[.56,2.95],[.62,2.95],[.65,2.92],[.65,2.84],[.6,2.8],[.6,2.7],[.66,2.66],[.66,2.6]]),m.bright,g);
  inst(box(.05,.16,.05,.01,.01),m.dark,g,24,(o,i)=>{const a=i/24*TAU;o.position.set(Math.cos(a)*.61,2.75,Math.sin(a)*.61);o.rotation.y=-a;});
  /* ram */
  const ram=new THREE.Group();g.add(ram);
  add(rod(.34,.72),m.bright,ram,0,1.62,0);
  add(turned([[0,.3],[.42,.3],[.46,.26],[.46,.18],[.7,.14],[.76,.1],[.76,.02],[.73,0],[0,0]]),m.plate,ram,0,1.36,0);
  inst(box(.1,.16,.05,.012,.02),m.dark,ram,20,(o,i)=>{const a=i/20*TAU;o.position.set(Math.cos(a)*.47,1.58,Math.sin(a)*.47);o.rotation.y=Math.PI/2-a;});
  screws(ram,m,[...Array(10)].map((_,i)=>{const a=(i+.5)/10*TAU;return[Math.cos(a)*.6,1.51,Math.sin(a)*.6];}),.035,'y');
  /* hydraulics */
  for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([[s*1.12,2.3,-.1],[s*1.33,2.28,-.1],[s*1.36,2.05,-.1],[s*1.36,1.0,-.1],[s*1.33,.7,-.1],[s*1.22,.5,-.15]].map(p=>new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(c,64,.045,16),m.pipe,g);for(const y of[1.95,1.1])add(rod(.068,.1),m.brass,g,s*1.36,y,-.1);}
  /* pressure gauge */
  const d=new THREE.Group();d.position.set(1.08,1.62,.78);g.add(d);
  add(k.lathe([[0,.02],[.17,.02],[.18,.07],[.215,.07],[.225,.05],[.225,-.05],[0,-.05]]),m.bright,d);
  add(rod(.03,.32),m.dark,d,-.1,-.28,-.06);
  const face=k.cut(.36,.36,(x,W)=>{x.lineWidth=W*.018;for(let i=0;i<=10;i++){const a=Math.PI*.75+i/10*Math.PI*1.5;x.beginPath();x.moveTo(W/2+Math.cos(a)*W*.32,W/2+Math.sin(a)*W*.32);x.lineTo(W/2+Math.cos(a)*W*.42,W/2+Math.sin(a)*W*.42);x.stroke();}},700);
  add(new THREE.CircleGeometry(.17,48),m.plate,d,0,0,.024);put(new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),k.mark(face)),d,0,0,.027);
  const nd=add(box(.16,.016,.01,.003,.004),m.brass,d,.03,.04,.045);nd.rotation.z=.9;
  screws(g,m,[...Array(12)].map((_,i)=>{const a=(i+.5)/12*TAU;return[Math.cos(a)*1.29,.27,Math.sin(a)*1.29];}),.045,'y');
  g.userData={ram,gap:[1.04,1.36],throat:2.95,ring:[1.206,.44]};return g;
}

/* Encoder: 24 bits, three bytes. The rows regroup them from 3 x 8 into 4 x 6 */
export function encoder(k,m){
  const {THREE,add,inst,box,slab,rod,screws,word,put}=k,g=new THREE.Group();
  add(slab(2.7,1.3,.26,.04,.12),m.plate,g);
  for(const s of[-1,1]){add(box(.2,2.36,1.0,.035,.05),m.plate,g,s*1.2,1.44,0);add(box(.34,.2,1.1,.03,.04),m.dark,g,s*1.14,.36,0);
    screws(g,m,[[s*1.2,.75,.5],[s*1.2,1.44,.5],[s*1.2,2.13,.5]],.05);}
  add(slab(2.62,1.1,.2,.035,.08),m.plate,g,0,2.62,0);put(word('Base64',.9,.17,.85),g,0,2.72,.553);
  screws(g,m,[[-1.05,2.72,.55],[1.05,2.72,.55]],.045);
  const bits='010011010110010101100101',rows=[0,.12,-.1,0];
  for(let r=0;r<4;r++){const y=2.3-r*.53;for(const z of[-.3,.3])add(rod(.045,2.24).rotateZ(Math.PI/2),m.bright,g,1.12,y,z);
    const row=new THREE.Group();row.position.set(rows[r],y,0);g.add(row);
    for(let c=0;c<6;c++){const on=bits[r*6+c]==='1';add(box(.3,.42,.78,.03,.045),on?m.bright:m.dark,row,(c-2.5)*.335,0,on?.12:0);
      put(word(bits[r*6+c],.2,.26,.8,MONO),row,(c-2.5)*.335,0,(on?.12:0)+.394);}}
  add(box(.1,.5,.06,.012,.03),m.brass,g,1.2,1.1,.53);
  return g;
}

/* AES Vault: a laminated padlock */
export function padlock(k,m){
  const {THREE,add,slab,rod,screws,lathe,box,word,put}=k,g=new THREE.Group();
  add(slab(2.3,1.35,.16,.035,.2),m.dark,g);
  for(let i=0;i<9;i++)add(slab(i%2?1.98:2.06,i%2?1.0:1.08,.15,.024,.24),i%2?m.dark:m.plate,g,0,.16+i*.155,0);
  const s=new THREE.Group();g.add(s);
  add(new THREE.TorusGeometry(.6,.17,32,80,Math.PI),m.pipe,s,0,2.08,0);for(const x of[-.6,.6]){add(rod(.17,.62),m.bright,s,x,1.47,0);add(k.turned([[.17,.1],[.27,.1],[.3,.07],[.3,0]]),m.dark,g,x,1.555,0);}
  add(box(1.16,.9,.08,.02,.1),m.plate,g,0,.86,.545);
  screws(g,m,[[-.48,1.2,.585],[.48,1.2,.585],[-.48,.52,.585],[.48,.52,.585]],.045);
  add(lathe([[.06,.02],[.13,.02],[.15,.06],[.24,.06],[.27,.03],[.27,-.02]]),m.brass,g,0,.93,.6);
  add(new THREE.CircleGeometry(.14,40),m.black,g,0,.93,.622);add(box(.07,.24,.02,.004,.02),m.black,g,0,.82,.63);
  put(word('AES-256',.62,.12,.85),g,0,.55,.59);
  return g;
}

/* Ciphers: two rings of letters. The inner one turns */
export function dial(k,m){
  const {THREE,add,inst,slab,box,lathe,screws,cut,mark,put}=k,g=new THREE.Group(),Y=1.62;
  add(slab(2.3,1.3,.22,.04,.16),m.plate,g);
  for(const s of[-1,1]){const a=add(box(.26,1.55,.42,.035,.07),m.dark,g,s*.86,.86,-.2);a.rotation.z=s*-.16;screws(g,m,[[s*.93,.42,.02],[s*.8,1.12,.02]],.05);}
  const D=new THREE.Group();D.position.set(0,Y,.06);g.add(D);
  add(lathe([[.8,.1],[.84,.14],[1.2,.14],[1.27,.09],[1.27,.04],[1.23,.01],[1.23,-.04],[1.27,-.07],[1.27,-.16],[1.2,-.2],[0,-.2]]),m.plate,D);
  inst(box(.05,.05,.14,.01,.01),m.dark,D,78,(o,i)=>{const a=i/78*TAU;o.position.set(Math.cos(a)*1.265,Math.sin(a)*1.265,-.115);o.rotation.z=a;});
  const abc=(R,size,off)=>cut(R*2,R*2,(x,W)=>{x.font=`600 ${size*W}px Archivo`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=W*.0022;
    for(let i=0;i<26;i++){x.save();x.translate(W/2,W/2);x.rotate(i/26*TAU);x.fillText(String.fromCharCode(65+i),0,-W*off);x.rotate(TAU/52);x.beginPath();x.moveTo(0,-W*(off+.03));x.lineTo(0,-W*(off-.03));x.stroke();x.restore();}},lite(k)?300:640);
  put(new THREE.Mesh(new THREE.CircleGeometry(1.2,96),mark(abc(1.2,.056,.425))),D,0,0,.144);
  const n=new THREE.Group();n.rotation.z=TAU*3/26;D.add(n);
  add(lathe([[0,.2],[.44,.2],[.46,.23],[.76,.23],[.79,.2],[.79,.05]]),m.dark,n);put(new THREE.Mesh(new THREE.CircleGeometry(.76,96),mark(abc(.76,.075,.415))),n,0,0,.234);
  add(lathe([[0,.5],[.2,.5],[.24,.46],[.24,.34],[.3,.3],[.34,.24],[.34,.2]]),m.bright,n);
  inst(box(.05,.035,.12,.008,.01),m.dark,n,28,(o,i)=>{const a=i/28*TAU;o.position.set(Math.cos(a)*.243,Math.sin(a)*.243,.4);o.rotation.z=a;});
  add(box(.05,.3,.03,.008,.02),m.brass,n,0,.6,.245);
  add(box(.16,.2,.36,.03,.04),m.brass,g,0,Y+1.3,.02);
  return g;
}

/* Passwords: five character wheels on one axle */
export function wheels(k,m){
  const {THREE,add,inst,slab,box,lathe,screws,cut,rod,mark}=k,g=new THREE.Group(),Y=1.5,R=.98;
  add(slab(2.7,1.5,.24,.04,.14),m.plate,g);
  for(const s of[-1,1]){add(box(.2,1.75,.95,.035,.3),m.plate,g,s*1.2,1.1,0);const h=add(lathe([[0,.1],[.22,.1],[.25,.07],[.25,0]]),m.bright,g,s*1.3,Y,0);h.rotation.y=s*Math.PI/2;screws(g,m,[[s*1.2,.5,.475],[s*1.2,1.0,.475]],.05);}
  add(rod(.16,2.7).rotateZ(Math.PI/2),m.bright,g,1.35,Y,0);
  const sets=['ABCDEFGHJKLM','246789#%&+=?','npqrstuvwxyz','QRSTUVWXYZ34','abcdefghkm59'];
  sets.forEach((ch,i)=>{const w=new THREE.Group();w.position.set((i-2)*.43,Y,0);w.rotation.x=[.1,-.16,.3,.02,-.3][i];g.add(w);
    const b=add(lathe([[.2,.19],[.7,.19],[.74,.165],[R-.05,.165],[R,.13],[R,-.13],[R-.05,-.165],[.74,-.165],[.7,-.19],[.2,-.19]]),i%2?m.dark:m.plate,w);b.rotation.y=Math.PI/2;
    const t=cut(TAU*R,.24,(x,W,H)=>{x.font=`600 ${H*.78}px "Martian Mono"`;x.textAlign='center';x.textBaseline='middle';[...ch].forEach((c,j)=>{x.save();x.translate((j+.5)/ch.length*W,H/2);x.rotate(Math.PI/2);x.fillText(c,0,H*.04);x.restore();});},256);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(R+.003,R+.003,.24,96,1,true).rotateZ(Math.PI/2),mark(t));w.add(band);
    inst(box(.05,.06,.05,.01,.01),m.black,w,24,(o,j)=>{const a=j/24*TAU;o.position.set(.168,Math.sin(a)*.86,Math.cos(a)*.86);o.rotation.x=-a;});});
  add(box(2.2,.035,.05,.01,.01),m.brass,g,0,Y+.21,R+.03);add(box(2.2,.035,.05,.01,.01),m.brass,g,0,Y-.21,R+.03);
  for(const s of[-1,1])add(box(.05,.5,.9,.01,.02),m.dark,g,s*1.08,Y,.62);
  return g;
}

/* RSA Keys: one lock, two keys */
export function keys(k,m){
  const {THREE,add,slab,box,lathe,rod,screws,turned,word,put}=k,g=new THREE.Group();
  add(slab(2.6,1.3,.2,.04,.14),m.dark,g);add(slab(2.3,1.05,.78,.05,.12),m.plate,g,0,.2,0);
  add(box(1.3,.34,.05,.014,.04),m.dark,g,0,.6,.53);put(word('RSA-OAEP',1.0,.19,.8),g,0,.6,.558);
  screws(g,m,[[-.98,.8,.525],[.98,.8,.525],[-.98,.4,.525],[.98,.4,.525]],.05);
  const key=(x,lift,accent)=>{const q=new THREE.Group();q.position.set(x,lift,0);g.add(q);
    add(turned([[.14,.12],[.26,.12],[.3,.08],[.3,0]]),m.dark,g,x,.98,0);
    add(rod(.12,1.5),m.bright,q,0,.7,0);for(const y of[1.5,1.95,2.08])add(turned([[.1,.07],[.17,.07],[.19,.05],[.19,.02],[.17,0],[.1,0]]),y>2?accent:m.plate,q,0,y,0);
    add(lathe([[.24,.08],[.26,.11],[.42,.11],[.46,.07],[.46,-.07],[.42,-.11],[.26,-.11],[.24,-.08],[.24,.08]]),m.plate,q,0,2.55,0);
    add(lathe([[.3,.125],[.385,.125]]),accent,q,0,2.55,0);
    [[.95,.34],[1.12,.24],[1.29,.34]].forEach(([y,w])=>add(box(w,.13,.12,.02,.02),m.bright,q,.1+w/2,y,0));};
  key(-.58,-.12,m.dark);key(.58,.22,m.brass);
  return g;
}
const lite=k=>k.N<100;
export const MACHINES=[press,encoder,padlock,dial,wheels,keys];
