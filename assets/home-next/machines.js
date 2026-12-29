/* The six tools as machines. Each stands on y 0, faces +z, is about 2.6 wide and 2.9 tall.
   Built from bevelled plates and turned parts, with screws and engraved marks, in the door's steel. */
import {kit} from './parts.js';
const TAU=Math.PI*2;

export function machineKit(THREE,lite,env){
  const base=kit(THREE,lite,48),K={...base,lathe:pts=>base.lathe([...pts].reverse())};   // profiles here run from the top, out and down
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d');cx.fillStyle='#b4b4b4';cx.fillRect(0,0,1024,1024);
  for(let i=0;i<15000;i++){const v=95+rnd()*160|0,y=rnd()*1024|0,x=rnd()*1024,w=80+rnd()*700;cx.fillStyle=`rgba(${v},${v},${v},${.12+rnd()*.38})`;cx.fillRect(x,y,w,1);cx.fillRect(x-1024,y,w,1);}
  const brush=new THREE.CanvasTexture(cv);brush.wrapS=brush.wrapT=THREE.RepeatWrapping;brush.anisotropy=lite?4:16;brush.repeat.set(.18,.8);
  const steel=(color,roughness,bump=.5)=>new THREE.MeshPhysicalMaterial({color,roughness,metalness:1,roughnessMap:brush,bumpMap:brush,bumpScale:bump*.35,anisotropy:lite?0:.7,envMap:env});
  const set=()=>({plate:steel('#7f8b91',.5),dark:steel('#3f494e',.52),base:new THREE.MeshStandardMaterial({color:'#262d31',roughness:.46,metalness:.95,roughnessMap:brush,bumpMap:brush,bumpScale:.15,envMap:env}),bright:steel('#a3adb1',.4,.3),
    pipe:new THREE.MeshStandardMaterial({color:'#5d686e',roughness:.34,metalness:1,envMap:env}),
    black:new THREE.MeshStandardMaterial({color:'#0b0f11',roughness:.6,metalness:.6,envMap:env}),
    brass:new THREE.MeshPhysicalMaterial({color:'#b98a42',roughness:.36,metalness:1,roughnessMap:brush,envMap:env})});
  /* what use leaves behind: hand marks (r), fine scratches in all directions (g), the skin of a casting (b) */
  const wear=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),A=new Uint8ClampedArray(n*n*4).fill(255);
    const layer=draw=>{x.globalAlpha=1;x.filter='none';x.fillStyle='#808080';x.fillRect(0,0,n,n);draw();return x.getImageData(0,0,n,n).data;},wrap=f=>{for(const a of[-n,0,n])for(const b of[-n,0,n]){x.save();x.translate(a,b);f();x.restore();}};
    const L=[layer(()=>{for(let i=0;i<110;i++){const X=rnd()*n,Y=rnd()*n,r=14+rnd()*70,v=rnd()<.5?0:255,k=.05+rnd()*.12;wrap(()=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${v},${v},${v},${k})`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2);});}}),
      layer(()=>{for(let i=0;i<420;i++){const X=rnd()*n,Y=rnd()*n,a=rnd()*TAU,l=10+rnd()**2*160,b=(rnd()-.5)*18;x.lineWidth=.5+rnd()*.7;x.strokeStyle=`rgba(${rnd()<.75?'255,255,255':'0,0,0'},${.15+rnd()*.5})`;wrap(()=>{x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l/2+b,Y+Math.sin(a)*l/2+b,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke();});}}),
      layer(()=>{for(let i=0;i<5200;i++){const X=rnd()*n,Y=rnd()*n,r=1.2+rnd()*3.4,v=rnd()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${.06+rnd()*.2})`;wrap(()=>{if(X<-5||X>n+5)return;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();});}})];
    for(let i=0;i<n*n;i++)for(let j=0;j<3;j++)A[i*4+j]=L[j][i*4];x.putImageData(new ImageData(A,n,n),0,0);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;})();
  /* how each material ages: hand marks, scratches, worn edges, dust, cast skin */
  const AGE={plate:[.7,1,1,.5,0],dark:[.75,1,.9,.6,.12],base:[.5,.5,.75,.8,1],bright:[.8,.9,.5,.25,0],pipe:[.7,.6,.3,.3,0],black:[.3,.2,.4,.7,.3],brass:[.6,.5,.8,.3,0]};
  /* thin light along the edges that face the back light. Cheaper and cleaner than another lamp */
  const rimmed=(ms,u)=>{for(const [name,q] of Object.entries(ms)){const age=AGE[name].map(v=>v.toFixed(2)),phys=q.isMeshPhysicalMaterial;q.customProgramCacheKey=()=>name;q.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{wearT:{value:wear}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vNo=normal;\n#ifdef USE_INSTANCING\nvO=(instanceMatrix*vec4(position,1.)).xyz;vNo=mat3(instanceMatrix)*normal;\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float rimK;uniform vec3 rimD;uniform sampler2D wearT;varying vec3 vO,vNo;')
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      {vec3 w=abs(normalize(vNo));vec2 q=w.y>.6?vO.xz:w.x>.6?vO.zy:vO.xy;vec3 big=texture2D(wearT,q*.21+vO.yy*.07).rgb,fine=texture2D(wearT,q*.83+.37).rgb;
        float hand=(big.r-.5)*2.,px=length(fwidth(vViewPosition)),bend=length(fwidth(normalize(vNormal)))/max(px,1e-5);
        float edge=smoothstep(14.,34.,bend)*(1.-smoothstep(.02,.05,px))*smoothstep(.36,.6,big.r+fine.b*.35-.1);
        float up=smoothstep(.75,.98,normalize(vNo).y);
        roughnessFactor+=hand*.34*${age[0]}-max(0.,fine.g-.5)*.3*${age[1]}+(fine.b-.5)*.5*${age[4]};
        diffuseColor.rgb*=1.-max(0.,-hand)*.55*${age[0]};
        diffuseColor.rgb+=max(0.,fine.g-.52)*.35*${age[1]}*(.3+diffuseColor.rgb);
        diffuseColor.rgb*=1.+(fine.b-.5)*.9*${age[4]};
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(${name==='brass'?'.12,.08,.03':'.11,.12,.125'}),edge*${age[2]});roughnessFactor-=edge*.1;
        float dust=up*${age[3]}*smoothstep(.45,.75,big.r)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.135,.135),dust*.35);roughnessFactor=clamp(roughnessFactor+dust*.3,.16,1.);
      }`).replace('#include <opaque_fragment>',`{float e=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=vec3(.86,.94,1.)*rimK*pow(e,3.2)*smoothstep(.05,.7,dot(normal,rimD))*(1.-smoothstep(.55,.92,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));}
      #include <opaque_fragment>`);};}return ms;};
  /* join everything that shares a material and never moves: a few draws instead of a hundred */
  const join=root=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map();
    const walk=o=>{if(o!==root&&o.userData.move){join(o);return;}if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o);}[...o.children].forEach(walk);};[...root.children].forEach(walk);
    for(const [mat,list] of by){if(list.length<2)continue;const parts=list.map(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!g.attributes.tangent)base.grain(g);return g;});
      const g=new THREE.BufferGeometry();for(const [n,z] of [['position',3],['normal',3],['uv',2],['tangent',4]]){const a=new Float32Array(parts.reduce((s,p)=>s+p.attributes[n].array.length,0));let at=0;for(const p of parts){a.set(p.attributes[n].array,at);at+=p.attributes[n].array.length;}g.setAttribute(n,new THREE.BufferAttribute(a,z));}
      list.forEach(o=>o.removeFromParent());const o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=true;root.add(o);}
    return root;};
  const add=(g,m,par,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
  const inst=(g,m,par,n,fn)=>{const o=K.many(g,m,n,fn);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
  /* solid of revolution round the vertical. Points run from the top centre, out, and down */
  const turned=pts=>K.lathe(pts).rotateX(-Math.PI/2);
  const box=(w,h,d,b=.03,r=.05)=>K.plate(w,h,d,b,r).translate(0,0,-d/2);
  const slab=(w,d,h,b=.03,r=.1)=>{const s=new THREE.Shape(),x=w/2-r,y=d/2-r;s.absarc(x,-y,r,-Math.PI/2,0);s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.closePath();
    return base.grain(base.extrude(s,h,b,lite?2:5,lite?6:16)).rotateX(-Math.PI/2);};           // lies flat, bottom at y 0
  const rod=(r,h)=>turned([[0,h],[r-.012,h],[r,h-.012],[r,.012],[r-.012,0],[0,0]]);
  /* socket screws: list of [x,y,z], facing z or y */
  const head=new THREE.LatheGeometry([[1,0],[1,.6],[.9,.7],[.62,.7],[.56,.62],[.55,.03],[0,.03]].map(p=>new THREE.Vector2(...p)),lite?9:18).rotateX(Math.PI/2);
  const screws=(par,m,list,r=.045,dir='z')=>{const f=(o,i)=>{o.position.set(...list[i]);o.scale.setScalar(r);if(dir==='y')o.rotation.x=-Math.PI/2;if(dir==='x')o.rotation.y=Math.PI/2;};
    inst(head,m.pipe,par,list.length,f).layers.set(1);inst(new THREE.CylinderGeometry(.5,.5,.1,6).rotateX(Math.PI/2).translate(0,0,.05),m.black,par,list.length,f).layers.set(1);};   // layer 1: too small to show in the floor
  /* engraving: dark cut with a thin lit lower edge */
  const cut=(w,h,draw,px=256,pale)=>{const c=document.createElement('canvas');c.width=Math.round(w*px);c.height=Math.round(h*px);const x=c.getContext('2d');
    const run=(style,dy)=>{x.save();x.translate(0,dy);x.fillStyle=x.strokeStyle=style;draw(x,c.width,c.height);x.restore();};
    if(pale){run('#020304',-Math.max(1,px/110));run('#aebbc1',0);}else{run('rgba(214,226,232,.5)',Math.max(1,px/130));run('#070a0c',0);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t;};
  const mark=t=>new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.75,metalness:.35,envMap:env,envMapIntensity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const word=(text,w,h,size=.72,font='600 {}px Archivo')=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),mark(cut(w,h,(x,W,H)=>{x.font=font.replace('{}',H*size);if('fontStretch' in x)x.fontStretch='expanded';x.textAlign='center';x.textBaseline='middle';x.fillText(text,W/2,H*.54);},320,true)));
  const put=(o,par,x,y,z)=>{o.position.set(x,y,z);par.add(o);o.receiveShadow=true;return o;};
  return {...K,THREE,wear,ageOf:name=>AGE[name]&&[...AGE[name],name==='brass'?1:0],set,rimmed,join,add,inst,turned,box,slab,rod,screws,cut,mark,word,put,steel,brush};
}

