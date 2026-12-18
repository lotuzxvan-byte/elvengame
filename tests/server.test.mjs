import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
test('Catholic hymn quiz stores bounded scores and appears in admin results',async()=>{
 const server=createApp({dbPath:':memory:',setupToken:'hymns-test-setup'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const player=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Hymns Test'})});const cookie=player.headers.get('set-cookie').split(';')[0];const post=(route,data)=>fetch(base+route,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(data)});
  const start=await post('/api/runs',{game:'hymns',difficulty:'traditional'});assert.equal(start.status,201);const run=await start.json();for(const result of [{score:401,firstTry:4,status:'completed'},{score:400,firstTry:5,status:'completed'},{score:400,firstTry:4,status:'won'}])assert.equal((await post('/api/runs/'+run.id+'/finish',result)).status,400);assert.equal((await post('/api/runs/'+run.id+'/finish',{score:400,firstTry:4,status:'completed'})).status,200);assert.equal((await post('/api/runs',{game:'hymns',difficulty:'library'})).status,400);
  assert.equal((await post('/api/admin/setup',{token:'hymns-test-setup',password:'hymns-unit-test-password'})).status,201);const login=await post('/api/admin/login',{password:'hymns-unit-test-password'});const adminCookie=login.headers.get('set-cookie').split(';')[0];const response=await fetch(base+'/api/admin/results?game=hymns',{headers:{Cookie:adminCookie}});assert.equal(response.status,200);const results=await response.json();assert.equal(results.summary.sessions,1);assert.equal(results.rows[0].game,'hymns');assert.equal(results.rows[0].total,4);assert.equal(results.rows[0].score,400);
  for(const file of ['index.html','data.js','hymns.js','hymns.css','audio/silent.mp3','audio/adeste-clue.mp3'])assert.equal((await fetch(base+'/hymns/'+file)).status,200);
 }finally{await new Promise(r=>server.close(r))}
});
test('Melody scores validate round counts, game difficulty and served assets',async()=>{
 const server=createApp({dbPath:':memory:',setupToken:'melody-test-setup'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const player=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Melody Test'})});const cookie=player.headers.get('set-cookie').split(';')[0];
  const post=(route,data)=>fetch(base+route,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(data)});
  for(const [difficulty,total] of [['easy',6],['normal',8]]){const start=await post('/api/runs',{game:'melody',difficulty});assert.equal(start.status,201);const run=await start.json();assert.equal((await post('/api/runs/'+run.id+'/finish',{score:total*100+1,firstTry:total,status:'completed'})).status,400);assert.equal((await post('/api/runs/'+run.id+'/finish',{score:total*100,firstTry:total+1,status:'completed'})).status,400);assert.equal((await post('/api/runs/'+run.id+'/finish',{score:total*100,firstTry:total,status:'won'})).status,400);assert.equal((await post('/api/runs/'+run.id+'/finish',{score:total*100,firstTry:total,status:'completed'})).status,200)}
  assert.equal((await post('/api/runs',{game:'melody',difficulty:'free'})).status,400);
  assert.equal((await post('/api/admin/setup',{token:'melody-test-setup',password:'melody-unit-test-password'})).status,201);
  const login=await post('/api/admin/login',{password:'melody-unit-test-password'});assert.equal(login.status,200);const adminCookie=login.headers.get('set-cookie').split(';')[0];
  const response=await fetch(base+'/api/admin/results?game=melody',{headers:{Cookie:adminCookie}});assert.equal(response.status,200);const results=await response.json();assert.equal(results.summary.sessions,2);assert.deepEqual(results.rows.map(r=>r.total).sort(),[6,8]);assert.ok(results.rows.every(r=>r.game==='melody'));
  for(const file of ['index.html','engine.js','melody.js','melody.css'])assert.equal((await fetch(base+'/melody/'+file)).status,200);
 }finally{await new Promise(r=>server.close(r))}
});
test('Mandarin sessions preserve language tags and reject invalid suffixes',async()=>{
 const server=createApp({dbPath:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const player=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Mandarin Test'})});const cookie=player.headers.get('set-cookie').split(';')[0];
  for(const difficulty of ['1:all:zh','2:keluarga:zh','3:sekolah:zh','1:all:en','1:all']){const response=await fetch(base+'/api/runs',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({game:'alphabet',difficulty})});assert.equal(response.status,201);const run=await response.json();assert.equal((await fetch(base+'/api/runs/'+run.id+'/finish',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({score:800,firstTry:8,status:'completed'})})).status,200)}
  for(const difficulty of ['1:all:xx','1:all:zh:en','4:all:zh'])assert.equal((await fetch(base+'/api/runs',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({game:'alphabet',difficulty})})).status,400);
  for(const file of ['mandarin.js','mandarin-audio.js','audio/zh-word-01.mp3','audio/zh-sentence-48.mp3'])assert.equal((await fetch(base+'/alphabet/'+file)).status,200);
 }finally{await new Promise(r=>server.close(r))}
});
test('runner difficulties coexist with historical adventure scores',async()=>{
 const server=createApp({dbPath:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const player=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Runner Test'})});const cookie=player.headers.get('set-cookie').split(';')[0];
  for(const difficulty of ['runner-santai','runner-normal','santai','waktu']){const response=await fetch(base+'/api/runs',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({game:'adventure',difficulty})});assert.equal(response.status,201);const run=await response.json();if(difficulty.startsWith('runner-'))assert.equal((await fetch(base+'/api/runs/'+run.id+'/finish',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({score:2901,status:'won'})})).status,400);assert.equal((await fetch(base+'/api/runs/'+run.id+'/finish',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({score:2900,status:'won'})})).status,200)}
  for(const file of ['index.html','runner.js','runner.css','runner-engine.js'])assert.equal((await fetch(base+'/adventure/'+file)).status,200);
 }finally{await new Promise(r=>server.close(r))}
});
test('prayer pages are public and not a score-bearing game',async()=>{
 const server=createApp({dbPath:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const crucifix=await fetch(base+'/assets/catholic-crucifix.svg');assert.equal(crucifix.status,200);assert.equal(crucifix.headers.get('content-type'),'image/svg+xml');
  for(const file of ['index.html','prayers.css','prayers.js','data.js','audio.js'])assert.equal((await fetch(base+'/prayers/'+file)).status,200);
  const audio=await fetch(base+'/prayers/audio/prayer-father.mp3');assert.equal(audio.status,200);assert.equal(audio.headers.get('content-type'),'audio/mpeg');assert.ok((await audio.arrayBuffer()).byteLength>1000);
  const player=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Prayer Test'})});const cookie=player.headers.get('set-cookie').split(';')[0];
  assert.equal((await fetch(base+'/api/runs',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({game:'prayers',difficulty:'joy'})})).status,400);
 }finally{await new Promise(r=>server.close(r))}
});
test('authentication, private results, score lifecycle and privacy',async()=>{
 const server=createApp({dbPath:':memory:',setupToken:'unit-test-setup-token'});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 async function call(route,method='GET',body,cookie='',origin=base){const response=await fetch(base+route,{method,headers:{Origin:origin,...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined,redirect:'manual'});const contentType=response.headers.get('content-type');return {status:response.status,body:contentType?.includes('json')?await response.json():await response.text(),cookie:response.headers.get('set-cookie')?.split(';')[0],headers:response.headers}}
 try{
  assert.equal((await call('/api/admin/results')).status,401);
  assert.equal((await call('/api/admin/export')).status,401);
  assert.equal((await call('/server.mjs')).status,404);
  assert.equal((await call('/data/elven.sqlite')).status,404);
  assert.equal((await call('/api/player','POST',{nickname:'Elven'},'','https://malicious.invalid')).status,403);
  assert.equal((await call('/api/admin/setup','POST',{token:'wrong',password:'a-valid-test-password'})).status,403);
  assert.equal((await call('/api/admin/setup','POST',{token:'unit-test-setup-token',password:'short'})).status,400);
  assert.equal((await call('/api/admin/setup','POST',{token:'unit-test-setup-token',password:'a-valid-test-password'})).status,201);
  assert.equal((await call('/api/admin/setup','POST',{token:'unit-test-setup-token',password:'other-password'})).status,409);
  assert.equal((await call('/api/admin/login','POST',{password:'wrong-password'})).status,401);
  let login=await call('/api/admin/login','POST',{password:'a-valid-test-password'}),adminCookie=login.cookie;assert.equal(login.status,200);assert.match(login.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);
  const p1=await call('/api/player','POST',{nickname:'Pemain Test'}),p2=await call('/api/player','POST',{nickname:'Pemain Test'});assert.equal(p1.status,201);assert.notEqual(p1.body.player.id,p2.body.player.id);
  assert.equal((await call('/api/player','POST',{nickname:'<script>alert(1)</script>'})).status,400);
  const update=await call('/api/player','POST',{nickname:'Panggilan Baru'},p1.cookie);assert.equal(update.body.player.id,p1.body.player.id);
  assert.equal((await call('/api/runs','POST',{game:'math',difficulty:'easy:mix'})).status,401);
  assert.equal((await call('/api/runs','POST',{game:'math',difficulty:'bad'},p1.cookie)).status,400);
  const run=await call('/api/runs','POST',{game:'math',difficulty:'easy:mix'},p1.cookie);assert.equal(run.status,201);const endpoint='/api/runs/'+run.body.id+'/finish';
  assert.equal((await call(endpoint,'POST',{score:1200,firstTry:12,status:'completed'},p2.cookie)).status,404);
  assert.equal((await call(endpoint,'POST',{score:1201,firstTry:12,status:'completed'},p1.cookie)).status,400);
  assert.equal((await call(endpoint,'POST',{score:1200,firstTry:13,status:'completed'},p1.cookie)).status,400);
  assert.equal((await call(endpoint,'POST',{score:1160,firstTry:11,status:'completed'},p1.cookie)).status,200);
  assert.equal((await call(endpoint,'POST',{score:1200,firstTry:12,status:'completed'},p1.cookie)).body.duplicate,true);
  const results=await call('/api/admin/results?game=math','GET',null,adminCookie);assert.equal(results.body.summary.sessions,1);assert.equal(results.body.rows[0].score,1160);assert.equal(results.body.clientReported,true);assert.equal(results.body.rows[0].nickname,'Panggilan Baru');assert.equal((await call('/api/admin/results?game=alphabet','GET',null,adminCookie)).body.summary.sessions,0);
  const csv=await call('/api/admin/export','GET',null,adminCookie);assert.equal(csv.status,200);assert.match(csv.body,/Panggilan Baru/);assert.equal((await call('/api/admin/results?from=bad','GET',null,adminCookie)).status,400);
  assert.equal((await call('/api/admin/password','POST',{oldPassword:'a-valid-test-password',password:'new-valid-test-password'},adminCookie)).status,200);
  assert.equal((await call('/api/admin/results','GET',null,adminCookie)).status,401);
  login=await call('/api/admin/login','POST',{password:'new-valid-test-password'});adminCookie=login.cookie;
  assert.equal((await call('/api/admin/results/'+run.body.id,'DELETE',null,adminCookie)).status,200);assert.equal((await call('/api/admin/results','GET',null,adminCookie)).body.summary.sessions,0);
  const r2=await call('/api/runs','POST',{game:'alphabet',difficulty:'3:sekolah:en'},p1.cookie);assert.equal(r2.status,201);await call('/api/runs/'+r2.body.id+'/finish','POST',{score:800,firstTry:8,status:'completed'},p1.cookie);
  assert.equal((await call('/api/admin/results?game=alphabet','GET',null,adminCookie)).body.rows[0].difficulty,'3:sekolah:en');
  assert.equal((await call('/api/player','DELETE',null,p1.cookie)).status,200);assert.equal((await call('/api/admin/results','GET',null,adminCookie)).body.summary.sessions,0);assert.equal((await call('/api/player','GET',null,p1.cookie)).body.player,null);
  assert.equal((await call('/api/admin/logout','POST',{},adminCookie)).status,200);assert.equal((await call('/api/admin/results','GET',null,adminCookie)).status,401);
 }finally{await new Promise(resolve=>server.close(resolve))}
});
test('login rate limiting',async()=>{const server=createApp({dbPath:':memory:',setupToken:'test'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;try{for(let n=0;n<16;n++){const response=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({password:'bad'})});assert.equal(response.status,n<15?401:429)}}finally{await new Promise(r=>server.close(r))}});
test('SQLite persists across restart without leaking data files',async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'elven-persist-'));const dbPath=path.join(dir,'scores.sqlite');let server;
 async function boot(){server=createApp({dbPath,setupToken:'test-persist-token'});await new Promise(r=>server.listen(0,'127.0.0.1',r));return 'http://127.0.0.1:'+server.address().port}
 try{let base=await boot();const response=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Persistensi'})});const p=await response.json();const cookie=response.headers.get('set-cookie').split(';')[0];await new Promise(r=>server.close(r));base=await boot();const res=await fetch(base+'/api/player',{headers:{Cookie:cookie}});assert.equal((await res.json()).player.id,p.player.id);assert.equal((await fetch(base+'/scores.sqlite')).status,404);await new Promise(r=>server.close(r));server=null}finally{if(server?.listening)await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true})}
});
test("Bible story sessions validate books and scores and serve narration",async()=>{
 const server=createApp({dbPath:":memory:",setupToken:"bible-test-only"});await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const base="http://127.0.0.1:"+server.address().port;
 async function call(route,body,cookie=""){return fetch(base+route,{method:body?"POST":"GET",headers:{Origin:base,"Content-Type":"application/json",Cookie:cookie},body:body?JSON.stringify(body):undefined});}
 try{
  const player=await call("/api/player",{nickname:"Bible Test"}),cookie=player.headers.get("set-cookie").split(";")[0];
  assert.equal((await call("/api/runs",{game:"bible",difficulty:"not-a-book"},cookie)).status,400);
  const start=await call("/api/runs",{game:"bible",difficulty:"mark"},cookie);assert.equal(start.status,201);const {id}=await start.json(),finish="/api/runs/"+id+"/finish";
  assert.equal((await call(finish,{score:201,firstTry:2,status:"completed"},cookie)).status,400);
  assert.equal((await call(finish,{score:200,firstTry:3,status:"completed"},cookie)).status,400);
  assert.equal((await call(finish,{score:200,firstTry:2,status:"completed"},cookie)).status,200);
  await call("/api/admin/setup",{token:"bible-test-only",password:"bible-test-password"});const login=await call("/api/admin/login",{password:"bible-test-password"});
  const results=await (await call("/api/admin/results?game=bible",null,login.headers.get("set-cookie").split(";")[0])).json();
  assert.equal(results.rows[0].difficulty,"mark");assert.equal(results.rows[0].total,2);assert.equal(results.rows[0].score,200);
  const audio=await call("/bible/audio/mark-1.mp3");assert.equal(audio.status,200);assert.equal(audio.headers.get("content-type"),"audio/mpeg");assert.ok((await audio.arrayBuffer()).byteLength>1000);
  assert.equal((await call("/bible/index.html")).status,200);
 }finally{await new Promise(resolve=>server.close(resolve))}
});
test('new episode IDs coexist with historical book IDs',async()=>{
 const server=createApp({dbPath:':memory:'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const player=await fetch(base+'/api/player',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({nickname:'Episode Test'})});const cookie=player.headers.get('set-cookie').split(';')[0];
  for(const difficulty of ['jesus-birth','jesus-risen','mark']){const run=await fetch(base+'/api/runs',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({game:'bible',difficulty})});assert.equal(run.status,201)}
 }finally{await new Promise(r=>server.close(r))}
});
test('Knowledge quiz validates themes, scores, static files and admin results',async()=>{
 const server=createApp({dbPath:':memory:',setupToken:'knowledge-test'});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const post=(route,data,cookie='')=>fetch(base+route,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(data)});
 try{
  const player=await post('/api/player',{nickname:'Penjelajah'}),cookie=player.headers.get('set-cookie').split(';')[0];
  assert.equal((await post('/api/runs',{game:'knowledge',difficulty:'invalid'},cookie)).status,400);
  for(const difficulty of ['mix','animals','nature','body','daily']){
   const start=await post('/api/runs',{game:'knowledge',difficulty},cookie);assert.equal(start.status,201);const {id}=await start.json();
   for(const result of [{score:801,firstTry:8,status:'completed'},{score:800,firstTry:9,status:'completed'},{score:800,firstTry:8,status:'won'}])assert.equal((await post('/api/runs/'+id+'/finish',result,cookie)).status,400);
   assert.equal((await post('/api/runs/'+id+'/finish',{score:800,firstTry:8,status:'completed'},cookie)).status,200);
  }
  await post('/api/admin/setup',{token:'knowledge-test',password:'knowledge-test-password'});const login=await post('/api/admin/login',{password:'knowledge-test-password'});const result=await (await fetch(base+'/api/admin/results?game=knowledge',{headers:{Cookie:login.headers.get('set-cookie').split(';')[0]}})).json();assert.equal(result.rows.length,5);assert.ok(result.rows.every(row=>row.total===8&&row.score===800));
  for(const file of ['index.html','data.js','knowledge.js','knowledge.css'])assert.equal((await fetch(base+'/knowledge/'+file)).status,200);
 }finally{await new Promise(r=>server.close(r))}
});
