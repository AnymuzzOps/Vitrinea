import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CATEGORY_IDS } from '../src/types/index.ts';
import { REGIONS, ONLINE_REGION } from '../src/config/chile.ts';
const regions = [ONLINE_REGION, ...REGIONS];
const only = new Set(['handle','name','tagline','description','primaryCategory','regionId','commune','website','cover','featured','consent']);
export function mayPublish(event, actor, owner) {
  if (!event?.issue || typeof owner !== 'string' || actor?.toLowerCase() !== owner.toLowerCase()) return false;
  if (!event.issue.title?.startsWith('Vitrinea: ')) return false;
  return (event.action === 'opened' && event.issue.user?.login?.toLowerCase() === owner.toLowerCase()) ||
    (event.action === 'labeled' && event.label?.name === 'publicar-vitrina');
}
function string(x,key,min,max) {
  if(typeof x!=='string'||x.trim().length<min||x.trim().length>max) throw new Error('Campo no válido: '+key);
  return x.trim();
}
function url(x,key,max){
  if(x===undefined||x==='')return '';
  const raw=string(x,key,1,max);let u;try{u=new URL(raw)}catch{throw new Error('URL no válida: '+key)}
  if(u.protocol!=='https:'||u.username||u.password)throw new Error('Solo HTTPS público: '+key);
  return u.href;
}
export function parseIssue(body) {
  if(typeof body!=='string'||body.length>12000) throw new Error('Solicitud inválida o demasiado extensa');
  const marker='<!-- VITRINEA_CATALOG_V1 -->';
  const rest=body.split(marker);
  if(rest.length!==2)throw new Error('Falta el formulario de Vitrinea.');
  const fence=rest[1].match(/^\s*```json\s*\n([\s\S]*?)\n```\s*$/);
  if(!fence)throw new Error('La solicitud debe contener un objeto JSON del formulario.');
  let payload;try{payload=JSON.parse(fence[1])}catch{throw new Error('JSON de la solicitud inválido')}
  if(!payload||Array.isArray(payload)||typeof payload!=='object'||Object.keys(payload).some(k=>!only.has(k))) throw new Error('Campos de solicitud inválidos');
  const handle=string(payload.handle,'Instagram',1,30).toLowerCase();
  if(!/^[a-z0-9._]{1,30}$/.test(handle)||handle.includes('..')||handle.startsWith('.')||handle.endsWith('.')||['p','reel','reels','stories','explore','accounts','direct'].includes(handle))throw new Error('Perfil de Instagram inválido');
  if(!CATEGORY_IDS.includes(payload.primaryCategory))throw new Error('Categoría inválida');
  const region=regions.find(r=>r.id===payload.regionId);
  if(!region||!region.communes.includes(payload.commune))throw new Error('Comuna o región inválida');
  if(payload.consent!==true)throw new Error('Falta confirmar autorización para publicar los datos.');
  if(typeof payload.featured!=='boolean')throw new Error('Espacio destacado inválido');
  return {
    handle, name:string(payload.name,'nombre',2,80),tagline:string(payload.tagline,'resumen',3,120),
    description:string(payload.description,'descripción',5,650),primaryCategory:payload.primaryCategory,
    regionId:region.id,commune:payload.commune,instagram:'https://www.instagram.com/'+handle+'/',
    website:url(payload.website,'sitio',300),cover:url(payload.cover,'portada',1000),featured:payload.featured
  };
}
export function upsert(catalog, record, now=new Date().toISOString()) {
  if(!Array.isArray(catalog))throw new Error('Catálogo inválido');
  const previous=catalog.find(b=>b.handle===record.handle);
  const next={...record,cover:record.cover||previous?.cover||'images/businesses/placeholder.svg',
    logo:previous?.logo||'',gallery:previous?.gallery||[],createdAt:previous?.createdAt||now};
  return previous ? catalog.map(b=>b.handle===record.handle?next:b) : [...catalog,next];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const e=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
  if(!mayPublish(e,process.env.GITHUB_ACTOR,process.env.GITHUB_REPOSITORY_OWNER))throw new Error('Se requiere aprobación del propietario.');
  const record=parseIssue(e.issue.body);
  const p='src/data/catalog.json';
  writeFileSync(p,JSON.stringify(upsert(JSON.parse(readFileSync(p,'utf8')),record),null,2)+'\n');
}
