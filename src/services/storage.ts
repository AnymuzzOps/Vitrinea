import { isCategoryId } from '../config/categories';
import { isValidLocation, isValidRegion } from '../config/chile';
import { IDENTITY } from '../config/identity';
import { DEMO_USER } from '../data/seed';
import type {
  AppState,
  Availability,
  Business,
  BusinessStats,
  BusinessTemplate,
  CategoryId,
  DeliveryMethod,
  LocalStats,
  Preferences,
  Product,
  SocialLinks,
  Theme,
  User,
} from '../types';
import { isValidEmail } from '../utils/validation';
import { normalizeChilePhone } from '../utils/whatsapp';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asNonNegativeInt(value: unknown, fallback = 0): number {
  const number = asNumber(value, fallback);
  return number >= 0 ? Math.round(number) : fallback;
}

function asStringArray(value: unknown, max = 50): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, max);
}

function isTemplate(value: unknown): value is BusinessTemplate {
  return value === 'clasica' || value === 'vibrante' || value === 'editorial';
}

function isAvailability(value: unknown): value is Availability {
  return value === 'disponible' || value === 'por-encargo' || value === 'agotado';
}

const DELIVERY_METHODS: DeliveryMethod[] = ['retiro', 'domicilio', 'envio'];
const PROVIDERS: User['provider'][] = ['email', 'google', 'demo'];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Acceso bloqueado por privacidad del navegador.
  }
  return null;
}

function sanitizeUser(raw: unknown): User | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const name = asString(raw.name).trim();
  const email = asString(raw.email).trim().toLowerCase();
  if (!id || !name || !isValidEmail(email)) return null;
  const provider: User['provider'] = PROVIDERS.includes(raw.provider as User['provider'])
    ? (raw.provider as User['provider'])
    : 'email';
  const regionId = isValidRegion(raw.regionId) ? raw.regionId : null;
  const commune = regionId && isValidLocation(regionId, raw.commune) ? (raw.commune as string) : null;
  const createdAt = asString(raw.createdAt, new Date().toISOString());
  return { id, name, email, provider, regionId, commune, createdAt };
}

function sanitizeSocials(raw: unknown): SocialLinks {
  if (!isRecord(raw)) return {};
  const socials: SocialLinks = {};
  for (const key of ['instagram', 'facebook', 'tiktok', 'website'] as const) {
    const value = raw[key];
    if (typeof value === 'string' && /^https?:\/\//i.test(value)) {
      try {
        const parsed = new URL(value);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') socials[key] = value;
      } catch {
        // URL inválida: se descarta.
      }
    }
  }
  return socials;
}

function sanitizeStats(raw: unknown): BusinessStats {
  if (!isRecord(raw)) return { visits: 0, favorites: 0, contacts: 0 };
  return {
    visits: asNonNegativeInt(raw.visits),
    favorites: asNonNegativeInt(raw.favorites),
    contacts: asNonNegativeInt(raw.contacts),
  };
}

