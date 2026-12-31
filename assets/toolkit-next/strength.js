/* Password estimate and generator. The functions are those of the first toolkit (assets/tools.js), unchanged,
   except that generate() gets its settings as arguments */
const COMMON=('password passwort passwd pass word letmein welcome login admin administrator root guest user default changeme secret master hello '+
  'iloveyou love baby angel princess sunshine shadow dragon monkey football baseball basketball soccer hockey superman batman spiderman starwars pokemon '+
  'michael jennifer jordan jessica ashley daniel andrew joshua matthew thomas robert charlie george hannah michelle nicole anthony william maggie '+
  'summer winter spring autumn january february march april june july august september october november december '+
  'monday tuesday wednesday thursday friday saturday sunday freedom whatever trustno computer internet samsung google facebook amazon apple '+
  'cheese pepper ginger cookie flower banana chocolate orange purple yellow silver golden diamond black white green blue '+
  'killer hunter ranger tiger eagle falcon phoenix buster harley mustang ferrari mercedes corvette yankees liverpool chelsea arsenal barcelona '+
  'london paris berlin america canada india liverpool access server system test temp demo sample company office qwerty azerty abcdef money '+
  'correct horse battery staple correcthorsebatterystaple the and you for not this that with from your have').split(' ');
const RUNS=['abcdefghijklmnopqrstuvwxyz','01234567890','qwertyuiop','asdfghjkl','zxcvbnm','azertyuiop','!@#$%^&*()','qazwsxedcrfvtgbyhnujm','1qaz2wsx3edc4rfv5tgb','1q2w3e4r5t6y7u8i9o0p']
  .flatMap(r=>[r,[...r].reverse().join('')]);
const LOOKALIKE={'0':'o','1':'i','!':'i','3':'e','4':'a','@':'a','5':'s','$':'s','7':'t'};
function cheapest(pw,charBits,depth){
  const n=pw.length, low=Array.from({length:n},(_,i)=>{                // one character in, one out: lower case, without accents
    const c=pw[i].normalize('NFD')[0].toLowerCase(); return c.length===1?c:pw[i]; }).join('');
  const plain=[...Array(n).keys()].map(i=>LOOKALIKE[low[i]]||low[i]).join(''), plainL=plain.replace(/i/g,(c,i)=>low[i]==='1'?'l':c);
  const best=[{bits:0,found:new Set()}];
  const offer=(i,j,bits,kind)=>{ const total=best[i].bits+bits;
    if(!best[j]||total<best[j].bits){ const found=new Set(best[i].found); if(kind)found.add(kind); best[j]={bits:total,found}; } };
  for(let i=0;i<n;i++){
    offer(i,i+1,/[\s._-]/.test(pw[i])&&i?2:charBits);
    for(const w of COMMON){
      const j=i+w.length; if(j>n||w.length<3) continue;
      if([low,plain,plainL].some(t=>t.startsWith(w,i)))
        offer(i,j,8+(pw.slice(i,j)!==low.slice(i,j)?1:0)+(low.startsWith(w,i)?0:1.5), w.length>3?'word':'');
    }
    for(const r of RUNS){ let len=0; while(i+len<n&&r.includes(low.slice(i,i+len+1))) len++; for(let k=3;k<=len;k++) offer(i,i+k,5+Math.log2(k),k>3?'run':''); }
    const rest=pw.slice(i), date=/^(?:(?:0[1-9]|[12]\d|3[01])[./-]?(?:0[1-9]|1[0-2])[./-]?)?(?:19|20)\d\d/.exec(rest);
    if(date){ offer(i,i+date[0].length,date[0].length>4?15:7,'year'); if(date[0].length>4&&/^(?:19|20)\d\d/.test(rest)) offer(i,i+4,7,'year'); }
    // an ordinary-looking word that is not in the list: letters that can be spoken, standing on their own
    const m=/^[A-Za-z][A-Za-z013457@$!]*[A-Za-z]/.exec(rest), before=i&&/\p{L}/u.test(pw[i-1]);
    const other=!before&&/^(?=.*[^\x00-\x7f])\p{L}{2,}/u.exec(rest);   // the same for accents and other alphabets
    if(other) offer(i,i+other[0].length,Math.min(14,2.6*other[0].length)+(other[0]!==other[0].toLowerCase()?1:0));
    if(m&&!before){ const w=m[0], t=plain.slice(i,i+w.length), v=(t.match(/[aeiouy]/g)||[]).length/t.length;
      if((w.length>3||/\s/.test(pw))&&/^[a-z]+$/.test(t)&&w.replace(/[^a-z]/gi,'').length>=w.length*.7&&/^([A-Z]?[^A-Z]+|[^a-z]+)$/.test(w)&&v>=.25&&v<=.7&&!/[^aeiouy]{5}/.test(t))
        offer(i,i+w.length,(w.length<=12?Math.min(14,2.6*w.length):2.6*w.length)+(w!==w.toLowerCase()?1:0)+(/[^a-z]/i.test(w)?2:0)); }
    if(depth<2) for(let size=1;size<=(n-i)/2;size++){                 // the same piece again and again
      const piece=pw.slice(i,i+size); if((piece+piece).indexOf(piece,1)<size) continue;   // itself a repeat of something shorter
      let times=1; while(pw.startsWith(piece,i+times*size)) times++;
      if(times>1&&times*size>=3){ const one=cheapest(piece,charBits,depth+1).bits; for(let k=2;k<=times;k++) if(k*size>=3) offer(i,i+k*size,one+Math.log2(k),k*size>3?'repeat':''); }
    }
  }
  return best[n];
}
function analyze(pw){
  if(!pw)return{bits:0,checks:{}};
  const t=pw.slice(0,72);                                           // longer than this changes nothing in the verdict
  const pool=(/[a-z]/.test(t)?26:0)+(/[A-Z]/.test(t)?26:0)+(/[0-9]/.test(t)?10:0)+(/[^A-Za-z0-9]/.test(t)?33:0);
  const {bits,found}=cheapest(t,Math.log2(pool),0);
  return{bits:Math.round(bits),checks:{len:pw.length>=12,word:!found.has('word'),run:!found.has('run'),repeat:!found.has('repeat'),year:!found.has('year')}};
}
function crackTime(bits){
  const guesses=Math.pow(2,bits)/2;
  const perSec=1e10; // 10B/s offline attacker
  let s=guesses/perSec;
  if(s<1)return'under a second';
  const units=[['years',3.154e7],['days',86400],['hours',3600],['minutes',60],['seconds',1]];
  for(const [name,secs] of units){
    if(s>=secs){const v=s/secs; if(name==='years'&&v>1e6)return'centuries+';const n=Math.round(v);return n.toLocaleString()+' '+(n===1?name.slice(0,-1):name);}
  }
  return'under a second';
}
const CHECK_META=[['len','12 or more characters','Shorter than 12 characters'],['word','No common word found','Contains a common word'],['run','No run like 1234 or qwerty','Contains a run like 1234 or qwerty'],['repeat','No repeats','Repeats itself'],['year','No year or date','Contains a year or date']];
export function verdict(bits){return bits<45?'Weak':bits<65?'Fair':bits<90?'Strong':'Very strong';}
export const SETS={upper:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',lower:'abcdefghijklmnopqrstuvwxyz',digits:'0123456789',signs:'!@#$%^&*()-_=+[]{};:,.<>?'};
export function generate(pool,len){
  const rnd=crypto.getRandomValues(new Uint32Array(len));
  let out='';
  for(let i=0;i<len;i++)out+=pool[rnd[i]%pool.length];
  return out;
}
export {CHECK_META,analyze,crackTime};
