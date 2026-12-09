import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import { publishedProducts } from '@/data/products';
import { CONTACT, type Lang, type PageKey } from './config';
import { DICT, type Dict } from './dict';
import { langFromPath } from './paths';

export type LocalizedFields = Partial<Record<string, string | null>>;
export type PageEntry = {
    id: string;
    en: LocalizedFields;
    tr: LocalizedFields;
    shared?: LocalizedFields;
};
export type PageContent = Partial<Record<Lang | 'shared', LocalizedFields>> & {
    items?: PageEntry[];
};
export type PublishedPages = Record<string, PageContent | undefined>;

export function readField(section: unknown, key: string): unknown {
    let value = section;
    for (const part of key.split('__')) {
        if (
            typeof value !== 'object' ||
            value === null ||
            !Object.hasOwn(value, part)
        ) {
            return undefined;
        }
        value = (value as Record<string, unknown>)[part];
    }
    return value;
}

function applyFields(section: object, fields: LocalizedFields) {
    for (const [key, value] of Object.entries(fields)) {
        if (typeof value !== 'string') continue;

        const parts = key.split('__');
        const field = parts.pop()!;
        const parent = parts.length
            ? readField(section, parts.join('__'))
            : section;
        if (
            typeof parent !== 'object' ||
            parent === null ||
            !Object.hasOwn(parent, field)
        )
            continue;

        const target = parent as Record<string, unknown>;
        if (typeof target[field] === 'string') {
            target[field] = value;
        } else if (Array.isArray(target[field])) {
            target[field] = value
                .split(/\r?\n\s*\r?\n/)
                .map((text) => text.trim())
                .filter(Boolean);
        }
    }
}

function applyCopy(lang: Lang, pages: PublishedPages): Dict {
    const dict = structuredClone(DICT[lang]);
    for (const page of Object.keys(dict.meta) as PageKey[]) {
        const fields = pages[page]?.[lang];
        if (!fields) continue;

        applyFields(dict[page], fields);
        dict.meta[page].title = fields.seoTitle ?? dict.meta[page].title;
        dict.meta[page].description =
            fields.seoDescription ?? dict.meta[page].description;
    }
    return dict;
}

export function useLang() {
    const { url, props } = usePage<{
        lang?: Lang;
        cmsPages?: PublishedPages;
        cmsPreview?: { page: string; content: PageContent };
    }>();
    const pathname =
        new URL(url, 'https://dumankimya.com').pathname.replace(/\/$/, '') ||
        '/';
    const lang = props.lang ?? langFromPath(pathname);
    const pages = useMemo(
        () =>
            props.cmsPreview
                ? {
                      ...props.cmsPages,
                      [props.cmsPreview.page]: props.cmsPreview.content,
                  }
                : (props.cmsPages ?? {}),
        [props.cmsPages, props.cmsPreview],
    );
    const d = useMemo(() => applyCopy(lang, pages), [lang, pages]);
    const catalog = useMemo(
        () =>
            publishedProducts(
                pages.products,
                props.cmsPreview?.page === 'products',
            ),
        [pages.products, props.cmsPreview?.page],
    );

    const details = pages.contact?.shared;
    const email = details?.email ?? CONTACT.email;
    const contact = {
        companyName: details?.companyName ?? CONTACT.companyName,
        taxNumber: details?.taxNumber ?? CONTACT.taxNumber,
        address: pages.contact?.[lang]?.companyAddress ?? CONTACT.address,
        email,
        emailHref: `mailto:${email}`,
        phone: details?.phone ?? CONTACT.phone,
        phoneHref: details?.phone
            ? `tel:${details.phone.replace(/[^+\d]/g, '')}`
            : undefined,
        whatsapp: details?.whatsappNumber
            ? `+${details.whatsappNumber}`
            : undefined,
        whatsappHref: details?.whatsappNumber
            ? `https://wa.me/${details.whatsappNumber}`
            : undefined,
        mapUrl: details?.mapUrl ?? undefined,
    };

    return {
        lang,
        d,
        pathname,
        pages,
        catalog,
        contact,
        preview: props.cmsPreview?.page,
    };
}
