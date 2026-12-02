'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),B=require('./public/game.js');
const rooms=new Map(),PUBLIC=path.join(__dirname,'public');
const token=()=>crypto.randomBytes(24).toString('hex');
const name=v=>String(v||'').trim().slice(0,25)||'Músic';
function code(){let c;do{c=crypto.randomBytes(4).toString('hex').slice(0,6).toUpperCase()}while(rooms.has(c));return c}
function find(c){const r=rooms.get(String(c||'').toUpperCase());if(!r)throw Error('La sala no existeix o ha caducat.');r.touched=Date.now();return r}
function auth(r,t){let i=r.members.findIndex(m=>m.token===t&&!m.bot);if(i<0)throw Error('Sessió no vàlida.');return i}
function status(r,i){return {code:r.code,pace:r.pace,host:i===0,me:i,members:r.members.map(m=>({name:m.name,bot:m.bot})),game:r.game?B.view(r.game,i):null}}
function schedule(r){if(r.timer||!r.game)return;const s=r.game;let delay,action,timing=B.pace(r.pace);if(s.phase==='bid'&&s.players.some(p=>p.bot&&p.bid===null)){delay=timing.bid;action=()=>{s.players.forEach((p,i)=>{if(p.bot&&p.bid===null&&s.phase==='bid')B.bid(s,i,B.botBid(s,i))})}}else if(s.phase==='play'&&s.players[s.turn].bot){delay=timing.play;action=()=>{let i=s.turn,e=B.botPlay(s,i);B.play(s,i,e.id,e.mode)}}else if(s.phase==='trickEnd'){delay=timing.trick;action=()=>B.advance(s)}else return;r.timer=setTimeout(()=>{r.timer=null;try{action();schedule(r)}catch(e){console.error(e)}},delay);r.timer.unref()}
function dispatch(a){if(a.action==='create'){if(rooms.size>=500)throw Error('Servidor ple.');let c=code(),t=token(),r={code:c,members:[{name:name(a.name),token:t,bot:false}],game:null,pace:"pausat",touched:Date.now(),timer:null};rooms.set(c,r);return {token:t,...status(r,0)}}if(a.action==='join'){let r=find(a.code);if(r.game||r.members.length>=6)throw Error('Sala plena o partida començada.');let t=token();r.members.push({name:name(a.name),token:t,bot:false});return {token:t,...status(r,r.members.length-1)}}let r=find(a.code),i=auth(r,a.token),s=r.game;
if(a.action==='state')return status(r,i);
if(a.action==='pace'){if(i!==0||s||!['rapid','pausat','lent'].includes(a.pace))throw Error('Ritme no vàlid.');r.pace=a.pace}
else if(a.action==='addBot'){if(i!==0||s||r.members.length>=6)throw Error('No es pot afegir un bot.');r.members.push({name:'Bot '+(r.members.filter(m=>m.bot).length+1),bot:true})}
else if(a.action==='start'){if(i!==0||s||r.members.length<2)throw Error('Calen almenys dos jugadors.');r.game=B.make(r.members);B.start(r.game)}
else if(a.action==='bid'){if(!s)throw Error('Encara no ha començat.');B.bid(s,i,a.bid)}
else if(a.action==='play'){if(!s)throw Error('Encara no ha començat.');B.play(s,i,a.id,a.mode)}
else if(a.action==='next'){if(i!==0||!s)throw Error('Només pot continuar qui ha creat la sala.');B.start(s)}
else throw Error('Acció desconeguda.');schedule(r);return status(r,i)}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.pdf':'application/pdf','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');let u;try{u=new URL(req.url,'http://localhost')}catch{return res.writeHead(400).end()}
if(u.pathname==='/api'&&req.method==='POST'){let chunks=[],size=0;req.on('data',c=>{size+=c.length;if(size>8192)req.destroy();else chunks.push(c)});req.on('end',()=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');try{let out=dispatch(JSON.parse(Buffer.concat(chunks).toString()));res.end(JSON.stringify(out))}catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}});return}
if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();let p;try{p=path.resolve(PUBLIC,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname))}catch{return res.writeHead(400).end()}if(!p.startsWith(PUBLIC+path.sep))return res.writeHead(403).end();fs.stat(p,(e,st)=>{if(e||!st.isFile())return res.writeHead(404).end('No trobat');res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.setHeader('Content-Length',st.size);if(p.endsWith('.webp'))res.setHeader('Cache-Control','public, max-age=86400');if(req.method==='HEAD')return res.end();fs.createReadStream(p).pipe(res)})});
setInterval(()=>{let now=Date.now();for(let [c,r] of rooms)if(now-r.touched>12*3600e3){clearTimeout(r.timer);rooms.delete(c)}},60000).unref();
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('BANDidos: http://localhost:'+(process.env.PORT||3000)));
