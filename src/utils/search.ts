import { CATEGORY_MAP, isCategoryId } from '../config/categories';
import { getRegion, isValidLocation, isValidRegion } from '../config/chile';
import type { Business, DeliveryMethod, ExploreFilters, Product, ProductKind } from '../types';
import { effectivePrice } from './format';

export const EMPTY_FILTERS: ExploreFilters = {
  q: '',
  regionId: '',
  commune: '',
  categoryId: '',
  minPrice: '',
  maxPrice: '',
  kind: 'todos',
  offersOnly: false,
  delivery: '',
  onlyNew: false,
};

const DELIVERY_VALUES: DeliveryMethod[] = ['retiro', 'domicilio', 'envio'];

/** Normaliza texto para búsquedas sin distinguir mayúsculas ni tildes. */
export function normalizeText(value: string): string {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function cleanPriceParam(value: string | null): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  return digits ? String(Number(digits)) : '';
}

/** Lee filtros desde la URL (HashRouter usa search params dentro del hash). */
export function filtersFromParams(params: URLSearchParams): ExploreFilters {
  if (!(params instanceof URLSearchParams)) return { ...EMPTY_FILTERS };
  const regionParam = params.get('region') ?? '';
  const regionId = isValidRegion(regionParam) ? regionParam : '';
  const communeParam = params.get('comuna') ?? '';
  const commune = regionId && isValidLocation(regionId, communeParam) ? communeParam : '';
  const categoryParam = params.get('categoria') ?? '';
  const categoryId = isCategoryId(categoryParam) ? categoryParam : '';
  const kindParam = params.get('tipo');
  const kind: ExploreFilters['kind'] =
    kindParam === 'producto' || kindParam === 'servicio' ? kindParam : 'todos';
  const deliveryParam = params.get('entrega') ?? '';
  const delivery = DELIVERY_VALUES.includes(deliveryParam as DeliveryMethod)
    ? (deliveryParam as DeliveryMethod)
    : '';

  return {
    q: params.get('q') ?? '',
    regionId,
    commune,
    categoryId,
    minPrice: cleanPriceParam(params.get('min')),
    maxPrice: cleanPriceParam(params.get('max')),
    kind,
    offersOnly: params.get('ofertas') === '1',
    delivery,
    onlyNew: params.get('nuevos') === '1',
  };
}

/** Serializa filtros a query string, omitiendo valores por defecto. */
export function filtersToSearchParams(filters: ExploreFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.regionId && isValidRegion(filters.regionId)) params.set('region', filters.regionId);
  if (filters.commune && filters.regionId && isValidLocation(filters.regionId, filters.commune)) {
    params.set('comuna', filters.commune);
  }
  if (filters.categoryId && isCategoryId(filters.categoryId)) params.set('categoria', filters.categoryId);
  if (filters.minPrice) params.set('min', filters.minPrice);
  if (filters.maxPrice) params.set('max', filters.maxPrice);
  if (filters.kind !== 'todos') params.set('tipo', filters.kind);
  if (filters.offersOnly) params.set('ofertas', '1');
  if (filters.delivery) params.set('entrega', filters.delivery);
  if (filters.onlyNew) params.set('nuevos', '1');
  return params;
}

/** Cantidad de filtros activos (sin contar la búsqueda de texto). */
export function countActiveFilters(filters: ExploreFilters): number {
  let count = 0;
  if (filters.regionId) count += 1;
  if (filters.commune) count += 1;
  if (filters.categoryId) count += 1;
  if (filters.minPrice || filters.maxPrice) count += 1;
  if (filters.kind !== 'todos') count += 1;
  if (filters.offersOnly) count += 1;
  if (filters.delivery) count += 1;
  if (filters.onlyNew) count += 1;
  return count;
}

export function hasActiveFilters(filters: ExploreFilters): boolean {
  return countActiveFilters(filters) > 0 || filters.q.trim().length > 0;
}

function buildBusinessSearchText(business: Business, products: Product[]): string {
  const region = getRegion(business.regionId);
  const categoryNames = business.categories.flatMap((id) => {
    const category = CATEGORY_MAP[id];
    return category ? [category.name, category.shortName] : [];
  });
  const productText = products.flatMap((product) => [product.name, product.description, product.subcategory ?? '']);
  return normalizeText(
    [
      business.name,
      business.tagline,
      business.description,
      business.commune,
      region?.name ?? '',
      region?.shortName ?? '',
      region?.code ?? '',
      ...categoryNames,
      ...business.subcategories,
      ...productText,
    ].join(' '),
  );
}

