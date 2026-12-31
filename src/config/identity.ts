/**
 * Identidad central de Vitrinea.
 * Cambia aquí el nombre, eslogan, colores base y textos de marca.
 * Los tokens visuales equivalentes viven en `src/styles/tokens.css`.
 */
export const IDENTITY = {
  name: 'Vitrinea',
  slogan: 'Descubre lo que se hace cerca de ti',
  description:
    'Busca emprendimientos, productos y servicios por rubro y comuna en las 16 regiones de Chile; conoce su trabajo y contacta directamente con cada negocio.',
  locale: 'es-CL',
  currency: 'CLP',
  country: 'Chile',
  colors: {
    brand: '#ED4B2F',
    brandStrong: '#C9351D',
    sun: '#FFC53D',
    teal: '#0B6B5D',
    ink: '#161513',
    paper: '#FFFFFF',
  },
  /** Marca el almacenamiento local; cambia la versión si migras el esquema. */
  storageKey: 'vitrinea:production:v1',
  stateVersion: 1 as const,
  demoNotice:
    'Directorio de emprendimientos publicados. La inscripción y los espacios destacados son gratuitos en esta primera etapa.',
} as const;

export const CURRENCY_FORMAT = new Intl.NumberFormat(IDENTITY.locale, {
  style: 'currency',
  currency: IDENTITY.currency,
  maximumFractionDigits: 0,
});
