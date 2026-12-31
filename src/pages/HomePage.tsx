import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, Globe, MapPin, Plus, Search, MessageCircle, Store } from '../components/ui/VitrineaIcons';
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
const ZONES = [
  { name: 'Norte', regions: REGIONS.slice(0,4) },
  { name: 'Centro', regions: REGIONS.slice(4,8) },
  { name: 'Centro sur', regions: REGIONS.slice(8,12) },
  { name: 'Sur y austral', regions: REGIONS.slice(12,16) },
];
const PRIMARY_RUBROS = ['gastronomia','moda','hogar','belleza','artesania','servicios','eventos','tecnologia'];
const SORTED_CATEGORIES = [...CATEGORIES].sort((a,b)=>{
  const ai=PRIMARY_RUBROS.indexOf(a.id), bi=PRIMARY_RUBROS.indexOf(b.id);
  return (ai<0?99:ai)-(bi<0?99:bi);
});

export function HomePage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [wide, setWide] = useState(()=>typeof window.matchMedia==='function'&&window.matchMedia('(min-width: 900px)').matches);
  useEffect(()=>{
    if(typeof window.matchMedia!=='function')return;
    const media=window.matchMedia('(min-width: 900px)');
    const onChange=()=>setWide(media.matches);
    media.addEventListener('change',onChange);
    return ()=>media.removeEventListener('change',onChange);
  },[]);
  useEffect(()=>{
    if(new URLSearchParams(location.search).get('seccion')!=='regiones')return;
    const frame=requestAnimationFrame(()=>document.getElementById('home-regiones')?.scrollIntoView({block:'start',behavior:'auto'}));
    return ()=>cancelAnimationFrame(frame);
  },[location.key,location.search]);
  const visibleBusinesses = useMemo(()=>state.businesses.filter(b=>!b.isDemo),[state.businesses]);
  const featured = useMemo(() => [...visibleBusinesses].filter(b=>b.featured).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)).slice(0,SLOTS),[visibleBusinesses]);
  const slots = Array.from({length:SLOTS},(_,i)=>featured[i]??null);
  const regionCounts = useMemo(()=>countBusinessesByRegion(visibleBusinesses),[visibleBusinesses]);
  function handleSearch(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const params=new URLSearchParams();
    const q=query.trim();
    if(q) params.set('q',q);
    if(searchLocation){
      const [region,commune]=searchLocation.split('|');
      params.set('region',region);
      if(commune)params.set('comuna',commune);
    }
    navigate('/explorar'+(params.toString()?'?'+params.toString():''));
  }
  const searchArea = <div className={styles.searchWrap} aria-label="Buscar en Vitrinea">
    <form className={styles.searchBar} onSubmit={handleSearch} role="search">
      <div className={styles.searchInput}>
        <Search size={20} aria-hidden="true"/>
        <label htmlFor="home-search" className="sr-only">Buscar emprendimientos</label>
        <input id="home-search" type="search" placeholder="Busca un negocio, producto o servicio" value={query} onChange={e=>setQuery(e.target.value)}/>
      </div>
      <div className={styles.searchLocation}>
        <MapPin size={18} aria-hidden="true"/>
        <label htmlFor="home-location" className="sr-only">Comuna o región</label>
        <select id="home-location" className="select" value={searchLocation} onChange={e=>setSearchLocation(e.target.value)}>
          <option value="">Todas las comunas</option>
          <option value="online">Atención online</option>
          {REGIONS.map(r=><optgroup key={r.id} label={r.shortName}>
            <option value={r.id}>Toda la región de {r.shortName}</option>
            {r.communes.map(c=><option key={c} value={r.id+'|'+c}>{c}</option>)}
          </optgroup>)}
        </select>
      </div>
      <button className="btn btn-primary" type="submit">Buscar <ArrowRight size={17} aria-hidden="true"/></button>
    </form>
  </div>;
  return <div className={'container '+styles.page}>
    <section className={styles.exhibition} aria-labelledby="hero">
      <div className={styles.exhibitionHeader}>
        <div className={styles.heroTextBlock}>
          <h1 id="hero" className={styles.heroTitle}>Lo bueno está cerca de ti.</h1>
          <div className={styles.heroText}><span className={styles.heroLong}>Descubre productos y servicios de emprendimientos chilenos. Conoce su trabajo y contáctalos directamente.</span><span className={styles.heroShort}>Encuentra negocios por rubro y comuna de Chile.</span><Link to="/publicar" className={styles.heroFree}>Publica gratis <ArrowRight size={14} aria-hidden="true"/></Link></div>
        </div>
      </div>
      {wide&&searchArea}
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
      {!wide&&searchArea}
    </section>

    <section className={styles.section} aria-labelledby="home-categorias">
      <div className={styles.sectionHead}>
        <div><h2 id="home-categorias" className={styles.sectionTitle}>Encuentra lo que necesitas</h2>
        <p className={styles.sectionSub}>Explora por rubro y descubre negocios que ofrecen lo que buscas.</p></div>
        <button type="button" className={styles.viewAll} aria-expanded={showAllCategories} aria-controls="home-rubros" onClick={()=>setShowAllCategories(v=>!v)}>{showAllCategories?'Mostrar menos categorías':'Ver todas las categorías'} <ArrowRight size={16} aria-hidden="true"/></button>
      </div>
      <div id="home-rubros" className={styles.categoryGrid}>
        {(showAllCategories?SORTED_CATEGORIES:SORTED_CATEGORIES.slice(0,8)).map(c=><Link to={'/explorar?categoria='+c.id} className={styles.categoryCard} key={c.id}>
          <span className={styles.categoryIcon} style={{background:c.soft,color:c.color}}><CategoryIcon categoryId={c.id} size={20}/></span>
          <span className={styles.categoryName}>{c.name}</span><ChevronRight size={17} className={styles.categoryArrow} aria-hidden="true"/>
        </Link>)}
      </div>
    </section>

    <section className={styles.regionSection} aria-labelledby="home-regiones">
      <div className={styles.sectionHead}>
        <div><h2 id="home-regiones" className={styles.sectionTitle}>Explora Chile por región</h2>
        <p className={styles.sectionSub}>Elige una región y encuentra emprendimientos por comuna.</p></div>
        <Link to="/explorar" className={styles.viewAll}>Ver todo Chile <ArrowRight size={16} aria-hidden="true"/></Link>
      </div>
      <div className={styles.zoneGrid}>
        {ZONES.map(z=><article className={styles.zoneCard} key={z.name}>
          <h3 className={styles.zoneTitle}><MapPin size={16} aria-hidden="true"/> {z.name}</h3>
          <ul>{z.regions.map(r=><li key={r.id}><Link to={'/explorar?region='+r.id} className={styles.regionCard}>
            <span>{r.shortName}</span><span className={styles.regionEnd}>{(regionCounts[r.id]??0)>0&&<small title="Emprendimientos publicados">{regionCounts[r.id]}</small>}<ChevronRight size={17} aria-hidden="true"/></span>
          </Link></li>)}</ul>
        </article>)}
      </div>
      <Link className={styles.onlineLink} to="/explorar?region=online"><Globe size={19} aria-hidden="true"/><span><strong>Atención online</strong><small>Descubre negocios que atienden sin importar tu región.</small></span><ChevronRight size={17} aria-hidden="true"/></Link>
    </section>

    <section className={styles.ctaBand} aria-labelledby="home-publicar">
      <div className={styles.ctaLead}><span className={styles.ctaIcon}><Store size={30} aria-hidden="true"/></span><div><h2 id="home-publicar">Tu negocio merece una vitrina.</h2><p>Muestra lo que haces, publica tus imágenes y facilita el contacto directo con tus clientes. La inscripción es gratuita.</p></div></div>
      <div className={styles.ctaActions}><Link to="/publicar" className="btn btn-primary btn-lg">Publicar gratis <ArrowRight size={17} aria-hidden="true"/></Link></div>
    </section>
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
   <div><span className={styles.feedbackIcon}><MessageCircle size={20}/></span><h2 id="feedback-heading">Ayúdanos a mejorar Vitrinea</h2><p>¿Qué te gustaría encontrar o mejorar? Leemos tus sugerencias directamente.</p></div>
   {sent?<div className={styles.feedbackThanks} role="status"><strong>¡Gracias por tu comentario!</strong><p>Lo recibimos correctamente.</p><button type="button" className="btn btn-secondary" onClick={()=>setSent(false)}>Enviar otro comentario</button></div>:<form className={styles.feedbackForm} onSubmit={submit}>
    <label className="field"><span className="field-label">Tu comentario</span><textarea className="textarea" rows={3} maxLength={1000} required value={comment} onChange={e=>setComment(e.target.value)} placeholder="¿Qué mejorarías de Vitrinea?"/></label>
    <label hidden aria-hidden="true">Dejar vacío<input tabIndex={-1} autoComplete="off" value={trap} onChange={e=>setTrap(e.target.value)}/></label>
    <small className="field-hint">No incluyas contraseñas ni información privada.</small>
    {error&&<p className="field-error" role="alert">{error}</p>}
    <button type="submit" className="btn btn-primary" disabled={sending}>{sending?'Enviando…':'Enviar comentario'}</button>
   </form>}
 </section>
}
