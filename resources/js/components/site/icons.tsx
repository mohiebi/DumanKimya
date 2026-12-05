import {
    Droplets,
    Layers,
    FlaskConical,
    Snowflake,
    Beaker,
    Waves,
    SprayCan,
    Shirt,
    ScrollText,
    UtensilsCrossed,
    Pill,
    Atom,
    Fuel,
    Building2,
    Cog,
    type LucideIcon,
} from 'lucide-react';
import type { ProductId } from '@/data/products';
import type { IndustryId } from '@/data/industries';

export const PRODUCT_ICONS: Record<ProductId, LucideIcon> = {
    'liquid-caustic-soda': Droplets,
    'flake-caustic-soda': Layers,
    'hydrogen-peroxide': FlaskConical,
    'calcium-chloride': Snowflake,
    'aluminium-sulfate': Beaker,
};
export const INDUSTRY_ICONS: Record<IndustryId, LucideIcon> = {
    water: Waves,
    detergents: SprayCan,
    textile: Shirt,
    paper: ScrollText,
    food: UtensilsCrossed,
    pharma: Pill,
    chemical: Atom,
    oilgas: Fuel,
    construction: Building2,
    metal: Cog,
};
