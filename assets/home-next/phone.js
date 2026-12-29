/* What is different on phones: heights that hold still while the browser bars move, the message as page text,
   machines that come to rest when the scrolling stops, and the hidden #debug view. */
import {S,COUNT,at,from as holds,to as leaves} from './stops.js';

/* ---- heights. The browser says how high the page is with its bars shown (svh) and hidden (lvh).
   The first answer is kept. If a browser gets it wrong, only the picture grows, never the scroll distance ---- */
export function holdHeights(root){
  const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;width:0';root.append(probe);
  const css=u=>{probe.style.height='100'+u;return probe.offsetHeight||innerHeight;},s={w:0,full:0,safe:0,drop:0,svh:0,lvh:0,changed:()=>{},moved:()=>{},get hidden(){return s.full>s.safe?Math.min(1,s.drop/(s.full-s.safe)):0;}};
  const sent={};s.read=()=>{const was=s.safe+'|'+s.full,low=s.drop;
    s.svh=css('svh');s.lvh=css('lvh');const typing=/INPUT/.test(document.activeElement?.tagName);
    if(innerWidth!==s.w||!typing&&s.lvh<s.full*.7){s.w=innerWidth;s.full=Math.max(s.lvh,innerHeight);s.safe=Math.min(s.svh,s.full);root.style.setProperty('--run',s.full*19.67+'px');}
    else if(!typing){s.full=Math.max(s.full,s.lvh,innerHeight);s.safe=Math.min(s.safe,s.svh);}
    if(!typing)s.drop=Math.max(0,Math.min(innerHeight,s.full)-s.safe);
    for(const h of[600,700,740])root.classList.toggle('low'+h,s.safe<=h);
    for(const k of['full','safe','drop'])if(sent[k]!==s[k])root.style.setProperty('--'+k,(sent[k]=s[k])+'px');
    if(was!==s.safe+'|'+s.full)s.changed();else if(low!==s.drop)s.moved();};
  s.read();addEventListener('resize',s.read);return s;
}

/* ---- the message over the machine: ordinary text, as sharp as the rest of the page ---- */
export function makeLine(el){
  let key=null,cells=[];
  const line={
    get key(){return key;},
    set(letters){const k=letters.join('');if(k===key)return false;
      /* the dial changes letters one by one: keep the elements, change only what is new */
      const old=key===null?[]:[...key],same=old.length===letters.length&&letters.every((c,i)=>c.length===1&&(c===' ')===(old[i]===' '));key=k;
      if(same){for(const c of cells)if(letters[c.n]!==c.ch)c.e.textContent=c.ch=letters[c.n];line.fit();return true;}
      cells=[];
      el.replaceChildren(...letters.map((ch,n)=>{if(ch===' ')return' ';const e=document.createElement('i');e.textContent=ch;cells.push({e,ch,n,hot:false});return e;}));line.fit();return true;},
    /* long words in wide letters: smaller, so that two lines are always enough */
    fit(){for(let f=18;f>=11;f--){el.style.fontSize=f+'px';if(el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1)break;}},
    /* where each letter stands, from the middle of the text */
    spots(){const b=el.getBoundingClientRect(),X=b.left+b.width/2,Y=b.top+b.height/2;return{size:parseFloat(el.style.fontSize),at:cells.map(c=>{const r=c.e.getBoundingClientRect();return{ch:c.ch,n:c.n,x:r.left+r.width/2-X,y:r.top+r.height/2-Y};})};},
    mark(hot){cells.forEach((c,i)=>{const h=!!hot(i,c.n);if(h!==c.hot){c.hot=h;c.e.className=h?'hot':'';}});},
    near(x,y,r){let best=null;for(const c of cells){const b=c.e.getBoundingClientRect(),d=Math.hypot(b.left+b.width/2-x,(b.top+b.height/2-y)*.8);if(d<r){r=d;best=c.n;}}return best;}};
  return line;
}

/* ---- when the scrolling stops between two machines, the ring rolls on to the nearer one.
   The page itself is not scrolled. The next scroll in the same direction goes on from there ---- */
export function makeRest(){
  const near=g=>{if(g<.68)return g;if(g<holds(0)+.02)return holds(0)+.02;const q=at(g);return q.t===0?g:q.t<.5?leaves(q.j)-.004:holds(q.j+1)+.004;};
  let y=null,moved=-1e9,way=0,held=null;
  return {
    get resting(){return held!==null&&!way;},
    /* g: progress from the scroll, now: milliseconds, busy: a ride is under way */
    step(g,now,busy){
      if(y===null)y=scrollY;
      if(scrollY!==y||busy){if(scrollY!==y)way=Math.sign(scrollY-y);y=scrollY;moved=now;}
      if(now-moved>140){if(held===null||way)held=near(g);way=0;return held;}
      if(held!==null&&(way>0?g>=held||held<g:g<=held))held=null;
      return held!==null&&way?held:g;},
    get waiting(){return performance.now()-moved<220;}};
}
/* the machine whose words are shown at s, or -1 while two share the front */
export const frontOf=(s,rest)=>{if(s<(rest?.88:.86))return -1;const q=at(s);return q.t<=.2?q.j:q.t>=.8?Math.min(q.j+1,COUNT-1):-1;};

/* ---- quality on phones. Sharpness is never what gives way: effects go one by one, then the still page ---- */
export const SHARP=2;
export const PHONE_LEVELS=[
  {name:'plain steel, even pace',pace:true},
  {name:'plain steel'},
  {name:'no haze',fine:true},
  {name:'shadows only at rest',fine:true,haze:true},
  {name:'all effects',fine:true,haze:true,shadow:true}];
/* the even pace: a screen refresh that comes less than 20 ms after the last picture is left out, so 17 and 33 ms do not alternate.
   A picture that took longer is never held back. This level is only used when the one above needs more than 34 ms, so it is never slower */
export const holdBack=(level,since)=>!!PHONE_LEVELS[level].pace&&since<20;
/* the level to start with. cost(level): milliseconds for one picture of the heaviest place, measured while the page loads */
export async function firstLevel(cost){let l=4,ms=0;for(;l>0;l=l>2?2:l-1){ms=await cost(l);if(ms<(l>1?17:31))break;}return{level:l,ms};}
/* big screens in small tablets: a little less, still sharp */
export const sharpness=(w,h)=>Math.min(devicePixelRatio||1,Math.max(1.6,Math.min(SHARP,Math.sqrt(1.75e6/(w*h)))));

/* ---- #debug: three short lines over the top bar. The numbers come once every half second ---- */
export function makeDebug(read){
  const e=document.createElement('pre');e.className='debug';e.setAttribute('aria-hidden','true');document.body.append(e);
  const show=()=>{e.textContent=read().join('\n');};show();setInterval(show,500);
}
/* time on the graphics card, where the browser tells. Never waits for an answer: old questions are looked up later */
export function cardClock(gl){
  const x=gl.getExtension('EXT_disjoint_timer_query_webgl2'),asked=[],got=[];let open=null;
  return {known:!!x,
    begin(){if(x&&!open&&asked.length<4){open=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,open);}},
    end(){if(open){gl.endQuery(x.TIME_ELAPSED_EXT);asked.push(open);open=null;}
      while(asked.length&&gl.getQueryParameter(asked[0],gl.QUERY_RESULT_AVAILABLE)){const q=asked.shift();if(!gl.getParameter(x.GPU_DISJOINT_EXT))got.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q);if(got.length>30)got.shift();}},
    get ms(){return got.length?got.reduce((a,b)=>a+b,0)/got.length:null;}};
}
