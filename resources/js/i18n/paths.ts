import { PATHS, type Lang, type PageKey } from './config';
import { productPath, type Product } from '@/data/products';
import en from '@/routes/site/en';
import tr from '@/routes/site/tr';
import type { PageEntry } from './use-lang';

export const langFromPath = (pathname: string): Lang =>
    pathname === '/tr' || pathname.startsWith('/tr/') ? 'tr' : 'en';

export const catalogueReaderPath = {
    en: en.catalogueReader.url(),
    tr: tr.catalogueReader.url(),
};

const strip = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

export function articlePath(lang: Lang, entry: PageEntry): string {
    const slug = entry[lang]?.slug;
    if (!slug) return PATHS.articles[lang];

    const routes = lang === 'en' ? en : tr;
    return routes.articlesEntry.url(slug);
}

/** Returns the equivalent URL in the other language, keeping the same page. */
export function alternatePath(
    pathname: string,
    to: Lang,
    products: Product[] = [],
): string {
    const path = strip(pathname);
    const from = langFromPath(path);
    if (path === catalogueReaderPath[from]) return catalogueReaderPath[to];
    for (const key of Object.keys(PATHS) as PageKey[]) {
        if (PATHS[key][from] === path) return PATHS[key][to];
    }
    for (const p of products) {
        if (productPath(from, p) === path) return productPath(to, p);
    }
    return PATHS.home[to];
}
