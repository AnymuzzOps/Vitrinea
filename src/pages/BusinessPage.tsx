import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  MessageCircle,
  Music2,
  Share2,
  Truck,
  Users,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import { getCategory } from '../config/categories';
import { getRegionName } from '../config/chile';
import { DELIVERY_LABELS } from '../config/labels';
import { formatNumber, pluralize } from '../utils/format';
import { getContrastText, getInitials, resolveImageSrc } from '../utils/images';
import { buildBusinessInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { shareContent } from '../utils/share';
import { ProductCard } from '../components/ui/ProductCard';
import styles from './BusinessPage.module.css';

export function BusinessPage() {
  const { slug } = useParams<{ slug: string }>();
  const { state, isFavorite, toggleFavorite, isFollowed, toggleFollow, recordStat, notify } = useApp();
  const visitedRef = useRef<string | null>(null);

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
  const localStats = state.stats[business.id];
  const visits = business.stats.visits + (localStats?.visits ?? 0);
  const contacts = business.stats.contacts + (localStats?.contacts ?? 0);
  const brandText = getContrastText(business.brandColor);
  const waUrl = buildWhatsAppUrl(business.whatsapp, buildBusinessInquiryMessage(business.name));
  const gallery = business.gallery.filter((src) => src && src !== business.cover).slice(0, 6);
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
          <div className={styles.cover}>
            <img
              src={resolveImageSrc(business.cover)}
              alt={`Portada de ${business.name}`}
              decoding="async"
              width={1200}
              height={675}
            />
          </div>
          <div className={styles.heroBody}>
            <div className={styles.titleRow}>
              <div className={styles.logo} aria-hidden="true">
                {business.logo ? (
                  <img
                    src={resolveImageSrc(business.logo)}
                    alt=""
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
                {business.commune}, {getRegionName(business.regionId)}
              </span>
              <span className={styles.metaItem}>
                <Users size={16} aria-hidden="true" />
                {pluralize(visits, 'visita', 'visitas')}
              </span>
              {contacts > 0 && (
                <span className={styles.metaItem}>
                  <MessageCircle size={16} aria-hidden="true" />
                  {formatNumber(contacts)} contactos
                </span>
              )}
            </div>

            <div className={styles.actions}>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  onClick={() => recordStat(business.id, 'contacts')}
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  Contactar por WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled
                  title="Esta vitrina de demostración no tiene un número de WhatsApp real"
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  WhatsApp no disponible
                </button>
              )}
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
              <h2 id="biz-historia">Sobre este emprendimiento</h2>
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
                  Este emprendimiento aún no ha publicado productos ni servicios en su vitrina.
                </p>
              )}
            </section>

            {gallery.length > 0 && (
              <section className={styles.section} aria-labelledby="biz-galeria">
                <h2 id="biz-galeria">Galería</h2>
                <div className={styles.gallery}>
                  {gallery.map((src, index) => (
                    <div key={`${src}-${index}`} className={styles.galleryItem}>
                      <img
                        src={resolveImageSrc(src)}
                        alt={`Fotografía ${index + 1} de ${business.name}`}
                        loading="lazy"
                        decoding="async"
                        width={480}
                        height={360}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className={styles.side} aria-label="Información de contacto y atención">
            <h2>Información útil</h2>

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
                  <span className={styles.sideListItem}>Consulta condiciones de entrega.</span>
                )}
              </div>
            </div>

            <div className={styles.sideBlock}>
              <span className={styles.sideLabel}>Ubicación</span>
              <div className={styles.sideList}>
                <span className={styles.sideListItem}>
                  <MapPin size={15} aria-hidden="true" />
                  {business.commune}, Región de {getRegionName(business.regionId)}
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
    </div>
  );
}
