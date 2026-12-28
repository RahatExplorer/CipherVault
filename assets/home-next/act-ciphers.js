/* Ciphers in motion. The dial reads the first letters one tick at a time, then the rest follow in a run.
   After that the inner ring belongs to the visitor: it sticks a little at every letter, as a real dial does. */
import {clamp,mix,lin,glide} from './parts.js';
const TAU=Math.PI*2,STEP=TAU/26,TICK=.34,READ=4;
const isLetter=c=>/^[a-z]$/i.test(c),index=c=>c.toUpperCase().charCodeAt(0)-65;
/* sticky: leaves a letter late and arrives early */
const detent=x=>{const i=Math.floor(x),f=x-i;return i+glide(f,.18,.82)*.86+f*.14;};
export function ciphersAct({THREE,body,g,abc,ink,view,narrow}){
  const U=body.userData,win=ink(abc,8),band=ink(abc,44);body.add(win.mesh);g.add(band.mesh);
  let job=null,first=true,t=0,T=0,read=[],pos=0,vel=0,want=0,raw=0,held=false,tick=9,row=0,vrow=0,emit=()=>{},last=0,lastRow=0,heat=0,done=false;
  const letters=()=>job.letters.filter(isLetter),wrap=n=>((n%26)+26)%26;
  const start=()=>{read=letters().slice(0,READ).map(index);t=0;done=!read.length;T=READ*TICK+.9;};
  return {
    set emit(f){emit=f;},get waiting(){return first;},get job(){return job;},get held(){return held;},
    set(j){const fresh=!job||j.text!==job.text;job=j;if(first){want=pos=raw=j.n;last=Math.round(pos);}else{if(!held)want+=((j.n-wrap(Math.round(want))+39)%26)-13;if(fresh){done=true;heat=1;row0();}}},
    enter(){if(!job)return;first=false;row=vrow=0;start();row=(read[0]??0)-5;lastRow=Math.round(row);},
    /* how much of the line in the air has been changed by now, as text */
    line(){if(first||!job)return job?.letters;if(done)return job.shifted;const n=job.letters.length,k=t<READ*TICK?Math.floor(t/TICK+.35):READ+(n-READ)*glide(t,READ*TICK,T)*1.02;let seen=0;return job.letters.map((c,i)=>{const on=isLetter(c)?seen++<k:true;return on?job.shifted[i]:c;});},
    /* the visitor's hand on the ring: turned by a number of letters */
    grab(){held=true;raw=want=Math.round(pos);done=true;},pull(d){raw+=d;return wrap(Math.round(raw));},release(){if(!held)return;held=false;want=Math.round(raw);},
    centre:()=>body.localToWorld(new THREE.Vector3(0,U.Y,.3)),tilt:Math.cos(view.turn),
    step(dt){
      let b=false;if(first)return false;
      if(!done){t+=dt;b=true;if(t>=T)done=true;}
      /* both rings go to the letter that is being read */
      const goal=read.length?read[done?0:Math.min(read.length-1,Math.floor(t/TICK))]:12;let dr=goal-row;dr-=26*Math.round(dr/26);
      if(Math.abs(dr)>.0005||Math.abs(vrow)>.001){const to=row+dr;for(let k=0,m=Math.ceil(dt*240),h=dt/m;k<m;k++){vrow+=((to-row)*900-vrow*46)*h;row+=vrow*h;}b=true;}else{row+=dr;vrow=0;}   // small fixed steps: stays calm when frames are slow
      if(held){const x=detent(raw);if(Math.abs(x-pos)>1e-4){pos=mix(pos,x,1-Math.exp(-dt*40));b=true;}vel=0;}
      else{const d=want-pos;if(Math.abs(d)>.0005||Math.abs(vel)>.001){const w=Math.min(26,14+Math.abs(d));for(let k=0,m=Math.ceil(dt*240),h=dt/m;k<m;k++){vel+=((want-pos)*w*w-vel*w*1.25)*h;pos+=vel*h;}b=true;}else{pos=want;vel=0;}}
      if(Math.round(pos)!==last){last=Math.round(pos);tick=0;heat=1;emit('tick');}if(Math.round(row)!==lastRow){lastRow=Math.round(row);if(tick>.05){tick=0;emit('tick');}heat=1;}
      if(tick<.5){tick+=dt;b=true;}if(heat>0){heat=Math.max(0,heat-dt*1.6);b=true;}return b;},
    draw(f){
      const n=pos,kick=tick<.5?Math.sin(tick*110)*Math.exp(-tick*22)*.006:0;
      U.outer.rotation.z=row*STEP+kick;U.inner.rotation.z=(row+n)*STEP-kick*1.6;U.pawl.rotation.z=.16*Math.abs(Math.sin((row+n)*Math.PI))+kick*4;
      win.k=band.k=mix(.1,1,f);win.begin();band.begin();
      if(job&&!first){
        const near=1-clamp(Math.abs(row-Math.round(row))*2.6),near2=1-clamp(Math.abs(row+n-Math.round(row+n))*2.6),A=i=>String.fromCharCode(65+wrap(Math.round(i))),hot=.85+heat*1.3;
        if(read.length){win.put(A(row),0,U.Y+1.02,.225,0,.3,.3,hot*near);win.put(A(row+n),0,U.Y+.608,.32,0,.27,.27,hot*near2);}
        const s=narrow()?[]:whole(job.shifted,40),r=1.722;let w=0;const ws=s.map(c=>c===' '?.3:abc.width(c)),all=ws.reduce((a,b)=>a+b,0)*.2;
        s.forEach((ch,i)=>{const x=(w+ws[i]/2)*.2-all/2;w+=ws[i];const a=x/r-view.turn,on=done?1:clamp((t-READ*TICK*i/s.length-.2)*4);if(Math.abs(a+view.turn)<1.9)band.put(ch,Math.sin(a)*r,.23,Math.cos(a)*r,a,.225,.225,on*(.55+heat*.5));});
      }
      win.end();band.end();},
    pose:()=>(pos+row).toFixed(2)+row.toFixed(2),lamp:()=>.3+heat*.55,
    /* only the letters that are read out loud drop into the window */
    fall(){if(first||done)return null;return{x:clamp(t/T),fly:.42/T,size:.24,enter:[.1,.35,.9],delay:i=>i<read.length?Math.max(0,(i*TICK-.3)/T):-1,mouth:(i,v)=>body.localToWorld(v.set(0,U.Y+1.05,.4))};}
  };
  function row0(){read=letters().slice(0,1).map(index);}
}
/* whole words only, so the text on the stand never stops in the middle of one */
function whole(l,n){if(l.length<=n)return l;const cut=l.lastIndexOf(' ',n);return l.slice(0,cut>n/2?cut:n);}
