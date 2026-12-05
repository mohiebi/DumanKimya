import type { Lang, Localized } from '@/i18n/config';
import type { IndustryId } from './industries';
import productSlugs from './product-slugs.json';
import en from '@/routes/site/en';
import tr from '@/routes/site/tr';

export type ProductId = keyof typeof productSlugs;

export interface Product {
    id: ProductId;
    slug: Localized;
    name: Localized;
    formula: string;
    summary: Localized;
    industries: IndustryId[];
    /** null = not yet supplied by Duman Kimya */
    specs: {
        cas: string | null;
        grade: Localized | null;
        packaging: Localized | null;
    };
    documents: { tds: string | null; sds: string | null; coa: string | null };
}

export const PRODUCTS: Product[] = [
    {
        id: 'liquid-caustic-soda',
        slug: productSlugs['liquid-caustic-soda'],
        name: { en: 'Liquid caustic soda 48%', tr: 'Sıvı kostik soda %48' },
        formula: 'NaOH',
        summary: {
            en: 'Our own production: a strong base for neutralisation, cleaning and process chemistry.',
            tr: 'Kendi üretimimiz: nötralizasyon, temizlik ve proses kimyası için güçlü bir baz.',
        },
        industries: [
            'water',
            'detergents',
            'textile',
            'paper',
            'chemical',
            'metal',
        ],
        specs: {
            cas: null,
            grade: { en: '48% solution', tr: '%48 çözelti' },
            packaging: null,
        },
        documents: { tds: null, sds: null, coa: null },
    },
    {
        id: 'flake-caustic-soda',
        slug: productSlugs['flake-caustic-soda'],
        name: { en: 'Flake caustic soda', tr: 'Pul kostik soda' },
        formula: 'NaOH',
        summary: {
            en: 'Solid caustic soda in flake form for soaps, detergents and chemical processing.',
            tr: 'Sabun, deterjan ve kimyasal işlemler için pul formda katı kostik soda.',
        },
        industries: ['water', 'detergents', 'textile', 'chemical', 'metal'],
        specs: { cas: null, grade: null, packaging: null },
        documents: { tds: null, sds: null, coa: null },
    },
    {
        id: 'hydrogen-peroxide',
        slug: productSlugs['hydrogen-peroxide'],
        name: { en: 'Hydrogen peroxide', tr: 'Hidrojen peroksit' },
        formula: 'H₂O₂',
        summary: {
            en: 'An oxidiser for bleaching, disinfection and wastewater treatment.',
            tr: 'Ağartma, dezenfeksiyon ve atık su arıtımı için oksitleyici.',
        },
        industries: ['water', 'textile', 'paper', 'food', 'chemical'],
        specs: { cas: null, grade: null, packaging: null },
        documents: { tds: null, sds: null, coa: null },
    },
    {
        id: 'calcium-chloride',
        slug: productSlugs['calcium-chloride'],
        name: { en: 'Calcium chloride', tr: 'Kalsiyum klorür' },
        formula: 'CaCl₂',
        summary: {
            en: 'A salt for drying, de-icing, construction and oil and gas.',
            tr: 'Nem alma, buz çözme, inşaat ve petrol-gaz için tuz.',
        },
        industries: ['construction', 'oilgas', 'food', 'water'],
        specs: { cas: null, grade: null, packaging: null },
        documents: { tds: null, sds: null, coa: null },
    },
    {
        id: 'aluminium-sulfate',
        slug: productSlugs['aluminium-sulfate'],
        name: { en: 'Aluminium sulfate', tr: 'Alüminyum sülfat' },
        formula: 'Al₂(SO₄)₃',
        summary: {
            en: 'A coagulant for water treatment, paper sizing and textile dyeing.',
            tr: 'Su arıtma, kâğıt tutkallama ve tekstil boyama için koagülan.',
        },
        industries: ['water', 'paper', 'textile', 'food'],
        specs: { cas: null, grade: null, packaging: null },
        documents: { tds: null, sds: null, coa: null },
    },
];

export const productBySlug = (lang: Lang, slug: string) =>
    PRODUCTS.find((p) => p.slug[lang] === slug);
export const productPath = (lang: Lang, p: Product) =>
    (lang === 'en' ? en : tr).product.url(p.slug[lang]);
