/* AES-256-GCM with a passphrase. The functions are those of the first toolkit (assets/tools.js), unchanged, so each page opens what
   the other has locked. The text is Base64 of: 16 bytes salt, 12 bytes IV, then the ciphertext with its 16-byte seal. */
const enc=new TextEncoder(),dec=new TextDecoder();
async function deriveKey(pass, salt){
  const base=await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt, iterations:250000, hash:'SHA-256'},
    base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
function b64enc(bytes){let s='';bytes.forEach(b=>s+=String.fromCharCode(b));return btoa(s);}
function b64dec(str){const bin=atob(str.trim());return Uint8Array.from(bin,c=>c.charCodeAt(0));}

export {b64enc,b64dec};
export async function encrypt(msg,pass){
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await deriveKey(pass, salt);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, enc.encode(msg)));
  const packed=new Uint8Array(salt.length+iv.length+ct.length);
  packed.set(salt,0);packed.set(iv,16);packed.set(ct,28);
  return b64enc(packed);
}
/* the bytes, or null when this cannot be encrypted text: other characters, or too short to hold salt, IV and seal */
export function unpack(blob){try{const p=b64dec(blob);return p.length<44?null:p;}catch{return null;}}
/* the message, or null when AES-GCM refuses. It gives the same answer to a wrong passphrase and to changed text */
export async function decrypt(packed,pass){
  const salt=packed.slice(0,16), iv=packed.slice(16,28), ct=packed.slice(28);
  const key=await deriveKey(pass, salt);
  try{return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, ct));}
  catch(e){if(e.name==='OperationError')return null;throw e;}
}
