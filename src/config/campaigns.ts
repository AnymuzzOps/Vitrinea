export interface Campaign {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  image: string;
  imageAlt: string;
  /** Tono visual del panel: define variables CSS sin degradados. */
  tone: 'brand' | 'sun' | 'teal';
  note: string;
}

/** Campañas comerciales del banner principal. Editables sin tocar componentes. */
export const CAMPAIGNS: Campaign[] = [
  {
    id: 'cerca-de-ti',
    eyebrow: 'Hecho en Chile · 16 regiones',
    title: 'Lo bueno también está a la vuelta de la esquina.',
    description:
      'Descubre emprendimientos, productos y servicios de personas reales que ponen lo mejor de su oficio cerca de ti.',
    ctaLabel: 'Explorar emprendimientos',
    ctaTo: '/explorar',
    image: 'images/photos/comercio-tienda.webp',
    imageAlt: 'Escaparate de un almacén de barrio en Chile',
    tone: 'brand',
    note: '346 comunas por descubrir',
  },
  {
    id: 'ofertas',
    eyebrow: 'Ofertas de la semana',
    title: 'Promociones ricas, cerca y sin letra chica.',
    description:
      'Tortas, talleres, oficios y regalos con precios especiales publicados directamente por sus emprendedores.',
    ctaLabel: 'Ver ofertas disponibles',
    ctaTo: '/explorar?ofertas=1',
    image: 'images/photos/pasteleria-torta.webp',
    imageAlt: 'Torta artesanal con frutas de temporada',
    tone: 'sun',
    note: 'Precios en pesos chilenos',
  },
  {
    id: 'regiones',
    eyebrow: 'Chile de punta a punta',
    title: 'Del altiplano a la Patagonia, hay una vitrina esperándote.',
    description:
      'Recorre oficios, sabores y experiencias de cada región. Puedes explorar todo Chile o filtrar por tu comuna.',
    ctaLabel: 'Descubrir otras regiones',
    ctaTo: '/explorar?tipo=servicio',
    image: 'images/photos/turismo-lago.webp',
    imageAlt: 'Lago rodeado de bosque nativo en el sur de Chile',
    tone: 'teal',
    note: 'Turismo, artesanía y sabores locales',
  },
];

export interface BrandPreset {
  name: string;
  value: string;
}

/** Paleta curada para la identidad visual de cada vitrina. */
export const BRAND_COLORS: BrandPreset[] = [
  { name: 'Coral Vitrinea', value: '#C9351D' },
  { name: 'Frambuesa', value: '#B02A62' },
  { name: 'Violeta', value: '#6D3AD6' },
  { name: 'Océano', value: '#1D5FB5' },
  { name: 'Pino', value: '#0B6B5D' },
  { name: 'Mostaza', value: '#9A6700' },
  { name: 'Cacao', value: '#7A4E2D' },
  { name: 'Grafito', value: '#374151' },
];

export interface TemplateOption {
  id: 'clasica' | 'vibrante' | 'editorial';
  name: string;
  description: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: 'clasica',
    name: 'Clásica',
    description: 'Portada amplia, ficha limpia y lectura cómoda. Ideal para catálogos variados.',
  },
  {
    id: 'vibrante',
    name: 'Vibrante',
    description: 'Franja de color con tu marca y botones protagónicos. Buena para negocios con ofertas.',
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Título grande tipo revista, líneas finas y composición asimétrica.',
  },
];
