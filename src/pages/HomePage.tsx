import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Instagram, MapPin, Plus, Search, Store } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { CATEGORIES, getCategory } from '../config/categories';
import { REGIONS, getRegionName } from '../config/chile';
import { countBusinessesByRegion } from '../utils/search';
import { resolveImageSrc } from '../utils/images';
import { CategoryIcon } from '../components/ui/CategoryIcon';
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
          <span className={styles.edition}><span className={styles.liveDot}/> Edición inaugural · Chile</span>
          <h1 id="hero" className={styles.heroTitle}>Lo bueno está<br/> <em>cerca de ti.</em></h1>
          <p className={styles.heroText}>Descubre negocios reales, conoce sus historias y conecta directamente con quienes los hacen posibles.</p>
          <div className={styles.heroActions}><Link to="/explorar" className="btn btn-primary">Explorar <ArrowRight size={18}/></Link><Link to="/publicar" className="btn btn-secondary">Exponer gratis <Plus size={18}/></Link></div>
        </div>
        <div className={styles.heroAside}>
          <span><Store size={22}/> LA VITRINA</span><b>{String(featured.length).padStart(2,'0')}<small> / {SLOTS}</small></b><p>Espacios destacados en esta edición.<br/>Inscripción gratuita de lanzamiento.</p>
        </div>
      </div>
      <div className={styles.galleryHeader}><h2>En exposición</h2><span>DESCUBRE · CONECTA · APOYA</span></div>
      <div className={styles.exhibitionGrid} aria-label="Diez espacios de exposición">
        {slots.map((business,i)=>business?<article className={styles.exhibitCard} key={business.id}>
          <Link to={'/vitrina/'+business.slug} className={styles.exhibitImage} aria-label={'Ver vitrina de '+business.name}>
            <img src={resolveImageSrc(business.cover)} alt={'Portada de '+business.name} loading={i===0?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onError={e=>{if(!e.currentTarget.src.endsWith('/images/businesses/placeholder.svg'))e.currentTarget.src=resolveImageSrc(FALLBACK_COVER)}}/>
            <span className={styles.exhibitNo}>N.º {String(i+1).padStart(2,'0')}</span>
          </Link>
          <div className={styles.exhibitContent}><span className={styles.exhibitCategory}>{getCategory(business.primaryCategory).shortName}</span><Link className={styles.exhibitTitle} to={'/vitrina/'+business.slug}>{business.name} <ArrowUpRight size={18}/></Link><p>{business.tagline}</p><span className={styles.exhibitLocation}><MapPin size={13}/>{business.regionId==='online'?'Atención online · Chile':business.commune+', '+getRegionName(business.regionId)}</span>{business.socials.instagram&&<a href={business.socials.instagram} target="_blank" rel="noopener noreferrer" className={styles.instagramLink}><Instagram size={15}/> Instagram <ArrowUpRight size={12}/></a>}</div>
        </article>:<Link key={'slot-'+i} to="/publicar" className={styles.openSlot} aria-label={'Postular al espacio '+(i+1)+' gratuito'}>
          <span className={styles.slotNumber}>N.º {String(i+1).padStart(2,'0')}</span><div className={styles.slotArt}><span><Plus size={28} strokeWidth={1.5}/></span></div><div><strong>Tu vitrina aquí</strong><small>Espacio disponible</small></div><span className={styles.slotCta}>Postular <ArrowUpRight size={14}/></span>
        </Link>)}
      </div>
      {featured.length===0&&<p className={styles.emptyNote}>Aún no hay vitrinas destacadas. Sé parte de la primera edición.</p>}
      <div className={styles.galleryFooter}><span>Solo negocios publicados · Sin anuncios de relleno</span><Link className={styles.viewAll} to="/explorar">Ver todos los negocios <ArrowRight size={16}/></Link></div>
    </section>
    <section className={styles.searchWrap} aria-label="Buscar en Vitrinea">
      <form className={styles.searchBar} onSubmit={handleSearch} role="search"><label htmlFor="home-search" className="sr-only">Buscar emprendimientos</label><input id="home-search" type="search" placeholder="Busca por emprendimiento, oficio o comuna…" value={query} onChange={e=>setQuery(e.target.value)}/><button className="btn btn-primary" type="submit"><Search size={19}/> Buscar</button></form>
      <p className={styles.searchHint}>{visibleBusinesses.length} {visibleBusinesses.length===1?'emprendimiento publicado':'emprendimientos publicados'} · Directorio abierto a todo Chile.</p>
    </section>
    <section className={styles.section} aria-labelledby="home-categorias"><div className={styles.sectionHead}><div><span className={styles.sectionKicker}>Explora por rubro</span><h2 id="home-categorias" className={styles.sectionTitle}>¿Qué estás buscando hoy?</h2></div><Link to="/explorar" className={styles.viewAll}>Ver todo <ArrowRight size={16}/></Link></div><div className={styles.categoryGrid}>{CATEGORIES.map(c=><Link to={'/explorar?categoria='+c.id} className={styles.categoryCard} key={c.id}><span className={styles.categoryIcon} style={{background:c.soft,color:c.color}}><CategoryIcon categoryId={c.id} size={20}/></span><span className={styles.categoryName}>{c.shortName}</span></Link>)}</div></section>
    <section className={styles.section} aria-labelledby="home-regiones"><div className={styles.sectionHead}><div><span className={styles.sectionKicker}>Chile de punta a punta</span><h2 id="home-regiones" className={styles.sectionTitle}>Recorre por región</h2></div></div><div className={styles.regionGrid}><Link to="/explorar?region=online" className={styles.regionCard}><span className={styles.regionInfo}><span className={styles.regionCode}>CL</span><span className={styles.regionName}>Atención online</span></span><span className={styles.regionCount}>{regionCounts.online??0}</span></Link>{regionsSorted.map(r=><Link key={r.id} to={'/explorar?region='+r.id} className={styles.regionCard}><span className={styles.regionInfo}><span className={styles.regionCode}>{r.code}</span><span className={styles.regionName}>{r.shortName}</span></span><span className={styles.regionCount}>{regionCounts[r.id]??0}</span></Link>)}</div></section>
    <section className={styles.ctaBand}><div><h2>Haz que descubran lo que haces.</h2><p>Publica tu perfil de Instagram y construye tu presencia en la vitrina. En esta etapa los espacios son gratuitos.</p></div><div className={styles.ctaActions}><Link to="/publicar" className="btn btn-primary btn-lg">Registrar mi negocio</Link></div></section>
  </div>
}
