import {
  Briefcase,
  Cake,
  Cpu,
  Dumbbell,
  Gift,
  GraduationCap,
  Hammer,
  HeartPulse,
  Map as MapIcon,
  Palette,
  PartyPopper,
  PawPrint,
  Shapes,
  Shirt,
  Sofa,
  Sparkles,
  Store,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import { getCategory } from '../../config/categories';
import type { CategoryId } from '../../types';

const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  cake: Cake,
  shirt: Shirt,
  sparkles: Sparkles,
  palette: Palette,
  sofa: Sofa,
  cpu: Cpu,
  paw: PawPrint,
  gift: Gift,
  party: PartyPopper,
  heart: HeartPulse,
  briefcase: Briefcase,
  graduation: GraduationCap,
  map: MapIcon,
  dumbbell: Dumbbell,
  hammer: Hammer,
  store: Store,
  shapes: Shapes,
};

interface CategoryIconProps {
  categoryId: CategoryId | string;
  size?: number;
  className?: string;
}

export function CategoryIcon({ categoryId, size = 20, className }: CategoryIconProps) {
  const category = getCategory(categoryId);
  const Icon = ICONS[category.icon] ?? Shapes;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