function sanitizeBusiness(raw: unknown): Business | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const slug = asString(raw.slug).trim();
  const name = asString(raw.name).trim();
  if (!id || !slug || !name) return null;
  if (!isCategoryId(raw.primaryCategory)) return null;
  if (!isValidRegion(raw.regionId)) return null;
  if (!isValidLocation(raw.regionId, raw.commune)) return null;

  const primaryCategory: CategoryId = raw.primaryCategory;
  const categories = Array.from(
    new Set<CategoryId>([
      primaryCategory,
      ...(Array.isArray(raw.categories) ? raw.categories.filter(isCategoryId) : []),
    ]),
  );
  const delivery = Array.from(
    new Set<DeliveryMethod>(
      Array.isArray(raw.delivery)
        ? raw.delivery.filter((item): item is DeliveryMethod => DELIVERY_METHODS.includes(item as DeliveryMethod))
        : [],
    ),
  );
  if (delivery.length === 0) delivery.push('retiro');
  const hours = asStringArray(raw.hours, 14);
  if (hours.length === 0) hours.push('Horario a convenir');
  const whatsappNormalized =
    typeof raw.whatsapp === 'string' ? normalizeChilePhone(raw.whatsapp) : null;

  return {
    id,
    slug,
    name,
    tagline: asString(raw.tagline).trim(),
    description: asString(raw.description).trim(),
    primaryCategory,
    categories,
    subcategories: asStringArray(raw.subcategories, 20),
    regionId: raw.regionId,
    commune: raw.commune as string,
    cover: asString(raw.cover, 'images/photos/comercio-tienda.webp').trim(),
    ...(typeof raw.logo === 'string' && raw.logo.trim() ? { logo: raw.logo.trim() } : {}),
    gallery: asStringArray(raw.gallery, 12),
    brandColor: HEX_COLOR.test(asString(raw.brandColor)) ? (raw.brandColor as string) : '#C9351D',
    template: isTemplate(raw.template) ? raw.template : 'clasica',
    hours,
    delivery,
    ...(whatsappNormalized ? { whatsapp: whatsappNormalized } : {}),
    ...(typeof raw.email === 'string' && isValidEmail(raw.email) ? { email: raw.email.trim().toLowerCase() } : {}),
    socials: sanitizeSocials(raw.socials),
    isNew: raw.isNew === true,
    featured: raw.featured === true,
    isDemo: raw.isDemo === true,
    ...(typeof raw.ownerId === 'string' && raw.ownerId.trim() ? { ownerId: raw.ownerId.trim() } : {}),
    createdAt: asString(raw.createdAt, new Date().toISOString()),
    stats: sanitizeStats(raw.stats),
  };
}

function sanitizeProduct(raw: unknown, businessIds: Set<string>): Product | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const businessId = asString(raw.businessId).trim();
  const name = asString(raw.name).trim();
  if (!id || !businessId || !name || !businessIds.has(businessId)) return null;
  if (typeof raw.price !== 'number' || !Number.isFinite(raw.price) || raw.price < 0) return null;
  const price = Math.round(raw.price);
  const kind = raw.kind === 'servicio' ? 'servicio' : 'producto';
  const categoryId: CategoryId = isCategoryId(raw.categoryId) ? raw.categoryId : 'otros';
  const images = asStringArray(raw.images, 6);
  const offerCandidate = raw.offerPrice;
  const offerPrice =
    typeof offerCandidate === 'number' && Number.isFinite(offerCandidate) && offerCandidate >= 0 && offerCandidate < price
      ? Math.round(offerCandidate)
      : null;

  return {
    id,
    businessId,
    name,
    description: asString(raw.description).trim(),
    kind,
    categoryId,
    ...(typeof raw.subcategory === 'string' && raw.subcategory.trim() ? { subcategory: raw.subcategory.trim() } : {}),
    price,
    priceIsReference: raw.priceIsReference === true,
    availability: isAvailability(raw.availability) ? raw.availability : 'disponible',
    images: images.length > 0 ? images : ['images/photos/comercio-tienda.webp'],
    featured: raw.featured === true,
    offerPrice,
    ...(typeof raw.offerText === 'string' && raw.offerText.trim() ? { offerText: raw.offerText.trim() } : {}),
    createdAt: asString(raw.createdAt, new Date().toISOString()),
  };
}

function sanitizeStatsMap(raw: unknown, businessIds: Set<string>): Record<string, LocalStats> {
  if (!isRecord(raw)) return {};
  const result: Record<string, LocalStats> = {};
  for (const [businessId, value] of Object.entries(raw)) {
    if (!businessIds.has(businessId) || !isRecord(value)) continue;
    result[businessId] = {
      visits: asNonNegativeInt(value.visits),
      contacts: asNonNegativeInt(value.contacts),
      shares: asNonNegativeInt(value.shares),
    };
  }
  return result;
}

