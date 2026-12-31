import { describe, expect, it } from 'vitest';
import { appReducer } from './reducer';
import { createInitialState } from '../test/demoFixtures';
import type { Product } from '../types';

function createTestProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p-test-01',
    businessId: 'b01',
    name: 'Producto de prueba',
    description: 'Descripción de prueba para el reducer.',
    kind: 'producto',
    categoryId: 'gastronomia',
    price: 5000,
    priceIsReference: false,
    availability: 'disponible',
    images: ['images/photos/gastronomia-plato.webp'],
    featured: false,
    offerPrice: null,
    createdAt: '2026-01-01T12:00:00.000Z',
    ...overrides,
  };
}

describe('appReducer', () => {
  it('agrega y quita un favorito existente', () => {
    const initial = createInitialState();
    const added = appReducer(initial, { type: 'TOGGLE_FAVORITE', businessId: 'b01' });
    expect(added.favorites).toEqual(['b01']);
    expect(initial.favorites).toEqual([]);

    const removed = appReducer(added, { type: 'TOGGLE_FAVORITE', businessId: 'b01' });
    expect(removed.favorites).toEqual([]);
  });

  it('ignora favoritos de emprendimientos inexistentes', () => {
    const initial = createInitialState();
    const next = appReducer(initial, { type: 'TOGGLE_FAVORITE', businessId: 'no-existe' });
    expect(next).toBe(initial);
  });

  it('agrega un producto nuevo y permite actualizarlo', () => {
    const initial = createInitialState();
    const product = createTestProduct();
    const added = appReducer(initial, { type: 'SAVE_PRODUCT', product });
    expect(added.products).toHaveLength(initial.products.length + 1);
    expect(added.products.find((item) => item.id === product.id)).toEqual(product);

    const updated = appReducer(added, {
      type: 'SAVE_PRODUCT',
      product: { ...product, name: 'Producto actualizado', price: 6500 },
    });
    expect(updated.products).toHaveLength(added.products.length);
    expect(updated.products.find((item) => item.id === product.id)?.name).toBe('Producto actualizado');
  });

  it('no agrega productos a un emprendimiento inexistente', () => {
    const initial = createInitialState();
    const next = appReducer(initial, {
      type: 'SAVE_PRODUCT',
      product: createTestProduct({ businessId: 'b-inexistente' }),
    });
    expect(next).toBe(initial);
  });

  it('elimina un producto por id', () => {
    const initial = createInitialState();
    const product = createTestProduct();
    const added = appReducer(initial, { type: 'SAVE_PRODUCT', product });
    const removed = appReducer(added, { type: 'DELETE_PRODUCT', productId: product.id });
    expect(removed.products.some((item) => item.id === product.id)).toBe(false);
    expect(removed.products).toHaveLength(added.products.length - 1);
  });

  it('elimina en cascada productos, favoritos y estadísticas al borrar un emprendimiento', () => {
    const project = createTestProduct({ id: 'p-b01-test', businessId: 'b01' });
    let state = createInitialState();
    state = appReducer(state, { type: 'SAVE_PRODUCT', product: project });
    state = appReducer(state, { type: 'TOGGLE_FAVORITE', businessId: 'b01' });
    state = appReducer(state, { type: 'ADD_STAT', businessId: 'b01', kind: 'visits' });
    state = appReducer(state, { type: 'DELETE_BUSINESS', businessId: 'b01' });

    expect(state.businesses.some((business) => business.id === 'b01')).toBe(false);
    expect(state.products.some((product) => product.businessId === 'b01')).toBe(false);
    expect(state.favorites).toEqual([]);
    expect(state.stats.b01).toBeUndefined();
  });
});
