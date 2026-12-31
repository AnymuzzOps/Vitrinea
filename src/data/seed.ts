import { IDENTITY } from '../config/identity';
import type { AppState, Business, CategoryId } from '../types';
import catalog from './catalog.json';
import type { CatalogEntry } from '../services/publications';

export const FALLBACK_COVER = 'images/businesses/placeholder.svg';
/** El repositorio es la fuente canónica de publicación; no se crea ningún usuario o negocio ficticio. */
export function catalogueBusiness(entry:CatalogEntry): Business {
  return {
    id: 'ig-' + entry.handle, slug: entry.handle, name: entry.name,
    tagline: entry.tagline, description: entry.description,
    primaryCategory: entry.primaryCategory as CategoryId,
    categories: [entry.primaryCategory as CategoryId], subcategories: [],
    regionId: entry.regionId, commune: entry.commune,
    cover: entry.cover || FALLBACK_COVER,
    ...(entry.logo ? { logo: entry.logo } : {}),
    gallery: [...(entry.gallery || [])], brandColor: '#293b38',
    template: 'editorial', hours: entry.hours || [], delivery: entry.delivery || [], deliveryStatus: entry.deliveryStatus, deliveryDetails: entry.deliveryDetails,
    socials: { instagram: entry.instagram, ...(entry.website ? { website: entry.website } : {}) },
    isNew: (Date.now() - Date.parse(entry.createdAt)) < 30 * 86400000,
    featured: entry.featured === true, isDemo: false, createdAt: entry.createdAt, updatedAt: entry.updatedAt || entry.createdAt,
    stats: { visits: 0, favorites: 0, contacts: 0 },
  };
}
export function createInitialState(): AppState {
  const businesses = catalog.map(catalogueBusiness);
  return {
    version: IDENTITY.stateVersion, users: [], currentUserId: null,
    businesses, products: [], favorites: [], followed: [],
    preferences: { regionId: null, commune: null, theme: 'light', interests: [] }, stats: {},
  };
}
