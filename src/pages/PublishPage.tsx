import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Image, Camera, ShieldCheck, Store } from 'lucide-react';
import { CATEGORIES } from '../config/categories';
import { REGIONS, ONLINE_REGION, getRegion } from '../config/chile';
import { useApp } from '../state/AppContext';
import type { CategoryId } from '../types';
import styles from './PublishPage.module.css';

import { compressCover, sendPublication, PUBLICATIONS_ADMIN } from '../services/publications';
export function cleanInstagram(value: string): string | null {
  let input = value.trim();
  if (/^https?:\/\//i.test(input)) {
    try {
      const url = new URL(input);
      if (!['instagram.com','www.instagram.com'].includes(url.hostname.toLowerCase())) return null;
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length !== 1) return null;
      input = parts[0];
    } catch { return null; }
  }
  input = input.replace(/^@/,'').toLowerCase();
  if (!/^[a-z0-9._]{1,30}$/.test(input) || input.includes('..') || input.startsWith('.') || input.endsWith('.') ||
    ['p','reel','reels','stories','explore','accounts','direct'].includes(input)) return null;
  return input;
}
const safePublicUrl = (s: string) => {
  if (!s.trim()) return '';
  try { const u = new URL(s.trim()); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; }
  catch { return null; }
};
export function PublishPage() {
  const {state} = useApp();
  const [instagram,setInstagram]=useState('');
  const [name,setName]=useState('');
  const [tagline,setTagline]=useState('');
  const [description,setDescription]=useState('');
  const [category,setCategory]=useState<CategoryId>('servicios');
  const [regionId,setRegion]=useState('online');
  const [commune,setCommune]=useState('Atención online');
  const [website,setWebsite]=useState('');
  const [cover,setCover]=useState('');
  const [featured,setFeatured]=useState(true);
  const [consent,setConsent]=useState(false);
  const [error,setError]=useState('');
  const [receipt,setReceipt]=useState('');
  const [sending,setSending]=useState(false);
  const [processing,setProcessing]=useState(false);
  const [photo,setPhoto]=useState('');
  const [honeypot,setHoneypot]=useState('');
  const handle=useMemo(()=>cleanInstagram(instagram),[instagram]);
  const duplicate=state.businesses.find(b=>b.id==='ig-'+handle);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(sending||processing||receipt)return;setError('');
    if(!handle){setError('Ingresa un usuario o URL de perfil de Instagram válida.');return;}
    if(!name.trim()||!tagline.trim()||!description.trim()){setError('Completa nombre, resumen y descripción.');return;}
    if(!getRegion(regionId)?.communes.includes(commune)){setError('Selecciona una comuna válida.');return;}
    const publicWebsite=safePublicUrl(website), publicCover=photo||safePublicUrl(cover);
    if(publicWebsite===null||publicCover===null){setError('Los enlaces opcionales deben comenzar con https:// y ser públicos.');return;}
    if(!consent){setError('Confirma que tienes permiso para publicar estos datos públicos.');return;}
    const payload={ handle,name:name.trim(),tagline:tagline.trim(),description:description.trim(),primaryCategory:category,regionId,commune,website:publicWebsite,cover:publicCover,featured,consent:true,honeypot };
    setSending(true);
    try { setReceipt(await sendPublication(payload)); }
    catch(e){setError(e instanceof Error && e.message!=='Failed to fetch' ? e.message : 'No se pudo comunicar con el servicio. Tu inscripción no se ha confirmado. Intenta de nuevo.');}
    finally{setSending(false);}
  }
  return <div className={'container '+styles.page}>
    <section className={styles.intro}>
      <span className={styles.kicker}><Store size={17}/> Inscripción gratuita</span>
      <h1>Tu emprendimiento merece una vitrina.</h1>
      <p>Ingresa tu Instagram, agrega una foto y cuenta qué haces. Envía tus datos directamente desde Vitrinea. Tu ficha será visible para todos después de la revisión.</p>
      <div className={styles.assurances}><span><ShieldCheck size={18}/> Sin contraseña de Instagram</span><span><CheckCircle2 size={18}/> Gratis en esta primera etapa</span></div>
    </section>
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={submit}>
        <h2>Datos públicos</h2>
        <label style={{position:'absolute',left:'-10000px'}} aria-hidden="true">Dejar vacío<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={e=>setHoneypot(e.target.value)}/></label>
        <label className="field"><span className="field-label"><Camera size={16}/> Perfil de Instagram</span><input className="input" placeholder="@mi.emprendimiento o enlace del perfil" value={instagram} onChange={e=>{setInstagram(e.target.value);setReceipt('')}} required maxLength={200}/>{handle&&<small className="field-hint">Perfil: @{handle}{duplicate?' · Si se aprueba, se actualizará la ficha existente.':''}</small>}</label>
        <label className="field"><span className="field-label">Nombre del negocio</span><input className="input" value={name} onChange={e=>{setName(e.target.value);setReceipt('')}} required maxLength={80} placeholder="El nombre que ven tus clientes"/></label>
        <label className="field"><span className="field-label">¿Qué haces?</span><input className="input" value={tagline} onChange={e=>{setTagline(e.target.value);setReceipt('')}} required maxLength={120} placeholder="Por ejemplo, diseño web para emprendimientos"/></label>
        <label className="field"><span className="field-label">Descripción</span><textarea className="textarea" value={description} onChange={e=>{setDescription(e.target.value);setReceipt('')}} required maxLength={650} placeholder="Cuenta qué ofreces, cómo trabajas y para quién."/><small className="field-hint">{description.length}/650</small></label>
        <label className="field"><span className="field-label">Categoría</span><select className="select" value={category} onChange={e=>{setCategory(e.target.value as CategoryId);setReceipt('')}}>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="form-grid form-grid-2"><label className="field"><span className="field-label">Región o atención online</span><select className="select" value={regionId} onChange={e=>{setRegion(e.target.value);setCommune(getRegion(e.target.value)?.communes[0]||'');setReceipt('')}}>{[ONLINE_REGION,...REGIONS].map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><label className="field"><span className="field-label">Comuna</span><select className="select" value={commune} onChange={e=>{setCommune(e.target.value);setReceipt('')}}>{getRegion(regionId)?.communes.map(c=><option key={c}>{c}</option>)}</select></label></div>
        <label className="field"><span className="field-label">Sitio web <small className="optional">opcional</small></span><input className="input" type="url" value={website} onChange={e=>{setWebsite(e.target.value);setReceipt('')}} placeholder="https://mi-negocio.cl" maxLength={300}/></label>
        <label className="field"><span className="field-label"><Image size={16}/> Foto de tu emprendimiento <small className="optional">opcional</small></span><input className="input" type="file" accept="image/*" onChange={async e=>{const file=e.currentTarget.files?.[0];setError('');setPhoto('');setReceipt('');if(!file)return;setProcessing(true);try{setPhoto(await compressCover(file));}catch(e){setError(e instanceof Error?e.message:'No se pudo leer la foto.');}finally{setProcessing(false)}}}/><small className="field-hint">{processing?'Preparando la imagen…':'Selecciona una foto de tu galería. Se optimiza automáticamente.'}</small></label>
        {photo&&<div className={styles.photoPreview}><img src={photo} alt="Vista previa de tu portada"/><button type="button" onClick={()=>{setPhoto('');setReceipt('')}} className="btn btn-secondary">Quitar foto</button></div>}
        {!photo&&<label className="field"><span className="field-label">O enlace directo de imagen <small className="optional">opcional</small></span><input className="input" type="url" value={cover} onChange={e=>{setCover(e.target.value);setReceipt('')}} placeholder="https://… imagen pública" maxLength={1000}/></label>}
        <label className="checkbox-row"><input type="checkbox" checked={featured} onChange={e=>{setFeatured(e.target.checked);setReceipt('')}}/><span>Postular a un espacio gratuito en la exposición del inicio.</span></label>
        <label className="checkbox-row"><input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);setReceipt('')}} required/><span>Autorizo la publicación de estos datos públicos y confirmo que puedo usar la imagen. No incluyo claves ni información privada.</span></label>
        {error&&<p role="alert" className="field-error">{error}</p>}
        <button className="btn btn-primary btn-lg" type="submit" disabled={sending||processing||!!receipt}>{sending?'Enviando…':receipt?'Inscripción recibida':'Enviar mi inscripción'}</button>
        {receipt&&<div className={styles.ready} role="status"><b><CheckCircle2 size={20}/> ¡Inscripción recibida!</b><p>Guardamos tu ficha para revisión. Cuando sea aprobada aparecerá en el directorio público. No necesitas abrir otra cuenta ni salir de Vitrinea.</p><small>Comprobante: {receipt.slice(0,8).toUpperCase()}</small><Link className="btn btn-secondary" to="/">Ver la vitrina</Link></div>}
      </form>
      <aside className={styles.aside}>
        <span className={styles.kicker}>Cómo funciona</span><ol><li><b>Completa tu ficha.</b><span>Agrega tu Instagram y una foto de tu negocio.</span></li><li><b>Envíala directamente.</b><span>La inscripción es gratuita, sin crear cuenta ni compartir tu contraseña.</span></li><li><b>Revisamos y publicamos.</b><span>Una vez aprobada, tu ficha estará visible para todos. Los espacios destacados se asignan según disponibilidad.</span></li></ol>
        <Link to="/explorar" className={styles.link}>Volver al catálogo</Link>
        <a href={PUBLICATIONS_ADMIN} className={styles.link} target="_blank" rel="noopener noreferrer">Acceso administrador</a>
      </aside>
    </div>
  </div>
}
