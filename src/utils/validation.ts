import type { SocialNetwork } from '../types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

export function normalizeEmail(value: string): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isValidHttpUrl(value: string): boolean {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Convierte un sitio web escrito sin protocolo en una URL http(s) válida. */
export function normalizeWebsite(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return isValidHttpUrl(candidate) ? candidate : null;
}

/**
 * Normaliza redes sociales: acepta `@usuario`, un usuario simple o una URL completa.
 * Devuelve `null` si el formato no es válido; cadena vacía si no se ingresó nada.
 */
export function normalizeSocialUrl(network: SocialNetwork, raw: string): string | null {
  if (typeof raw !== 'string') return '';
  const value = raw.trim();
  if (!value) return '';
  if (network === 'website') return normalizeWebsite(value);

  const bases: Record<Exclude<SocialNetwork, 'website'>, string> = {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/@',
  };

  if (/^https?:\/\//i.test(value)) {
    if (!isValidHttpUrl(value)) return null;
    const host = new URL(value).hostname.replace(/^www\./, '');
    const expected: Record<Exclude<SocialNetwork, 'website'>, string> = {
      instagram: 'instagram.com',
      facebook: 'facebook.com',
      tiktok: 'tiktok.com',
    };
    return host === expected[network] ? value : null;
  }

  const handle = value.replace(/^@/, '');
  if (!/^[a-zA-Z0-9._-]{2,40}$/.test(handle) || handle.includes('..')) return null;
  return `${bases[network]}${handle}`;
}

/** Etiqueta corta y legible para mostrar una URL social. */
export function socialHandle(url: string): string {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/+$/, '');
    return path && path !== '/' ? `@${path.split('/').filter(Boolean).pop()}` : parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** Valida un precio en CLP: entero, positivo o cero. */
export function parsePriceInput(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.replace(/[.\s$]/g, '').replace(',', '');
  if (!/^\d+$/.test(clean)) return null;
  const value = Number(clean);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export type ProductPriceParseResult =
  | { ok: true; price: number; offerPrice: number | null }
  | { ok: false; error: string };

/**
 * Valida en conjunto el precio normal y el precio de oferta de un producto.
 * Reglas: precio entero en CLP; oferta opcional, entera, positiva y menor al precio normal.
 */
export function parseProductPrices(priceRaw: string, offerRaw = ''): ProductPriceParseResult {
  const price = parsePriceInput(priceRaw);
  if (price === null) {
    return { ok: false, error: 'Ingresa un precio válido en pesos chilenos (entero, sin decimales).' };
  }
  const offer = typeof offerRaw === 'string' ? offerRaw.trim() : '';
  if (!offer) return { ok: true, price, offerPrice: null };
  const offerPrice = parsePriceInput(offer);
  if (offerPrice === null || offerPrice <= 0) {
    return { ok: false, error: 'El precio de oferta debe ser un número entero positivo.' };
  }
  if (offerPrice >= price) {
    return { ok: false, error: 'El precio de oferta debe ser menor que el precio normal.' };
  }
  return { ok: true, price, offerPrice };
}
