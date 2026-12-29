/* The chamber in motion. The scroll (s) places the camera, the message and the ring of machines.
   Each machine has its own clock. All of it is plain numbers, so everything also runs backwards. */
import {clamp,mix,lin,glide} from './parts.js';
import {buildChamber,RING} from './chamber.js';
import {makeAtlas,makeInk,split} from './glyphs.js';
import {at,from as holds,to as leaves,COUNT} from './stops.js';
import {pressAct} from './act-press.js';
import {encoderAct} from './act-encoder.js';
import {aesAct} from './act-aes.js';
import {ciphersAct} from './act-ciphers.js';
import {passwordsAct} from './act-passwords.js';
import {rsaAct} from './act-rsa.js';
import {DATA} from './scene.js';
const TAU=Math.PI*2,MAX=48,AXIS=2.95,JOIN=32.7;         // where the passage meets the wall: height, and distance between the two origins
/* a camera, a key light and a place for the blue light, for each machine */
export const VIEW=[
  {h:3.9,look:1.9,fov:38,turn:.24,mid:1.75,key:[-5,7.4,5.6,205],b:1.7},
  {h:1.5,look:2.15,fov:40,turn:-.36,mid:1.75,key:[5.2,7.2,5.4,185],b:1.9},
  {h:1.05,look:2.3,fov:44,turn:.42,mid:1.7,key:[-5.6,6.6,4.8,225],b:1.8},
  {h:2.5,look:1.8,fov:34,turn:-.52,mid:1.75,key:[4.6,7.6,6,220],b:2.8},
  {h:4.7,look:1.6,fov:36,turn:.34,mid:1.6,key:[-4.6,8,5.4,270],b:2.1},
  {h:2,look:1.9,fov:36,turn:-.6,mid:1.6,key:[-4.4,6.6,6.2,170],b:1.6}];
const FONT='600 92px Archivo',MONO='600 100px "Martian Mono"',QUIET=4,   // machine 4 makes passwords: the message is never there
  REACH=[[1.85,2.5],[1.65,2.2],[1.85,2.2],[1.9,2.3],[1.95,2.35],[1.2,2.75]];   // how far each machine goes above and below its middle, in units, measured with every part

