import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Search, Store } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { CAMPAIGNS } from '../config/campaigns';
import { CATEGORIES } from '../config/categories';
import { REGIONS } from '../config/chile';
import { countBusinessesByRegion } from '../utils/search';
import { resolveImageSrc } from '../utils/images';
import { pluralize } from '../utils/format';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { BusinessCard } from '../components/ui/BusinessCard';
import { ProductCard } from '../components/ui/ProductCard';
import styles from './HomePage.module.css';

const TONE_CLASS: Record<string, string> = {
  brand: styles.heroToneBrand ?? '',
  sun: styles.heroToneSun ?? '',
  teal: styles.heroToneTeal ?? '',
};

export function HomePage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [campaignIndex, setCampaignIndex] = useState(0);
  const [query, setQuery] = useState('');

  const campaign = CAMPAIGNS[campaignIndex] ?? CAMPAIGNS[0];

  const featured = useMemo(() => {
    const sorted = [...state.businesses].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.stats.visits - a.stats.visits;
    });
    return sorted.slice(0, 8);
  }, [state.businesses]);

  const offerProducts = useMemo(() => {
    return state.products
      .filter((product) => typeof product.offerPrice === 'number' && product.offerPrice < product.price)
      .slice(0, 4);
  }, [state.products]);

  const regionCounts = useMemo(() => countBusinessesByRegion(state.businesses), [state.businesses]);
  const regionsSorted = useMemo(
    () =>
      [...REGIONS].sort((a, b) => {
        const diff = (regionCounts[b.id] ?? 0) - (regionCounts[a.id] ?? 0);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, 'es');
      }),
    [regionCounts],
  );

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/explorar?q=${encodeURIComponent(trimmed)}` : '/explorar');
  }

  function goToCampaign(index: number) {
    if (CAMPAIGNS.length === 0) return;
    const next = (index + CAMPAIGNS.length) % CAMPAIGNS.length;
    setCampaignIndex(next);
  }

  return (
    <div className={`container ${styles.page}`}>
      <section className={`${styles.hero} ${TONE_CLASS[campaign.tone] ?? ''}`} aria-label="Destacados">
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <Store size={13} aria-hidden="true" />
            {campaign.eyebrow}
          </span>
          <h1 className={styles.heroTitle}>{campaign.title}</h1>
          <p className={styles.heroText}>{campaign.description}</p>

          <div className={styles.heroActions}>
            <Link to={campaign.ctaTo} className={`btn btn-lg ${styles.heroCta}`}>
              {campaign.ctaLabel}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <span className={styles.heroNote}>{campaign.note}</span>

          <div className={styles.heroControls}>
            <button
              type="button"
              className={styles.heroArrow}
              onClick={() => goToCampaign(campaignIndex - 1)}
              aria-label="Campaña anterior"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <div className={styles.heroDots}>
              {CAMPAIGNS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    index === campaignIndex ? `${styles.heroDot} ${styles.heroDotActive}` : styles.heroDot
                  }
                  onClick={() => setCampaignIndex(index)}
                  aria-label={`Ver campaña ${index + 1}: ${item.eyebrow}`}
                  aria-current={index === campaignIndex ? 'true' : undefined}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.heroArrow}
              onClick={() => goToCampaign(campaignIndex + 1)}
              aria-label="Campaña siguiente"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={styles.heroMedia}>
          <img
            src={resolveImageSrc(campaign.image)}
            alt={campaign.imageAlt}
            decoding="async"
            width={720}
            height={520}
          />
        </div>
      </section>

      <section className={styles.searchWrap} aria-label="Buscar en Vitrinea">
        <form className={styles.searchBar} onSubmit={handleSearch} role="search">
          <label htmlFor="home-search" className="sr-only">
            Buscar emprendimientos, productos o servicios
          </label>
          <input
            id="home-search"
            type="search"
            placeholder="Busca por producto, oficio, comuna o emprendimiento…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={18} aria-hidden="true" />
            Buscar
          </button>
        </form>
        <p className={styles.searchHint}>
          {pluralize(state.businesses.length, 'emprendimiento publicado', 'emprendimientos publicados')} en las 16
          regiones de Chile.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="home-categorias">
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionKicker}>Explora por rubro</span>
            <h2 id="home-categorias" className={styles.sectionTitle}>
              ¿Qué estás buscando hoy?
            </h2>
          </div>
          <Link to="/explorar" className={styles.viewAll}>
            Ver todo
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.categoryGrid}>
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/explorar?categoria=${category.id}`}
              className={styles.categoryCard}
            >
              <span
                className={styles.categoryIcon}
                style={{ background: category.soft, color: category.color }}
                aria-hidden="true"
              >
                <CategoryIcon categoryId={category.id} size={20} />
              </span>
              <span className={styles.categoryName}>{category.shortName}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="home-destacados">
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionKicker}>Selección de la semana</span>
            <h2 id="home-destacados" className={styles.sectionTitle}>
              Emprendimientos destacados
            </h2>
            <p className={styles.sectionSub}>
              Vitrinas con historia propia, atendidas por sus dueños y dueñas en cada rincón de Chile.
            </p>
          </div>
          <Link to="/explorar" className={styles.viewAll}>
            Explorar todos
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className={styles.cardGrid}>
            {featured.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        ) : (
          <p className={styles.emptyNote}>Todavía no hay emprendimientos publicados.</p>
        )}
      </section>

      {offerProducts.length > 0 && (
        <section className={styles.section} aria-labelledby="home-ofertas">
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.sectionKicker}>Precios especiales</span>
              <h2 id="home-ofertas" className={styles.sectionTitle}>
                Ofertas cerca de ti
              </h2>
            </div>
            <Link to="/explorar?ofertas=1" className={styles.viewAll}>
              Ver todas las ofertas
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className={styles.cardGrid}>
            {offerProducts.map((product) => {
              const business = state.businesses.find((item) => item.id === product.businessId);
              if (!business) return null;
              return <ProductCard key={product.id} product={product} business={business} />;
            })}
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="home-regiones">
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionKicker}>Chile de punta a punta</span>
            <h2 id="home-regiones" className={styles.sectionTitle}>
              Recorre por región
            </h2>
            <p className={styles.sectionSub}>
              Desde Arica y Parinacota hasta Magallanes: elige una región para descubrir lo que se hace allí.
            </p>
          </div>
        </div>

        <div className={styles.regionGrid}>
          {regionsSorted.map((region) => {
            const count = regionCounts[region.id] ?? 0;
            return (
              <Link
                key={region.id}
                to={`/explorar?region=${region.id}`}
                className={styles.regionCard}
              >
                <span className={styles.regionInfo}>
                  <span className={styles.regionCode}>{region.code}</span>
                  <span className={styles.regionName}>{region.shortName}</span>
                </span>
                <span className={styles.regionCount}>{count}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={styles.ctaBand} aria-labelledby="home-emprendedores">
        <div>
          <h2 id="home-emprendedores">¿Tienes un emprendimiento? Tu vitrina te espera.</h2>
          <p>
            Crea tu catálogo, cuenta tu historia, recibe consultas por WhatsApp y aparece en la búsqueda de
            clientes de todo Chile. Sin comisiones ni intermediarios.
          </p>
        </div>
        <div className={styles.ctaActions}>
          <Link to="/panel/nuevo" className="btn btn-primary btn-lg">
            Crear mi vitrina gratis
          </Link>
          <Link to="/explorar" className={`btn btn-lg ${styles.ctaSecondary}`}>
            Explorar primero
          </Link>
        </div>
      </section>
    </div>
  );
}
