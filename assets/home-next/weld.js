/* Phones only: many steel parts drawn as one. A machine has up to 56 parts in 7 materials, and every part is a separate job for
   the processor. Here all of them become one mesh. Each corner knows its material (a row in a small table) and the moving part
   it belongs to (a matrix), so wheels, drawers and keys still move. Desktop keeps the separate parts. */
const V3=(THREE,n)=>Array.from({length:n},()=>new THREE.Vector3());

/* the steps from a part up to the root, as one matrix */
const chain=(o,root,out)=>{out.identity();for(let q=o;q&&q!==root;q=q.parent)out.premultiply(q.matrix);return out;};

/* root: everything below it is joined. moves: groups that move inside it. take(mesh): which parts.
   age(material): the wear numbers */
export function weld(THREE,root,{moves=[],take=()=>true,age=()=>null,extra={},side=THREE.FrontSide,name='weld'}={}){
  const m4=()=>new THREE.Matrix4(),nodes=[root,...moves],update=()=>nodes.forEach(q=>q.updateMatrix()),list=[],mats=new Map();
  root.traverse(o=>{o.updateMatrix();const m=o.material;if(o.isMesh&&!m.isShaderMaterial&&!m.transparent&&m.isMeshStandardMaterial&&take(o))list.push(o);});
  let n=0;for(const o of list)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1);
  const P=new Float32Array(n*3),N=new Int8Array(n*4),U=new Float32Array(n*2),T=new Uint8Array(n*4),I=new Uint32Array(n);let at=0,put=0;
  /* corners that are the same are kept once: about half of them */
  let bits=1;while(1<<bits<n*1.6)bits++;const slots=new Int32Array(1<<bits).fill(-1),mask=(1<<bits)-1;
  const add=(x,y,z,a,b,c,u,v,mat,part)=>{let h=(Math.imul(x*4096|0,73856093)^Math.imul(y*4096|0,19349663)^Math.imul(z*4096|0,83492791)^Math.imul(a*7+b*31+c*127,2654435761)^Math.imul(u*512|0,40503)^mat)&mask;
    for(;;h=h+1&mask){const i=slots[h];if(i<0){slots[h]=at;P[at*3]=x;P[at*3+1]=y;P[at*3+2]=z;N[at*4]=a;N[at*4+1]=b;N[at*4+2]=c;U[at*2]=u;U[at*2+1]=v;T[at*4]=mat;T[at*4+1]=part;return at++;}
      if(N[i*4]===a&&N[i*4+1]===b&&N[i*4+2]===c&&T[i*4]===mat&&T[i*4+1]===part&&Math.abs(P[i*3]-x)+Math.abs(P[i*3+1]-y)+Math.abs(P[i*3+2]-z)<1e-5&&Math.abs(U[i*2]-u)+Math.abs(U[i*2+1]-v)<1e-4)return i;}};
  const M=m4(),I4=m4(),NM=new THREE.Matrix3(),[p,q]=V3(THREE,2),tri=new Uint32Array(3),box=new THREE.Box3();
  for(const o of list){
    const g=o.geometry,pos=g.attributes.position,nor=g.attributes.normal,uv=g.attributes.uv,ix=g.index,c=ix?.count??pos.count;let mat=mats.get(o.material);if(mat===undefined)mats.set(o.material,mat=mats.size);
    let part=0;for(let q=o;q&&q!==root;q=q.parent){const k=moves.indexOf(q);if(k>=0){part=k+1;break;}}
    const back=o.material.side===THREE.BackSide;chain(o,root,M);
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){let W=M;if(o.isInstancedMesh){o.getMatrixAt(k,I4);W=I4.premultiply(M);}NM.getNormalMatrix(W);const flip=back!==W.determinant()<0;
      for(let i=0;i<c;i+=3){
        for(let j=0;j<3;j++){const e=ix?ix.getX(i+j):i+j;p.fromBufferAttribute(pos,e).applyMatrix4(W);q.fromBufferAttribute(nor,e).applyMatrix3(NM).normalize().multiplyScalar(back?-127:127);
          tri[j]=add(p.x,p.y,p.z,Math.round(q.x),Math.round(q.y),Math.round(q.z),uv?uv.getX(e):0,uv?uv.getY(e):0,mat,part);box.expandByPoint(p);}
        if(tri[0]===tri[1]||tri[1]===tri[2]||tri[0]===tri[2])continue;I[put++]=tri[0];I[put++]=tri[flip?2:1];I[put++]=tri[flip?1:2];}}}
  const g=new THREE.BufferGeometry(),attr=(A,s,norm)=>new THREE.BufferAttribute(A.slice(0,at*s),s,norm);
  g.setAttribute('position',attr(P,3));g.setAttribute('normal',attr(N,4,true));g.setAttribute('uv',attr(U,2));g.setAttribute('part',attr(T,4));g.setIndex(new THREE.BufferAttribute(at<65536?new Uint16Array(I.subarray(0,put)):I.slice(0,put),1));
  g.boundingSphere=box.getBoundingSphere(new THREE.Sphere());g.boundingBox=box;

  /* the material table: colour and roughness, then metal, brushing, bumps and reflections, then age */
  const K=mats.size,A=[],B=[],C=[],D=[],keep=[...mats.keys()];
  for(const m of keep){const w=age(m)??[0,0,0,0,0,0];A.push(new THREE.Vector4(m.color.r,m.color.g,m.color.b,m.roughness));B.push(new THREE.Vector4(m.metalness,m.roughnessMap?1:0,m.bumpMap?m.bumpScale:0,m.envMapIntensity));C.push(new THREE.Vector4(w[0],w[1],w[2],w[3]));D.push(new THREE.Vector4(w[4],w[5],0,0));}
  const parts=nodes.map(()=>m4()),uniforms={tabA:{value:A},tabB:{value:B},tabC:{value:C},tabD:{value:D},parts:{value:parts},tint:{value:1},shine:{value:1},fine:{value:1},...extra};
  const map=keep.find(m=>m.roughnessMap)?.roughnessMap??null,old=Object.keys(extra).includes('wearT'),bumps=keep.some(m=>m.bumpMap),move=moves.length>0;
  const vs='attribute vec4 part;'+(move?`uniform mat4 parts[${nodes.length}];`:''),turned=move?'mat4 pm=parts[int(part.y+.5)];':'';
  const mat=new THREE.MeshStandardMaterial({color:'#fff',roughness:1,metalness:1,roughnessMap:map,bumpMap:bumps?map:null,bumpScale:1,envMap:keep[0].envMap,side,dithering:true});
  mat.customProgramCacheKey=()=>name+K+'|'+nodes.length+old;
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${vs}uniform vec4 tabA[${K}],tabB[${K}],tabC[${K}],tabD[${K}];flat varying vec4 mA,mB,mC,mD;varying vec3 vO,vNo;`)
      .replace('#include <beginnormal_vertex>',`${turned}vec3 objectNormal=${move?'mat3(pm)*':''}normal.xyz;int mi=int(part.x+.5);mA=tabA[mi];mB=tabB[mi];mC=tabC[mi];mD=tabD[mi];`)
      .replace('#include <begin_vertex>',`vec3 transformed=${move?'(pm*vec4(position,1.)).xyz':'position'};vO=position;vNo=normal.xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nflat varying vec4 mA,mB,mC,mD;varying vec3 vO,vNo;uniform float tint,shine,fine;${old?'uniform float rimK;uniform vec3 rimD;uniform sampler2D wearT;':''}`)
      .replace('#include <color_fragment>','diffuseColor.rgb*=mA.rgb*tint;')
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mA.a;
      #ifdef USE_ROUGHNESSMAP
      if(mB.y>.5)roughnessFactor*=texture2D(roughnessMap,vRoughnessMapUv).g;
      #endif
      ${old?`if(fine>0.){vec4 mE=mC*fine;float skin=mD.x*fine;vec3 w=abs(normalize(vNo));vec2 q=w.y>.6?vO.xz:w.x>.6?vO.zy:vO.xy;vec3 big=texture2D(wearT,q*.21+vO.yy*.07).rgb,fin=texture2D(wearT,q*.83+.37).rgb;
        float hand=(big.r-.5)*2.,px=length(fwidth(vViewPosition)),bend=length(fwidth(normalize(vNormal)))/max(px,1e-5);
        float edge=smoothstep(14.,34.,bend)*(1.-smoothstep(.02,.05,px))*smoothstep(.36,.6,big.r+fin.b*.35-.1),up=smoothstep(.75,.98,normalize(vNo).y);
        roughnessFactor+=hand*.34*mE.x-max(0.,fin.g-.5)*.3*mE.y+(fin.b-.5)*.5*skin;
        diffuseColor.rgb*=1.-max(0.,-hand)*.55*mE.x;diffuseColor.rgb+=max(0.,fin.g-.52)*.35*mE.y*(.3+diffuseColor.rgb);diffuseColor.rgb*=1.+(fin.b-.5)*.9*skin;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+mix(vec3(.11,.12,.125),vec3(.12,.08,.03),mD.y),edge*mE.z);roughnessFactor-=edge*.1;
        float dust=up*mE.w*smoothstep(.45,.75,big.r)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.135,.135),dust*.35);roughnessFactor=roughnessFactor+dust*.3;}
      roughnessFactor=clamp(roughnessFactor,.16,1.);`:''}`)
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=mB.x;')
      .replace('#include <normal_fragment_maps>',bumps?'if(fine>0.&&mB.z>0.)normal=perturbNormalArb(-vViewPosition,normal,dHdxy_fwd()*mB.z*fine,faceDirection);':'')
      .replace('#include <lights_fragment_maps>','vec3 lampsOnly=irradiance;\n#include <lights_fragment_maps>\nradiance*=mB.w*shine;irradiance=mix(lampsOnly,irradiance,mB.w*shine);')
      .replace('#include <opaque_fragment>',`${old?'{float e=1.-saturate(dot(normal,normalize(vViewPosition)));if(rimK>0.)outgoingLight+=vec3(.86,.94,1.)*rimK*pow(e,3.2)*smoothstep(.05,.7,dot(normal,rimD))*(1.-smoothstep(.55,.92,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));}':''}
      #include <opaque_fragment>`);};
  const mesh=new THREE.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;
  if(move){const d=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});d.customProgramCacheKey=()=>'weld-depth'+nodes.length;
    d.onBeforeCompile=s=>{s.uniforms.parts=uniforms.parts;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${vs}`).replace('#include <begin_vertex>',`vec3 transformed=(parts[int(part.y+.5)]*vec4(position,1.)).xyz;`);};mesh.customDepthMaterial=d;}
  /* where every moving part stood when it was joined */
  const rest=nodes.map((o,i)=>i?chain(o,root,m4()).invert():m4());
  list.forEach(o=>{o.removeFromParent();o.isInstancedMesh&&o.dispose();o.geometry.dispose();});root.add(mesh);
  /* call after the parts have moved */
  const sync=()=>{for(let i=1;i<nodes.length;i++){for(let q=nodes[i];q&&q!==root;q=q.parent)q.updateMatrix();chain(nodes[i],root,parts[i]).multiply(rest[i]);}};
  if(move)sync();
  return {mesh,material:mat,uniforms,sync,triangles:put/3};
}

/* leaves out triangles that no camera of this page can see. see(x,y,z): is this corner seen? */
export function trim(w,see){const g=w.mesh.geometry,p=g.attributes.position,i=g.index.array,out=[],ok=new Uint8Array(p.count);for(let n=0;n<p.count;n++)ok[n]=see(p.getX(n),p.getY(n),p.getZ(n))?1:0;
  for(let n=0;n<i.length;n+=3)if(ok[i[n]]||ok[i[n+1]]||ok[i[n+2]])out.push(i[n],i[n+1],i[n+2]);g.dispose();g.setIndex(out);}

/* engraved words and scales: all pictures of one machine on one sheet, drawn once */
export function weldMarks(THREE,root,moves,env){
  const list=[];root.traverse(o=>{o.updateMatrix();if(o.isMesh&&o.material.isMeshStandardMaterial&&o.material.transparent&&o.material.map?.image?.getContext)list.push(o);});if(!list.length)return null;
  const pics=[...new Set(list.map(o=>o.material.map.image))].sort((a,b)=>b.height-a.height),W=2048,c=document.createElement('canvas'),place=new Map();let x=0,y=0,row=0;
  for(const p of pics){if(x+p.width>W){x=0;y+=row+4;row=0;}place.set(p,[x,y]);x+=p.width+4;row=Math.max(row,p.height);}
  c.width=W;c.height=y+row;const t=c.getContext('2d');for(const [p,[x,y]] of place)t.drawImage(p,x,y);
  const pos=[],nor=[],uv=[],part=[],ix=[],M=new THREE.Matrix4(),NM=new THREE.Matrix3(),v=new THREE.Vector3();
  for(const o of list){const g=o.geometry,a=g.attributes,b=pos.length/3,[X,Y]=place.get(o.material.map.image),im=o.material.map.image;let k=0;for(let q=o;q&&q!==root;q=q.parent){const j=moves.indexOf(q);if(j>=0){k=j+1;break;}}chain(o,root,M);NM.getNormalMatrix(M);
    for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(M);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(NM).normalize();nor.push(v.x,v.y,v.z);uv.push((X+a.uv.getX(i)*im.width)/W,1-(Y+(1-a.uv.getY(i))*im.height)/c.height);part.push(0,k,0,0);}
    for(let i=0;i<g.index.count;i++)ix.push(g.index.getX(i)+b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('part',new THREE.BufferAttribute(new Uint8Array(part),4));g.setIndex(ix);
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const n=moves.length+1,m=new THREE.MeshStandardMaterial({map,transparent:true,roughness:.75,metalness:.35,envMap:env,envMapIntensity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const uniforms={parts:{value:null}};m.customProgramCacheKey=()=>'marks'+n;
  m.onBeforeCompile=s=>{s.uniforms.parts=uniforms.parts;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 part;uniform mat4 parts[${n}];`).replace('#include <beginnormal_vertex>','mat4 pm=parts[int(part.y+.5)];vec3 objectNormal=mat3(pm)*normal;').replace('#include <begin_vertex>','vec3 transformed=(pm*vec4(position,1.)).xyz;');};
  list.forEach(o=>{o.removeFromParent();o.geometry.dispose();o.material.map.dispose();o.material.dispose();});const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;root.add(mesh);return {mesh,uniforms};
}

