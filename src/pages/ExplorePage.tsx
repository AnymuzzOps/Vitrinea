import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { CATEGORIES, getCategory } from '../config/categories';
import { ONLINE_REGION, REGIONS, getRegion, getRegionName } from '../config/chile';
import { DELIVERY_LABELS, DELIVERY_OPTIONS } from '../config/labels';
import type { ExploreFilters } from '../types';
import {
  EMPTY_FILTERS,
  countActiveFilters,
  filterCatalog,
  filtersFromParams,
  filtersToSearchParams,
} from '../utils/search';
import { pluralize } from '../utils/format';
import { BusinessCard } from '../components/ui/BusinessCard';
import { ProductCard } from '../components/ui/ProductCard';
import styles from './ExplorePage.module.css';

export function ExplorePage() {
  const { state } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const result = useMemo(
    () => filterCatalog(state.businesses, state.products, filters),
    [state.businesses, state.products, filters],
  );

  const activeCount = countActiveFilters(filters);
  const region = getRegion(filters.regionId);
  const communes = region?.communes ?? [];

  function apply(next: ExploreFilters) {
    setSearchParams(filtersToSearchParams(next), { replace: true });
  }

  function update(patch: Partial<ExploreFilters>) {
    const next: ExploreFilters = { ...filters, ...patch };
    if (patch.regionId !== undefined && patch.regionId !== filters.regionId) {
      next.commune = '';
    }
    apply(next);
  }

  function toggleCategory(categoryId: string) {
    update({ categoryId: filters.categoryId === categoryId ? '' : categoryId });
  }

  function clearAll() {
    setSearchParams(filtersToSearchParams(EMPTY_FILTERS), { replace: true });
  }

  function removeChip(key: keyof ExploreFilters) {
    if (key === 'regionId') {
      update({ regionId: '', commune: '' });
      return;
    }
    if (key === 'minPrice' || key === 'maxPrice') {
      update({ minPrice: '', maxPrice: '' });
      return;
    }
    if (key === 'kind') {
      update({ kind: 'todos' });
      return;
    }
    if (key === 'offersOnly') {
      update({ offersOnly: false });
      return;
    }
    if (key === 'onlyNew') {
      update({ onlyNew: false });
      return;
    }
    update({ [key]: '' } as Partial<ExploreFilters>);
  }

  const businessById = useMemo(
    () => new Map(state.businesses.map((business) => [business.id, business])),
    [state.businesses],
  );

  const visibleProducts = result.products
    .filter((product) => businessById.has(product.businessId))
    .slice(0, filters.categoryId || filters.q || filters.offersOnly ? 12 : 8);

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <span className={styles.kicker}>Catálogo nacional</span>
        <h1 className={styles.title}>Explora lo que se hace cerca de ti</h1>
        <p className={styles.subtitle}>
          Busca entre emprendimientos, productos y servicios de las 16 regiones. Filtra por comuna, rubro,
          presupuesto o tipo de entrega.
        </p>
      </header>

      <div className={styles.searchRow}>
        <div className={styles.searchBox}>
          <Search size={18} aria-hidden="true" />
          <label htmlFor="explore-search" className="sr-only">
            Buscar emprendimientos, productos o servicios
          </label>
          <input
            id="explore-search"
            type="search"
            className="input"
            placeholder="Busca por nombre, producto, oficio o comuna…"
            value={filters.q}
            onChange={(event) => update({ q: event.target.value })}
          />
        </div>
        <button
          type="button"
          className={`btn btn-secondary ${styles.filterToggle ?? ''}`}
          onClick={() => setShowFilters((open) => !open)}
          aria-expanded={showFilters}
          aria-controls="explore-filtros"
        >
          <SlidersHorizontal size={17} aria-hidden="true" />
          Filtros
          {activeCount > 0 && <span className="badge badge-brand">{activeCount}</span>}
        </button>
      </div>

      <div className={styles.layout}>
        <aside
          id="explore-filtros"
          className={showFilters ? `${styles.filters} ${styles.filtersOpen}` : styles.filters}
          aria-label="Filtros de búsqueda"
        >
          <div className={styles.filtersHead}>
            <h2>
              <SlidersHorizontal size={17} aria-hidden="true" />
              Filtros
            </h2>
            {(activeCount > 0 || filters.q) && (
              <button type="button" className={styles.clearBtn} onClick={clearAll}>
                Limpiar todo
              </button>
            )}
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Región</span>
            <label htmlFor="filter-region" className="sr-only">
              Región
            </label>
            <select
              id="filter-region"
              className="select"
              value={filters.regionId}
              onChange={(event) => update({ regionId: event.target.value })}
            >
              <option value="">Todo Chile</option>
              {[ONLINE_REGION, ...REGIONS].map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Comuna</span>
            <label htmlFor="filter-comuna" className="sr-only">
              Comuna
            </label>
            <select
              id="filter-comuna"
              className="select"
              value={filters.commune}
              onChange={(event) => update({ commune: event.target.value })}
              disabled={!region}
            >
              <option value="">{region ? 'Todas las comunas' : 'Elige una región primero'}</option>
              {communes.map((commune) => (
                <option key={commune} value={commune}>
                  {commune}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Categoría</span>
            <label htmlFor="filter-categoria" className="sr-only">
              Categoría
            </label>
            <select
              id="filter-categoria"
              className="select"
              value={filters.categoryId}
              onChange={(event) => update({ categoryId: event.target.value })}
            >
              <option value="">Todas las categorías</option>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Tipo</span>
            <div className={styles.segmented} role="group" aria-label="Tipo de publicación">
              {(
                [
                  { id: 'todos', label: 'Todo' },
                  { id: 'producto', label: 'Productos' },
                  { id: 'servicio', label: 'Servicios' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={
                    filters.kind === option.id
                      ? `${styles.segment} ${styles.segmentActive}`
                      : styles.segment
                  }
                  onClick={() => update({ kind: option.id })}
                  aria-pressed={filters.kind === option.id}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Presupuesto en CLP</span>
            <div className={styles.priceGrid}>
              <label htmlFor="filter-min" className="sr-only">
                Precio mínimo
              </label>
              <input
                id="filter-min"
                className="input"
                inputMode="numeric"
                placeholder="Mínimo"
                value={filters.minPrice}
                onChange={(event) => update({ minPrice: event.target.value.replace(/\D/g, '') })}
              />
              <label htmlFor="filter-max" className="sr-only">
                Precio máximo
              </label>
              <input
                id="filter-max"
                className="input"
                inputMode="numeric"
                placeholder="Máximo"
                value={filters.maxPrice}
                onChange={(event) => update({ maxPrice: event.target.value.replace(/\D/g, '') })}
              />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Tipo de entrega</span>
            <label htmlFor="filter-entrega" className="sr-only">
              Tipo de entrega
            </label>
            <select
              id="filter-entrega"
              className="select"
              value={filters.delivery}
              onChange={(event) => update({ delivery: event.target.value as ExploreFilters['delivery'] })}
            >
              <option value="">Cualquier entrega</option>
              {DELIVERY_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.toggleList}>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={filters.offersOnly}
                onChange={(event) => update({ offersOnly: event.target.checked })}
              />
              <span>
                <strong>Solo con ofertas</strong>
                <small>Publicaciones con precio promocional vigente.</small>
              </span>
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={filters.onlyNew}
                onChange={(event) => update({ onlyNew: event.target.checked })}
              />
              <span>
                <strong>Recién llegados</strong>
                <small>Emprendimientos nuevos en Vitrinea.</small>
              </span>
            </label>
          </div>
        </aside>

        <section className={styles.results} aria-label="Resultados">
          <div className={styles.catChips} role="group" aria-label="Filtrar por categoría">
            <button
              type="button"
              className={filters.categoryId === '' ? 'chip chip-sm chip-active' : 'chip chip-sm'}
              onClick={() => update({ categoryId: '' })}
              aria-pressed={filters.categoryId === ''}
            >
              Todas
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                className={filters.categoryId === category.id ? 'chip chip-sm chip-active' : 'chip chip-sm'}
                onClick={() => toggleCategory(category.id)}
                aria-pressed={filters.categoryId === category.id}
              >
                {category.shortName}
              </button>
            ))}
          </div>

          <div className={styles.resultsBar}>
            <p className={styles.resultsCount} aria-live="polite">
              <strong>{pluralize(result.totalBusinesses, 'emprendimiento', 'emprendimientos')}</strong> ·{' '}
              {pluralize(result.totalProducts, 'producto o servicio', 'productos y servicios')}
            </p>
          </div>

          {(activeCount > 0 || filters.q) && (
            <div className={styles.activeChips}>
              {filters.q && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('q')}>
                  “{filters.q}” <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.regionId && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('regionId')}>
                  {getRegionName(filters.regionId)} <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.commune && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('commune')}>
                  {filters.commune} <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.categoryId && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('categoryId')}>
                  {getCategory(filters.categoryId).shortName} <X size={13} aria-hidden="true" />
                </button>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <button
                  type="button"
                  className={styles.activeChip}
                  onClick={() => removeChip('minPrice')}
                >
                  Precio: {filters.minPrice || '0'} – {filters.maxPrice || 'sin tope'}{' '}
                  <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.kind !== 'todos' && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('kind')}>
                  {filters.kind === 'producto' ? 'Productos' : 'Servicios'}{' '}
                  <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.delivery && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('delivery')}>
                  {DELIVERY_LABELS[filters.delivery]} <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.offersOnly && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('offersOnly')}>
                  Con ofertas <X size={13} aria-hidden="true" />
                </button>
              )}
              {filters.onlyNew && (
                <button type="button" className={styles.activeChip} onClick={() => removeChip('onlyNew')}>
                  Recién llegados <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {result.businesses.length > 0 ? (
            <div className={styles.grid}>
              {result.businesses.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <Search size={30} aria-hidden="true" />
              <h3>No encontramos resultados con esos filtros</h3>
              <p>Prueba con otra comuna, amplía tu presupuesto o limpia los filtros para ver todo el catálogo.</p>
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                Limpiar filtros
              </button>
            </div>
          )}

          {visibleProducts.length > 0 && (
            <>
              <h2 className={styles.subSectionTitle}>Productos y servicios que coinciden</h2>
              <div className={styles.productGrid}>
                {visibleProducts.map((product) => {
                  const business = businessById.get(product.businessId);
                  if (!business) return null;
                  return <ProductCard key={product.id} product={product} business={business} />;
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
