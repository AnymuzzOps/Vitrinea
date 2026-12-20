import { getStockForCategory } from '../config/stockImages';
import type {
  Availability,
  Business,
  BusinessTemplate,
  CategoryId,
  DeliveryMethod,
  Product,
  ProductKind,
} from '../types';

/** Construye la galería sugerida a partir de las fotos de la categoría. */
function galleryFor(category: CategoryId, cover: string): string[] {
  const photos = getStockForCategory(category)
    .map((photo) => photo.src)
    .filter((src) => src !== cover);
  return photos.slice(0, 3);
}

export interface SeedBusinessFields {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  primaryCategory: CategoryId;
  subcategories: string[];
  regionId: string;
  commune: string;
  cover: string;
  brandColor: string;
  hours: string[];
  delivery: DeliveryMethod[];
  stats: [visits: number, favorites: number, contacts: number];
  template?: BusinessTemplate;
  featured?: boolean;
  isNew?: boolean;
  createdAt?: string;
  ownerId?: string;
  categories?: CategoryId[];
  gallery?: string[];
}

export function defineBusiness(seed: SeedBusinessFields): Business {
  return {
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    tagline: seed.tagline,
    description: seed.description,
    primaryCategory: seed.primaryCategory,
    categories: seed.categories ?? [seed.primaryCategory],
    subcategories: seed.subcategories,
    regionId: seed.regionId,
    commune: seed.commune,
    cover: seed.cover,
    gallery: seed.gallery ?? galleryFor(seed.primaryCategory, seed.cover),
    brandColor: seed.brandColor,
    template: seed.template ?? 'clasica',
    hours: seed.hours,
    delivery: seed.delivery,
    socials: {},
    isNew: seed.isNew ?? false,
    featured: seed.featured ?? false,
    isDemo: true,
    ownerId: seed.ownerId,
    createdAt: seed.createdAt ?? '2025-06-01T12:00:00.000Z',
    stats: {
      visits: seed.stats[0],
      favorites: seed.stats[1],
      contacts: seed.stats[2],
    },
  };
}

export interface ProductDraft {
  name: string;
  description: string;
  kind: ProductKind;
  categoryId: CategoryId;
  subcategory?: string;
  price: number;
  priceIsReference?: boolean;
  availability?: Availability;
  images: string[];
  featured?: boolean;
  offerPrice?: number | null;
  offerText?: string;
  createdAt?: string;
}

/** Crea los productos de un emprendimiento con identificadores estables. */
export function defineProducts(businessId: string, prefix: string, drafts: ProductDraft[]): Product[] {
  return drafts.map((draft, index) => ({
    id: `p-${prefix}-${String(index + 1).padStart(2, '0')}`,
    businessId,
    name: draft.name,
    description: draft.description,
    kind: draft.kind,
    categoryId: draft.categoryId,
    subcategory: draft.subcategory,
    price: draft.price,
    priceIsReference: draft.priceIsReference ?? false,
    availability: draft.availability ?? 'disponible',
    images: draft.images,
    featured: draft.featured ?? false,
    offerPrice: draft.offerPrice ?? null,
    offerText: draft.offerText,
    createdAt: draft.createdAt ?? '2026-01-15T12:00:00.000Z',
  }));
}
