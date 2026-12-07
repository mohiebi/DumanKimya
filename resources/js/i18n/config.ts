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
    | 'contact'
    | 'privacy';

export const PATHS: Record<PageKey, Localized> = {
    home: { en: en.home.url(), tr: tr.home.url() },
    products: { en: en.products.url(), tr: tr.products.url() },
    industries: { en: en.industries.url(), tr: tr.industries.url() },
    certificates: { en: en.certificates.url(), tr: tr.certificates.url() },
    about: { en: en.about.url(), tr: tr.about.url() },
    contact: { en: en.contact.url(), tr: tr.contact.url() },
    privacy: { en: en.privacy.url(), tr: tr.privacy.url() },
};

export const NAV: PageKey[] = [
    'home',
    'products',
    'industries',
    'certificates',
    'about',
    'contact',
];

export const LANG_STORAGE_KEY = 'dk-lang';

export const CONTACT = {
    ...companyDetails,
    phone: '[+90 phone number]',
};