const MONO='600 {}px "Martian Mono"';

/* Hashing: a press. The message drops in at the top and is crushed between platen and die */
export function press(k,m){
  const {THREE,add,inst,turned,box,slab,rod,screws,word,put}=k,g=new THREE.Group();
  add(turned([[0,.3],[1.05,.3],[1.07,.27],[1.36,.27],[1.4,.23],[1.4,0]]),m.plate,g);
  /* the ring that the fingerprint is written on */
  add(turned([[1.0,.62],[1.2,.62],[1.23,.59],[1.23,.56],[1.2,.545],[1.2,.335],[1.23,.32],[1.23,.3],[1.2,.27]]),m.dark,g);
  add(turned([[0,.99],[.66,.99],[.7,.95],[.7,.9],[.66,.87],[.66,.8],[.78,.74],[.86,.66],[.98,.61],[1.02,.56],[1.02,.3]]),m.plate,g);
  add(turned([[0,1.035],[.55,1.035],[.58,1.01],[.58,.98]]),new THREE.MeshStandardMaterial({color:'#0b0f11',roughness:.85,metalness:.3}),g);   // blackened, so the light letters stand out on it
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
  const ram=new THREE.Group();ram.userData.move=true;g.add(ram);
  add(rod(.34,.72),m.bright,ram,0,1.62,0);
  add(turned([[0,.3],[.42,.3],[.46,.26],[.46,.18],[.7,.14],[.76,.1],[.76,.02],[.73,0],[0,0]]),m.plate,ram,0,1.36,0);
  inst(box(.1,.16,.05,.012,.02),m.dark,ram,20,(o,i)=>{const a=i/20*TAU;o.position.set(Math.cos(a)*.47,1.58,Math.sin(a)*.47);o.rotation.y=Math.PI/2-a;});
  screws(ram,m,[...Array(10)].map((_,i)=>{const a=(i+.5)/10*TAU;return[Math.cos(a)*.6,1.51,Math.sin(a)*.6];}),.035,'y');
  /* hydraulics */
  for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([[s*1.12,2.3,-.1],[s*1.33,2.28,-.1],[s*1.36,2.05,-.1],[s*1.36,1.0,-.1],[s*1.33,.7,-.1],[s*1.22,.5,-.15]].map(p=>new THREE.Vector3(...p)));
    add(new THREE.TubeGeometry(c,64,.045,16),m.pipe,g);for(const y of[1.95,1.1])add(rod(.068,.1),m.brass,g,s*1.36,y,-.1);}
  /* pressure gauge */
  const d=new THREE.Group();d.userData.move=true;d.position.set(1.08,1.62,.78);g.add(d);
  add(k.lathe([[0,.02],[.17,.02],[.18,.07],[.215,.07],[.225,.05],[.225,-.05],[0,-.05]]),m.bright,d);
  add(rod(.03,.32),m.dark,d,-.1,-.28,-.06);
  const face=k.cut(.36,.36,(x,W)=>{x.lineWidth=W*.018;for(let i=0;i<=10;i++){const a=Math.PI*.75+i/10*Math.PI*1.5;x.beginPath();x.moveTo(W/2+Math.cos(a)*W*.32,W/2+Math.sin(a)*W*.32);x.lineTo(W/2+Math.cos(a)*W*.42,W/2+Math.sin(a)*W*.42);x.stroke();}},700);
  add(new THREE.CircleGeometry(.17,48),m.plate,d,0,0,.024);put(new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),k.mark(face)),d,0,0,.027);
  const nd=add(box(.16,.016,.01,.003,.004),m.brass,d,.03,.04,.045);nd.rotation.z=.9;
  screws(g,m,[...Array(12)].map((_,i)=>{const a=(i+.5)/12*TAU;return[Math.cos(a)*1.29,.27,Math.sin(a)*1.29];}),.045,'y');
  g.userData={ram,needle:nd,gap:[1.04,1.36],throat:2.95,ring:[1.206,.44]};return g;
}