function sanitizePreferences(raw: unknown): Preferences {
  const defaults: Preferences = { regionId: null, commune: null, theme: 'light', interests: [] };
  if (!isRecord(raw)) return defaults;
  const theme: Theme = raw.theme === 'dark' ? 'dark' : 'light';
  const regionId = isValidRegion(raw.regionId) ? raw.regionId : null;
  const commune = regionId && isValidLocation(regionId, raw.commune) ? (raw.commune as string) : null;
  const interests = Array.isArray(raw.interests)
    ? Array.from(new Set(raw.interests.filter(isCategoryId)))
    : [];
  return { regionId, commune, theme, interests };
}

/**
 * Valida y limpia un estado almacenado. Descarta registros corruptos,
 * referencias inválidas y cualquier campo desconocido (por ejemplo contraseñas).
 * Devuelve `null` si la estructura raíz no es válida o la versión no coincide.
 */
export function sanitizeState(raw: unknown): AppState | null {
  if (!isRecord(raw)) return null;
  if (raw.version !== IDENTITY.stateVersion) return null;
  if (!Array.isArray(raw.businesses) || !Array.isArray(raw.products) || !Array.isArray(raw.users)) {
    return null;
  }

  const sanitizedUsers = raw.users.map(sanitizeUser).filter((user): user is User => user !== null);
  const userIds = new Set(sanitizedUsers.map((user) => user.id));
  const users = userIds.has(DEMO_USER.id) ? sanitizedUsers : [{ ...DEMO_USER }, ...sanitizedUsers];
  const currentUserId =
    typeof raw.currentUserId === 'string' && users.some((user) => user.id === raw.currentUserId)
      ? raw.currentUserId
      : null;

  const seenBusinessIds = new Set<string>();
  const businesses: Business[] = [];
  for (const item of raw.businesses) {
    const business = sanitizeBusiness(item);
    if (!business || seenBusinessIds.has(business.id)) continue;
    seenBusinessIds.add(business.id);
    businesses.push(business);
  }

  // Un estado sin emprendimientos se considera incompleto o corrupto: se prefiere
  // volver a los datos semilla antes que hidratar un catálogo vacío.
  if (businesses.length === 0) return null;

  const seenProductIds = new Set<string>();
  const products: Product[] = [];
  for (const item of raw.products) {
    const product = sanitizeProduct(item, seenBusinessIds);
    if (!product || seenProductIds.has(product.id)) continue;
    seenProductIds.add(product.id);
    products.push(product);
  }

  const filterKnown = (value: unknown): string[] => {
    if (!Array.isArray(value)) return [];
    return Array.from(
      new Set(value.filter((id): id is string => typeof id === 'string' && seenBusinessIds.has(id))),
    );
  };

  return {
    version: IDENTITY.stateVersion,
    users,
    currentUserId,
    businesses,
    products,
    favorites: filterKnown(raw.favorites),
    followed: filterKnown(raw.followed),
    preferences: sanitizePreferences(raw.preferences),
    stats: sanitizeStatsMap(raw.stats, seenBusinessIds),
  };
}

/** Carga el estado desde LocalStorage; devuelve `null` si no existe o está corrupto. */
export function loadState(storage: StorageLike | null = getDefaultStorage()): AppState | null {
  if (!storage) return null;
  try {
    const serialized = storage.getItem(IDENTITY.storageKey);
    if (!serialized) return null;
    return sanitizeState(JSON.parse(serialized));
  } catch {
    return null;
  }
}

/** Persiste el estado. Devuelve `false` si el almacenamiento no está disponible o falla la cuota. */
export function saveState(state: AppState, storage: StorageLike | null = getDefaultStorage()): boolean {
  if (!storage || !state) return false;
  try {
    storage.setItem(IDENTITY.storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState(storage: StorageLike | null = getDefaultStorage()): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(IDENTITY.storageKey);
    return true;
  } catch {
    return false;
  }
}
