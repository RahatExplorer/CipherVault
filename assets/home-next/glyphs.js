/* Letters made of light. One picture holds the characters; every letter is one instance, so moving 200 of them is one draw. */
const N=12,PX=128;
export const split=t=>globalThis.Intl?.Segmenter?Array.from(new Intl.Segmenter().segment(t),s=>s.segment):[...t];

export function makeAtlas(THREE,font){
  const c=document.createElement('canvas');c.width=c.height=N*PX;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);
  x.font=font;x.textAlign='center';x.textBaseline='middle';if('fontStretch' in x)x.fontStretch='expanded';
  const tex=new THREE.CanvasTexture(c);tex.anisotropy=8;const at=new Map(),wide=new Map();let keep=new Set();
  const draw=(ch,i)=>{const X=i%N*PX,Y=(i/N|0)*PX;x.fillStyle='#000';x.fillRect(X,Y,PX,PX);x.fillStyle='#fff';if(ch==='\u2588')x.fillRect(X+8,Y+8,PX-16,PX-16);else{x.save();x.beginPath();x.rect(X,Y,PX,PX);x.clip();x.fillText(ch,X+PX/2,Y+PX*.54);x.restore();}tex.needsUpdate=true;};
  const cell=ch=>{let i=at.get(ch);if(i===undefined){
    if(at.size<N*N)i=at.size;else for(const [k,v] of at)if(!keep.has(k)){i=v;at.delete(k);break;}   // full: give away a character the message does not use
    at.set(ch,i);draw(ch,i);}return i;};
  for(let i=33;i<127;i++)cell(String.fromCharCode(i));cell('\u2588');
  return {tex,cell,use(list){keep=new Set(list);},width(ch){let w=wide.get(ch);if(w===undefined){if(wide.size>400)wide.clear();wide.set(ch,w=x.measureText(ch).width/PX);}return w;}};
}

export function makeInk(THREE,atlas,cap,color,front){
  const g=new THREE.PlaneGeometry(1,1),cell=new THREE.InstancedBufferAttribute(new Float32Array(cap),1),gain=new THREE.InstancedBufferAttribute(new Float32Array(cap),1);
  g.setAttribute('cell',cell);g.setAttribute('gain',gain);
  const o=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({uniforms:{k:{value:1},map:{value:atlas.tex},color:{value:new THREE.Color(color)}},transparent:true,depthWrite:false,toneMapped:false,side:front?THREE.FrontSide:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float cell,gain;varying vec2 u;varying float g;void main(){g=gain;u=(vec2(mod(cell,${N}.),${N-1}.-floor(cell/${N}.))+uv)/${N}.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:'uniform sampler2D map;uniform vec3 color;uniform float k;varying vec2 u;varying float g;void main(){gl_FragColor=vec4((color*2.6+.45)*texture2D(map,u).r*g*k,1.);}'}),cap);
  o.frustumCulled=false;o.renderOrder=6;o.count=0;o.layers.set(1);
  const p=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),s=new THREE.Vector3(),m=new THREE.Matrix4();let n=0;
  return {mesh:o,set k(v){o.material.uniforms.k.value=v;},get k(){return o.material.uniforms.k.value;},begin(){n=0;},
    put(ch,x,y,z,ry,w,h=w,k=1,rx=0,rz=0){if(k<.004||n>=cap||ch===' ')return;m.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s.set(w,h,1));o.setMatrixAt(n,m);cell.array[n]=atlas.cell(ch);gain.array[n]=k;n++;},
    end(){o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=cell.needsUpdate=gain.needsUpdate=true;}};
}
