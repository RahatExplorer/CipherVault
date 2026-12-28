/* The chamber in motion. The scroll (s) places the camera, the message and the ring of machines;
   the press has its own clock (press.js). Both are plain numbers, so everything also runs backwards. */
import {clamp,mix,lin,glide} from './parts.js';
import {buildChamber,RING} from './chamber.js';
import {makeAtlas,makeInk,split} from './glyphs.js';
import {ramAt,needleAt} from './press.js';
import {encode} from './work.js';
import {DATA} from './scene.js';
const TAU=Math.PI*2,MAX=48,AXIS=2.95,JOIN=32.7;         // where the passage meets the wall: height, and distance between the two origins
/* s: 0 to 1 is the opening. Then Hashing holds, the ring turns, Encoder holds */
export const S={IN:.86,OUT:.8,HASH:.945,TURN0:1,TURN1:1.32,ENC:1.365,END:1.41};
const VIEW=[{h:3.9,look:1.9,fov:38,turn:.24,mid:1.75,key:[-5,7.4,5.6,205],b:1.2},{h:1.5,look:2.15,fov:40,turn:-.36,mid:1.75,key:[5.2,7.2,5.4,185],b:1.4}];
const FONT='600 92px Archivo',MONO='600 100px "Martian Mono"';

export function buildHall(THREE,renderer,lite){
  const C=buildChamber(THREE,renderer,lite),{scene,machines,lights:L,mirror}=C,V3=THREE.Vector3;scene.background=null;C.dim(0,1);
  L.key.shadow.autoUpdate=false;
  const abc=makeAtlas(THREE,FONT),mono=makeAtlas(THREE,MONO),press=machines[0].body,P=press.userData,enc=machines[1],E=enc.body.userData;
  const air=new THREE.Scene(),flying=makeInk(THREE,abc,MAX*2,DATA);air.add(flying.mesh);          // drawn last, over both rooms
  const crushed=makeInk(THREE,abc,40,DATA,true),ring=makeInk(THREE,mono,64,DATA,true);press.add(crushed.mesh,ring.mesh);
  const eIn=makeInk(THREE,abc,3,DATA),eOut=makeInk(THREE,mono,220,DATA),eBand=makeInk(THREE,mono,40,DATA);enc.body.add(eIn.mesh,eOut.mesh);enc.g.add(eBand.mesh);
  let W=1,H=1,phone=false,views=[],msg=[],said=[],size=1,sizeTo=1,LINE=1,arcR=9,order=[],rank=[];

  /* ---- views and places, worked out from the page layout ---- */
  function layout(w,h,box){
    W=w;H=h;phone=W<1024;
    views=VIEW.map((v,T)=>{
      const fov=phone?46:v.fov,tan=Math.tan(fov*Math.PI/360),cam=new THREE.PerspectiveCamera(fov,W/H,.1,110),px=phone?Math.min(box.h/3.55,box.w/3.35):box.h/3.9,d=H/(2*tan*px),y=phone?v.h*.7+1.1:v.h;
      cam.position.set(0,y,RING+Math.min(d,11.4));cam.lookAt(0,v.look-(v.h-v.look)*.35*(phone?.4:1),RING-2);cam.updateMatrixWorld();
      const f=new V3(0,v.mid,RING).project(cam),ox=(f.x+1)/2*W-(box.x+box.w/2),oy=(1-f.y)/2*H-(box.y+box.h/2);cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();
      const sx=a=>new V3(Math.sin(a)*RING,1.5,Math.cos(a)*RING).project(cam).x*.5+.5,find=(x,lo,hi)=>{let b=lo,e=9;for(let a=lo;a<=hi;a+=.004){const q=Math.abs(sx(a)-x);if(q<e){e=q;b=a;}}return b;},low=W/H<1.8;
      const near=Math.atan2(3.25,RING-2.1),nr=Math.hypot(3.25,RING-2.1);
      const a=phone?[0,near,2.3,Math.PI,-2.3,-near]:[0,find(low?.845:.868,1,low?2.1:1.65),find(.765,1.65,2.5),find(.675,2.1,2.8),find(.6,2.5,3.1),find(.325,-3.1,-2.2)];
      const mz=phone?RING-3.2:RING-5,spot=(X,Y)=>{const p=new V3(X/W*2-1,1-Y/H*2,.5).unproject(cam).sub(cam.position);return p.multiplyScalar((mz-cam.position.z)/p.z).add(cam.position);};
      return{pos:cam.position.clone(),q:cam.quaternion.clone(),fov,ox,oy,tan,a,r:a.map((_,i)=>phone&&(i===1||i===5)?nr:RING),mid:phone?spot(W/2,W>=600?104:H<=640?72:88):spot(W*.6,H*.17),wide:(phone?Math.min(W-56,480):W*.52)*(cam.position.z-mz)*2*tan/H};});
    letters(said,true);
  }

  /* ---- the message: its letters keep their place in the line and glide when the text changes ---- */
  const SAMPLE=split('Meet me at the north gate at nine, bring the key');
  const wrap=list=>{if(!phone)return[list];const out=[];let l=[];for(const w of list.join('').split(' ')){const a=split(w);while(a.length>27)out.push(a.splice(0,27));if(l.length&&l.length+1+a.length>27){out.push(l);l=a;}else l=l.length?[...l,' ',...a]:a;}out.push(l);return out.filter(q=>q.length);};
  const wide=l=>l.reduce((n,c)=>n+abc.width(c),0);
  function letters(list,snap){
    said=list;if(!views[0])return;
    abc.use(list);const lines=wrap(list),most=Math.max(1,...lines.map(wide)),full=views[0].wide/Math.max(...wrap(SAMPLE).map(wide));
    sizeTo=Math.min(views[0].wide/most,full*1.2);LINE=.98;const next=[];
    lines.forEach((l,r)=>{let x=-wide(l)/2;for(const ch of l){const w=abc.width(ch);if(ch!==' ')next.push({ch,tx:x+w/2,ty:-r*LINE});x+=w;}});
    msg=next.map((n,i)=>{const o=msg[i];return snap||!o?{...n,x:n.tx,y:n.ty,g:snap?1:0}:{...n,x:o.x,y:o.y,g:o.ch===n.ch?o.g:.15};});
    if(snap)size=sizeTo;arcR=views[0].wide*1.05;
    order=msg.map((l,i)=>[Math.abs(l.tx),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);rank=[];order.forEach((i,n)=>rank[i]=n/Math.max(1,order.length));
  }
  function ease(dt){let busy=false;const k=1-Math.exp(-dt*13);
    if(Math.abs(size-sizeTo)>sizeTo*1e-4){size=mix(size,sizeTo,k);busy=true;}else size=sizeTo;
    for(const l of msg){if(Math.abs(l.x-l.tx)+Math.abs(l.y-l.ty)+1-l.g>.002){l.x=mix(l.x,l.tx,k);l.y=mix(l.y,l.ty,k);l.g=mix(l.g,1,k);busy=true;}else{l.x=l.tx;l.y=l.ty;l.g=1;}}
    return busy;}

  /* ---- camera ---- */
  const qa=new THREE.Quaternion(),v1=new V3(),v2=new V3(),mid=new V3(),fwd=new V3(),right=new V3(),upv=new V3();
  const endZ=()=>views[0].pos.z-JOIN;
  /* cam comes in with the opening's own flight and leaves with the chamber's view */
  function place(cam,s,offX,offY,mx,my){
    const k=glide(s,.62,.88),t=glide(s,S.TURN0,S.TURN1),[a,b]=views,near=.55*lin(s,.84,S.TURN0)*(1-t)+.4*lin(s,S.TURN1,S.END);
    cam.position.y+=AXIS+(a.pos.y-AXIS)*k;cam.position.z+=JOIN;
    qa.copy(a.q).slerp(b.q,t);cam.quaternion.slerp(qa,k);
    if(t>0){cam.position.lerp(v1.copy(b.pos).add(v2.set(mx*.22,my*.12,0)),t);}
    cam.position.addScaledVector(cam.getWorldDirection(fwd),near-Math.sin(Math.PI*t)*1.7);   // a step back while the ring turns
    cam.fov=mix(mix(32,a.fov,k),b.fov,t);const o=1-glide(s,.05,.2);
    cam.setViewOffset(W,H,-offX*o+mix(a.ox,b.ox,t)*k,-offY*o+mix(a.oy,b.oy,t)*k,W,H);cam.updateMatrixWorld();
  }

  /* ---- the ring of machines ---- */
  const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h);},GAP=.62;
  /* a heavy ring: slow to start, slow to stop, then one small rock against the stop */
  const roll=(s,d,l)=>{const x=lin(s,S.TURN0+d,S.TURN1-l),k=lin(x,0,.9),b=Math.sin(Math.PI*lin(x,.88,1));return k*k*(3-2*k)+.007*b*b*(x<1?1:0);};
  let ringKey='',lastA=0;
  function turn(s,cam){
    const key=s<=S.TURN0?0:s>=S.TURN1?1:s;if(key===ringKey)return false;ringKey=key;
    const [a,b]=views;
    const lead=mix(a.a[1],b.a[0],roll(s,0,.03));                 // Encoder's angle: it pushes the press out of the front, so the front is never empty
    machines.forEach((q,i)=>{const from=i,to=(i+5)%6,t=i===1?roll(s,0,.03):i?roll(s,.008*i,.04-.008*i):roll(s,.06,0);
      let A=a.a[from],B=b.a[to];while(B>A)B-=TAU;
      let an=mix(A,B,t);if(!i&&t<1)an=smin(an,lead-mix(Math.min(GAP,a.a[1]-.25),GAP,lin(s,S.TURN0,S.TURN0+.12)),.25);
      const r=mix(a.r[from],b.r[to],clamp(t));q.g.position.set(Math.sin(an)*r,0,Math.cos(an)*r);
      const face=(v,n)=>{const an=v.a[n],x=Math.sin(an)*v.r[n],z=Math.cos(an)*v.r[n];return n?Math.atan2(v.pos.x-x,v.pos.z-z)+(n%2?.3:-.3):null;};
      let ra=face(a,from)??VIEW[0].turn,rb=face(b,to)??VIEW[1].turn;while(rb-ra>Math.PI)rb-=TAU;while(ra-rb>Math.PI)rb+=TAU;
      q.g.rotation.y=mix(ra,rb,t);q.g.updateMatrixWorld(true);
      const f=clamp(i===0?1-t:i===1?t:0);C.dim(i,mix(.7,1,f));q.rim.rimK.value=mix(.55,1.15,f);q.rim.rimD.value.set(mix(.55,.72,f),.5,mix(-.3,-.42,f)).normalize();});
    lastA=roll(s,0,.03);return true;
  }

  /* ---- letters: born from the bytes in the passage, flown with the camera, gathered in the chamber ---- */
  const mouth=new V3(),c1=new V3(),c2=new V3(),pt=new V3(),st=new V3();
  function message(s,cam,run,jolt){
    flying.begin();if(s<.55||!msg.length){flying.end();return;}
    const t=glide(s,S.TURN0,S.TURN1),n=msg.length,v=views[0];mid.copy(v.mid).lerp(views[1].mid,t);
    cam.getWorldDirection(fwd);right.set(1,0,0).applyQuaternion(cam.quaternion);upv.set(0,1,0).applyQuaternion(cam.quaternion);
    /* in the passage: a line ahead of the camera that waits at the shutter until it opens */
    const z=smin(JOIN-5.4,cam.position.z-7,2.4),d1=cam.position.z-z,span=Math.min(3.5,2*.287*7*W/H*.8),s1=span/v.wide*size,lines=Math.min(...msg.map(l=>l.ty)),wideHalf=Math.max(1,...msg.map(l=>Math.abs(l.x)));
    const c=run.c,x=clamp(c),pour=run.inside||c>0,edit=run.mode==='edit',job=run.cur,one=edit&&job?.at!==undefined,
      hot=one?job.letters.slice(0,job.at).filter(q=>q!==' ').length:-1,lit=one?1-glide(c,2.3,3)*.6:0;   // one letter changed: it glows, and only it and its neighbours fall
    mouth.set(0,P.throat-.1,0);press.localToWorld(mouth);
    for(let i=0;i<n;i++){
      const l=msg[i],u=i/n,e=glide(s,.555+u*.05,.655+u*.05),side=(l.x/wideHalf)**2,f=glide(s,.672+side*.006,.81+side*.006),a=l.x*size/arcR,lane=((i*3)%8+.5)/8*TAU;
      /* seam -> line */
      st.set(Math.cos(lane)*2.55,AXIS+Math.sin(lane)*2.55,Math.min(JOIN-1.6,z+1.5+(i%5)*.5));
      pt.set(cam.position.x,0,z);pt.y=mix(AXIS,cam.position.y+fwd.y/Math.max(.2,-fwd.z)*d1,glide(s,.66,.8))-(lines/2)*s1;pt.x+=l.x*s1;pt.y+=l.y*s1;
      st.lerp(pt,e);
      /* line -> arc */
      pt.set(mid.x+Math.sin(a)*arcR,mid.y+l.y*size,mid.z+(1-Math.cos(a))*arcR);
      const y=Math.sin(Math.PI*f)*1.1,w=mix(s1,size,f);st.lerp(pt,f);st.y+=y+(jolt?Math.sin(jolt*26-Math.abs(a)*16)*Math.exp(-jolt*7-Math.abs(a)*2)*.07*clamp(jolt*20):0);
      flying.put(l.ch,st.x,st.y,st.z,-a*f,w,w,glide(s,.55+u*.05,.59+u*.05)*l.g*mix(.85,1,f)*(i===hot?1+lit:1-lit*.35));
      /* a copy falls into the press */
      const from=Math.abs(i-hot);
      if(pour&&x<1&&f>.9&&(!one||from<4)){const k0=(one?from/4:rank[i])*(edit?.3:.5),h=lin(x,.02+k0,(edit?.42:.36)+k0);
        if(h>0&&h<1){const q=h*h*(2.6-1.6*h);pt.set(mid.x+Math.sin(a)*arcR,mid.y+l.y*size,mid.z+(1-Math.cos(a))*arcR);
          c1.copy(pt).lerp(mouth,.2);c1.y=pt.y-(pt.y-mouth.y)*.25;c2.copy(mouth);c2.y+=(pt.y-mouth.y)*.55;
          const o=1-q,b0=o*o*o,b1=3*o*o*q,b2=3*o*q*q,b3=q*q*q,w=mix(size*(phone?.62:.8),phone?.2:.3,q)*(1-.5*glide(q,.9,1));
          flying.put(l.ch,pt.x*b0+c1.x*b1+c2.x*b2+mouth.x*b3,pt.y*b0+c1.y*b1+c2.y*b2+mouth.y*b3,pt.z*b0+c1.z*b1+c2.z*b2+mouth.z*b3,-a*o,w,w,glide(h,.05,.28)*(1-glide(h,.93,1))*.9*(1-glide(t,0,.08)),0,(l.x>0?-1:1)*.5*Math.sin(q*3.1));}}
    }
    flying.end();
  }

  /* ---- inside the press: one row of letters big enough to read, centred on what changed ---- */
  const die=job=>{                                        // which letters fit round the die, and where
    const R=.7,cell=.35,out=[],n=job.letters.length;if(!n)return out;const c=clamp(job.at??Math.min(3,n-1),0,n-1);
    let a=0;const w=i=>abc.width(job.letters[i])*cell/R;out.push([c,0]);let l=0,r=0,wl=w(c)/2,wr=wl;const lim=Math.PI-.14;
    for(let i=c+1;i<n&&wr+w(i)<lim;i++){out.push([i,wr+w(i)/2]);wr+=w(i);}for(let i=c-1;i>=0&&wl+w(i)<lim;i--){out.push([i,-wl-w(i)/2]);wl+=w(i);}
    /* keep the row in the middle of the window when the changed letter is the first or last one */
    const seen=1.15,sh=clamp(0,wr<seen?seen*.9-wr:-9,wl<seen?wl-seen*.9:9);return out.map(([i,x])=>[i,x+(wr+wl>2*seen?sh:(wl-wr)/2)]);};
  let dieOf=null,dieOld=null,dieA=[],dieB=[];
  function inPress(run){
    const c=run.c,ram=ramAt(c)+run.extra,T=VIEW[0].turn,R=.7;P.ram.position.y=ram;P.needle.rotation.z=2.2-(needleAt(c)+(c>2?Math.sin((c-2)*34)*Math.exp(-(c-2)*7)*.09:0))*4.2;
    const ring0=c>=2?(c-2)*1.1:-1,shake=ring0>=0&&ring0<.5?Math.sin(ring0*75)*Math.exp(-ring0*11):0;press.position.x=shake*.016;press.rotation.z=shake*.0035;   // the frame rings when the ram lands
    crushed.begin();if(run.cur!==dieOf){dieOf=run.cur;dieA=run.cur?die(run.cur):[];}if(run.old!==dieOld){dieOld=run.old;dieB=run.old?die(run.old):[];}
    const x=clamp(c),hit=clamp(c-1),after=clamp(c-2);
    const y0=1.045,sq=Math.min(c<2?1.3:mix(.4,.86,glide(after,.14,.6)),(P.gap[1]+ram-y0)/.31),fat=mix(1.2,1,clamp((sq-.4)/.5));   // the letters stand tall until the ram touches them
    const row=(job,list,k,spread)=>list.forEach(([i,a],j)=>{const e=spread?glide(x,.5+j/list.length*.2,.74+j/list.length*.2):1,r=mix(.12,R,e),an=a-T,h=.35*mix(.5,1,e);if(e<=0)return;
      crushed.put(job.letters[i],Math.sin(an)*r,y0+.15*sq+(1-e)*.1,Math.cos(an)*r,an,h*fat,h*sq,k*e*(job.at===undefined?1:i===job.at?1.7:.55));});
    if(c>0){
      if(run.old&&x<.4)row(run.old,dieB,.6*(1-glide(x,.0,.3)),false);
      if(run.cur)row(run.cur,dieA,c<1?.7:mix(.7,1.7,hit)*(1-after)+.46*after,true);
    }
    crushed.end();
    /* the fingerprint: 64 characters pressed into the ring, starting in front and running round both ways */
    ring.begin();const rr=P.ring[0]+.006,put=(ch,i,k)=>{const a=(i-31.5)*TAU/64-T;ring.put(ch,Math.sin(a)*rr,P.ring[1],Math.cos(a)*rr,a,.185,.185,k);};
    for(let i=0;i<64;i++){const far=Math.abs(i-31.5)/32,at=far*.45,on=lin(after,at,at+.06),cool=glide(after,at+.05,at+.5);
      if(run.old&&on<1)put(run.old.hex[i],i,mix(.5,.14,glide(x,0,.5))*(1-on));
      if(run.cur&&on>0){const m=run.cur.marks?run.cur.marks[i]:null,rest=m===null?.6:m?.8:.16;put(run.cur.hex[i],i,on*mix(m===false?.3:2.6,rest,cool));}}
    ring.end();
    return hit>0&&after<1?(1-after)**3*(hit>=1?1:0):0;
  }

  /* ---- Encoder: stands still for now, but shows the visitor's own first three bytes ---- */
  let encOf=null;
  function encoder(text){
    if(encOf===text)return;encOf=text;const b=new TextEncoder().encode(text),out=encode(text),three=[0,1,2].map(i=>b[i]);
    eIn.begin();three.forEach((v,i)=>{if(v===undefined)return;if(v>32&&v<127)eIn.put(String.fromCharCode(v),E.ins[i],2.42,.412,0,.62,.62,.8);});eIn.end();
    eOut.begin();[...out.slice(0,4)].forEach((ch,i)=>eOut.put(ch,E.outs[i],.52,.722,0,.46,.46,.8));
    three.map(v=>(v??0).toString(2).padStart(8,'0')).join('').split('').forEach((q,i)=>{if(q==='0')return;eOut.put('\u2588',E.up(i),1.72,.112,0,.036,.16,.75);eOut.put('\u2588',E.down(i),1,.112,0,.036,.16,.75);
      for(const t of[.25,.6])eOut.put('\u2588',mix(E.up(i),E.down(i),t),1.5-t*.3,.118,0,.022,.12,.7);});eOut.end();
    const s=[...out.slice(0,40)],r=1.722;eBand.begin();s.forEach((ch,i)=>{const a=(i-(s.length-1)/2)*.118/r-VIEW[1].turn;eBand.put(ch,Math.sin(a)*r,.23,Math.cos(a)*r,a,.2,.2,.7);});eBand.end();
  }

  /* ---- everything together ---- */
  let shadow='',jolt=0;const from=new V3(),to=new V3(0,1.7,RING);
  function update(s,cam,run,mirrorK,sinceSlam){
    const moved=turn(s,cam),flash=inPress(run),t=glide(s,S.TURN0,S.TURN1),p=phone?.6:1,[A,B]=VIEW;
    /* a machine's writing shines only while it is the one at work */
    crushed.k=ring.k=1-.88*t;eIn.k=eOut.k=eBand.k=mix(.07,1,glide(t,.45,.95));
    message(s,cam,run,sinceSlam);
    const mixK=i=>mix(A.key[i],B.key[i],t);
    /* the light goes with the press, then waits for Encoder */
    const w=glide(t,.18,.5);to.set(mix(machines[0].g.position.x,machines[1].g.position.x,w),1.7,mix(machines[0].g.position.z,machines[1].g.position.z,w));from.set(mixK(0),mixK(1)+Math.sin(t*Math.PI)*1.5,RING+mixK(2));from.x+=to.x*.6;
    C.shine(from,to,mixK(3)*p*mix(.45,1,glide(s,.64,.86))*(1-.12*Math.sin(t*Math.PI)),.27);C.beam.material.uniforms.k.value=.075*glide(s,.7,.9);
    L.wash.position.set(-2,5,2);L.wash.target.position.set(7,5.5,-20);L.wash.intensity=125*mix(.5,1,glide(s,.62,.86));L.up.position.set(0,8,-6);L.up.intensity=22;
    L.dataA.position.copy(mid);L.dataA.position.y-=.3;L.dataA.position.z+=.6;L.dataA.intensity=11*glide(s,.76,.88);
    L.dataB.position.set(mix(.25,-.4,t),mix(A.b,B.b,t)+.5,RING+1.25);L.dataB.intensity=mix(.25*clamp(run.c>2?1:run.c)+flash*6+.55*glide(run.c,.6,1),.8,t);
    mirror.on.value=mirrorK*glide(s,.8,.9);
    const sk=ringKey+'|'+P.ram.position.y.toFixed(3)+(t>0&&t<1?s:'');if(sk!==shadow){shadow=sk;L.key.shadow.needsUpdate=true;}
  }
  return {C,scene,air,layout,letters,ease,place,update,encoder,endZ,abc,mono,get ringTurn(){return lastA;},get phone(){return phone;},reset(){ringKey='';shadow='';}};
}
export {AXIS,JOIN};
