/* RSA Keys in motion. Slow and even, where the press is violent: a key slides along its rail and lifts the pins one after another.
   The pins follow the blade that is really under them. If their joints meet in one line the drawer opens; if not, it holds. */
import {clamp,mix,lin,glide} from './parts.js';
import {Player} from './clip.js';
import {PROFILE,WRONG,pinX} from './machines.js';
const OUT=.86,PULL=.2,FLOOR=-.03,SLIDE=1.15;
/* the height of a blade at distance u from its tip, as cut */
const edge=(cuts,right)=>{const p=[[.012,FLOOR]];for(let i=0;i<3;i++){const j=right?3+i:2-i,x=Math.abs(pinX(j)),v=cuts[j];p.push([x-.08,v+.07],[x-.015,v],[x+.015,v],[x+.08,v+.07]);}p.push([.7,.17],[1.12,.17]);
  const at=u=>{if(u<=p[0][0])return FLOOR;for(let i=1;i<p.length;i++)if(u<=p[i][0])return mix(p[i-1][1],p[i][1],(u-p[i-1][0])/(p[i][0]-p[i-1][0]));return .17;};
  return(x,o)=>{const u=x-o;let s=0;for(let q=-3;q<=3;q++)s+=at(u+q*.02);return mix(s/7,at(u),glide(o,.05,0)||0);};};   // a pin is round, so it rides over the points
