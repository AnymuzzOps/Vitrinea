const FALLBACK_IMAGE = 'images/photos/comercio-tienda.webp';

/** Convierte una ruta local de `public/` en URL respetando la base de Vite/GitHub Pages. */
export function resolveImageSrc(src: string | null | undefined): string {
  if (!src || typeof src !== 'string') return resolveImageSrc(FALLBACK_IMAGE);
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:') || src.startsWith('blob:')) {
    return src;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${src.replace(/^\/+/, '')}`;
}

/** Iniciales para el logotipo tipográfico cuando un negocio no tiene imagen de logo. */
export function getInitials(name: string): string {
  if (typeof name !== 'string') return 'V';
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0 && !['de', 'del', 'la', 'las', 'los', 'y', 'el'].includes(word.toLowerCase()));
  if (words.length === 0) return 'V';
  const first = words[0][0] ?? '';
  const second = words.length > 1 ? (words[1][0] ?? '') : (words[0][1] ?? '');
  return `${first}${second}`.toUpperCase();
}

export function isSafeImageUrl(value: string): boolean {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Acepta una URL http(s) o una fotografía del catálogo local (`images/photos/...`).
 * Devuelve `null` si el valor no es seguro.
 */
export function normalizeImageInput(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value) return null;
  if (/^images\/photos\/[a-z0-9-]+\.webp$/.test(value)) return value;
  if (isSafeImageUrl(value)) return value;
  return null;
}

/** Devuelve blanco o tinta oscura según la luminosidad del color de marca. */
export function getContrastText(hexColor: string): string {
  if (typeof hexColor !== 'string') return '#FFFFFF';
  const clean = hexColor.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return '#FFFFFF';
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (channel: number) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45 ? '#161513' : '#FFFFFF';
}
