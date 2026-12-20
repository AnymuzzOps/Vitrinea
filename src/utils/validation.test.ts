import { describe, expect, it } from 'vitest';
import { parseProductPrices, parsePriceInput } from './validation';

describe('parsePriceInput', () => {
  it('acepta enteros positivos y cero con o sin separadores', () => {
    expect(parsePriceInput('18900')).toBe(18900);
    expect(parsePriceInput('$18.900')).toBe(18900);
    expect(parsePriceInput('0')).toBe(0);
  });

  it('rechaza valores inválidos', () => {
    expect(parsePriceInput('')).toBeNull();
    expect(parsePriceInput('-100')).toBeNull();
    expect(parsePriceInput('12.50x')).toBeNull();
    expect(parsePriceInput('abc')).toBeNull();
  });
});

describe('parseProductPrices', () => {
  it('acepta precio normal sin oferta', () => {
    expect(parseProductPrices('18900', '')).toEqual({ ok: true, price: 18900, offerPrice: null });
    expect(parseProductPrices('18900')).toEqual({ ok: true, price: 18900, offerPrice: null });
  });

  it('acepta una oferta válida menor al precio normal', () => {
    expect(parseProductPrices('18900', '15900')).toEqual({ ok: true, price: 18900, offerPrice: 15900 });
  });

  it('rechaza precio normal inválido', () => {
    const result = parseProductPrices('abc', '5000');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/precio válido/i);
    expect(parseProductPrices('', '').ok).toBe(false);
  });

  it('rechaza oferta cero, inválida o mayor/igual al precio normal', () => {
    const zero = parseProductPrices('10000', '0');
    expect(zero.ok).toBe(false);
    if (!zero.ok) expect(zero.error).toMatch(/número entero positivo/i);

    const greater = parseProductPrices('10000', '12000');
    expect(greater.ok).toBe(false);
    if (!greater.ok) expect(greater.error).toMatch(/menor que el precio normal/i);

    const equal = parseProductPrices('10000', '10000');
    expect(equal.ok).toBe(false);

    const invalid = parseProductPrices('10000', 'abc');
    expect(invalid.ok).toBe(false);
  });
});
