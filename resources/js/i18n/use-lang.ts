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

const previousHomeDefaults = {
    en: {
        heroEyebrow: 'Industrial chemicals · Supply, import, export',
        heroTitle: 'Reliable industrial chemicals,',
        heroAccent: 'supplied with commitment.',
        heroSub:
            'Liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate for water treatment, textile, paper, detergents, food and more.',
        productsSub: 'Five core raw materials. Prices and stock on request.',
        heroStats__0__0: '5',
        heroStats__0__1: 'core raw materials',
        heroStats__1__0: '48%',
        heroStats__1__1: 'liquid caustic, own production',
    },
    tr: {
        heroEyebrow: 'Endüstriyel kimyasallar · Tedarik, ithalat, ihracat',
        heroTitle: 'Güvenilir endüstriyel kimyasallar,',
        heroAccent: 'taahhütle tedarik.',
        heroSub:
            'Su arıtma, tekstil, kâğıt, deterjan, gıda ve daha birçok sektör için sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat.',
        productsSub: 'Beş temel hammadde. Fiyat ve stok bilgisi talep üzerine.',
        heroStats__0__0: '5',
        heroStats__0__1: 'temel hammadde',
        heroStats__1__0: '%48',
        heroStats__1__1: 'sıvı kostik, kendi üretimimiz',
    },
} satisfies Record<Lang, Record<string, string>>;

const previousCatalogCopy = {
    en: {
        about: 'We focus on five core products: liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate. Our liquid caustic soda is our own production.',
        home: 'Liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate. Supply, import and export. Request a quote.',
        products:
            'Liquid and flake caustic soda, hydrogen peroxide, calcium chloride and aluminium sulfate. Prices and stock on request.',
    },
    tr: {
        about: 'Beş temel ürüne odaklanıyoruz: sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat. Sıvı kostik sodamız kendi üretimimizdir.',
        home: 'Sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat tedariki, ithalatı ve ihracatı. Teklif isteyin.',
        products:
            'Sıvı ve pul kostik soda, hidrojen peroksit, kalsiyum klorür ve alüminyum sülfat. Fiyat ve stok bilgisi talep üzerine.',
    },
};

export function resolvePageField(
    page: string,
    lang: Lang,
    key: string,
    value: string | null | undefined,
): string | null {
    const field = key as keyof typeof previousHomeDefaults.en;
    if (page === 'home' && value === previousHomeDefaults[lang][field]) {
        const defaultValue = readField(DICT[lang].home, key);
        return typeof defaultValue === 'string' ? defaultValue : value;
    }

    if (page === 'about' && key === 'body' && value) {
        return value.replace(
            previousCatalogCopy[lang].about,
            DICT[lang].about.body[1],
        );
    }

    if (
        key === 'seoDescription' &&
        (page === 'home' || page === 'products') &&
        value === previousCatalogCopy[lang][page]
    ) {
        return DICT[lang].meta[page].description;
    }

    return value ?? null;
}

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

function applyFields(
    section: object,
    fields: LocalizedFields,
    page: PageKey,
    lang: Lang,
) {
    for (const [key, storedValue] of Object.entries(fields)) {
        const value = resolvePageField(page, lang, key, storedValue);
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

        applyFields(dict[page], fields, page, lang);
        dict.meta[page].title = fields.seoTitle ?? dict.meta[page].title;
        dict.meta[page].description =
            resolvePageField(
                page,
                lang,
                'seoDescription',
                fields.seoDescription ?? null,
            ) ?? dict.meta[page].description;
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
        phone: details?.phone || undefined,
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
