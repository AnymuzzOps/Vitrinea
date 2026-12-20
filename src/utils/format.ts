import { CURRENCY_FORMAT, IDENTITY } from '../config/identity';
import type { Product } from '../types';

const NUMBER_FORMAT = new Intl.NumberFormat(IDENTITY.locale);
const DATE_FORMAT = new Intl.DateTimeFormat(IDENTITY.locale, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** Formatea un monto entero en pesos chilenos, por ejemplo `$18.900`. */
export function formatCLP(value: number): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '$0';
  return CURRENCY_FORMAT.format(Math.round(value)).replace(/\u00a0/g, ' ');
}

/** Precio vigente: oferta si existe, si no el precio de lista. */
export function effectivePrice(product: Pick<Product, 'price' | 'offerPrice'>): number {
  return product?.offerPrice ?? product?.price ?? 0;
}

export function isOnOffer(product: Pick<Product, 'price' | 'offerPrice'>): boolean {
  return typeof product?.offerPrice === 'number' && product.offerPrice < product.price;
}

export function discountPercent(price: number, offerPrice: number): number {
  if (!Number.isFinite(price) || !Number.isFinite(offerPrice) || price <= 0 || offerPrice >= price) {
    return 0;
  }
  return Math.round((1 - offerPrice / price) * 100);
}

export function formatPriceLabel(product: Pick<Product, 'price' | 'priceIsReference'>): string {
  return product?.priceIsReference
    ? `Valor referencial: ${formatCLP(product.price)}`
    : formatCLP(product?.price ?? 0);
}

export function formatDate(iso: string): string {
  if (typeof iso !== 'string' || !iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return DATE_FORMAT.format(date);
}

export function formatNumber(value: number): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0';
  return NUMBER_FORMAT.format(value);
}

export function pluralize(count: number, singular: string, plural: string): string {
  const safeCount = typeof count === 'number' && Number.isFinite(count) ? count : 0;
  return `${formatNumber(safeCount)} ${safeCount === 1 ? singular : plural}`;
}
