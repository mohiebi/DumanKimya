import { PATHS, type Lang, type PageKey } from './config';
import { productPath, type Product } from '@/data/products';

export const langFromPath = (pathname: string): Lang =>
    pathname === '/tr' || pathname.startsWith('/tr/') ? 'tr' : 'en';

const strip = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

/** Returns the equivalent URL in the other language, keeping the same page. */
export function alternatePath(
    pathname: string,
    to: Lang,
    products: Product[] = [],
): string {
    const path = strip(pathname);
    const from = langFromPath(path);
    for (const key of Object.keys(PATHS) as PageKey[]) {
        if (PATHS[key][from] === path) return PATHS[key][to];
    }
    for (const p of products) {
        if (productPath(from, p) === path) return productPath(to, p);
    }
    return PATHS.home[to];
}
