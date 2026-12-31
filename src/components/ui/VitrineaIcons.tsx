import { forwardRef, type ReactNode, type SVGProps, type RefAttributes, type ForwardRefExoticComponent } from 'react';

/**
 * Vitrinea · iconografía propia.
 * Una retícula de 24 unidades, remates redondeados, contornos ligeramente
 * geométricos y pequeños detalles de punto. Todos heredan el color de la UI.
 * Los iconos son decorativos salvo que tengan una etiqueta explícita.
 */
export type IconProps = Omit<SVGProps<SVGSVGElement>, 'size' | 'ref'> & {
  size?: number | string;
  title?: string;
  absoluteStrokeWidth?: boolean;
};
export type VitrineaIcon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

function icon(name: string, drawing: ReactNode): VitrineaIcon {
  const Component = forwardRef<SVGSVGElement, IconProps>(function VitrineaIcon(
    { size = 24, strokeWidth = 1.8, absoluteStrokeWidth = false, title, ...props },
    ref,
  ) {
    const weight = absoluteStrokeWidth && typeof size === 'number' && size > 0
      ? Number(strokeWidth) * 24 / size : strokeWidth;
    const labelled = Boolean(title || props['aria-label'] || props['aria-labelledby']);
    return (
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size}
        viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight}
        strokeLinecap="round" strokeLinejoin="round" focusable="false"
        aria-hidden={labelled ? undefined : true} role={labelled ? 'img' : undefined}
        data-vitrinea-icon={name} {...props}>
        {title && <title>{title}</title>}
        {drawing}
      </svg>
    );
  });
  Component.displayName = 'VitrineaIcon.' + name;
  return Component;
}
const dot = (cx: number, cy: number, r = 1.1) =>
  <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />;

// Navegación y comercio: vitrinas, etiquetas y recorrido.
export const Home = icon('home', <>
  <path d="M3.5 10.5 12 3.4l8.5 7.1M5.4 9.2v10.5h13.2V9.2M9.6 19.7v-6.2h4.8v6.2" />
  <path d="M16.1 5.5V3.8h2.4v3.8" />
</>);
export const Compass = icon('compass', <>
  <path d="M12 2.8 19.2 5l2 7-2 7-7.2 2.2L4.8 19l-2-7 2-7z" />
  <path d="m15.8 8.1-2 5.6-5.6 2.1 2-5.6z" />{dot(12,12,.75)}
</>);
export const LayoutDashboard = icon('dashboard', <>
  <rect x="3.2" y="4" width="17.6" height="16" rx="2.3"/>
  <path d="M3.2 9.3h17.6M11.1 9.3v10.7M14.8 13h3.5M14.8 16.5h2.3" />{dot(6.6,6.65,.85)}
</>);
export const Store = icon('store', <>
  <path d="M5.3 4.1h13.4l2.1 5.1a2.5 2.5 0 0 1-4.4 1.9 2.6 2.6 0 0 1-4.4 0 2.6 2.6 0 0 1-4.4 0 2.5 2.5 0 0 1-4.4-1.9z"/>
  <path d="M5.2 11.9v7.9h13.6v-7.9M8 15.1h4v4.7m3.7-4.7h1.3"/>
  <path d="m8.4 4.1-.8 5.8m8-5.8.8 5.8"/>
</>);
export const Heart = icon('heart', <path d="M12 20.2 5.1 14C.1 9.3 4.5 3 9.2 5.3c1.2.6 2.1 1.5 2.8 2.5.8-1 1.7-1.9 2.8-2.5 4.7-2.3 9.1 4 4.1 8.7z"/>);
export const MapPin = icon('map-pin', <>
  <path d="M12 21c-2.8-3.7-7.4-7.5-7.4-12a7.4 7.4 0 0 1 14.8 0c0 4.5-4.6 8.3-7.4 12z"/>
  <circle cx="12" cy="9.1" r="2.45"/>
</>);
export const Search = icon('search', <>
  <circle cx="10.2" cy="10.2" r="6.2"/><path d="m14.7 14.7 5.6 5.6m-12.8-12a3.1 3.1 0 0 1 3-1.25"/>
</>);
export const MessageCircle = icon('message', <>
  <path d="M4 17.6V8.9c0-3.2 3.1-5.3 8-5.3s8 2.1 8 6.8c0 4.5-3.1 6.7-8 6.7H9.7l-5.7 3.1z"/>
  {dot(8.4,10.4,.95)}{dot(12,10.4,.95)}{dot(15.6,10.4,.95)}
</>);
export const NewTag = icon('new-tag', <>
  <path d="M3.2 4.2h8.9L21 13.1l-7.6 7.6-8.9-8.9z"/>
  <circle cx="7.8" cy="8.1" r="1.25"/><path d="M12 12.4h5.7m-2.85-2.85v5.7"/>
</>);
export const Clock = icon('clock', <>
  <circle cx="12" cy="12" r="8.6"/><path d="M12 6.5v5.8l4.2 2.2"/>{dot(12,12,.65)}
</>);
export const Package = icon('package', <>
  <path d="m12 3.2 8.5 4.4v9L12 21l-8.5-4.4v-9zM3.6 7.7l8.4 4.4 8.4-4.4M12 12.1V21M7.7 5.4l8.5 4.4v3.1"/>
</>);
export const Eye = icon('eye', <>
  <path d="M2.8 12c2.4-4.1 5.6-6.15 9.2-6.15s6.8 2.05 9.2 6.15c-2.4 4.1-5.6 6.15-9.2 6.15S5.2 16.1 2.8 12z"/>
  <circle cx="12" cy="12" r="2.65"/>{dot(12.8,11.2,.6)}
</>);
export const Truck = icon('truck', <>
  <path d="M3 5.8h11.1v11H3zM14.1 9h4.2l3 3.8v4.1h-7.2M17.8 9v4h3.5"/>
  <circle cx="7" cy="17.8" r="2.25" fill="none"/><circle cx="17.9" cy="17.8" r="2.25" fill="none"/>
</>);

