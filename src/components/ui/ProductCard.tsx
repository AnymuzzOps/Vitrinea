import { memo } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from './VitrineaIcons';
import type { Business, Product } from '../../types';
import { AVAILABILITY_LABELS, PRODUCT_KIND_LABELS } from '../../config/labels';
import { discountPercent, effectivePrice, formatCLP, isOnOffer } from '../../utils/format';
import { resolveImageSrc } from '../../utils/images';
import { buildProductInquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { useApp } from '../../state/AppContext';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  business: Business;
}

export const ProductCard = memo(function ProductCard({ product, business }: ProductCardProps) {
  const { recordStat } = useApp();
  const onOffer = isOnOffer(product);
  const price = effectivePrice(product);
  const discount = onOffer && product.offerPrice !== null ? discountPercent(product.price, product.offerPrice) : 0;
  const waUrl = buildWhatsAppUrl(
    business.whatsapp,
    buildProductInquiryMessage(product.name, business.name, product.kind),
  );
  const soldOut = product.availability === 'agotado';
  const image = product.images[0] ?? business.cover;

  return (
    <article className={`${styles.card} ${soldOut ? styles.soldOut : ''}`}>
      <div className={styles.media}>
        <img
          src={resolveImageSrc(image)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          width={480}
          height={360}
        />
        <div className={styles.badges}>
          {onOffer && discount > 0 && <span className="badge badge-brand">-{discount}%</span>}
          {product.featured && <span className="badge badge-sun">Destacado</span>}
        </div>
      </div>

      <div className={styles.body}>
        <span className={styles.kind}>
          {PRODUCT_KIND_LABELS[product.kind]} · {AVAILABILITY_LABELS[product.availability]}
        </span>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.description}>{product.description}</p>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatCLP(price)}</span>
          {onOffer && <span className={styles.oldPrice}>{formatCLP(product.price)}</span>}
          {product.priceIsReference && <span className={styles.refNote}>Valor referencial</span>}
          {product.offerText && <span className="badge badge-teal">{product.offerText}</span>}
        </div>

        <div className={styles.actions}>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
              onClick={() => recordStat(business.id, 'contacts')}
              aria-label={`Consultar por ${product.name} por WhatsApp`}
            >
              <MessageCircle size={16} aria-hidden="true" />
              Consultar
            </a>
          ) : (
            <Link to={`/vitrina/${business.slug}`} className="btn btn-secondary btn-sm">
              Ver en la vitrina
            </Link>
          )}
        </div>
      </div>
    </article>
  );
});
