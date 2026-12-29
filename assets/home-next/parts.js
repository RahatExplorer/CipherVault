/* Building blocks: motion curves, bevelled plates and ring segments, and the light seams. */
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const lin=(p,a,b)=>clamp((p-a)/(b-a));
const S=x=>x*x*x*(x*(x*6-15)+10);
export const glide=(p,a,b)=>S(lin(p,a,b));
/* heavy: slow start, a little past the stop, back, rest. Speed is zero at every turning point */
export const heavy=(p,a,b,over=.025)=>{const x=lin(p,a,b);
  if(x<.72)return(1+over)*S((x/.72)**1.25);
  if(x<.88)return mix(1+over,1-over*.28,S((x-.72)/.16));
  return mix(1-over*.28,1,S((x-.88)/.12));};

export function kit(THREE,lite,few=56){
  /* direction of the brushing. Without it the highlight breaks at every triangle */
  const grain=(g,round)=>{const p=g.attributes.position,n=g.attributes.normal,t=new Float32Array(p.count*4);
    for(let i=0;i<p.count;i++){let x=1,y=0,z=0;if(round){const r=Math.hypot(p.getX(i),p.getY(i))||1;x=-p.getY(i)/r;y=p.getX(i)/r;}
      const d=x*n.getX(i)+y*n.getY(i);x-=d*n.getX(i);y-=d*n.getY(i);z=-d*n.getZ(i);let l=Math.hypot(x,y,z);if(l<.05){x=0;y=0;z=1;l=1;}
      t.set([x/l,y/l,z/l,1],i*4);}
    g.setAttribute('tangent',new THREE.BufferAttribute(t,4));return g;};
  const N=lite?few:160;
  const extrude=(shape,depth,bevel,seg=lite?1:3,curve=lite?10:20)=>new THREE.ExtrudeGeometry(shape,{depth:Math.max(.001,depth-2*bevel),bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:seg,curveSegments:curve}).translate(0,0,bevel);
  /* rectangle plate, back face at z 0 */
  const plate=(w,h,d,bevel=.02,r=.03,seg)=>{
    const s=new THREE.Shape(),x=w/2,y=h/2;r=Math.min(r,x*.98,y*.98);
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);
    s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);
    return grain(extrude(s,d,bevel,seg,3));};
  /* one of n equal ring segments, centred on angle 0, with a gap of constant width */
  const arc=(r0,r1,n,gap,d,bevel=.02,curve)=>{
    const s=new THREE.Shape(),h=Math.PI/n,a1=h-Math.asin(gap/2/r1),a0=h-Math.asin(Math.min(1,gap/2/r0));
    s.absarc(0,0,r1,-a1,a1);s.lineTo(Math.cos(a0)*r0,Math.sin(a0)*r0);s.absarc(0,0,r0,a0,-a0,true);s.closePath();
    const g=extrude(s,d,bevel,undefined,curve??Math.max(6,Math.round(N/n)));
    /* texture runs around the ring, so the brushing does too */
    const p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i);uv.setXY(i,Math.atan2(Y,X)*(r0+r1)/2,Math.hypot(X,Y)+p.getZ(i)*.5);}
    return grain(g,true);};
  const lathe=pts=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),N).rotateX(Math.PI/2);
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,uv.getX(i)*16,Math.hypot(p.getX(i),p.getY(i))+p.getZ(i));return grain(g,true);};
  const many=(geo,mat,n,place)=>{const m=new THREE.InstancedMesh(geo,mat,n),o=new THREE.Object3D();
    for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);place(o,i);o.updateMatrix();m.setMatrixAt(i,o.matrix);}
    m.computeBoundingSphere();return m;};
  return {N,grain,extrude,plate,arc,lathe,many};
}

/* ---- light seams ---------------------------------------------------------
   Each path is a machined groove that belongs to one bit (0 to 7) of every byte.
   paths: [{pts:[[x,y,z]...], lane, up:[x,y,z] surface normal, s0 start distance}] */
