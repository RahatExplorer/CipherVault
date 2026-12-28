/* What the six tools really do. Everything runs here in the tab; nothing is stored or sent. */
const enc=new TextEncoder(),dec=new TextDecoder(),S=()=>crypto.subtle;
export const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
export const b64=b=>btoa(String.fromCharCode(...b));
export async function hash(text){return new Uint8Array(await S().digest('SHA-256',enc.encode(text)));}
export const bitsChanged=(a,b)=>a.reduce((n,x,i)=>{for(let v=x^b[i];v;v&=v-1)n++;return n;},0);
export const encode=text=>b64(enc.encode(text));
export const shift=(text,n)=>text.replace(/[a-z]/gi,c=>{const a=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-a+n+26)%26+a);});
/* these hold promises, so two quick calls share one key instead of making two. The browser makes keys on its own thread */
let aesKey,rsaPair,wrongPair;
export const makeKeys=async()=>{await(rsaPair??=pair());await(wrongPair??=pair());};
export async function lock(text){aesKey??=S().generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));return{iv,data:new Uint8Array(await S().encrypt({name:'AES-GCM',iv},await aesKey,enc.encode(text)))};}
/* null when the bytes were tampered with: AES-GCM refuses them */
export async function unlock({iv,data}){try{return dec.decode(await S().decrypt({name:'AES-GCM',iv},await aesKey,data));}catch{return null;}}
const pair=()=>S().generateKey({name:'RSA-OAEP',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},false,['encrypt','decrypt']);
export async function rsaLock(text){rsaPair??=pair();return new Uint8Array(await S().encrypt({name:'RSA-OAEP'},(await rsaPair).publicKey,enc.encode(text)));}
export async function rsaOpen(data,right=true){wrongPair??=pair();const own=await(right?rsaPair:wrongPair);try{return dec.decode(await S().decrypt({name:'RSA-OAEP'},own.privateKey,data));}catch{return null;}}
/* 64 characters, so one random byte picks one without favouring any */
export const SET='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789#%&+=?@!'.slice(0,64);
export const password=(n=12)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>SET[b&63]).join('');
