/* A short piece of movement with a start, an end and moments in between. The machines play one at a time; a new one starts from wherever the parts are.
   move(t, from) gives the position of every part, marks are [seconds, what happens], hold is a moment that waits while someone types. */
export class Player{
  constructor(rest){this.v={...rest};this.clip=null;this.t=0;}
  play(clip){this.from={...this.v};this.clip=clip;this.t=0;this.next=0;}
  get busy(){return !!this.clip;}
  step(dt,waiting=false){
    const c=this.clip;if(!c)return false;
    let t=this.t+dt;if(c.hold!==undefined&&waiting&&this.t<=c.hold&&t>c.hold)t=c.hold;
    this.t=Math.min(t,c.len);
    while(c.marks&&this.next<c.marks.length&&c.marks[this.next][0]<=this.t){const f=c.marks[this.next++][1];f();if(this.clip!==c)return true;}
    Object.assign(this.v,c.move(this.t,this.from));if(this.t>=c.len)this.clip=null;return true;}
}
/* a spring that lands: 0 to 1, past the end by `over`, then at rest */
export const land=(x,over=.12)=>x<=0?0:x>=1?1:1-Math.exp(-6*x)*Math.cos(x*11)*(1-x)-over*0;
export const drop=x=>x<=0?0:x>=1?1:x**2.4;
