/* Encoder. Stands still for now, but shows the visitor's own first three bytes. */
import {mix} from './parts.js';
import {encode} from './work.js';
export function encoderAct({body,g,abc,mono,ink,view,narrow}){
  const E=body.userData,eIn=ink(abc,3),eOut=ink(mono,220),eBand=ink(mono,40);body.add(eIn.mesh,eOut.mesh);g.add(eBand.mesh);let encOf=null;
  function set(text){
    if(encOf===text)return;encOf=text;const b=new TextEncoder().encode(text),out=encode(text),three=[0,1,2].map(i=>b[i]);
    eIn.begin();three.forEach((v,i)=>{if(v===undefined)return;if(v>32&&v<127)eIn.put(String.fromCharCode(v),E.ins[i],2.42,.412,0,.62,.62,.8);});eIn.end();
    eOut.begin();[...out.slice(0,4)].forEach((ch,i)=>eOut.put(ch,E.outs[i],.52,.722,0,.46,.46,.8));
    three.map(v=>(v??0).toString(2).padStart(8,'0')).join('').split('').forEach((q,i)=>{if(q==='0')return;eOut.put('\u2588',E.up(i),1.72,.112,0,.036,.16,.75);eOut.put('\u2588',E.down(i),1,.112,0,.036,.16,.75);
      for(const t of[.25,.6])eOut.put('\u2588',mix(E.up(i),E.down(i),t),1.5-t*.3,.118,0,.022,.12,.7);});eOut.end();
    const s=[...out.slice(0,40)],r=1.722;eBand.begin();s.forEach((ch,i)=>{const a=(i-(s.length-1)/2)*.118/r-view.turn;eBand.put(ch,Math.sin(a)*r,.23,Math.cos(a)*r,a,.2,.2,.7);});eBand.end();
  }
  return {set,lamp:()=>.8,draw(f){eIn.k=eOut.k=eBand.k=mix(.07,1,f);eBand.mesh.visible=!narrow();}};
}
