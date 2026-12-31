import test from 'node:test';
import assert from 'node:assert/strict';
import {mayPublish,parseIssue,upsert} from './catalog-admin.mjs';
const good={handle:'negocio.real',name:'Nombre de prueba',tagline:'Productos hechos a mano',description:'Descripción pública de pruebas.',primaryCategory:'artesania',regionId:'online',commune:'Atención online',website:'https://example.com',cover:'',featured:true,consent:true};
const body=x=>'<!-- VITRINEA_CATALOG_V1 -->\n```json\n'+JSON.stringify(x)+'\n```';
test('Solo propietario puede publicar al abrir o autorizar con etiqueta',()=>{
 const e={action:'opened',issue:{title:'Vitrinea: negocio.real',user:{login:'owner'}}};
 assert.equal(mayPublish(e,'owner','owner'),true);
 assert.equal(mayPublish(e,'intruso','owner'),false);
 assert.equal(mayPublish({...e,issue:{...e.issue,user:{login:'otro'}}},'owner','owner'),false);
 assert.equal(mayPublish({...e,action:'labeled',label:{name:'publicar-vitrina'}},'owner','owner'),true);
 assert.equal(mayPublish({...e,action:'labeled',label:{name:'publicar-vitrina'}},'otro','owner'),false);
});
test('Valida una solicitud y normaliza Instagram',()=>assert.equal(parseIssue(body(good)).instagram,'https://www.instagram.com/negocio.real/'));
test('Rechaza datos y enlaces peligrosos',()=>{
 for(const x of [{...good,website:'javascript:alert(1)'},{...good,regionId:'otro'},{...good,primaryCategory:'inventada'},{...good,handle:'p'},{...good,cover:'http://example.com'},{...good,ownerId:'fraude'},{...good,consent:false}])assert.throws(()=>parseIssue(body(x)));
});
test('Alta y actualización idempotente conservan una sola ficha',()=>{
 const a=parseIssue(body(good));let rows=upsert([],a,'2026-12-31T00:00:00Z');
 rows=upsert(rows,{...a,name:'Nombre corregido'},'2027-01-01T00:00:00Z');
 assert.equal(rows.length,1);assert.equal(rows[0].name,'Nombre corregido');assert.equal(rows[0].createdAt,'2026-12-31T00:00:00Z');
});