export const STEP=.17;                              // distance between two bytes
export function pathLength(pts){let l=0;for(let i=1;i<pts.length;i++)l+=Math.hypot(...pts[i].map((v,k)=>v-pts[i-1][k]));return l;}
export function seams(THREE,paths,width,tape,{halo=0,color}){
  const pos=[],uv=[],lane=[],idx=[],V=()=>new THREE.Vector3(),a=V(),b=V(),side=V(),up=V(),d=V(),d2=V();
  for(const {pts,lane:k,up:n,s0=0} of paths){
    let s=s0;const base=pos.length/3;up.set(...n);
    pts.forEach((q,i)=>{
      a.set(...pts[Math.max(0,i-1)]);b.set(...pts[Math.min(pts.length-1,i+1)]);const c=new THREE.Vector3(...q);
      d.copy(c).sub(a);d2.copy(b).sub(c);if(!d.lengthSq())d.copy(d2);if(!d2.lengthSq())d2.copy(d);d.normalize();d2.normalize();
      const m=d.clone().add(d2).normalize(),w=width/2/Math.max(.5,m.dot(d));
      side.crossVectors(up,m).normalize();
      if(i)s+=c.distanceTo(new THREE.Vector3(...pts[i-1]));
      for(const e of[-1,1]){pos.push(c.x+side.x*w*e,c.y+side.y*w*e,c.z+side.z*w*e);uv.push(e,s);lane.push(k);}
      if(i){const j=base+i*2;idx.push(j-2,j-1,j,j-1,j+1,j);}
    });
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('lane',new THREE.Float32BufferAttribute(lane,1));g.setIndex(idx);
  const m=new THREE.ShaderMaterial({
    uniforms:{tape:{value:tape},head:{value:-1},gain:{value:1},color:{value:new THREE.Color(color)}},
    vertexShader:'attribute float lane;varying vec2 u;varying float k;varying float z;void main(){u=uv;k=lane;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader:`precision highp float;uniform highp usampler2D tape;uniform float head,gain;uniform vec3 color;varying vec2 u;varying float k;varying float z;
      float at(float i){if(i<0.)return 0.;int n=int(mod(i,512.));return float((texelFetch(tape,ivec2(n,0),0).r>>uint(k+.5))&1u);}
      void main(){
        float x=head-u.y/${STEP.toFixed(3)},i=floor(x),f=x-i,far=smoothstep(4.,40.,z);
        ${halo?`float e=0.;for(float j=-3.;j<=3.;j++)e+=at(i+j)*exp(-pow((f-.35-j)*.62,2.));
        float a=pow(max(0.,1.-abs(u.x)),2.2);gl_FragColor=vec4(color*e*a*gain*${halo.toFixed(3)},1.);`
        :`float bit=at(i)*smoothstep(0.,.1,f)*(1.-smoothstep(.55,1.,f));
        float w=fwidth(u.x),c=abs(u.x),core=1.-smoothstep(.5-w,.62+w,c),lip=smoothstep(.72-w,.86,c);
        vec3 groove=mix(vec3(.0035,.0045,.005),vec3(.05,.058,.062),lip*(u.x>0.?.55:1.))*(1.-far*.8);
        gl_FragColor=vec4(groove+(color*4.2+vec3(.5))*bit*core*gain,1.);`}
      }`,
    toneMapped:false,side:THREE.DoubleSide,
    ...(halo?{blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}:{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;if(halo)mesh.renderOrder=5;
  return mesh;
}
export function tapeTexture(THREE,data){const t=new THREE.DataTexture(data,data.length,1,THREE.RedIntegerFormat,THREE.UnsignedByteType);t.internalFormat='R8UI';t.unpackAlignment=1;t.needsUpdate=true;return t;}

/* Three.js keeps one compiled state per material. A material shared by plain and instanced parts, or by parts with and without tangents,
   flips between two states and is looked up again on every single draw. Here each kind gets its own face of the material:
   an object that reads everything live from the original, so colours and settings never have to be copied. */
export function settle(THREE,root){
  const faces=new Map(),depth=new THREE.MeshDepthMaterial();
  root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.isShaderMaterial)return;
    const base=o.material,kind=(o.isInstancedMesh?1:0)+(o.geometry.attributes.tangent?2:0);let f=faces.get(base);if(!f)faces.set(base,f=new Map([[kind,base]]));
    if(!f.has(kind)){const c=new THREE.Material(),q=Object.create(base);Object.defineProperties(q,{id:{value:c.id},uuid:{value:c.uuid}});f.set(kind,q);}
    o.material=f.get(kind);if(o.isInstancedMesh)o.customDepthMaterial=depth;});}
