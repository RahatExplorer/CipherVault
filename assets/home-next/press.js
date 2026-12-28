/* The press cycle. One number, c, says where it is: 0-1 winds up, 1-2 slams, 2-3 settles.
   Every position is a function of c, so it can also run backwards when the visitor scrolls back.
   There is no queue: new text replaces the text that is waiting. While someone types, the ram waits at the top. */
import {clamp,mix,glide} from './parts.js';
export const REST=.08,TOP=.45,HIT=-.165;                    // HIT: the ram squeezes the letters flat, then lifts to REST so they can be read
const SECONDS={first:[2.1,.1,1.1],edit:[.62,.09,.8]},PAUSE=.2;

export const ramAt=c=>c<1?mix(REST,TOP,glide(c,.1,.97)):c<2?mix(TOP,HIT,(c-1)**2.6):mix(HIT,REST,glide(c,2.14,2.72))+.02*glide(c,2.5,2.72)*(1-glide(c,2.72,2.98));
export const needleAt=c=>c<1?mix(.12,.62,glide(c,.1,.97)):c<2?mix(.62,1,c-1):mix(1,.12,glide(c,2,2.9));

export class Press{
  constructor(onSlam){this.c=0;this.mode='first';this.cur=null;this.old=null;this.next=null;this.base=null;this.inside=false;this.extra=0;this.key=-9;this.time=0;this.onSlam=onSlam;this.presses=0;}
  get moving(){return this.inside?this.c<3||this.extra>1e-4:this.c>0;}
  get printed(){return this.c>=2;}
  /* job: {text, letters, bytes, hex, at}. at is the letter that changed */
  set(job,now=this.time){
    this.time=now;
    if(!this.cur||(this.mode==='first'&&this.c===0&&!this.inside)){this.cur=job;return;}
    this.key=now;
    if(this.c>1&&this.c<2){this.next=job;return;}             // in the middle of a slam: let it land, keep only the newest
    if(this.c>=2){this.extra=ramAt(this.c)-REST;this.old=this.cur;this.base=this.cur;this.c=0;this.mode='edit';}
    this.cur=job;
  }
  step(dt,now){
    this.time=now;this.extra*=Math.exp(-dt*16);if(Math.abs(this.extra)<1e-4)this.extra=0;
    if(!this.inside){                                         // scrolled back out: the same cycle in reverse, quicker
      if(this.c>0){this.old=null;this.base=null;this.next=null;const T=SECONDS.first[Math.min(2,this.c|0)];this.c=Math.max(0,this.c-dt*2.6/T);if(!this.c)this.mode='first';}
      return;
    }
    if(this.c>=3)return;
    let left=dt;
    while(left>0&&this.c<3){
      const i=Math.min(2,this.c|0),T=SECONDS[this.mode][i],end=i+1;
      if(i===0&&this.c>=.999&&now-this.key<PAUSE){this.c=.999;return;}
      const need=(end-this.c)*T;
      if(need>left){this.c+=left/T;left=0;if(i===0)this.c=Math.min(this.c,.999999);}
      else{if(i===0&&now-this.key<PAUSE){this.c=.999;return;}this.c=end;left-=need;if(end===2){this.presses++;this.onSlam(this);if(this.next){const j=this.next;this.next=null;this.set(j,now);this.onTake?.(j);return;}}}
    }
  }
}
