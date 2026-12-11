import en from '@/routes/site/en';
import tr from '@/routes/site/tr';
import companyDetails from '@/data/company-details.json';

export type Lang = 'en' | 'tr';
export const LANGS: Lang[] = ['en', 'tr'];
export type Localized = Record<Lang, string>;

export type PageKey =
    | 'home'
    | 'products'
    | 'industries'
    | 'certificates'
    | 'about'
    | 'facility'
    | 'contact'
    | 'privacy'
    | 'articles'
    | 'catalogues';

export const PATHS: Record<PageKey, Localized> = {
    home: { en: en.home.url(), tr: tr.home.url() },
    products: { en: en.products.url(), tr: tr.products.url() },
    industries: { en: en.industries.url(), tr: tr.industries.url() },
    certificates: { en: en.certificates.url(), tr: tr.certificates.url() },
    about: { en: en.about.url(), tr: tr.about.url() },
    facility: { en: en.facility.url(), tr: tr.facility.url() },
    contact: { en: en.contact.url(), tr: tr.contact.url() },
    privacy: { en: en.privacy.url(), tr: tr.privacy.url() },
    articles: { en: en.articles.url(), tr: tr.articles.url() },
    catalogues: { en: en.catalogueReader.url(), tr: tr.catalogueReader.url() },
};

export const NAV: PageKey[] = [
    'about',
    'facility',
    'industries',
    'products',
    'certificates',
    'catalogues',
    'articles',
    'contact',
];

export const CONTACT = companyDetails;
