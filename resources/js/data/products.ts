import type { Lang, Localized } from '@/i18n/config';
import type { PageContent, PageEntry } from '@/i18n/use-lang';
import { preview } from '@/routes/cms/pages/media';
import en from '@/routes/site/en';
import { show } from '@/routes/site/media';
import tr from '@/routes/site/tr';
import catalogDefaults from './catalog-defaults.json';

export type ProductId = string;

export interface Product {
    id: ProductId;
    slug: Localized;
    name: Localized;
    formula: string;
    finderKeywords: Localized;
    documentVersion: string;
    summary: Localized;
    applications: Record<Lang, string[]>;
    customers: Localized;
    industries: string[];
    specs: {
        cas: string | null;
        ec: string | null;
        molarMass: string | null;
        grade: Partial<Localized>;
        packaging: Partial<Localized>;
    };
    documents: { tds: string | null; sds: string | null; coa: string | null };
    seo: { title: Partial<Localized>; description: Partial<Localized> };
}

export function productEntries(): PageEntry[] {
    return catalogDefaults;
}

export function productFromEntry(
    { id, en, tr, shared }: PageEntry,
    draft = false,
): Product {
    const mediaUrl = draft ? preview.url : show.url;
    const document = (name: 'tds' | 'sds' | 'coa') => {
        const asset = shared?.[name];
        return asset ? mediaUrl(['products', asset]) : null;
    };
    const applicationLines = (value?: string | null) =>
        value
            ?.split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean) ?? [];

    return {
        id,
        slug: { en: en?.slug ?? id, tr: tr?.slug ?? id },
        name: { en: en?.name ?? '', tr: tr?.name ?? '' },
        formula: shared?.formula ?? '',
        finderKeywords: {
            en: en.finderKeywords ?? '',
            tr: tr.finderKeywords ?? '',
        },
        documentVersion: shared?.documentVersion ?? '',
        summary: { en: en?.summary ?? '', tr: tr?.summary ?? '' },
        applications: {
            en: applicationLines(en?.applications),
            tr: applicationLines(tr?.applications),
        },
        customers: { en: en?.customers ?? '', tr: tr?.customers ?? '' },
        industries: shared?.industries?.split(',') ?? [],
        specs: {
            cas: shared?.cas ?? null,
            ec: shared?.ec ?? null,
            molarMass: shared?.molarMass ?? null,
            grade: { en: en?.grade ?? undefined, tr: tr?.grade ?? undefined },
            packaging: {
                en: en?.packaging ?? undefined,
                tr: tr?.packaging ?? undefined,
            },
        },
        documents: {
            tds: document('tds'),
            sds: document('sds'),
            coa: document('coa'),
        },
        seo: {
            title: {
                en: en?.seoTitle ?? undefined,
                tr: tr?.seoTitle ?? undefined,
            },
            description: {
                en: en?.seoDescription ?? undefined,
                tr: tr?.seoDescription ?? undefined,
            },
        },
    };
}

export function publishedProducts(
    content?: PageContent,
    draft = false,
): Product[] {
    return (content?.items ?? productEntries()).map((entry) =>
        productFromEntry(entry, draft),
    );
}

export const productPath = (lang: Lang, product: Product) =>
    (lang === 'en' ? en : tr).product.url(product.slug[lang]);