/* Encoder: three letters on top become 24 bits, the bits are cut again into four groups of six,
   and four new letters come out below */
export function encoder(k,m){
  const {THREE,add,box,slab,rod,screws}=k,g=new THREE.Group(),bit=.072;
  const up=i=>(i-11.5)*bit+((i/8|0)-1)*.2,down=i=>(i-11.5)*bit+((i/6|0)-1.5)*.135;
  add(slab(2.62,1.4,.2,.04,.12),m.base,g);
  for(const s of[-1,1]){add(box(.2,1.72,.86,.035,.05),m.plate,g,s*1.26,1.06,0);add(box(.3,.2,1.0,.03,.04),m.dark,g,s*1.24,.3,0);add(box(.06,1.3,.05,.012,.02),m.dark,g,s*1.26,1.1,.43);
    screws(g,m,[[s*1.26,.6,.455],[s*1.26,1.1,.455],[s*1.26,1.6,.455]],.034);}
  add(box(2.36,1.66,.12,.02,.03),m.black,g,0,1.06,-.02);
  add(slab(2.86,1.06,.17,.04,.1),m.plate,g,0,1.92,0);screws(g,m,[[-1.3,2.005,.53],[1.3,2.005,.53]],.045);
  /* letters in: three blocks, each clamped in a cradle */
  const ins=[0,1,2].map(i=>up(i*8+3.5));
  const keys=[],drawers=[],part=l=>{const q=new THREE.Group();q.userData.move=true;g.add(q);l.push(q);return q;};
  for(const x of ins){const q=part(keys);add(box(.62,.62,.62,.045,.07),m.bright,q,x,2.42,.08);add(box(.48,.48,.03,.01,.05),m.black,q,x,2.42,.392);
    for(const s of[-1,1])add(box(.05,.3,.5,.012,.02),m.dark,g,x+s*.35,2.22,.08);screws(q,m,[-1,1].flatMap(a=>[-1,1].map(b=>[x+a*.265,2.42+b*.265,.39])),.018);}
  /* groups of eight above, groups of six below, 24 rails between */
  const frame=(x,y,w,h,mat)=>{for(const s of[-1,1]){add(box(w+.07,.035,.16,.01,.01),mat,g,x,y+s*h/2,.12);add(box(.035,h,.16,.01,.01),mat,g,x+s*(w/2+.018),y,.12);}};
  for(let i=0;i<3;i++)frame(up(i*8+3.5),1.72,8*bit+.03,.24,m.bright);
  for(let i=0;i<4;i++)frame(down(i*6+2.5),1.0,6*bit+.03,.24,m.bright);
  for(let i=0;i<24;i++){const a=up(i),b=down(i),c=new THREE.CatmullRomCurve3([[a,1.6],[a,1.5],[(a+b)/2,1.36],[b,1.22],[b,1.12]].map(([x,y])=>new THREE.Vector3(x,y,.1)));
    add(new THREE.TubeGeometry(c,18,.012,6),m.pipe,g);for(const y of[1.72,1.0])add(box(.05,.17,.05,.008,.01),m.dark,g,y>1.5?a:b,y,.08);}
  /* letters out: four drawers */
  const outs=[0,1,2,3].map(i=>down(i*6+2.5));
  for(const x of outs){const q=part(drawers);add(box(.48,.52,.8,.04,.06),m.plate,q,x,.52,.3);add(box(.36,.38,.03,.01,.04),m.black,q,x,.52,.702);screws(q,m,[-1,1].flatMap(a=>[-1,1].map(b=>[x+a*.205,.52+b*.225,.7])),.016);
    add(box(.12,.12,.2,.015,.02),m.dark,g,x,.86,.1);}
  for(const s of[-1,1])add(rod(.05,2.3).rotateZ(Math.PI/2),m.bright,g,1.15,1.36,-.2+s*.0);
  /* what each row counts, engraved where the eye passes */
  k.put(k.word('6',.1,.1,.8),g,-1.26,.86,.462);k.put(k.word('8',.1,.1,.8),g,-1.26,1.76,.462);
  /* ribbon cables down the back, and a motor with its belt cover on the side */
  for(let i=0;i<5;i++)add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.36,1.75-i*.05,-.2],[1.52+i*.02,1.5,-.24],[1.5+i*.02,.9,-.24],[1.36,.5,-.2]].map(q=>new THREE.Vector3(...q))),24,.018,6),i%2?m.black:m.pipe,g);
  add(k.lathe([[0,.32],[.17,.32],[.2,.29],[.2,0],[0,0]]).rotateZ(-Math.PI/2),m.dark,g,1.36,.98,.12);add(k.lathe([[0,.02],[.07,.02],[.08,0]]).rotateZ(-Math.PI/2),m.brass,g,1.68,.98,.12);
  g.userData={ins,outs,up,down,keys,drawers};return g;
}

