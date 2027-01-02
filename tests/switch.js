/* The switch to the new pages:  node switch.js files | addresses 360 717 | links 1440 900 | back 360 717 [firefox | webkit] */
const BASE=(require('./base'),process.env.BASE),fs=require('fs'),path=require('path'),ROOT=path.resolve(__dirname,'..');
const {launch:chrome,ok}=require('./home/lib'),launch=()=>engine?require('playwright-core')[engine].launch():chrome();const TOOLS=['hashing','encoder','aes','ciphers','passwords','rsa'],LEARN=['hashing','encoding','symmetric','publickey','ciphers','passwords','golden'],PAGES=['index','toolkit','breach','learn'];
const SITE='https://cipher-vault-vert.vercel.app/',read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
/* [address, where it ends, what must be on screen there] */
const MAP=[['/','/','#msg'],['/index.html','/index.html','#msg'],['/index.html#features','/index.html#privacy','#privacy'],['/#features','/#privacy','#privacy'],['/index.html#explore','/index.html#tools','#tools'],['/index.html#orbital','/index.html#tools','#tools'],['/index.html#how','/learn.html#symmetric','#symmetric'],['/index.html#privacy','/index.html#privacy','#privacy'],
  ['/toolkit.html','/toolkit.html','#hashing'],['/toolkit.html#nothing','/toolkit.html#nothing','#hashing'],...TOOLS.map(t=>['/toolkit.html#'+t,'/toolkit.html#'+t,'#'+t]),['/toolkit.html#breach','/breach.html','#br-pass'],['/breach.html','/breach.html','#br-pass'],
  ['/learn.html','/learn.html','h1'],...LEARN.map(t=>['/learn.html#'+t,'/learn.html#'+t,'#'+t]),
  ...['','.html'].flatMap(e=>[['/home-next'+e,'/','#msg'],['/home-next'+e+'#privacy','/#privacy','#privacy'],['/toolkit-next'+e,'/toolkit.html','#hashing'],['/toolkit-next'+e+'#aes','/toolkit.html#aes','#aes'],['/toolkit-next'+e+'#breach','/breach.html','#br-pass'],['/breach-next'+e,'/breach.html','#br-pass']]),
  ['/chamber-still.html#aes','/chamber-still.html#aes','#aes'],['/og-image.png','/og-image.png','img']];
const [part,w=1440,h=900,engine='']=process.argv.slice(2),N=(engine&&engine+' ')+w+' ';
/* a picture opened alone has no icon, so the browser asks for favicon.ico, as it did before */
const open=async(b,o={})=>{const p=await(await b.newContext({viewport:{width:+w,height:+h},...(+w<700?{isMobile:engine!=='firefox',hasTouch:true,deviceScaleFactor:2}:{}),...o})).newPage();p.bad=[];
  p.on('pageerror',e=>p.bad.push('error '+e.message));p.on('console',m=>m.type()==='error'&&!(/og-image/.test(p.url())&&/favicon\.ico$/.test(m.location().url))&&p.bad.push('console '+m.text().slice(0,160)));p.on('response',r=>r.status()>=400&&p.bad.push(r.status()+' '+r.url()));p.on('requestfailed',r=>!/ABORTED|cancelled/.test(r.failure()?.errorText)&&p.bad.push('lost '+r.url()));return p;};
