import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, Search, MessageCircle, Store } from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { CATEGORIES, getCategory } from '../config/categories';
import { REGIONS } from '../config/chile';
import { countBusinessesByRegion } from '../utils/search';
import { resolveImageSrc } from '../utils/images';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { sendFeedback } from '../services/publications';
import { FALLBACK_COVER } from '../data/seed';
import styles from './HomePage.module.css';

const SLOTS = 10;
export function HomePage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const visibleBusinesses = useMemo(()=>state.businesses.filter(b=>!b.isDemo),[state.businesses]);
  const featured = useMemo(() => [...visibleBusinesses].filter(b=>b.featured).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)).slice(0,SLOTS),[visibleBusinesses]);
  const slots = Array.from({length:SLOTS},(_,i)=>featured[i]??null);
  const regionCounts = useMemo(()=>countBusinessesByRegion(visibleBusinesses),[visibleBusinesses]);
  const regionsSorted = useMemo(()=>[...REGIONS].sort((a,b)=>(regionCounts[b.id]??0)-(regionCounts[a.id]??0)||a.name.localeCompare(b.name,'es')),[regionCounts]);
  function handleSearch(event:FormEvent<HTMLFormElement>){
    event.preventDefault();const q=query.trim();navigate(q?'/explorar?q='+encodeURIComponent(q):'/explorar');
  }
  return <div className={'container '+styles.page}>
    <section className={styles.exhibition} aria-labelledby="hero">
      <div className={styles.exhibitionHeader}>
        <div className={styles.heroTextBlock}>
          <h1 id="hero" className={styles.heroTitle}>Lo bueno está <em>cerca de ti.</em></h1>
          <div className={styles.heroText}><span>Emprendimientos de Chile.</span><Link to="/publicar" className={styles.heroFree}>Publica gratis <ArrowRight size={14} aria-hidden="true"/></Link></div>
        </div>
      </div>
      <div className={styles.cabinet}>
        <div className={styles.cabinetCornice}><span>La vitrina</span><span>{String(featured.length).padStart(2,'0')} / 10</span></div>
        <div className={styles.exhibitionGrid} aria-label="Diez espacios de exposición">
          {slots.map((business,i)=>business?
            <Link className={styles.exhibitCard} to={'/vitrina/'+business.slug} key={business.id} aria-label={'Ver vitrina de '+business.name}>
              <span className={styles.slotNumber}>{String(i+1).padStart(2,'0')}</span>
              <div className={styles.exhibitBackdrop}><img src={resolveImageSrc(business.cover)} alt={'Portada de '+business.name} loading="eager" decoding="async" referrerPolicy="no-referrer" onError={e=>{if(!e.currentTarget.src.endsWith('/images/businesses/placeholder.svg'))e.currentTarget.src=resolveImageSrc(FALLBACK_COVER)}}/></div>
              <div className={styles.exhibitProfile}><Store size={20} aria-hidden="true"/>{business.logo&&<img key={business.logo} src={resolveImageSrc(business.logo)} alt={'Foto de perfil de '+business.name} decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true}}/>}</div>
              <div className={styles.exhibitPlaque}><strong>{business.name}</strong><small>{getCategory(business.primaryCategory).shortName}</small></div>
            </Link>:
            <Link key={'slot-'+i} to="/publicar" className={styles.openSlot} aria-label={'Postular al espacio '+(i+1)+' gratuito'}>
              <span className={styles.slotNumber}>{String(i+1).padStart(2,'0')}</span>
              <div className={styles.slotArt}><span><Plus size={25} strokeWidth={1.4}/></span></div><div className={styles.exhibitPlaque}><small>Espacio disponible</small></div>
            </Link>)}
        </div>
        <div className={styles.cabinetBase}><span>{SLOTS-featured.length} espacios gratuitos disponibles</span><Link to="/publicar" className={styles.cabinetLink}>Exponer gratis <Plus size={14}/></Link></div>
      </div>

    </section>
    <section className={styles.searchWrap} aria-label="Buscar en Vitrinea">
      <form className={styles.searchBar} onSubmit={handleSearch} role="search"><label htmlFor="home-search" className="sr-only">Buscar emprendimientos</label><input id="home-search" type="search" placeholder="Busca por emprendimiento, oficio o comuna…" value={query} onChange={e=>setQuery(e.target.value)}/><button className="btn btn-primary" type="submit"><Search size={19}/> Buscar</button></form>
      <p className={styles.searchHint}>{visibleBusinesses.length} {visibleBusinesses.length===1?'emprendimiento publicado':'emprendimientos publicados'} · Directorio abierto a todo Chile.</p>
    </section>
    <section className={styles.section} aria-labelledby="home-categorias"><div className={styles.sectionHead}><div><span className={styles.sectionKicker}>Explora por rubro</span><h2 id="home-categorias" className={styles.sectionTitle}>¿Qué estás buscando hoy?</h2></div><Link to="/explorar" className={styles.viewAll}>Ver todo <ArrowRight size={16}/></Link></div><div className={styles.categoryGrid}>{CATEGORIES.map(c=><Link to={'/explorar?categoria='+c.id} className={styles.categoryCard} key={c.id}><span className={styles.categoryIcon} style={{background:c.soft,color:c.color}}><CategoryIcon categoryId={c.id} size={20}/></span><span className={styles.categoryName}>{c.shortName}</span></Link>)}</div></section>
    <section className={styles.section} aria-labelledby="home-regiones"><div className={styles.sectionHead}><div><span className={styles.sectionKicker}>Chile de punta a punta</span><h2 id="home-regiones" className={styles.sectionTitle}>Recorre por región</h2></div></div><div className={styles.regionGrid}><Link to="/explorar?region=online" className={styles.regionCard}><span className={styles.regionInfo}><span className={styles.regionCode}>CL</span><span className={styles.regionName}>Atención online</span></span><span className={styles.regionCount}>{regionCounts.online??0}</span></Link>{regionsSorted.map(r=><Link key={r.id} to={'/explorar?region='+r.id} className={styles.regionCard}><span className={styles.regionInfo}><span className={styles.regionCode}>{r.code}</span><span className={styles.regionName}>{r.shortName}</span></span><span className={styles.regionCount}>{regionCounts[r.id]??0}</span></Link>)}</div></section>
    <section className={styles.ctaBand}><div><h2>Haz que descubran lo que haces.</h2><p>Publica tu perfil de Instagram y construye tu presencia en la vitrina. En esta etapa los espacios son gratuitos.</p></div><div className={styles.ctaActions}><Link to="/publicar" className="btn btn-primary btn-lg">Registrar mi negocio</Link></div></section>
    <FeedbackSection/>
  </div>
}