/* AES Vault: a laminated padlock. The message goes in through the shackle; only ciphertext shows in the window */
export function padlock(k,m){
  const {THREE,add,slab,rod,lathe,box,screws,turned,inst}=k,g=new THREE.Group();
  add(slab(2.5,1.4,.14,.035,.2),m.base,g);
  for(let i=0;i<10;i++)add(slab(i%2?2.12:2.22,i%2?1.02:1.1,.155,.026,.26),i%2?m.dark:m.plate,g,0,.14+i*.16,0);
  for(const x of[-.92,.92])for(const z of[-.38,.38])add(turned([[0,.07],[.07,.06],[.1,.03],[.11,0]]),m.bright,g,x,1.74,z);
  const s=new THREE.Group();s.userData.move=true;s.position.x=-.66;g.add(s);                // turns round its left leg
  add(new THREE.TorusGeometry(.66,.17,36,96,Math.PI),m.pipe,s,.66,2.12,0);
  add(rod(.17,1.5),m.pipe,s,0,.63,0);add(rod(.17,.7),m.pipe,s,1.32,1.43,0);add(turned([[.172,.1],[.176,.085],[.176,.015],[.172,0]]),m.black,s,1.32,1.5,0);   // the left leg is long: it stays in the body when the shackle lifts
  for(const x of [-.66,.66]){add(turned([[.17,.13],[.27,.13],[.31,.09],[.31,0]]),m.dark,g,x,1.735,0);}
  add(turned([[.2,.0],[.2,.1],[.3,.17],[.36,.17],[.38,.13],[.38,0]]),m.bright,g,0,1.735,0);
  /* front: window with bars over the ciphertext, and the keyway */
  add(box(1.72,1.34,.1,.03,.12),m.plate,g,0,.94,.56);
  add(box(1.44,.52,.03,.008,.03),m.black,g,0,1.25,.61);
  for(const y of[.965,1.535])add(box(1.52,.06,.09,.015,.02),m.bright,g,0,y,.65);for(const x of[-.74,.74])add(box(.06,.6,.09,.015,.02),m.bright,g,x,1.25,.65);
  for(const x of[-.348,0,.348])add(rod(.017,.52),m.bright,g,x,.99,.685);
  screws(g,m,[[-.77,1.52,.61],[.77,1.52,.61],[-.77,.36,.61],[.77,.36,.61]].map(([x,y,z])=>[x*.99,y>1?1.6-.05:y,z]),.034);
  add(lathe([[.215,.04],[.23,.08],[.275,.08],[.3,.05],[.3,-.02]]),m.brass,g,0,.6,.62);
  inst(box(.03,.05,.04,.006,.006),m.dark,g,20,(o,i)=>{const a=i/20*TAU;o.position.set(Math.cos(a)*.3,.6+Math.sin(a)*.3,.63);o.rotation.z=a;});
  /* the plug turns with its key */
  const plug=new THREE.Group();plug.userData.move=true;plug.position.set(0,.6,.62);g.add(plug);
  add(lathe([[0,.05],[.2,.05],[.22,.03],[.22,-.02]]),m.bright,plug);add(box(.06,.3,.012,.003,.01),m.black,plug,0,0,.056);
  {const w=(r,x,y)=>{const p=new THREE.Path();p.absarc(x,y,r,0,TAU);return p;},q=new THREE.Shape();q.absarc(0,.0,.235,0,TAU);q.holes.push(w(.075,0,.105));
    const bow=k.grain(k.extrude(q,.05,.012)).rotateY(Math.PI/2);bow.scale(1,1,.8);add(box(.04,.13,.3,.008,.01),m.brass,plug,0,0,.2);add(bow,m.brass,plug,-.025,0,.5);
    for(const s of[-1,1])add(box(.012,.11,.12,.003,.01),m.dark,plug,s*.03,-.11,.5);}
  /* marks a maker would leave: name on the plate, rivets that hold the layers, a drain slot */
  k.put(k.word('AES-256',.44,.1,.74),g,-.53,.6,.663);k.put(k.word('GCM',.24,.1,.74),g,.53,.6,.663);
  for(const x of[-1,1])for(const z of[-.3,.3])for(const y of[.3,.94,1.58])add(lathe([[0,.035],[.03,.033],[.05,.018],[.055,0]]).rotateY(x*Math.PI/2),m.bright,g,x*1.105,y,z);
  add(box(.5,.05,.03,.008,.02),m.black,g,0,.33,.655);
  g.userData={throat:1.9,shackle:s,plug,window:[1.25,.667]};return g;
}

