/* RSA with 2048-bit keys: RSA-OAEP to encrypt, RSA-PSS to sign, both with SHA-256. The settings, and the functions between the lines,
   are those of the first toolkit (assets/tools.js), unchanged, so keys, encrypted text and signatures work in both. */
import {b64enc,b64dec} from './aes.js';
const enc=new TextEncoder(),HASH=32;
/* ---- */
function pem(b64, label){
  const body=(b64.match(/.{1,64}/g)||[b64]).join('\n');
  return '-----BEGIN '+label+'-----\n'+body+'\n-----END '+label+'-----';
}
async function exportPub(key){const b=await crypto.subtle.exportKey('spki',key);return pem(b64enc(new Uint8Array(b)),'PUBLIC KEY');}
async function exportPriv(key){const b=await crypto.subtle.exportKey('pkcs8',key);return pem(b64enc(new Uint8Array(b)),'PRIVATE KEY');}
/* ---- */
/* the two things a pair is for. A pair made for one is not used for the other */
const USE={enc:{name:'RSA-OAEP',pub:['encrypt'],priv:['decrypt']},sig:{name:'RSA-PSS',pub:['verify'],priv:['sign']}};

export async function makePair(use){
  const u=USE[use],pair=await crypto.subtle.generateKey({name:u.name,modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,[...u.pub,...u.priv]);
  return{pub:await exportPub(pair.publicKey),priv:await exportPriv(pair.privateKey)};
}
const split=text=>/-----BEGIN ([A-Z ]+)-----([\s\S]*?)-----END \1-----/.exec(text);
/* a key that lost its line breaks, as a one-line field does, gets them back */
export function tidy(text){const m=split(text);return m?pem(m[2].replace(/\s/g,''),m[1]):text;}
/* a key from its text: {key,size in bytes}, or {wrong} with what to tell. side: pub or priv */
export async function readKey(text,use,side){
  const name=side==='pub'?'public':'private',secret=/PRIVATE KEY/.test(text);
  if(!text.trim())return{wrong:`Enter a ${name} key`};
  if(side==='pub'&&secret)return{wrong:'This is a private key'};
  if(side==='priv'&&!secret&&/PUBLIC KEY/.test(text))return{wrong:'This is a public key'};
  const m=split(text);let key;
  try{key=await crypto.subtle.importKey(side==='pub'?'spki':'pkcs8',b64dec(m[2]),{name:USE[use].name,hash:'SHA-256'},false,USE[use][side]);}catch{return{wrong:`Not a working ${name} key`};}
  const bits=key.algorithm.modulusLength;
  return bits<2048?{wrong:'Too short to be safe'}:{key,size:Math.ceil(bits/8)};
}
/* the longest message, in bytes, that fits under a key of this size */
export const room=size=>size-2*HASH-2;
export const bytesOf=text=>enc.encode(text);
/* the bytes of pasted Base64, or null when it is not Base64 or is shorter than any of our keys gives */
export function unpack(text){try{const b=b64dec(text);return b.length<256?null:b;}catch{return null;}}

const quiet=async work=>{try{return await work;}catch(e){if(e.name==='OperationError')return null;throw e;}};
export const encrypt=async(text,key)=>b64enc(new Uint8Array(await crypto.subtle.encrypt({name:'RSA-OAEP'},key,enc.encode(text))));
/* the bytes, or null. RSA-OAEP gives the same answer to another key and to changed text */
export const decrypt=async(data,key)=>{const b=await quiet(crypto.subtle.decrypt({name:'RSA-OAEP'},key,data));return b&&new Uint8Array(b);};
export const sign=async(text,key)=>b64enc(new Uint8Array(await crypto.subtle.sign({name:'RSA-PSS',saltLength:32},key,enc.encode(text))));
export const verify=(text,signature,key)=>crypto.subtle.verify({name:'RSA-PSS',saltLength:32},key,signature,enc.encode(text));
