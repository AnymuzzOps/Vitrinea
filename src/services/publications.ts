import type { DeliveryMethod, DeliveryStatus } from '../types';
export const PUBLICATIONS_ORIGIN = (import.meta.env.VITE_PUBLICATIONS_ORIGIN?.trim() || 'https://vitrinea-publicaciones.spunkydrive.chatgpt.site').replace(/\/+$/, '');
export const PUBLICATIONS_ADMIN = PUBLICATIONS_ORIGIN + '/admin';
export interface CatalogEntry {
 handle:string; name:string; tagline:string; description:string; primaryCategory:string; regionId:string; commune:string;
 instagram:string; website?:string; cover?:string; logo?:string; gallery?:string[]; featured:boolean; createdAt:string; updatedAt?:string; hours?:string[]; delivery?:DeliveryMethod[]; deliveryStatus?:DeliveryStatus; deliveryDetails?:string;
}
/** Acepta dominios escritos sin protocolo, sin depender de la validación nativa de URL. */
export function normalizePublicUrl(value:string):string|null {
 const raw=value.trim();
 if(!raw)return '';
 if(/\s/.test(raw))return null;
 try {
  const candidate=/^[a-z][a-z0-9+.-]*:/i.test(raw)?raw:'https://'+raw;
  const u=new URL(candidate);
  return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&!u.hostname.startsWith('.')&&!u.hostname.endsWith('.')?u.href:null;
 }catch{return null;}
}
export async function fetchCatalog(signal?:AbortSignal):Promise<CatalogEntry[]> {
 const response=await fetch(PUBLICATIONS_ORIGIN+'/api/catalog',{signal,cache:'no-store',credentials:'omit'});
 if(!response.ok)throw new Error('Catálogo no disponible');
 const data=await response.json();
 if(!Array.isArray(data.businesses))throw new Error('Catálogo inválido');
 return data.businesses;
}
export async function sendPublication(payload:Record<string,unknown>):Promise<string> {
 const response=await fetch(PUBLICATIONS_ORIGIN+'/api/submissions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',signal:AbortSignal.timeout(20000)});
 let data;try{data=await response.json()}catch{throw new Error('El servicio no pudo recibir tu inscripción. Intenta más tarde.')}
 if(!response.ok||data.status!=='pending'||typeof data.id!=='string')throw new Error(data.error||'No se pudo recibir tu inscripción.');
 return data.id;
}
export async function compressCover(file:File,kind:'cover'|'profile'='cover'):Promise<string> {
 if(!file.type.startsWith('image/')||file.size>20*1024*1024)throw new Error('Selecciona una foto de hasta 20 MB.');
 const img=new window.Image(), local=URL.createObjectURL(file);
 try {
  img.src=local;await img.decode();
  if(!img.width||!img.height)throw new Error('No se pudo leer la foto.');
  const limit=kind==='profile'?512:1000;
  const sizeLimit=kind==='profile'?120000:230000;
  const scale=Math.min(1,limit/Math.max(img.width,img.height));
  const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('No se pudo procesar la foto.');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  for(let quality=.85;quality>=.25;quality-=.1){const result=canvas.toDataURL('image/jpeg',quality);if(result.length<=sizeLimit)return result;}
  throw new Error('La foto es demasiado detallada. Prueba otra imagen.');
 }finally{URL.revokeObjectURL(local);}
}

export async function sendFeedback(comment:string,honeypot:string):Promise<void>{
 const response=await fetch(PUBLICATIONS_ORIGIN+'/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({comment,honeypot}),credentials:'omit',signal:AbortSignal.timeout(20000)});
 let data;try{data=await response.json()}catch{throw new Error('No pudimos recibir tu comentario. Intenta más tarde.')}
 if(!response.ok||data.status!=='received')throw new Error(data.error||'No pudimos recibir tu comentario.');
}