const at=p=>p.url().replace(BASE,'');
/* on screen: its start is in view, or it covers the middle */
const seen=(p,s)=>p.waitForFunction(s=>[...document.querySelectorAll(s)].some(e=>{const r=e.getBoundingClientRect();return e.checkVisibility({visibilityProperty:true})&&r.height>0&&(r.top>=-2&&r.top<innerHeight*.8||r.top<innerHeight/2&&r.bottom>innerHeight/2);}),s,{timeout:12000}).then(()=>true,()=>false);
const parts={
async files(){const V=JSON.parse(read('vercel.json')),ign=read('.vercelignore').split(/\r?\n/);ok('the old pages and the tests stay off the site',ign.includes('old/')&&ign.includes('tests/'));
  ok('six redirects, none that browsers remember',V.redirects.length===6&&V.redirects.every(r=>r.permanent===false));
  for(const f of PAGES){const s=read(f+'.html'),url=SITE+(f==='index'?'':f+'.html'),csp=s.match(/Content-Security-Policy" content="([^"]*)"/)?.[1]??'',net=csp.match(/connect-src ([^;]*)/)?.[1];
    ok(f+': canonical and share address',s.includes(`rel="canonical" href="${url}"`)&&s.includes(`property="og:url" content="${url}"`)&&s.includes('og:image"')&&!/noindex/.test(s));
    ok(f+': network rule',net===(f==='breach'?'https://api.pwnedpasswords.com/range/':"'none'")&&csp.includes("form-action 'none'")&&csp.includes("base-uri 'none'")&&(f==='learn'||csp.startsWith("default-src 'none'; script-src 'self'; style-src 'self'")),csp);
    const left=s.replace(/data-next|assets\/(home|toolkit)-next|docs\/(home|toolkit)-next/g,'');ok(f+': nothing says or links to next or old',!/-next|old\/|noindex/.test(left));}
  /* every file a page or its scripts and styles name is there, and none of them is in old/ */
  const todo=PAGES.map(f=>f+'.html'),done=new Set(),lost=[];while(todo.length){const f=todo.pop();if(done.has(f))continue;done.add(f);if(!fs.existsSync(path.join(ROOT,f))){lost.push(f);continue;}if(!/\.(html|js|css)$/.test(f)||/vendor/.test(f))continue;const s=read(f),dir=path.posix.dirname(f);
    for(const m of s.matchAll(/assets\/[\w./-]+\.\w+/g))if(fs.existsSync(path.join(ROOT,m[0])))todo.push(m[0]);   // also srcset, and paths in a script
    if(s.includes("stills/aes${open?'-open':''}.jpg"))todo.push('assets/home-next/stills/aes.jpg','assets/home-next/stills/aes-open.jpg');
    for(const m of s.matchAll(/(?:src|href)="([^"#:?]+)(?:#[^"]*)?"/g))if(f.endsWith('html'))todo.push(path.posix.join(dir,m[1]));if(f.endsWith('js'))for(const m of s.matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g))todo.push(path.posix.join(dir,m[1]));if(f.endsWith('css'))for(const m of s.matchAll(/url\(['"]?([^'")#:]+)['"]?\)/g))todo.push(path.posix.join(dir,m[1]));}
  ok(done.size+' files named, all there',!lost.length,lost);
  /* what the site gets: every file here, also those git does not know, without those of .vercelignore. Git reads that list the same way */
  const git=(...a)=>require('child_process').execFileSync('git',['-C',ROOT,'ls-files','-z',...a],{encoding:'utf8',maxBuffer:1e8}).split('\0').filter(Boolean),off=new Set([...git('-ci','--exclude-from=.vercelignore'),...git('-oi','--exclude-from=.vercelignore')]),out=[...new Set([...git('-c'),...git('-o')])].filter(f=>!off.has(f)&&fs.existsSync(path.join(ROOT,f)));
  ok('no page uses a file that stays off the site',![...done].some(f=>off.has(f)),[...done].filter(f=>off.has(f)));
  const more=out.filter(f=>!done.has(f)&&!/^(vercel\.json|\.vercelignore|\.gitignore|og-image\.png)$|LICENSE\.txt$/.test(f));ok(out.length+' files for the site: what the pages use, licences, the share picture and settings',!more.length,more);if(process.argv[3]==='list')console.log(out.join('\n'));},
async addresses(){const b=await launch(),q=[...MAP];
  await Promise.all([0,1].map(async()=>{while(q.length){const [a,z,s]=q.shift(),p=await open(b);await p.goto(BASE+a);const see=await seen(p,s),u=at(p);ok(`${N}${a} leads to ${z}`,u===z&&see&&!p.bad.length,JSON.stringify([u,see,...p.bad]));
    /* a smooth scroll ends first: WebKit forgets the place when it is reloaded on the way */
    await p.evaluate(async()=>{let y=-1,n=0;while(n<4){n=scrollY===y?n+1:0;y=scrollY;await new Promise(r=>setTimeout(r,80));}});
    await p.reload();const again=await seen(p,s);ok(`${N}${a} after a reload`,at(p)===z&&again&&!p.bad.length,[at(p),again,...p.bad]);await p.context().close();}}));
  const p=await open(b);const r=await p.request.get(BASE+'/home-next',{maxRedirects:0});ok(N+'the redirect is a temporary one',r.status()===307);for(const a of ['/toolkit','/news.html','/nope'])ok(N+a+' is missing, as before',(await p.request.get(BASE+a)).status()===404);await b.close();},
async links(){const b=await launch(),all=new Map(),words=[];for(const f of PAGES){const p=await open(b);await p.goto(BASE+'/'+f+'.html');await p.waitForTimeout(1500);if(f==='learn'&&+w<700){await p.tap('#menuBtn');await p.waitForTimeout(600);}
    for(const x of await p.$$eval('a[href]',l=>l.map(a=>a.href)))all.set(x,[...(all.get(x)||[]),f]);const t=await p.evaluate(()=>document.body.innerText+' '+document.title);if(/-next|old toolkit|old page|first version/i.test(t))words.push(f);ok(N+f+': no errors, nothing missing',!p.bad.length,p.bad);await p.context().close();}
  ok(N+'no page says next or old',!words.length,words);const own=[...all.keys()].filter(x=>x.startsWith(BASE)),q=[...own],bad=[];ok(N+'no link to next or old',!own.some(x=>/-next|\/old\//.test(x)),own);
  await Promise.all([0,1].map(async()=>{while(q.length){const x=q.shift(),p=await open(b),u=new URL(x);await p.goto(x);const id=u.hash.slice(1),s=id?'#'+id:{'/breach.html':'#br-pass','/toolkit.html':'#hashing','/learn.html':'h1'}[u.pathname]||'#msg';
    const there=id&&/index|\/$/.test(u.pathname)&&/^(tool-|hashing|encoder|aes|ciphers|passwords|rsa|chamber)/.test(id)?await p.$(s):await seen(p,s);if(!there||p.bad.length||p.url()!==x)bad.push([x,all.get(x).join(),!!there,p.url(),...p.bad]);await p.context().close();}}));
  ok(`${N}${own.length} different links between the pages, all arrive`,!bad.length,JSON.stringify(bad));console.log('to other sites:',[...all.keys()].filter(x=>!x.startsWith(BASE)).join(' '));await b.close();},
async back(){const b=await launch(),p=await open(b,{reducedMotion:'reduce'}),go=async(n,z,s)=>{const see=await seen(p,s);ok(N+n,at(p)===z&&see,[at(p),see]);};
  await p.goto(BASE+'/');await p.click('#aes a.btn.main');await go('home to AES','/toolkit.html#aes','#aes-text');await p.click('.names a[href="breach.html"]');await go('to Breach Check','/breach.html','#br-pass');await p.click('.foot a[href="index.html#privacy"]');await go('to privacy','/index.html#privacy','#privacy');
  await p.goBack();await go('Back to Breach Check, where it was left','/breach.html','.foot,#br-pass');await p.goBack();await go('Back to AES','/toolkit.html#aes','#aes-text');await p.goBack();await seen(p,'#aes');ok(N+'Back to the home page',at(p)==='/',at(p));await p.goForward();await go('Forward to AES','/toolkit.html#aes','#aes-text');
  await p.goto(BASE+'/learn.html');for(const [a,z,s] of [['/toolkit.html#breach','/breach.html','#br-pass'],['/index.html#how','/learn.html#symmetric','#symmetric'],['/index.html#features','/index.html#privacy','#privacy'],['/home-next.html','/','#msg'],['/toolkit-next.html#rsa','/toolkit.html#rsa','#rsa']]){await p.goto(BASE+'/learn.html#golden');await p.waitForTimeout(150);
    await p.evaluate(u=>{location.href=u;},a);await p.waitForURL(BASE+z);await go(a+' from a link',z,s);await p.goBack();await p.waitForTimeout(300);ok(N+a+': one Back leaves it',at(p)==='/learn.html#golden',at(p));}
  ok(N+'no errors on the way',!p.bad.length,p.bad);await b.close();}};
parts[part]().then(()=>process.exit(0)).catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