/* Ciphers: two rings of letters with a reading window. The inner ring turns by its handle */
export function dial(k,m){
  const {THREE,add,inst,slab,box,lathe,screws,cut,mark,put,rod}=k,g=new THREE.Group(),Y=1.56;
  add(slab(2.3,1.4,.18,.04,.16),m.base,g);
  for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.84,.84,-.24);a.rotation.z=s*-.2;g.add(a);add(box(.34,1.5,.56,.04,.08),m.dark,a);add(box(.2,.5,.04,.01,.03),m.plate,a,0,-.42,.28);screws(a,m,[[0,-.58,.3],[0,-.26,.3]],.045);}
  add(box(1.5,.2,.4,.03,.05),m.dark,g,0,.26,-.2);
  const D=new THREE.Group();D.position.set(0,Y,.06);D.userData.move=true;g.add(D);
  add(lathe([[.8,.1],[.84,.14],[1.2,.14],[1.27,.09],[1.27,.04],[1.23,.01],[1.23,-.04],[1.27,-.07],[1.27,-.22],[1.2,-.26],[0,-.26]]),m.plate,D);
  inst(box(.05,.06,.14,.01,.01),m.dark,D,78,(o,i)=>{const a=i/78*TAU;o.position.set(Math.cos(a)*1.265,Math.sin(a)*1.265,-.14);o.rotation.z=a;});
  const abc=(R,size,off)=>cut(R*2,R*2,(x,W)=>{x.font=`600 ${size*W}px Archivo`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=W*.0025;
    for(let i=0;i<26;i++){x.save();x.translate(W/2,W/2);x.rotate(i/26*TAU);x.fillText(String.fromCharCode(65+i),0,-W*off);x.rotate(TAU/52);x.beginPath();x.moveTo(0,-W*(off+.03));x.lineTo(0,-W*(off-.03));x.stroke();x.restore();}},lite(k)?300:700,true);
  put(new THREE.Mesh(new THREE.CircleGeometry(1.2,96),mark(abc(1.2,.062,.425))),D,0,0,.144);
  const n=new THREE.Group();n.position.set(0,Y,.06);n.userData.move=true;g.add(n);
  add(lathe([[0,.2],[.42,.2],[.44,.24],[.76,.24],[.79,.21],[.79,.05]]),m.dark,n);put(new THREE.Mesh(new THREE.CircleGeometry(.76,96),mark(abc(.76,.088,.4))),n,0,0,.244);
  /* hub: spokes and a grip to pull it round */
  add(lathe([[0,.46],[.16,.46],[.2,.42],[.2,.32],[.36,.28],[.4,.24],[.4,.2]]),m.bright,n);
  for(let i=0;i<3;i++){const a=i/3*TAU+.55,q=new THREE.Group();q.rotation.z=a;n.add(q);add(rod(.035,.26).rotateZ(-Math.PI/2),m.bright,q,.1,0,.4);add(lathe([[0,.3],[.055,.3],[.075,.27],[.075,.05],[.05,.02],[.05,-.04],[0,-.04]]),i?m.plate:m.brass,q,.345,0,.36);}
  /* reading window over the top pair of letters */
  const w=new THREE.Group();w.position.set(0,Y+.82,.06);g.add(w);
  for(const s of[-1,1])add(box(.05,.78,.12,.015,.02),m.bright,w,s*.2,0,.27);for(const y of[-.4,.4])add(box(.46,.06,.14,.015,.02),m.bright,w,0,y,.27);
  add(box(.24,.26,.5,.03,.04),m.dark,w,0,.5,.05);add(box(.1,.1,.03,.008,.02),m.brass,w,0,.5,.315);
  /* a pawl rests on the teeth and jumps over each one */
  const pawl=new THREE.Group();pawl.userData.move=true;pawl.position.set(1.16,.56,-.08);g.add(pawl);
  add(lathe([[0,.1],[.07,.1],[.09,.08],[.09,-.08],[0,-.08]]),m.bright,pawl);{const q=new THREE.Shape();q.moveTo(-.07,0);q.lineTo(.06,.02);q.lineTo(.03,.36);q.lineTo(-.08,.44);q.lineTo(-.05,.3);q.closePath();add(k.grain(k.extrude(q,.09,.012)),m.brass,pawl,0,0,-.045);}
  add(box(.26,.5,.34,.03,.05),m.dark,g,1.12,.4,-.24);screws(g,m,[[1.18,.28,-.07]],.035);
  put(k.word('Shift 0 to 25',.8,.1,.72),g,0,.1,.704);
  screws(g,m,[[-1.02,.18,.56],[1.02,.18,.56],[-1.02,.18,-.56],[1.02,.18,-.56]],.05,'y');
  g.userData={outer:D,inner:n,pawl,Y};return g;
}

