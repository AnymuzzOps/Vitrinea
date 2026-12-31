import { useMemo, useState, useEffect, useRef, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Image, Camera, ShieldCheck, Store } from 'lucide-react';
import { DELIVERY_OPTIONS } from '../config/labels';
import { CATEGORIES } from '../config/categories';
import { REGIONS, ONLINE_REGION, getRegion } from '../config/chile';
import { useApp } from '../state/AppContext';
import type { CategoryId, DeliveryMethod, DeliveryStatus } from '../types';
import styles from './PublishPage.module.css';

import { compressCover, sendPublication, PUBLICATIONS_ADMIN, normalizePublicUrl } from '../services/publications';
export function cleanInstagram(value: string): string | null {
  let input = value.trim();
  if(/^(www\.)?instagram\.com\//i.test(input)) input='https://'+input;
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
  const [deliveryStatus,setDeliveryStatus]=useState<DeliveryStatus>('unspecified');
  const [delivery,setDelivery]=useState<DeliveryMethod[]>([]);
  const [deliveryDetails,setDeliveryDetails]=useState('');
  const [hoursMode,setHoursMode]=useState<'unspecified'|'fixed'|'appointment'|'always'>('unspecified');
  const [hoursText,setHoursText]=useState('');
  const [receipt,setReceipt]=useState('');
  const confirmationRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!receipt)return;
    const frame=requestAnimationFrame(()=>{const el=confirmationRef.current;if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
    return ()=>cancelAnimationFrame(frame);
  },[receipt]);
  const [sending,setSending]=useState(false);
  const [processing,setProcessing]=useState(false);
  const [photo,setPhoto]=useState('');
  const [logoPhoto,setLogoPhoto]=useState('');
  const [logoLink,setLogoLink]=useState('');
  const [processingLogo,setProcessingLogo]=useState(false);
  const coverInput=useRef<HTMLInputElement>(null), logoInput=useRef<HTMLInputElement>(null);
  const [honeypot,setHoneypot]=useState('');
  const handle=useMemo(()=>cleanInstagram(instagram),[instagram]);
  const duplicate=state.businesses.find(b=>b.id==='ig-'+handle);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(sending||processing||processingLogo||receipt)return;setError('');
    if(!handle){setError('Ingresa un usuario o URL de perfil de Instagram válida.');return;}
    if(!name.trim()||!tagline.trim()||!description.trim()){setError('Completa nombre, resumen y descripción.');return;}
    if(!getRegion(regionId)?.communes.includes(commune)){setError('Selecciona una comuna válida.');return;}
    const publicWebsite=normalizePublicUrl(website), publicCover=photo||normalizePublicUrl(cover), publicLogo=logoPhoto||normalizePublicUrl(logoLink);
    if(publicWebsite===null||publicCover===null||publicLogo===null){setError('Revisa el sitio web y los enlaces a las imágenes. Puedes escribir solo el dominio, por ejemplo mi-negocio.cl.');return;}
    if(!consent){setError('Confirma que tienes permiso para publicar estos datos públicos.');return;}
    if(deliveryStatus==='physical'&&!delivery.length){setError('Selecciona al menos una modalidad de entrega o retiro.');return;}
    const hours=hoursMode==='fixed'?hoursText.split('\n').map(s=>s.trim()).filter(Boolean):hoursMode==='appointment'?['Atención previa coordinación']:hoursMode==='always'?['Atención 24 horas, todos los días']:[];
    if(hoursMode==='fixed'&&(!hours.length||hours.length>7||hours.some(h=>h.length>120))){setError('Ingresa tus horarios (hasta 7 líneas de 120 caracteres).');return;}
    const payload={ handle,name:name.trim(),tagline:tagline.trim(),description:description.trim(),primaryCategory:category,regionId,commune,website:publicWebsite,cover:publicCover,logo:publicLogo,featured,consent:true,honeypot,hours,deliveryStatus,delivery:deliveryStatus==='physical'?delivery:[],deliveryDetails:deliveryStatus==='unspecified'?'':deliveryDetails.trim() };
    setSending(true);
    try { setReceipt(await sendPublication(payload)); }
    catch(e){setError(e instanceof Error && e.message!=='Failed to fetch' ? e.message : 'No se pudo comunicar con el servicio. Tu inscripción no se ha confirmado. Intenta de nuevo.');}
    finally{setSending(false);}
  }
  return <div className={'container '+styles.page}>
    <section className={styles.intro}>
      <span className={styles.kicker}><Store size={17}/> Inscripción gratuita</span>
      <h1>Tu emprendimiento merece una vitrina.</h1>
      <p>Ingresa tu Instagram, agrega tu logo y una portada, y cuenta qué haces. Envía tus datos directamente desde Vitrinea. Tu ficha será visible para todos después de la revisión.</p>
      <div className={styles.assurances}><span><ShieldCheck size={18}/> Sin contraseña de Instagram</span><span><CheckCircle2 size={18}/> Gratis en esta primera etapa</span></div>
    </section>
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={submit}>
        <h2>Datos públicos</h2>
        <div className={styles.updateNotice} role="note"><b>¿Ya tienes una vitrina?</b><p>Usa el mismo usuario de Instagram para actualizarla. Cuando un administrador apruebe la nueva postulación, los datos de la ficha existente se reemplazarán y no se creará otra. Las imágenes que no reemplaces se conservan.</p></div>
        <label style={{position:'absolute',left:'-10000px'}} aria-hidden="true">Dejar vacío<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={e=>setHoneypot(e.target.value)}/></label>
        <label className="field"><span className="field-label"><Camera size={16}/> Perfil de Instagram</span><input className="input" placeholder="@mi.emprendimiento o enlace del perfil" value={instagram} onChange={e=>{setInstagram(e.target.value);setReceipt('')}} required maxLength={200}/>{handle&&<small className="field-hint">Perfil: @{handle}</small>}</label>
        {duplicate&&<div className={styles.duplicateNotice} role="note"><strong>Encontramos la ficha de {duplicate.name}.</strong><p>Esta solicitud actualizará su información cuando se apruebe.</p></div>}
        <label className="field"><span className="field-label">Nombre del negocio</span><input className="input" value={name} onChange={e=>{setName(e.target.value);setReceipt('')}} required maxLength={80} placeholder="El nombre que ven tus clientes"/></label>
        <label className="field"><span className="field-label">¿Qué haces?</span><input className="input" value={tagline} onChange={e=>{setTagline(e.target.value);setReceipt('')}} required maxLength={120} placeholder="Por ejemplo, diseño web para emprendimientos"/></label>
        <label className="field"><span className="field-label">Descripción</span><textarea className="textarea" value={description} onChange={e=>{setDescription(e.target.value);setReceipt('')}} required maxLength={650} placeholder="Cuenta qué ofreces, cómo trabajas y para quién."/><small className="field-hint">{description.length}/650</small></label>
        <label className="field"><span className="field-label">Categoría</span><select className="select" value={category} onChange={e=>{setCategory(e.target.value as CategoryId);setReceipt('')}}>{CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="form-grid form-grid-2"><label className="field"><span className="field-label">Región o atención online</span><select className="select" value={regionId} onChange={e=>{setRegion(e.target.value);setCommune(getRegion(e.target.value)?.communes[0]||'');setReceipt('')}}>{[ONLINE_REGION,...REGIONS].map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><label className="field"><span className="field-label">Comuna</span><select className="select" value={commune} onChange={e=>{setCommune(e.target.value);setReceipt('')}}>{getRegion(regionId)?.communes.map(c=><option key={c}>{c}</option>)}</select></label></div>
        <label className="field"><span className="field-label">Sitio web <small className="optional">opcional</small></span><input className="input" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} value={website} onChange={e=>{setWebsite(e.target.value);setReceipt('')}} placeholder="mi-negocio.cl" maxLength={300}/><small className="field-hint">Puedes escribir solo el dominio. Agregaremos https:// automáticamente.</small></label>
        <fieldset className={styles.formSection}>
          <legend>Imágenes de tu negocio</legend>
          <div className={styles.imageField}>
            <label className="field"><span className="field-label"><Image size={16}/> Foto de perfil o logo <small className="optional">opcional</small></span><input ref={logoInput} className="input" type="file" accept="image/*" onChange={async e=>{const file=e.currentTarget.files?.[0];setError('');setLogoPhoto('');setReceipt('');if(!file)return;setProcessingLogo(true);try{setLogoPhoto(await compressCover(file,'profile'));}catch(e){setError(e instanceof Error?e.message:'No se pudo leer el logo.');}finally{setProcessingLogo(false)}}}/><small className="field-hint">{processingLogo?'Preparando el logo…':'Idealmente una imagen cuadrada. Aparecerá junto al nombre del negocio.'}</small></label>
            {logoPhoto&&<div className={styles.profilePreview}><img src={logoPhoto} alt="Vista previa de tu foto de perfil"/><button type="button" onClick={()=>{setLogoPhoto('');setReceipt('');if(logoInput.current)logoInput.current.value=''}} className="btn btn-secondary">Quitar logo</button></div>}
            {!logoPhoto&&<label className="field"><span className="field-label">Enlace directo del logo <small className="optional">opcional</small></span><input className="input" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} value={logoLink} onChange={e=>{setLogoLink(e.target.value);setReceipt('')}} placeholder="https://… logo público" maxLength={1000}/></label>}
          </div>
          <div className={styles.imageField}>
            <label className="field"><span className="field-label"><Image size={16}/> Foto de portada <small className="optional">opcional</small></span><input ref={coverInput} className="input" type="file" accept="image/*" onChange={async e=>{const file=e.currentTarget.files?.[0];setError('');setPhoto('');setReceipt('');if(!file)return;setProcessing(true);try{setPhoto(await compressCover(file));}catch(e){setError(e instanceof Error?e.message:'No se pudo leer la foto.');}finally{setProcessing(false)}}}/><small className="field-hint">{processing?'Preparando la portada…':'Idealmente una imagen horizontal de tus productos, servicios o marca.'}</small></label>
            {photo&&<div className={styles.photoPreview}><img src={photo} alt="Vista previa de tu portada"/><button type="button" onClick={()=>{setPhoto('');setReceipt('');if(coverInput.current)coverInput.current.value=''}} className="btn btn-secondary">Quitar portada</button></div>}
            {!photo&&<label className="field"><span className="field-label">Enlace directo de portada <small className="optional">opcional</small></span><input className="input" type="text" inputMode="url" autoCapitalize="none" spellCheck={false} value={cover} onChange={e=>{setCover(e.target.value);setReceipt('')}} placeholder="https://… imagen pública" maxLength={1000}/></label>}
          </div>
        </fieldset>
        <fieldset className={styles.formSection}>
          <legend>Entregas y atención</legend>
          <p className="field-hint">Informa cómo pueden recibir tus productos o servicios.</p>
          <label className="field"><span className="field-label">¿Realizas entregas o retiros?</span><select className="select" value={deliveryStatus} onChange={e=>{setDeliveryStatus(e.target.value as DeliveryStatus);setReceipt('')}}><option value="unspecified">Prefiero informar después</option><option value="physical">Sí, entrega o retiro de productos</option><option value="digital">Atención o servicio online</option><option value="not_offered">No realizo entregas</option></select></label>
          {deliveryStatus==='physical'&&<div className={styles.deliveryChoices}>{DELIVERY_OPTIONS.map(method=><label key={method.id} className="checkbox-row"><input type="checkbox" checked={delivery.includes(method.id)} onChange={()=>{setDelivery(old=>old.includes(method.id)?old.filter(m=>m!==method.id):[...old,method.id]);setReceipt('')}}/><span><b>{method.label}</b><small>{method.hint}</small></span></label>)}</div>}
          {deliveryStatus!=='unspecified'&&<label className="field"><span className="field-label">Detalles de atención o entrega <small className="optional">opcional</small></span><textarea className="textarea" value={deliveryDetails} onChange={e=>{setDeliveryDetails(e.target.value);setReceipt('')}} maxLength={250} rows={3} placeholder="Por ejemplo, envíos por pagar a todo Chile, retiro coordinado o atención por videollamada."/></label>}
          <label className="field"><span className="field-label">Horarios de atención</span><select className="select" value={hoursMode} onChange={e=>{setHoursMode(e.target.value as typeof hoursMode);setReceipt('')}}><option value="unspecified">Por informar</option><option value="fixed">Horario fijo</option><option value="appointment">Previa coordinación</option><option value="always">24 horas, todos los días</option></select></label>
          {hoursMode==='fixed'&&<label className="field"><span className="field-label">Escribe tu horario</span><textarea className="textarea" value={hoursText} onChange={e=>{setHoursText(e.target.value);setReceipt('')}} maxLength={700} rows={3} placeholder={'Lunes a viernes: 09:00 a 18:00\nSábado: 10:00 a 14:00'} required/><small className="field-hint">Escribe un horario por línea. Puedes agrupar días con el mismo horario.</small></label>}
        </fieldset>
        <label className="checkbox-row"><input type="checkbox" checked={featured} onChange={e=>{setFeatured(e.target.checked);setReceipt('')}}/><span>Postular a un espacio gratuito en la exposición del inicio.</span></label>
        <label className="checkbox-row"><input type="checkbox" checked={consent} onChange={e=>{setConsent(e.target.checked);setReceipt('')}} required/><span>Autorizo la publicación de estos datos públicos y confirmo que puedo usar la imagen. No incluyo claves ni información privada.</span></label>
        {error&&<p role="alert" className="field-error">{error}</p>}
        <button className="btn btn-primary btn-lg" type="submit" disabled={sending||processing||processingLogo||!!receipt}>{sending?'Enviando…':receipt?'Postulación recibida':'Enviar mi postulación'}</button>
        {receipt&&<div ref={confirmationRef} tabIndex={-1} className={styles.ready} role="status"><b><CheckCircle2 size={20}/> ¡Postulación recibida!</b><p>Guardamos tu ficha para revisión. Cuando sea aprobada aparecerá en el directorio público. No necesitas abrir otra cuenta ni salir de Vitrinea.</p><small>Comprobante: {receipt.slice(0,8).toUpperCase()}</small><Link className="btn btn-secondary" to="/">Ver la vitrina</Link></div>}
      </form>
      <aside className={styles.aside}>
        <span className={styles.kicker}>Cómo funciona</span><ol><li><b>Completa tu ficha.</b><span>Agrega tu Instagram, una foto de perfil y una portada.</span></li><li><b>Envíala directamente.</b><span>La inscripción es gratuita, sin crear cuenta ni compartir tu contraseña.</span></li><li><b>Revisamos y publicamos.</b><span>Una vez aprobada, tu ficha estará visible para todos. Los espacios destacados se asignan según disponibilidad.</span></li></ol>
        <Link to="/explorar" className={styles.link}>Volver al catálogo</Link>
        <a href={PUBLICATIONS_ADMIN} className={styles.link} target="_blank" rel="noopener noreferrer">Acceso administrador</a>
      </aside>
    </div>
  </div>
}
