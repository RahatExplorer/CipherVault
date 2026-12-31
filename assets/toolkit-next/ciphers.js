/* Caesar, ROT13, Atbash, Vigenère and XOR. The functions are those of the first toolkit (assets/tools.js), unchanged */
const enc=new TextEncoder(),dec=new TextDecoder();
function shiftChar(c, n){
  n=((n%26)+26)%26||0;                                              // any whole number: 30 is 4, -3 is 23
  const code=c.charCodeAt(0);
  if(code>=65&&code<=90)return String.fromCharCode((code-65+n)%26+65);
  if(code>=97&&code<=122)return String.fromCharCode((code-97+n)%26+97);
  return c;
}
function caesar(str,n){return str.split('').map(c=>shiftChar(c,n)).join('');}
function atbash(str){return str.split('').map(c=>{
  const code=c.charCodeAt(0);
  if(code>=65&&code<=90)return String.fromCharCode(90-(code-65));
  if(code>=97&&code<=122)return String.fromCharCode(122-(code-97));
  return c;}).join('');}
function vigenere(str,key,dir){
  key=key.replace(/[^a-z]/gi,'');if(!key)return str;
  let ki=0;
  return str.split('').map(c=>{
    if(!/[a-z]/i.test(c))return c;
    let k=key[ki%key.length].toLowerCase().charCodeAt(0)-97;
    if(dir==='dec')k=-k;
    ki++;
    return shiftChar(c,k);
  }).join('');
}
function xorHex(str,key,dir){
  if(!key)return str;
  if(dir==='enc'){
    const bytes=enc.encode(str);
    return [...bytes].map((b,i)=>(b^key.charCodeAt(i%key.length)).toString(16).padStart(2,'0')).join('');
  }else{
    const h=str.replace(/[^0-9a-f]/gi,'');const out=[];
    for(let i=0;i<h.length;i+=2)out.push(parseInt(h.substr(i,2),16)^key.charCodeAt((i/2)%key.length));
    return dec.decode(new Uint8Array(out));
  }
}
export {caesar,atbash,vigenere,xorHex};
