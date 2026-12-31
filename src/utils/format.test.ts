import { describe, expect, it } from 'vitest';
import {
  discountPercent,
  effectivePrice,
  formatCLP,
  formatDate,
  formatUpdatedAt,
  formatNumber,
  formatPriceLabel,
  isOnOffer,
  pluralize,
} from './format';

describe('formatCLP', () => {
  it('formatea pesos chilenos sin decimales', () => {
    expect(formatCLP(18900)).toBe('$18.900');
    expect(formatCLP(0)).toBe('$0');
  });

  it('devuelve $0 ante valores no finitos', () => {
    expect(formatCLP(Number.NaN)).toBe('$0');
    expect(formatCLP(Number.POSITIVE_INFINITY)).toBe('$0');
  });
});

describe('precios y ofertas', () => {
  it('effectivePrice usa la oferta si existe', () => {
    expect(effectivePrice({ price: 10000, offerPrice: 8000 })).toBe(8000);
    expect(effectivePrice({ price: 10000, offerPrice: null })).toBe(10000);
  });

  it('isOnOffer solo es verdadero con oferta menor al precio', () => {
    expect(isOnOffer({ price: 10000, offerPrice: 8000 })).toBe(true);
    expect(isOnOffer({ price: 10000, offerPrice: 10000 })).toBe(false);
    expect(isOnOffer({ price: 10000, offerPrice: null })).toBe(false);
  });

  it('discountPercent calcula el porcentaje y devuelve 0 en casos inválidos', () => {
    expect(discountPercent(10000, 7500)).toBe(25);
    expect(discountPercent(10000, 12000)).toBe(0);
    expect(discountPercent(0, 0)).toBe(0);
    expect(discountPercent(Number.NaN, 5000)).toBe(0);
  });

  it('formatPriceLabel distingue valores referenciales', () => {
    expect(formatPriceLabel({ price: 15000, priceIsReference: false })).toBe('$15.000');
    expect(formatPriceLabel({ price: 15000, priceIsReference: true })).toBe('Valor referencial: $15.000');
  });
});

describe('fechas, números y plurales', () => {
  it('formatDate formatea fechas ISO y tolera valores inválidos', () => {
    expect(formatDate('2026-01-15T12:00:00.000Z')).toContain('2026');
    expect(formatDate('no-es-fecha')).toBe('');
    expect(formatDate('')).toBe('');
  });

  it('formatNumber usa separadores locales', () => {
    expect(formatNumber(1234)).toBe('1.234');
    expect(formatNumber(Number.NaN)).toBe('0');
  });

  it('pluralize concuerda singular y plural', () => {
    expect(pluralize(1, 'emprendimiento', 'emprendimientos')).toBe('1 emprendimiento');
    expect(pluralize(0, 'emprendimiento', 'emprendimientos')).toBe('0 emprendimientos');
    expect(pluralize(1234, 'visita', 'visitas')).toBe('1.234 visitas');
  });
});

it('formatea el tiempo desde la última publicación aprobada',()=>{const now=Date.parse('2026-12-31T15:00:00Z');expect(formatUpdatedAt('2026-12-31T14:59:55Z',now)).toBe('Actualizado recién');expect(formatUpdatedAt('2026-12-31T14:20:00Z',now)).toBe('Actualizado hace 40 min');expect(formatUpdatedAt('2026-12-30T12:00:00Z',now)).toBe('Actualizado hace 1 día');expect(formatUpdatedAt(undefined,now)).toBe('');});
