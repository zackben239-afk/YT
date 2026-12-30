import http from 'node:http';
import fs from 'node:fs';
import proxy from './api/proxy.js';
const assets=new Map();
for(const name of ['vidaa.html','index.html','index.js','icon.png','largeIcon.png','manifest.json','sw.js','webOSUserScripts/userScript.js']){
 const ext=name.split('.').pop();
 assets.set('/'+name,[fs.readFileSync('public/'+name),({html:'text/html; charset=utf-8',js:'application/javascript',png:'image/png',json:'application/json'})[ext]]);
}
http.createServer(async(req,res)=>{
 try{
 const p=req.url.split('?')[0];
 if(p==='/health'){res.end('OK');return}
 if(p==='/'){res.writeHead(302,{Location:'/unlock'});res.end();return}
 if(assets.has(p)){const [data,type]=assets.get(p);res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);return}
 if(p.startsWith('/installer/')||p.startsWith('/webOSUserScripts/')){res.writeHead(404);res.end();return}
 await proxy(req,res);
 }catch{if(!res.headersSent)res.writeHead(502);res.end('Kunde inte nå tjänsten.')}
}).listen(Number(process.env.PORT||10000),'0.0.0.0');
