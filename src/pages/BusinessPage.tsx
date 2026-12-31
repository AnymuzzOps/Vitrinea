import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  MessageCircle,
  Music2,
  Share2,
  Truck,
} from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { getCategory } from '../config/categories';
import { getRegionName } from '../config/chile';
import { DELIVERY_LABELS } from '../config/labels';
import { getContrastText, getInitials, resolveImageSrc } from '../utils/images';
import { buildBusinessInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { shareContent } from '../utils/share';
import { formatUpdatedAt, formatDate } from '../utils/format';
import { ProductCard } from '../components/ui/ProductCard';
import styles from './BusinessPage.module.css';

export function BusinessPage() {
  const { slug } = useParams<{ slug: string }>();
  const { state, isFavorite, toggleFavorite, isFollowed, toggleFollow, recordStat, notify } = useApp();
  const visitedRef = useRef<string | null>(null);
  const [selectedPhoto,setSelectedPhoto]=useState<number|null>(null);
  const photoTrigger=useRef<HTMLElement|null>(null);
  useEffect(()=>setSelectedPhoto(null),[slug]);

  const business = useMemo(() => state.businesses.find((item) => item.slug === slug), [state.businesses, slug]);

  useEffect(() => {
    if (!business) return;
    if (visitedRef.current === business.id) return;
    visitedRef.current = business.id;
    recordStat(business.id, 'visits');
  }, [business, recordStat]);

  const products = useMemo(
    () => (business ? state.products.filter((product) => product.businessId === business.id) : []),
    [state.products, business],
  );

  if (!business) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.notFound}>
          <h1>No encontramos esa vitrina</h1>
          <p>Puede que el emprendimiento haya cambiado de dirección o ya no esté publicado.</p>
          <Link to="/explorar" className="btn btn-primary">
            <ArrowLeft size={17} aria-hidden="true" />
            Volver a explorar
          </Link>
        </div>
      </div>
    );
  }

  const category = getCategory(business.primaryCategory);
  const favorite = isFavorite(business.id);
  const followed = isFollowed(business.id);
  const brandText = getContrastText(business.brandColor);
  const lastUpdated=business.updatedAt||business.createdAt;
  const updatedLabel=formatUpdatedAt(lastUpdated);
  const waUrl = buildWhatsAppUrl(business.whatsapp, buildBusinessInquiryMessage(business.name));
  const gallery = business.gallery.filter((src) => src && src !== business.cover).slice(0, 6);
  const photos=[business.cover,...gallery];
  function openPhoto(index:number,trigger:HTMLElement){photoTrigger.current=trigger;setSelectedPhoto(index);}
  function closePhoto(){setSelectedPhoto(null);requestAnimationFrame(()=>photoTrigger.current?.focus({preventScroll:true}));}
  const templateClass =
    business.template === 'vibrante'
      ? styles.heroVibrante
      : business.template === 'editorial'
        ? styles.heroEditorial
        : '';

  const socialEntries: Array<{ label: string; url: string }> = [];
  if (business.socials.instagram) socialEntries.push({ label: 'Instagram', url: business.socials.instagram });
  if (business.socials.facebook) socialEntries.push({ label: 'Facebook', url: business.socials.facebook });
  if (business.socials.tiktok) socialEntries.push({ label: 'TikTok', url: business.socials.tiktok });
  if (business.socials.website) socialEntries.push({ label: 'Sitio web', url: business.socials.website });

  async function handleShare() {
    if (!business) return;
    const url = `${window.location.origin}${window.location.pathname}#/vitrina/${business.slug}`;
    const result = await shareContent({
      title: business.name,
      text: `${business.name} — ${business.tagline}`,
      url,
    });
    recordStat(business.id, 'shares');
    if (result === 'shared') notify('¡Gracias por compartir esta vitrina!');
    else if (result === 'copied') notify('Copiamos el enlace de la vitrina a tu portapapeles.');
    else if (result === 'unsupported') notify('No pudimos compartir automáticamente. Copia el enlace de la barra.', 'info');
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.backRow}>
        <Link to="/explorar" className={styles.backLink}>
          <ArrowLeft size={17} aria-hidden="true" />
          Volver al catálogo
        </Link>
        {business.isDemo && <span className="badge badge-sun">Contenido de demostración</span>}
      </div>

      <article
        className={styles.business}
        style={{ '--biz': business.brandColor, '--biz-on': brandText } as CSSProperties}
      >
        <header className={`${styles.hero} ${templateClass}`}>
          <button type="button" className={styles.cover} aria-label={'Ampliar portada de '+business.name} onClick={e=>openPhoto(0,e.currentTarget)}>
            <img
              src={resolveImageSrc(business.cover)}
              referrerPolicy="no-referrer"
              onError={e=>{if(!e.currentTarget.src.endsWith("/images/businesses/placeholder.svg"))e.currentTarget.src=resolveImageSrc("images/businesses/placeholder.svg")}}
              alt={`Portada de ${business.name}`}
              decoding="async"
              width={1200}
              height={675}
            />
            <span className={styles.expandIcon} aria-hidden="true"><Maximize2 size={18}/></span>
          </button>
          <div className={styles.heroBody}>
            <div className={styles.titleRow}>
              <div className={styles.logo} aria-hidden={!business.logo}>
                {business.logo ? (
                  <img
                    src={resolveImageSrc(business.logo)}
                    alt={`Logo de ${business.name}`}
                    loading="lazy"
                    decoding="async"
                    width={64}
                    height={64}
                  />
                ) : (
                  getInitials(business.name)
                )}
              </div>
              <div className={styles.titleBlock}>
                <div className={styles.badges}>
                  <span className="badge badge-neutral">{category.name}</span>
                  {business.isNew && <span className="badge badge-brand">Nuevo</span>}
                  {business.featured && <span className="badge badge-sun">Destacado</span>}
                </div>
                <h1 className={styles.name}>{business.name}</h1>
                <p className={styles.tagline}>{business.tagline}</p>
              </div>
            </div>

            <div className={styles.meta}>
              <span className={styles.metaItem}>
                <MapPin size={16} aria-hidden="true" />
                {business.regionId === 'online' ? 'Atención online · Chile' : business.commune + ', ' + getRegionName(business.regionId)}
              </span>
              {updatedLabel&&<time className={styles.updatedStamp} dateTime={lastUpdated} title={'Última publicación aprobada: '+formatDate(lastUpdated)}><Clock size={15} aria-hidden="true"/> {updatedLabel}</time>}
            </div>

            <div className={styles.actions}>
              {business.socials.website&&<a href={business.socials.website} target="_blank" rel="noopener noreferrer" className={'btn btn-primary '+styles.websiteCta} onClick={()=>recordStat(business.id,'contacts')}><Globe size={19} aria-hidden="true"/> Visitar sitio web <ExternalLink size={15} aria-hidden="true"/></a>}
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={business.socials.website?'btn btn-secondary':'btn btn-primary'}
                  onClick={() => recordStat(business.id, 'contacts')}
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  Contactar por WhatsApp
                </a>
              ) : business.socials.instagram ? (
                <a href={business.socials.instagram} target="_blank" rel="noopener noreferrer" className={business.socials.website?'btn btn-secondary':'btn btn-primary'} onClick={()=>recordStat(business.id,'contacts')}>
                  <MessageCircle size={18} aria-hidden="true"/> Contactar por Instagram
                </a>
              ) : null}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => toggleFavorite(business.id)}
                aria-pressed={favorite}
              >
                <Heart size={17} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
                {favorite ? 'Guardado' : 'Guardar'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => toggleFollow(business.id)}
                aria-pressed={followed}
              >
                <Check size={17} aria-hidden="true" />
                {followed ? 'Siguiendo' : 'Seguir'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleShare}>
                <Share2 size={17} aria-hidden="true" />
                Compartir
              </button>
            </div>
          </div>
        </header>

        <div className={styles.layout}>
          <div className={styles.main}>
            <section className={styles.section} aria-labelledby="biz-historia">
              <h2 id="biz-historia">Conoce este negocio</h2>
              <p className={styles.description}>{business.description}</p>
            </section>

            {business.subcategories.length > 0 && (
              <section className={styles.section} aria-labelledby="biz-especialidades">
                <h2 id="biz-especialidades">Especialidades</h2>
                <div className={styles.badges}>
                  {business.subcategories.map((sub) => (
                    <span key={sub} className="chip chip-sm">
                      {sub}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className={styles.section} aria-labelledby="biz-catalogo">
              <h2 id="biz-catalogo">
                Catálogo {products.length > 0 ? `(${products.length})` : ''}
              </h2>
              {products.length > 0 ? (
                <div className={styles.productGrid}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} business={business} />
                  ))}
                </div>
              ) : (
                <p className={styles.description}>
                  Consulta productos, servicios y precios directamente con el emprendimiento.
                </p>
              )}
            </section>

            {gallery.length > 0 && (
              <section className={styles.section} aria-labelledby="biz-galeria">
                <h2 id="biz-galeria">Galería</h2>
                <div className={styles.gallery}>
                  {gallery.map((src, index) => (
                    <button type="button" key={`${src}-${index}`} className={styles.galleryItem} aria-label={`Ampliar fotografía ${index+1} de ${business.name}`} onClick={e=>openPhoto(index+1,e.currentTarget)}>
                      <img
                        src={resolveImageSrc(src)}
                        alt={`Fotografía ${index + 1} de ${business.name}`}
                        loading="lazy"
                        decoding="async"
                        width={480}
                        height={360}
                        referrerPolicy="no-referrer"
                        onError={e=>{if(!e.currentTarget.src.endsWith("/images/businesses/placeholder.svg"))e.currentTarget.src=resolveImageSrc("images/businesses/placeholder.svg")}}
                      />
                      <span className={styles.expandIcon} aria-hidden="true"><Maximize2 size={16}/></span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className={styles.side} aria-label="Información de contacto y atención">
            <h2>Información y contacto</h2>

            <div className={styles.sideBlock}>
              <span className={styles.sideLabel}>Horarios</span>
              <div className={styles.sideList}>
                {business.hours.length > 0 ? (
                  business.hours.map((line) => (
                    <span key={line} className={styles.sideListItem}>
                      <Clock size={15} aria-hidden="true" />
                      {line}
                    </span>
                  ))
                ) : (
                  <span className={styles.sideListItem}>Horario por confirmar.</span>
                )}
              </div>
            </div>

            <div className={styles.sideBlock}>
              <span className={styles.sideLabel}>Entrega</span>
              <div className={styles.sideList}>
                {business.delivery.length > 0 ? (
                  business.delivery.map((method) => (
                    <span key={method} className={styles.sideListItem}>
                      <Truck size={15} aria-hidden="true" />
                      {DELIVERY_LABELS[method]}
                    </span>
                  ))
                ) : (
                  <span className={styles.sideListItem}>{business.deliveryStatus==='digital'?'Atención o servicio online':business.deliveryStatus==='not_offered'?'No realiza entregas':'Consulta condiciones de entrega.'}</span>
                )}
                {business.deliveryDetails&&<span className={styles.sideListItem}>{business.deliveryDetails}</span>}
              </div>
            </div>

            <div className={styles.sideBlock}>
              <span className={styles.sideLabel}>Ubicación</span>
              <div className={styles.sideList}>
                <span className={styles.sideListItem}>
                  <MapPin size={15} aria-hidden="true" />
                  {business.regionId === 'online' ? 'Atención online · Chile' : business.commune + ', Región de ' + getRegionName(business.regionId)}
                </span>
              </div>
            </div>

            {(business.email || socialEntries.length > 0) && (
              <div className={styles.sideBlock}>
                <span className={styles.sideLabel}>Canales de contacto</span>
                <div className={styles.socialList}>
                  {business.email && (
                    <a className={styles.socialLink} href={`mailto:${business.email}`}>
                      <Globe size={15} aria-hidden="true" />
                      {business.email}
                    </a>
                  )}
                  {socialEntries.map((entry) => (
                    <a
                      key={entry.label}
                      className={styles.socialLink}
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {entry.label === 'TikTok' ? (
                        <Music2 size={15} aria-hidden="true" />
                      ) : (
                        <ExternalLink size={15} aria-hidden="true" />
                      )}
                      {entry.label}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {business.isDemo && (
              <div className="notice notice-demo">
                <span>
                  Esta vitrina es parte del contenido de demostración: su información y catálogo son ficticios.
                </span>
              </div>
            )}
          </aside>
        </div>
      </article>
      {selectedPhoto!==null&&<GalleryViewer photos={photos} initialIndex={selectedPhoto} name={business.name} onClose={closePhoto}/>}
    </div>
  );
}

/** Native modal: focus is trapped, Escape closes, and the browser puts it above sticky navigation. */
function GalleryViewer({photos,initialIndex,name,onClose}:{photos:string[];initialIndex:number;name:string;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [index,setIndex]=useState(initialIndex);
 const start=useRef<number|null>(null);
 const current=Math.min(index,photos.length-1);
 const change=(delta:number)=>setIndex(i=>(i+delta+photos.length)%photos.length);
 useEffect(()=>{
  const el=dialog.current;if(!el)return;
  if(!el.open)el.showModal();
  document.body.classList.add('modal-open');
  return ()=>document.body.classList.remove('modal-open');
 },[]);
 return <dialog ref={dialog} className={styles.galleryDialog} aria-label={`Galería de ${name}`} onClose={onClose} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();change(-1)}else if(e.key==='ArrowRight'){e.preventDefault();change(1)}}}>
  <div className={styles.viewerPanel}>
   <div className={styles.viewerTop}><span>{name} · {current+1} / {photos.length}</span><button type="button" className={styles.viewerButton} aria-label="Cerrar galería" onClick={()=>dialog.current?.close()} autoFocus><X size={24}/></button></div>
   <div className={styles.viewerImage} onTouchStart={e=>{start.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{const x=e.changedTouches[0]?.clientX;if(start.current!==null&&x!==undefined&&Math.abs(x-start.current)>45)change(x<start.current?1:-1);start.current=null}}>
    <img key={photos[current]} src={resolveImageSrc(photos[current])} alt={current===0?`Portada de ${name}`:`Fotografía ${current} de ${name}`} referrerPolicy="no-referrer" onError={e=>{if(!e.currentTarget.src.endsWith('/images/businesses/placeholder.svg'))e.currentTarget.src=resolveImageSrc('images/businesses/placeholder.svg')}}/>
   </div>
   {photos.length>1&&<div className={styles.viewerControls}><button type="button" className={styles.viewerButton} aria-label="Fotografía anterior" onClick={()=>change(-1)}><ChevronLeft size={24}/></button><span aria-live="polite">{current+1} de {photos.length}</span><button type="button" className={styles.viewerButton} aria-label="Fotografía siguiente" onClick={()=>change(1)}><ChevronRight size={24}/></button></div>}
  </div>
 </dialog>
}