/* Passwords: twelve character wheels and a lever */
export function wheels(k,m){
  const {THREE,add,inst,slab,box,lathe,screws,cut,rod,mark,turned}=k,g=new THREE.Group(),Y=1.42,R=.86,P=.186,n=12;
  add(slab(2.75,1.6,.22,.04,.14),m.base,g);
  for(const s of[-1,1]){const c=add(lathe([[0,.2],[.92,.2],[.98,.15],[.98,.03],[.93,0],[0,0]]),m.plate,g,s*1.14,Y,0);c.rotation.y=s*Math.PI/2;
    add(box(.2,1.2,1.3,.035,.06),m.plate,g,s*1.24,.78,0);screws(g,m,[[s*1.24,.45,.65],[s*1.24,1.0,.65]],.045);
    screws(g,m,[...Array(8)].map((_,i)=>{const a=(i+.5)/8*TAU;return[s*1.34,Y+Math.sin(a)*.78,Math.cos(a)*.78];}),.04,'x');}
  add(rod(.16,2.9).rotateZ(Math.PI/2),m.bright,g,1.45,Y,0);
  const all='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#%&+=?@!',W=[];
  const rim=lathe([[.2,.088],[R-.1,.088],[R-.06,.07],[R-.02,.07],[R,.05],[R,-.05],[R-.02,-.07],[R-.06,-.07],[R-.1,-.088],[.2,-.088]]);
  for(let i=0;i<n;i++){const w=new THREE.Group();w.position.set((i-(n-1)/2)*P,Y,0);w.userData.move=true;g.add(w);W.push(w);
    const b=add(rim,i%2?m.dark:m.plate,w);b.rotation.y=Math.PI/2;
    const t=cut(TAU*R,.15,(x,L,H)=>{x.font=`600 ${H*.92}px "Martian Mono"`;x.textAlign='center';x.textBaseline='middle';for(let j=1;j<16;j++){x.save();x.translate((j+.5)/16*L,H/2);x.rotate(Math.PI/2);x.fillText(all[(j*7+i*11)%all.length],0,H*.04);x.restore();}},260,true);
    w.add(new THREE.Mesh(new THREE.CylinderGeometry(R+.003,R+.003,.15,96,1,true).rotateZ(Math.PI/2),mark(t)));}
  /* reading line, cowl and lever */
  for(const s of[-1,1])add(box(2.3,.05,.07,.012,.012),m.pipe,g,0,Y+.17+s*.135,R+.03);
  const cowl=k.arc(R+.05,R+.15,2.6,.04,2.24,.02,40);const c=add(cowl,m.dark,g,1.12,Y,0);c.rotation.set(0,-Math.PI/2,0);c.rotation.order='YXZ';c.rotation.set(0,-Math.PI/2,Math.PI*.72);
  const L=new THREE.Group();L.position.set(1.5,Y,0);L.userData.move=true;g.add(L);
  const hub=add(lathe([[0,.18],[.2,.18],[.26,.13],[.26,0],[0,0]]),m.bright,L,-.06,0,0);hub.rotation.y=Math.PI/2;
  add(rod(.05,1.35),m.bright,L,.05,.05,0);add(turned([[.05,.1],[.09,.08],[.09,.02],[.05,0]]),m.dark,L,.05,1.2,0);add(new THREE.SphereGeometry(.15,48,24),m.brass,L,.05,1.46,0);
  /* a stop for the lever, a return spring, a guard rail at the feet and the name of the source of chance */
  add(box(.16,.2,.2,.02,.03),m.dark,g,1.52,.72,.78);add(box(.1,.07,.1,.02,.02),m.black,g,1.52,.85,.8);add(box(.14,.62,.1,.02,.03),m.dark,g,1.5,.4,.72);
  {const p=[];for(let q=0;q<=150;q++){const t=q/150;p.push(new THREE.Vector3(1.44+Math.cos(t*TAU*13)*.055,.5+t*.8,-.42+Math.sin(t*TAU*13)*.055));}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),260,.012,6),m.pipe,g);add(rod(.02,1.05),m.dark,g,1.44,.38,-.42);}
  k.put(k.word('getRandomValues',1.15,.12,.74),g,0,.12,.805);screws(g,m,[[-1.2,.225,.6],[1.2,.225,.6],[-1.2,.225,-.6],[1.2,.225,-.6]],.05,'y');
  L.rotation.x=.32;g.userData={wheels:W,lever:L,R,Y,P};return g;
}

