import { PATHS, type Lang, type PageKey } from './config';
import { PRODUCTS, productPath } from '@/data/products';

export const langFromPath = (pathname: string): Lang =>
    pathname === '/tr' || pathname.startsWith('/tr/') ? 'tr' : 'en';

const strip = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

/** Returns the equivalent URL in the other language, keeping the same page. */
export function alternatePath(pathname: string, to: Lang): string {
    const path = strip(pathname);
    const from = langFromPath(path);
    for (const key of Object.keys(PATHS) as PageKey[]) {
        if (PATHS[key][from] === path) return PATHS[key][to];
    }
    for (const p of PRODUCTS) {
        if (productPath(from, p) === path) return productPath(to, p);
    }
    return PATHS.home[to];
}