function FeedbackSection(){
 const [comment,setComment]=useState('');
 const [trap,setTrap]=useState('');
 const [sending,setSending]=useState(false);
 const [sent,setSent]=useState(false);
 const [error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(sending||sent)return;
  if(comment.trim().length<5){setError('Cuéntanos un poco más (al menos 5 caracteres).');return;}
  setError('');setSending(true);
  try{await sendFeedback(comment.trim(),trap);setSent(true);setComment('');}
  catch(e){setError(e instanceof Error?e.message:'No pudimos recibir tu comentario.');}
  finally{setSending(false);}
 }
 return <section className={styles.feedback} aria-labelledby="feedback-heading">
   <div><span className={styles.feedbackIcon}><MessageCircle size={20}/></span><h2 id="feedback-heading">¿Falta algo? Coméntamelo…</h2><p>Tu opinión ayuda a mejorar Vitrinea. El mensaje llegará directamente al administrador.</p></div>
   {sent?<div className={styles.feedbackThanks} role="status"><strong>¡Gracias por tu comentario!</strong><p>Lo recibimos correctamente.</p><button type="button" className="btn btn-secondary" onClick={()=>setSent(false)}>Enviar otro comentario</button></div>:<form className={styles.feedbackForm} onSubmit={submit}>
    <label className="field"><span className="field-label">Tu comentario</span><textarea className="textarea" rows={3} maxLength={1000} required value={comment} onChange={e=>setComment(e.target.value)} placeholder="¿Qué mejorarías de Vitrinea?"/></label>
    <label hidden aria-hidden="true">Dejar vacío<input tabIndex={-1} autoComplete="off" value={trap} onChange={e=>setTrap(e.target.value)}/></label>
    <small className="field-hint">No incluyas contraseñas ni información privada.</small>
    {error&&<p className="field-error" role="alert">{error}</p>}
    <button type="submit" className="btn btn-primary" disabled={sending}>{sending?'Enviando…':'Enviar comentario'}</button>
   </form>}
 </section>
}
