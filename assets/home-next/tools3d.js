/* The six tools as objects, each about 1 unit in radius.
   userData.act(h) plays the object's own move. h is 0 when it is closed and ready. */
import {kit} from './parts.js';
export function makeTools(THREE,{body,accent,dark},lite){
  const k0=kit(THREE,lite),rounded=(T,w,h,d,r,bevel=.04)=>k0.plate(w,h,d,bevel,r).translate(0,0,-d/2);
  const N=lite?32:64,M=(g,m,parent,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;};
  const G=()=>new THREE.Group(),disc=(r,d)=>new THREE.CylinderGeometry(r,r,d,N).rotateX(Math.PI/2);
  const all=[];

  { // Hashing: a fingerprint. The ridges turn
    const g=G(),arcs=[];
    [[.2,1.5,.4],[.4,1.62,1.3],[.6,1.4,.2],[.8,1.55,2.2],[1,1.3,1.1]].forEach(([r,len,rot],i)=>{
      const pivot=G(),m=M(new THREE.TorusGeometry(r,.065,lite?8:14,N,Math.PI*len),i===2?accent:body,pivot);
      for(const a of [0,Math.PI*len])M(new THREE.SphereGeometry(.065,12,8),m.material,m,Math.cos(a)*r,Math.sin(a)*r);
      pivot.rotation.z=rot;g.add(pivot);arcs.push([pivot,rot,i%2?1:-1]);
    });
    g.userData.act=h=>arcs.forEach(([a,r,s],i)=>a.rotation.z=r+s*h*(1.2+i*.25));all.push(g);
  }
  { // Encoder: eight blocks, eight bits in a byte. They separate
    const g=G(),b=[],geo=rounded(THREE,.78,.78,.78,.1,.05,lite?1:3);
    for(let i=0;i<8;i++){const v=[i&1?1:-1,i&2?1:-1,i&4?1:-1];b.push([M(geo,[1,6].includes(i)?accent:body,g),v]);}
    g.userData.act=h=>b.forEach(([m,v])=>m.position.set(...v.map(c=>c*(.42+.16*h))));all.push(g);
  }
  { // AES Vault: a padlock. The shackle lifts
    const g=G();M(rounded(THREE,1.5,1.2,.62,.2,.07),body,g,0,-.38);
    const s=G();M(new THREE.TorusGeometry(.46,.12,lite?10:18,N,Math.PI),dark,s,0,.38);
    for(const x of[-.46,.46])M(new THREE.CylinderGeometry(.12,.12,.5,20),dark,s,x,.14);g.add(s);
    M(disc(.15,.1),accent,g,0,-.28,.31);M(rounded(THREE,.12,.36,.1,.04,.02),accent,g,0,-.5,.31);
    g.userData.act=h=>{s.position.y=h*.24;};all.push(g);
  }
  { // Ciphers: a Caesar wheel with 26 positions. The inner wheel shifts
    const g=G(),inner=G();M(disc(1.02,.16),body,g);M(disc(.68,.18),dark,inner,0,0,.09);M(disc(.17,.16),accent,inner,0,0,.2);
    const tick=(r,l,m,par,z)=>{const t=new THREE.InstancedMesh(rounded(THREE,.035,l,.05,.01,.008,1),m,26),o=new THREE.Object3D();
      for(let i=0;i<26;i++){const a=i/26*Math.PI*2;o.position.set(Math.cos(a)*r,Math.sin(a)*r,z);o.rotation.z=a-Math.PI/2;o.updateMatrix();t.setMatrixAt(i,o.matrix);}par.add(t);};
    tick(.86,.18,dark,g,.09);tick(.55,.14,body,inner,.19);M(rounded(THREE,.09,.3,.08,.03,.02),accent,inner,0,.42,.2);
    g.add(inner);g.userData.act=h=>{inner.rotation.z=-h*Math.PI*2*3/26*2;};all.push(g);
  }
  { // Passwords: a four wheel combination. The wheels roll
    const g=G(),w=[],geo=new THREE.CylinderGeometry(.62,.62,.4,lite?20:40).rotateZ(Math.PI/2),notch=rounded(THREE,.26,.1,.06,.03,.015,1);
    for(let i=0;i<4;i++){const d=G();d.position.x=(i-1.5)*.46;M(geo,body,d);
      for(let k=0;k<10;k++){const a=k/10*Math.PI*2,n=M(notch,k===0?accent:dark,d,0,Math.sin(a)*.62,Math.cos(a)*.62);n.rotation.x=-a;}
      g.add(d);w.push([d,(i*3%10)*Math.PI/5]);}
    M(new THREE.CylinderGeometry(.2,.2,2.1,24).rotateZ(Math.PI/2),dark,g);
    g.userData.act=h=>w.forEach(([d,r],i)=>d.rotation.x=r*(1-h)+h*Math.PI*2*(i%2?1:-1));all.push(g);
  }
  { // RSA Keys: a matched pair. They part
    const g=G(),key=m=>{const k=G();M(new THREE.TorusGeometry(.32,.1,lite?10:16,N),m,k,0,.62);
      M(new THREE.CylinderGeometry(.085,.085,1.3,20),m,k,0,-.33);
      for(const [y,l] of [[-.9,.32],[-.66,.22]])M(rounded(THREE,l,.13,.12,.03,.02,1),m,k,l/2,y);return k;};
    const a=key(body),b=key(accent);g.add(a,b);a.position.z=.12;b.position.z=-.12;
    g.userData.act=h=>{a.rotation.z=.5+h*.22;b.rotation.z=-.5-h*.22;};all.push(g);
  }
  all.forEach(g=>g.userData.act(0));
  return all;
}
