import { describe, expect, it } from 'vitest';
import {
  buildBusinessInquiryMessage,
  buildProductInquiryMessage,
  buildWhatsAppUrl,
  normalizeChilePhone,
} from './whatsapp';

describe('normalizeChilePhone', () => {
  it('normaliza móviles chilenos de 9 dígitos', () => {
    expect(normalizeChilePhone('9 1234 5678')).toBe('56912345678');
    expect(normalizeChilePhone('912345678')).toBe('56912345678');
    expect(normalizeChilePhone('+56 9 1234 5678')).toBe('56912345678');
    expect(normalizeChilePhone('56912345678')).toBe('56912345678');
    expect(normalizeChilePhone('0569 1234 5678')).toBe('56912345678');
  });

  it('rechaza números inválidos o ausentes', () => {
    expect(normalizeChilePhone('123456789')).toBeNull();
    expect(normalizeChilePhone('+54 9 11 1234 5678')).toBeNull();
    expect(normalizeChilePhone('')).toBeNull();
    expect(normalizeChilePhone(null)).toBeNull();
    expect(normalizeChilePhone(undefined)).toBeNull();
  });
});

describe('buildWhatsAppUrl', () => {
  it('genera un enlace wa.me con el mensaje codificado', () => {
    const url = buildWhatsAppUrl('+56 9 1234 5678', 'Hola, ¿tienen tortas?');
    expect(url).toBe('https://wa.me/56912345678?text=Hola%2C%20%C2%BFtienen%20tortas%3F');
  });

  it('devuelve null si el número no es válido', () => {
    expect(buildWhatsAppUrl('123', 'Hola')).toBeNull();
    expect(buildWhatsAppUrl(undefined, 'Hola')).toBeNull();
  });
});

describe('mensajes de consulta', () => {
  it('arma el mensaje de producto y servicio', () => {
    expect(buildProductInquiryMessage('Torta de chocolate', 'Dulce Faro')).toBe(
      'Hola, vi en Vitrinea el producto «Torta de chocolate» de Dulce Faro. ¿Está disponible?',
    );
    expect(buildProductInquiryMessage('Asesoría legal', 'Estudio Sur', 'servicio')).toBe(
      'Hola, vi en Vitrinea el servicio «Asesoría legal» de Estudio Sur. ¿Está disponible?',
    );
  });

  it('arma el mensaje general de un emprendimiento', () => {
    expect(buildBusinessInquiryMessage('Dulce Faro')).toBe(
      'Hola, vi la vitrina de Dulce Faro en Vitrinea y me gustaría hacer una consulta.',
    );
  });
});
