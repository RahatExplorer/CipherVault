/* The vault: wall, door, passage and the room with the six tools.
   Everything that depends on the scroll is a pure function of p (0 to 1). */
import {clamp,mix,lin,glide,heavy,kit,seams,tapeTexture,pathLength,STEP} from './parts.js';
import {makeTools} from './tools3d.js';
import {CELLS} from './cipher.js';

const TAU=Math.PI*2,EIGHTH=TAU/8,HALF=EIGHTH/2;
export const DATA='#8fdcff',BG='#0f1417',FOV=32,TOOL_Z=-21,END_Z=-11.9;
const bump=(p,a,b,c,d)=>glide(p,a,b)*(1-glide(p,c,d));

export function buildVault(THREE,renderer,lite){
  const scene=new THREE.Scene(),{N,grain,extrude,plate,arc,lathe,many}=kit(THREE,lite);
  scene.background=new THREE.Color(BG).multiplyScalar(.55);scene.fog=new THREE.Fog(scene.background,16,46);

  /* ---- light in the room, baked for reflections: long soft strips, almost no colour ---- */
  {
    const s=new THREE.Scene();s.background=new THREE.Color('#05080a');
    for(const [x,y,z,w,h,c,k] of [
      [-5,8,6,10,1.1,'#eef6ff',16],[7,5,7,.7,9,'#dcebf5',11],[-9,0,3,.9,10,'#cfe0ea',6],[0,-8,5,12,.8,'#b9cad4',4],
      [1.5,2.5,11,7,.5,'#ffffff',7],[-3,-3.5,11,5,.35,'#dfeaf0',4],[0,9,-5,12,3,'#8fa3ae',2],[9,-3,-4,1,8,'#a9bcc7',3]]){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));
      m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);
    }
    const g=new THREE.PMREMGenerator(renderer);scene.environment=g.fromScene(s,.015).texture;g.dispose();
  }

  /* ---- materials ---- */
  let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const cv=document.createElement('canvas');cv.width=cv.height=512;const cx=cv.getContext('2d');
  cx.fillStyle='#b8b8b8';cx.fillRect(0,0,512,512);
  for(let i=0;i<5200;i++){const v=120+rnd()*135|0,y=rnd()*512|0,x=rnd()*512,w=60+rnd()*420;cx.fillStyle=`rgba(${v},${v},${v},${.12+rnd()*.35})`;cx.fillRect(x,y,w,1);cx.fillRect(x-512,y,w,1);}
  const brush=new THREE.CanvasTexture(cv);brush.wrapS=brush.wrapT=THREE.RepeatWrapping;brush.anisotropy=8;brush.repeat.set(.12,.9);
  const steel=(color,roughness,extra={})=>new THREE.MeshPhysicalMaterial({color,roughness,metalness:1,roughnessMap:brush,anisotropy:lite?0:.75,...extra});
  const M={
    ring:steel('#566268',.5),            // turned faces of the door
    dark:steel('#3b454a',.56),           // plates and housings
    body:steel('#48535a',.54),           // door body, passage
    bolt:steel('#6f7b81',.5),           // bare, polished: the parts that move
    bay:new THREE.MeshStandardMaterial({color:'#4b565c',roughness:.62,metalness:.55,vertexColors:true}),
    plinth:new THREE.MeshStandardMaterial({color:'#12181b',roughness:.62,metalness:.6,envMapIntensity:.7}), // stays dark: labels sit on it
    floor:new THREE.MeshStandardMaterial({color:'#11171a',roughness:.85,metalness:.5}),
    brass:new THREE.MeshStandardMaterial({color:'#d0a052',roughness:.28,metalness:1})};
  const add=(g,m,par,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
  const inst=(g,m,par,n,fn)=>{const o=many(g,m,n,fn);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
  const spin=(r,z=0,off=0,n=8)=>(o,i)=>{const a=i/n*TAU+off;o.position.set(Math.cos(a)*r,Math.sin(a)*r,z);o.rotation.z=a;};

  /* ---- collar, with the etched ring ---- */
  const collar=new THREE.Group();scene.add(collar);
  add(lathe([[2.62,-1],[2.62,.02],[2.66,.08],[2.7,.08],[2.72,.05],[3.05,.05],[3.07,.1],[3.14,.1],[3.2,.04],[3.2,-.34]]),M.ring,collar);
  const ringData=new Uint8Array(CELLS*4),ringTex=new THREE.DataTexture(ringData,CELLS,1);ringTex.needsUpdate=true;
  const glyphs=document.createElement('canvas');glyphs.width=1024;glyphs.height=128;const glyphTex=new THREE.CanvasTexture(glyphs);glyphTex.anisotropy=8;
  const drawGlyphs=()=>{const x=glyphs.getContext('2d');x.clearRect(0,0,1024,128);x.fillStyle='#000';x.fillRect(0,0,1024,128);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='600 100px "Martian Mono",monospace';
    for(let i=0;i<16;i++)x.fillText(i.toString(16),i*64+32,68,60);glyphTex.needsUpdate=true;};
  const etch=new THREE.Mesh(new THREE.RingGeometry(2.73,3.04,N,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,
    uniforms:{cells:{value:ringTex},glyphs:{value:glyphTex},color:{value:new THREE.Color(DATA)},read:{value:-1},shade:{value:1}},
    vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D cells,glyphs;uniform vec3 color;uniform float read,shade;varying vec2 q;
      void main(){float r=length(q),t=fract((1.5707963-atan(q.y,q.x))/6.2831853+1.)*${CELLS}.,i=floor(t),x=t-i,y=(r-2.77)/.23;
        vec4 c=texture2D(cells,vec2((i+.5)/${CELLS}.,.5));float b=floor(c.r*255.+.5);
        float g=(x-.12)/.76*2.,d=g<1.?floor(b/16.):mod(b,16.);vec2 uv=vec2((d+clamp(fract(g),.03,.97))/16.,y);
        vec2 dx=dFdx(vec2(g/16.,y)),dy=dFdy(vec2(g/16.,y));if(abs(dx.x)>.02){dx=vec2(0);dy=vec2(0);}
        float m=(g>0.&&g<2.&&y>0.&&y<1.)?textureGrad(glyphs,uv,dx,dy).r:0.;
        float tick=smoothstep(.03,.015,abs(x-.5)*.27)*step(.3,y)*step(y,.7)*(1.-c.b);
        float out1=read-i,h=max(c.g,smoothstep(-.2,.4,out1)*exp(-max(0.,out1)*.28));
        vec3 col=mix(vec3(.62,.68,.7)*shade,color*5.+.6,h);
        gl_FragColor=vec4(col,max(m*c.b,tick*.35));}`}));
  etch.position.z=.052;collar.add(etch);

  /* ---- door ---- */
  const HX=3.42,hinge=new THREE.Group();hinge.position.set(HX,0,.1);scene.add(hinge);
  const door=new THREE.Group();door.position.set(-HX,0,-.1);hinge.add(door);
  add(lathe([[0,-.05],[2.52,-.05],[2.57,-.1],[2.57,-.3],[2.5,-.34],[2.5,-.44],[2.57,-.48],[2.57,-.66],[2.44,-.72],[2.44,-1.02],[2.36,-1.1],[1.5,-1.1],[1.46,-1.04],[.5,-1.04],[.46,-1.1],[0,-1.1]]),M.body,door);
  add(new THREE.CircleGeometry(2.5,N),M.floor,door,0,0,-.046);
  inst(plate(.9,.16,.12,.02,.03),M.dark,door,16,(o,i)=>{spin(1.95,-1.18,0,16)(o,i);});
  /* the ring that holds the bolts */
  inst(arc(1.88,2.5,8,.11,.19),M.ring,door,8,spin(0,-.05));
  inst(plate(.56,.07,.16,.015,.02),M.dark,door,16,(o,i)=>{const a=(i>>1)/8*TAU,e=i%2?.215:-.215;o.position.set(Math.cos(a)*2.2-Math.sin(a)*e,Math.sin(a)*2.2+Math.cos(a)*e,.13);o.rotation.z=a;});
  const bolts=[];
  for(let i=0;i<8;i++){const g=new THREE.Group();g.rotation.z=i/8*TAU;door.add(g);const b=new THREE.Group();g.add(b);bolts.push(b);
    add(plate(.82,.32,.2,.035,.05),M.bolt,b,2.29,0,.14);
    add(plate(.3,.2,.03,.01,.03),M.dark,b,2.22,0,.335);}
  /* two lock rings */
  const lock=(r0,r1,d,holes)=>{const g=new THREE.Group();door.add(g);
    inst(arc(r0,r1,8,.11,d),M.ring,g,8,spin(0,-.04));
    inst(arc(r0+.09,r1-.09,8,.42,.03,.008),M.dark,g,8,spin(0,d-.045));
    const pin=add(new THREE.CylinderGeometry(.045,.045,.05,20).rotateX(Math.PI/2),M.brass,g,0,(r0+r1)/2,d+.0);
    inst(new THREE.CylinderGeometry(.035,.035,.03,6).rotateX(Math.PI/2),M.floor,g,16,(o,i)=>{const a=(i>>1)/8*TAU+(i%2?.62:-.62)*HALF;o.position.set(Math.cos(a)*(r0+r1)/2,Math.sin(a)*(r0+r1)/2,d-.012);});
    return g;};
  const ringB=lock(1.24,1.8,.17),ringC=lock(.68,1.16,.26);
  add(new THREE.CylinderGeometry(.045,.045,.05,20).rotateX(Math.PI/2),M.brass,door,0,1.96,.15);
  /* core */
  add(lathe([[.13,.1],[.44,.1],[.46,.16],[.5,.24],[.58,.24],[.62,.18],[.62,-.04]]),M.bolt,door);
  const lens=add(new THREE.SphereGeometry(.2,40,20,0,TAU,0,Math.PI/2).rotateX(Math.PI/2).scale(1,1,.55),new THREE.MeshPhysicalMaterial({color:'#07090a',roughness:.06,metalness:0,clearcoat:1,emissive:DATA,emissiveIntensity:0}),door,0,0,.09);
  /* hinge */
  for(const y of[-.62,.62]){add(plate(1.55,.34,.2,.03,.06),M.dark,door,2.72,y,.13);
    inst(new THREE.CylinderGeometry(.05,.05,.04,6).rotateX(Math.PI/2),M.bolt,door,3,(o,i)=>o.position.set(2.12+i*.24,y,.34));}
  const barrel=new THREE.CylinderGeometry(.2,.2,.44,40);
  for(const y of[-.62,.62])add(barrel,M.dark,hinge,0,y,.12);
  for(const y of[-1.08,0,1.08])add(new THREE.CylinderGeometry(.225,.225,y?.44:.76,40),M.dark,scene,HX,y,.22);

  /* ---- passage ---- */
  const bore=new THREE.Group();scene.add(bore);
  inst(arc(2.6,2.95,8,.2,1.9,.03),M.body,bore,40,(o,i)=>{o.rotation.z=(i%8)*EIGHTH;o.position.z=-3-(i/8|0)*2;});
  inst(arc(2.38,3.1,8,.2,.16,.025),M.ring,bore,48,(o,i)=>{o.rotation.z=(i%8)*EIGHTH;o.position.z=-1.12-(i/8|0)*2;});
  add(new THREE.CylinderGeometry(2.82,2.82,10.2,N,1,true).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#11171a',roughness:.85,metalness:.5,side:THREE.BackSide}),bore,0,0,-6.1);
  /* shutter: six blades, one for each tool */
  const blades=[];{
    const w=(r,g)=>{const s=new THREE.Shape(),a=Math.PI/6,o=g/Math.sin(a);s.moveTo(o,0);s.lineTo(Math.cos(a)*r+g*.5,-Math.sin(a)*r+g);s.absarc(0,0,r,-a+g/r,a-g/r);s.closePath();return s;};
    const g1=extrude(w(2.74,.012),.2,.025),g2=extrude(w(2.2,.16),.06,.02);
    for(const g of[g1,g2]){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getY(i));}
    for(let i=0;i<6;i++){const g=new THREE.Group();g.rotation.z=i/6*TAU+Math.PI/6;g.position.z=-7.3;bore.add(g);const b=new THREE.Group();g.add(b);blades.push(b);
      grain(g1);grain(g2);add(g1,M.ring,b);add(g2,M.dark,b,.12,0,.2);
      add(plate(.34,.1,.05,.012,.03),M.bolt,b,2.05,0,.26);}
    for(const z of[-7.42,-6.96])inst(arc(2.3,3.1,8,.2,.12,.02),M.dark,bore,8,(o,i)=>{o.rotation.z=i*EIGHTH;o.position.z=z;});
  }

  /* ---- lights: a fixed number, so nothing recompiles while you scroll ---- */
  const key=new THREE.SpotLight('#f3f8ff',0,60,.5,.8,1.6);scene.add(key,key.target);
  key.castShadow=true;key.shadow.mapSize.set(lite?1024:2048,lite?1024:2048);key.shadow.bias=-.0004;key.shadow.normalBias=.025;key.shadow.camera.near=3;key.shadow.camera.far=34;key.shadow.radius=3;
  const fill=new THREE.PointLight('#dce8f0',0,14,1.6),dataA=new THREE.PointLight(DATA,0,7,1.9),dataB=new THREE.PointLight(DATA,0,7,1.9);scene.add(fill,dataA,dataB);
  scene.add(new THREE.HemisphereLight('#b9c8d0','#0b0f11',.35));

  /* ---- tools ---- */
  const tools=makeTools(THREE,{
    body:new THREE.MeshStandardMaterial({color:'#9aa7ad',roughness:.52,metalness:1,envMapIntensity:1.7}),
    accent:new THREE.MeshStandardMaterial({color:'#d0a052',roughness:.3,metalness:1}),
    dark:new THREE.MeshStandardMaterial({color:'#39444a',roughness:.4,metalness:1,envMapIntensity:1.3})},lite);
  tools.forEach(t=>{t.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});scene.add(t);});

  /* ---- things that depend on the page layout ---- */
  const live=tapeTexture(THREE,new Uint8Array(512)),stored=tapeTexture(THREE,new Uint8Array(512));
  let wall=null,L=null;const flows={};
  const drop=g=>{scene.remove(g);g.traverse(o=>{o.geometry?.dispose();if(o.isMesh&&o.material.isShaderMaterial)o.material.dispose();});};
  function layout(v){                                // v: {U px per unit, port distance, turned, rows of bays}
    L=v;if(wall)drop(wall.g);wall={g:new THREE.Group()};scene.add(wall.g);
    const front=new THREE.Group();front.rotation.z=v.turned?Math.PI/2:0;wall.g.add(front);
    const P=v.port,GAP=.43,R=3.98,T=.3;
    /* wall: floor of the seams, then plates with bevelled edges */
    const f=new THREE.Shape();f.moveTo(-40,-30);f.lineTo(40,-30);f.lineTo(40,30);f.lineTo(-40,30);const h=new THREE.Path();h.absarc(0,0,2.9,0,TAU);f.holes.push(h);
    add(new THREE.ShapeGeometry(f,64),M.floor,front,0,0,-T-.02);
    const X1=5.6,Y=4.75;
    for(const s of[1,-1]){
      const q=new THREE.Shape(),a0=Math.PI-Math.asin(GAP/R),a1=Math.asin(.02/R);
      q.moveTo(-P,GAP);q.lineTo(-R*Math.cos(Math.asin(GAP/R)),GAP);q.absarc(0,0,R,a0,a1,true);q.lineTo(X1,.02);q.lineTo(X1,Y);q.lineTo(-P,Y);q.closePath();
      const g=extrude(q,T,.03,undefined,lite?48:96);if(s<0){g.scale(1,-1,1);const ix=g.index;if(ix){for(let i=0;i<ix.count;i+=3){const t=ix.getX(i);ix.setX(i,ix.getX(i+1));ix.setX(i+1,t);}}else for(const n of['position','normal','uv']){const t=g.attributes[n],k=t.itemSize,A=t.array;for(let i=0;i<A.length;i+=3*k)for(let j=0;j<k;j++){const y=A[i+j];A[i+j]=A[i+k+j];A[i+k+j]=y;}}}
      add(grain(g),M.dark,front,0,0,-T);
    }
    const plates=[];const W=4.7;
    for(let c=0;c<5;c++)for(const y of[-2,-1,0,1,2])plates.push([-P-.04-W*(c+.5),y*Y,W-.05]);     // behind the copy
    for(let c=0;c<4;c++)for(const y of[-2,-1,1,2])plates.push([X1+.04+W*(c+.5),y*Y*1.0,W-.05]);
    for(let c=0;c<4;c++)plates.push([X1+.04+W*(c+.5),0,W-.05]);
    const mid=P+X1;for(const y of[-2,-1.5,1.5,2])if(Math.abs(y)===1.5)for(const e of[-.5,.5])plates.push([(-P+X1)/2+e*mid/2,Math.sign(y)*(Y+Y/2+.03),mid/2-.05,Y-.05]);
    for(const [x,y,w,hh] of plates){const left=x<-P||x>X1;add(plate(w,hh??(left?Y-.05:Y-.05),T,.03,.02),M.dark,front,x,left?y:y,-T);}
    /* eight seams from the field, around the collar, in at eight places */
    const paths=[],entry=[];let longest=0;
    for(let k=0;k<8;k++){
      const w=(3.5-k)*.088,up=Math.sign(w),j=Math.floor(Math.abs(3.5-k)),r=3.36+.135*j,a0=Math.PI-up*(Math.asin(Math.abs(w)/r)+.035),a1=Math.PI-up*(HALF+EIGHTH*j),pts=[[-P,w,0],[-Math.sqrt(r*r-w*w)-.1,w,0]];
      const n=Math.ceil(Math.abs(a1-a0)*(lite?12:22));for(let i=0;i<=n;i++){const a=mix(a0,a1+up*.03,i/n);pts.push([Math.cos(a)*r,Math.sin(a)*r,0]);}
      pts.push([Math.cos(a1)*(r-.1),Math.sin(a1)*(r-.1),0],[Math.cos(a1)*3.16,Math.sin(a1)*3.16,0]);
      paths.push({pts,lane:7-k,up:[0,0,1]});longest=Math.max(longest,pathLength(pts));entry.push([a1+(v.turned?Math.PI/2:0),7-k]);
    }
    const A=seams(THREE,paths,.062,live,{color:DATA}),B=seams(THREE,paths,.6,live,{halo:.055,color:DATA});
    A.position.z=-T+.02;B.position.z=.012;front.add(A,B);flows.live=[A,B];wall.reach=longest/STEP;wall.P=P;wall.turned=v.turned;
    /* the same bits go on: down the door, along the passage */
    const dp=entry.map(([a,lane])=>({lane,up:[0,0,1],pts:[[2.6,-.035],[.64,-.035],[.6,.26],[.48,.26],[.43,.115],[.2,.115]].map(([r,z])=>[Math.cos(a)*r,Math.sin(a)*r,z])}));
    const D=seams(THREE,dp,.05,stored,{color:DATA}),Dh=seams(THREE,dp.map(q=>({...q,pts:[[...q.pts[0].slice(0,2),.2],[...q.pts[1].slice(0,2),.28]]})),.5,stored,{halo:.022,color:DATA});
    wall.g.add(D,Dh);door.attach?.(D);door.add(D,Dh);wall.door=[D,Dh];flows.door=[D,Dh];
    const tp=entry.map(([a,lane])=>({lane,up:[-Math.cos(a),-Math.sin(a),0],pts:[-1,-11].map(z=>[Math.cos(a)*2.79,Math.sin(a)*2.79,z])}));
    const Q=seams(THREE,tp,.08,stored,{color:DATA}),Qh=seams(THREE,tp.map(q=>({...q,pts:q.pts.map(([x,y,z])=>[x*.925,y*.925,z])})),.7,stored,{halo:.03,color:DATA});wall.g.add(Q,Qh);flows.bore=[Q,Qh];
    room(v);
  }
  function room({bays}){
    const g=wall.g,backZ=TOOL_Z-1.7,fall=[];
    const w=bays[0].pitch,cols=[...new Set(bays.map(b=>+b.x.toFixed(3)))],x0=Math.min(...cols),x1=Math.max(...cols);
    const at=z=>(END_Z-z)/(END_Z-TOOL_Z),kf=at(TOOL_Z+.65),kn=at(TOOL_Z-.2),kb=at(backZ);
    /* steel gets darker towards the top, where the heading is */
    const shade=(geo,y0)=>{const p=geo.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i)+y0,v=mix(1,.16,clamp((y+.7)/2.6));c.fill(v*v,i*3,i*3+3);}geo.setAttribute('color',new THREE.BufferAttribute(c,3));return geo;};
    const tall=(ww,d,b)=>{const s=new THREE.BoxGeometry(ww,14,d,1,48,1).translate(0,0,d/2);return shade(grain(s),0);};
    const fin=tall(.07,1.5),xs=[];for(let x=x0-w/2-w*6;x<=x1+w/2+w*6+.01;x+=w)xs.push(x);
    inst(fin,M.bay,g,xs.length,(o,i)=>o.position.set(xs[i]*kn,0,TOOL_Z-1.7));
    const back=tall(w*kb*.93,.16);
    inst(back,M.bay,g,xs.length-1,(o,i)=>o.position.set((xs[i]+w/2)*kb,0,backZ-.16));
    inst(new THREE.PlaneGeometry(w*kb*.93,.03),M.floor,g,(xs.length-1)*7,(o,i)=>o.position.set((xs[i/7|0]+w/2)*kb,-2.2+(i%7)*1.12,backZ+.004));
    for(const b of bays){
      const h=Math.max(.3,b.top-b.bottom);
      add(plate(w*kf*.975,h,1.5,.025,.03),M.plinth,g,b.x*kf,b.top-h/2,TOOL_Z-.85);
      add(plate(w*.5,.03,.5,.008,.01),M.dark,g,b.x*at(TOOL_Z),b.top+.012,TOOL_Z-.3);
    }
    cols.forEach(x=>{const list=bays.filter(b=>Math.abs(b.x-x)<.01),low=Math.min(...list.map(b=>b.top)),i=bays.indexOf(list[0]);
      for(let k=0;k<8;k++)fall.push({lane:7-k,up:[0,0,1],s0:i*(bays.length>cols.length?1.6:.9),pts:[[x*kb+(k-3.5)*w*.052,5.2,0],[x*kb+(k-3.5)*w*.052,low,0]]});});
    const F=seams(THREE,fall,w*.02,stored,{color:DATA}),Fh=seams(THREE,fall,w*.2,stored,{halo:.05,color:DATA});
    F.position.z=backZ+.012;Fh.position.z=backZ+.05;g.add(F,Fh);flows.fall=[F,Fh];
    wall.fallEnd=68+(Math.max(...fall.map(q=>q.s0))+5.2-Math.min(...bays.map(b=>b.top)))/STEP;wall.x0=x0;wall.x1=x1;
    bays.forEach((b,i)=>{tools[i].position.set(b.x,b.y,TOOL_Z);tools[i].scale.setScalar(b.size);});
  }
  const clearDoor=()=>{if(wall?.door)wall.door.forEach(o=>{door.remove(o);o.geometry.dispose();o.material.dispose();});};

  /* ---- camera ---- */
  const cam={x:0,y:0,z:0};
  function pose(camera,p,D,mx,my){
    /* comes in low and close from the left while the locks turn, then steps back to let the door swing */
    const fly=glide(p,.5,.88),k=1-fly,arc=glide(p,.08,.24)*(1-glide(p,.36,.52)),r=mix(D,D*.62,arc)-D*.12*glide(p,.1,.5)+bump(p,.4,.5,.52,.62)*1.1;
    const yaw=-.62*arc+mx*.055*k,pitch=-.2*arc+my*.03*k,cy=Math.cos(pitch);
    cam.x=Math.sin(yaw)*cy*r*k+mx*.22*fly;cam.y=Math.sin(pitch)*r*k+my*.12*fly;cam.z=mix(Math.cos(yaw)*cy*r,END_Z,fly);
    camera.position.set(cam.x,cam.y,cam.z);
    camera.lookAt(cam.x*.5*fly+arc*.15,cam.y*.5*fly-arc*.1,cam.z-mix(Math.cos(yaw)*cy*r,9,fly));
    camera.rotateZ(-.055*bump(p,.52,.68,.7,.87));             // leans into the flight, level at both ends
  }

  /* ---- everything that moves ---- */
  const heads={door:-1,bore:-1,fall:-1};let shadowKey='';
  function update({p,mx,my,tape,ringHeat,hot}){
    /* locks: each ring starts off its line and turns onto it */
    ringB.rotation.z=-EIGHTH*2.5*(1-heavy(p,.08,.24,.03));
    ringC.rotation.z=EIGHTH*4.5*(1-heavy(p,.12,.27,.025));
    bolts.forEach((b,i)=>b.position.x=-.5*heavy(p,.33+((i*3)%8)*.005,.405+((i*3)%8)*.005,.06));
    const out=heavy(p,.4,.48,.05)*.34;door.position.z=-.1+out;
    hinge.rotation.y=heavy(p,.44,.66,.022)*1.92;
    blades.forEach((b,i)=>b.position.x=heavy(p,.62+((i*2)%6)*.005,.735+((i*2)%6)*.005,.03)*2.95);
    /* stored bytes: collar to core, through the passage, into the bays */
    const on=stored.image.data.some(Boolean);
    const set=(k,h)=>flows[k].forEach(m=>{m.material.uniforms.head.value=on?h:-1;m.visible=true;});
    heads.door=lin(p,.24,.37)*(64+21);heads.bore=lin(p,.5,.83)*(64+63);heads.fall=lin(p,.755,.94)*wall.fallEnd;
    set('door',heads.door||-1);set('bore',heads.bore||-1);set('fall',heads.fall||-1);
    flows.live.forEach(m=>{m.material.uniforms.head.value=tape.moving?tape.head:-1;});
    etch.material.uniforms.read.value=on&&p<.6?heads.door||-1:-1;etch.material.uniforms.shade.value=1-glide(p,.45,.6)*.6;
    /* light that the bytes throw on the steel */
    const core=on?bump(p,.255,.285,.355,.38):0;lens.material.emissiveIntensity=core*1.4;
    const c=tape.centre(wall.reach),q=c.at*wall.reach*STEP,u=Math.min(q,wall.P-3.4)-wall.P,typed=c.amount*(1-glide(p,.1,.2));
    const deep=mix(-4.6,-11,glide(p,.64,.75));       // stays in front of the shutter until it opens
    const run=on?bump(p,.54,.6,.78,.83):0,falls=on?bump(p,.77,.82,.9,.94):0;
    dataA.position.set(0,0,.9);dataA.intensity=core*4;
    if(typed>0){dataA.position.set(wall.turned?0:u,wall.turned?u:0,.5);dataA.intensity=typed*5*(1-glide(c.at,.55,1));}
    if(run>0){dataA.position.set(0,0,clamp(-1-(heads.bore-32)*STEP,deep,0));dataA.intensity=run*5;}
    if(falls>0){dataA.position.set(mix(wall.x0,wall.x1,lin(p,.785,.925)),1.2,TOOL_Z+1.5);dataA.intensity=falls*11;}
    dataB.position.set(0,0,1.1);dataB.intensity=ringHeat*4*(1-glide(p,.1,.2));
    if(run>0){dataB.position.set(0,0,clamp(-1-heads.bore*STEP,deep,0));dataB.intensity=run*3;}
    /* plain light */
    const inRoom=p>.62;
    if(!inRoom){key.position.set(-5.5,7,10);key.target.position.set(.4,-.3,0);key.intensity=(wall.turned?320:430)*(1-glide(p,.5,.62));}
    else{key.position.set(-3.4,6.4,-12);key.target.position.set(.4,-1.1,TOOL_Z);key.intensity=(wall.turned?300:430)*glide(p,.66,.94);}
    fill.position.set(cam.x+.9,cam.y+1.5,Math.min(4,cam.z-.6));fill.intensity=mix(0,200,bump(p,.62,.73,.79,.9));
    scene.environmentRotation.set(my*.22,-mx*.4,0);scene.environmentIntensity=mix(.62,.8,glide(p,.5,.8))+.55*bump(p,.45,.54,.78,.88);
    /* tools: open until their bytes land, then they close into shape */
    tools.forEach((t,i)=>{const a=1-heavy(p,.8+i*.012,.925+i*.012,.05);
      t.userData.act(a*1.25+hot[i]*(1-clamp(a)));t.rotation.set(.16-my*.1+Math.atan(t.position.y/9),-.3+mx*.22+a*.9-Math.atan(t.position.x/9)*.8,0);t.visible=p>.5;});
    door.visible=hinge.visible=p<.86;etch.visible=p<.7;
    const sk=inRoom+'|'+(p<.05?0:p>.99?1:p.toFixed(4))+hot.map(x=>x.toFixed(2)).join()+(inRoom?mx.toFixed(2):'');
    if(sk!==shadowKey){shadowKey=sk;key.shadow.needsUpdate=true;}
  }
  const relayout=v=>{clearDoor();layout(v);};
  return {scene,tools,layout:relayout,pose,update,drawGlyphs,ringData,ringTex,live,stored,get reach(){return wall.reach;}};
}
