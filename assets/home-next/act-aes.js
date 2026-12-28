/* AES Vault in motion. The message goes in under the raised shackle, the shackle drops and two bolts catch it.
   The key turns only as far as the real decryption lets it. */
import {clamp,mix,lin,glide} from './parts.js';
import {Player,drop} from './clip.js';
const UP=.46,TURN=Math.PI/2,JAM=.36;
export function aesAct({THREE,body,g,abc,mono,ink,view,narrow}){
  const U=body.userData,out=ink(mono,150),band=ink(mono,44);body.add(out.mesh);g.add(band.mesh);
  const P=new Player({u:1,sw:0,k:0,j:0});let job=null,old=null,first=true,typed=-9,now=0,clip=null,flip=null,open=0,flare=0,read=9,dark=0;
  const say={};let emit=()=>{};
  /* the lock closes: shackle falls, first bolt, second bolt */
  function load(){
    const T=first?1.75:.62,lift=first?0:.24,C=T+.12,D=.17;clip={T,quick:!first};first=false;open=0;
    P.play({len:C+D+.75,hold:C-.02,marks:[[C+D,()=>emit('latch')],[C+D+.09,()=>say.locked?.()]],
      move:(t,f)=>{const up=lift?mix(f.u,1,glide(t,0,lift)):f.u,fall=drop(lin(t,C,C+D)),a=t-C-D;
        return{u:t<C?up:mix(up,0,fall)+(a>0?.05*Math.exp(-a*13)*Math.abs(Math.sin(a*24)):0),sw:f.sw*(1-glide(t,0,Math.max(lift,.2))),k:f.k*(1-glide(t,0,.3)),j:a>0?Math.exp(-a*9)*Math.sin(a*70):0};}});
  }
  return {
    get job(){return job;},get busy(){return P.busy;},set emit(f){emit=f;},on(name,f){say[name]=f;},
    /* j: {text, letters, hex, at, one} */
    set(j,clock){old=job;job=j;typed=clock;flip=null;mono.use([...j.letters]);if(!old&&first)return;                 // waits for the visitor to arrive
      if(P.clip?.name==='load'&&P.t<P.clip.hold+.02&&clip){clip.quick=true;return;}load();P.clip.name='load';},
    enter(){if(first&&job){old=null;load();P.clip.name='load';}},
    get waiting(){return first;},
    tamper(i,hex){const b=job;job={...b,hex};flip={i,t:0};flare=1;emit('scratch');
      P.play({len:.45,move:(t,f)=>({u:mix(f.u,0,drop(lin(t,0,.16))),sw:mix(f.sw,0,glide(t,0,.1)),k:mix(f.k,0,glide(t,0,.3)),j:.35*Math.exp(-t*12)*Math.sin(t*80)})});open=0;},
    undo(hex){job={...job,hex};flip={...flip,back:true,t:0};flare=1;emit('scratch');},
    /* ok: what the real decryption said */
    turn(ok,done){
      emit('key');read=0;                                      // every byte is read before the lock decides
      if(ok)P.play({len:1.75,marks:[[.42,()=>{emit('spring');open=1e-6;}],[.5,done]],move:(t,f)=>{const a=lin(t,.42,1.1);return{k:mix(f.k,TURN,glide(t,0,.42)),u:mix(f.u,1,a<=0?0:1-Math.exp(-5.5*a)*Math.cos(a*10)*(1-a)),sw:mix(f.sw,1.02,glide(t,.68,1.7)),j:t>.42?.5*Math.exp(-(t-.42)*10)*Math.sin((t-.42)*60):0};}});
      else P.play({len:1.7,marks:[[.42,()=>{emit('refuse');dark=1;}],[.84,()=>{emit('refuse');flare=1;}],[.95,done]],move:(t,f)=>{const hit=a=>a>0?Math.exp(-a*15)*Math.sin(a*60):0,a=t-.42,b=t-.84;
        return{k:mix(f.k,0,glide(t,0,.05))+JAM*(glide(t,0,.42)-glide(t,.5,.66)*.6+glide(t,.68,.84)*.6-glide(t,1.1,1.6))+hit(a)*.06+hit(b)*.09,u:(t<.42?.1*glide(t,.2,.42):0)+(a>0?.1*(1-drop(lin(a,0,.07)))+.3*Math.exp(-a*8)*Math.abs(Math.sin(a*13)):0)+(b>0?.55*Math.exp(-b*7)*Math.abs(Math.sin(b*12)):0)+f.u*(1-glide(t,0,.1)),sw:f.sw*(1-glide(t,0,.1)),j:hit(a)*2.5+hit(b)*4};}});
    },
    step(dt,clock){now=clock;let b=P.step(dt,clock-typed<.24);if(flip&&flip.t<1.2){flip.t+=dt;b=true;}if(open>0&&open<1){open=Math.min(1,open+dt/.8);b=true;}if(read<1.2){read+=dt;b=true;}if(dark>0){dark=Math.max(0,dark-dt*.9);b=true;}if(flare>0){flare=Math.max(0,flare-dt*1.4);b=true;}return b;},
    draw(f){
      const {u,sw,k,j}=P.v,S=U.shackle;S.position.y=u*UP;S.rotation.y=-sw;U.plug.rotation.z=-k;body.position.x=j*.014;body.rotation.z=j*.004;
      out.k=band.k=mix(.1,1,f);out.begin();band.begin();
      if(job&&!first){
        const load=P.clip?.name==='load'?P.t:9,T=clip?.T??1,at=n=>T*(.3+.66*n/24),[wy,wz]=U.window,hex=job.hex;
        const cell=(ch,i,gain)=>{const r=i/16|0,c=(i%16)/4|0,x=(c-1.5)*.348+(i%4-1.5)*.076;out.put(ch,x,wy+(1-r)*.155,wz,0,.16,.16,gain);};
        for(let i=0;i<48;i++){const n=i>>1,on=lin(load,at(n),at(n)+.05),hot=1-glide(load,at(n)+.04,at(n)+.55),q=lin(open,i/48*.6,i/48*.6+.25),sweep=read<1.2?1.5*Math.exp(-((((read/.42)*24-n)/2.2)**2)):0,mark=flip&&n===flip.i?(flip.back?1-glide(flip.t,.2,1):1.1+1.5*(1-glide(flip.t,0,.9))+flare*.8):0;
          if(old&&on<1&&old.hex[i])cell(old.hex[i],i,.25*(1-on));
          if(hex[i]&&on>0&&q<1)cell(hex[i],i,on*(mix(.42,2.2,hot)*(1-.8*glide(dark,.1,.6))+sweep+mark)*(1-q));
          if(q>0&&job.letters[i])cell(job.letters[i],i,q*mix(2.2,.95,glide(open,.4,1)));}
        /* the same bytes run round the stand */
        const s=narrow()?'':hex.slice(0,40);[...s].forEach((ch,i)=>{const n=i>>1,a=(i-(s.length-1)/2)*.118/1.722-view.turn,on=lin(load,at(n)+T*.1,at(n)+T*.1+.05);band.put(ch,Math.sin(a)*1.722,.23,Math.cos(a)*1.722,a,.2,.2,on*(mix(.5,2,1-glide(load,at(n)+T*.1,at(n)+T*.1+.6))+(flip&&n===flip.i&&!flip.back?1.2+flare:0))*(1-.7*glide(open,0,.6)));});
      }
      out.end();band.end();},
    pose:()=>P.v.u.toFixed(3)+P.v.sw.toFixed(2)+P.v.k.toFixed(2),
    lamp:()=>.35+1.3*(P.clip?.name==='load'?glide(P.t,.3*clip.T,.6*clip.T)*(1-glide(P.t,clip.T,clip.T+.5)):0)+flare*.7+(open>0&&open<1?Math.sin(open*Math.PI):0)*1.2,
    fall(){if(P.clip?.name!=='load'||!job)return null;const one=clip.quick&&job.one,hot=one?job.letters.slice(0,job.at).filter(q=>q!==' ').length:-1;
      return{x:clamp(P.t/clip.T),one,near:4,hot,lit:one?1-glide(P.t,clip.T,clip.T+.6):0,spread:clip.quick?.3:.56,fly:clip.quick?.42:.34,size:.3,enter:[-.1,.55,1.5],mouth:(i,v)=>body.localToWorld(v.set(0,1.98,.05))};}
  };
}
