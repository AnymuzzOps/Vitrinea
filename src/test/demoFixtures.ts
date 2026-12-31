import { IDENTITY } from '../config/identity';
import type { AppState, Business, Product, User } from '../types';
import { SEED_BUSINESSES_NORTH } from '../data/seedBusinessesNorth';
import { SEED_BUSINESSES_SOUTH } from '../data/seedBusinessesSouth';
import { SEED_PRODUCTS_A } from '../data/seedProductsA';
import { SEED_PRODUCTS_B } from '../data/seedProductsB';

export { SEED_BUSINESSES_NORTH, SEED_BUSINESSES_SOUTH, SEED_PRODUCTS_A, SEED_PRODUCTS_B };

/** Emprendimientos ficticios de demostración (42, distribuidos en las 16 regiones). */
export const SEED_BUSINESSES: Business[] = [...SEED_BUSINESSES_NORTH, ...SEED_BUSINESSES_SOUTH];

/** Productos y servicios ficticios de demostración. */
export const SEED_PRODUCTS: Product[] = [...SEED_PRODUCTS_A, ...SEED_PRODUCTS_B];

/** Cuenta de demostración: una misma cuenta puede actuar como cliente y emprendedora. */
export const DEMO_USER: User = {
  id: 'user-demo',
  name: 'Camila Fuentes',
  email: 'demo@vitrinea.example',
  provider: 'demo',
  regionId: 'metropolitana',
  commune: 'Providencia',
  createdAt: '2026-01-10T10:00:00.000Z',
};

/**
 * Estado inicial completo. Devuelve estructuras nuevas en cada llamada
 * para evitar mutaciones accidentales de los datos semilla.
 */
export function createInitialState(): AppState {
  return {
    version: IDENTITY.stateVersion,
    users: [{ ...DEMO_USER }],
    currentUserId: null,
    businesses: SEED_BUSINESSES.map((business) => ({
      ...business,
      categories: [...business.categories],
      subcategories: [...business.subcategories],
      gallery: [...business.gallery],
      hours: [...business.hours],
      delivery: [...business.delivery],
      socials: { ...business.socials },
      stats: { ...business.stats },
    })),
    products: SEED_PRODUCTS.map((product) => ({
      ...product,
      images: [...product.images],
    })),
    favorites: [],
    followed: [],
    preferences: {
      regionId: null,
      commune: null,
      theme: 'light',
      interests: [],
    },
    stats: {},
  };
}
