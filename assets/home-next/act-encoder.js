/* Encoder in motion: a teleprinter. The message chatters through in groups of three bytes; every group is cut again into four sixes.
   Afterwards one group stays in the machine, and the letter the visitor points at is lit from its block down to the drawers it ends in. */
import {clamp,mix,lin,glide} from './parts.js';
const STEP=.17,SOLID='\u2588';
export function encoderAct({THREE,body,g,abc,mono,ink,view,narrow}){
  const E=body.userData,eIn=ink(abc,3),eOut=ink(mono,260),eBand=ink(mono,44);body.add(eIn.mesh,eOut.mesh);g.add(eBand.mesh);
  let job=null,first=true,k=0,sel=0,t=9,run=null,quiet=0,emit=()=>{},ticked=0;const dip=[0,0,0],push=[0,0,0,0],glow=[];
  const groups=()=>Math.ceil(job.bytes.length/3);
  const start=()=>{run={n:groups(),t:0};t=0;k=0;ticked=-1;first=false;};
  return {
    get waiting(){return first;},get job(){return job;},set emit(f){emit=f;},get running(){return !!run;},
    /* j: {letters, bytes, out, at:[first byte of each letter]} */
    set(j,s){job=j;sel=s;mono.use([...j.out]);abc.use(j.letters);if(!first){run=null;this.choose(s,true);}},
    enter(){if(first&&job)start();},
    /* one letter: its group comes into the machine, key by key */
    choose(i,force){sel=i;if(first||!job)return;const q=job.at[i]/3|0;run=null;if(q!==k||force){k=q;t=0;ticked=0;}else{t=Math.max(t,.3);quiet=1;emit('key1');}},
    step(dt){
      if(first||!job)return false;let b=false;
      if(run){run.t+=dt;b=true;const q=Math.floor((run.t-.45)/STEP);if(q>=run.n){run=null;k=job.at[sel]/3|0;t=.0;ticked=0;}else if(q>=0&&q!==ticked){ticked=q;k=q;emit('type');for(let i=0;i<3;i++)dip[i]=1;for(let i=0;i<4;i++)push[i]=1;}
        t=run&&q>=0?((run.t-.45)/STEP-q)*.5+.12:run?-1:t;}
      else if(t<1.1){const was=t;t+=dt;b=true;for(let i=0;i<3;i++)if(was<i*.075&&t>=i*.075||!i&&!was){dip[i]=1;emit('key1');}for(let i=0;i<4;i++){const h=.5+i*.06;if(was<h&&t>=h){push[i]=1;emit('type');}}}
      const f=Math.exp(-dt*(run?22:11));for(const l of[dip,push])for(let i=0;i<l.length;i++)if(l[i]>0){l[i]=l[i]<.004?0:l[i]*f;b=true;}
      if(quiet>0){quiet=Math.max(0,quiet-dt*2);b=true;}
      /* the chosen letter shines in the air */
      job.letters.forEach((c,i)=>{const w=run?(job.at[i]/3|0)===k&&run.t>.45?1:0:i===sel?1:0,o=glow[i]??0,n=mix(o,w,1-Math.exp(-dt*14));if(Math.abs(n-w)>.004)b=true;glow[i]=Math.abs(n-w)>.004?n:w;});return b;},
    glow:i=>first?0:glow[i]??0,
    blocks:()=>E.ins.map((x,i)=>({v:body.localToWorld(new THREE.Vector3(x,2.42,.4)),i:job?job.at.findIndex((a,n)=>{const q=k*3+i;return a<=q&&(job.at[n+1]??job.bytes.length)>q;}):-1})),
    draw(f){
      E.keys.forEach((q,i)=>q.position.y=-.055*dip[i]);E.drawers.forEach((q,i)=>q.position.z=.075*Math.sin(Math.PI*Math.min(1,push[i]))*.9);
      eIn.k=eOut.k=eBand.k=mix(.07,1,f);eIn.begin();eOut.begin();eBand.begin();
      if(job&&!first){
        const B=job.bytes,a0=job.at[sel],a1=job.at[sel+1]??B.length,mine=b=>!run&&b>=a0&&b<a1,hot=q=>1-glide(t,q,q+.45);
        if(!run||run.t>.45)for(let i=0;i<3;i++){const b=k*3+i;if(b>=B.length)break;
          const n=job.at.indexOf(b),ch=n<0?'':job.letters[n],on=lin(t,i*.075,i*.075+.05),me=mine(b),w=run?1:me?1:.3;
          if(ch&&ch!==' ')eIn.put(ch,E.ins[i],2.42-.055*dip[i],.412,0,.62,.62,on*(w*.85+hot(i*.075)*.8+(me?quiet*.6:0)));
          for(let q=0;q<8;q++){const j=i*8+q,bit=B[b]>>(7-q)&1,u=E.up(j),d=E.down(j),s0=.1+j*.009,o1=lin(t,s0,s0+.04),o2=lin(t,s0+.24,s0+.28),v=bit?(run?.8:me?1:.15):me?.34:.06,h=bit?.16:.045;
            eOut.put(SOLID,u,1.72,.112,0,.036,h,o1*(v+hot(s0)*.9*bit));eOut.put(SOLID,d,1,.112,0,.036,h,o2*(v+hot(s0+.24)*.9*bit));
            /* the bit runs down its own rail */
            const r=(t-s0)/.26;if(bit&&r>0&&r<1)eOut.put(SOLID,mix(u,d,glide(r,.1,.9)),mix(1.6,1.12,r),.12,0,.03,.12,2);else if(bit&&r>=1&&(me||run))for(const z of[.18,.5,.82])eOut.put(SOLID,mix(u,d,glide(z,.1,.9)),mix(1.6,1.12,z),.118,0,.018,.09,run?.5:.6);}}
        const c=job.out.slice(k*4,k*4+4);if(!run||run.t>.45)[...c].forEach((ch,i)=>{const s0=.5+i*.06,lo=k*24+i*6,me=!run&&lo<a1*8&&lo+6>a0*8;eOut.put(ch,E.outs[i],.52,.722+E.drawers[i].position.z,0,.46,.46,lin(t,s0-(run?.4:0),s0-(run?.36:0))*(me||run?.95:.26)+(t<s0?0:hot(s0)*.8));});
        /* the whole result is written round the stand as it comes out */
        const s=narrow()?[]:[...job.out.slice(0,40)],done=run?Math.max(0,(run.t-.45)/STEP)*4:99;s.forEach((ch,i)=>{if(i>=done)return;const a=(i-(s.length-1)/2)*.118/1.722-view.turn,m=!run&&i>=k*4&&i<k*4+4,h=run?1-clamp((done-i)/10):0;eBand.put(ch,Math.sin(a)*1.722,.23,Math.cos(a)*1.722,a,.2,.2,m?.95:.42+h*1.5);});
      }
      eIn.end();eOut.end();eBand.end();},
    pose:()=>dip.map(x=>x.toFixed(2)).join()+push.map(x=>x.toFixed(2)).join(),
    lamp:()=>.35+(run?.5:0)+Math.max(...push)*.35,
    /* every letter goes to its own block at the moment its group is printed */
    fall(){if(!run||!job)return null;const T=.45+run.n*STEP,solid=[];job.letters.forEach((c,i)=>{if(c!==' ')solid.push(job.at[i]);});
      return{x:clamp(run.t/T),fly:.4/T,size:.3,enter:[0,.5,.9],delay:i=>solid[i]===undefined?-1:Math.max(0,((solid[i]/3|0)*STEP+.05)/T-.02),mouth:(i,v)=>body.localToWorld(v.set(E.ins[(solid[i]??0)%3],2.62,.4))};}
  };
}