const A=edge(PROFILE,false),B=edge(PROFILE,true),W=edge(WRONG,true);
export function rsaAct({THREE,body,g,mono,ink,view,narrow}){
  const U=body.userData,out=ink(mono,40),band=ink(mono,44);body.add(out.mesh);g.add(band.mesh);
  const P=new Player({a:OUT,b:OUT,w:OUT,s:0,d:PULL,j:0}),lift=[0,0,0,0,0,0];
  let job=null,first=true,clip=null,typed=-9,emit=()=>{},seat=[],open=0,flare=0,strain=0;const say={};
  const move=o=>1-(1-o)*(1-o);
  function load(){
    const T=first?1.5:.7,quick=!first;first=false;open=0;const S0=T+.12,S1=S0+(quick?.8:SLIDE);clip={T,S0,S1,quick};
    P.play({name:'load',len:S1+.35,hold:T,marks:[[T+.02,()=>{emit('drawer');emit('slide');}],[S1+.12,()=>say.locked?.()]],
      move:(t,f)=>({a:mix(mix(f.a,OUT,glide(t,0,Math.min(.5,T))),0,glide(t,S0,S1)),b:mix(f.b,OUT,glide(t,0,.55)),w:mix(f.w,OUT,glide(t,0,.55)),s:f.s*(1-glide(t,.4,1.05)),d:mix(mix(f.d,PULL,glide(t,0,.3)),0,glide(t,T-.1,T+.1)),j:0})});}
  return {
    get waiting(){return first;},get job(){return job;},set emit(f){emit=f;},on(n,f){say[n]=f;},get aligned(){return U.pins.every((p,i)=>Math.abs(lift[i]-PROFILE[i])<.004);},
    set(j,clock){job=j;typed=clock;mono.use([...j.letters]);if(first)return;if(P.clip?.name==='load'&&P.t<P.clip.hold+.02)return;load();},
    enter(){if(first&&job)load();},
    /* right: which key; ok: what the real decryption said */
    turn(right,ok,done){
      const me=right?'b':'w',other=right?'w':'b',swap=Math.abs(P.v.s-(right?0:1))>.01,S0=swap?1:.02,S1=S0+SLIDE,E=S1+.16;clip={T:0,S0,S1};
      const base={a:0,j:0},slide=[S0,()=>emit('slide')],turn=swap?[[.9,()=>emit('latch')]]:[];
      if(ok)P.play({len:E+1,marks:[...turn,slide,[E,()=>{emit('drawer');open=1e-6;}],[E+.1,done]],move:(t,f)=>({...base,[other]:mix(f[other],OUT,glide(t,0,.45)),s:mix(f.s,right?0:1,glide(t,.3,S0)),[me]:mix(f[me],0,glide(t,S0,S1)),d:mix(f.d,0,glide(t,0,.2))+PULL*(1-Math.exp(-Math.max(0,t-E)*9)*Math.cos(Math.max(0,t-E)*12))})});
      else{const hit=a=>a>0?Math.exp(-a*13)*Math.sin(a*52):0,B0=E+.95;
        P.play({len:B0+.9,marks:[...turn,slide,[E+.05,()=>{emit('held');strain=1;}],[E+.45,()=>{emit('held');strain=1;}],[E+.55,done],[B0,()=>emit('slide')]],move:(t,f)=>{const tug=(q,k)=>k*(glide(t,q,q+.05)-glide(t,q+.07,q+.17));
          return{...base,[other]:mix(f[other],OUT,glide(t,0,.45)),s:mix(f.s,right?0:1,glide(t,.3,S0)),[me]:mix(mix(f[me],0,glide(t,S0,S1)),OUT,glide(t,B0,B0+.9)),d:mix(f.d,0,glide(t,0,.2))+tug(E,.028)+tug(E+.4,.034),j:hit(t-E-.05)+hit(t-E-.45)*1.4};}});}
    },
    step(dt,clock){let b=P.step(dt,clock-typed<.24);if(open>0&&open<1){open=Math.min(1,open+dt/1.1);b=true;}if(flare>0){flare=Math.max(0,flare-dt*2);b=true;}if(strain>0){strain=Math.max(0,strain-dt*1.6);b=true;}
      const v=P.v;for(let i=0;i<6;i++){const x=Math.abs(pinX(i)),h=i<3?A(x,v.a):Math.max(B(x,v.b),W(x,v.w)),was=lift[i];lift[i]=h;
        /* a click when a pin drops into its notch */
        const o=i<3?v.a:Math.min(v.b,v.w),near=o<OUT-.02&&P.busy&&h>FLOOR+.01;if(near&&h>was+.0005)seat[i]=1;else if(near&&seat[i]===1&&h<was-.0005){seat[i]=0;emit('pin');flare=1;}}
      return b;},
    draw(f){
      const v=P.v;U.a.position.x=-v.a;U.b.position.x=v.b;U.w.position.x=v.w;U.turret.rotation.x=-v.s*Math.PI;U.tray.position.z=v.d;body.position.x=v.j*.01;body.rotation.z=v.j*.003;
      for(let i=0;i<6;i++){const h=lift[i],top=U.Y+h+(U.JOINT-PROFILE[i])+.204;U.pins[i].position.y=U.Y+h;U.springs[i].scale.y=(U.TOP-top)/(U.TOP-U.Y-U.JOINT-.204);}
      out.k=band.k=mix(.1,1,f);out.begin();band.begin();
      if(job&&!first){
        const t=P.clip?.name==='load'?P.t:99,c=clip,L=job.letters,z=.412+v.d,on=n=>c.quick?0:c.T*(.42+.55*n),N=28;
        for(let i=0;i<N;i++){const r=i/14|0,x=((i%14)-6.5)*.08,y=r?.817:.943;
          /* the public key sweeps in from the left and turns the letters into code under it */
          const code=t>90?1:lin(t,mix(c.S0,c.S1,.25+.6*(i%14)/14),mix(c.S0,c.S1,.25+.6*(i%14)/14)+.05),hot=t>90?0:1-glide(t,mix(c.S0,c.S1,.25+.6*(i%14)/14),mix(c.S0,c.S1,.25+.6*(i%14)/14)+.5),q=open>0?lin(open,i/N*.6,i/N*.6+.2):0;
          const plain=L[i],show=t>90?0:lin(t,on(i/N),on(i/N)+.08)*(1-code);
          if(plain&&show>0)out.put(plain,x,y,z,0,.15,.15,show*1.1);
          if(job.code[i]&&code*(1-q)>0)out.put(job.code[i],x,y,z,0,.15,.15,code*(1-q)*(mix(.5,2,hot*(t<90?1:0))*(1-.6*glide(strain,0,.5))));
          if(plain&&q>0)out.put(plain,x,y,z,0,.15,.15,q*mix(2.2,1,glide(open,.4,1)));}
        const s=narrow()?'':job.code.slice(0,38);[...s].forEach((ch,i)=>{const a=(i-(s.length-1)/2)*.118/1.722-view.turn,o=t>90?1:lin(t,mix(c.S0,c.S1,.2+.7*i/s.length),mix(c.S0,c.S1,.2+.7*i/s.length)+.06),h=t>90?0:1-glide(t,mix(c.S0,c.S1,.2+.7*i/s.length),mix(c.S0,c.S1,.2+.7*i/s.length)+.6);band.put(ch,Math.sin(a)*1.722,.23,Math.cos(a)*1.722,a,.2,.2,o*mix(.5,2,h*(t<90?1:0))*(1-.7*glide(open,0,.6)));});
      }
      out.end();band.end();},
    pose:()=>[P.v.a,P.v.b,P.v.w,P.v.s,P.v.d].map(x=>x.toFixed(3)).join(),
    lamp:()=>.3+flare*.35+(open>0&&open<1?Math.sin(open*Math.PI)*1.2:0),
    fall(){if(P.clip?.name!=='load'||clip.quick||!job)return null;return{x:clamp(P.t/clip.T),lit:0,spread:.5,fly:.4,size:.28,enter:[.2,.7,1.5],mouth:(i,v)=>body.localToWorld(v.set(((i%14)-6.5)*.05,1.02,.4+P.v.d))};}
  };
}
