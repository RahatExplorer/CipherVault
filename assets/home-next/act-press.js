/* Hashing in motion: letters fall in, the ram crushes them, the fingerprint is pressed into the ring. The clock is in press.js. */
import {clamp,mix,lin,glide} from './parts.js';
import {ramAt,needleAt,Press} from './press.js';
const TAU=Math.PI*2;
export function pressAct({THREE,body:g,abc,mono,ink,view}){
  const P=g.userData,T=view.turn,crushed=ink(abc,40,true),ring=ink(mono,64,true),run=new Press(()=>{});g.add(crushed.mesh,ring.mesh);
  /* one row of letters big enough to read, centred on what changed: which letters fit round the die, and where */
  const die=job=>{
    const R=.7,cell=.35,out=[],n=job.letters.length;if(!n)return out;const c=clamp(job.at??Math.min(3,n-1),0,n-1);
    const w=i=>abc.width(job.letters[i])*cell/R;out.push([c,0]);let wl=w(c)/2,wr=wl;const lim=Math.PI-.14;
    for(let i=c+1;i<n&&wr+w(i)<lim;i++){out.push([i,wr+w(i)/2]);wr+=w(i);}for(let i=c-1;i>=0&&wl+w(i)<lim;i--){out.push([i,-wl-w(i)/2]);wl+=w(i);}
    /* keep the row in the middle of the window when the changed letter is the first or last one */
    const seen=1.15,sh=clamp(0,wr<seen?seen*.9-wr:-9,wl<seen?wl-seen*.9:9);return out.map(([i,x])=>[i,x+(wr+wl>2*seen?sh:(wl-wr)/2)]);};
  let dieOf=null,dieOld=null,dieA=[],dieB=[],flash=0;
  function draw(f){
    const c=run.c,ram=ramAt(c)+run.extra,R=.7;P.ram.position.y=ram;P.needle.rotation.z=2.2-(needleAt(c)+(c>2?Math.sin((c-2)*34)*Math.exp(-(c-2)*7)*.09:0))*4.2;
    const ring0=c>=2?(c-2)*1.1:-1,shake=ring0>=0&&ring0<.5?Math.sin(ring0*75)*Math.exp(-ring0*11):0;g.position.x=shake*.016;g.rotation.z=shake*.0035;   // the frame rings when the ram lands
    crushed.k=ring.k=mix(.12,1,f);
    crushed.begin();if(run.cur!==dieOf){dieOf=run.cur;dieA=run.cur?die(run.cur):[];}if(run.old!==dieOld){dieOld=run.old;dieB=run.old?die(run.old):[];}
    const x=clamp(c),hit=clamp(c-1),after=clamp(c-2);
    const y0=1.045,sq=Math.min(c<2?1.3:mix(.4,.86,glide(after,.14,.6)),(P.gap[1]+ram-y0)/.31),fat=mix(1.2,1,clamp((sq-.4)/.5));   // the letters stand tall until the ram touches them
    const row=(job,list,k,spread)=>list.forEach(([i,a],j)=>{const e=spread?glide(x,.5+j/list.length*.2,.74+j/list.length*.2):1,r=mix(.12,R,e),an=a-T,h=.35*mix(.5,1,e);if(e<=0)return;
      crushed.put(job.letters[i],Math.sin(an)*r,y0+.15*sq+(1-e)*.1,Math.cos(an)*r,an,h*fat,h*sq,k*e*(job.at===undefined?1:i===job.at?1.9:.75));});
    if(c>0){
      if(run.old&&x<.4)row(run.old,dieB,.6*(1-glide(x,.0,.3)),false);
      if(run.cur)row(run.cur,dieA,c<1?.7:mix(.7,1.7,hit)*(1-after)+.6*after,true);
    }
    crushed.end();
    /* the fingerprint: 64 characters pressed into the ring, starting in front and running round both ways */
    ring.begin();const rr=P.ring[0]+.006,put=(ch,i,k)=>{const a=(i-31.5)*TAU/64-T;ring.put(ch,Math.sin(a)*rr,P.ring[1],Math.cos(a)*rr,a,.185,.185,k);};
    for(let i=0;i<64;i++){const far=Math.abs(i-31.5)/32,at=far*.45,on=lin(after,at,at+.06),cool=glide(after,at+.05,at+.5);
      if(run.old&&on<1)put(run.old.hex[i],i,mix(.5,.14,glide(x,0,.5))*(1-on));
      if(run.cur&&on>0){const m=run.cur.marks?run.cur.marks[i]:null,rest=m===null?.6:m?.8:.16;put(run.cur.hex[i],i,on*mix(m===false?.3:2.6,rest,cool));}}
    ring.end();
    flash=hit>0&&after<1?(1-after)**3*(hit>=1?1:0):0;
  }
  return {run,draw,pose:()=>P.ram.position.y.toFixed(3),lamp:()=>.25*clamp(run.c>2?1:run.c)+flash*6+.55*glide(run.c,.6,1),
    /* one letter changed: it glows, and only it and its neighbours fall */
    fall(){const c=run.c,edit=run.mode==='edit',job=run.cur,one=edit&&job?.at!==undefined;
      return{x:run.inside||c>0?clamp(c):0,one,near:4,hot:one?job.letters.slice(0,job.at).filter(q=>q!==' ').length:-1,lit:one?1-glide(c,2.3,3)*.6:0,
        spread:edit?.3:.56,fly:edit?.42:.34,size:.25,mouth:(i,v)=>g.localToWorld(v.set(0,P.throat-.1,0))};}};
}
