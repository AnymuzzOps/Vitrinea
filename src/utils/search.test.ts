import { describe, expect, it } from 'vitest';
import {
  EMPTY_FILTERS,
  countActiveFilters,
  filterCatalog,
  filtersFromParams,
  filtersToSearchParams,
  hasActiveFilters,
} from './search';
import { SEED_BUSINESSES, SEED_PRODUCTS } from '../test/demoFixtures';
import type { ExploreFilters } from '../types';

describe('filtersFromParams', () => {
  it('devuelve filtros por defecto sin parámetros', () => {
    expect(filtersFromParams(new URLSearchParams())).toEqual(EMPTY_FILTERS);
  });

  it('lee todos los parámetros válidos de la URL', () => {
    const params = new URLSearchParams({
      q: 'torta',
      region: 'metropolitana',
      comuna: 'Providencia',
      categoria: 'pasteleria',
      min: '5.000',
      max: '20000',
      tipo: 'servicio',
      ofertas: '1',
      entrega: 'domicilio',
      nuevos: '1',
    });
    expect(filtersFromParams(params)).toEqual({
      q: 'torta',
      regionId: 'metropolitana',
      commune: 'Providencia',
      categoryId: 'pasteleria',
      minPrice: '5000',
      maxPrice: '20000',
      kind: 'servicio',
      offersOnly: true,
      delivery: 'domicilio',
      onlyNew: true,
    });
  });

  it('descarta valores inválidos de región, comuna, categoría, tipo y entrega', () => {
    const params = new URLSearchParams({
      region: 'region-inexistente',
      comuna: 'Providencia',
      categoria: 'categoria-falsa',
      tipo: 'otro',
      entrega: 'teletransporte',
      min: 'abc',
    });
    expect(filtersFromParams(params)).toEqual(EMPTY_FILTERS);
  });

  it('descarta comuna que no pertenece a la región indicada', () => {
    const params = new URLSearchParams({ region: 'arica-y-parinacota', comuna: 'Providencia' });
    const filters = filtersFromParams(params);
    expect(filters.regionId).toBe('arica-y-parinacota');
    expect(filters.commune).toBe('');
  });
});

describe('filtersToSearchParams', () => {
  it('omite los valores por defecto', () => {
    expect(filtersToSearchParams(EMPTY_FILTERS).toString()).toBe('');
  });

  it('serializa solo los filtros activos', () => {
    const filters: ExploreFilters = {
      ...EMPTY_FILTERS,
      q: '  cerámica  ',
      regionId: 'arica-y-parinacota',
      commune: 'Putre',
      categoryId: 'artesania',
      minPrice: '3000',
      kind: 'producto',
      offersOnly: true,
    };
    const params = filtersToSearchParams(filters);
    expect(params.get('q')).toBe('cerámica');
    expect(params.get('region')).toBe('arica-y-parinacota');
    expect(params.get('comuna')).toBe('Putre');
    expect(params.get('categoria')).toBe('artesania');
    expect(params.get('min')).toBe('3000');
    expect(params.get('tipo')).toBe('producto');
    expect(params.get('ofertas')).toBe('1');
    expect(params.has('max')).toBe(false);
    expect(params.has('nuevos')).toBe(false);
  });

  it('hace round-trip URL → filtros → URL sin perder información', () => {
    const original: ExploreFilters = {
      q: 'regalo',
      regionId: 'metropolitana',
      commune: 'Providencia',
      categoryId: 'regalos',
      minPrice: '1000',
      maxPrice: '90000',
      kind: 'servicio',
      offersOnly: true,
      delivery: 'envio',
      onlyNew: true,
    };
    const params = filtersToSearchParams(original);
    const back = filtersFromParams(params);
    expect(back).toEqual(original);
    expect(filtersToSearchParams(back).toString()).toBe(params.toString());
  });
});

describe('countActiveFilters y hasActiveFilters', () => {
  it('cuenta filtros activos sin incluir el texto de búsqueda', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
    const filters: ExploreFilters = { ...EMPTY_FILTERS, q: 'algo', regionId: 'atacama', offersOnly: true };
    expect(countActiveFilters(filters)).toBe(2);
    expect(hasActiveFilters(filters)).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, q: 'algo' })).toBe(true);
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
  });
});

describe('filterCatalog', () => {
  it('sin filtros devuelve todo el catálogo', () => {
    const result = filterCatalog(SEED_BUSINESSES, SEED_PRODUCTS, EMPTY_FILTERS);
    expect(result.totalBusinesses).toBe(SEED_BUSINESSES.length);
    expect(result.totalProducts).toBe(SEED_PRODUCTS.length);
  });

  it('filtra por texto ignorando mayúsculas y tildes', () => {
    const result = filterCatalog(SEED_BUSINESSES, SEED_PRODUCTS, { ...EMPTY_FILTERS, q: 'CERAMICA' });
    expect(result.businesses.map((business) => business.slug)).toContain('ayni-ceramica-altoandina');
    expect(result.businesses.length).toBeGreaterThan(0);
    expect(
      result.businesses.every((business) => business.id !== 'b01'),
    ).toBe(true);
  });

  it('filtra por categoría', () => {
    const result = filterCatalog(SEED_BUSINESSES, SEED_PRODUCTS, {
      ...EMPTY_FILTERS,
      categoryId: 'artesania',
    });
    expect(result.businesses.length).toBeGreaterThan(0);
    expect(result.businesses.every((business) => business.categories.includes('artesania'))).toBe(true);
    expect(result.businesses.map((business) => business.slug)).toContain('ayni-ceramica-altoandina');
  });

  it('filtra por región', () => {
    const result = filterCatalog(SEED_BUSINESSES, SEED_PRODUCTS, {
      ...EMPTY_FILTERS,
      regionId: 'arica-y-parinacota',
    });
    expect(result.totalBusinesses).toBeGreaterThan(0);
    expect(result.businesses.every((business) => business.regionId === 'arica-y-parinacota')).toBe(true);
  });

  it('filtra por comuna (junto con su región)', () => {
    const result = filterCatalog(SEED_BUSINESSES, SEED_PRODUCTS, {
      ...EMPTY_FILTERS,
      regionId: 'arica-y-parinacota',
      commune: 'Putre',
    });
    expect(result.businesses.map((business) => business.slug)).toEqual(['ayni-ceramica-altoandina']);
  });

  it('devuelve resultados vacíos cuando nada coincide', () => {
    const result = filterCatalog(SEED_BUSINESSES, SEED_PRODUCTS, {
      ...EMPTY_FILTERS,
      q: 'producto-que-no-existe-jamas-xyz',
    });
    expect(result).toEqual({
      businesses: [],
      products: [],
      totalBusinesses: 0,
      totalProducts: 0,
    });
  });
});