/* Phones draw straight to the screen: no second picture to fill, store and copy. The light effects then have to do the last step,
   film curve and screen colours, themselves. add: halos were faint light on dark steel, which screen colours make stronger */
export function toScreen(THREE,root){
  root.traverse(o=>{const m=o.material;if(!m?.isShaderMaterial||m.userData.direct)return;m.userData.direct=true;m.toneMapped=true;const soft=m.blending===THREE.AdditiveBlending&&!o.isInstancedMesh?'gl_FragColor.rgb*=.4;':'';
    m.fragmentShader=m.fragmentShader.replace(/}\s*$/,`\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n${soft}}`);m.needsUpdate=true;});
}
/* stands in for post.js. The whole picture is cleared, and only the drawing is cut off at the words: when Firefox clears a part of an
   opaque picture, it leaves a wrong depth there, and the room stays black */
export function makeDirect(renderer){
  return {target:null,silent:false,use(){},size(){},
    render(...list){const auto=renderer.autoClear,cut=renderer.getScissorTest();renderer.setRenderTarget(null);renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(cut);renderer.autoClear=false;for(let i=0;i<list.length;i+=2){if(i&&!list[i].children.some(o=>o.visible))continue;renderer.render(list[i],list[i+1]);}renderer.autoClear=auto;}};
}