/* RSA Keys: a lock cut open. One key goes in from each side. The pins have different lengths,
   and only the right pair of keys lifts all six joints to one straight line. Then the drawer is free */
export const PROFILE=[.17,.05,.22,.12,.06,.2],WRONG=[.17,.05,.22,.04,.21,.09];
export const pinX=i=>(i-2.5)*.205;
export function keys(k,m){
  const {THREE,add,slab,box,lathe,rod,screws,extrude,grain}=k,g=new THREE.Group(),Y=1.34,F=.34,JOINT=.5;
  add(slab(2.3,1.4,.2,.04,.14),m.base,g);add(slab(1.3,.95,.26,.05,.1),m.dark,g,0,.2,0);
  /* housing with an open front */
  add(box(1.5,2.0,.4,.03,.1),m.dark,g,0,1.46,-.3);add(box(1.3,1.62,.03,.004,.04),m.black,g,0,1.44,-.09);
  for(const y of[.56,2.38]){add(box(1.66,.2,.92,.05,.07),m.plate,g,0,y,.02);add(box(1.3,.07,.05,.012,.02),m.dark,g,0,y,.485);}
  for(const s of[-1,1])for(const [y,h] of[[.87,.42],[1.94,.68]]){add(box(.15,h,.9,.03,.04),m.dark,g,s*.74,y,.02);screws(g,m,[[s*.74,y,.47]],.036);}
  screws(g,m,[[-.74,2.38,.48],[.74,2.38,.48],[-.74,.56,.48],[.74,.56,.48]],.045);
  k.put(k.word('RSA-2048',.5,.09,.78),g,0,2.38,.513);
  /* pins: a key pin cut to its own length, a driver on top, a spring that gives way */
  const n=6,pins=[],springs=[],TOP=2.28;
  for(let i=0;i<n;i++){const x=pinX(i),L=JOINT-PROFILE[i],p=new THREE.Group();p.position.set(x,Y+PROFILE[i],F);p.userData.move=true;g.add(p);pins.push(p);
    add(k.turned([[0,L],[.06,L],[.072,L-.014],[.072,.07],[.012,0],[0,0]]),i%2?m.brass:m.bright,p);add(k.turned([[0,.2],[.06,.2],[.072,.186],[.072,.014],[.06,0],[0,0]]),m.black,p,0,L+.004,0);
    const pts=[],H=TOP-(Y+JOINT+.204);for(let q=0;q<=96;q++){const t=q/96;pts.push(new THREE.Vector3(Math.cos(t*TAU*6)*.056,-H*t,Math.sin(t*TAU*6)*.056));}
    const sp=new THREE.Group();sp.position.set(x,TOP,F);sp.userData.move=true;g.add(sp);springs.push(sp);add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),130,.012,7),m.pipe,sp);}
  for(let i=0;i<=n;i++)add(box(.03,.5,.24,.007,.01),m.dark,g,pinX(i)-.1025,1.98,.2);
  /* two marks at the height where all joints must meet */
  for(const s of[-1,1])add(box(.05,.012,.03,.003,.004),m.brass,g,s*.655,Y+JOINT,.46);
  add(box(1.3,.07,.3,.015,.02),m.plate,g,0,Y-.24,.3);
  /* the drawer that holds the message */
  const tray=new THREE.Group();tray.userData.move=true;g.add(tray);
  add(box(1.3,.36,.06,.015,.03),m.plate,tray,0,.88,.36);add(box(1.18,.26,.02,.004,.02),m.black,tray,0,.88,.395);for(const s of[-1,1])add(box(.03,.3,.42,.006,.01),m.dark,tray,s*.6,.87,.13);add(box(1.2,.03,.42,.006,.01),m.dark,tray,0,.72,.13);add(box(1.2,.24,.03,.006,.01),m.dark,tray,0,.84,-.06);
  /* a key: notched blade, collar, ring, and the clamp that carries it along its rail */
  const RAIL=.66,AX=.3;
  const key=(s,part,ring,cuts,y,z,par)=>{const q=new THREE.Group();q.position.set(0,y,z);q.userData.move=true;par.add(q);
    const h=new THREE.Shape();h.moveTo(s*1.12,-.17);h.lineTo(s*.012,-.17);h.lineTo(s*.012,-.02);
    for(let i=0;i<3;i++){const j=s>0?3+i:2-i,x=Math.abs(pinX(j)),v=cuts[j];h.lineTo(s*(x-.08),v+.07);h.lineTo(s*(x-.015),v);h.lineTo(s*(x+.015),v);h.lineTo(s*(x+.08),v+.07);}
    h.lineTo(s*.7,.17);h.lineTo(s*1.12,.17);h.closePath();
    add(grain(extrude(h,.12,.014)),part,q,0,0,-.06);add(box(1.0,.03,.02,.004,.004),m.dark,q,s*.56,-.1,.062);
    for(const [x,r] of[[.9,.21],[1.12,.23]]){const c=add(lathe([[0,.08],[r-.03,.08],[r,.05],[r,.02],[r-.03,0],[0,0]]),x>1?ring:part,q,s*x,0,0);c.rotation.y=s*Math.PI/2;}
    add(lathe([[.24,.07],[.27,.1],[.45,.1],[.5,.05],[.5,-.05],[.45,-.1],[.27,-.1],[.24,-.07],[.24,.07]]),part,q,s*1.66,0,0);add(lathe([[.325,.108],[.395,.108],[.4,.09]]),ring,q,s*1.66,0,0);
    if(s<0){add(box(.1,.52,.16,.02,.03),m.dark,q,s*1.05,-.38,0);add(box(.26,.12,.2,.025,.03),m.plate,q,s*1.05,RAIL-Y,0);}else{add(box(.09,.14,.3,.02,.03),m.dark,q,1.05,0,-.14);const c=add(lathe([[.05,.1],[.1,.1],[.12,.08],[.12,-.08],[.1,-.1],[.05,-.1]]),m.plate,q,1.05,0,-AX);c.rotation.z=Math.PI/2;}return q;};
  const r=add(rod(.034,1.26),m.pipe,g,-.82,RAIL,F);r.rotation.z=Math.PI/2;add(box(.05,.13,.13,.012,.02),m.dark,g,-2.09,RAIL,F);
  add(box(.16,RAIL-.1,.2,.03,.04),m.dark,g,-1.5,(RAIL-.14)/2,F);add(slab(.42,.9,.06,.015,.05),m.dark,g,-1.5,0,.24);
  const a=key(-1,m.bright,m.dark,PROFILE,Y,F,g);
  /* right side: a turret with two keys on one shaft. Half a turn changes which one is in front */
  const turret=new THREE.Group();turret.userData.move=true;turret.position.set(0,Y,F-AX);g.add(turret);
  const sh=add(rod(.05,1.3),m.pipe,turret,.8,0,0);sh.rotation.z=-Math.PI/2;const cap=add(lathe([[0,.1],[.09,.1],[.11,.08],[.11,0],[0,0]]),m.brass,turret,2.08,0,0);cap.rotation.z=-Math.PI/2;
  const col=add(lathe([[0,.07],[.13,.07],[.17,.04],[.17,0],[0,0]]),m.plate,g,.815,Y,F-AX);col.rotation.z=-Math.PI/2;
  const b=key(1,m.bright,m.brass,PROFILE,0,AX,turret),w=key(1,m.plate,m.dark,WRONG,0,-AX,turret);w.rotation.x=Math.PI;
  g.scale.setScalar(.92);g.userData={pins,springs,a,b,w,turret,tray,Y,F,JOINT,TOP};return g;
}
const lite=k=>k.N<100;
export const MACHINES=[press,encoder,padlock,dial,wheels,keys];
