// Build replaces these literals from locations.json and private administrator configuration.
const LOCATIONS = /* LOCATIONS */ null;
const OWNER_HASH = /* OWNER_HASH */ '';
const FRONTENDS = new Set(['https://anymuzzops.github.io','https://vitrineachile.pages.dev']);
const FRONTEND_URL = 'https://vitrineachile.pages.dev/';
const MAX_BODY=400_000;
function cors(req) {
  const origin=req.headers.get('Origin');
  return FRONTENDS.has(origin)?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}:{};
}
function json(req, body, status=200) {
  return Response.json(body,{status,headers:{...cors(req),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
function html(body,status=200) {
  return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Vitrinea · Administración</title><style>body{font:16px system-ui;background:#efe6d6;color:#24231f;max-width:800px;margin:0 auto;padding:24px}h1,h2{line-height:1.1}article{background:#fff;border:1px solid #dcd1be;border-radius:16px;padding:20px;margin:12px 0;overflow-wrap:anywhere}img{max-width:260px;max-height:190px;object-fit:contain;border-radius:10px}a{color:#8f452f}button{font:inherit;border:0;border-radius:8px;padding:10px 16px;background:#1f5c45;color:#fff;cursor:pointer}button[value=rejected]{background:#a8553a}form{display:flex;gap:8px;flex-wrap:wrap}small{color:#5e5a50}</style><main>'+body+'</main></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src https: data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer'}});
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function owner(req) {
  const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  const id=req.headers.get('oai-authenticated-user-id');
  if(!email||!id||!OWNER_HASH)return false;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email));
  return [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('')===OWNER_HASH;
}
function string(value, name, min, max) {
  if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)throw Error('Revisa '+name+'.');
  return value.trim();
}
function url(value,name,max) {
  if(value===''||value==null)return '';
  let u;try{const raw=string(value,name,1,max);if(/\s/.test(raw))throw Error();u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw)?raw:'https://'+raw)}catch{throw Error('Revisa '+name+'.')}
  if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||u.hostname.startsWith('.')||u.hostname.endsWith('.'))throw Error('Usa un enlace HTTPS público para '+name+'.');
  return u.href;
}
function imageValue(value,name,max){
 if(value==null||value==='')return '';
 if(typeof value!=='string')throw Error('Revisa '+name+'.');
 if(!value.startsWith('data:'))return url(value,name,1000);
 if(value.length>max||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(value))throw Error('La '+name+' no tiene un formato JPEG válido o supera el tamaño permitido.');
 let raw;try{raw=atob(value.split(',')[1])}catch{throw Error('Archivo de imagen inválido.')}
 if(raw.charCodeAt(raw.length-2)!==255||raw.charCodeAt(raw.length-1)!==217)throw Error('Archivo JPEG incompleto.');
 return value;
}
export function validate(p,locations=LOCATIONS) {
  if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Ficha inválida.');
  const handle=string(p.handle,'Instagram',1,30).toLowerCase();
  if(!/^[a-z0-9._]{1,30}$/.test(handle)||handle.includes('..')||handle.startsWith('.')||handle.endsWith('.')||['p','reel','reels','stories','explore','accounts','direct'].includes(handle))throw Error('Perfil de Instagram inválido.');
  if(!locations.categories.includes(p.primaryCategory)||!Object.hasOwn(locations.regions,p.regionId)||!locations.regions[p.regionId].includes(p.commune))throw Error('Categoría o ubicación inválida.');
  if(p.consent!==true||typeof p.featured!=='boolean')throw Error('Confirma la autorización de publicación.');
  if(p.honeypot)throw Error('Solicitud inválida.');
  const cover=imageValue(p.cover,'portada',230000);
  const logo=imageValue(p.logo,'foto de perfil',120000);
  const deliveryStatus=p.deliveryStatus??'unspecified';
  if(!['unspecified','physical','digital','not_offered'].includes(deliveryStatus))throw Error('Modalidad de entrega inválida.');
  const delivery=p.delivery??[];
  if(!Array.isArray(delivery)||delivery.length>3||delivery.some(m=>!['retiro','domicilio','envio'].includes(m))||new Set(delivery).size!==delivery.length)throw Error('Métodos de entrega inválidos.');
  if(deliveryStatus==='physical'&&!delivery.length)throw Error('Selecciona un método de entrega o retiro.');
  if(deliveryStatus!=='physical'&&delivery.length)throw Error('Revisa la modalidad de atención.');
  const deliveryDetails=p.deliveryDetails===undefined||p.deliveryDetails===''?'':string(p.deliveryDetails,'detalles de entrega',1,250);
  const inputHours=p.hours??[];
  if(!Array.isArray(inputHours)||inputHours.length>7)throw Error('Horarios inválidos.');
  const hours=[...new Set(inputHours.map(line=>string(line,'horario',1,120)))];
  return {handle,name:string(p.name,'nombre',2,80),tagline:string(p.tagline,'resumen',3,120),description:string(p.description,'descripción',5,650),primaryCategory:p.primaryCategory,regionId:p.regionId,commune:p.commune,instagram:'https://www.instagram.com/'+handle+'/',website:url(p.website,'sitio web',300),cover,logo,featured:p.featured,hours,deliveryStatus,delivery,deliveryDetails};
}
async function readLimited(req) {
 const reader=req.body?.getReader();if(!reader)throw Error('Sin datos.');
 const decoder=new TextDecoder();let size=0,text='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw Error('La solicitud es demasiado grande.');}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();return JSON.parse(text);}
 finally{reader.releaseLock();}
}
async function admin(req,env) {
 if(!await owner(req)){
   if(!req.headers.get('oai-authenticated-user-id')&&req.method==='GET')return html('<h1>Administración de Vitrinea</h1><p>Acceso reservado al propietario.</p><a href="/signin-with-chatgpt?return_to=%2Fadmin">Ingresar con ChatGPT</a>',401);
   return html('<h1>Acceso no autorizado</h1><p>Esta área es solo para el propietario de Vitrinea.</p>',403);
 }
 if(req.method==='POST'){
   const form=await req.formData(),id=form.get('id'),decision=form.get('decision'),token=form.get('csrf');
   if(typeof token!=='string'||!/^[-a-f0-9]{72}$/.test(token))return html('<h1>La sesión del formulario expiró</h1><p>Tu inscripción sigue guardada. <a href="/admin">Vuelve al panel y repite la acción</a>.</p>',403);
   if(typeof id!=='string'||!/^[-a-f0-9]{36}$/.test(id)||!['published','rejected'].includes(decision))return html('<h1>Solicitud inválida</h1>',400);
   const consumed=await env.DB.prepare('DELETE FROM admin_tokens WHERE token=? AND user_id=? AND expires_at>? RETURNING token').bind(token,req.headers.get('oai-authenticated-user-id'),Date.now()).first();
   if(!consumed)return html('<h1>La sesión del formulario expiró</h1><p>Tu inscripción sigue guardada. <a href="/admin">Vuelve al panel y repite la acción</a>.</p>',403);
   const row=await env.DB.prepare("SELECT handle,payload FROM submissions WHERE id=? AND status='pending'").bind(id).first();
   if(row){
     const now=new Date().toISOString();
     const actions=[];
     if(decision==='published'){
       const previous=await env.DB.prepare("SELECT payload FROM submissions WHERE handle=? AND status='published' ORDER BY created_at DESC LIMIT 1").bind(row.handle).first();
       if(previous){
        const older=JSON.parse(previous.payload),next=JSON.parse(row.payload);
        for(const key of ['cover','logo','gallery'])if(!next[key]&&older[key])next[key]=older[key];
        actions.push(env.DB.prepare("UPDATE submissions SET payload=? WHERE id=? AND status='pending'").bind(JSON.stringify(next),id));
       }
       actions.push(env.DB.prepare("UPDATE submissions SET status='superseded',reviewed_at=? WHERE handle=? AND status='published' AND EXISTS(SELECT 1 FROM submissions WHERE id=? AND status='pending')").bind(now,row.handle,id));
     }
     actions.push(env.DB.prepare("UPDATE submissions SET status=?, reviewed_at=? WHERE id=? AND status='pending'").bind(decision,now,id));
     await env.DB.batch(actions);
   }
   return new Response(null,{status:303,headers:{Location:'/admin','Cache-Control':'no-store'}});
 }
 if(req.method!=='GET')return html('<h1>Método no permitido</h1>',405);
 const {results}=await env.DB.prepare("SELECT id,payload,created_at FROM submissions WHERE status='pending' ORDER BY created_at LIMIT 100").all();
 const csrf=crypto.randomUUID()+crypto.randomUUID();
 if(results.length){
  await env.DB.batch([env.DB.prepare('DELETE FROM admin_tokens WHERE expires_at<=?').bind(Date.now()),env.DB.prepare('INSERT INTO admin_tokens(token,user_id,expires_at) VALUES(?,?,?)').bind(csrf,req.headers.get('oai-authenticated-user-id'),Date.now()+30*60*1000)]);
 }
 const rows=results.map(row=>{const b=JSON.parse(row.payload);return '<article><h2>'+esc(b.name)+'</h2><p><a href="'+esc(b.instagram)+'" rel="noreferrer" target="_blank">@'+esc(b.handle)+'</a> · '+esc(b.commune)+'</p><p><b>'+esc(b.tagline)+'</b></p><p>'+esc(b.description)+'</p>'+(b.website?'<p><a href="'+esc(b.website)+'" rel="noreferrer" target="_blank">Ver sitio web</a></p>':'')+(b.hours?.length?'<p><b>Horarios:</b> '+b.hours.map(esc).join(' · ')+'</p>':'')+((b.deliveryStatus&&b.deliveryStatus!=='unspecified')?'<p><b>Atención y entrega:</b> '+esc(({digital:'Servicio online',not_offered:'No realiza entregas',physical:(b.delivery||[]).map(m=>({retiro:'Retiro en tienda',domicilio:'Despacho a domicilio',envio:'Envío a regiones'}[m])).join(', ')})[b.deliveryStatus]||'')+(b.deliveryDetails?' · '+esc(b.deliveryDetails):'')+'</p>':'')+(b.logo?'<p><b>Foto de perfil</b><br><img src="'+esc(b.logo)+'" alt="Foto de perfil solicitada" referrerpolicy="no-referrer" style="width:86px;height:86px;object-fit:contain"></p>':'')+(b.cover?'<p><b>Portada</b><br><img src="'+esc(b.cover)+'" alt="Portada solicitada" referrerpolicy="no-referrer"></p>':'')+'<small>'+(b.featured?'Solicita espacio destacado · ':'')+esc(row.created_at.slice(0,10))+'</small><form method="post" action="/admin"><input type="hidden" name="id" value="'+esc(row.id)+'"><input type="hidden" name="csrf" value="'+esc(csrf)+'"><button name="decision" value="published">Aprobar y publicar</button><button name="decision" value="rejected">Rechazar</button></form></article>'}).join('');
 const {results:feedback}=await env.DB.prepare("SELECT comment,created_at FROM feedback ORDER BY created_at DESC LIMIT 100").all();
 const comments=feedback.map(row=>'<article><small>'+esc(row.created_at.slice(0,10))+'</small><p style="white-space:pre-wrap">'+esc(row.comment)+'</p></article>').join('');
 return html('<h1>Solicitudes de Vitrinea</h1><p>Revisa el perfil y la foto antes de publicar. Los datos aprobados aparecen en el directorio público.</p><p><a href="'+FRONTEND_URL+'">Volver a Vitrinea</a> · <a href="/signout-with-chatgpt?return_to=%2Fadmin">Cerrar sesión</a></p>'+(rows||'<article>No tienes solicitudes pendientes.</article>')+'<h2>Comentarios y sugerencias</h2><p>Mensajes enviados desde Vitrinea. Solo tú puedes verlos.</p>'+(comments||'<article>No tienes comentarios todavía.</article>'));
}
export default {async fetch(req,env) {
 const u=new URL(req.url);
 try {
  if(u.pathname==='/admin')return await admin(req,env);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors(req)});
  if(u.pathname==='/api/catalog'&&req.method==='GET'){
   const {results}=await env.DB.prepare("SELECT s.id,s.payload,s.created_at,s.reviewed_at,(SELECT MIN(h.created_at) FROM submissions h WHERE h.handle=s.handle AND h.status IN ('published','superseded')) AS first_created_at FROM submissions s WHERE s.status='published' ORDER BY first_created_at LIMIT 1000").all();
   return json(req,{businesses:results.map(r=>({...JSON.parse(r.payload),createdAt:r.first_created_at||r.created_at,updatedAt:r.reviewed_at||r.created_at}))});
  }
  if(u.pathname==='/api/feedback'&&req.method==='POST'){
   if(!FRONTENDS.has(req.headers.get('Origin')))return json(req,{error:'Origen no autorizado.'},403);
   if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json(req,{error:'Formato inválido.'},415);
   let comment;try{const p=await readLimited(req);if(!p||typeof p!=='object'||p.honeypot)throw Error('Comentario inválido.');comment=string(p.comment,'comentario',5,1000);}catch(e){return json(req,{error:e.message},400);}
   const now=new Date(),id=crypto.randomUUID();
   const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM feedback WHERE created_at>=?").bind(now.toISOString().slice(0,10)).first();
   if(count.n>=100)return json(req,{error:'Límite diario alcanzado. Intenta mañana.'},429);
   await env.DB.prepare("INSERT INTO feedback(id,comment,created_at) VALUES(?,?,?)").bind(id,comment,now.toISOString()).run();
   return json(req,{id,status:'received'},201);
  }
  if(u.pathname==='/api/submissions'&&req.method==='POST'){
   if(!FRONTENDS.has(req.headers.get('Origin')))return json(req,{error:'Origen no autorizado.'},403);
   if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json(req,{error:'Formato inválido.'},415);
   let b;try{b=validate(await readLimited(req));}catch(e){return json(req,{error:e.message},400);}
   const now=new Date(), day=now.toISOString().slice(0,10), id=crypto.randomUUID();
   const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE created_at>=?").bind(day).first();
   if(count.n>=100)return json(req,{error:'Límite diario alcanzado. Intenta mañana.'},429);
   const pending=await env.DB.prepare("SELECT COUNT(*) AS n FROM submissions WHERE status='pending'").first();
   if(pending.n>=200)return json(req,{error:'Bandeja de inscripción temporalmente llena.'},429);
   const result=await env.DB.prepare("INSERT OR IGNORE INTO submissions(id,handle,payload,status,created_at) VALUES (?,?,?,'pending',?)").bind(id,b.handle,JSON.stringify(b),now.toISOString()).run();
   if(result.meta.changes!==1)return json(req,{error:'Ya existe una solicitud pendiente para ese perfil.'},409);
   return json(req,{id,status:'pending'},201);
  }
  if(u.pathname==='/'&&req.method==='GET')return html('<h1>Vitrinea</h1><p>Servicio de publicaciones en funcionamiento.</p><p><a href="'+FRONTEND_URL+'">Visitar Vitrinea</a> · <a href="/admin">Administración</a></p>');
  return json(req,{error:'No encontrado.'},404);
 }catch(e){console.error('Error de publicaciones',e?.name);return json(req,{error:'Servicio temporalmente no disponible.'},503);}
}};
