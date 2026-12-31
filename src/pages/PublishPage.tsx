import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Image, Instagram, ShieldCheck, Store } from 'lucide-react';
import { CATEGORIES } from '../config/categories';
import { REGIONS, ONLINE_REGION, getRegion } from '../config/chile';
import { useApp } from '../state/AppContext';
import type { CategoryId } from '../types';
import styles from './PublishPage.module.css';

export const REPO_URL = 'https://github.com/AnymuzzOps/Vitrinea';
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
  const [issueLink,setIssueLink]=useState('');
  const handle=useMemo(()=>cleanInstagram(instagram),[instagram]);
  const duplicate=state.businesses.find(b=>b.id==='ig-'+handle);
  function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError('');setIssueLink('');
    if(!handle){setError('Ingresa un usuario o URL de perfil de Instagram válida.');return;}
    if(!name.trim()||!tagline.trim()||!description.trim()){setError('Completa nombre, resumen y descripción.');return;}
    if(!getRegion(regionId)?.communes.includes(commune)){setError('Selecciona una comuna válida.');return;}
    const publicWebsite=safePublicUrl(website), publicCover=safePublicUrl(cover);
    if(publicWebsite===null||publicCover===null){setError('Los enlaces opcionales deben comenzar con https:// y ser públicos.');return;}
    if(!consent){setError('Confirma que tienes permiso para publicar estos datos públicos.');return;}
    const payload={ handle,name:name.trim(),tagline:tagline.trim(),description:description.trim(),primaryCategory:category,regionId,commune,website:publicWebsite,cover:publicCover,featured,consent:true };
    const body='Solicitud de alta o actualización de una vitrina pública. La información se publicará después de la autorización del propietario del directorio.\n\n<!-- VITRINEA_CATALOG_V1 -->\n\x60\x60\x60json\n'+JSON.stringify(payload,null,2)+'\n\x60\x60\x60';
    const url=REPO_URL+'/issues/new?'+new URLSearchParams({title:'Vitrinea: '+handle,body}).toString();
    setIssueLink(url);
  }
  return <div className={'container '+styles.page}>
    <section className={styles.intro}>
      <span className={styles.kicker}><Store size={17}/> Inscripción gratuita</span>
      <h1>Tu emprendimiento merece una vitrina.</h1>
      <p>Registra el Instagram de tu negocio, cuenta qué haces y solicita publicar una ficha real. Tu vitrina será visible para todos cuando el administrador apruebe el registro.</p>
      <div className={styles.assurances}><span><ShieldCheck size={18}/> Sin contraseña de Instagram</span><span><CheckCircle2 size={18}/> Gratis en esta primera etapa</span></div>
    </section>
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={submit}>
        <h2>Datos públicos</h2>
        <label className="field"><span className="field-label"><Instagram size={16}/> Perfil de Instagram</span><input className="input" placeholder="@mi.emprendimiento o enlace del perfil" value={instagram} onChange={e=>{setInstagram(e.target.value);setIssueLink('')}} required maxLength={200}/>{handle&&<small className="field-hint">Perfil: @{handle}{duplicate?' · Si se aprueba, se actualizará la ficha existente.':''}</small>}</label>
        <label className="field"><span className="field-label">Nombre del negocio</span><input className="input" value={name} onChange={e=>{setName(e.target.value);setIssueLink('')}} required maxLength={80} placeholder="El nombre que ven tus clientes"/></label>
        <label className="field"><span className="field-label">¿Qué haces?</span><input className="input" value={tagline} onChange={e=>{setTagline(e.target.value);setIssueLink('')}} required maxLength={120} placeholder="Por ejemplo, diseño web para emprendimientos"/></label>
        <label className="field"><span className="field-label">Descripción</span><textarea className="textarea" value={description} onChange={e=>{setDescription(e.target.value);setIssueLink('')}} required maxLength={650} placeholder="Cuenta qué ofreces, cómo trabajas y para quién."/><small className="field-hint">{description.length}/650</small></label>
        <label className="field"><span className="field-label">Categoría</span><select className="select" value={category} onChange={e=>{setCategory(e.target.value as CategoryId);setIssueLink('')}}>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="form-grid form-grid-2"><label className="field"><span className="field-label">Región o atención online</span><select className="select" value={regionId} onChange={e=>{setRegion(e.target.value);setCommune(getRegion(e.target.value)?.communes[0]||'');setIssueLink('')}}>{[ONLINE_REGION,...REGIONS].map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><label className="field"><span className="field-label">Comuna</span><select className="select" value={commune} onChange={e=>{setCommune(e.target.value);setIssueLink('')}}>{getRegion(regionId)?.communes.map(c=><option key={c}>{c}</option>)}</select></label></div>
        <label className="field"><span className="field-label">Sitio web <small className="optional">opcional</small></span><input className="input" type="url" value={website} onChange={e=>{setWebsite(e.target.value);setIssueLink('')}} placeholder="https://mi-negocio.cl" maxLength={300}/></label>
        <label className="field"><span className="field-label"><Image size={16}/> Imagen de portada <small className="optional">opcional</small></span><input className="input" type="url" value={cover} onChange={e=>{setCover(e.target.value);setIssueLink('')}} placeholder="https://… imagen pública con autorización" maxLength={1000}/><small className="field-hint">Usa un enlace directo de una foto propia. Si no tienes, la ficha tendrá una portada neutra.</small></label>
        <label className="checkbox-row"><input type="checkbox" checked={featured} onChange={e=>{setFeatured(e.target.checked);setIssueLink('')}}/><span>Postular a un espacio gratuito en la exposición del inicio.</span></label>
        <label className="checkbox-row"><input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);setIssueLink('')}} required/><span>Autorizo la publicación de estos datos públicos y confirmo que puedo usar la imagen. No incluyo claves ni información privada.</span></label>
        {error&&<p role="alert" className="field-error">{error}</p>}
        <button className="btn btn-primary btn-lg" type="submit">Preparar solicitud</button>
        {issueLink&&<div className={styles.ready} role="status"><b>Solicitud preparada</b><p>Abre GitHub e inicia sesión. Revisa el contenido y pulsa <strong>Submit new issue</strong> para enviarlo. No se publicará hasta que el gestor autorice.</p><a className="btn btn-primary" href={issueLink} target="_blank" rel="noopener noreferrer">Enviar solicitud en GitHub <ArrowUpRight size={17}/></a></div>}
      </form>
      <aside className={styles.aside}>
        <span className={styles.kicker}>Cómo funciona</span><ol><li><b>Registra tu perfil.</b><span>Completa la ficha con un Instagram público y datos que quieras compartir.</span></li><li><b>Envía la solicitud.</b><span>Se usa GitHub para identificar al solicitante y guardar el registro de aprobación; la solicitud es pública.</span></li><li><b>Publicación real.</b><span>El propietario puede aprobar la solicitud; se actualizará el catálogo que ven todos. Las altas del propietario del repositorio se publican automáticamente.</span></li></ol>
        <a href={REPO_URL+'/issues'} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">Gestionar solicitudes <ArrowUpRight size={16}/></a><Link to="/explorar" className={styles.link}>Volver al catálogo</Link>
      </aside>
    </div>
  </div>
}
