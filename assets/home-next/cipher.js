/* Real AES-256-GCM for the message field, and the "tape" that carries its bytes.
   The key is random, made in this tab, and cannot be exported. Nothing is stored or sent. */
export const CELLS=64;                              // bytes that fit around the door
export const MAX_BYTES=CELLS-16;                    // GCM adds a 16-byte tag
export const canEncrypt=!!globalThis.crypto?.subtle; // only on https and localhost

let key;
export async function encrypt(text){
  key??=crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12)); // never reuse one with the same key
  return new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key,new TextEncoder().encode(text)));
}
/* cut to what fits, without splitting a character */
export function fit(text){
  const enc=new TextEncoder();let out='',n=0;
  for(const ch of text){const b=enc.encode(ch).length;if(n+b>MAX_BYTES)break;out+=ch;n+=b;}
  return out;
}

/* A tape moves past the field at a steady speed. Each new byte is written at the head;
   the shader reads the tape to know which bits are where. It stops when it is empty. */
export class Tape{
  constructor(size=512){this.data=new Uint8Array(size);this.head=0;this.queue=null;this.qi=0;this.flying=[];this.rate=30;this.moving=false;this.dirty=false;}
  send(bytes){this.queue=bytes;this.qi=0;this.moving=true;}
  /* reach: tape positions between the field and the vault */
  step(dt,reach,onLeave,onArrive){
    if(!this.moving)return;
    const from=Math.floor(this.head);this.head+=dt*this.rate;const to=Math.floor(this.head);
    for(let n=from+1;n<=to;n++){
      const q=this.queue,has=q&&this.qi<q.length;
      this.data[n%this.data.length]=has?q[this.qi]:0;this.dirty=true;
      if(has){this.flying.push({n,k:this.qi,byte:q[this.qi],len:q.length});onLeave(this.qi++);}
    }
    while(this.flying.length&&this.head-this.flying[0].n>=reach)onArrive(this.flying.shift());
    if(!this.flying.length&&(!this.queue||this.qi>=this.queue.length)){this.moving=false;this.queue=null;this.head=0;this.data.fill(0);this.dirty=true;}
  }
  /* middle of the moving bytes, as a share of the way to the vault, and how much is moving */
  centre(reach){
    if(!this.flying.length)return{at:1,amount:0};
    let s=0,b=0;for(const f of this.flying){s+=(this.head-f.n)/reach;b+=f.byte?1:0;}
    return{at:s/this.flying.length,amount:Math.min(1,b/16)};
  }
}
