import type { CategoryId, StockPhoto } from '../types';

/**
 * Fotografías locales en WebP (Unsplash, licencia libre) usadas por los datos
 * de demostración y por los selectores de imágenes del panel emprendedor.
 * Los archivos viven en `public/images/photos/`.
 */
const PHOTO_DEFS: Array<[id: string, category: CategoryId, alt: string]> = [
  ['gastronomia-plato', 'gastronomia', 'Plato de comida casera recién servido'],
  ['gastronomia-restaurante', 'gastronomia', 'Interior de un restaurante acogedor'],
  ['gastronomia-pizza', 'gastronomia', 'Pizza artesanal recién horneada'],
  ['gastronomia-cafe', 'gastronomia', 'Taza de café de especialidad'],
  ['gastronomia-cafeteria', 'gastronomia', 'Cafetería con mesas de madera'],
  ['pasteleria-torta', 'pasteleria', 'Torta artesanal decorada'],
  ['pasteleria-cupcakes', 'pasteleria', 'Cupcakes con crema y frutos rojos'],
  ['pasteleria-galletas', 'pasteleria', 'Galletas artesanales recién horneadas'],
  ['pasteleria-pan', 'pasteleria', 'Pan artesanal de masa madre'],
  ['pasteleria-postre', 'pasteleria', 'Postre cremoso con frutas'],
  ['moda-tienda', 'moda', 'Tienda de ropa con perchas y colores'],
  ['moda-polera', 'moda', 'Polera básica de algodón'],
  ['moda-perchero', 'moda', 'Perchero con ropa de temporada'],
  ['moda-zapatilla', 'moda', 'Zapatilla deportiva urbana'],
  ['moda-vestido', 'moda', 'Vestido de diseño en tono claro'],
  ['belleza-maquillaje', 'belleza', 'Productos de maquillaje sobre una mesa'],
  ['belleza-salon', 'belleza', 'Salón de belleza con espejos'],
  ['belleza-skincare', 'belleza', 'Rutina de cuidado de la piel'],
  ['belleza-cosmeticos', 'belleza', 'Cosméticos naturales y brochas'],
  ['belleza-spa', 'belleza', 'Ambiente de spa con toallas y aromas'],
  ['artesania-ceramica', 'artesania', 'Piezas de cerámica hechas a mano'],
  ['artesania-alfareria', 'artesania', 'Taller de alfarería con gres'],
  ['artesania-arte', 'artesania', 'Mesa de trabajo de arte y oficios'],
  ['artesania-manual', 'artesania', 'Materiales y herramientas de artesanía'],
  ['hogar-interior', 'hogar', 'Living luminoso con decoración cálida'],
  ['hogar-deco', 'hogar', 'Detalles de decoración para el hogar'],
  ['hogar-velas', 'hogar', 'Velas aromáticas de soya'],
  ['hogar-plantas', 'hogar', 'Plantas de interior en maceteros'],
  ['tecnologia-circuito', 'tecnologia', 'Placa electrónica en primer plano'],
  ['tecnologia-gadgets', 'tecnologia', 'Accesorios tecnológicos sobre un escritorio'],
  ['tecnologia-laptop', 'tecnologia', 'Notebook abierto en una mesa de trabajo'],
  ['tecnologia-reparacion', 'tecnologia', 'Reparación de un equipo electrónico'],
  ['mascotas-perros', 'mascotas', 'Dos perros felices al aire libre'],
  ['mascotas-cachorro', 'mascotas', 'Cachorro mirando a la cámara'],
  ['mascotas-gato', 'mascotas', 'Gato curioso en casa'],
  ['mascotas-grooming', 'mascotas', 'Sesión de peluquería canina'],
  ['regalos-caja', 'regalos', 'Caja de regalo con lazo'],
  ['regalos-detalle', 'regalos', 'Detalle envuelto para regalar'],
  ['regalos-flores', 'regalos', 'Ramo de flores de temporada'],
  ['regalos-sorpresa', 'regalos', 'Sorpresa de regalo recién abierta'],
  ['eventos-matrimonio', 'eventos', 'Celebración de matrimonio al aire libre'],
  ['eventos-fiesta', 'eventos', 'Fiesta con invitados y luces'],
  ['eventos-globos', 'eventos', 'Globos y decoración de fiesta'],
  ['eventos-mesa', 'eventos', 'Mesa decorada para una celebración'],
  ['salud-yoga', 'salud', 'Práctica de yoga en un espacio tranquilo'],
  ['salud-bienestar', 'salud', 'Rutina de bienestar y meditación'],
  ['salud-comida', 'salud', 'Comida saludable y colorida'],
  ['salud-spa', 'salud', 'Sesión de relajación y masaje'],
  ['servicios-reunion', 'servicios', 'Reunión de trabajo con planificación'],
  ['servicios-oficina', 'servicios', 'Oficina moderna y luminosa'],
  ['servicios-equipo', 'servicios', 'Equipo profesional trabajando'],
  ['servicios-analitica', 'servicios', 'Análisis de datos y estrategia'],
  ['educacion-clase', 'educacion', 'Clase con pizarra y estudiantes'],
  ['educacion-libros', 'educacion', 'Libros y cuadernos de estudio'],
  ['educacion-profesora', 'educacion', 'Docente acompañando una clase'],
  ['educacion-musica', 'educacion', 'Instrumentos musicales en un taller'],
  ['turismo-montana', 'turismo', 'Paisaje de montañas y bosque nativo'],
  ['turismo-playa', 'turismo', 'Playa tranquila con mar turquesa'],
  ['turismo-lago', 'turismo', 'Lago rodeado de árboles y cerros'],
  ['turismo-viaje', 'turismo', 'Viajera disfrutando un destino nuevo'],
  ['deportes-gimnasio', 'deportes', 'Entrenamiento funcional en gimnasio'],
  ['deportes-running', 'deportes', 'Corredor entrenando al aire libre'],
  ['deportes-ciclismo', 'deportes', 'Ciclista recorriendo un camino'],
  ['deportes-basquet', 'deportes', 'Partido de básquetbol en cancha'],
  ['construccion-obra', 'construccion', 'Obra en construcción con andamios'],
  ['construccion-herramientas', 'construccion', 'Herramientas de carpintería y construcción'],
  ['construccion-electricidad', 'construccion', 'Trabajo de instalación eléctrica'],
  ['construccion-jardin', 'construccion', 'Jardín cuidado y podado'],
  ['comercio-tienda', 'comercio-local', 'Escaparate de un almacén de barrio'],
  ['comercio-almacen', 'comercio-local', 'Estanterías de un almacén local'],
  ['comercio-verduras', 'comercio-local', 'Verduras frescas de una feria'],
  ['comercio-libreria', 'comercio-local', 'Librería con estantes llenos de libros'],
  ['comercio-jugueteria', 'comercio-local', 'Juguetería con estantes coloridos'],
];

