import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
const ownerEmail='owner@example.test';
const locations=JSON.parse(readFileSync(new URL('./locations.json',import.meta.url)));
const src=readFileSync(new URL('./worker.mjs',import.meta.url),'utf8').replace('/* LOCATIONS */ null',JSON.stringify(locations)).replace("/* OWNER_HASH */ ''",JSON.stringify(createHash('sha256').update(ownerEmail).digest('hex')));
const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
const host='https://api.example.test';
const origin='https://anymuzzops.github.io';
const data={handle:'prueba.local',name:'Taller de prueba',tagline:'Objetos artesanales',description:'Hecho a mano en Chile.',primaryCategory:'artesania',regionId:'online',commune:'Atención online',website:'ia-bcm.pages.dev',cover:'',consent:true,featured:true,hours:['Lunes a viernes: 09:00 a 18:00','Sábado: 10:00 a 14:00'],deliveryStatus:'physical',delivery:['domicilio','envio'],deliveryDetails:'Envíos por pagar a todo Chile.'};
const headers={Origin:origin,'Content-Type':'application/json'};
const auth={'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':ownerEmail,Origin:host};
const sqlite=new DatabaseSync(':memory:');
for(const migration of ['0000_submissions.sql','0001_admin_tokens.sql','0002_feedback.sql'])for(const sql of readFileSync(new URL('./drizzle/'+migration,import.meta.url),'utf8').split('--> statement-breakpoint'))sqlite.exec(sql);
const DB={prepare(sql){const st=sqlite.prepare(sql);const wrap=(...args)=>({first:async()=>st.get(...args),all:async()=>({results:st.all(...args)}),run:async()=>({meta:{changes:st.run(...args).changes}})});return {...wrap(),bind:(...args)=>wrap(...args)}},async batch(actions){const results=[];sqlite.exec('BEGIN');try{for(const a of actions)results.push(await a.run());sqlite.exec('COMMIT');return results}catch(e){sqlite.exec('ROLLBACK');throw e}}};
const call=(path,options)=>worker.fetch(new Request(host+path,options),{DB});
test('API stores a real pending record, rejects duplicates, requires owner moderation, publishes after approval',async()=>{
 const pre=await call('/api/submissions',{method:'OPTIONS',headers:{Origin:origin}});assert.equal(pre.status,204);assert.equal(pre.headers.get('Access-Control-Allow-Origin'),origin);
 const bad=await call('/api/submissions',{method:'POST',headers,body:JSON.stringify({...data,consent:false})});assert.equal(bad.status,400);
 const forbidden=await call('/api/submissions',{method:'POST',headers:{...headers,Origin:'https://evil.test'},body:JSON.stringify(data)});assert.equal(forbidden.status,403);
 const badDelivery=await call('/api/submissions',{method:'POST',headers,body:JSON.stringify({...data,delivery:[]})});assert.equal(badDelivery.status,400);
 const badHours=await call('/api/submissions',{method:'POST',headers,body:JSON.stringify({...data,hours:['x'.repeat(121)]})});assert.equal(badHours.status,400);
 const badUrl=await call('/api/submissions',{method:'POST',headers,body:JSON.stringify({...data,website:'javascript:alert(1)'})});assert.equal(badUrl.status,400);
 const result=await call('/api/submissions',{method:'POST',headers,body:JSON.stringify(data)});assert.equal(result.status,201);
 const receipt=await result.json();assert.equal(receipt.status,'pending');
 const duplicate=await call('/api/submissions',{method:'POST',headers,body:JSON.stringify(data)});assert.equal(duplicate.status,409);
 assert.deepEqual((await (await call('/api/catalog')).json()).businesses,[]);
 const noAccess=await call('/admin',{headers:{'oai-authenticated-user-id':'someone','oai-authenticated-user-email':'wrong@test'}});assert.equal(noAccess.status,403);
 const list=await call('/admin',{headers:auth});assert.equal(list.status,200);const markup=await list.text();assert.match(markup,/Taller de prueba/);assert.match(markup,/Lunes a viernes/);assert.match(markup,/Despacho a domicilio/);const csrf=markup.match(/name="csrf" value="([^"]+)"/)[1];
 const missingToken=await call('/admin',{method:'POST',headers:auth,body:new URLSearchParams({id:receipt.id,decision:'published'})});assert.equal(missingToken.status,403);
 const wrongUser=await call('/admin',{method:'POST',headers:{...auth,'oai-authenticated-user-id':'different'},body:new URLSearchParams({id:receipt.id,decision:'published',csrf})});assert.equal(wrongUser.status,403);
 // The actual reverse proxy can supply a null or external Origin, not the worker URL.
 const approved=await call('/admin',{method:'POST',headers:{...auth,Origin:'null'},body:new URLSearchParams({id:receipt.id,decision:'published',csrf})});assert.equal(approved.status,303);assert.equal(approved.headers.get('Location'),'/admin');
 const replay=await call('/admin',{method:'POST',headers:auth,body:new URLSearchParams({id:receipt.id,decision:'published',csrf})});assert.equal(replay.status,403);
 const published=(await (await call('/api/catalog')).json()).businesses;assert.equal(published.length,1);assert.equal(published[0].handle,data.handle);assert.equal(published[0].name,data.name);assert.equal(published[0].website,'https://ia-bcm.pages.dev/');assert.deepEqual(published[0].delivery,data.delivery);assert.deepEqual(published[0].hours,data.hours);assert.equal(published[0].deliveryDetails,data.deliveryDetails);
});

test('public receives comments, only owner reads the feedback, markup is escaped',async()=>{
 const body=JSON.stringify({comment:'Quisiera <b>más filtros</b>',honeypot:''});
 const blocked=await call('/api/feedback',{method:'POST',headers:{...headers,Origin:'https://other.example'},body});assert.equal(blocked.status,403);
 const invalid=await call('/api/feedback',{method:'POST',headers,body:JSON.stringify({comment:'a'})});assert.equal(invalid.status,400);
 const accepted=await call('/api/feedback',{method:'POST',headers,body});assert.equal(accepted.status,201);assert.equal((await accepted.json()).status,'received');
 const anonymous=await call('/admin');assert.equal(anonymous.status,401);assert.doesNotMatch(await anonymous.text(),/más filtros/);
 const ownerPage=await call('/admin',{headers:auth});const markup=await ownerPage.text();assert.match(markup,/Comentarios y sugerencias/);assert.match(markup,/Quisiera &lt;b&gt;más filtros&lt;\/b&gt;/);
 const catalog=await call('/api/catalog');assert.doesNotMatch(await catalog.text(),/más filtros/);
});
