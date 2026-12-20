/**
 * Utilidades de contacto comercial.
 * Solo se genera un enlace wa.me cuando el emprendedor registró un número
 * chileno válido y autorizado. Los datos de demostración no incluyen teléfonos.
 */

/** Normaliza teléfonos chilenos de 9 dígitos (móvil) al formato internacional 569XXXXXXXX. */
export function normalizeChilePhone(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('569')) return digits;
  if (digits.length === 9 && digits.startsWith('9')) return `56${digits}`;
  if (digits.length === 12 && digits.startsWith('0569')) return digits.slice(1);
  return null;
}

/** Enlace válido de WhatsApp, o `null` si no hay un número utilizable. */
export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string | null {
  const normalized = normalizeChilePhone(phone);
  if (!normalized) return null;
  const text = typeof message === 'string' ? message : '';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function buildProductInquiryMessage(
  productName: string,
  businessName: string,
  kind: 'producto' | 'servicio' = 'producto',
): string {
  const product = typeof productName === 'string' ? productName : '';
  const business = typeof businessName === 'string' ? businessName : '';
  const safeKind = kind === 'servicio' ? 'servicio' : 'producto';
  return `Hola, vi en Vitrinea el ${safeKind} «${product}» de ${business}. ¿Está disponible?`;
}

export function buildBusinessInquiryMessage(businessName: string): string {
  const business = typeof businessName === 'string' ? businessName : '';
  return `Hola, vi la vitrina de ${business} en Vitrinea y me gustaría hacer una consulta.`;
}
