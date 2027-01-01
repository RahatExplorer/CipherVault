/* Asks Have I Been Pwned with the first five characters of a SHA-1 hash, and looks for the rest here. The functions between the lines,
   and the way of asking, are those of the first toolkit (assets/tools.js), unchanged. */
const enc=new TextEncoder();
/* ---- */
async function sha1hex(str){
  const buf=await crypto.subtle.digest('SHA-1', enc.encode(str));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
}
/* Only a real answer counts. The service lists every known ending for the five characters we send, hundreds of them,
   one "35 hex characters:count" per line. A login page, an empty or cut-off reply is not an answer. */
const BR_MIN_LINES=100;
function readRange(text){
  const lines=text.split(/\r?\n/).filter(Boolean);
  if(lines.length<BR_MIN_LINES||!lines.every(l=>/^[0-9A-F]{35}:\d+$/i.test(l))) throw new Error('bad reply');
  return new Map(lines.map(l=>[l.slice(0,35).toUpperCase(),Number(l.slice(36))]));
}
/* ---- */
/* how often the password is in the list. Throws when there is no answer to trust: never read that as "not found" */
export async function timesSeen(password,signal){
  const hash=await sha1hex(password);signal.throwIfAborted();
  const res=await fetch('https://api.pwnedpasswords.com/range/'+hash.slice(0,5),{signal,redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)throw new Error('HTTP '+res.status);
  return readRange(await res.text()).get(hash.slice(5))||0;
}
