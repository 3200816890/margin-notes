'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
require('./build.cjs');
const root = path.join(__dirname,'dist');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.pdf':'application/pdf','.xml':'application/rss+xml; charset=utf-8'};
const port = Number(process.env.PORT || 4173);
const server = http.createServer((req,res)=>{
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405,{Allow:'GET, HEAD'}).end();
    return;
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  if (pathname.includes('\0') || pathname.includes('\\') || pathname.includes(':')) { res.writeHead(400).end(); return; }
  const filename=path.resolve(root,'.'+(pathname.endsWith('/') ? pathname+'index.html' : pathname));
  const relative=path.relative(root,filename);
  if (relative.startsWith('..') || path.isAbsolute(relative)) { res.writeHead(404).end(); return; }
  fs.readFile(filename,(error,data)=>{
    if (error) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':mime[path.extname(filename)] || 'application/octet-stream','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD' ? undefined : data);
  });
});
server.listen(port,'127.0.0.1',()=>console.log(`本地预览 http://127.0.0.1:${server.address().port}/`));