// Acciones: trazos cortos, flechas abiertas, sin decoraciones IA.
export const ArrowRight = icon('arrow-right', <path d="M4 12h15.8m-6-6 6 6-6 6"/>);
export const ArrowLeft = icon('arrow-left', <path d="M20 12H4.2m6-6-6 6 6 6"/>);
export const ChevronLeft = icon('chevron-left', <path d="m14.8 5.5-6.4 6.5 6.4 6.5"/>);
export const ChevronRight = icon('chevron-right', <path d="m9.2 5.5 6.4 6.5-6.4 6.5"/>);
export const Plus = icon('plus', <path d="M12 4.5v15M4.5 12h15"/>);
export const X = icon('close', <path d="m6.2 6.2 11.6 11.6M6.2 17.8 17.8 6.2"/>);
export const Check = icon('check', <path d="m4.7 12.4 4.5 4.4 10.1-10.1"/>);
export const ExternalLink = icon('external-link', <>
  <path d="M12.2 4h7.6v7.6M19.8 4l-9.4 9.4M8.9 5.8H4.2v14h14v-4.7"/>
</>);
export const Maximize2 = icon('expand', <>
  <path d="M4.3 10.1V4.3h5.8m-5.8 0 6.1 6.1m3.2 3.2 6.1 6.1m-5.8 0h5.8v-5.8"/>
</>);
export const Share2 = icon('share', <>
  <rect x="5" y="12.3" width="14" height="8" rx="1.5"/>
  <path d="M12 15V3.7m-4.2 4.2L12 3.7l4.2 4.2"/>
</>);
export const Pencil = icon('edit', <>
  <path d="m4.1 16.3 11-11 3.6 3.6-11 11-4.2.7zM13.5 6.9l3.6 3.6"/>
  <path d="M15.3 20.3h5" />
</>);
export const Trash2 = icon('delete', <>
  <path d="M4 6.5h16M8.3 6.5V3.8h7.4v2.7M6.4 6.6l1 13.4h9.2l1-13.4M10.2 10.1v6.4m3.6-6.4v6.4"/>
</>);
export const Save = icon('save', <>
  <path d="M4.2 4.2h13.1l2.5 2.5v13.1H4.2zM8 4.2v6h8v-6M8 19.8v-5.7h8v5.7"/><path d="M13.2 6.4v1.8"/>
</>);
export const RotateCcw = icon('reset', <>
  <path d="M4.1 10.4a8.1 8.1 0 1 1 .9 6.6M4 4.5v6.2h6.2"/>
</>);
export const LogIn = icon('sign-in', <>
  <path d="M10 4.3h9.8v15.4H10M3.7 12h12.1m-4-4 4 4-4 4"/>
</>);
export const LogOut = icon('sign-out', <>
  <path d="M14 4.3H4.2v15.4H14M8.1 12h12.2m-4-4 4 4-4 4"/>
</>);
export const SlidersHorizontal = icon('filters', <>
  <path d="M4 6h6m4 0h6M4 12h11m4 0h1M4 18h2m4 0h10"/>
  <rect x="10" y="4" width="4" height="4" rx="1"/><rect x="15" y="10" width="4" height="4" rx="1"/><rect x="6" y="16" width="4" height="4" rx="1"/>
</>);