export const STOCK_PHOTOS: StockPhoto[] = PHOTO_DEFS.map(([id, category, alt]) => ({
  id,
  src: `images/photos/${id}.webp`,
  alt,
  category,
}));

const STOCK_BY_ID: Record<string, StockPhoto> = STOCK_PHOTOS.reduce<Record<string, StockPhoto>>(
  (acc, photo) => {
    acc[photo.id] = photo;
    return acc;
  },
  {},
);

const OTHER_CATEGORY_PHOTOS = [
  'artesania-arte',
  'comercio-tienda',
  'tecnologia-gadgets',
  'hogar-deco',
];

export function getStockPhoto(id: string): StockPhoto | undefined {
  return STOCK_BY_ID[id];
}

/** Ruta local de una fotografía del catálogo incluido. */
export function stockSrc(id: string): string {
  return STOCK_BY_ID[id]?.src ?? STOCK_PHOTOS[0].src;
}

/** Devuelve las fotografías sugeridas para una categoría (siempre con al menos 3). */
export function getStockForCategory(categoryId: CategoryId): StockPhoto[] {
  if (categoryId === 'otros') {
    return OTHER_CATEGORY_PHOTOS.map((id) => STOCK_BY_ID[id]).filter(Boolean);
  }
  const photos = STOCK_PHOTOS.filter((photo) => photo.category === categoryId);
  if (photos.length >= 3) return photos;
  return [...photos, ...STOCK_PHOTOS.slice(0, 3 - photos.length)];
}

/** Primera fotografía sugerida para una categoría. */
export function defaultCoverForCategory(categoryId: CategoryId): string {
  return getStockForCategory(categoryId)[0]?.src ?? stockSrc('artesania-arte');
}
