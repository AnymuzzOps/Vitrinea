import type { Availability, BusinessTemplate, DeliveryMethod, ProductKind } from '../types';

export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  retiro: 'Retiro en tienda',
  domicilio: 'Despacho a domicilio',
  envio: 'Envío a regiones',
};

export const DELIVERY_SHORT_LABELS: Record<DeliveryMethod, string> = {
  retiro: 'Retiro',
  domicilio: 'Domicilio',
  envio: 'Envío',
};

export const DELIVERY_OPTIONS: Array<{ id: DeliveryMethod; label: string; hint: string }> = [
  { id: 'retiro', label: 'Retiro en tienda', hint: 'El cliente retira donde el emprendedor.' },
  { id: 'domicilio', label: 'Despacho a domicilio', hint: 'Entrega en la comuna o alrededores.' },
  { id: 'envio', label: 'Envío a regiones', hint: 'Despacho por courier a todo Chile.' },
];

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  disponible: 'Disponible',
  'por-encargo': 'Por encargo',
  agotado: 'Agotado',
};

export const PRODUCT_KIND_LABELS: Record<ProductKind, string> = {
  producto: 'Producto',
  servicio: 'Servicio',
};

export const TEMPLATE_LABELS: Record<BusinessTemplate, string> = {
  clasica: 'Clásica',
  vibrante: 'Vibrante',
  editorial: 'Editorial',
};

export const DAY_ORDER_REFERENCE = [
  'Lunes a viernes · 10:00 a 19:00',
  'Sábado · 10:00 a 14:00',
];