export async function buildHall(THREE,renderer,lite,rest,weld=null){   // weld: phones only
  const C=await buildChamber(THREE,renderer,lite,rest,weld),{scene,machines,lights:L,mirror}=C,V3=THREE.Vector3;scene.background=null;machines.forEach((_,i)=>C.dim(i,1));
  L.key.shadow.autoUpdate=false;
  const abc=makeAtlas(THREE,FONT),mono=makeAtlas(THREE,MONO);
  const air=new THREE.Scene(),flying=makeInk(THREE,abc,MAX*2,DATA);air.add(flying.mesh);if(weld)weld.toScreen(THREE,air);          // drawn last, over both rooms
  const tools={THREE,C,abc,mono,lite,narrow:()=>phone,ink:(atlas,n,front)=>makeInk(THREE,atlas,n,DATA,front)},inks=[],acts=[pressAct,encoderAct,aesAct,ciphersAct,passwordsAct,rsaAct].map((make,i)=>{inks[i]=[];return make({...tools,ink:(...a)=>{const q=tools.ink(...a);inks[i].push(q);return q;},view:VIEW[i],...machines[i]});});
  if(weld)weld.toScreen(THREE,scene);
  let W=1,H=1,phone=false,lens=32,views=[],msg=[],said=[],size=1,sizeTo=1,LINE=1,arcR=9,order=[],rank=[],plain=false,sun=1;

  /* ---- views and places, worked out from the page layout ---- */
  /* boxes: the free space for each machine. safe: the height the text uses. The picture may be higher, then it only shows more at the bottom */
  /* more: on phones, how much room the machines gain when the browser bars hide. Both views are worked out, bars() goes from one to the other */
  function layout(w,h,boxes,safe=h,line=null,more=0){
    W=w;H=h;phone=W<1024;lens=2*Math.atan(Math.tan(16*Math.PI/180)*H/safe)*180/Math.PI;
    const see=extra=>VIEW.map((v,T)=>{
      const b0=boxes[T]??boxes[0],box=extra?{...b0,h:b0.h+extra}:b0,[above,below]=phone?REACH[T]:[1.95,1.95],px=phone?Math.min(box.h/(above+below),box.w/3.9):box.h/3.9,far=11,wide=phone?Math.max(Math.tan(23*Math.PI/180),safe/(2*far*px))*H/safe:Math.tan(v.fov*Math.PI/360);
      const fov=Math.atan(wide)*360/Math.PI,tan=wide,cam=new THREE.PerspectiveCamera(fov,W/H,.1,110),d=H/(2*tan*px),y=phone?v.h*.7+1.1:v.h;
      cam.position.set(0,y,RING+Math.min(d,11.4));cam.lookAt(0,v.look-(v.h-v.look)*.35*(phone?.4:1),RING-2);cam.updateMatrixWorld();
      const f=new V3(0,v.mid,RING).project(cam),ox=(f.x+1)/2*W-(box.x+box.w/2),oy=(1-f.y)/2*H-(box.y+box.h/2+(phone?(above-below)*px/2:0));cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();
      const sx=a=>new V3(Math.sin(a)*RING,1.5,Math.cos(a)*RING).project(cam).x*.5+.5,find=(x,lo,hi)=>{let b=lo,e=9;for(let a=lo;a<=hi;a+=.004){const q=Math.abs(sx(a)-x);if(q<e){e=q;b=a;}}return b;},low=W/H<1.8;
      const near=Math.atan2(3.25,RING-2.1),nr=Math.hypot(3.25,RING-2.1),last=T===5;
      const a=phone?[0,near,2.3,Math.PI,-2.3,-near]:[0,find(low?.845:.868,1,low?2.1:1.65),find(last?.785:.765,1.65,2.5),find(last?.705:.675,2.1,2.8),find(last?.632:.6,2.4,3.1),find(last?.308:.325,-3.1,-2.2)];
      const mz=phone?RING-3.2:RING-5,spot=(X,Y)=>{const p=new V3(X/W*2-1,1-Y/H*2,.5).unproject(cam).sub(cam.position);return p.multiplyScalar((mz-cam.position.z)/p.z).add(cam.position);};
      return{pos:cam.position.clone(),q:cam.quaternion.clone(),fov,ox,oy,tan,a,r:a.map((_,i)=>phone&&(i===1||i===5)?nr:RING),mid:phone?spot(line?.x??W/2,line?.y??88):spot(W*.6,H*.17),wide:(phone?Math.min(W-56,480):W*.52)*(cam.position.z-mz)*2*tan/H};});
    views=shut=see(0);hid=more?see(more):null;if(hid&&barsAt)bars(barsAt);
    letters(said,true);
  }
  let shut=[],hid=null,barsAt=0;
  /* k: 0 with the browser bars shown, 1 with them hidden. The machine grows into the room in the same quarter of a second in which the words move down */
  function bars(k){barsAt=k;if(!hid)return;views=k<=0?shut:k>=1?hid:shut.map((a,i)=>{const b=hid[i],tan=mix(a.tan,b.tan,k);return{...a,pos:a.pos.clone().lerp(b.pos,k),q:a.q.clone().slerp(b.q,k),tan,fov:Math.atan(tan)*360/Math.PI,ox:mix(a.ox,b.ox,k),oy:mix(a.oy,b.oy,k),mid:a.mid.clone().lerp(b.mid,k),wide:mix(a.wide,b.wide,k)};});
    ringKey='';if(phone)letters(said,true);}

  /* ---- the message: its letters keep their place in the line and glide when the text changes ---- */
  const SAMPLE=split('Meet me at the north gate at nine, bring the key');
  const wrap=list=>{if(!phone)return[list];const out=[];let l=[];for(const w of list.join('').split(' ')){const a=split(w);while(a.length>27)out.push(a.splice(0,27));if(l.length&&l.length+1+a.length>27){out.push(l);l=a;}else l=l.length?[...l,' ',...a]:a;}out.push(l);return out.filter(q=>q.length);};
  const wide=l=>l.reduce((n,c)=>n+abc.width(c),0);
  /* where: on phones the message is text on the page. Its letters give the places, in pixels from the middle of the line, where copies start to fall */
  let spots=null;
  function letters(list,snap,where){
    said=list;if(!views[0])return;if(where)spots=where;
    if(phone&&spots?.at.length){const u=views[0].wide/Math.min(W-56,480);size=sizeTo=spots.size*u*1.39;arcR=views[0].wide*1.05;msg=spots.at.map(q=>({ch:q.ch,n:q.n,tx:q.x*u/size,ty:-q.y*u/size,x:q.x*u/size,y:-q.y*u/size,g:1}));rankAll();return;}
    abc.use(list);const lines=wrap(list),most=Math.max(1,...lines.map(wide)),full=views[0].wide/Math.max(...wrap(SAMPLE).map(wide));
    sizeTo=Math.min(views[0].wide/most,full*1.2);LINE=.98;const next=[];let n=0;                       // n: place in the message, spaces counted
    lines.forEach((l,r)=>{let x=-wide(l)/2;if(r&&list[n]===' ')n++;for(const ch of l){const w=abc.width(ch);if(ch!==' ')next.push({ch,n,tx:x+w/2,ty:-r*LINE});x+=w;n++;}});
    msg=next.map((n,i)=>{const o=msg[i];return snap||!o?{...n,x:n.tx,y:n.ty,g:snap?1:0}:{...n,x:o.x,y:o.y,g:o.ch===n.ch?o.g:.15};});
    if(snap)size=sizeTo;arcR=views[0].wide*1.05;rankAll();
  }
  function rankAll(){
    order=msg.map((l,i)=>[Math.abs(l.tx),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);rank=[];order.forEach((i,n)=>rank[i]=n/Math.max(1,order.length));
  }
  function ease(dt){let busy=false;const k=1-Math.exp(-dt*13);
    /* saving work: no shadow while the ring turns, one new shadow when it stands still */
    const want=plain&&lastX?0:1;if(sun!==want){sun=Math.abs(want-sun)<.02?want:mix(sun,want,k);L.key.shadow.intensity=sun;busy=true;}
    if(Math.abs(size-sizeTo)>sizeTo*1e-4){size=mix(size,sizeTo,k);busy=true;}else size=sizeTo;
    for(const l of msg){if(Math.abs(l.x-l.tx)+Math.abs(l.y-l.ty)+1-l.g>.002){l.x=mix(l.x,l.tx,k);l.y=mix(l.y,l.ty,k);l.g=mix(l.g,1,k);busy=true;}else{l.x=l.tx;l.y=l.ty;l.g=1;}}
    return busy;}

  /* ---- camera ---- */
  const qa=new THREE.Quaternion(),v1=new V3(),v2=new V3(),mid=new V3(),fwd=new V3(),right=new V3();
  const endZ=()=>views[0].pos.z-JOIN,smooth=t=>glide(t,0,1);
  /* cam comes in with the opening's own flight, then goes from view to view */
  function place(cam,s,offX,offY,mx,my){
    const k=glide(s,.62,.88),q=at(s),t=smooth(q.t),a=views[q.j],b=views[Math.min(q.j+1,COUNT-1)],near=(q.j?.4:.55)*lin(s,q.j?holds(q.j):.84,leaves(q.j))*(1-t);
    if(s<=1){cam.position.y+=AXIS+(a.pos.y-AXIS)*k;cam.position.z+=JOIN;}
    else cam.position.lerpVectors(a.pos,b.pos,t).add(v2.set(mx*.22,my*.12,0));
    qa.copy(a.q).slerp(b.q,t);if(s<=1)cam.quaternion.slerp(qa,k);else cam.quaternion.copy(qa);
    cam.position.addScaledVector(cam.getWorldDirection(fwd),near-Math.sin(Math.PI*t)*.8);   // a step back while the ring turns
    cam.fov=mix(mix(lens,a.fov,k),b.fov,t);const o=1-glide(s,.05,.2);
    cam.setViewOffset(W,H,-offX*o+mix(a.ox,b.ox,t)*k,-offY*o+mix(a.oy,b.oy,t)*k,W,H);cam.updateMatrixWorld();
  }

  /* ---- the ring of machines ---- */
  const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h);},GAP=.44;   // stands almost touch as they pass, so the middle is never empty
  /* a heavy ring: slow to start, slow to stop, then one small rock against the stop. x: 0 to 1 */
  const roll=(x,d=0,l=0)=>{x=lin(x,d,1-l);const k=lin(x,0,.9),b=Math.sin(Math.PI*lin(x,.88,1));return k*k*(3-2*k)+.007*b*b*(x<1?1:0);};
  let ringKey='',lastA=0;
  function turn(s){
    const {j,t:x}=at(s),key=j+':'+x;if(key===ringKey)return;ringKey=key;
    const n=Math.min(j+1,COUNT-1),a=views[j],b=views[n],lead=mix(a.a[1],b.a[0],roll(x,0,.09));   // the next machine pushes the last one out of the front
    machines.forEach((q,i)=>{const f=(i-j+6)%6,g=x?(f+5)%6:f,t=!x?0:f===1?roll(x,0,.09):f?roll(x,.025*f,.125-.025*f):roll(x,.52);                                 // the leaving machine is only pushed until it is out of the way, then goes to its place
      let A=a.a[f],B=(x?b:a).a[g];while(B>A)B-=TAU;
      let an=mix(A,B,t);if(!f&&x&&t<1)an=smin(an,lead-mix(Math.min(GAP,a.a[1]-.25),GAP,lin(x,0,.38)),.25);
      const r=mix(a.r[f],(x?b:a).r[g],clamp(t));q.g.position.set(Math.sin(an)*r,0,Math.cos(an)*r);
      const face=(v,m)=>{const an=v.a[m],X=Math.sin(an)*v.r[m],Z=Math.cos(an)*v.r[m];return m?Math.atan2(v.pos.x-X,v.pos.z-Z)+(m%2?.3:-.3):null;};
      let ra=face(a,f)??VIEW[j].turn,rb=face(x?b:a,g)??VIEW[x?n:j].turn;while(rb-ra>Math.PI)rb-=TAU;while(ra-rb>Math.PI)rb+=TAU;
      q.g.rotation.y=mix(ra,rb,t);q.g.updateMatrixWorld(true);
      const k=clamp(f===0?1-t:f===1&&x?t:0);C.dim(i,mix(.7,1,k));if(weld){q.g.visible=!phone||f<2||f===5||x>0&&f===2;q.one.mesh.castShadow=q.one.mesh.receiveShadow=f===0||f===1&&x>0;q.near=f===0?1-t:f===1?t:0;wear(q);}q.rim.rimK.value=mix(.55,1.15,k);q.rim.rimD.value.set(mix(.55,.72,k),.5,mix(-.3,-.42,k)).normalize();});
    lastA=j+roll(x,0,.09);
  }

  /* ---- letters: born from the bytes in the passage, flown with the camera, gathered in the chamber ---- */
  const c1=new V3(),c2=new V3(),pt=new V3(),st=new V3(),mouth=new V3();
  function message(s,cam,jolt){
    flying.begin();const {j,t:x0}=at(s),t=smooth(x0);
    const gone=j===QUIET?1-glide(x0,.3,.75):j===QUIET-1?glide(x0,.15,.6):0;
    if(s<.55||!msg.length||gone===1){flying.end();return;}
    const n=msg.length,v=views[0],dip=Math.sin(Math.PI*t)**2;mid.copy(views[j].mid).lerp(views[Math.min(j+1,COUNT-1)].mid,t);
    mid.y-=dip*v.wide*.045;                                    // comes down between the two machines while they pass
    const S1=views[j].wide/v.wide,S2=views[Math.min(j+1,COUNT-1)].wide/v.wide,big=size*mix(S1,S2,t)*(1+.08*dip),R=arcR*mix(S1,S2,t);
    cam.getWorldDirection(fwd);right.set(1,0,0).applyQuaternion(cam.quaternion);
    /* in the passage: a line ahead of the camera that waits at the shutter until it opens */
    const z=smin(JOIN-5.4,cam.position.z-7,2.4),d1=cam.position.z-z,span=Math.min(3.5,2*.287*7*W/H*.8),s1=span/v.wide*size,lines=Math.min(...msg.map(l=>l.ty)),wideHalf=Math.max(1,...msg.map(l=>Math.abs(l.x)));
    /* what the machine in front takes from the line: {x: 0 to 1, spread, fly: seconds as shares of x, hot, one, at(i): mouth} */
    const act=acts[j],F=x0<.12&&s>S_IN?act?.fall?.():null;if(phone&&(!F||F.x<=0||F.x>=1)){flying.end();return;}const hot=F?.one?F.hot:-1,lit=F?.lit??0;
    for(let i=0;i<n;i++){
      const l=msg[i],u=i/n,e=glide(s,.555+u*.05,.655+u*.05),side=(l.x/wideHalf)**2,f=glide(s,.672+side*.006,.81+side*.006),a=l.x*big/R,lane=((i*3)%8+.5)/8*TAU;
      /* seam -> line */
      st.set(Math.cos(lane)*2.55,AXIS+Math.sin(lane)*2.55,Math.min(JOIN-1.6,z+1.5+(i%5)*.5));
      pt.set(cam.position.x,0,z);pt.y=mix(AXIS,cam.position.y+fwd.y/Math.max(.2,-fwd.z)*d1,glide(s,.66,.8))-(lines/2)*s1;pt.x+=l.x*s1;pt.y+=l.y*s1;
      st.lerp(pt,e);
      /* line -> arc */
      pt.set(mid.x+Math.sin(a)*R,mid.y+l.y*big,mid.z+(1-Math.cos(a))*R);
      const y=Math.sin(Math.PI*f)*1.1,w=mix(s1,big,f);st.lerp(pt,f);st.y+=y+(jolt?Math.sin(jolt*26-Math.abs(a)*16)*Math.exp(-jolt*7-Math.abs(a)*2)*.07*clamp(jolt*20):0);
      if(!phone)flying.put(l.ch,st.x,st.y,st.z,-a*f,w,w,glide(s,.55+u*.05,.59+u*.05)*l.g*mix(.85,1,f)*(i===hot?1+lit:1-lit*.35)*(1-gone)*shine(act,l.n,x0));(l.at??=new V3()).copy(st);
      /* a copy falls into the machine */
      if(!F||F.x<=0||F.x>=1||f<.9)continue;const near=Math.abs(i-hot);if(F.one&&near>=F.near||F.only&&!F.only(i))continue;
      const k0=F.delay?F.delay(i):(F.one?near/F.near:rank[i])*F.spread;if(k0<0)continue;const h=lin(F.x,.02+k0,.02+k0+F.fly);
      if(h>0&&h<1){
        /* one after another down a single line: they speed up all the way, so the distance between them grows instead of shrinking */
        const q=h*h;F.mouth(i,mouth);pt.set(mid.x+Math.sin(a)*R,mid.y+l.y*big,mid.z+(1-Math.cos(a))*R);
        c1.copy(pt).lerp(mouth,.3);c1.y=pt.y-(pt.y-mouth.y)*.12;c2.copy(mouth);if(F.enter){c2.x+=F.enter[0];c2.y+=F.enter[1];c2.z+=F.enter[2];}else c2.y+=(pt.y-mouth.y)*.62;
        const o=1-q,b0=o*o*o,b1=3*o*o*q,b2=3*o*q*q,b3=q*q*q,w=mix(big*(phone?.55:.7),F.size*(phone?.75:1),glide(q,0,.6));
        flying.put(l.ch,pt.x*b0+c1.x*b1+c2.x*b2+mouth.x*b3,pt.y*b0+c1.y*b1+c2.y*b2+mouth.y*b3,pt.z*b0+c1.z*b1+c2.z*b2+mouth.z*b3,-a*o,w,w,glide(h,.05,.28)*(1-glide(h,.95,1))*.9*(1-glide(x0,0,.1)),0,(l.x>0?-1:1)*.5*Math.sin(q*3.1));}
    }
    flying.end();
  }
  const S_IN=.8,shine=(act,n,x)=>{const k=act?.glow?.(n);return k===undefined?1:mix(mix(.62,1.75,k),1,glide(x,0,.3));};
  /* the letter in the air nearest to a point on the screen */
  function near(X,Y,screen,most){let best=null,d=most;for(const l of msg)if(l.at){const q=screen(v1.copy(l.at)),e=Math.hypot(q.x-X,(q.y-Y)*.8);if(e<d){d=e;best=l.n;}}return best;}

  /* ---- everything together ---- */
  /* scratches and brushing only on the machine in front. They come and go with it */
  let fineK=1;const wear=q=>{q.one.uniforms.fine.value=fineK*glide(q.near??0,0,.4);};
  let turnOf=0;const idle=[];
  /* every kind of drawing is used once before the page opens, letters too: the first one in the middle of a scroll cost a long pause */
  const warm=()=>{for(const q of [flying,...inks.flat()]){q.begin();q.put('A',0,-60,0,0,.01,.01,.01);q.end();}idle.length=0;for(const q of machines){q.g.visible=true;q.one.mesh.castShadow=true;}ringKey='';L.key.shadow.needsUpdate=true;};
  let shadow='',lastX=0,lastJ=0;const from=new V3(),to=new V3(0,1.7,RING);
  /* sinceHit: seconds since something struck, 0 when nothing did. The letters in the air feel it */
  function update(s,cam,mirrorK,sinceHit){
    turn(s);const {j,t:x}=at(s),n=Math.min(j+1,COUNT-1),t=smooth(x),p=phone?.6:1;lastJ=j;const A=VIEW[j],B=VIEW[n];
    /* a machine's writing shines only while it is the one at work */
    const away=j===QUIET?1-glide(x,.3,.75):j===QUIET-1?glide(x,.15,.6):0;                 // at Passwords no machine in the room shows the message
    /* phones: a machine that stands aside does not move. Its writing is looked after every sixth picture */
    if(weld)turnOf=(turnOf+1)%6;
    acts.forEach((q,i)=>{const f=i===j?1-t:i===n&&x?glide(t,.35,.9):0;if(weld&&!f&&idle[i]&&i!==turnOf)return;idle[i]=!f;q.draw(f);if(weld)machines[i].one.sync();if(i!==QUIET&&away)for(const p of inks[i])p.k*=1-away;});
    message(s,cam,sinceHit);
    const mixK=i=>mix(A.key[i],B.key[i],t),g0=machines[j].g.position,g1=machines[n].g.position;
    /* the light goes with the machine that leaves, then waits for the next. It widens while two share it */
    const w=glide(t,.18,.55),both=Math.sin(Math.PI*t)**2;to.set(mix(g0.x,g1.x,w),1.7,mix(g0.z,g1.z,w));from.set(mixK(0),mixK(1)+both*1.5,RING+mixK(2));from.x+=to.x*.6;
    C.shine(from,to,mixK(3)*p*mix(.45,1,glide(s,.64,.86)),.27+.08*both);C.beam.material.uniforms.k.value=.075*glide(s,.7,.9);
    L.wash.position.set(-2,5,2);L.wash.target.position.set(7,5.5,-20);L.wash.intensity=125*mix(.5,1,glide(s,.62,.86));L.up.position.set(0,8,-6);L.up.intensity=22;
    const quiet=j===QUIET?1-t:j===QUIET-1?t:0;
    L.dataA.position.copy(mid);L.dataA.position.y-=.3;L.dataA.position.z+=.6;L.dataA.intensity=11*glide(s,.76,.88)*(1-quiet);
    const la=acts[j]?.lamp?.()??.3,lb=acts[n]?.lamp?.()??.3;
    L.dataB.position.set(mix(j%2?-.4:.25,n%2?-.4:.25,t),mix(A.b,B.b,t),RING+1.25);L.dataB.intensity=mix(la,lb,t);
    mirror.on.value=mirrorK*glide(s,.8,.9);
    lastX=x;const sk=plain?(x?shadow:ringKey):ringKey+'|'+acts.map(q=>q.pose?.()??'').join();if(sk!==shadow){shadow=sk;L.key.shadow.needsUpdate=true;}
  }
  return {warm,bars,set fine(v){if(weld){fineK=v;machines.forEach(wear);C.shell.uniforms.fine.value=v;}},set plain(v){if(plain!==v){plain=v;shadow='';}},get lens(){return lens;},glow:(i,n)=>{const a=acts[lastJ],F=a?.fall?.();return F?.one&&F.x>0&&F.x<1&&F.hot===i||a?.glow?.(n)>.5;},C,scene,air,acts,views,near,layout,letters,ease,place,update,endZ,abc,mono,get ringTurn(){return lastA;},get phone(){return phone;},get view(){return views;},reset(){ringKey='';shadow='';}};
}
export {AXIS,JOIN};
