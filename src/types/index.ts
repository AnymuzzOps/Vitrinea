/** Tipos centrales de Vitrinea. */

export const CATEGORY_IDS = [
  'gastronomia',
  'pasteleria',
  'moda',
  'belleza',
  'artesania',
  'hogar',
  'tecnologia',
  'mascotas',
  'regalos',
  'eventos',
  'salud',
  'servicios',
  'educacion',
  'turismo',
  'deportes',
  'construccion',
  'comercio-local',
  'otros',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type Theme = 'light' | 'dark';

export type BusinessTemplate = 'clasica' | 'vibrante' | 'editorial';

export type DeliveryMethod = 'retiro' | 'domicilio' | 'envio';
export type DeliveryStatus = 'unspecified' | 'physical' | 'digital' | 'not_offered';

export type ProductKind = 'producto' | 'servicio';

export type Availability = 'disponible' | 'por-encargo' | 'agotado';

export type SocialNetwork = 'instagram' | 'facebook' | 'tiktok' | 'website';

export type MessageTone = 'success' | 'info' | 'error';

export interface Region {
  id: string;
  /** Abreviatura oficial (XV, I, II, RM, ...). */
  code: string;
  name: string;
  shortName: string;
  communes: string[];
}

export interface Category {
  id: CategoryId;
  name: string;
  /** Texto corto para chips y tarjetas. */
  shortName: string;
  description: string;
  icon: string;
  color: string;
  soft: string;
  subcategories: string[];
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  website?: string;
}

export interface BusinessStats {
  visits: number;
  favorites: number;
  contacts: number;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  primaryCategory: CategoryId;
  categories: CategoryId[];
  subcategories: string[];
  regionId: string;
  commune: string;
  cover: string;
  logo?: string;
  gallery: string[];
  brandColor: string;
  template: BusinessTemplate;
  hours: string[];
  delivery: DeliveryMethod[];
  deliveryStatus?: DeliveryStatus;
  deliveryDetails?: string;
  whatsapp?: string;
  email?: string;
  socials: SocialLinks;
  isNew: boolean;
  featured: boolean;
  /** `true` cuando el contenido de ejemplo es ficticio y debe rotularse como tal. */
  isDemo: boolean;
  ownerId?: string;
  createdAt: string;
  /** Fecha de última publicación o actualización aprobada por el administrador. */
  updatedAt?: string;
  stats: BusinessStats;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  description: string;
  kind: ProductKind;
  categoryId: CategoryId;
  subcategory?: string;
  /** Precio en pesos chilenos (entero, sin decimales). */
  price: number;
  /** Si es `true`, el precio se muestra como valor referencial. */
  priceIsReference: boolean;
  availability: Availability;
  images: string[];
  featured: boolean;
  /** Precio promocional en CLP. `null` si no está en oferta. */
  offerPrice: number | null;
  offerText?: string;
  createdAt: string;
}

export interface LocalStats {
  visits: number;
  contacts: number;
  shares: number;
}

export interface Preferences {
  regionId: string | null;
  commune: string | null;
  theme: Theme;
  interests: CategoryId[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  provider: 'email' | 'google' | 'demo';
  regionId: string | null;
  commune: string | null;
  createdAt: string;
}

export interface AppState {
  version: 1;
  users: User[];
  currentUserId: string | null;
  businesses: Business[];
  products: Product[];
  favorites: string[];
  followed: string[];
  preferences: Preferences;
  stats: Record<string, LocalStats>;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: MessageTone;
}

export interface ExploreFilters {
  q: string;
  regionId: string;
  commune: string;
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  kind: 'todos' | ProductKind;
  offersOnly: boolean;
  delivery: '' | DeliveryMethod;
  onlyNew: boolean;
}

export interface StockPhoto {
  id: string;
  /** Ruta relativa a `public/`, por ejemplo `images/photos/gastronomia-plato.webp`. */
  src: string;
  alt: string;
  category: CategoryId;
}