// Estados y accesibilidad.
export const CircleAlert = icon('alert', <>
  <circle cx="12" cy="12" r="8.6"/><path d="M12 6.9v5.9"/>{dot(12,16,1.25)}
</>);
export const CircleCheck = icon('success', <>
  <circle cx="12" cy="12" r="8.6"/><path d="m7.4 12 3 3.1 6.2-6.2"/>
</>);
export const CheckCircle2 = CircleCheck;
export const Info = icon('info', <>
  <circle cx="12" cy="12" r="8.6"/>{dot(12,7.8,1.1)}<path d="M10.7 11h1.3v5.2m-1.5 0h3"/>
</>);
export const ShieldCheck = icon('safe', <>
  <path d="m12 3.1 7.5 3.2v5.6c0 4.7-2.6 7.1-7.5 9-4.9-1.9-7.5-4.3-7.5-9V6.3z"/>
  <path d="m8.8 12.1 2.1 2.2 4.4-4.6"/>
</>);
export const Sun = icon('sun', <>
  <circle cx="12" cy="12" r="4.4"/><path d="M12 2.7v2.2m0 14.2v2.2M2.7 12h2.2m14.2 0h2.2M5.4 5.4l1.6 1.6m10 10 1.6 1.6m0-13.2L17 7M7 17l-1.6 1.6"/>
</>);
export const Moon = icon('moon', <path d="M15.7 3.8A8.9 8.9 0 1 0 20.2 18 8.1 8.1 0 0 1 15.7 3.8z"/>);

// Contenido y medios.
export const Image = icon('image', <>
  <rect x="3.5" y="4.2" width="17" height="15.6" rx="2.2"/>
  <circle cx="9" cy="9" r="1.7"/><path d="m4 17.2 4.1-4.1 3.35 3.3 4.35-5 4.7 5.1"/>
</>);
export const Camera = icon('camera', <>
  <path d="M3.5 8h4l1.8-3.2h5.4L16.5 8h4v11.2h-17z"/>
  <circle cx="12" cy="13.2" r="3.2"/>{dot(17.8,10.3,.8)}
</>);
export const Globe = icon('website', <>
  <circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c-2.6 2.3-3.6 5.2-3.6 8.6s1 6.3 3.6 8.6c2.6-2.3 3.6-5.2 3.6-8.6s-1-6.3-3.6-8.6z"/>
</>);
export const Music2 = icon('music', <>
  <path d="M10.8 17.3V5.3L19.2 3v11.5"/><ellipse cx="7.4" cy="17.9" rx="3.4" ry="2.5"/><ellipse cx="15.8" cy="15" rx="3.4" ry="2.5"/>
  <path d="m10.8 8.9 8.4-2.3"/>
</>);

