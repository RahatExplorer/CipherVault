/* The round chamber: drum wall, ceiling, reflecting floor, six machines and the message in the middle. */
import {settle,clamp,mix} from './parts.js';
import {MACHINES,machineKit} from './machines.js';
const TAU=Math.PI*2,DATA='#8fdcff',R=22,TOP=12,STAND=.5;
export const RING=9.4;

/* rest: called between the slow steps, so the page can answer while the room is built */
export async function buildChamber(THREE,renderer,lite,rest=()=>{},weld=null){   // weld: weld.js, on phones only
  const scene=new THREE.Scene();scene.background=new THREE.Color('#05080a');scene.fog=new THREE.Fog('#141b1f',11,60);
  /* reflections: a tall soft light on the left, a thin one on the right, a ring overhead, dark below */
  const lamps=(s,q=1)=>{
    for(const [x,y,z,w,h,c,k] of [[-7,4,5,2.6,8,'#e6eff5',5.5],[8,3,1,.8,8,'#dbe8ef',8],[0,9,1,7,3.5,'#dfe9ee',1.3],[2,3,10,5,2.2,'#c6d3da',1.1],[-4,2,-8,7,1,'#b6c6cf',2.2],[5,5,-7,2,5,'#c6d6de',2.4]]){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k*q),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);}};
  const env=(()=>{const s=new THREE.Scene();s.background=new THREE.Color('#030506');lamps(s);const g=new THREE.PMREMGenerator(renderer),t=g.fromScene(s,.03).texture;g.dispose();return t;})();
  const k=machineKit(THREE,lite,env),{add,inst,turned,arc}=k;

  await rest();
  /* ---- room ---- */
  const wallM=k.steel('#4c575d',.6),ribM=k.steel('#59656b',.5),dark=new THREE.MeshStandardMaterial({color:'#090c0e',roughness:.8,metalness:.4});wallM.envMapIntensity=.16;ribM.envMapIntensity=.22;
  const room=new THREE.Group();scene.add(room);
  add(new THREE.CylinderGeometry(R+.5,R+.5,TOP+3,128,1,true),new THREE.MeshStandardMaterial({color:'#070a0c',roughness:.9,side:THREE.BackSide}),room,0,TOP/2,0);
  /* door: plates left out where the passage comes in, always behind the camera once inside */
  const course=(y,h,n,off,door=false,r=R)=>{const list=[];for(let i=0;i<n;i++){const d=Math.abs((i+off)/n*TAU-TAU*.75);if(!door||d>.3)list.push(i+off);}const c=list.length;const g=arc(r,r+.35,n,.07,h-.05,.035,8).rotateX(-Math.PI/2);inst(g,wallM,room,c,(o,i)=>{o.position.y=y;o.rotation.y=list[i]/n*TAU;});
    /* four bolts on every plate */
    const b=new THREE.CylinderGeometry(.045,.045,.04,10).rotateZ(Math.PI/2);inst(b,ribM,room,c*4,(o,i)=>{const a=(list[i>>2]+(i&1?.44:-.44))/n*TAU;o.position.set(Math.cos(a)*(r-.01),y+(i&2?h-.2:.15),-Math.sin(a)*(r-.01));o.rotation.y=a;}).layers.set(1);};
  course(.7,2.2,20,0,true);course(2.95,2.2,20,.5,true);course(6.1,1.9,20,0);course(8.05,1.9,20,.5);
  /* rings that show the curve: skirting, gallery, cornice */
  const ring=(y,h,d)=>add(turned([[R+.3,y+h],[R-d+.05,y+h],[R-d,y+h-.05],[R-d,y+.05],[R-d+.05,y],[R+.3,y]].reverse()),ribM,room);
  ring(0,.3,.5);ring(.3,.34,.24);ring(5.2,.3,.6);ring(5.56,.46,.2);ring(10,.24,.4);ring(10.3,.6,.95);
  /* ceiling: stepped rings up to an opening over the message */
  const steps=[[21.6,10.95],[15.6,10.95],[15.5,11.6],[11.6,11.6],[11.5,12.4],[7.8,12.4],[7.7,13.3],[4.4,13.3],[4.3,15],[.01,15]];
  const ceil=add(turned(steps),wallM,room);ceil.material=wallM.clone();ceil.material.side=THREE.DoubleSide;ceil.material.metalness=.55;ceil.material.color.set('#5a666c');ceil.castShadow=false;
  for(const [r,y,n] of [[17.4,10.95,20],[13.5,11.6,20],[9.6,12.4,14]])inst(k.arc(r-1.5,r+1.5,n,.09,.12,.03,6).rotateX(Math.PI/2),wallM,room,n,(o,i)=>{o.position.y=y;o.rotation.y=i/n*TAU;}).castShadow=false;

  await rest();
  /* ---- floor: turned plates, with a soft mirror image of the room ---- */
  const S=lite?1024:4096,fc=document.createElement('canvas');fc.width=fc.height=S;const fx=fc.getContext('2d'),u=S/(2*R);fx.fillStyle='#8d8d8d';fx.fillRect(0,0,S,S);fx.translate(S/2,S/2);
  let sd=3;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<(lite?1200:5200);i++){const r=rnd()*R*u,v=90+rnd()*130|0;fx.strokeStyle=`rgba(${v},${v},${v},${.1+rnd()*.25})`;fx.lineWidth=1+rnd()*1.5;const a=rnd()*TAU;fx.beginPath();fx.arc(0,0,r,a,a+.4+rnd()*2.4);fx.stroke();}
  const line=(w,c,f)=>{fx.lineWidth=w*u;fx.strokeStyle=c;fx.beginPath();f();fx.stroke();};
  for(const [w,c] of [[.075,'#d8d8d8'],[.045,'#000']]){
    for(const r of [3.1,3.3,6.4,12.6,12.9,17])line(w,c,()=>fx.arc(0,0,r*u,0,TAU));
    for(let i=0;i<24;i++){const a=i/24*TAU+.06;line(w,c,()=>{fx.moveTo(Math.cos(a)*12.9*u,Math.sin(a)*12.9*u);fx.lineTo(Math.cos(a)*R*u,Math.sin(a)*R*u);});}
    for(let i=0;i<12;i++){const a=i/12*TAU+.13;line(w,c,()=>{fx.moveTo(Math.cos(a)*3.3*u,Math.sin(a)*3.3*u);fx.lineTo(Math.cos(a)*12.6*u,Math.sin(a)*12.6*u);});}}
  const ft=new THREE.CanvasTexture(fc);ft.anisotropy=lite?4:16;ft.onUpdate=()=>{ft.onUpdate=null;fc.width=fc.height=1;};   // the graphics card has it now, free the copy
  const mirror={tex:{value:null},mat:{value:new THREE.Matrix4()},on:{value:1}};
  const floorM=new THREE.MeshStandardMaterial({color:'#161c20',map:ft,roughness:.62,metalness:.7,envMap:env,envMapIntensity:.12});
  floorM.onBeforeCompile=s=>{Object.assign(s.uniforms,{mTex:mirror.tex,mMat:mirror.mat,mOn:mirror.on});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 mMat;varying vec4 mUv;varying vec3 mW;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 mq=modelMatrix*vec4(transformed,1.);mW=mq.xyz;mUv=mMat*mq;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mTex;uniform float mOn;varying vec4 mUv;varying vec3 mW;')
      .replace('#include <opaque_fragment>',`if(mOn>0.){vec2 q=mUv.xy/mUv.w;vec3 c=vec3(0.);float t=0.;
        for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,a=float(i)*2.39996;vec2 o=vec2(cos(a)*.45,sin(a)*1.5)*sqrt(f)*.011;float w=1.-f*.6;c+=min(textureLod(mTex,q+o,1.6).rgb,vec3(.42))*w;t+=w;}
        float g=texture2D(map,vMapUv).r;vec3 V=normalize(cameraPosition-mW);float F=.2+.6*pow(1.-max(V.y,0.),4.);
        outgoingLight+=c/t*F*smoothstep(.0,.55,g)*mOn;}
        #include <opaque_fragment>`);};
  const floor=add(new THREE.CircleGeometry(R,128).rotateX(-Math.PI/2),floorM,scene);floor.castShadow=false;
  /* the rails the machines ride on */
  for(const d of[-.95,.95])add(turned([[RING+d+.07,.02],[RING+d+.05,.035],[RING+d-.05,.035],[RING+d-.07,.02]].reverse()),ribM,weld?room:scene).castShadow=false;
  let rt=null;const mc=new THREE.PerspectiveCamera(),B=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  /* the floor image is the room seen from under the floor */
  function reflect(camera,w,h){
    if(!rt||rt.width!==w>>1||rt.height!==h>>1){rt?.dispose();rt=new THREE.WebGLRenderTarget(w>>1,h>>1,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:0});mirror.tex.value=rt.texture;}
    const d=camera.getWorldDirection(new THREE.Vector3());mc.position.copy(camera.position);mc.position.y*=-1;mc.up.set(0,1,0);mc.lookAt(mc.position.x+d.x,mc.position.y-d.y,mc.position.z+d.z);mc.updateMatrixWorld();
    mc.projectionMatrix.copy(camera.projectionMatrix);mc.projectionMatrix.elements[9]*=-1;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
    mirror.mat.value.copy(B).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    floor.visible=false;renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,mc);
    renderer.setRenderTarget(null);floor.visible=true;
  }

  /* ---- machines on their stands ---- */
  const blob=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,60,128,128,128);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.45,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c);})();
  const names=['Hashing','Encoder','AES Vault','Ciphers','Passwords','RSA Keys'];
  /* phones: a whole machine in one draw, its engraved words in a second */
  const one=q=>{const {g,m,body,rim}=q,moves=[body];body.traverse(o=>{if(o.userData.move||o===body.userData.needle)moves.push(o);});m.base.envMapIntensity=.22;m.black.envMapIntensity=.4;const nameOf=new Map(Object.entries(m).map(([n,v])=>[v,n]));
    q.one=weld.weld(THREE,g,{moves,age:v=>k.ageOf(nameOf.get(v)),extra:{...rim,wearT:{value:k.wear}},name:'machine'});q.one.mesh.geometry.boundingSphere.radius+=.5;
    const w=weld.weldMarks(THREE,g,moves,env);if(w)w.uniforms.parts.value=q.one.uniforms.parts.value;};
  await rest();const machines=[];for(const [i,make] of MACHINES.entries()){const rim={rimK:{value:0},rimD:{value:new THREE.Vector3(.75,.45,-.35).normalize()}},m=k.rimmed(k.set(),rim),g=new THREE.Group();scene.add(g);
    add(turned([[0,STAND],[1.44,STAND],[1.445,STAND-.018],[1.475,STAND-.018],[1.48,STAND],[1.72,STAND],[1.76,STAND-.04],[1.76,.36],[1.7,.33],[1.7,.13],[1.78,.1],[1.78,.02],[1.76,0]]),m.base,g);
    k.screws(g,m,[...Array(16)].map((_,j)=>{const a=(j+.5)/16*TAU;return[Math.cos(a)*1.61,STAND,Math.sin(a)*1.61];}),.05,'y');
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(5.2,5.2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,toneMapped:false}));sh.position.y=.006;g.add(sh);
    const body=make(k,m);if(!weld)k.join(body);body.position.y=STAND;g.add(body);
    /* band on the stand where each result is written */
    add(turned([[1.712,.315],[1.712,.145]]),m.black,g);
    machines.push({g,m,body,rim,name:names[i]});if(weld)one(machines[i]);await rest();}
  function dim(i,v){const {m,one}=machines[i];if(one){one.uniforms.shine.value=v;one.uniforms.tint.value=mix(.42,1,clamp(v));return;}for(const n in m){const q=m[n];q.envMapIntensity=v*(n==='black'?.4:n==='base'?.22:1);q.userData.c??=q.color.clone();q.color.copy(q.userData.c).multiplyScalar(mix(.42,1,clamp(v)));}}

  /* ---- writing made of light ---- */
  const inkM=t=>new THREE.ShaderMaterial({uniforms:{map:{value:t},color:{value:new THREE.Color(DATA)}},transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'attribute float gain;varying vec2 u;varying float g;void main(){u=uv;g=gain;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D map;uniform vec3 color;varying vec2 u;varying float g;void main(){float a=texture2D(map,u).r;gl_FragColor=vec4((color*2.6+.45)*a*g,1.);}'});
  /* list: {ch, m: Matrix4, gain}. A unit square holds one character */
  function writing(list,font){
    const set=[...new Set(list.map(l=>l.ch))],n=Math.ceil(Math.sqrt(set.length)),px=128,c=document.createElement('canvas');c.width=c.height=n*px;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.font=font;x.textAlign='center';x.textBaseline='middle';
    if('fontStretch' in x)x.fontStretch='expanded';set.forEach((ch,i)=>ch==='\u2588'?x.fillRect((i%n)*px+8,(i/n|0)*px+8,px-16,px-16):x.fillText(ch,(i%n+.5)*px,((i/n|0)+.54)*px));
    const t=new THREE.CanvasTexture(c);t.anisotropy=16;const pos=[],uv=[],gain=[],idx=[],v=new THREE.Vector3();
    list.forEach((l,j)=>{const i=set.indexOf(l.ch),U=i%n,V=n-1-(i/n|0);[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].forEach(([a,b])=>{v.set(a,b,0).applyMatrix4(l.m);pos.push(v.x,v.y,v.z);uv.push((U+a+.5)/n,(V+b+.5)/n);gain.push(l.gain);});idx.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('gain',new THREE.Float32BufferAttribute(gain,1));g.setIndex(idx);
    const o=new THREE.Mesh(g,inkM(t));o.frustumCulled=false;o.renderOrder=6;return o;}
  const M4=(x,y,z,ry,sx,sy=sx,rx=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,1));

  /* ---- light: a fixed set ---- */
  const key=new THREE.SpotLight('#f2f7fb',0,40,.34,.75,1.5);key.castShadow=true;key.shadow.mapSize.set(lite?1024:2048,lite?1024:2048);key.shadow.bias=-.0003;key.shadow.normalBias=.02;key.shadow.radius=4;key.shadow.camera.near=2;key.shadow.camera.far=30;
  const wash=new THREE.SpotLight('#cbd8df',0,80,.8,1,1.1),up=new THREE.PointLight('#c9d8e0',0,40,1.2),dataA=new THREE.PointLight(DATA,0,10,1.8),dataB=new THREE.PointLight(DATA,0,5,1.8);
  scene.add(key,key.target,wash,wash.target,up,dataA,dataB,new THREE.HemisphereLight('#9fb0b8','#06090a',.12));
  /* haze that the key light shows: a soft cone, brightest near the lamp */
  const beam=new THREE.Mesh(new THREE.ConeGeometry(1,1,96,1,true).translate(0,-.5,0).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{k:{value:.1}},transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec3 n,e;varying float l;void main(){l=length(position.z);vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader:'uniform float k;varying vec3 n,e;varying float l;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.8,.9,1.)*k*pow(f,2.4)*smoothstep(1.,.35,l)*smoothstep(.02,.2,l),1.);}'}));beam.renderOrder=4;beam.frustumCulled=false;scene.add(beam);
  function shine(from,to,power,angle=.3){key.position.copy(from);key.target.position.copy(to);key.angle=angle;key.intensity=power;beam.position.copy(from);beam.lookAt(to);const L=from.distanceTo(to)*1.35;beam.scale.set(Math.tan(angle)*L*.8,Math.tan(angle)*L*.8,L);}

  /* once the room is lit: the steel reflects the room it stands in (walls, rings, the other machines), with the same lamps */
  function bake(){
    const box=new THREE.Group(),front=machines[0].g;box.position.set(0,1.7,RING);lamps(box,.92);scene.add(box);front.visible=beam.visible=false;mirror.on.value=0;
    const g=new THREE.PMREMGenerator(renderer),t=g.fromScene(scene,.008,.1,60,{position:box.position}).texture;g.dispose();scene.remove(box);box.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});front.visible=beam.visible=true;
    for(const {m,one} of machines)if(one)one.material.envMap=t;else for(const q of Object.values(m))q.envMap=t;
    /* the camera only ever looks one way: the half of the room behind it is needed for reflections, and only until here */
    if(shell){const wide=Math.max(innerWidth,innerHeight)>1023?1.1:.62;weld.trim(shell,(x,y,z)=>z<RING+12&&Math.abs(x)<(RING+12.5-z)*wide);}}

  let shell=null;if(weld){shell=weld.weld(THREE,room,{side:THREE.DoubleSide,name:'room'});shell.mesh.castShadow=shell.mesh.receiveShadow=false;weld.toScreen(THREE,scene);}
  settle(THREE,scene);
  return {scene,machines,bake,dim,writing,M4,reflect,mirror,shine,beam,lights:{key,wash,up,dataA,dataB},k,STAND,get shell(){return shell;}};
}
