/* Passwords in motion. The lever has weight and springs back; twelve wheels start together and stop one after another, left to right.
   The characters come from the browser's secure random generator before the wheels turn. The wheels only show them. */
import {clamp,mix,lin,glide} from './parts.js';
import {SET} from './work.js';
const REST=.32,DOWN=1.5,SLOT=Math.PI/8,TILT=.2,GO=.3,FIRST=1.0,EACH=.145;
export function passwordsAct({THREE,body,g,mono,ink,view,narrow}){
  const U=body.userData,N=U.wheels.length,win=ink(mono,60),band=ink(mono,16);body.add(win.mesh);g.add(band.mesh);
  let code='',old='',first=true,t=99,pull=0,from=0,held=false,emit=()=>{},next=0,back=99;const say={},ends=i=>GO+FIRST+i*EACH,LAST=GO+FIRST+(N-1)*EACH,slots=i=>(3+(i%3))*16;
  mono.use([...SET]);
  /* how far wheel i has turned, counted in characters: quick start, long run, a hard stop with one small rebound */
  const turned=i=>{const T=ends(i)-GO,x=lin(t,GO,ends(i)),a=t-ends(i),n=slots(i);return x<=0?0:x<1?n*(x<.12?x*x/.12*.56:.0672+(x-.12)*1.06):n+(a<.5?.16*Math.exp(-a*14)*Math.sin(a*42):0);};
  return {
    get waiting(){return first;},get busy(){return t<LAST+.6;},set emit(f){emit=f;},on(n,f){say[n]=f;},
    set(c){code=c;},
    enter(){if(first&&code){this.spin(code);}},
    spin(c){old=first?'':code;code=c;first=false;t=held?GO:0;from=pull;next=0;back=99;emit('pull');},
    /* the visitor's hand on the lever, 0 to 1 */
    hold(x){held=true;pull=clamp(x);},release(){held=false;from=pull;back=0;},
    ball:()=>U.lever.localToWorld(new THREE.Vector3(.05,1.46,0)),
    step(dt){
      if(first)return false;let b=false;
      if(t<LAST+.6){t+=dt;b=true;while(next<N&&t>=ends(next)){emit(next===N-1?'last':'stop');say.stop?.(next,code);next++;}}
      if(!held){const was=pull;if(t<GO)pull=mix(from,1,glide(t,0,GO-.02));else{const q=back<9?(back+=dt):t-GO-.1,p0=back<9?from:1;pull=q<=0?p0:q>1.1?0:p0*Math.exp(-q*5)*Math.cos(q*7.5);if(Math.abs(pull)<.002)pull=0;}if(pull!==was)b=true;}else b=true;
      return b;},
    draw(f){
      U.lever.rotation.x=mix(REST,DOWN,pull);
      win.k=band.k=mix(.08,1,f);win.begin();band.begin();
      for(let i=0;i<N;i++){const p=first?0:turned(i),n=slots(i),rest=t>=ends(i);U.wheels[i].rotation.x=(p%16)*SLOT;if(first)continue;
        const near=Math.round(p),v=t<GO||rest?0:1;
        for(let s=near-1;s<=near+1;s++){const a=TILT+(s-p)*SLOT,ch=s===n?code[i]:s===0?old[i]:SET[(s*29+i*17)&63],edge=1-clamp(Math.abs(a-TILT)/.5),me=s===n||s===0;
          if(!ch||edge<=0||!me&&!v)continue;const hot=rest?1-glide(t,ends(i),ends(i)+.6):0;
          win.put(ch,(i-(N-1)/2)*U.P,U.Y+Math.sin(a)*(U.R+.012),Math.cos(a)*(U.R+.012),0,.2,.2*(1+v*.5),edge*(me?.95+hot*1.4:.5),-a);}
        if(!narrow()&&rest){const a=(i-(N-1)/2)*.18/1.722-view.turn;band.put(code[i],Math.sin(a)*1.722,.23,Math.cos(a)*1.722,a,.24,.24,.55+hot2(i));}}
      win.end();band.end();},
    pose:()=>pull.toFixed(3)+(t<LAST+.6?t.toFixed(2):''),
    lamp:()=>.3+(t<LAST?.3*glide(t,GO,GO+.2)*(1-glide(t,LAST-.2,LAST)):0),fall:()=>null
  };
  function hot2(i){return 1.2*(1-glide(t,ends(i),ends(i)+.6));}
}