// Rubros: pictogramas de objetos concretos, no destellos genéricos.
export const Utensils = icon('food', <>
  <path d="M4.6 3.5v5.1c0 1.9 1.4 2.8 3 2.8s3-1 3-2.8V3.5M7.6 3.5v17"/>
  <path d="M17.9 3.5c-2.2 0-3.4 2.7-3.4 5.5s1.2 4.2 3.4 4.2h1V3.5zM18.9 13v7.5"/>
</>);
export const Cake = icon('cake', <>
  <path d="m4.2 13.6 3.4-6 12.2 6v5.3H4.2zM4.2 13.6h15.6M4.2 16.5h15.6M7.5 7.7V4.8m-1.3 0h2.6"/>
  {dot(12.8,10.3,.7)}
</>);
export const Shirt = icon('shirt', <>
  <path d="M8.3 4.1 3.3 7.5l2.8 4.3 2.1-1.2v9.3h7.6v-9.3l2.1 1.2 2.8-4.3-5-3.4c-.6 2-1.9 3-3.7 3s-3.1-1-3.7-3z"/>
  <path d="M8.3 16.9h7.4" />
</>);
export const Beauty = icon('beauty', <>
  <path d="M7 3.1 11.5 6v5.4H7zM5.5 11.4h7.4v3H5.5zM6.1 14.4v6.5h6.2v-6.5M16.1 12.9h3.1v8h-3.1zM17.7 4.8c1 1.2 2.1 2.3 2.1 3.8a2.1 2.1 0 1 1-4.2 0c0-1.5 1.1-2.6 2.1-3.8z"/>
</>);
export const Palette = icon('craft', <>
  <path d="M8.7 4h6.6v3.5c0 2.1 4 4.4 4 8.5 0 3.2-3.2 4.3-7.3 4.3S4.7 19.2 4.7 16c0-4.1 4-6.4 4-8.5zM8.7 7h6.6M6.1 14.8l3.2 1.7 2.7-2.1 2.7 2.1 3.2-1.7"/>
</>);
export const Sofa = icon('sofa', <>
  <path d="M5.7 12V7.5h12.6V12M3.7 12h3.5v4.4h9.6V12h3.5v7H3.7zM5.6 19v2m12.8-2v2M12 7.5v8.9"/>
</>);
export const Cpu = icon('tech', <>
  <rect x="6" y="6" width="12" height="12" rx="1.7"/><rect x="9.3" y="9.3" width="5.4" height="5.4" rx=".8"/>
  <path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>
</>);
export const PawPrint = icon('pet', <>
  <ellipse cx="5.8" cy="9.9" rx="1.7" ry="2.5" transform="rotate(-22 5.8 9.9)"/>
  <ellipse cx="9.5" cy="6.6" rx="1.75" ry="2.7" transform="rotate(-8 9.5 6.6)"/>
  <ellipse cx="14.5" cy="6.6" rx="1.75" ry="2.7" transform="rotate(8 14.5 6.6)"/>
  <ellipse cx="18.2" cy="9.9" rx="1.7" ry="2.5" transform="rotate(22 18.2 9.9)"/>
  <path d="M12 11.4c-2.5 0-3.1 2.4-5.2 4.1-2.7 2.4 0 5.3 2.7 4.1l2.5-1 2.5 1c2.7 1.2 5.4-1.7 2.7-4.1-2.1-1.7-2.7-4.1-5.2-4.1z"/>
</>);
export const Gift = icon('gift', <>
  <path d="M3.7 9.1h16.6v4.1H3.7zM5.2 13.2v6.4h13.6v-6.4M12 9.1v10.5M12 9.1C5.5 9.1 6.4 2.2 10 4.2 11.3 5 12 7.2 12 9.1zm0 0c6.5 0 5.6-6.9 2-4.9-1.3.8-2 3-2 4.9z"/>
</>);
export const PartyPopper = icon('celebration', <>
  <path d="M3.4 20.5 8 6.3l9.8 9.8zM6 13.2l5.8 5.8m-3.7-9.6 6.1 6.1M13.4 3.7c0 2.7-.9 3.6-2.3 4.5M17.8 5.6l2.4-2.1m-1.8 7.4c1.4-.9 2.3-.7 3.1-.4"/>
  {dot(18.2,2.9,.75)}{dot(21,7,.75)}
</>);
export const HeartPulse = icon('wellness', <>
  <path d="M12 19.9 5.3 13.8C.8 9.3 4.6 3.4 9.1 5.3c1.3.6 2.2 1.6 2.9 2.7.7-1.1 1.6-2.1 2.9-2.7 4.5-1.9 8.3 4 3.8 8.5z"/>
  <path d="M3.9 12.3h4.3l1.8-3 2.5 5.8 1.6-2.8h6"/>
</>);
export const Briefcase = icon('services', <>
  <rect x="3.8" y="7.6" width="16.4" height="12" rx="2"/><path d="M8.3 7.6V4.3h7.4v3.3M3.8 12.5h16.4M10.2 12.5v2.1h3.6v-2.1"/>
</>);
export const GraduationCap = icon('education', <>
  <path d="m2.7 9.2 9.3-4.7 9.3 4.7-9.3 4.7zM6.2 11v5.1c3.5 2.4 8.1 2.4 11.6 0V11M21.3 9.2v6.1"/>{dot(21.3,16.8,.85)}
</>);
export const Map = icon('travel', <>
  <path d="m3.5 6.4 5.6-2.8 5.7 2.8 5.7-2.8v14l-5.7 2.8-5.7-2.8-5.6 2.8zM9.1 3.6v14m5.7-11.2v14"/>
  <path d="M6 12.5c1.2-1.7 2.9-1.5 4.2-.3 1.4 1.3 2.9 1.4 4.4-.5 1-1.3 2.1-1.5 3.4-.6"/>
</>);
export const Dumbbell = icon('sport', <>
  <path d="M7.6 12h8.8M5 7.4h2.6v9.2H5zM2.8 9.2H5v5.6H2.8zM16.4 7.4H19v9.2h-2.6zM19 9.2h2.2v5.6H19z"/>
</>);
export const Hammer = icon('repair', <>
  <path d="m3.4 18.5 10.2-10.3 2.3 2.3-10.2 10.2zM11.7 6.2l4.1-3.1 5 5.1-3.2 4.1zM11.7 6.2 9.4 8.4l2.2 2.2"/>
</>);
export const Shapes = icon('more-categories', <>
  <rect x="3.5" y="3.7" width="7.4" height="7.4" rx="1.2"/><circle cx="17" cy="7.4" r="3.7"/>
  <path d="m3.5 20.3 3.7-7.4 3.7 7.4zM17 13.4l3.7 3.7-3.7 3.7-3.7-3.7z"/>
</>);
