import { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Sparkles, Clock } from 'lucide-react';
import type { Business } from '../../types';
import { getCategory } from '../../config/categories';
import { getRegionName } from '../../config/chile';
import { resolveImageSrc } from '../../utils/images';
import { formatNumber, formatUpdatedAt, formatDate } from '../../utils/format';
import { useApp } from '../../state/AppContext';
import { CategoryIcon } from './CategoryIcon';
import styles from './BusinessCard.module.css';

interface BusinessCardProps {
  business: Business;
}

export const BusinessCard = memo(function BusinessCard({ business }: BusinessCardProps) {
  const { isFavorite, toggleFavorite, state } = useApp();
  const category = getCategory(business.primaryCategory);
  const favorite = isFavorite(business.id);
  const lastUpdated=business.updatedAt||business.createdAt;
  const updatedLabel=formatUpdatedAt(lastUpdated);
  const offerCount = useMemo(
    () =>
      state.products.reduce(
        (count, product) =>
          count +
          (product.businessId === business.id &&
          typeof product.offerPrice === 'number' &&
          product.offerPrice < product.price
            ? 1
            : 0),
        0,
      ),
    [state.products, business.id],
  );

  return (
    <article className={styles.card}>
      <Link
        to={`/vitrina/${business.slug}`}
        className={styles.media}
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={resolveImageSrc(business.cover)}
          referrerPolicy="no-referrer"
          onError={e=>{if(!e.currentTarget.src.endsWith("/images/businesses/placeholder.svg"))e.currentTarget.src=resolveImageSrc("images/businesses/placeholder.svg")}}
          alt=""
          loading="lazy"
          decoding="async"
          width={640}
          height={400}
        />
        {business.logo&&<span className={styles.profileImage}><img src={resolveImageSrc(business.logo)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.parentElement!.hidden=true}}/></span>}
      </Link>

      <div className={styles.badges}>
        {business.isNew && (
          <span className="badge badge-brand">
            <Sparkles size={12} aria-hidden="true" />
            Nuevo
          </span>
        )}
        {offerCount > 0 && (
          <span className="badge badge-teal">
            {offerCount === 1 ? '1 oferta' : `${offerCount} ofertas`}
          </span>
        )}
      </div>

      <button
        type="button"
        className={favorite ? `${styles.favBtn} ${styles.favActive}` : styles.favBtn}
        onClick={() => toggleFavorite(business.id)}
        aria-pressed={favorite}
        aria-label={favorite ? `Quitar ${business.name} de favoritos` : `Guardar ${business.name} en favoritos`}
      >
        <Heart size={18} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>

      <div className={styles.body}>
        <div className={styles.categoryRow}>
          <span
            className={styles.categoryDot}
            style={{ background: category.soft, color: category.color }}
            aria-hidden="true"
          >
            <CategoryIcon categoryId={business.primaryCategory} size={14} />
          </span>
          {category.shortName}
        </div>

        <h3 className={styles.title}>
          <Link to={`/vitrina/${business.slug}`}>{business.name}</Link>
        </h3>
        <p className={styles.tagline}>{business.tagline}</p>
        {updatedLabel&&<time className={styles.updatedStamp} dateTime={lastUpdated} title={'Última publicación aprobada: '+formatDate(lastUpdated)}><Clock size={13} aria-hidden="true"/> {updatedLabel}</time>}

        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <MapPin size={14} aria-hidden="true" />
            {business.regionId === 'online' ? 'Atención online · Chile' : business.commune + ', ' + getRegionName(business.regionId)}
          </span>
          {business.stats.favorites > 0 && (
            <span className={styles.metaItem}>
              <Heart size={13} aria-hidden="true" />
              {formatNumber(business.stats.favorites)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
});