function buildProductSearchText(product: Product, businessText: string): string {
  return normalizeText(
    [businessText, product.name, product.description, product.subcategory ?? '', product.categoryId].join(' '),
  );
}

function matchesQuery(text: string, tokens: string[]): boolean {
  return tokens.every((token) => text.includes(token));
}

export interface CatalogResult {
  businesses: Business[];
  products: Product[];
  /** Total de productos que cumplen los filtros, antes de recortar en la vista. */
  totalBusinesses: number;
  totalProducts: number;
}

/**
 * Motor de búsqueda y filtros de Vitrinea.
 * Los filtros de producto (tipo, precio, ofertas) exigen que el emprendimiento
 * tenga al menos un producto o servicio que los cumpla.
 */
export function filterCatalog(
  businesses: Business[],
  allProducts: Product[],
  filters: ExploreFilters,
): CatalogResult {
  if (!Array.isArray(businesses) || !Array.isArray(allProducts) || !filters) {
    return { businesses: [], products: [], totalBusinesses: 0, totalProducts: 0 };
  }
  const tokens = normalizeText(filters.q).split(/\s+/).filter(Boolean);
  const min = filters.minPrice !== '' ? Number(filters.minPrice) : null;
  const max = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;
  const hasPriceFilter = (min !== null && Number.isFinite(min)) || (max !== null && Number.isFinite(max));
  const wantsProducts = filters.kind !== 'todos' || filters.offersOnly || hasPriceFilter;

  const productsByBusiness = new Map<string, Product[]>();
  for (const product of allProducts) {
    const list = productsByBusiness.get(product.businessId);
    if (list) list.push(product);
    else productsByBusiness.set(product.businessId, [product]);
  }

  const businessTexts = new Map<string, string>();
  for (const business of businesses) {
    businessTexts.set(business.id, buildBusinessSearchText(business, productsByBusiness.get(business.id) ?? []));
  }

  function productMatches(product: Product, businessText: string): boolean {
    if (filters.kind !== 'todos' && product.kind !== (filters.kind as ProductKind)) return false;
    if (filters.offersOnly && !(typeof product.offerPrice === 'number' && product.offerPrice < product.price)) {
      return false;
    }
    if (hasPriceFilter) {
      const price = effectivePrice(product);
      if (min !== null && Number.isFinite(min) && price < min) return false;
      if (max !== null && Number.isFinite(max) && price > max) return false;
    }
    if (tokens.length > 0 && !matchesQuery(buildProductSearchText(product, businessText), tokens)) return false;
    return true;
  }

  const matchedBusinesses: Business[] = [];
  for (const business of businesses) {
    if (filters.regionId && business.regionId !== filters.regionId) continue;
    if (filters.commune && business.commune !== filters.commune) continue;
    if (
      filters.categoryId &&
      !(isCategoryId(filters.categoryId) && business.categories.includes(filters.categoryId))
    ) {
      continue;
    }
    if (filters.delivery && !business.delivery.includes(filters.delivery)) continue;
    if (filters.onlyNew && !business.isNew) continue;

    const businessText = businessTexts.get(business.id) ?? '';
    if (tokens.length > 0 && !matchesQuery(businessText, tokens)) continue;

    if (wantsProducts) {
      const candidates = productsByBusiness.get(business.id) ?? [];
      if (!candidates.some((product) => productMatches(product, businessText))) continue;
    }

    matchedBusinesses.push(business);
  }

  const matchedIds = new Set(matchedBusinesses.map((business) => business.id));
  const matchedProducts = allProducts.filter((product) => {
    if (!matchedIds.has(product.businessId)) return false;
    const businessText = businessTexts.get(product.businessId) ?? '';
    return productMatches(product, businessText);
  });

  return {
    businesses: matchedBusinesses,
    products: matchedProducts,
    totalBusinesses: matchedBusinesses.length,
    totalProducts: matchedProducts.length,
  };
}

/** Emprendimientos de una región (para tarjetas de descubrimiento). */
export function countBusinessesByRegion(businesses: Business[]): Record<string, number> {
  if (!Array.isArray(businesses)) return {};
  return businesses.reduce<Record<string, number>>((acc, business) => {
    acc[business.regionId] = (acc[business.regionId] ?? 0) + 1;
    return acc;
  }, {});
}
