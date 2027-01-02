/* Base64, Hex, URL and Binary. The functions between the lines are those of the first toolkit (assets/tools.js), unchanged.
   decode() looks at the text first: the old functions turn a wrong character into wrong text without a word */
const enc=new TextEncoder(),dec=new TextDecoder(),strict=new TextDecoder('utf-8',{fatal:true});
/* ---- */
function toBase64(str){return btoa(unescape(encodeURIComponent(str)));}
function fromBase64(str){return decodeURIComponent(escape(atob(str.trim())));}
function toHex(str){return[...enc.encode(str)].map(b=>b.toString(16).padStart(2,'0')).join(' ');}
function fromHex(str){const h=str.replace(/[^0-9a-fA-F]/g,'');const a=[];for(let i=0;i<h.length;i+=2)a.push(parseInt(h.substr(i,2),16));return dec.decode(new Uint8Array(a));}
function toBin(str){return[...enc.encode(str)].map(b=>b.toString(2).padStart(8,'0')).join(' ');}
function fromBin(str){const parts=str.trim().split(/\s+/);return dec.decode(new Uint8Array(parts.map(p=>parseInt(p,2))));}
/* ---- */
const TO={base64:toBase64,hex:toHex,url:encodeURIComponent,binary:toBin};
export const FORMATS={base64:'Base64',hex:'Hex',url:'URL',binary:'Binary'};
const bad=words=>({error:words}),NOT_TEXT='These bytes are not text';
export const isText=bytes=>{try{strict.decode(bytes);return true;}catch{return false;}};

export function encode(format,text){try{return{text:TO[format](text)};}catch{return bad('One character is broken');}}   // half an emoji, for example
export function decode(format,v){
  if(format==='url'){try{return{text:decodeURIComponent(v)};}catch{return bad('Not valid URL encoding');}}
  if(!v.trim())return{text:''};
  if(format==='base64'){try{atob(v.trim());}catch{return bad('Not valid Base64');}try{return{text:fromBase64(v)};}catch{return bad(NOT_TEXT);}}
  if(format==='hex'){
    const h=hexOnly(v);if(h===null)return bad('Not valid hex');
    return isText(Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16)))?{text:fromHex(h)}:bad(NOT_TEXT);}
  const parts=v.trim().split(/\s+/).flatMap(p=>p.length>8&&p.length%8===0?p.match(/.{8}/g):[p]);      // also without spaces
  if(!parts.every(p=>/^[01]{1,8}$/.test(p)))return bad('Not valid Binary');
  return isText(Uint8Array.from(parts,p=>parseInt(p,2)))?{text:fromBin(parts.join(' '))}:bad(NOT_TEXT);
}
/* the digits alone, or null. Bytes may be written 48 65, 48:65, 0x48,0x65 or \x48 */
export function hexOnly(v){const h=v.replace(/0x|\\x/gi,'').replace(/[\s:,;.-]/g,'');return/^(?:[0-9a-f]{2})*$/i.test(h)?h:null;}
