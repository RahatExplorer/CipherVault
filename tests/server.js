/* the folder as a site, as the host gives it: the redirects of vercel.json, and no short addresses */
const http=require('http'),fs=require('fs'),path=require('path'),ROOT=path.resolve(__dirname,'..');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
exports.start=(port=0)=>new Promise((done,fail)=>{const s=http.createServer((q,r)=>{
  const go=JSON.parse(fs.readFileSync(path.join(ROOT,'vercel.json'))).redirects.find(x=>x.source===q.url.split('?')[0]);if(go){r.writeHead(go.permanent?308:307,{location:go.destination}).end();return;}
  let f;try{f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));}catch{r.writeHead(400).end();return;}
  if(f!==ROOT&&!f.startsWith(ROOT+path.sep)){r.writeHead(403).end();return;}
  if(f.endsWith(path.sep)||f===ROOT)f=path.join(f,'index.html');
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end('not found');return;}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'}).end(d);});});
  s.on('error',fail);s.listen(port,'127.0.0.1',()=>done(s));});
if(require.main===module)exports.start(+process.argv[2]||4321).then(s=>console.log(`http://localhost:${s.address().port}`));
